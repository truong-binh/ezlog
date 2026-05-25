import React from "react";
import { DateRangePicker } from "react-dates";
import { FcCheckmark } from "react-icons/fc";
import ImageGallery from "react-image-gallery";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import Select from "react-select";
import { toast } from "react-toastify";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  FormGroup,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Label,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
  Table,
} from "reactstrap";
import {
  createWorking,
  exportExcel,
  fetchWorkings,
  getEmployeesByPosition,
} from "actions";
import { actionGetAllDepartment } from "actions/departmentInfo";
import { actionGetRepairVoiceDetailById } from "actions/repair/repairInvoiceDetails";
import {
  actionCreateRepair,
  actionDeleteRepair,
  actionSearchData,
  actionSearchDataAll,
  actionUpdateRepair,
} from "actions/repair/repairManagement";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { actionGetStatusRepair } from "actions/statusinfo";
import { message, Tooltip } from "antd";
import { formatCurrency } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { getBase64ImageFromURL } from "commons/imageUtils";
import { getObject, getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  combinePlateNo,
  composeDriverName,
  formmatDateToDDMMYYYYY,
  isNull,
  isNullOrEmpty,
  isVideoFile,
  renderHeaderReportPrint,
} from "commons/utils";
import { fommatCurrency } from "commons/ValidateEditable";
import {
  DISPLAY_NAME,
  JOB_POSITION,
  SHOW_ALERT,
  SIGNATURE_IMAGE_URL,
  TIME_SHOW_ALERT_MESS,
  WORKING_GROUP_REPAIR_ID,
  WORKING_PRIORITY_NORMAL_ID,
  WORKING_STATUS_NEW_ID,
  WORKING_TYPE_PROPOSE_ID,
} from "const/common";
import { styleWithCard, styleWithScrollTableV2 } from "const/styleConstant.js";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import httpClient from "HttpClient";
import moment from "moment";
import { QUOTATION_LIST_NOTIFICATION_TOAST } from "Pages/Repair/PurchasingAndQuotation/components";
import { ALL_FIELDS } from "Pages/WorkingManagement/constants";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import Emitter from "services/emitter";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import GalleryImage from "views/GalleryImage";
import { toastError } from "views/renderToast";
//set up
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";
import { DeleteOutlined, EditOutlined, FileImageOutlined, FileTextOutlined, PlusOutlined, PrinterOutlined, SettingOutlined, UnorderedListOutlined } from '@ant-design/icons';

import {
  columnHeader,
  styleExportFile,
  totalColumn,
  totalRepairColumn,
} from "./columRenderFile";
import DetailForm from "./Form/detail";
import MyForm from "./Form/edit";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./react_dates_overrides.css";
import "./styles.css";

pdfMake.vfs = pdfFonts;
const CustomizeTable = React.lazy(
  () => import("../../../views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../../views/DeletePopConfirm/DeletePopConfirm"),
);
const TITLE_EDIT_FORM = "Cập nhật thông tin ";
const TITLE_CREATE_FORM = "Thêm mới thông tin ";
const TITLE_CREATE_DETAIL = "Chi tiết ";
const PAGE_SIZE_SEARCH_ALL = 10000000;
const columns = [
  {
    index: "no",
  },
  {
    index: "SparePartName",
  },
  {
    index: "Quantity",
  },
  {
    index: "UnitPrice",
  },
  {
    index: "RepairFee",
  },
  {
    index: "ProcessingFee",
  },
  {
    index: "TotalAmount",
  },
];
const searchField = [
  {
    value: 2,
    label: "Mã hóa đơn",
    placeholder: "Nhập vào mã hóa đơn muốn tìm kiếm",
  },
  {
    value: 1,
    label: "Biển số xe",
    placeholder: "Nhập vào biểm số xe muốn tìm kiếm",
  },
  {
    value: 3,
    label: "Nội dung",
    placeholder: "Nhập vào nội dung muốn tìm kiếm",
  },
  {
    value: 4,
    label: "Người sửa",
    placeholder: "Nhập vào người sửa muốn tìm kiếm",
  },
  {
    value: 5,
    label: "Số mooc",
    placeholder: "Nhập vào số mooc muốn tìm kiếm",
  },
  {
    value: 6,
    label: "Nơi sửa",
    placeholder: "Nhập vào nơi sửa muốn tìm kiếm",
  },
];
const searchModeField = [
  {
    label: "Ngày hoàn thành hồ sơ",
    value: 0,
  },
  {
    label: "Ngày sửa",
    value: 1,
  },
  {
    label: "Ngày thanh toán",
    value: 2,
  },
];
class RepairList extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      currentPage: 1,
      totalRecord: 1,
      pagination: {
        customizable: true,
      },
      valueSearch: "",
      isShowSetupModal: false,
      screenName: "RepairList",
      displayColumnInfos: [],
      isAlert: false,
      typeMessage: "",
      isToggleDown: true,
      isShowModal: false,
      modalStatus: "create",
      modalUD: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false,
      searchMode: searchField[0],
      searchParams: {
        startDate: moment().subtract(3, "months"),
        endDate: moment(),
        dateMode: searchModeField[1],
      },
      isShowModalRequest: false,
      dataForCreateRequest: {},
      titleRequest: null,
      dateMode: searchModeField[1],
    };

    this.table = React.createRef();
  }

  componentDidMount = () => {
    const fromDate = moment().add(-14, "days").format("YYYY-MM-DD");
    const toDate = moment().format("YYYY-MM-DD");
    const pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    this.props.getStatusRepair();
    this.props.getAllDepartment();
    // this.props.searchDataAll();
    this.props.getEmployeesByPosition(JOB_POSITION.REPAIR);
    this.props.fetchWorkings({
      WorkGroupId: WORKING_GROUP_REPAIR_ID,
      fromDate,
      toDate,
    });

    Emitter.on(SHOW_ALERT, (payload) => {
      this.setState({
        ...payload,
        isShowModal: payload.typeMessage === "success" ? false : true,
      });
      setTimeout(() => {
        this.setState({
          isAlert: false,
        });
      }, TIME_SHOW_ALERT_MESS);
    });

    //set up
    this.props
      .fetchSetupDialogColumns(this.state.screenName)
      .then((res) => {
        const params = this.props?.match?.params;
        const { plateNo, dateline } = params ?? null;
        if (plateNo && dateline) {
          const car = plateNo.split("-");
          this.setState({
            searchMode: searchField[1],
            valueSearch: car[1],
          });
        }
        this.handleSearchData();
      })
      .catch((err) => {});
    this.props.getSettingInfoByGroupId(2);
  };

  onClickDownloadExcel = async () => {
    try {
      this.setState({ disableExcel: true });
      const { searchPayload } = this.state;
      const resultsAll = await GetAllDataDowload(
        searchPayload,
        this.props?.searchDataAll,
      );

      this.props.exportExcel({
        data: this.mapData(resultsAll),
        displayColumnInfos: this.props.displayColumnInfos,
        sheetName: "Danh sách sửa chữa",
        title: "Danh sách sửa chữa",
        companyInfo: this.props.dataItems,
        formulas: { TotalAmount: "sum" },
      });

      // downloadExcelAll(
      //   this.mapData(resultsAll),
      //   `Danh sách sửa chữa.xlsx`,
      //   'Data',
      //   this.props.displayColumnInfos,
      //   'Danh sách sửa chữa',
      //   this.props.dataItems
      // );
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      this.toastError("Lấy dữ liệu thất bại");
    }

    // downloadExcel(
    //   `${this.state.screenName}TableData`,
    //   `Danh sách sửa chữa.xlsx`,
    //   'Data',
    //   this.props.displayColumnInfos,
    //   'Danh sách sửa chữa',
    //   this.props.dataItems
    // );
  };
  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, QUOTATION_LIST_NOTIFICATION_TOAST);
  };

  isShowMessage(props) {
    this.setState({
      isAlert: props.isMsg === undefined ? false : props.isMsg,
      message: props.msg,
      typeMessage: props.typeMessage,
    });
  }

  //   onChangePage = (e) => {
  //     const pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
  //     this.props.getRoadFeePerPage(e, pageSize);
  //   };

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isRepairEmpty =
      nextProps.repairPerPage.repairPerPage !== undefined ? false : true;

    let newIsLoading =
      nextProps.repairPerPage !== undefined
        ? nextProps.repairPerPage.isLoading
        : false;
    let dataSources = isRepairEmpty
      ? []
      : nextProps.repairPerPage.repairPerPage.data;

    // update state
    this.setState({
      isLoading: newIsLoading,
      dataSources: dataSources,
    });
  }

  onClickDetail = (item) => {
    this.setState({
      modelDetail: item,
      isShowModalDetail: !this.state.isShowModalDetail,
    });
  };

  onClickEdit(item) {
    this.setState({
      modalUD: item,
      isShowModal: true,
      modalStatus: "edit",
    });
  }

  onClickCreateRequest(item) {
    this.setState({
      dataForCreateRequest: item,
      isShowModalRequest: true,
    });
  }

  handleOpenModalRequest() {
    this.setState({
      isShowModalRequest: !this.state.isShowModalRequest,
    });
  }

  handleCloseModalRequest() {
    this.setState({
      isShowModalRequest: false,
      titleRequest: null,
    });
  }

  onClickDelete(id) {
    const pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    this.props
      .deleteRepair(id)
      .then((res) => {
        let { repairPerPage } = this.props.repairPerPage;
        let { pageNo } = repairPerPage.pagination;

        if (repairPerPage.data.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        this.handleSearchData();
      })
      .catch((error) => {
        return error;
      });
  }

  onHandleSubmit(values) {
    const payload = { ...values };
    payload.SparePartId = parseInt(payload.SparePartId);
    payload.WarrantyPeriod = parseInt(payload.WarrantyPeriod);
    payload.RepairingStatusId =
      payload.RepairingStatusId !== null &&
      payload.RepairingStatusId !== undefined
        ? parseInt(payload.RepairingStatusId)
        : 19;
    payload.DepartmentId = parseInt(payload.DepartmentId);
    payload.SettlementDate = payload.SettlementDate
      ? payload.SettlementDate
      : null;
    const typeTractorTrailerId = typeof payload.TractorTrailerId;
    const typeAdvancePaymentManaging = typeof payload.AdvancePaymentManagingId;

    payload.TractorTrailerId = payload.TractorTrailerId
      ? typeTractorTrailerId !== "object"
        ? this.state.modalUD.TractorTrailerId
        : payload.TractorTrailerId.value
      : null;
    payload.AdvancePaymentManagingId =
      typeAdvancePaymentManaging !== "object"
        ? this.state.modalUD && this.state.modalUD.AdvancePaymentManagingId
          ? this.state.modalUD.AdvancePaymentManagingId
          : null
        : payload.AdvancePaymentManagingId &&
            payload.AdvancePaymentManagingId.value
          ? payload.AdvancePaymentManagingId.value
          : null;
    payload.SemiTrailerId = getValue(payload.SemiTrailerId);
    payload.Pic = payload.Pic
      ? payload.Pic.value
        ? JSON.stringify(payload.Pic.value)
        : JSON.stringify(payload.Pic)
      : "";
    payload.RepairPlaceId = getValue(payload.RepairPlaceId);
    const RepairPlaceObject = getObject(
      values.RepairPlaceId,
      this.props.suppliers,
    );
    payload.RepairPlace = RepairPlaceObject?.CustomerName ?? null;
    if (this.state.modalStatus === "create") {
      this.props.createRepair(payload);
    } else {
      this.props.updateRepair(payload);
    }

    setTimeout(() => {
      this.setState({
        isShowModal: false,
      });
      this.handleSearchData();
    }, 1000);
  }

  handleOpenModal(status, modalUD) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalUD: modalUD,
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false,
    });
  }

  toggleAlert = () => {
    this.setState({
      renderAlert: !this.state.renderAlert,
    });
  };

  toggleDetail = () => {
    this.setState({ isShowModalDetail: !this.state.isShowModalDetail });
  };

  exportDropDownToggle() {
    this.setState({
      exportDropDownOpen: !this.state.exportDropDownOpen,
    });
  }

  onClickPrintPdf(e) {
    const id = e?.Id ?? "";
    this.props.getRepairVoiceDetailById(id).then(async (res) => {
      const docDefinition = await this.createDocDefinition(e);
      pdfMake.createPdf(docDefinition).print();
    });
  }

  createDocDefinition = async (item) => {
    console.log("item:", item);
    const emptyImgBase64 =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAArCAYAAAAKasrDAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAABBSURBVFhH7c4xAQAwDASh+jf9FcGS4VDA23EFVUFVUBVUBVVBVVAVVAVVQVVQFVQFVUFVUBVUBVVBVVAVVAXN9gG9/sanpk7XVgAAAABJRU5ErkJggg==";
    let listData = this.props.RepairInvoiceDetails;
    const arrValue = this.createTableDataDataSet(listData);
    let { Repairing } = this.props;
    let TotalAmount = this.totalActualAmount();
    let RepairFee = Repairing ? Repairing.RepairFee : "";
    const plateNo =
      item &&
      item.TractorTrailer &&
      item.TractorTrailer.PlateNo &&
      item.TractorTrailer.PrePlateNo
        ? `${item.TractorTrailer.PrePlateNo}-${item.TractorTrailer.PlateNo}`
        : "";
    const moocCode = item?.SemiTrailerInfo?.RegistrationNo ?? "";
    const billCode = item?.BillCode ?? "";
    const owner = item?.Owner?.CustomerName ?? "";
    const userTakeCareSelected = item?.Employee
      ? `${item.Employee.FirstName ?? ""} ${item.Employee.LastName ?? ""}`
      : "";
    const proposer = localStorage.getItem(DISPLAY_NAME) ?? "";
    const proposerImage = localStorage.getItem(SIGNATURE_IMAGE_URL) ?? "";
    const RepairingContent = item?.RepairingContent ?? "";
    const RepairDate = item?.RepairDate
      ? moment(item.RepairDate).format("DD-MM-yyyy")
      : "";
    const RepairFinishDate = item?.RepairFinishDate
      ? moment(item.RepairFinishDate).format("DD-MM-yyyy")
      : "";
    const Date = item?.RepairFinishDate
      ? moment(item?.RepairFinishDate).format("DD")
      : "";
    const Month = item?.RepairFinishDate
      ? moment(item?.RepairFinishDate).format("MM")
      : "";
    const Year = item?.RepairFinishDate
      ? moment(item?.RepairFinishDate).format("YYYY")
      : "";
    const assignUser = item?.Assigner?.FullName ?? "";
    const assignUserSignImage = item?.Assigner?.SignatureImageDetail?.Url ?? "";
    //const takeCareUserSignImage = item?.AssignerEmployee?.SignatureImageDetail?.Url ?? '';
    //const takeCareUser = userTakeCareSelected;

    const takeCareUserSignImage = proposerImage; //for case is user logged
    const takeCareUser = proposer; //for case is user logged
    const driverName = item.DriverEmployee?.FullName ?? "";
    let approvalUserApply = null;
    if (item?.Liquidator) {
      approvalUserApply = item?.Liquidator;
    } else {
      approvalUserApply = item?.Approver
        ? item?.Approver
        : item?.DriverEmployee;
    }
    const approvalUser = approvalUserApply?.FullName ?? "";
    const approvalImage = approvalUserApply?.SignatureImageDetail?.Url ?? "";

    const images = [takeCareUserSignImage, approvalImage, assignUserSignImage];
    const imgUrl1 =
      import.meta.env.REACT_APP_HOST_URL + "/" + takeCareUserSignImage;
    const imgUrl2 = import.meta.env.REACT_APP_HOST_URL + "/" + approvalImage;
    const imgUrl3 =
      import.meta.env.REACT_APP_HOST_URL + "/" + assignUserSignImage;
    const imgUrls = [imgUrl1, imgUrl2, imgUrl3];
    let imagesBase64Arr = [];
    imagesBase64Arr = await Promise.all(
      imgUrls.map(async (el, i) => {
        if (isNullOrEmpty(images?.[i])) return emptyImgBase64;
        if (el && images?.[i]) {
          const imagesBase64 = await getBase64ImageFromURL(el);
          return imagesBase64;
        }
      }),
    );

    const date = [];
    if (RepairDate) {
      date.push({
        text: `Ngày sửa: ${RepairDate}`,
        alignment: "left",
        margin: [0, 0, 0, 5],
      });
    }
    if (RepairFinishDate) {
      date.push({
        text: `Ngày hoàn thành: ${RepairFinishDate}`,
        alignment: "left",
        margin: [0, 0, 0, 5],
      });
    }
    const docDefinition = {
      pageSize: "A4",
      pageOrientation: "portrait",
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        { text: `PHIẾU SỬA CHỮA`, style: "header" },
        {
          text: `(Mã hóa đơn : ${billCode})`,
          alignment: "center",
        },
        {
          text: `Người đề xuất: ${driverName}`,
          alignment: "left",
          margin: [0, 0, 0, 5],
        },
        {
          text: `Nội dung: ${RepairingContent}`,
          alignment: "left",
          margin: [0, 0, 0, 5],
        },
        {
          text: `Chủ xe: ${owner}`,
          alignment: "left",
          margin: [0, 0, 0, 5],
        },
        {
          text: `Người phụ trách: ${userTakeCareSelected}`,
          alignment: "left",
          margin: [0, 0, 0, 5],
        },
        {
          text: `Số xe: ${plateNo}`,
          alignment: "left",
          margin: [0, 0, 0, 5],
        },
        {
          text: `Số mooc: ${moocCode}`,
          alignment: "left",
          margin: [0, 0, 0, 5],
        },
        [...date],
        {
          style: "tableExample",
          table: {
            widths: [25, 80, "*", "*", "*", "*", "*"],
            body: [
              columnHeader,
              ...arrValue,
              totalRepairColumn(
                "Phí sửa chữa",
                fommatCurrency(RepairFee),
                fommatCurrency(RepairFee),
              ),
              totalColumn("Tổng cộng", fommatCurrency(TotalAmount), null),
            ],
          },
        },
        {
          text: `.........., ngày ${Date} tháng ${Month} năm ${Year}`,
          style: "author",
        },
        // { text: 'Người lập phiếu', style: 'author' },
        {
          margin: [0, 20, 0, 3],
          style: "sign",
          columns: [
            {
              width: "33%",
              text: "Người lập",
              alignment: "center",
            },
            {
              width: "33%",
              text: "Phụ trách giá/ Lái xe",
              alignment: "center",
            },
            {
              width: "33%",
              text: "Phụ trách kỹ thuật",
              alignment: "center",
            },
          ],
          columnGap: 10,
        },
        {
          layout: "noBorders",
          table: {
            headerRows: 1,
            widths: ["33%", "33%", "33%"],
            style: ["footerTable"],
            body: [
              [
                {
                  image: imagesBase64Arr[0],
                  width: 100,
                  height: 100,
                  alignment: "center",
                  margin: [0, 7, 0, 0],
                },
                {
                  image: imagesBase64Arr[1],
                  width: 100,
                  height: 100,
                  alignment: "center",
                  margin: [0, 7, 0, 0],
                },
                {
                  image: imagesBase64Arr[2],
                  width: 100,
                  height: 100,
                  alignment: "center",
                  margin: [0, 7, 0, 0],
                },
              ],
            ],
          },
        },
        {
          margin: [0, 5, 0, 5],
          style: "sign_extend",
          columns: [
            {
              width: "33%",
              text: `${takeCareUser}`,
              alignment: "center",
              italics: true,
            },
            {
              width: "33%",
              text: `${approvalUser}`,
              alignment: "center",
              italics: true,
            },
            {
              width: "33%",
              text: `${assignUser}`,
              alignment: "center",
              italics: true,
            },
          ],
          columnGap: 10,
        },
      ],
      styles: styleExportFile,
      defaultStyle: {},
    };
    return docDefinition;
  };

  renderTotalAmountDetails = (array) => {
    if (array.length === 0) {
      return 0;
    } else {
      let result = array.map((el) =>
        el.TotalAmount !== null ? el.TotalAmount : 0,
      );
      let total = result.reduce(this.total);
      return total;
    }
  };

  totalActualAmount = () => {
    let { RepairInvoiceDetails } = this.props;
    let array =
      RepairInvoiceDetails !== undefined &&
      RepairInvoiceDetails.data !== undefined
        ? RepairInvoiceDetails.data
        : [];
    let repairFee = RepairInvoiceDetails ? RepairInvoiceDetails.repairfee : 0;
    let ActualTotalAmount = this.renderTotalAmountDetails(array);
    return parseInt(repairFee) + parseInt(ActualTotalAmount);
  };

  createTableDataDataSet(arr) {
    const isStyleCurrency = [
      "RepairFee",
      "ProcessingFee",
      "TotalAmount",
      "UnitPrice",
    ];
    return arr.data.map((data, index) => {
      return columns.map((column) => {
        return {
          text: this.mapValueDisplayDocument(
            data[column.index],
            column.index,
            index,
            data,
          ),
          fontSize: 10,
          alignment: isStyleCurrency.includes(column.index + "") ? "right" : "",
        };
      });
    });
  }

  mapValueDisplayDocument = (value, indexValue, i, data) => {
    const { Repairing } = this.props;
    switch (indexValue) {
      case "no":
        return i + 1;
      case "SparePartName": {
        const sparePartNameObj = data?.SparePart?.SparePartName ?? "";
        const sparePartName = value ?? "";
        return sparePartNameObj !== "" ? sparePartNameObj : sparePartName;
      }
      case "SparePartCode":
        return data.SparePart ? data.SparePart.SparePartCode : "";
      case "UnitPrice":
        return fommatCurrency(value);
      case "TotalAmount":
        return formatCurrency(value);
      case "RepairFee":
        return fommatCurrency(data.Quantity * data.RepairFee);
      case "ProcessingFee":
        return fommatCurrency(data.Quantity * data.ProcessingFee);
      case "RepairingContent":
        return data.IsHasRomooc === true
          ? data.RepairingContent !== null
            ? data.RepairingContent +
              ` (Mooc: ${Repairing && Repairing.SemiTrailerInfo ? Repairing.SemiTrailerInfo.SemiTrailerNo : ""} )`
            : ` (Mooc: ${Repairing && Repairing.SemiTrailerInfo ? Repairing.SemiTrailerInfo.SemiTrailerNo : ""} )`
          : data.RepairingContent !== null
            ? data.RepairingContent
            : "";
      default:
        return value;
    }
  };

  changePageData = (pageNo, pageSize) => {
    this.handleSearchData(pageNo, this.state.searchParams, false, pageSize);
  };

  //   renderActions(item, i) {
  //     let StatusName = item.Status ? item.Status.Id : "";
  //     let isDownpayment = item.AdvancePaymentStatusId;
  //     let isSettlement = item.SettlementStatusId;

  //     return (
  //       <React.Fragment>
  //         <Button
  //           className="button-action mr-1"
  //           onClick={() => this.onClickEdit(item)}
  //           color="warning"
  //           disabled={StatusName === 20 ? true : false}
  //         >
  //           {" "}
  //           <i className="fa fa-edit" aria-hidden="true"></i>{" "}
  //         </Button>
  //         {(isDownpayment === 3 && isSettlement === 3) ||
  //         (StatusName === 20 && isSettlement === 3) ||
  //         isDownpayment !== 3 ? (
  //           <DeletePopConfirm
  //             onOk={() => this.onClickDelete(item.Id)}
  //             onCancel={() => {}}
  //             button={{ color: "danger" }}
  //             confirmTitle={"Thông báo"}
  //             okText={"Xóa"}
  //             cancelText={"Hủy"}
  //             okIcon={"fa fa-check"}
  //             cancelIcon={"fa fa-times"}
  //             className="button-action"
  //           />
  //         ) : (
  //           <Button
  //             type="button"
  //             className="button-action  btn btn-secondary"
  //             disabled
  //           >
  //             <i className="fa fa-trash-o" aria-hidden="true"></i>{" "}
  //           </Button>
  //         )}
  //       </React.Fragment>
  //     );
  //   }
  handleApproval = async () => {
    let Subject = "";
    const { titleRequest } = this.state;
    const item = this.state.dataForCreateRequest;
    let formData = new FormData();
    let fileBlob = null;
    const id = item?.Id ?? "";
    await this.props.getRepairVoiceDetailById(id);
    const docDefinition = await this.createDocDefinition(item);
    const pdfDocGenerator = pdfMake.createPdf(docDefinition);
    const wait = (pdfData) =>
      new Promise((resolve) => {
        pdfData.getBlob((blob) => {
          fileBlob = blob;
          resolve();
        });
      });
    await wait(pdfDocGenerator);
    const plateNo = combinePlateNo(item.TractorTrailer);
    const DamagedDate = formmatDateToDDMMYYYYY(item.DamagedDate);
    const RepairDate = formmatDateToDDMMYYYYY(item.RepairDate);
    const date = DamagedDate ? DamagedDate : RepairDate;
    if (titleRequest.value === "createNew") {
      Subject = "Sửa xe " + plateNo + " ngày " + date;
    } else {
      Subject = titleRequest.Subject;
    }
    const payload = {
      Subject,
      WorkingTypeId: WORKING_TYPE_PROPOSE_ID,
      WorkGroupId: WORKING_GROUP_REPAIR_ID,
      WorkingStatusId: WORKING_STATUS_NEW_ID,
      WorkingPriorityId: WORKING_PRIORITY_NORMAL_ID,
      StartDate: moment().format("YYYY-MM-DD"),
      DueDate: moment().format("YYYY-MM-DD"),
      // files: [fileBlob]
    };

    formData.append("files", fileBlob, `${payload.Subject}.pdf`);
    await ALL_FIELDS.forEach((field) => {
      if (payload[field]) {
        formData.append(field, payload[field]);
      }
    });
    this.props
      .createWorking(formData)
      .then(() => {
        toast.info("Tạo dữ liệu thành công", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      })
      .catch(() => {
        toast.error("Tạo dữ liệu thất bại", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
    // console.log('titleRequest', titleRequest);
    this.handleCloseModalRequest();
  };

  openImages = (r) => {
    if (!r?.WorkingInfoId) {
      message.warning("Không có ảnh hiển thị");
      return;
    }
    const preUrrl = import.meta.env.REACT_APP_HOST_URL + `/`;
    httpClient
      .get("/workingFileInfo/getById", { params: { Id: r.WorkingInfoId } })
      .then((res) => {
        const dataImagesGallery = res?.data?.data?.map((el) => {
          return {
            ...el,
            original: `${preUrrl + el?.FileUrl}`,
            thumbnail: isVideoFile(el?.FileType)
              ? require("../../../assets/img/video-thumbnail.png")
              : `${preUrrl + el?.FileUrl}`,
            src: `${preUrrl + el?.FileUrl}`,
            alt: "",
            type: isVideoFile(el?.FileType) ? "video" : "image",
          };
        });
        this.setState({
          isOpenGallery: true,
          dataImagesGallery,
        });
      })
      .catch();
  };

  openLightBox = (item) => {
    const ImageURL = JSON.parse(item.ImageURL);
    const preUrrl = import.meta.env.REACT_APP_HOST_URL + `/`;

    const dataImagesGallery = (ImageURL || []).map((FileUrl, index) => {
      return {
        original: `${preUrrl + FileUrl}`,
        thumbnail: `${preUrrl + FileUrl}`,
        src: `${preUrrl + FileUrl}`,
        alt: "",
      };
    });
    this.setState({
      isOpenGallery: true,
      dataImagesGallery,
    });
  };

  closeBox = () => {
    this.setState({
      isOpenGallery: false,
    });
  };

  renderItem = (item) => {
    return item.type === "image" ? (
      <img src={item.original} alt="Gallery item" />
    ) : (
      <video controls>
        <source src={item.original} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
    );
  };

  renderGalleryImages() {
    return (
      <>
        <Modal
          isOpen={this.state.isOpenGallery}
          toggle={() => this.closeBox()}
          className={"modal-primary modal-lg " + this.props.className}
        >
          <ModalBody>
            <div style={{ minHeight: 200 }}>
              <ImageGallery
                items={this.state.dataImagesGallery}
                renderItem={this.renderItem}
                showThumbnails={true}
              />
            </div>
          </ModalBody>
        </Modal>
      </>
    );
  }

  renderActions(item, i) {
    const isAdmin = JSON.parse(localStorage.getItem("IsAdmin"));
    let StatusName = item.Status ? item.Status.Id : "";
    let isSettlement = item.SettlementStatusId;

    return (
      <React.Fragment>
        <div className="action-btn">
        <Button
          className="button-action"
          onClick={() => this.onClickPrintPdf(item)}
        >
          <PrinterOutlined/>
        </Button>
        <Button
          className="button-action"
          onClick={() => this.onClickEdit(item)}
          color="warning"
          disabled={StatusName === 86 && !isAdmin}
        >
          <EditOutlined/>
        </Button>
        {(isSettlement === 2 && StatusName !== 86) || isAdmin ? (
          <DeletePopConfirm
            onOk={() => this.onClickDelete(item.Id)}
            onCancel={() => {}}
            confirmTitle={"Thông báo"}
            okText={"Xóa"}
            cancelText={"Hủy"}
            okIcon={"fa fa-check"}
            cancelIcon={"fa fa-times"}
            className="button-action"
          />
        ) : (
          <Button
            type="button"
            className="button-action"
            disabled
          >
            <DeleteOutlined/>
          </Button>
        )}
        {/* <Tooltip title="Tạo đề xuất SC">
          <Button
            className="button-action"
            onClick={() => this.onClickCreateRequest(item)}
            //   onClick={() => this.handleApproval(item)}
            disabled={!item.TractorTrailerId}
          >
            <FileTextOutlined />
          </Button>
        </Tooltip> */}
        {/* {!isNullOrEmpty(item.ImageURL) ? (
          <Button color="success" className="button-action mr-1" onClick={() => this.openLightBox(item)}>
            <i className="far fa-images"></i>
          </Button>
        ) : null} */}
        {/* <Tooltip title="Ảnh đề xuất SC">
          <Button
            className="button-action"
            onClick={() => this.openImages(item)}
          >
            <FileImageOutlined/>
          </Button>
        </Tooltip> */}
        </div>
      </React.Fragment>
    );
  }

  renderModelDetail(item) {
    return (
      <div>
        <Modal
          backdrop="static"
          isOpen={this.state.isShowModalDetail}
          className={"modal-primary modal-lg " + this.props.className}
        >
          <ModalHeader>{TITLE_CREATE_DETAIL}</ModalHeader>
          <ModalBody>
            <DetailForm detailData={item} />
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" onClick={this.toggleDetail}>
              Đóng
            </Button>{" "}
          </ModalFooter>
        </Modal>
      </div>
    );
  }

  onChangeTitleRequest = (item) => {
    this.setState({ titleRequest: item });
  };

  renderCreateRequest() {
    const { titleRequest } = this.state;
    return (
      <Modal
        backdrop="static"
        isOpen={this.state.isShowModalRequest}
        toggle={() => this.handleOpenModalRequest()}
      >
        <ModalHeader toggle={() => this.handleOpenModalRequest()}>
          Tạo đề xuất sửa chữa
        </ModalHeader>
        <ModalBody>
          <Select
            placeholder="Chọn đề xuất"
            options={[
              ...this.props.workings,
              { value: "createNew", label: "Tạo mới đề xuất" },
            ]}
            onChange={(e) => this.onChangeTitleRequest(e)}
            value={this.state.titleRequest}
          />
        </ModalBody>
        <ModalFooter>
          <Button
            color="success"
            onClick={() => this.handleApproval()}
            disabled={isNull(titleRequest)}
          >
            Tạo
          </Button>{" "}
          <Button color="secondary" onClick={() => this.handleCloseModalRequest()}>
            Đóng
          </Button>
        </ModalFooter>
      </Modal>
    );
  }

  onClickSetup = () => {
    this.setState({
      isShowSetupModal: !this.state.isShowSetupModal,
    });
  };

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Danh sách sửa chữa" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              {/* {this.renderExcelDownload(this.state.displayColumns)} */}
              {/* {this.renderPdfDownload()} */}
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create")}
              >
                <PlusOutlined/> Thêm mới
              </Button>
              <Tooltip title="1 trang">
                <Button
                  className="second-btn"
                  onClick={() => this.handleSearchData(1, undefined, true)}
                >
                  <UnorderedListOutlined />
                </Button>
              </Tooltip>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.onClickDownloadExcel();
                }}
              />

              {/* <Button className="btn" disabled={this.props.loading} onClick={event => this.onClickDownloadPdf()}>
                                <i className="fa fa-file-pdf" style={{ color: "red" }}></i>{" "}
                                Pdf
                            </Button>
                            <Button className="btn" disabled={this.props.loading} onClick={event => this.onClickPrintPdf()}>
                                <i className="fa fa-print"></i> Print
                            </Button> */}
              <Tooltip title="Cài đặt">
                <Button
                  className="second-btn"
                  disabled={this.props.loading}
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

  formatArrDateToString(arrDate) {
    if (isNullOrEmpty(arrDate)) return "";
    const dateString = arrDate?.map((item) => {
      const date = getValue(item);
      return date?.split("/")?.reverse()?.join("-");
    });
    return dateString.join(",");
  }

  extractSearchParams(searchParams) {
    const startDate = searchParams.startDate
      ? searchParams.startDate
      : this.state.searchParams.startDate;
    const endDate = searchParams.endDate
      ? searchParams.endDate
      : this.state.searchParams.endDate;

    const searchPayload = {
      fromDate: startDate ? startDate.format("YYYY-MM-DD") : null,
      toDate: endDate ? endDate.format("YYYY-MM-DD") : null,
      // value: this.state.valueSearch,
      // searchMode: this.state.searchMode?.value,
      BillCode: searchParams.BillCode,
      TractorTrailer: searchParams.LicensePlates,
      RepairingContent: searchParams.RepairingContent,
      Employee: searchParams.Pic,
      Semitrailer: searchParams.SemiTrailerInfo,
      RepairPlace: searchParams.RepairPlace,
      dateMode: getValue(searchParams.dateMode),
      CreatedDate: this.formatArrDateToString(searchParams.CreatedDate),
      DamagedDate: this.formatArrDateToString(searchParams.DamagedDate),
      RepairDate: this.formatArrDateToString(searchParams.RepairDate),
      RepairFinishDate: this.formatArrDateToString(
        searchParams.RepairFinishDate,
      ),
      SettlementDate: this.formatArrDateToString(searchParams.SettlementDate),
      EmployeesCode: searchParams.EmployeesCode,
      Note: searchParams.Note,
      StatusIds:
        searchParams?.Status?.map((el) => getValue(el)).join(",") ?? null,
    };
    return searchPayload;
  }

  handleSearchData = (
    page = 1,
    searchParams = this.state.searchParams,
    searchAll = false,
    paginationSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
  ) => {
    const searchPayload = this.extractSearchParams(searchParams);
    const pageSize = searchAll
      ? PAGE_SIZE_SEARCH_ALL
      : paginationSize;
    const searching = Object.keys(searchPayload).some(
      (field) =>
        searchPayload[field] !== undefined || searchPayload[field] !== null,
    );
    // if (!searching) {
    //   this.props.getRepairPerPage(page, pageSize);
    // } else {
    this.props.searchData({ ...searchPayload, page, pageSize });
    // }
    this.setState({ searchPayload: { ...searchPayload, page, pageSize } });
  };

  handleChangeValueSearch = (event) => {
    let valueSearch = event.target.value;
    this.setState({
      valueSearch: valueSearch,
    });
  };

  onTextSearchKeyUp = (event) => {
    if (event.key === "Enter") {
      this.handleSearchData();
    }
  };

  onHandleDateChange(startDate, endDate) {
    const searchParams = { ...this.state.searchParams, startDate, endDate };
    this.setState({
      searchParams,
    });
    const page = 1;
    this.handleSearchData(page, searchParams);
  }

  onChangeDateMode = (value) => {
    const searchParams = { ...this.state.searchParams, dateMode: value };
    this.setState({
      searchParams,
    });
    const page = 1;
    this.handleSearchData(page, searchParams);
  };

  renderSearchAddForm() {
    return (
      <Row className="align-items-center">
        <Col md={6} lg={3} sm={12}>
          <FormGroup style={{ marginBottom: 4 }}>
            <Select
              options={searchModeField}
              placeholder="Chọn trường tìm kiếm"
              value={this.state.searchParams.dateMode}
              onChange={(value) => this.onChangeDateMode(value)}
            />
          </FormGroup>
        </Col>

        <Col md={6} lg={9} sm={12}>
          <FormGroup style={{ marginBottom: 4 }}>
            {/* <Label style={{ marginBottom: 0 }}>Tìm kiếm theo ngày hoàn thành</Label> */}
            <InputGroup>
              <InputGroupAddon addonType="prepend">
                <InputGroupText>
                  <i className="fa fa-calendar"></i>
                </InputGroupText>
              </InputGroupAddon>
              <DateRangePicker
                startDate={this.state.searchParams.startDate}
                startDatePlaceholderText="Từ ngày"
                endDatePlaceholderText="Đến ngày"
                startDateId="startDate"
                endDate={this.state.searchParams.endDate}
                endDateId="endDate"
                onDatesChange={({ startDate, endDate }) =>
                  this.onHandleDateChange(startDate, endDate)
                }
                focusedInput={this.state.focusedInput}
                onFocusChange={(focusedInput) =>
                  this.setState({ focusedInput })
                }
                isOutsideRange={(day) => {
                  const now = moment();
                  const oneYearAgo = moment().subtract(1, "years");
                  const isFutureDay = day.isAfter(now, "day");
                  const isPastOfOneYearAgo = day.isBefore(oneYearAgo, "day");
                  return isFutureDay || isPastOfOneYearAgo;
                }}
                displayFormat="DD/MM/YYYY"
                enableOutsideDays
                showClearDates
              />
            </InputGroup>
          </FormGroup>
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
              {...this.state?.dataSources?.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  renderHeaderTable() {
    let { statusRepair, departmentData, employees } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              {this.renderModelDetail(this.state.modelDetail)}
              {this.state.isShowModal && (
                <Modal
                  isOpen={this.state.isShowModal}
                  toggle={() => this.handleOpenModal("create")}
                  className={"modal-primary modal-lg " + this.props.className}
                >
                  <ModalHeader toggle={() => this.handleOpenModal("create")}>
                    {this.state.modalStatus === "create"
                      ? TITLE_CREATE_FORM
                      : TITLE_EDIT_FORM}
                  </ModalHeader>
                  <ModalBody>
                    <MyForm
                      employees={employees}
                      departmentData={departmentData}
                      statusRepair={statusRepair}
                      modalStatus={this.state.modalStatus}
                      defaultValue={this.state.modalUD}
                      handleCloseModal={() => this.handleCloseModal()}
                      onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
                    />
                  </ModalBody>
                </Modal>
              )}
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderStatusCar(item) {
    let StatusName = item.Status ? item.Status.StatusName : null;
    switch (StatusName) {
      case "Đã sửa xong":
        return <Badge color="success"> {StatusName}</Badge>;
      case "Đang sửa chữa":
        return <Badge color="secondary"> {StatusName}</Badge>;
      case "Lái xe cập nhật":
        return <Badge color="warning"> {StatusName}</Badge>;
      case "Đã kiểm tra":
        return <Badge color="secondary"> {StatusName}</Badge>;
      case "Duyệt thanh toán":
        return <Badge color="info"> {StatusName}</Badge>;
      case "Đã thanh toán":
        return <Badge color="success"> {StatusName}</Badge>;
      default:
        break;
    }
    return <p> {StatusName} </p>;
  }

  setValueSearchAndSearch = (searchParams) => {
    this.setState({
      searchParams: { ...this.state.searchParams, ...searchParams },
    });
    this.handleSearchData(1, searchParams);
  };

  mapData(dataSources, pagination) {
    return dataSources?.map((item, i) => {
      return {
        ...item,
        STT: pagination
          ? i +
            1 +
            parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE) *
              (pagination.pageNo - 1)
          : i + 1,
        //   Status: item.Status ? item.Status.StatusName : "",
        Status: pagination
          ? this.renderStatusCar(item)
          : item.Status
            ? item.Status.StatusName
            : null,
        OutSource: item.OutSource === true ? <FcCheckmark /> : "",
        RepairDate:
          item.RepairDate !== undefined && item.RepairDate !== null
            ? formmatDateToDDMMYYYYY(item.RepairDate.slice(0, 10))
            : null,
        RepairFinishDate:
          item.RepairFinishDate !== undefined && item.RepairFinishDate !== null
            ? formmatDateToDDMMYYYYY(item.RepairFinishDate.slice(0, 10))
            : null,
        DamagedDate:
          item.DamagedDate !== undefined && item.DamagedDate !== null
            ? formmatDateToDDMMYYYYY(item.DamagedDate.slice(0, 10))
            : "",
        CreatedDate:
          item.CreatedDate !== undefined && item.CreatedDate !== null
            ? formmatDateToDDMMYYYYY(item.CreatedDate.slice(0, 10))
            : " ",
        LicensePlates:
          item.TractorTrailer !== undefined && item.TractorTrailer !== null
            ? item.TractorTrailer.PrePlateNo + "-" + item.TractorTrailer.PlateNo
            : "",
        Department: item.Department ? item.Department.DepartmentName : "",
        RepairPlace: item.RepairPlace,
        SettlementDate: item?.SettlementDate
          ? moment(item.SettlementDate).format("DD/MM/YYYY")
          : null,
        TotalAmount: pagination ? (
          <div className="text-right">
            <Link
              className="link text-right"
              target="_blank"
              to={{
                pathname: `/repair/repair-list/repair-down-payment/${item.Id}/${item.BillCode}/true/${item.RepairingStatusId}`,
              }}
            >
              {formatCurrency(item.TotalAmount)}
            </Link>
          </div>
        ) : (
          formatCurrency(item.TotalAmount)
        ),

        Settlement: pagination ? (
          item.ActualTotalAmount !== null ? (
            <React.Fragment>
              <Link
                className="link"
                to={{
                  pathname: `/accounting/repair-accounting/repair-settlement/${item.Id}/${item.BillCode}/${item.OutSource}/${item.RepairingStatusId}`,
                }}
              >
                {formatCurrency(item.ActualTotalAmount)}
              </Link>
            </React.Fragment>
          ) : (
            ""
          )
        ) : (
          formatCurrency(item.ActualTotalAmount)
        ),
        OutSourceBill:
          item.OutSource !== null
            ? item.OutSource
              ? "Sửa ngoài "
              : "Sửa trong"
            : "",
        Pic:
          item.Employee !== undefined && item.Employee !== null
            ? item.Employee.FirstName + " " + item.Employee.LastName
            : "",
        EmployeesCode:
          item.Employee !== undefined && item.Employee !== null
            ? item.Employee.EmployeeCode
            : "",
        Owner: item.Owner ? item.Owner.PreConsignmentCode : "",
        SemiTrailerInfo: item.SemiTrailerInfo
          ? item.SemiTrailerInfo.SemiTrailerNo
          : "",
        actions: this.renderActions(item, i),
        BillCode:
          item?.WorkingInfoId && item?.WI_RepairDate ? (
            <Link
              className="link"
              target="_blank"
              to={{
                pathname: `/repair/repairWorklist/${item?.WI_RepairDate}/${item?.TractorTrailer?.PlateNo}`,
              }}
            >
              {item?.BillCode ?? ""}
            </Link>
          ) : (
            (item?.BillCode ?? "")
          ),
      };
    });
  }

  renderTableData() {
    let { isLoading, dataSources } = this.state;
    let pagination = dataSources !== undefined ? dataSources.pagination : "";
    let lengthData =
      dataSources && dataSources.data ? dataSources.data.length : "";
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${this.state.screenName}TableData`}
          hover
          bordered
          striped
          responsive
          // ref={this.table}
          dataSource={this.mapData(dataSources?.data, pagination)}
          loading={isLoading}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.displayColumns}
          className={`${styleWithScrollTableV2("max-content-carmanage")} tableScroll_maxV2`}
          pagination={{
            // customizable: lengthData === 0 || isLoading || pagination?.totalPage <= 1 ? true : false,
            customizable: true,
            total: pagination?.totalRecord,
            current: pagination?.pageNo,
            onChange: (e) => this.changePageData(e),
          }}
          allowSelection
          filterBy={{
            BillCode: "input",
            LicensePlates: "input",
            SemiTrailerInfo: "input",
            Pic: "input",
            RepairPlace: "input",
            RepairingContent: "input",
            EmployeesCode: "input",
            CreatedDate: "select",
            DamagedDate: "select",
            RepairDate: "select",
            RepairFinishDate: "select",
            SettlementDate: "select",
            Status: { options: this.props.statusRepairOptions ?? [] },
            Note: "input",
            onSearch: this.setValueSearchAndSearch,
          }}
          columnsFixed={2}
          summaryBy={{
            aggregations: [
              {
                index: "TotalAmount",
                func: "sum",
                getValue: functionGetValueLink,
              },
            ],
            label: "Tổng",
          }}
        />
      </React.Fragment>
    );
  }

  renderAlert() {
    return (
      <React.Fragment>
        {this.state.isAlert ? (
          <CustomAlert
            type={this.state.typeMessage}
            message={this.state.message}
          />
        ) : null}
      </React.Fragment>
    );
  }

  handleCloseSetupModal() {
    this.setState({
      isShowSetupModal: false,
    });
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={this.state.screenName}
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
  }

  statusCounter(array) {
    let counter = 0;
    for (const item of array) {
      counter =
        item.RepairingStatusId !== null && item.RepairingStatusId === 19
          ? counter + 1
          : counter;
    }
    return counter;
  }

  total = (accumulator, currentValue) => {
    return parseInt(accumulator) + parseInt(currentValue);
  };

  renderTotalAmount = (array, type) => {
    if (array.length === 0) {
      return 0;
    } else {
      if (type === "payment") {
        let result = array.map((el) =>
          el.TotalAmount !== null ? el.TotalAmount : 0,
        );
        let total = result.reduce(this.total);
        return total;
      } else {
        let result = array.map((el) =>
          el.ActualTotalAmount !== null ? el.ActualTotalAmount : 0,
        );
        let total = result.reduce(this.total);
        return total;
      }
    }
  };

  findDataWithStatus = (array, type, status) => {
    if (array) {
      if (type === "payment") {
        let result = array.filter(function (el) {
          return el.AdvancePaymentStatusId === status;
        });
        return result;
      } else {
        let result = array.filter(function (el) {
          return el.SettlementStatusId === status;
        });
        return result;
      }
    } else {
      return [];
    }
  };

  findDataPaymentCloseSettlementOpen = (array) => {
    if (array) {
      let result = array.filter(function (el) {
        return el.AdvancePaymentStatusId === 3 && el.SettlementStatusId === 2;
      });
      return result;
    } else {
      return [];
    }
  };

  renderSummary() {
    let { dataSources } = this.state;
    let array = dataSources && dataSources.data ? dataSources.data : [];
    let arrayWaitforPay = this.findDataPaymentCloseSettlementOpen(array);
    let dataPaymentStatusOpen = this.findDataWithStatus(array, "payment", 2);
    let dataPaymentStatusClose = this.findDataWithStatus(
      arrayWaitforPay,
      "payment",
      3,
    );
    let dataSettlementStatusOpen = this.findDataWithStatus(
      arrayWaitforPay,
      "settlement",
      2,
    );
    let totalPaymentStatusOpen = this.renderTotalAmount(
      dataPaymentStatusOpen,
      "payment",
    );
    let totalSettlementStatusOpen = this.renderTotalAmount(
      dataSettlementStatusOpen,
      "settlement",
    );
    let totalPaymentStatusClose = this.renderTotalAmount(
      dataPaymentStatusClose,
      "payment",
    );

    let totalWaitforPay = totalSettlementStatusOpen - totalPaymentStatusClose;
    return (
      <div className="mt-2 ml-2">
        <Row>
          <Label style={{ fontWeight: "bold", fontSize: 18, marginBottom: 20 }}>
            Tổng kết trang
          </Label>
        </Row>
        <Row>
          <Col md={4}>
            <Table bordered>
              <tbody>
                <tr>
                  <th>Số xe đang sửa chữa</th>
                  <th>{this.statusCounter(array)} Xe</th>
                </tr>
                <tr>
                  <th>Tổng tiền chờ tạm ứng</th>
                  <th>{fommatCurrency(totalPaymentStatusOpen)} VNĐ</th>
                </tr>
                <tr>
                  <th>Tổng tiền chờ thanh toán</th>
                  <th>{fommatCurrency(totalWaitforPay)} VNĐ</th>
                </tr>
              </tbody>
            </Table>
          </Col>
        </Row>
      </div>
    );
  }

  render() {
    return (
      <div>
        <Row>
          <Col>
            {this.renderAlert()}
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderExportFile()}</CardHeader>

              <CardBody>
                {this.renderCreateRequest()}
                {this.renderHeaderTable()}
                {this.renderSetupDialog()}
                {this.renderSearchAddForm()}
                {this.renderTableData()}
                {this.renderPagination()}
                {this.renderGalleryImages()}
                {/*this.renderSummary()*/}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

export const mapStateToProps = (state) => {
  return {
    ...state,
    allDataRepair: state.RepairStore.allData,
    repairPerPage: state.RepairStore,
    Repairing: state.RepairStore.repairById,
    statusRepair: state.statusInfoStore.statusRepair,
    statusRepairOptions: state.statusInfoStore?.statusRepair?.data?.map(
      (s) => ({ value: s.Id, label: s.StatusName }),
    ),
    departmentData: state.departmentStore,

    loading: state.setupDialogStore.loading,
    displayColumns: state.setupDialogStore.displayColumns.map((column) => {
      const styledColumn = column;
      if (column.index === "Status") {
        styledColumn.bodyClassName = "text-center";
      }
      return styledColumn;
    }),
    displayColumnInfos: state.setupDialogStore.displayColumnInfos,
    dataItems: state.settingInfoStore.dataItems,
    suppliers: normalizeToOptions(
      state.supplierStore.suppliers,
      "CustomerName",
    ),
    RepairInvoiceDetails: state.RepairInvoiceDetailsStore.dataById,
    employees: normalizeToOptions(
      state.employeesReducer.listAll,
      composeDriverName,
    ),
    workings: normalizeToOptions(state.workingStore.workings, "Subject"),
  };
};

export const mapDispatchtoProps = (dispatch) => {
  return {
    // getRepairPerPage: (pageNo, pageSize) => dispatch(actionGetRepairPerPage(pageNo, pageSize)),
    createRepair: (payload) => dispatch(actionCreateRepair(payload)),
    updateRepair: (payload) => dispatch(actionUpdateRepair(payload)),
    deleteRepair: (id) => dispatch(actionDeleteRepair(id)),
    searchData: (payload, pageNo, pageSize) =>
      dispatch(actionSearchData(payload, pageNo, pageSize)),
    searchDataAll: (payload, pageNo, pageSize) =>
      dispatch(actionSearchDataAll(payload, pageNo, pageSize)),
    // getAllVehiclesUnderRepair: () => dispatch(actionGetAllRepair()),

    getStatusRepair: () => dispatch(actionGetStatusRepair()),
    getAllDepartment: () => dispatch(actionGetAllDepartment()),

    fetchSetupDialogColumns: (...params) =>
      dispatch(fetchSetupDialogColumns(...params)),
    getSettingInfoByGroupId: (id) => dispatch(getSettingInfoByGroupId(id)),
    getRepairVoiceDetailById: (id) =>
      dispatch(actionGetRepairVoiceDetailById(id)),
    getEmployeesByPosition: (id) => dispatch(getEmployeesByPosition(id)),
    createWorking: (payload) => dispatch(createWorking(payload)),
    exportExcel: (data) => dispatch(exportExcel(data)),
    fetchWorkings: (params) => dispatch(fetchWorkings(params)),
  };
};

export default connect(mapStateToProps, mapDispatchtoProps)(RepairList);
const functionGetValueLink = (value) => {
  return value?.props?.children?.props?.children;
};
