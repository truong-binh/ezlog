import React, { useEffect, useMemo, useRef, useState } from "react";
import { DateRangePicker } from "react-dates";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Row,
} from "reactstrap";
import { exportExcel, fetchSetupDialogColumns } from "actions";
import {
  getAmountIncurredByIdAction,
  updateDebtsPaymentDate,
} from "actions/Debt2";
import { formatNumberToReadableString } from "commons/MathUtils";
import {
  formmatDateToDDMMYYYYY,
  formmatDateToYYYYMMDD,
  removeSpecialCharacterUrl,
  renderHeaderReportPrint,
} from "commons/utils";
import { SCREEN_NAME } from "const/common";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import moment from "moment";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import CustomizeTable from "views/CustomizeTable/CustomizeTable";
import { toastInfo } from "views/renderToast";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./react_dates_overrides.css";

pdfMake.vfs = pdfFonts;
export default function AmountIncurred(props) {
  const dispatch = useDispatch();
  const monthYearDebt2 = localStorage.getItem("monthYearDebt2");
  const tableRef = useRef();
  const { dataAmountIncurred, loading } = useSelector(
    (state) => state.Debt2Store,
  );
  const { displayColumns } = useSelector((state) => state.setupDialogStore);
  const { dataItems } = useSelector((state) => state.settingInfoStore);
  const [disableExcel, setDisableExcel] = useState(false);
  const paramsUrl = props.match.params;
  const [isShowModalSetup, setIsShowModalSetup] = useState(false);
  const [focusedInput, setFocusedInput] = useState(null);
  const [stateSearchValue, setSearchValue] = useState({
    monthYear: monthYearDebt2 ? monthYearDebt2 : moment().format("YYYY-MM"),
    startDate: moment(paramsUrl.fromDate, "YYYY-MM-DD"),
    endDate: moment(paramsUrl.toDate, "YYYY-MM-DD"),
  });

  const lockDebt = useMemo(
    () => dataAmountIncurred.find((item) => item.LockedFromDebtsReport),
    [dataAmountIncurred],
  );

  const onClickSetup = () => {
    setIsShowModalSetup(true);
  };

  const handleCloseModalSetup = () => {
    setIsShowModalSetup(false);
  };

  const renderSetupDialog = () => {
    return (
      <div>
        <SetupDialog
          isShowModal={isShowModalSetup}
          screenName={`${SCREEN_NAME.INCURRED_IN_PERIOD.key}`}
          handleCloseModal={() => handleCloseModalSetup()}
        />
      </div>
    );
  };

  const exportExcelAll = async () => {
    try {
      await dispatch(
        exportExcel({
          data: mapData(dataAmountIncurred),
          displayColumnInfos: displayColumns,
          sheetName: `${SCREEN_NAME.INCURRED_IN_PERIOD.value}`,
          title: `${SCREEN_NAME.INCURRED_IN_PERIOD.value}`,
          companyInfo: dataItems,
          // formulas: aggregations
        }),
      );
      await setDisableExcel(false);
    } catch (error) {
      console.log(error);
      setDisableExcel(false);
    }
  };

  const createDocument = () => {
    const body = [
      [
        { text: "STT", style: "headerSection", bold: true },
        { text: `Tên chi phí`, style: "headerSection", bold: true },
        { text: `Ngày phát sinh`, style: "headerSection", bold: true },
        { text: `Số tiền`, style: "headerSection", bold: true },
        { text: `Ghi chú`, style: "headerSection", bold: true },
        { text: `Người giao`, style: "headerSection", bold: true },
        { text: `Người nhận`, style: "headerSection", bold: true },
        { text: `Ngày giao nhận`, style: "headerSection", bold: true },
      ],
    ];

    dataAmountIncurred.forEach((item, index) => {
      body.push([
        { text: index + 1, style: "headerSection", alignment: "center" },
        {
          text: item?.FeeName || item?.StandardFeeName,
          style: "headerSection",
        },
        {
          text: formmatDateToDDMMYYYYY(item.CreatedDate),
          style: "headerSection",
        },
        {
          text: formatNumberToReadableString(item.ContractTotalAmount),
          style: "headerSection",
        },
        { text: item.Note, style: "headerSection" },
        { text: item.AccountantName, style: "headerSection" },
        { text: item.ReceiverName, style: "headerSection" },
        {
          text: formmatDateToDDMMYYYYY(item.SettlementDate),
          style: "headerSection",
        },
      ]);
    });

    const total = dataAmountIncurred.reduce((prev, next) => {
      return (prev += next.ContractTotalAmount);
    }, 0);

    const totalDocument = [
      { text: `Tổng`, style: "headerSection", bold: true },
      { text: "", style: "headerSection" },
      { text: ``, style: "headerSection" },
      {
        text: formatNumberToReadableString(total),
        style: "headerSection",
        bold: true,
      },
      { text: ``, style: "headerSection" },
      { text: ``, style: "headerSection" },
      { text: ``, style: "headerSection" },
      { text: ``, style: "headerSection" },
    ];

    body.push(totalDocument);

    const docDefinition = {
      pageSize: "A4",
      pageOrientation: "portrait",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        {
          text: `PHÁT SINH TRONG KÌ ${paramsUrl.CustomerName}`,
          bold: true,
          fontSize: 13,
          alignment: "center",
        },
        {
          style: "commandTruckingTable",
          margin: 5,
          table: {
            widths: [30, 70, 65, 70, 50, 50, 50, 50],
            body: body,
          },
        },
        {
          columns: [
            [
              {
                text: "Xác nhận của Khách hàng",
                style: "",
                bold: true,
                fontSize: 11,
                alignment: "center",
              },
              {
                text: `(Ký và ghi rõ họ tên)`,
                fontSize: 10,
                italics: true,
                alignment: "center",
              },
            ],
            [
              {
                text: "Chữ ký đại diện công ty",
                style: "",
                bold: true,
                fontSize: 11,
                alignment: "center",
              },
              {
                text: `(Ký và ghi rõ họ tên)`,
                fontSize: 10,
                italics: true,
                alignment: "center",
              },
            ],
          ],
          // optional space between columns
          columnGap: 10,
          marginTop: 10,
          marginBottom: 15,
          style: "sign",
        },
      ],
    };
    return docDefinition;
  };

  const handlePrint = () => {
    pdfMake.createPdf(createDocument()).print();
  };

  const renderExportFile = () => {
    return (
      <div>
        <Row>
          <Col md="4" xs="4">
            <HeaderCardTitleAndZoom
              title={`PHÁT SINH TRONG KÌ ${paramsUrl.CustomerName}`}
            />
          </Col>
          <Col md="8" xs="8">
            <div className="d-flex" style={{ float: "right" }}>
              <CustomBtn
                icon={"fa fa-file-excel"}
                name={"Excel"}
                disabled={disableExcel}
                onHandleClick={() => {
                  setDisableExcel(true);
                  exportExcelAll();
                }}
              />
              <Button
                color="secondary"
                onClick={() => handlePrint()}
                stsyle={{ float: "right" }}
                className="btn ml-2"
              >
                <i className="fa fa-print" aria-hidden="true"></i> In
              </Button>
              <Button
                color="secondary"
                onClick={onClickSetup}
                className="btn ml-2"
              >
                <i className="fa fa-cog" aria-hidden="true"></i> Cài đặt
              </Button>
            </div>
          </Col>
        </Row>
      </div>
    );
  };

  const onSearch = (searchValue = stateSearchValue) => {
    const params = {
      ...searchValue,
      fromDate: moment(searchValue.startDate).format("YYYY-MM-DD"),
      toDate: moment(searchValue.endDate).format("YYYY-MM-DD"),
      CustomerId: paramsUrl.Id,
    };
    dispatch(getAmountIncurredByIdAction(params));
  };

  const onHandleDateChange = (startDate, endDate) => {
    const searchValue = {
      ...stateSearchValue,
      startDate: startDate,
      endDate: endDate,
    };
    setSearchValue(searchValue);
    onSearch(searchValue);
  };

  const renderSearchAddForm = () => {
    return (
      <Row>
        <Col className="align-items-center mb-2">
          <div>
            <Row style={{ display: "flex", justifyContent: "flex-start" }}>
              <Col lg={6} md={6} xs={12}>
                <InputGroup>
                  <InputGroupAddon
                    className="searchTextIcon"
                    addonType="prepend"
                  >
                    <InputGroupText>
                      <i className="fa fa-calendar mr-2"></i>Ngày phát sinh
                    </InputGroupText>
                  </InputGroupAddon>
                  <DateRangePicker
                    startDate={stateSearchValue.startDate}
                    endDate={stateSearchValue.endDate}
                    startDatePlaceholderText="Từ ngày"
                    endDatePlaceholderText="Đến ngày"
                    startDateId="startDate"
                    endDateId="endDate"
                    onDatesChange={({ startDate, endDate }) => {
                      onHandleDateChange(startDate, endDate);
                    }}
                    focusedInput={focusedInput}
                    onFocusChange={(focusedInput) =>
                      setFocusedInput(focusedInput)
                    }
                    isOutsideRange={(day) => false}
                    // displayFormat={() => getDefaultBrowserDateFormatString()}
                    enableOutsideDays
                    minimumNights={0}
                  />
                </InputGroup>
              </Col>
            </Row>
          </div>
        </Col>
      </Row>
    );
  };

  const linkTosettlementCustomer = (item) => {
    window.open(
      `/accounting/settlement-customer/${item.ConsignmentId}/${removeSpecialCharacterUrl(item.ConsigmentCode)}`,
    );
  };

  const handleChangeDebtsPaymentDate = (e, item) => {
    const DebtsPaymentDate = e.target.value;
    const payload = {
      DebtsPaymentDate,
      Id: item.Id,
    };
    dispatch(updateDebtsPaymentDate(payload))
      .then((res) => {
        onSearch();
        toast.info("Cập nhật thành công");
      })
      .catch((err) => {
        toast.error("Cập nhật thất bại");
      });
  };

  const mapData = (data) => {
    return data
      .filter((item) => (lockDebt && item.LockedFromDebtsReport) || !lockDebt)
      .map((item, index) => {
        return {
          ...item,
          STT: index + 1,
          FeeName: item?.FeeName || item?.StandardFeeName,
          DateArise: formmatDateToDDMMYYYYY(item.CreatedDate),
          Payment: formatNumberToReadableString(item.ContractTotalAmount),
          Note: item.Note,
          Deliver: item.AccountantName,
          Receiver: item.ReceiverName,
          ReceivedDate: formmatDateToDDMMYYYYY(item.SettlementDate),
          UpdateBy: item.ModifiedBy,
          CreateBy: item.CreatedBy,
          DebtsPaymentDate: (
            <Input
              type="date"
              onChange={(e) => {
                handleChangeDebtsPaymentDate(e, item);
              }}
              value={formmatDateToYYYYMMDD(item?.DebtsPaymentDate)}
            />
          ),
          ConsigmentCode: (
            <div
              style={{ cursor: "pointer", color: "#0075ff" }}
              onClick={() => linkTosettlementCustomer(item)}
            >
              {item.ConsigmentCode}
            </div>
          ),
        };
      });
  };

  const handleSearch = (value) => {
    const searchValue = {
      ...stateSearchValue,
      DateArise: value.DateArise,
      ReceivedDate: value.ReceivedDate,
      ConsigmentCode: value.ConsigmentCode,
      FeeName: value.FeeName,
      Deliver: value.Deliver,
      Receiver: value.Receiver,
      CreateBy: value.CreateBy,
      Note: value.Note,
      UpdateBy: value.UpdateBy,
    };
    setSearchValue(searchValue);
    onSearch(searchValue);
  };

  const renderTableData = () => {
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.INCURRED_IN_PERIOD.key}TableData`}
          hover
          bordered
          striped
          responsive
          ref={tableRef}
          loading={loading}
          dataSource={mapData(dataAmountIncurred)}
          column={displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          pagination={{
            customizable: true,
          }}
          allowSelection
          columnsFixed={4}
          summaryBy={{
            label: "Tổng",
            aggregations: [
              {
                index: "Payment",
                func: "sum",
              },
            ],
          }}
          filterBy={{
            FeeName: "input",
            // Payment: 'input',
            Note: "input",
            Deliver: "input",
            Receiver: "input",
            CreateBy: "input",
            UpdateBy: "input",
            ReceivedDate: "date",
            DateArise: "date",
            ConsigmentCode: "input",
            onSearch: handleSearch,

            // ConsigmentCode: 'input'
          }}
        />
      </React.Fragment>
    );
  };

  useEffect(() => {
    dispatch(fetchSetupDialogColumns(`${SCREEN_NAME.INCURRED_IN_PERIOD.key}`));
    onSearch();
  }, []);

  return (
    <div>
      <Row>
        <Col>
          <Card className={styleWithCard()}>
            {renderSetupDialog()}
            <CardHeader>{renderExportFile()}</CardHeader>
            <CardBody>
              {renderSearchAddForm()}
              {renderTableData()}
            </CardBody>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
