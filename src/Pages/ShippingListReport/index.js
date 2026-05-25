import React, { useEffect, useRef, useState } from "react";
import { DateRangePicker } from "react-dates";
import { useDispatch, useSelector } from "react-redux";
import { toast, ToastContainer } from "react-toastify";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  FormGroup,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Row,
} from "reactstrap";
import {
  exportExcel,
  fetchSetupDialogColumns,
  getSettingInfoByGroupId,
} from "actions";
import {
  getShippingListReportAction,
  getShippingListReportActionAll,
} from "actions/ShippingListReportAction";
import { decodeColumnsTree } from "commons/columnTreeUtils";
import { createPdfTableData } from "commons/exportUtils";
import { convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import {
  formatNumberCalculateResult,
  formatNumberToReadableString,
} from "commons/MathUtils";
import { getValue } from "commons/SelectUtils";
import { getRoute, isEmptyArray, renderHeaderReportPrint } from "commons/utils";
import { SCREEN_NAME } from "const/common";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import moment from "moment";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import CustomizeTable from "views/CustomizeTable/CustomizeTable";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";
import { FilePdfOutlined, PrinterOutlined, SettingOutlined } from '@ant-design/icons';

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./react_dates_overrides.css";
import { Tooltip } from "antd";
pdfMake.vfs = pdfFonts;
function Index() {
  const [aggregations, setAggregations] = useState([
    "ContractCustomdeclaration",
    "ActualExpressDelivery",
    "ContractSuperVision",
    "ContractInspection",
    "ContractQuarantine",
    "LiftingFeePayment",
    "LowerFeesPayment",
    "IncurredPayment",
    "ContractLiftOff",
    "Infrastructure",
    "ContractIncurr",
    "ContractLiftOn",
    "ContractBonus",
    "CleaningFee",
    "TransferFee",
    "WeighingFee",
    "TotalAmount",
    "TruckingFee",
    "ParkingFee",
    "ExposureNo",
    "Antiseptic",
    "CheckGoods",
    "Inspection",
    "PaymentFor",
    "importFee",
    "Fostering",
    "LachHuyen",
    "RepairFee",
    "OverTime",
    "ActualCo",
    "FeesCPN",
    "Total",
    "VAT",
  ]);
  const dispatch = useDispatch();
  const { displayColumns, displayColumnInfos, columns } = useSelector(
    (state) => state.setupDialogStore,
  );
  const { data, pagination, loading } = useSelector(
    (state) => state.ShippingListReportStore,
  );
  const { dataItems } = useSelector((state) => state.settingInfoStore);
  const [state, setState] = useState({
    isShowModalSetup: false,
    page: 1,
    focusedInput: null,
  });
  const [disableExcel, setDisableExcel] = useState(false);
  const [fromDate, setFromDate] = useState(moment().startOf("month"));
  const [endDate, setEndDate] = useState(moment());
  const [searchData, setSearchData] = useState({});
  const [payload, setPayload] = useState({});
  const tableRef = useRef();
  const renderShowAlert = () => {
    return (
      <React.Fragment>
        <ToastContainer
          enableMultiContainer
          containerId={"notificationToast"}
          position={toast.POSITION.TOP_CENTER}
        />
      </React.Fragment>
    );
  };

  const renderSetupDialog = () => {
    return (
      <div>
        <SetupDialog
          isShowModal={state.isShowModalSetup}
          screenName={`${SCREEN_NAME.SHIPPING_LIST_REPORT.key}`}
          handleCloseModal={() => handleCloseModalSetup()}
        />
      </div>
    );
  };

  const getVAT = ({
    item,
    TruckingFee,
    LachHuyen,
    ContractCustomdeclaration,
    ContractSuperVision,
    ContractInspection,
    ContractBonus,
    ContractLiftOn,
    ContractLiftOff,
    ActualExpressDelivery,
    ActualCo,
    ContractQuarantine,
    ExposureNo,
    ContractIncurr,
  }) => {
    const arrFeesFreights = [
      TruckingFee,
      LachHuyen,
      ContractCustomdeclaration,
      ContractSuperVision,
      ContractInspection,
      ContractBonus,
      item?.OverTime ?? 0,
      ContractLiftOn,
      ContractLiftOff,
      ActualExpressDelivery,
      ActualCo,
      ContractQuarantine,
      ExposureNo,
      ContractIncurr,
    ];
    const Vat = 0.08;
    const total = arrFeesFreights.flat().reduce((prev, next) => {
      return (prev += Number(next));
    }, 0);
    const result = total * Vat;
    return convertToNumber(formatNumberCalculateResult(result, 2));
  };
  const getTotal = ({
    item,
    TruckingFee,
    LachHuyen,
    ContractCustomdeclaration,
    ContractSuperVision,
    ContractInspection,
    ContractBonus,
    ContractLiftOn,
    ContractLiftOff,
    ActualExpressDelivery,
    ActualCo,
    ContractQuarantine,
    ExposureNo,
    ContractIncurr,
    VAT,
  }) => {
    const arrFeesFreights = [
      TruckingFee,
      LachHuyen,
      ContractCustomdeclaration,
      ContractSuperVision,
      ContractInspection,
      ContractBonus,
      item?.OverTime ?? 0,
      ContractLiftOn,
      ContractLiftOff,
      ActualExpressDelivery,
      ActualCo,
      ContractQuarantine,
      ExposureNo,
      ContractIncurr,
      VAT,
    ];
    const total = arrFeesFreights.flat().reduce((prev, next) => {
      return (prev += Number(next));
    }, 0);
    return total;
  };

  const getTotalAmount = ({
    item,
    Total,
    Infrastructure,
    LiftingFeePayment,
    LowerFeesPayment,
    CleaningFee,
    ParkingFee,
    RepairFee,
    importFee,
    TransferFee,
    Antiseptic,
    CheckGoods,
    Inspection,
    Fostering,
    WeighingFee,
    IncurredPayment,
  }) => {
    const PaymentFor = [
      // Total,
      Infrastructure,
      LiftingFeePayment,
      LowerFeesPayment,
      CleaningFee,
      ParkingFee,
      RepairFee,
      importFee,
      TransferFee,
      Antiseptic,
      CheckGoods,
      Inspection,
      Fostering,
      WeighingFee,
      IncurredPayment,
    ];
    return PaymentFor.flat().reduce((prev, next) => {
      return (prev += Number(next));
    }, 0);
  };
  const mapData = (data) => {
    const newData = data?.map((item, i) => {
      const ContractCustomdeclaration = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ContractCustomdeclaration",
      );
      const ActualExpressDelivery = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ContractExpressDelivery",
      );
      const ContractSuperVision = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ContractSuperVision",
      );
      const ContractInspection = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ContractInspection",
      );
      const ContractQuarantine = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ContractQuarantineCustomfee",
      );
      const Infrastructure = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "Actualinfrastructure",
      );
      const ContCategoryName = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ContCategoryName",
      );
      const ContractLiftOff = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ContractLiftOffCustomfee",
      );
      const TransferFee = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ContractMovingMoney",
      );
      const LowerFeesPayment = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ActualLiftOff",
      );
      const ContractIncurr = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ContractOtherFee1",
      );
      const WeighingFee = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ContractScales",
      );
      const LiftingFeePayment = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ActualLiftOn",
      );
      const IncurredPayment = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ContractOtherFee2",
      );
      // const LachHuyen = getItemConsignmentContainer(item?.ConsignmentContainer, 'IncurredTruckingFee');
      const LachHuyen = item?.IncurredTruckingFee;
      const ContractLiftOn = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ContractLiftOnCustomfee",
      );
      const CleaningFee = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ActualSanitaryFee",
      );
      const Inspection = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ContractAssessment",
      );
      const DepartureDate = item.DepartureDate
        ? moment(item.DepartureDate).format("DD/MM/YYYY")
        : "";
      const CheckGoods = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ActualQuarantine",
      );
      const ContractBonus = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ContractBonus",
      );
      const Antiseptic = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ActualFumigation",
      );
      const RepairFee = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ContractRepair",
      );
      const ContSerialNo = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ContSerialNo",
      );
      const ExposureNo = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ContractUnEIR",
      );
      const ParkingFee = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ActualStorage",
      );
      const Fostering = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ActualBonus",
      );
      const ActualCo = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ContractCo",
      );
      const Receipt = getItemTextConsignmentContainer(
        item?.ConsignmentContainer,
        "BillNo",
      );
      const importFee = getItemConsignmentContainer(
        item?.ConsignmentContainer,
        "ActualNK",
      );
      const CustomsDeclarationDate = item.CustomsDeclarationDate
        ? moment(item.CustomsDeclarationDate).format("DD/MM/YYYY")
        : "";
      const ConsignmentCategoryId =
        item?.ConsignmentCategoryId === 1 ? "Hàng nhập" : "Hàng xuất";
      const TruckingFee = item?.TruckingFee ? item?.TruckingFee : 0;
      const EarnPoints = item.LiftOffPayment;
      const ClampOverload = item.LawPayment;
      const OtherCosts = item.OtherPayment;
      const CarShift = item.MealAllowance;
      const Sunday = item.LiftOnPayment;
      const TripFee = item.OtherFee;
      const LawFees = item.LawFee;
      const StreamTk = item?.FlowOfDeclaration?.Name ?? "";
      //
      const pointDetected = getRoute(
        item?.Routes,
        {
          consignmentGoodTypeId: item.ConsignmentGoodsTypeId,
        },
        true,
      );
      // const StartingPointTxt = mapAddressNameWithPointType(pointDetected, IS_PACKING_POINT);
      // const DestinationTxt = mapAddressNameWithPointType(pointDetected, IS_DELIVERY_POINT);
      const RouteAddress = pointDetected;
      const VAT = item.TotalVat;
      //  getVAT({
      //   item,
      //   ContractCustomdeclaration,
      //   ActualExpressDelivery,
      //   ContractSuperVision,
      //   ContractQuarantine,
      //   ContractInspection,
      //   ContractLiftOff,
      //   ContractIncurr,
      //   ContractLiftOn,
      //   ContractBonus,
      //   TruckingFee,
      //   ExposureNo,
      //   LachHuyen,
      //   ActualCo
      // });
      const index = i + 1;
      const Amount = 1;
      const Total = getTotal({
        item,
        ContractCustomdeclaration,
        ActualExpressDelivery,
        ContractSuperVision,
        ContractQuarantine,
        ContractInspection,
        ContractLiftOff,
        ContractIncurr,
        ContractLiftOn,
        ContractBonus,
        TruckingFee,
        ExposureNo,
        LachHuyen,
        ActualCo,
        VAT,
      });
      const TotalAmount = getTotalAmount({
        item,
        Total,
        Infrastructure,
        LiftingFeePayment,
        LowerFeesPayment,
        CleaningFee,
        ParkingFee,
        RepairFee,
        importFee,
        TransferFee,
        Antiseptic,
        CheckGoods,
        Inspection,
        Fostering,
        WeighingFee,
        IncurredPayment,
      });

      const appendObject = {
        ...item,
        VAT,
        ContractCustomdeclaration,
        CustomsDeclarationDate,
        ConsignmentCategoryId,
        ActualExpressDelivery,
        ContractSuperVision,
        ContractInspection,
        ContractQuarantine,
        LiftingFeePayment,
        LowerFeesPayment,
        ContCategoryName,
        ContractLiftOff,
        IncurredPayment,
        ContractLiftOn,
        ContractIncurr,
        Infrastructure,
        DepartureDate,
        ContractBonus,
        ClampOverload,
        RouteAddress,
        ContSerialNo,
        CleaningFee,
        TotalAmount,
        TruckingFee,
        WeighingFee,
        TransferFee,
        CheckGoods,
        ExposureNo,
        Antiseptic,
        ParkingFee,
        OtherCosts,
        Inspection,
        EarnPoints,
        Fostering,
        RepairFee,
        importFee,
        LachHuyen,
        ActualCo,
        CarShift,
        Receipt,
        LawFees,
        TripFee,
        Amount,
        Sunday,
        index,
        Total,
        StreamTk,
      };
      Object.keys(appendObject).forEach((key) => {
        if (typeof appendObject[key] === "number")
          appendObject[key] = formatNumberToReadableString(appendObject[key]);
        if (Array.isArray(appendObject[key]))
          appendObject[key] = appendObject[key].map((item) => {
            if (typeof item === "number")
              return formatNumberToReadableString(item);
            return item;
          });
      });
      return appendObject;
    });
    return newData;
  };

  const exportExcelAll = async () => {
    const getAllData = (params) =>
      dispatch(getShippingListReportActionAll(params));

    try {
      // setDisableExcel(true);

      const resultsAll = await GetAllDataDowload(payload, getAllData);

      await dispatch(
        exportExcel({
          data: mapData(resultsAll),
          displayColumnInfos: displayColumns,
          sheetName: SCREEN_NAME.SHIPPING_LIST_REPORT.value,
          title: `${SCREEN_NAME.SHIPPING_LIST_REPORT.value}`,
          companyInfo: dataItems,
          formulas: aggregations.reduce((a, v) => ({ ...a, [v]: "sum" }), {}),
        }),
      );
    } catch (err) {
      console.log(err);
    }
  };

  const onClickSetup = () => {
    setState({
      ...state,
      isShowModalSetup: true,
    });
  };

  const handleCloseModalSetup = () => {
    setState({
      ...state,
      isShowModalSetup: false,
    });
  };

  const createPdfDataDataSet = (displayColumnInfos, reports) => {
    let data = [[]];
    if (reports && reports.length > 0) {
      const exportReports = reports.map((report, index) => ({
        ...report,
      }));
      data = createPdfTableData(displayColumnInfos, exportReports);
    } else {
      data = [displayColumnInfos.map((column) => "")];
    }
    return data;
  };

  const createPdfColumnsDataSet = (displayColumnsHierachy) => {
    return displayColumnsHierachy.map((displayColumns) => {
      return displayColumns.map((column, index) => {
        const span = {};
        if (column.colSpan) {
          span.colSpan = column.colSpan;
        }
        if (column.rowSpan) {
          span.rowSpan = column.rowSpan;
        }
        return {
          text: column.label,
          alignment: "center",
          width: { wpx: column.Size },
          bold: true,
          fillColor: "#EEEEEE",
          color: "black",
          background: "#EEEEEE",
          ...span,
        };
      });
    });
  };
  const createDocDefinition = (
    displayColumnInfos,
    displayColumnsHierachy,
    reports,
  ) => {
    const columns = createPdfColumnsDataSet(displayColumnsHierachy);
    const dataTable = createPdfDataDataSet(displayColumnInfos, reports);
    // const dataTable = mapData(data);
    const totalWidth = displayColumnInfos.reduce((acc, element) => {
      return acc + element.Size;
    }, 0);
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        { text: "BẢNG KÊ CHI TIẾT VẬN CHUYỂN", style: "header" },
        "",
        {
          style: "tableExample",
          table: {
            widths: displayColumnInfos.map((column, index) => {
              let size = (column.Size / totalWidth) * 650;
              if (index === displayColumnInfos.length - 1) {
                size = "*";
              }
              return size;
            }),
            body: [...columns, ...dataTable],
          },
        },
        {
          text: ".........., ngày ..... tháng ..... năm 20.....",
          style: "author",
        },
        { text: "Người lập phiếu", style: "author" },
      ],
      styles: {
        title: {
          fontSize: 18,
          bold: true,
          margin: [100, 0, 0, 5],
          alignment: "left",
        },
        subtitle: {
          fontSize: 14,
          bold: true,
          alignment: "left",
        },
        header: {
          fontSize: 15,
          bold: true,
          margin: [0, 50, 5, 10],
          alignment: "center",
        },
        subheader: {
          fontSize: 14,
          bold: true,
          margin: [100, 0, 0, 5],
          alignment: "left",
        },
        tableExample: {
          margin: [0, 0, 0, 5],
          // fontSize: 9
        },
        author: {
          italics: true,
          alignment: "right",
          margin: [20, 20, 20, 20],
        },
      },
      defaultStyle: {
        // alignment: 'justify'
      },
    };
    return docDefinition;
  };

  const onClickDownloadPdf = (type) => {
    const dataTable = mapData(data);
    const displayColumnsHierachy = decodeColumnsTree(displayColumns);
    const docDefinition = createDocDefinition(
      displayColumnInfos,
      displayColumnsHierachy,
      dataTable,
    );
    if (type === "Pdf")
      pdfMake
        .createPdf(docDefinition)
        .download(`Bảng kê chi tiết vận chuyển.pdf`);
    else pdfMake.createPdf(docDefinition).print();
  };

  const onClickPrintPdf = () => {
    onClickDownloadPdf("In");
  };

  const renderExportFile = () => {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom
              title={SCREEN_NAME.SHIPPING_LIST_REPORT.value}
            />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <CustomBtn
                disabled={disableExcel}
                disableLoading={loading}
                onHandleClick={() => {
                  // setDisableExcel(true);
                  exportExcelAll();
                }}
              />
              <Button
                className="second-btn"
                disabled={loading}
                onClick={(event) => onClickDownloadPdf("Pdf")}
              >
                <FilePdfOutlined style={{color: 'red'}}/>
              </Button>
              <Tooltip title="In">
                <Button
                  className="second-btn"
                  disabled={loading}
                  onClick={(event) => onClickPrintPdf()}
                >
                  <PrinterOutlined/>
                </Button>
              </Tooltip>
              <Tooltip title="Cài đặt">
                <Button
                  className="second-btn"
                  onClick={onClickSetup}
                >
                  <SettingOutlined/>
                </Button>
              </Tooltip>
            </div>
          </Col>
        </Row>
      </div>
    );
  };

  const onChangePage = (e, pageSize) => {
    setState({ ...state, page: e });
    onSearch(e, fromDate, endDate, pageSize);
  };

  const onHandleDateChange = (startDate = fromDate, endDate = endDate) => {
    setFromDate(startDate);
    setEndDate(endDate);
    onSearch(state.page, startDate, endDate);
  };

  const renderSearchAddForm = () => {
    return (
      <Row>
        <Col className="align-items-center">
          <div>
            <Row style={{ display: "flex", justifyContent: "flex-start" }}>
              <Col md={12} lg={12} sm={12}>
                <FormGroup>
                  <div style={{ display: "flex" }}>
                    <InputGroupAddon addonType="prepend">
                      <InputGroupText>
                        <i className="fa fa-calendar"></i>
                      </InputGroupText>
                    </InputGroupAddon>
                    <DateRangePicker
                      startDate={fromDate ? fromDate : null}
                      startDatePlaceholderText="Từ ngày"
                      endDatePlaceholderText="Đến ngày"
                      startDateId="startDate"
                      endDate={endDate ? endDate : null}
                      endDateId="endDate"
                      onDatesChange={({ startDate, endDate }) => {
                        onHandleDateChange(startDate, endDate);
                      }}
                      focusedInput={state.focusedInput}
                      onFocusChange={(focusedInput) => {
                        setState({ ...state, focusedInput });
                      }}
                      isOutsideRange={(day) => false}
                      displayFormat="DD/MM/YYYY"
                      enableOutsideDays
                      showClearDates
                      minimumNights={0}
                    />
                  </div>
                </FormGroup>
              </Col>
            </Row>
          </div>
        </Col>
      </Row>
    );
  };

  const renderPagination = () => {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className="header-table-actions-and-paging">
            <CustomizePaginationNew 
              onChange={(page, pageSize) => onChangePage(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => onChangePage(page, pageSize)}
              {...pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  const handleChangeSearch = (e) => {
    const searchData = {
      ...e,
      routeName: e?.RouteAddress,
      goodsName: e.GoodsName,
      ConsignmentCategoryId: getValue(e.ConsignmentCategoryId),
    };
    setSearchData(searchData);
  };

  const getItemConsignmentContainer = (ConsignmentContainer, fieldName) => {
    if (isEmptyArray(ConsignmentContainer)) return "";
    return ConsignmentContainer?.map((item) => {
      return item?.[fieldName] ?? 0;
    });
  };
  const getItemTextConsignmentContainer = (ConsignmentContainer, fieldName) => {
    if (isEmptyArray(ConsignmentContainer)) return "";
    return ConsignmentContainer?.map((item) => {
      return item?.[fieldName] ?? "";
    });
  };

  const renderTableData = () => {
    const option = [
      { value: 1, label: "Hàng nhập" },
      { value: 2, label: "Hàng xuất" },
    ];
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.SHIPPING_LIST_REPORT.key}TableData`}
          hover
          bordered
          striped
          responsive
          ref={tableRef}
          loading={loading}
          dataSource={mapData(data)}
          allowSelection={true}
          column={displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          pagination={{
            customizable: true,
            total: pagination?.totalRecord,
            current: pagination?.pageNo,
            onChange: (e) => onChangePage(e),
          }}
          filterBy={{
            CustomerName: "input",
            PlateNo: "input",
            BillBookingNo: "input",
            CustomsDeclarationNo: "input",
            StreamTk: "input",
            ContSerialNo: "input",
            ConsignmentCategoryId: { options: option, isNotMulti: true },
            // RouteAddress: 'input',
            // GoodsName: 'input',
            onSearch: (e) => {
              handleChangeSearch(e);
            },
          }}
          summaryBy={{
            label: "Tổng",
            aggregations: aggregations.map((field) => ({
              index: field,
              func: "sum",
            })),
          }}
          //   customizable: listPerPage.length === 0 || loading || this.props.pagination.totalPage === 1 ? true : false,
          //     messageOnEmpty={this.props.isSearch ? EMPTY_SEARCH_RESULT_MSG : EMPTY_PAGING_RESULT_MSG}
          //   current: this.props.pagination.pageNo,
        />
      </React.Fragment>
    );
  };

  const onSearch = (
    page = state.page,
    startDate = fromDate,
    toDate = endDate,
    pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
  ) => {
    const FromDate = moment(startDate).format("yyyy-MM-DD");
    const ToDate = moment(toDate).format("yyyy-MM-DD");
    const searchParams = searchData;
    const payload = { page, pageSize, FromDate, ToDate, ...searchParams };
    setPayload(payload);
    dispatch(getShippingListReportAction(payload));
  };

  useEffect(() => {
    onSearch();
  }, [searchData]);

  useEffect(() => {
    dispatch(
      fetchSetupDialogColumns(`${SCREEN_NAME.SHIPPING_LIST_REPORT.key}`),
    );
    dispatch(getSettingInfoByGroupId(2));
    onSearch();
  }, []);

  return (
    <div>
      <Row>
        {renderShowAlert()}
        <Col>
          <Card className={styleWithCard()}>
            {renderSetupDialog()}
            <CardHeader>{renderExportFile()}</CardHeader>
            <CardBody>
              {/* {renderModal()} */}
              {renderSearchAddForm()}
              {renderTableData()}
              {renderPagination()}
            </CardBody>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default Index;
