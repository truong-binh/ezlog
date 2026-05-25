import React from "react";
import { connect } from "react-redux";
import Select, { createFilter } from "react-select";
import { toast, ToastContainer } from "react-toastify";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  FormGroup,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
} from "reactstrap";
import { actiongetEmployeesRepair } from "actions/repair/repairManagement";
import {
  createAnnualFee,
  deleteAnnualFee,
  getDataPerPage,
  searchAnnualFee,
  searchAnnualFeeAll,
  updateAnnualFee,
} from "actions/report/annualFees";
import { getSettingInfoByGroupId } from "actions/settingInfo.js";
import { fetchSetupDialogColumns } from "actions/setupDialogAction.js";
import { decodeColumnsTree } from "commons/columnTreeUtils";
import exportExcel from "commons/export/exportExcel.js";
import { createPdfTableData } from "commons/exportUtils";
import { downloadExcelAll } from "commons/exportUtilsAll.js";
import { changeFormValues } from "commons/formUtils.js";
import { GetAllDataDowload } from "commons/GetAllDataDowload.js";
import {
  formatNumberToReadableString,
  numberOf,
  readNumber,
} from "commons/MathUtils.js";
import { getValue } from "commons/SelectUtils.js";
import { formmatDateToDDMMYYYYY } from "commons/utils";
import {
  createTableDocToPdfCustomer,
  isNull,
  mapValueToFieldReport,
  renderHeaderReportPrint,
} from "commons/utils.js";
import { SCREEN_NAME } from "const/common";
import {
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  PAGE_SIZE,
  TIME_SHOW_ALERT_MESS,
} from "const/common.js";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant.js";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import moment from "moment";
import { QUOTATION_LIST_NOTIFICATION_TOAST } from "Pages/Repair/PurchasingAndQuotation/components/QuotationList.js";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { change } from "redux-form";
import CustomizePaginationNew from "views/CustomizePaginationNew/index.js";
import CustomizeTable from "views/CustomizeTable/CustomizeTable.js";
import { toastError } from "views/renderToast.js";
import SetupDialog from "views/SetupDialog/index.js";
import { CustomBtn } from "views/UtitButton/CustomBtn.js";

import {
  columnHeaderPaymentBehaft,
  columnPaymentBehaft,
  styleExportFile,
} from "./columRenderFile.js";
import { contentSettlement, renderSignBill } from "./commonsPrintBoby.js";
import MyFormCreateUpdate from "./form/edit";
import { processingDataAnnualFees } from "./utils.js";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./react_dates_overrides.css";
import "./style.css";
import { EditOutlined, FilePdfTwoTone, PlusOutlined, PrinterOutlined, SettingOutlined } from '@ant-design/icons';
import { Tooltip } from "antd";

pdfMake.vfs = pdfFonts;
// const CustomizeTable = React.lazy(() => import('../../views/CustomizeTable/CustomizeTable'));
const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);
const dateMode = [
  {
    value: 1,
    label: "Tháng áp dụng",
  },
  {
    value: 2,
    label: "Tháng hết hạn",
  },
  {
    value: 3,
    label: "Tháng thanh toán",
  },
  // Tạm thời comment lại
  // ,
  // {
  //   value: 4,
  //   label: 'Mới mua'
  // }
];
const searchField = [
  {
    value: 1,
    label: "Loại phí",
    placeholder: "Nhập vào loại phí muốn tìm kiếm",
  },
  {
    value: 2,
    label: "Biển số xe",
    placeholder: "Nhập vào biểm số xe muốn tìm kiếm",
  },
  {
    value: 3,
    label: "Số mooc",
    placeholder: "Nhập vào số mooc muốn tìm kiếm",
  },
  {
    value: 4,
    label: "Nhà cung cấp",
    placeholder: "Nhập vào nhà cung cấp muốn tìm kiếm",
  },
];

class AnnualFees extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      listPerPage: [],
      searchValue: "",
      showSearch: true,
      isShowModal: false,
      modalStatus: "create",
      modalData: [],
      isShowModalSetup: false,
      currentPage: 1,
      searchPayload: {
        value: "",
        startDate: moment().startOf("month"),
        endDate: moment(),
        month: moment().format("YYYY-MM"),
      },
      isShowModalPrintPdf: false,
      searchMode: searchField[0],
      dateMode: dateMode[0],
      month: moment().format("YYYY-MM"),
      searchParams: {},
      disableExcel: false,
    };
    this.table = React.createRef();
  }

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns("AnnualFees")
      .then((res) => {
        // this.props.getDataPerPage(1, parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE));
        const params = this.props?.match?.params;
        const { plateNo, dateline } = params ?? null;
        if (plateNo && dateline) {
          const month = moment(dateline).format("YYYY-MM");
          this.setState({
            month,
            searchMode: searchField[1],
            searchPayload: { ...this.state.searchPayload, value: plateNo },
          });
        }
        this.handleSearch(1);
      })
      .catch((err) => {
        this.toastError();
      });

    this.props.getSettingInfoByGroupId(2);
    this.props.actiongetEmployeesRepair();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps != this.props) {
      const annualFeesStore = nextProps.annualFeesStore;
      if (annualFeesStore.isShowMessage && annualFeesStore.message) {
        if (annualFeesStore.typeMessage === "error") {
          toast.error(annualFeesStore.message, {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        } else {
          toast.info(annualFeesStore.message, {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        }
        setTimeout(() => {
          this.props.updateShowAlert();
        }, 2000);
      }
      const data = annualFeesStore.listPerPage.map((el) => {
        return { ...el, Fuelings: [{ FuelAmount: 1 }, { FuelAmount: 1 }] };
      });
      this.setState({
        listPerPage: data.map((item, i) => {
          const isActive = item.IsActive && moment(item.ExpireDate) >= moment();
          return {
            ...item,
            STT: i + 1 + PAGE_SIZE * (this.props.pagination.pageNo - 1),
            LicensePlate:
              item.TractorTrailerInfo?.PrePlateNo &&
              item.TractorTrailerInfo?.PlateNo
                ? item.TractorTrailerInfo.PrePlateNo +
                  "-" +
                  item.TractorTrailerInfo.PlateNo
                : "",
            FeeName: item.FeeCategory ? item.FeeCategory.Name : "",
            Duration: item.Expire,
            UnitPrice: !isNull(item.UnitPrice)
              ? formatNumberToReadableString(item.UnitPrice)
              : null,
            TotalAmount: !isNull(item.TotalAmount)
              ? formatNumberToReadableString(item.TotalAmount)
              : null,
            Depreciation: !isNull(item.Depreciation)
              ? formatNumberToReadableString(item.Depreciation)
              : null,
            CarInsuranceValue: item.CarInsuranceValue
              ? formatNumberToReadableString(item.CarInsuranceValue)
              : "",
            Supplier: item.Provider?.Name,
            Status: (
              <div style={{ textAlign: "center" }}>
                <Badge color={isActive ? "danger" : "success"}>
                  {isActive ? "Áp dụng" : "Không áp dụng"}
                </Badge>
              </div>
            ),
            // Status:
            //   item?.IsActive === false ? (
            //     <div style={{ textAlign: 'center' }}>
            //       <Badge color="success"> {'Hết hạn'}</Badge>
            //     </div>
            //   ) : item?.IsActive === true ? (
            //     <div style={{ textAlign: 'center' }}>
            //       <Badge color="secondary"> {'Áp dụng'}</Badge>
            //     </div>
            //   ) : null,

            Actions: this.renderActions(item),
          };
        }),
      });
    }
  }

  toggleAlert = () => {
    this.setState({
      renderAlert: !this.state.renderAlert,
    });
  };

  onClickSetup = () => {
    this.setState({
      isShowModalSetup: !this.state.isShowModalSetup,
    });
  };

  handleOpenModal(status) {
    const item = {
      ExpireDate: moment().format("yyyy-MM-DD"),
      Quantity: 1,
    };
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalData: item,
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

  onChangeSearchValue = (e) => {
    this.setState({
      searchValue: {
        value: e.target.value,
      },
    });
  };

  handleSearch = (
    page = 1,
    searchParams = this.state.searchParams,
    searchDate = this.state,
    pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)
  ) => {
    // const fromDate = this.state.searchPayload.startDate
    //   ? moment(this.state.searchPayload.startDate).format('YYYY-MM-DD')
    //   : '';
    // const toDate = this.state.searchPayload.endDate
    //   ? moment(this.state.searchPayload.endDate).format('YYYY-MM-DD')
    //   : '';

    const payload = this.setPayload(page, searchParams, searchDate, pageSize);
    // const fromDate = searchDate.month
    //   ? moment(searchDate.month)
    //       .startOf('M')
    //       .format('YYYY-MM-DD')
    //   : '';
    // const toDate = searchDate.month
    //   ? moment(searchDate.month)
    //       .endOf('M')
    //       .format('YYYY-MM-DD')
    //   : '';
    // const pageSize = import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE;
    // // const searchMode = this.state?.searchMode?.value;
    // const dateMode = searchDate?.dateMode?.value;
    // const payload = {
    //   fromDate,
    //   toDate,
    //   page,
    //   pageSize,
    //   dateMode,
    //   FeeName: searchParams.CategoryName,
    //   PlateNo: searchParams.LicensePlate,
    //   SemiTrailerNo: searchParams.Romoc,
    //   CustomerName: searchParams.Supplier
    // };

    this.props.actionSearchFee(payload).catch((err) => {
      this.toastError();
    });
  };

  setPayload(page = 1, searchParams, searchDate, pageSize = import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE) {
    const fromDate = searchDate.month
      ? moment(searchDate.month).startOf("M").format("YYYY-MM-DD")
      : "";
    const toDate = searchDate.month
      ? moment(searchDate.month).endOf("M").format("YYYY-MM-DD")
      : "";
    // const searchMode = this.state?.searchMode?.value;
    const dateMode = searchDate?.dateMode?.value;
    const payload = {
      fromDate,
      toDate,
      page,
      pageSize,
      dateMode,
      CategoryName: searchParams.CategoryName,
      PlateNo: searchParams.LicensePlate,
      SemiTrailerNo: searchParams.Romoc,
      CustomerName: searchParams.Supplier,
      FeeName: searchParams.FeeName,
    };
    return payload;
  }

  onClickEdit(item, status) {
    item.ExpireDate = item.ExpireDate
      ? moment(item.ExpireDate).format("yyyy-MM-DD")
      : "";
    this.setState({
      modalData: item,
      isShowModal: true,
      modalStatus: status,
    });
  }

  onHandleSubmit = (payload, isSaveAndContinue) => {
    const ParticipationRateStringNumber = payload.ParticipationRate.slice(
      0,
      -1,
    );
    const dataSubmit = {
      ...payload,
      // Id: payload.Id,
      TractorTrailerId: getValue(payload.TractorTrailerId),
      CarInsuranceValue: payload.CarInsuranceValue
        ? numberOf(payload.CarInsuranceValue)
        : null,
      InsuranceValue: payload.InsuranceValue
        ? numberOf(payload.InsuranceValue)
        : null,
      FeeCategoryId: getValue(payload.FeeCategoryId),
      CustomerId: getValue(payload?.CustomerId),
      // Quantity: convertToNumber(payload.Quantity),
      UnitPrice: numberOf(payload.UnitPrice),
      TotalAmount: numberOf(payload.UnitPrice),
      Depreciation: numberOf(payload.Depreciation),
      ChargeLevel: payload.ChargeLevel ? numberOf(payload.ChargeLevel) : null,
      ParticipationRate: ParticipationRateStringNumber
        ? numberOf(ParticipationRateStringNumber)
        : null,
      // UnitId: null,
      // Expire: convertToNumber(payload.Expire),
      // Note: payload.Note,
      // ExpireDate: payload.ExpireDate,
      IsActive:
        payload.IsActive === true || payload.IsActive === "true" ? true : false,
      SemiTrailerId: getValue(payload.SemiTrailerId),
      FirstMonthDepreciation: numberOf(payload.FirstMonthDepreciation),
      Expire: numberOf(payload.Expire),
    };
    let action = null;
    if (this.state.modalStatus === "create") {
      action = this.props.actionCreateFee(dataSubmit);
    } else {
      action = this.props.actionUpdateFee(dataSubmit);
    }
    return action
      .then((res) => {
        if (isSaveAndContinue) {
          const resetFields = {
            TractorTrailerId: null,
            SemiTrailerId: null,
          };
          changeFormValues(resetFields, "updateAnnualFees", this.props.change);
        } else {
          this.setState({ isShowModal: !this.state.isShowModal });
        }
        // this.props.getDataPerPage(1, parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE));
        this.handleSearch(1);
        this.toastSuccess();
      })
      .catch((err) => {
        console.log("🚀 ~ file: index.js ~ line 398 ~ AnnualFees ~ err", err);
        toastError(this, this.props.message, "annualFeeNotificationToast");
      });
  };

  toastSuccess = () => {
    if (this.toast) {
      toast.dismiss(this.toast);
    }
    this.toast = toast.info(this.props.message, {
      containerId: "annualFeeNotificationToast",
    });
  };

  toastError = (msg = this.props.alertMessage) => {
    if (this.toast) {
      toast.dismiss(this.toast);
    }
    this.toast = toast.error(this.props.message, {
      containerId: "annualFeeNotificationToast",
    });

    toastError(this, msg, QUOTATION_LIST_NOTIFICATION_TOAST);
  };

  onClickDelete(id) {
    this.props
      .actionDeleteFee(id)
      .then((res) => {
        let pageNo = this.props.pagination.pageNo;
        if (this.props.listPerPage.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        // this.props.getDataPerPage(pageNo, parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE));
        this.handleSearch(1);

        this.toastSuccess();
      })
      .catch((err) => {
        this.toastError();
      });
  }

  // onSearch = (page) => {
  //   if (this.props.isSearch) {
  //     const { value, startDate, endDate } = this.state.searchPayload;
  //     const startDateString = startDate ? startDate.format('YYYY-MM-DD') : '';
  //     const endDateString = endDate ? endDate.format('YYYY-MM-DD') : '';
  //     const pageNo = page;
  //     const pageSize = import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE;
  //     const payload = { value, startDateString, endDateString, pageNo, pageSize };
  //     this.props
  //       .actionSearchFee(payload)
  //       .catch((err) => {
  //         this.toastError();
  //       });
  //   } else
  //     this.props.getDataPerPage(page, parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)).catch((err) => {
  //       this.toastError();
  //     });
  // };

  onChangePage(e, pageSize) {
    this.setState({
      currentPage: e,
    });
    this.handleSearch(e, this.state.searchParams, this.state, pageSize);
  }

  mapValueDisplayDocumentPayment = (indexValue, i, item) => {
    switch (indexValue) {
      case "no":
        return i + 1;
      case "Employee":
        return "";
      // case 'ContractCode':
      //   return '';
      case "TotalAmount":
        return item.TotalAmount
          ? formatNumberToReadableString(item.TotalAmount)
          : "";
      case "ExpireDate":
        return item.ExpireDate ? formmatDateToDDMMYYYYY(item.ExpireDate) : "";
      case "EffectiveDate":
        return item.EffectiveDate
          ? formmatDateToDDMMYYYYY(item.EffectiveDate)
          : "";
      case "Supplier":
        return item.Customer ? item.Customer.CustomerName : "";
      case "Content":
        return item?.FeeCategory?.Name;
      default:
        return "";
    }
  };

  createTableDataPayment(item) {
    const isStyleCurrency = ["TotalAmount"];
    const isStyleCenter = ["no"];
    return columnPaymentBehaft.map((column, i) => {
      return {
        text: this.mapValueDisplayDocumentPayment(column.index, i, item),
        fontSize: 10,
        alignment: isStyleCurrency.includes(column.index + "")
          ? "right"
          : isStyleCenter.includes(column.index + "")
            ? "center"
            : "",
      };
    });
  }

  createPdfColumnsDataSet(displayColumnsHierachy) {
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
          ...span,
        };
      });
    });
  }

  createPdfDataDataSet(displayColumnInfos, reports) {
    let data = [[]];
    const mapReport = null;
    if (reports && reports.length > 0) {
      const { pageNo, pageSize } = this.props.pagination;
      const exportReports = reports.map((report, index) => ({
        ...report,
        STT: (pageNo - 1) * pageSize + index + 1,
      }));
      data = createPdfTableData(displayColumnInfos, exportReports, mapReport);
    } else {
      data = [displayColumnInfos.map((column) => "")];
    }
    return data;
  }

  createDocDefinition(displayColumnInfos, displayColumnsHierachy, reports) {
    let { dataItems } = this.props;

    const defaultStyle = {
      th: {
        bold: true,
        fillColor: "#EEEEEE",
        color: "black",
        background: "#EEEEEE",
      },
      table: { fontSize: 10 },
      span: { bold: false, fontSize: 10, color: "black" },
      a: "",
      "row-header": { bold: true },
      PageType: { pageSize: "A3", pageOrientation: "landscape" },
    };
    const size = "auto";
    const table = createTableDocToPdfCustomer(
      `${SCREEN_NAME.ANNUAL_FEES.key}TableData`,
      defaultStyle,
      size,
    );
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        { text: "THÔNG TIN PHÍ KHẤU HAO", style: "header" },
        ...table,
        {
          text: ".........., ngày ..... tháng ..... năm 20.....",
          style: "author",
        },
        { text: "Người lập phiếu", style: "author" },
      ],
      styles: styleExportFile,
      defaultStyle: {
        // alignment: 'justify'
      },
    };
    return docDefinition;
  }

  onClickDownloadPdf = () => {
    let date = new Date();
    const displayColumnInfos = this.props.displayColumnInfos;
    const displayColumnsHierachy = decodeColumnsTree(this.props.columns);
    const docDefinition = this.createDocDefinition(
      displayColumnInfos,
      displayColumnsHierachy,
      this.state.listPerPage,
    );
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Thông tin quản lý khấu hao_ ${parseInt(date.getDate()) < 10 ? "0" + date.getDate() : date.getDate()}${
          parseInt(date.getMonth() + 1) < 10
            ? "0" + parseInt(date.getMonth() + 1) + ""
            : date.getMonth() + 1
        }${date.getFullYear()}.pdf`,
      );
  };
  summaryBy = ["UnitPrice", "Depreciation", "TotalDiff"];
  exportExel = async () => {
    try {
      this.setState({ disableExcel: true });
      const searchParams = this.state.searchParams;
      const searchDate = this.state;

      const payload = {
        ...this.setPayload(1, searchParams, searchDate),
        page: 1,
        pageSize: 500,
      };
      const resultsAll = await GetAllDataDowload(
        payload,
        this.props?.actionSearchFeeAll,
      );
      exportExcel({
        data: this.mapData(processingDataAnnualFees(resultsAll), false),
        displayColumnInfos: this.props.columns,
        sheetName: SCREEN_NAME.ANNUAL_FEES.value,
        title: "Thông tin phí khấu hao",
        companyInfo: this.props.dataItems,
        formulas: this.summaryBy?.reduce((a, v) => ({ ...a, [v]: "sum" }), {}),
      });

      // downloadExcelAll(
      //   this.mapData(processingDataAnnualFees(resultsAll), false),
      //   `${SCREEN_NAME.ANNUAL_FEES.value}.xlsx`,
      //   'Data',
      //   this.props.columns,
      //   'Thông tin phí khấu hao',
      //   this.props.dataItems
      // );
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      this.toastError("Tạo file thất bại");
    }
  };

  renderShowAlert() {
    return (
      <React.Fragment>
        <ToastContainer
          enableMultiContainer
          containerId={"notificationToast"}
          position={toast.POSITION.TOP_CENTER}
        />
      </React.Fragment>
    );
  }

  onClickPrintPdf() {
    this.setState({ isShowModalPrintPdf: false });
    const docDefinitionPaymentBehaft = this.createDocDefinitionPaymentBehaft();
    pdfMake.createPdf(docDefinitionPaymentBehaft).print();
  }

  createDocDefinitionPaymentBehaft() {
    const data = this.state.itemPrint;
    const employee = this.state.employeesSelected;
    const arr = this.createTableDataPayment(data);
    let companyName = mapValueToFieldReport(
      this.props.dataItems,
      "Report_Company_Name",
    );
    const contentSettlementObj = contentSettlement(data.TractorTrailerInfo);
    const moneyString = readNumber(data.TotalAmount);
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
              text: `Tên tôi là : ${employee.label}`,
              alignment: "left",
              fontSize: 10,
            },
            {
              width: "50%",
              text: `MNV : ${employee.EmployeeCode ?? ""}`,
              alignment: "left",
              fontSize: 10,
            },
          ],
          // optional space between columns
          columnGap: 10,
        },
        {
          text: `Bộ phận : Sửa chữa`,
          alignment: "left",
          margin: [0, 0, 0, 10],
          fontSize: 10,
        },
        {
          style: "tableExample",
          table: {
            headerRows: 2,
            fontSize: 10,
            widths: [20, 100, 60, 60, 140, "*"],
            body: [columnHeaderPaymentBehaft, arr],
          },
        },
        {
          text: `Đề nghị thanh toán số tiền : ${
            data.TotalAmount !== undefined && data.TotalAmount !== null
              ? formatNumberToReadableString(data.TotalAmount)
              : ""
          } VNĐ`,
          alignment: "left",
          margin: [0, 0, 0, 5],
          fontSize: 10,
        },
        {
          text: `Viết bằng chữ : ${moneyString} đồng`,
          alignment: "left",
          margin: [0, 0, 0, 15],
          fontSize: 10,
        },
        renderSignBill(),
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
  handleCloseModalPrintPdf = () => {
    this.setState({ isShowModalPrintPdf: !this.state.isShowModalPrintPdf });
  };
  changeValueEmployees = (item) => {
    if (item) {
      this.setState({ employeesSelected: item });
    } else {
      this.setState({ employeesSelected: null });
    }
  };
  onClickBtnPrint = () => {
    this.onClickPrintPdf();
    this.handleCloseModalPrintPdf();
  };
  handleOpenModallPrintPdf = (item) => {
    this.setState({
      isShowModalPrintPdf: true,
      itemPrint: item,
    });
  };
  renderModalSelectEmployees(type) {
    const { employeesRepairGroup } = this.props;
    let employees =
      employeesRepairGroup && employeesRepairGroup.data
        ? employeesRepairGroup.data.map((el) => {
            return {
              ...el,
              value: el.Id,
              label: el.FirstName + " " + el.LastName,
            };
          })
        : [];
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModalPrintPdf}
                toggle={() => this.handleCloseModalPrintPdf()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleCloseModalPrintPdf()}>
                  Chọn nhân viên xin thanh toán
                </ModalHeader>
                <ModalBody>
                  <Row>
                    <Col md="3" className="text-center">
                      <p>Người thanh toán :</p>
                    </Col>
                    <Col md="9">
                      <Select
                        options={employees}
                        onChange={this.changeValueEmployees}
                        placeholder="Chọn người thanh toán"
                      />
                    </Col>
                  </Row>
                  <Button
                    color="success"
                    className="float-right mt-2"
                    onClick={() => this.onClickBtnPrint()}
                    disabled={!this.state.employeesSelected}
                  >
                    In
                  </Button>
                  <Button
                    color="secondary"
                    className="float-right mt-2"
                    onClick={() => this.handleCloseModalPrintPdf()}
                  >
                    Thoát
                  </Button>
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }
  renderActions(item) {
    return (
      <React.Fragment>
        <div className="action-btn">
          <Button
            className="button-action"
            onClick={(event) => this.handleOpenModallPrintPdf(item)}
          >
            <PrinterOutlined/>
          </Button>
          <Button
            className="button-action"
            onClick={() => this.onClickEdit(item, "edit")}
          >
            <EditOutlined/>
          </Button>

          <DeletePopConfirm
            onOk={() => this.onClickDelete(item.Id)}
            onCancel={() => {}}
            button={{ color: "danger" }}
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

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName="AnnualFees"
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
            <HeaderCardTitleAndZoom title="Khấu hao và chi phí khác" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create")}
              >
                <PlusOutlined/> Thêm mới
              </Button>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExel();
                }}
              />

              <Button
                className="second-btn"
                onClick={(event) => this.onClickDownloadPdf()}
                disabled={this.props.listPerPage ? false : true}
              >
                <FilePdfTwoTone/>
              </Button>

              <Tooltip title="Cài đặt">
                <Button
                  className="second-btn"
                  onClick={this.onClickSetup}
                >
                  <SettingOutlined/>
                </Button>
              </Tooltip>
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  renderHeaderTable() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal("create")}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal("create")}>
                  {this.state.modalStatus === "create"
                    ? "Thêm mới"
                    : "Cập nhật dữ liệu"}
                </ModalHeader>
                <ModalBody>
                  <MyFormCreateUpdate
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalData}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={this.onHandleSubmit}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  // onHandleDateChange(e) {
  //   const selectMonth = e.target.value;
  //   const currentSearchPayload = this.state.searchPayload;
  //   this.setState(
  //     {
  //       searchPayload: {
  //         ...currentSearchPayload,
  //         month: selectMonth,
  //       },
  //       month: selectMonth,
  //     },
  //     () => {
  //       this.handleSearch();
  //     },
  //   );
  // }

  // onHandleDateChange(e) {
  //   const selectMonth = e.target.value;
  //   var m = selectMonth ? moment(selectMonth) : moment();
  //   const startDate = m.startOf('month').format('YYYY-MM-DD');
  //   let endDate = '';
  //   // if current month, enddate = current date
  //   if (m.month() === moment().month()) {
  //     endDate = moment().format('YYYY-MM-DD');
  //   } else {
  //     endDate = m.endOf('month').format('YYYY-MM-DD');
  //   }
  //   this.setState({
  //     month: m.format('YYYY-MM'),
  //     startDate: startDate,
  //     endDate: endDate
  //   });
  // }

  handleChangeSearchMode = (value) => {
    this.setState({
      dateMode: value,
    });
    const page = 1;
    const search = {
      ...this.state,
      dateMode: value,
    };
    this.handleSearch(page, undefined, search);
  };

  onTextSearchKeyUp = (event) => {
    if (event.key === "Enter") {
      this.handleSearch();
    }
  };
  onHandleDateChange = (e) => {
    this.setState({
      month: e.target.value,
    });
    const page = 1;
    const search = {
      ...this.state,
      month: e.target.value,
    };
    this.handleSearch(page, undefined, search);
  };
  renderSearchAddForm() {
    return (
      <Row className="align-items-center">
        <Col lg={3} md={6} sm={12}>
          <FormGroup>
            <Select
              options={dateMode}
              value={this.state.dateMode}
              onChange={(value) => this.handleChangeSearchMode(value)}
              filterOption={createFilter({ ignoreAccents: false })}
            />
          </FormGroup>
        </Col>
        <Col lg={3} md={6} sm={12}>
          <FormGroup>
            <InputGroup>
              <InputGroupAddon addonType="prepend">
                <InputGroupText>
                  <i className="fa fa-calendar"></i>
                </InputGroupText>
              </InputGroupAddon>
              {/* <DateRangePicker
                            startDate={this.state.searchPayload.startDate}
                            startDatePlaceholderText="Từ ngày"
                            endDatePlaceholderText="Đến ngày"
                            startDateId="startDate"
                            endDate={this.state.searchPayload.endDate}
                            endDateId="endDate"
                            onDatesChange={({ startDate, endDate }) => this.onHandleDateChange(startDate, endDate)}
                            focusedInput={this.state.focusedInput}
                            onFocusChange={(focusedInput) => this.setState({ focusedInput })}
                            isOutsideRange={(day) => false}
                            displayFormat="DD/MM/YYYY"
                            enableOutsideDays
                            showClearDates
                          /> */}
              <Input
                value={this.state.month}
                label="Chọn tháng"
                onChange={(e) => this.onHandleDateChange(e)}
                type="month"
              />
            </InputGroup>
          </FormGroup>
        </Col>
        {/* <Col lg={2} md={2} sm={3}>
          <FormGroup>
            <Select
              options={searchField}
              value={this.state.searchMode}
              onChange={(value) => this.setState({ searchMode: value })}
              placeholder="Chọn trường tìm kiếm"
            />
          </FormGroup>
        </Col> */}
      </Row>
    );
  }

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className="header-table-actions-and-paging">
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.onChangePage(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.onChangePage(page, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  setSearchParamsAndSearch = (data) => {
    this.setState({
      searchParams: data,
    });
    const page = 1;
    this.handleSearch(page, data);
  };

  mapData(dataSource, html) {
    const newData = dataSource.map((item, i) => {
      return {
        ...item,
        STT: html
          ? i +
            1 +
            parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE) *
              (this.props.pagination.pageNo - 1)
          : i + 1,
        LicensePlate:
          item.TractorTrailerInfo?.PrePlateNo &&
          item.TractorTrailerInfo?.PlateNo
            ? item.TractorTrailerInfo.PrePlateNo +
              "-" +
              item.TractorTrailerInfo.PlateNo
            : "",
        FeeName: item.FeeName ?? "",
        CategoryName: item?.FeeCategory?.Name ?? "",
        ExpireDate: item.ExpireDate
          ? formmatDateToDDMMYYYYY(item.ExpireDate)
          : "",
        Duration: item.Expire,
        UnitPrice: !isNull(item.UnitPrice)
          ? formatNumberToReadableString(item.UnitPrice)
          : null,
        TotalAmount: !isNull(item.TotalAmount)
          ? formatNumberToReadableString(item.TotalAmount)
          : null,
        Depreciation: !isNull(item.Depreciation)
          ? formatNumberToReadableString(item.Depreciation)
          : null,
        CarInsuranceValue: item.CarInsuranceValue
          ? formatNumberToReadableString(item.CarInsuranceValue)
          : "",
        InsuranceValue: item.InsuranceValue
          ? formatNumberToReadableString(item.InsuranceValue)
          : "",
        Supplier: item.Customer?.CustomerName,
        Status: html ? (
          <div style={{ textAlign: "center" }}>
            <Badge color={item.WarningStatus.color}>
              {" "}
              {item.WarningStatus.label}
            </Badge>
          </div>
        ) : (
          item.WarningStatus.label
        ),
        Actions: html ? this.renderActions(item) : null,
        Romoc: item?.SemiTrailerInfo?.SemiTrailerNo ?? "",
        EffectiveDate: item?.EffectiveDate
          ? moment(item?.EffectiveDate).format("DD/MM/YYYY")
          : null,
      };
    });
    return newData;
  }

  renderTableData() {
    const { loading } = this.props;
    const { listPerPage, pagination } = this.props;
    const dataSource = processingDataAnnualFees(listPerPage);
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.ANNUAL_FEES.key}TableData`}
          bordered
          responsive
          hover
          striped
          ref={this.table}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.columns}
          className={styleWithScrollTable("max-content-carmanage")}
          loading={loading}
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          dataSource={this.mapData(dataSource, true)}
          pagination={{
            // customizable:
            //   this.state.listPerPage?.length === 0 ||
            //   loading ||
            //   (pagination && pagination.totalPage && pagination.totalPage <= 1)
            //     ? true
            //     : false,
            customizable: true,
            total:
              pagination && pagination.totalRecord ? pagination.totalRecord : 0,
            current: pagination && pagination.pageNo ? pagination.pageNo : 1,
            onChange: (e) => this.onChangePage(e),
          }}
          allowSelection
          filterBy={{
            CategoryName: "input",
            LicensePlate: "input",
            Romoc: "input",
            Supplier: "input",
            FeeName: "input",
            onSearch: this.setSearchParamsAndSearch,
          }}
          summaryBy={{
            label: "Tổng",
            aggregations: this.summaryBy.map((field) => ({
              index: field,
              func: "sum",
            })),
          }}
          columnsFixed={2}
          // formatRow={[
          //   {
          //     condition: (item) => true,
          //     style: {
          //       backgroundColor: '#ffffff'
          //     }
          //   }
          // ]}
        />
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        <Row>
          {this.renderShowAlert()}
          <Col>
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderHeaderTable()}
                {this.renderSetupDialog()}
                {this.renderModalSelectEmployees()}
                {this.renderSearchAddForm()}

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
  ...state,
  listPerPage: state.annualFeesStore.listPerPage,
  pagination: state.annualFeesStore.pagination,
  loading: state.annualFeesStore.loading,
  isShowMessage: state.annualFeesStore.isShowMessage,
  columns: state.setupDialogStore.displayColumns,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
  message: state.annualFeesStore.alertMessage,
  typeMessage: state.annualFeesStore.typeMessage,
  isSearch: state.annualFeesStore.isSearch,
  dataItems: state.settingInfoStore.dataItems,
  employeesRepairGroup: state.RepairStore.employees,
});

const mapDispatchToProps = (dispatch) => {
  return {
    getDataPerPage: (pageNo, pageSize) =>
      dispatch(getDataPerPage(pageNo, pageSize)),
    getSettingInfoByGroupId: (id) => {
      dispatch(getSettingInfoByGroupId(id));
    },
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    actionCreateFee: (payload) => dispatch(createAnnualFee(payload)),
    actionUpdateFee: (payload) => dispatch(updateAnnualFee(payload)),
    actionDeleteFee: (id) => dispatch(deleteAnnualFee(id)),
    actionSearchFee: (payload) => dispatch(searchAnnualFee(payload)),
    actionSearchFeeAll: (payload) => dispatch(searchAnnualFeeAll(payload)),
    actiongetEmployeesRepair: () => dispatch(actiongetEmployeesRepair()),
    change: (...params) => dispatch(change(...params)),
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(AnnualFees);
