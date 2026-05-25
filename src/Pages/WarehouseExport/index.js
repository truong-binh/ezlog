import React, { Fragment } from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import Select from "react-select";
// import { CTooltip } from '@coreui/react'
import { toast, ToastContainer } from "react-toastify";
import ReactTooltip from "react-tooltip";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
} from "reactstrap";
import { getAll } from "actions/employees";
import {
  actionGetAllSparePart,
  getAllSparePartGroup,
} from "actions/repair/sparePartsManagement";
import { getAllSuppier } from "actions/repair/supplier";
import { actionCalculateRemainingAmount } from "actions/report/warehouse";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction.js";
import { actionGetAllUnitType } from "actions/unittype";
import { getInteralVehicles } from "actions/vehicleInfoManagementActions";
import { updateShowAlert } from "actions";
import {
  actionDeleteWarehouseExport,
  actionGetWarehouseExportPerPage,
  createWarehouseExport,
  searchBySparepart,
  updateWarehouseExport,
} from "actions/warehouseExport";
import { downloadExcel } from "commons/exportUtils.js";
import { convertPriceNumber, formatedNumber } from "commons/formatedNumber";
import { formatNumberToReadableString } from "commons/MathUtils.js";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  combinePlateNo,
  composeDriverName,
  mapValueToFieldReport,
  renderHeaderReportPrint,
} from "commons/utils.js";
import {
  CUSTOMER_TYPE,
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  PAGE_SIZE,
  TIME_SHOW_ALERT_MESS,
} from "const/common.js";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant.js";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import moment from "moment";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import { toastError, toastInfo } from "views/renderToast";
import SetupDialog from "views/SetupDialog/index.js";

import {
  columnHeaderPaymentBehaft,
  columnPaymentBehaft,
  styleExportFile,
} from "./columRenderFile.js";
// import { formmatDateToDDMMYYYYY } from '../../commons/utils';
import {
  contentSettlement,
  renderSignBill,
  // renderSignTypeBill
} from "./commonsPrintBoby.js";
import MyFormCreateUpdate from "./form/edit";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./react_dates_overrides.css";
import { EditOutlined, FileExcelOutlined, PlusOutlined, PrinterOutlined, SettingOutlined, UnorderedListOutlined } from '@ant-design/icons';
import { Tooltip } from "antd";

pdfMake.vfs = pdfFonts;
const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);
const TOAST_CONTAINER_ID = "WarehouseExportToastContainerId";
// const searchFields = [
//   {
//     value: 1,
//     label: 'Tên vật tư',
//     placeholder: 'Nhập tên vật tư'
//   },
//   {
//     value: 2,
//     label: 'Mã vật tư',
//     placeholder: 'Nhập mã vật tư'
//   },
//   {
//     value: 3,
//     label: 'Nhà cung cấp',
//     placeholder: 'Chọn nhà cung cấp'
//   },
//   {
//     value: 4,
//     label: 'Người xuất',
//     placeholder: 'Chọn người xuất'
//   },
//   {
//     value: 5,
//     label: 'Người nhận',
//     placeholder: 'Chọn người nhập'
//   },
//   {
//     value: 6,
//     label: 'Số xe',
//     placeholder: 'Chọn số xe'
//   }
// ];
// const SEARCH_SPARE_PARTS_MODE = 1;
// const searchSelect = [3, 4, 5, 6];
// const searchText = [1, 2];
const PAGE_SIZE_SEARCH_ALL = 10000000;

class WarehouseExport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      listPerPage: [],
      searchValue: "",
      showSearch: true,
      month: moment().format("YYYY-MM"),
      // startDate: moment().startOf('month'),
      // endDate: moment(),
      idParams: "",
      isShowModal: false,
      modalStatus: "create",
      modalData: [],
      screenName: "WarehouseExport",
      isShowModalSetup: false,
      endDate: null,
      startDate: null,
      searchField: null,
      searchSelectValue: null,
      options: [],
      searchParams: {},
    };
    this.table = React.createRef();
    this.myRef = {};
  }

  componentDidMount() {
    this.props.fetchSetupDialogColumns(this.state.screenName);
    // this.props.getWarehouseExportPerPage(1, PAGE_SIZE);
    this.handleSearch();
    this.props.getAllUnitType();
    // this.props.getAllSparepart();
    this.props.getSettingInfoByGroupId(2);
    this.props.getInteralVehicles();
    this.props.getAllEmployee();
    this.props.getAllProvider(CUSTOMER_TYPE.SPAREPART_PROVIDER);
    this.props.getAllSparePartGroup();
  }

  showToastError = () => {
    toastError(this, this.props.message, TOAST_CONTAINER_ID);
  };

  showToastSuccess = () => {
    toastInfo(this, this.props.message, TOAST_CONTAINER_ID);
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.warehouseExportStore !== this.props.warehouseExportStore) {
      if (
        nextProps.warehouseExportStore.isShowMessage &&
        nextProps.warehouseExportStore.message &&
        nextProps.warehouseExportStore.typeMessage
      ) {
        const message = nextProps.warehouseExportStore.message;
        const typeMessage = nextProps.warehouseExportStore.typeMessage;
        if (typeMessage === "error") {
          toast.error(message, {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        } else {
          toast.info(message, {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        }
        this.props.updateShowAlert();
      }
    }
  }

  onClickSetup = () => {
    this.setState({
      isShowModalSetup: !this.state.isShowModalSetup,
    });
  };

  onClickDownloadExcel() {
    downloadExcel(
      `${this.state.screenName}TableDataHidden`,
      `Báo cáo xuất kho.xlsx`,
      "Data",
      this.props.displayColumnInfos,
      "Quản lý xuất kho",
      this.props.dataItems,
    );
  }

  onClickEdit(item) {
    this.setState({
      modalData: item,
      isShowModal: true,
      modalStatus: "edit",
    });
  }

  handleOpenModal(status, modalData) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalData: modalData,
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false,
    });
  }

  handleCloseModalSetup() {
    this.setState({
      isShowModalSetup: false,
    });
  }

  getSearchParams = (searchParams = this.state.searchParams) => {
    const SparePartGroupId =
      searchParams?.searchSelectValue !== undefined
        ? searchParams?.searchSelectValue?.value || ""
        : this.state.searchSelectValue?.value || "";
    const startDateValue = searchParams?.startDate ?? this.state.startDate;
    const endDateValue = searchParams?.endDate ?? this.state.endDate;
    const startDate = startDateValue
      ? moment(startDateValue).format("YYYY-MM-DD")
      : "";
    const endDate = endDateValue
      ? moment(endDateValue).format("YYYY-MM-DD")
      : "";
    const CustomerId = (searchParams.ProviderInfo || [])
      .map((item) => item.Id)
      .join(",");
    const Exporter = searchParams?.Exporter ?? null;
    const Receiver = searchParams?.Receiver ?? null;
    const params = {
      SparePartGroupId,
      startDate,
      endDate,
      CustomerId,
      Receiver,
      Exporter,
      TractorTrailer: searchParams.PlateNo,
      SparePartName: searchParams.SparePartName,
      SparePartCode: searchParams.SparePartCode,
    };
    return params;
  };

  handleSearch = (
    pageNo = 1,
    searchParams = this.state.searchParams,
    searchAll = false,
    paginationSize = import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE,
  ) => {
    const params = this.getSearchParams(searchParams);
    const searching = Object.keys(params).some((field) => params[field]);
    const pageSize = searchAll
      ? PAGE_SIZE_SEARCH_ALL
      : paginationSize;
    this.props.searchBySparepart(pageNo, pageSize, params);
    // if (searching) this.props.searchBySparepart(pageNo, pageSize, params);
    // else this.props.getWarehouseExportPerPage(pageNo, pageSize);
  };

  onTextSearchKeyUp = (event) => {
    if (event.key === "Enter") {
      this.handleSearch();
    }
  };

  changePageData = (pageNo, pageSize) => {
    this.handleSearch(pageNo, this.state.searchParams, false, pageSize);
  };

  onClickDownloadPdf() {}

  onTextSearchChange(value) {
    this.setState({
      searchValue: value.target.value,
    });
  }

  toFloat(number) {
    const result = Number(parseFloat(number).toFixed(2));
    return !isNaN(result) ? result : null;
  }

  onHandleSubmit(payload) {
    let data = {
      ...payload,
      ProposalNo: payload.ProposalNo ?? "",
      WarehouseExportOrderId: payload.WarehouseExportOrderId
        ? payload.WarehouseExportOrderId
        : 0,
      // SparePartInfo: payload.SparePartId,
      SparePartId: payload.SparePartId.Id
        ? payload.SparePartId.Id
        : payload.SparePartId,
      WarehouseId:
        typeof payload.Storage !== "object"
          ? payload.Storage
            ? payload.Storage
            : null
          : payload.Storage && payload.Storage.Id
            ? payload.Storage.Id
            : null,
      CarId:
        typeof payload.PlateNo === "object"
          ? payload.PlateNo?.Id
            ? payload.PlateNo.Id
            : null
          : payload.PlateNo
            ? payload.PlateNo
            : null,
      RequestNumberExport: 0,
      RealNumberExport: convertPriceNumber(payload.Quantity),
      NumberExported: 0,
      Cost: convertPriceNumber(payload.UnitPrice),
      ExportDate: moment(payload.ExportDate).format("YYYY-MM-DD"),
      Description: null,
      // TotalMoney: convertPriceNumber(payload.TotalAmount),
      SparePartInfo: payload.SparePartInfo
        ? payload.SparePartInfo
        : payload.SparePartId,
      WarehouseExportOrder: {
        Id: payload.WarehouseExportOrder?.Id ?? 0,
        Code: payload.WarehouseExportOrderCode
          ? payload.WarehouseExportOrderCode
          : null,
        Name: payload.WarehouseExportOrderName
          ? payload.WarehouseExportOrderName
          : null,
        WarehouseId:
          typeof payload.Storage !== "object"
            ? payload.Storage
              ? payload.Storage
              : null
            : payload.Storage && payload.Storage.Id
              ? payload.Storage.Id
              : null,
        ExporterId:
          typeof payload.ExporterId !== "object"
            ? payload.ExporterId
              ? payload.ExporterId
              : null
            : payload.ExporterId && payload.ExporterId.Id
              ? payload.ExporterId.Id
              : null,
        ReceiverId:
          typeof payload.ReceiverId !== "object"
            ? payload.ReceiverId
              ? payload.ReceiverId
              : null
            : payload.ReceiverId && payload.ReceiverId.Id
              ? payload.ReceiverId.Id
              : null,
        TotalMoney: convertPriceNumber(payload.TotalMoney),
        Reason: payload.Reason ? payload.Reason : "",
        OriginVoucher: null,
        Status:
          payload.WarehouseExportOrder && payload.WarehouseExportOrder.Status
            ? payload.WarehouseExportOrder.Status
            : 1,
        Description: null,
        WarehouseExportOrderDetails: [],
      },
      TotalMoney: convertPriceNumber(payload.TotalMoney),
      CustomerInfo: payload.CustomerInfo
        ? payload.CustomerInfo
        : payload.CustomerId,
      CustomerId: getValue(payload.CustomerId),
      SparePartDetails: payload.Serial,
      EquipmentCategoryId: getValue(payload.EquipmentCategoryId),
    };
    let actionPromise;
    const initDateForCalculateRemain = moment(payload.ExportDate).format(
      "YYYY-MM",
    );
    if (this.state.modalStatus === "create") {
      // create data
      actionPromise = this.props.createWarehouseExport(data);
    } else {
      // update data
      actionPromise = this.props.updateWarehouseExport(data);
    }
    actionPromise
      .then((res) => {
        this.setState({
          isShowModal: false,
        });
        this.props
          .actionCalculateRemainingAmount(initDateForCalculateRemain)
          .then(() => {
            this.handleSearch(1);
            // this.props.getWarehouseExportPerPage(1, PAGE_SIZE);
          });

        this.showToastSuccess();
      })
      .catch((err) => {
        this.showToastError();
      });
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName="WarehouseExport"
          handleCloseModal={() => this.handleCloseModalSetup()}
        />
      </div>
    );
  }

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Quản lý xuất kho" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create")}
              >
                <PlusOutlined/> Thêm mới
              </Button>
              <Tooltip title="1 trang">
                <Button
                  className="second-btn"
                  onClick={() => this.handleSearch(1, undefined, true)}
                >
                  <UnorderedListOutlined />
                </Button>
              </Tooltip>
              <Button
                className="second-btn"
                onClick={(event) => this.onClickDownloadExcel()}
              >
                <FileExcelOutlined/>
              </Button>
              {/* <Button
                className="btn"
                onClick={(event) => this.onClickDownloadPdf()}
              >
                <i className="fa fa-file-pdf" style={{ color: 'red' }}></i> Pdf
              </Button>
              {' '}
              <Button
                className="btn"
                onClick={(event) => this.onClickPrintPdf()}
              >
                <i className="fa fa-print"></i> Print
              </Button>
              {' '} */}
              <Tooltip title="Cài đặt">
                <Button
                  className="second-btn"
                  onClick={this.onClickSetup}
                >
                  <SettingOutlined/>
                </Button>
              </Tooltip>
              {/* <PrintView ref={el => (this.componentRef = el)} /> */}
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  renderHeaderTable() {
    const { listSparepart } = this.props;
    const listSparepartRender1 = listSparepart
      ? listSparepart.map((item) => {
          return {
            label: `${item.SparePartName}`,
            value: item.Id,
          };
        })
      : [];
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal("create")}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal("create")}>
                  {this.state.modalStatus === "create"
                    ? "Thêm mới dữ liệu"
                    : "Cập nhật dữ liệu"}
                </ModalHeader>
                <ModalBody>
                  <MyFormCreateUpdate
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalData}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
                    listSparepartRender1={listSparepartRender1}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  mapValueDisplayDocument = (value, indexValue, i, data) => {
    switch (indexValue) {
      case "no":
        return i + 1;
      case "Price":
        return data.Price ? formatNumberToReadableString(data.Price) : "";
      case "total":
        return data.Price && data.SparePartRemain && data.Import && data.Export
          ? formatNumberToReadableString(
              parseInt(data.Price) *
                (parseInt(data.SparePartRemain ? data.SparePartRemain : 0) +
                  parseInt(
                    data.Import !== undefined && data.Import !== null
                      ? data.Import
                      : 0,
                  ) -
                  parseInt(
                    data.Export !== undefined && data.Export !== null
                      ? data.Export
                      : 0,
                  )),
            )
          : 0;
      case "Remain": {
        let SparePartRemain = parseInt(
          data.SparePartRemain !== undefined && data.SparePartRemain !== null
            ? data.SparePartRemain
            : 0,
        );
        let importData = parseInt(
          data.Import !== undefined && data.Import !== null ? data.Import : 0,
        );
        let exportData = parseInt(
          data.Export !== undefined && data.Export !== null ? data.Export : 0,
        );
        return SparePartRemain + importData - exportData;
      }

      default:
        return value !== undefined && value !== null ? value : "";
    }
  };

  onHandleDateChange = (startDate, endDate) => {
    this.setState({ startDate, endDate });
    const searchParams = { ...this.state.searchParams, startDate, endDate };
    const pageNo = 1;
    this.handleSearch(pageNo, searchParams);
  };

  handleChangeSearchMode = (value) => {
    this.setState({ searchSelectValue: value }, () => {
      const searchParams = {
        ...this.state.searchParams,
        searchSelectValue: value,
      };
      const pageNo = 1;
      this.handleSearch(pageNo, searchParams);
    });
  };

  renderSearchAddForm() {
    const { listSparepart } = this.props;
    // const listSparepartRender = listSparepart
    //   ? listSparepart.map((item) => {
    //       return {
    //         label: `${item.SparePartName}`,
    //         value: item.Id
    //       };
    //     })
    //   : [];
    // const cardBorderStyle = this.state.showSearch
    //   ? {
    //       border: '1px solid #c8ced3',
    //       borderRadius: 5
    //     }
    //   : {
    //       borderTop: '1px solid #c8ced3',
    //       borderLeft: 'none',
    //       borderRight: 'none',
    //       borderBottom: 'none',
    //       borderRadius: 0
    //     };

    return (
      <Row className="align-items-center">
        <Col lg={3} md={6} sm={12}>
          <Select
            options={this.props.SparePartGroup}
            placeholder="Chọn loại kho"
            onChange={(value) => this.handleChangeSearchMode(value)}
            value={this.state.searchSelectValue}
            isClearable
          />
        </Col>
        <Col md={8} lg={6} sm={12}>
          {/* <FormGroup> */}
          {/* <Label>Ngày sửa chữa</Label> */}
          <InputGroup>
            <InputGroupAddon addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"></i>
              </InputGroupText>
            </InputGroupAddon>
            <DateRangePicker
              startDate={this.state.startDate}
              startDatePlaceholderText="Từ ngày"
              endDatePlaceholderText="Đến ngày"
              startDateId="startDate"
              endDate={this.state.endDate}
              endDateId="endDate"
              onDatesChange={({ startDate, endDate }) =>
                this.onHandleDateChange(startDate, endDate)
              }
              focusedInput={this.state.focusedInput}
              onFocusChange={(focusedInput) => this.setState({ focusedInput })}
              isOutsideRange={(day) => false}
              displayFormat="DD/MM/YYYY"
              enableOutsideDays
              showClearDates
            />
          </InputGroup>
        </Col>
      </Row>
    );
  }

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className="header-table-actions-and-paging">
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.changePageData(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.changePageData(page, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  onClickDelete(item) {
    const { ExportDate } = item;
    const initDateForCalculateRemain = moment(ExportDate).format("YYYY-MM");
    this.props
      .actionDeleteWarehouseExport(item)
      .then(() => {
        // console.log('Delete success');
        this.showToastSuccess();
        let pageNo = this.props.pagination.pageNo;
        if (this.props.listSparepart.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        this.props
          .actionCalculateRemainingAmount(initDateForCalculateRemain)
          .then(() => {
            this.handleSearch(pageNo);
            // this.props.getWarehouseExportPerPage(pageNo, parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE));
          });
      })
      .catch((err) => {
        this.showToastError();
        return err;
      });
  }

  toastSuccess = () => {
    if (this.toastId) {
      toast.dismiss(this.toastId);
    }
    this.toastId = toast.info(this.props.message, {
      containerId: TOAST_CONTAINER_ID,
    });
  };

  mapValueDisplayDocumentPayment = (indexValue, i, item) => {
    switch (indexValue) {
      case "STT":
        return i + 1;
      case "SparePartName":
        return item.SparePartInfo && item.SparePartInfo.SparePartName
          ? item.SparePartInfo.SparePartName
          : "";
      case "SparePartCode":
        return item.SparePartInfo && item.SparePartInfo.SparePartCode
          ? item.SparePartInfo.SparePartCode
          : "";
      case "Storage":
        return item.WarehouseStore && item.WarehouseStore.Name
          ? item.WarehouseStore.Name
          : null;
      case "ExportDate":
        return moment(item.ExportDate).format("DD/MM/YYYY");
      case "Quantity":
        return item.RealNumberExport;
      case "Unit":
        return this.getUnit(item.SparePartInfo);
      case "UnitPrice":
        return formatedNumber(item.Cost);
      case "TotalMoney":
        return formatedNumber(item.TotalMoney);
      case "ProposalNo":
        return item?.WarehouseExportOrder?.ProposalNo ?? "";
      default:
        return "";
    }
  };

  createTableDataPayment(item) {
    const isStyleCurrency = ["TotalMoney", "UnitPrice"];
    const styleCenter = ["STT", "Quantity"];
    return columnPaymentBehaft.map((column, i) => {
      return {
        text: this.mapValueDisplayDocumentPayment(column.index, i, item),
        fontSize: 10,
        alignment: isStyleCurrency.includes(column.index + "")
          ? "right"
          : styleCenter.includes(column.index + "")
            ? "center"
            : "",
      };
    });
  }

  createDocDefinitionPaymentBehaft(data) {
    const arr = this.createTableDataPayment(data);
    let companyName = mapValueToFieldReport(
      this.props.dataItems,
      "Report_Company_Name",
    );
    const contentSettlementObj = contentSettlement;
    // const moneyString = readNumber(data.TotalMoney);
    const docDefinitionPaymentBehaft = {
      pageSize: "A5",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        {
          text: contentSettlementObj.titlePaymentbehaft,
          style: "header_payment",
        },
        {
          text: contentSettlementObj.date,
          alignment: "center",
          margin: [0, 0, 0, 10],
          fontSize: "10",
          italics: true,
        },
        {
          text: `Kính gửi : BGĐ ${companyName !== undefined && companyName !== null ? companyName : ""}`,
          alignment: "left",
          margin: [0, 0, 0, 5],
          style: "sendto",
        },
        {
          margin: [0, 0, 0, 5],
          columns: [
            {
              width: "50%",
              text: `Tên tôi là :`,
              alignment: "left",
              fontSize: 10,
            },
            {
              width: "50%",
              text: `MNV : `,
              alignment: "left",
              fontSize: 10,
            },
          ],
          // optional space between columns
          columnGap: 10,
        },
        {
          text: `Bộ phận : ${
            data.Employee !== undefined && data.Employee !== null
              ? data.Employee.JobPositionName
              : ""
          }`,
          alignment: "left",
          margin: [0, 0, 0, 10],
          fontSize: 10,
        },
        {
          style: "tableExample",
          table: {
            headerRows: 2,
            fontSize: 10,
            widths: [30, "*", 70, 70, 50],
            body: [columnHeaderPaymentBehaft, arr],
          },
        },
        // {
        //   text: `Đề nghị thanh toán số tiền : ${
        //     data.TotalMoney !== undefined && data.TotalMoney !== null
        //       ? formatNumberToReadableString(data.TotalMoney)
        //       : ''
        //   } VNĐ`,
        //   alignment: 'left',
        //   margin: [0, 0, 0, 5],
        //   fontSize: 10
        // },
        // {
        //   text: `Viết bằng chữ : ${moneyString} đồng`,
        //   alignment: 'left',
        //   margin: [0, 5, 0, 5],
        //   fontSize: 10
        // },
        renderSignBill(),
        // renderSignTypeBill()
        // {
        //   text: ".........., ngày ..... tháng ..... năm 20.....",
        //   style: "author",
        // },
        // { text: "Người lập phiếu", style: "author" },
      ],
      styles: styleExportFile,
      defaultStyle: {
        // alignment: 'justify'
      },
    };
    return docDefinitionPaymentBehaft;
  }

  onClickPrintPdf(item) {
    const docDefinitionPaymentBehaft =
      this.createDocDefinitionPaymentBehaft(item);
    pdfMake.createPdf(docDefinitionPaymentBehaft).print();
  }

  renderActions(item, i) {
    return (
      <React.Fragment>
        <div className="action-btn">
          <Button
            className="button-action"
            onClick={(event) => this.onClickPrintPdf(item)}
          >
            <PrinterOutlined/>
          </Button>
          <Button
            className="button-action"
            onClick={() => this.onClickEdit(item)}
          >
            <EditOutlined/>
          </Button>
          <DeletePopConfirm
            onOk={() => this.onClickDelete(item)}
            onCancel={() => {}}
            confirmTitle={"Thông báo"}
            okText={"Xóa"}
            cancelText={"Hủy"}
            okIcon={"fa fa-check"}
            cancelIcon={"fa fa-times"}
            className="button-action"
          />
        </div>
      </React.Fragment>
    );
  }
  getUnit(sparePartInfo) {
    if (!sparePartInfo || !sparePartInfo.Unit) return null;
    const unitTypes = this.props.unitTypes;
    const unit = unitTypes.filter((type) => type.Id === sparePartInfo.Unit);
    return unit[0] && unit[0].Abbr ? unit[0].Abbr : null;
  }
  getPlateNo(vehicleId) {
    const allVehicles = this.props.allVehicles;
    const vehicles = allVehicles.filter((item) => item.Id === vehicleId);
    if (vehicles && vehicles.length > 0) {
      const vehicle = vehicles[0];
      return vehicle.PrePlateNo && vehicle.PlateNo
        ? `${vehicle.PrePlateNo}-${vehicle.PlateNo}`
        : null;
    }
    return null;
  }

  getArrayRow(param) {
    let check = Array.isArray(param);
    if (!check) {
      return;
    }
    let result = [];
    let lengthParam = param.length;
    if (lengthParam < 4) {
      param.forEach((element) => {
        result.push(element.Serial);
      });
    } else {
      let shortParam = [param[0], param[1], param[2], "..."];
      shortParam.forEach((item) => {
        let element = item.Serial ? item.Serial : item;
        result.push(element);
      });
    }
    return result;
  }

  getArraySerialRow(param, hidden) {
    let check = Array.isArray(param);
    if (!check) {
      return;
    }
    let result = [];
    let lengthParam = param.length;
    if (lengthParam < 4) {
      param.forEach((element) => {
        result.push(element.Serial);
      });
    } else if (hidden) {
      result = [param[0].Serial, param[1].Serial, param[2].Serial, "..."];
    } else {
      result = [param[0].Serial, param[1].Serial, param[2].Serial];
      let tooltip = "";
      param.forEach((item, index) => {
        let last = index === param.length - 1;
        if (index > 2) {
          tooltip += item.Serial + (last ? "" : ", ");
        }
      });
      result[3] = (
        <Fragment>
          <p data-tip={tooltip} data-for={tooltip}>
            ...
          </p>
          <ReactTooltip id={tooltip} />
        </Fragment>
      );
    }
    return result;
  }

  componentDidUpdate() {
    ReactTooltip.rebuild();
  }

  renderEmployeesName = (item) => {
    // console.log('item', item);
    if (!item) return "";
    const firstName = item.FirstName ? item.FirstName : "";
    const lastName = item.LastName ? item.LastName : "";
    const name = firstName + " " + lastName;
    return name;
  };

  setValueSearchAndSearch = (searchParams) => {
    this.setState({ searchParams });
    this.handleSearch(1, searchParams);
  };

  renderTableData() {
    const { loading } = this.props;
    const { dataSource, suppliers, employees } = this.props;
    const pageNo =
      this.props.pagination && this.props.pagination.pageNo
        ? this.props.pagination.pageNo
        : 1;
    return (
      <React.Fragment>
        <CustomizeTable
          bordered
          responsive
          // ref={this.table}
          id={`${this.state.screenName}TableData`}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.columns}
          className={styleWithScrollTable("max-content-carmanage")}
          loading={loading}
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          dataSource={dataSource.map((item, i) => {
            return {
              ...item,
              STT: i + 1 + PAGE_SIZE * (pageNo - 1),
              SparePartName:
                item.SparePartInfo && item.SparePartInfo.SparePartName
                  ? item.SparePartInfo.SparePartName
                  : "",
              SparePartCode:
                item.SparePartInfo && item.SparePartInfo.SparePartCode
                  ? item.SparePartInfo.SparePartCode
                  : "",
              ExportDate: item.ExportDate
                ? moment(item.ExportDate).format("DD/MM/YYYY")
                : "",
              PlateNo: this.getPlateNo(item.CarId),
              Quantity: item.RealNumberExport,
              UnitPrice: formatedNumber(item.Cost),
              TotalAmount: item.TotalMoney
                ? formatedNumber(item.TotalMoney)
                : "",
              Storage:
                item.WarehouseStore && item.WarehouseStore.Name
                  ? item.WarehouseStore.Name
                  : null,
              Reason:
                item.WarehouseExportOrder && item.WarehouseExportOrder.Reason
                  ? item.WarehouseExportOrder.Reason
                  : null,
              actions: this.renderActions(item, i),
              Unit: this.getUnit(item.SparePartInfo),
              Serial: this.getArraySerialRow(item.SparePartDetails),
              EquipmentCategory: item?.EquipmentCategory?.Name ?? "",
              ProviderInfo: item?.CustomerInfo?.CustomerName ?? "",
              Exporter: this.renderEmployeesName(
                item?.WarehouseExportOrder?.Exporter ?? null,
              ),
              Receiver: this.renderEmployeesName(
                item?.WarehouseExportOrder?.Receiver ?? null,
              ),
              ProposalNo: item?.WarehouseExportOrder?.ProposalNo ?? "",
            };
          })}
          pagination={{
            customizable:
              this.props.loading || this.props.pagination.totalPage <= 1,
            onChange: (e) => this.changePageData(e),
            total: this.props.pagination.totalRecord,
            current: this.props.pagination.pageNo,
          }}
          allowSelection
          filterBy={{
            SparePartName: "input",
            SparePartCode: "input",
            ProviderInfo: suppliers,
            Exporter: "input",
            Receiver: "input",
            PlateNo: "input",
            onSearch: this.setValueSearchAndSearch,
          }}
          summaryBy={{
            label: "Tổng",
            aggregations: ["TotalAmount", "Quantity"].map((field) => ({
              index: field,
              func: "sum",
            })),
          }}
        />
        <div style={{ display: "none" }}>
          <CustomizeTable
            bordered
            responsive
            // ref={this.table}
            id={`${this.state.screenName}TableDataHidden`}
            pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
            column={this.props.columns}
            className={styleWithScrollTable("max-content-carmanage")}
            loading={loading}
            messageOnEmpty={
              this.props.isSearch
                ? EMPTY_SEARCH_RESULT_MSG
                : EMPTY_PAGING_RESULT_MSG
            }
            dataSource={dataSource.map((item, i) => {
              return {
                ...item,
                STT: i + 1 + PAGE_SIZE * (pageNo - 1),
                SparePartName:
                  item.SparePartInfo && item.SparePartInfo.SparePartName
                    ? item.SparePartInfo.SparePartName
                    : "",
                SparePartCode:
                  item.SparePartInfo && item.SparePartInfo.SparePartCode
                    ? item.SparePartInfo.SparePartCode
                    : "",
                ExportDate: item.ExportDate
                  ? moment(item.ExportDate).format("DD/MM/YYYY")
                  : "",
                PlateNo: this.getPlateNo(item.CarId),
                Quantity: item.RealNumberExport,
                UnitPrice: formatedNumber(item.Cost),
                TotalAmount: item.TotalMoney
                  ? formatedNumber(item.TotalMoney)
                  : "",
                Storage:
                  item.WarehouseStore && item.WarehouseStore.Name
                    ? item.WarehouseStore.Name
                    : null,
                Reason:
                  item.WarehouseExportOrder && item.WarehouseExportOrder.Reason
                    ? item.WarehouseExportOrder.Reason
                    : null,
                // actions: this.renderActions(item, i),
                Unit: this.getUnit(item.SparePartInfo),
                Serial: this.getArraySerialRow(item.SparePartDetails, true),
                EquipmentCategory: item?.EquipmentCategory?.Name ?? "",
                ProviderInfo: item?.CustomerInfo?.CustomerName ?? "",
                Exporter: this.renderEmployeesName(
                  item?.WarehouseExportOrder?.Exporter ?? null,
                ),
                Receiver: this.renderEmployeesName(
                  item?.WarehouseExportOrder?.Receiver ?? null,
                ),
                ProposalNo: item?.WarehouseExportOrder?.ProposalNo ?? "",
              };
            })}
            // pagination={{
            //   customizable: this.props.loading || this.props.pagination.totalPage <= 1,
            //   onChange: (e) => this.changePageData(e),
            //   total: this.props.pagination.totalRecord,
            //   current: this.props.pagination.pageNo
            // }}
            summaryBy={{
              label: "Tổng",
              aggregations: ["TotalAmount", "Quantity"].map((field) => ({
                index: field,
                func: "sum",
              })),
            }}
          />
        </div>
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        <Row>
          {/* {this.renderShowAlert()} */}
          <ToastContainer
            containerId={TOAST_CONTAINER_ID}
            position={toast.POSITION.TOP_CENTER}
          />
          <Col>
            <Card className={styleWithCard()}>
              {this.renderSetupDialog()}

              <CardHeader>{this.renderExportFile()}</CardHeader>

              <CardBody>
                {this.renderSearchAddForm()}
                {this.renderHeaderTable()}
                {this.renderTableData()}
                {this.renderPagination()}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

const mapStateToProps = (state) => ({
  ...state.warehouseExportStore,
  dataSource: state.warehouseExportStore.listPerPage,
  columns: state.setupDialogStore.displayColumns,
  unitTypes: state.unitTypeStore.unitType.data,
  listSparepart: state.SparePartStore.allData.data.data,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
  dataItems: state.settingInfoStore.dataItems,
  pagination: state.warehouseExportStore.pagination,
  allVehicles: normalizeToOptions(
    state.vehicleInfoStore.allData.data,
    combinePlateNo,
  ),
  isSearch: state.warehouseExportStore.isSearch,
  employees: normalizeToOptions(
    state.employeesReducer.listAll,
    composeDriverName,
  ),
  suppliers: normalizeToOptions(state.supplierStore.suppliers, "CustomerName"),
  SparePartGroup: normalizeToOptions(
    state.SparePartStore.sparePartGroup,
    "Name",
  ),
  // listAllEmployee: normalizeToOptions(state.employeesReducer.listAll, composeDriverName),
});

const mapDispatchToProps = (dispatch) => {
  return {
    getWarehouseExportPerPage: (pageNo, pageSize) =>
      dispatch(actionGetWarehouseExportPerPage(pageNo, pageSize)),
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getAllUnitType: () => dispatch(actionGetAllUnitType()),
    getAllSparepart: () => dispatch(actionGetAllSparePart()),
    updateWarehouseExport: (payload) =>
      dispatch(updateWarehouseExport(payload)),
    createWarehouseExport: (payload) =>
      dispatch(createWarehouseExport(payload)),
    getSettingInfoByGroupId: (id) => dispatch(getSettingInfoByGroupId(id)),
    updateShowAlert: () => dispatch(updateShowAlert()),
    getInteralVehicles: () => dispatch(getInteralVehicles()),
    actionDeleteWarehouseExport: (item) =>
      dispatch(actionDeleteWarehouseExport(item)),
    searchBySparepart: (pageNo, pageSize, value) =>
      dispatch(searchBySparepart(pageNo, pageSize, value)),
    getAllEmployee: () => dispatch(getAll()),
    getAllProvider: (id) => dispatch(getAllSuppier(id)),
    getAllSparePartGroup: () => dispatch(getAllSparePartGroup()),
    actionCalculateRemainingAmount: (month) =>
      dispatch(actionCalculateRemainingAmount(month)),
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(WarehouseExport);
