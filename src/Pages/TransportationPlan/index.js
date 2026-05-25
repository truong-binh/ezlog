import React from "react";
import { Fragment } from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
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
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Nav,
  NavItem,
  NavLink,
  Row,
} from "reactstrap";
import {
  actionGetImageConsignment,
  actionSearchTranportationPlan,
  actionSearchTranportationPlanAll,
  actionUpdateContDetail,
  actionUploadImgALl,
  exportExcel,
} from "actions";
import {
  actionGetOrderManagementInputPerPage,
  actionSearchOrderManagementInputPerPage,
  actionSearchOrderManagementInputPerPageAll,
} from "actions/ordermanagement";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { actionGetStatusInfoOfCont } from "actions/statusinfo";
import { Tooltip, Upload } from "antd";
// import export excel
import { downloadExcel } from "commons/exportUtils";
import { downloadExcelAll } from "commons/exportUtilsAll";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString, numberOf } from "commons/MathUtils";
import { getRouteNameIsLoadUtils } from "commons/routesUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  formatDateToDDMMYYHHmm,
  formmatDateToDDMMYYYYY,
  isNull,
  isTrue,
  retrieveFormValues,
} from "commons/utils";
import { fommatCurrency } from "commons/ValidateEditable";
import {
  DRIVER_PLAN_HIGHLIGHT_COLORS,
  LOCAL_STORAGE_ITEM_TITLE,
  ORDER_MANAGEMENT_ALL,
  PAGE_SIZE,
  SCREEN_NAME,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import {
  styleWithCard,
  styleWithScrollTable,
  styleWithScrollTableV2,
} from "const/styleConstant";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import differenceInCalendarDays from "date-fns/differenceInCalendarDays";
import min from "date-fns/min";
import _ from "lodash";
import moment from "moment";
import CreateInfosModal from "views/CreateInfosModal/CreateInfosModal";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import GalleryImage from "views/GalleryImage/index";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";
import WarningBadge from "views/WarningBadge";

import MyForm from "./form/contDetail";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-image-gallery/styles/css/image-gallery.css";
import "./react_dates_overrides.css";
import "./style.css";
import { EditOutlined, FileImageOutlined, InfoCircleOutlined, UploadOutlined } from '@ant-design/icons';

const DETAIL_TAB = 1;
const SUMMARY_TAB = 0;

const TAB_INFO = [
  { screenName: "TransportationPlan", title: "Danh sách lô hàng" },
  { screenName: "ContsList", title: "Danh sách cont hàng" },
];
const CONSIGNMENT_STATUS_SOLD = 38;
const CONT_STATUS_SOLD = 37;

const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTable"),
);

const OnTimeWarning = {
  type: "success",
  text: "Đúng hạn",
};
const OutOfDateWarning = {
  type: "danger",
  text: "Quá hạn",
};
const DueWarning = {
  type: "warning",
  text: "Sắp đến hạn/ Đến hạn",
};
const OutOfDateProcessWarning = {
  type: "dark",
  text: "Quá hạn xử lý",
};
// const fieldSearchOptions = [
//   {
//     label: 'Mã lô',
//     value: 1
//   },
//   {
//     label: 'Số cont',
//     value: 2
//   },
//   {
//     label: 'Khách hàng',
//     value: 3
//   }
// ];
// const SEARCH_BY_CONSIGNMENT_CODE = 1;
// const SEARCH_BY_CONT_CODE = 2;
// const SEARCH_BY_CUSTOMER = 3;
class TransportationPlan extends React.Component {
  constructor(props) {
    super(props);
    const Date = JSON.parse(
      localStorage.getItem(LOCAL_STORAGE_ITEM_TITLE.OrderRetail),
    );
    this.state = {
      isLoading: false,
      dataSources: [],
      currentPage: 1,
      value: "",
      activeTab: 0,
      // setup
      isShowSetupModal: false,
      modalVisible: false,
      currentItem: {},
      TABLE_COLUMNS: [],
      isShowModalContDetail: false,
      fromDate: moment(Date?.fromDate),
      toDate: moment(Date?.toDate),
      showSearch: true,
      listStatuses: [],
      StatusId: null,
      searchField: null,
      dataImagesGallery: [],
      isOpenModalImage: false,
      searchValue: {
        summaryTab: {
          CustomerName: null,
          ConsignmentCode: null,
        },
        detailTabs: {
          customerName: null,
          status: null,
          consignmentCode: null,
          contNumber: null,
        },
      },
      files: [],
      // consignmentId: null
    };

    // initial table
    this.table = React.createRef();
    this.uploadFile = React.createRef();
  }
  aggregations = ["ContQuantity", "BuyUnitPrice", "RetailPrice", "DiffPrice"];
  exportExel = async () => {
    try {
      this.setState({ disableExcel: true });
      const { fromDate, toDate, activeTab, searchPayload } = this.state;
      const fromDateString = moment(fromDate).format("DD/MM/YYYY");
      const toDateString = moment(toDate).format("DD/MM/YYYY");
      let fechAPI = null;
      let params = null;
      let mapData = null;
      if (activeTab === DETAIL_TAB) {
        fechAPI = this.props.actionSearchTranportationPlanAll;
        params = { ...searchPayload };
        mapData = this.processDataDetailTab;
      } else {
        fechAPI = this.props.searchOrderManagementInputPerPageAll;
        params = { ...searchPayload, type: ORDER_MANAGEMENT_ALL };
        mapData = this.processDataSummaryTab;
      }
      const resultsAll = await GetAllDataDowload(params, fechAPI);
      const aggregations = {};
      this.aggregations.forEach((item) => {
        aggregations[item] = "sum";
      });
      this.props.exportExcel({
        data: mapData(resultsAll),
        displayColumnInfos: this.props.displayColumns,
        sheetName: `${SCREEN_NAME.TRANSPORT_PLAN.value}`,
        title:
          fromDateString === toDateString
            ? `DANH SÁCH LÔ HÀNG (${fromDateString})`
            : `DANH SÁCH LÔ HÀNG (${moment(fromDate).format("DD/MM")} - ${toDateString})`,
        companyInfo: this.props.dataItems,
        formulas: aggregations,
      });

      // downloadExcelAll(
      //   mapData(resultsAll),
      //   `${SCREEN_NAME.TRANSPORT_PLAN.value}.xlsx`,
      //   'Data',
      //   this.props.displayColumns,
      //   fromDateString === toDateString
      //     ? `DANH SÁCH LÔ HÀNG (${fromDateString})`
      //     : `DANH SÁCH LÔ HÀNG (${moment(fromDate).format('DD/MM')} - ${toDateString})`,
      //   this.props.dataItems
      // );
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      toast.error("Cập nhật dữ liệu thất bại", {
        position: toast.POSITION.TOP_CENTER,
        autoClose: TIME_SHOW_ALERT_MESS,
      });
    }
  };
  getSearchPayLoad = () => {
    const { fromDate, toDate, searchValue } = this.state;
    const searchPayload =
      this.state.activeTab === SUMMARY_TAB
        ? {
            ...searchValue.summaryTab,
            fromDate: fromDate ? moment(fromDate).format("YYYY-MM-DD") : "",
            toDate: toDate ? moment(toDate).format("YYYY-MM-DD") : "",
          }
        : {
            ...searchValue.detailTabs,
            fromDate: fromDate ? moment(fromDate).format("YYYY-MM-DD") : "",
            toDate: toDate ? moment(toDate).format("YYYY-MM-DD") : "",
          };
    return searchPayload;
  };

  saveDataSearch(data, activeTab) {
    localStorage.setItem(
      LOCAL_STORAGE_ITEM_TITLE.OrderRetail,
      JSON.stringify(data),
    );
  }

  onSearch = (page, activeTab = this.state.activeTab, pageSize ) => {
    const searchPayload = this.getSearchPayLoad();
    this.saveDataSearch(searchPayload, activeTab);
    if (!searchPayload) {
      if (activeTab === DETAIL_TAB) {
        this.props.actionSearchTranportationPlan({
          ...searchPayload,
          page: page,
          pageSize: pageSize,
        });
      } else {
        this.props.getOrderManagementInputPerPage(
          page,
          // 1,
          pageSize,
          ORDER_MANAGEMENT_ALL,
        );
      }
    } else {
      if (activeTab === DETAIL_TAB) {
        this.props.actionSearchTranportationPlan({
          ...searchPayload,
          page: page,
          pageSize: pageSize,
        });
      } else {
        this.props.searchOrderManagementInputPerPage(
          searchPayload,
          page,
          pageSize,
          ORDER_MANAGEMENT_ALL,
        );
      }
    }
    this.setState({
      searchPayload: { ...searchPayload, page: page, pageSize: pageSize },
    });
  };

  onChangeSearchValue = (e) => {
    this.setState({
      searchPayload: {
        value: e.target.value,
      },
    });
  };

  onClickDetail = (item) => {
    let urlLink = `/management/transportation-plan/detail/${item.Id}`;
    return <Link to={urlLink}></Link>;
  };

  onChangePage(e, size) {
    this.setState({
      currentPage: e,
    });
    this.onSearch(e, this.state.activeTab, size ?? PAGE_SIZE);
  }

  isShowMessage(props) {
    this.setState({
      isAlert: props.isMsg === undefined ? false : props.isMsg,
      message: props.msg,
      typeMessage: props.typeMessage,
    });
  }

  // setup
  onClickSetup = () => {
    this.setState({
      isShowSetupModal: true,
    });
  };

  handleCloseSetupModal = () => {
    this.setState({
      isShowSetupModal: false,
    });
  };

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={TAB_INFO[this.state.activeTab].screenName}
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
  }
  // end setup

  componentDidMount() {
    // this.props.getOrderManagementInputPerPage(1, PAGE_SIZE, ORDER_MANAGEMENT_ALL);

    // get data setting
    this.props
      .getSetupDialogColumns(SCREEN_NAME.TRANSPORT_PLAN.key)
      .then(() => {});
    this.props.getStatusInfoOfCont();
    this.props.getSettingInfoByGroupId(2).then(() => {
      this.onSearch(1);
    });
  }

  isNull(val) {
    if (val === null || val === undefined) {
      return true;
    }
    return false;
  }
  toastError = () => {
    if (this.toast) {
      toast.dismiss(this.toast);
    }
    this.toast = toast.error(this.props.message, {
      containerId: "annualFeeNotificationToast",
    });
  };
  toastSuccess = (message) => {
    const displayMessage = message ? message : "";
    if (this.toast) {
      toast.dismiss(this.toast);
    }
    this.toast = toast.info(displayMessage, {
      containerId: "annualFeeNotificationToast",
    });
  };
  changeActiveTab(activeTabId) {
    this.setState({
      activeTab: activeTabId,
      value: "",
    });
    Promise.all([
      this.props.getSetupDialogColumns(TAB_INFO[activeTabId].screenName),
    ])
      .then((res) => {
        this.onSearch(1, activeTabId);
      })
      .catch((err) => {
        this.toastError();
      });
  }
  toggleContDetail = (item) => {
    this.setState({
      isShowModalContDetail: true,
      modalUD: item,
    });
  };
  handleSubmitUpdateCont = (payload) => {
    const sellingPrice = numberOf(payload.SellingPrice ?? 0);
    const purchasePrice = numberOf(payload.PurchasePrice ?? 0);
    const priceDifference =
      parseFloat(sellingPrice) - parseFloat(purchasePrice);
    payload.ContainerReturnDate = payload.ContainerReturnDate
      ? moment(payload.ContainerReturnDate).format("YYYY-MM-DDT00:00:00")
      : null;
    payload.ContStatusId = Number(getValue(payload.ContStatusId));
    payload.PurchasePrice = purchasePrice;
    payload.SellingPrice = sellingPrice;
    payload.PriceDifference = priceDifference;
    let searchPayload = this.getSearchPayLoad();
    searchPayload.pageNo = 1;
    searchPayload.pageSize = 20;
    this.props
      .actionUpdateContDetail(payload, searchPayload)
      .then(() => {
        this.setState({
          isShowModalContDetail: false,
          modalUD: {},
        });
        this.onSearch(1);
        toast.info("Cập nhật dữ liệu thành công", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      })
      .catch((err) => {
        toast.error("Cập nhật dữ liệu thất bại", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  };

  closeModalUpdateCont = () => {
    this.setState({
      isShowModalContDetail: false,
      modalUD: {},
    });
  };
  onClickEditContDetail() {
    return (
      <>
        <Modal
          backdrop="static"
          isOpen={this.state.isShowModalContDetail}
          className={"modal-primary modal-lg " + this.props.className}
          toggle={this.closeModalUpdateCont}
        >
          <ModalHeader toggle={this.closeModalUpdateCont}>
            Cập nhật cont hàng
          </ModalHeader>
          <ModalBody>
            <MyForm
              defaultValue={this.state.modalUD}
              handleCloseModal={this.closeModalUpdateCont}
              onHandleSubmit={this.handleSubmitUpdateCont}
            />
          </ModalBody>
        </Modal>
      </>
    );
  }
  renderActionsDetail(item) {
    return (
      <div className="btn-action">
        {/* <Button className="button-action mr-1" onClick={() => this.onClickDetail(item)} color="primary">
          <i className="fa fa-info-circle" aria-hidden="true"></i>{' '}
        </Button> */}
        <Tooltip title="Chỉnh sửa">
          <Button
          className="button-action"
          onClick={() => this.toggleContDetail(item)}
        >
          <EditOutlined/>
        </Button>
        </Tooltip>
      </div>
    );
  }
  getWarning = (dayDeadLine, ContainerReturnDate) => {
    if (!dayDeadLine) return null;
    const ReturnDate = ContainerReturnDate
      ? new Date(ContainerReturnDate)
      : null;
    const Today = new Date();
    const diffTodayAndDeadline = differenceInCalendarDays(Today, dayDeadLine);
    const OnTime =
      ReturnDate && differenceInCalendarDays(ReturnDate, dayDeadLine) <= 0
        ? OnTimeWarning
        : null;
    const OutOfDate =
      (ReturnDate && differenceInCalendarDays(ReturnDate, dayDeadLine) > 0) ||
      (!ReturnDate && diffTodayAndDeadline > 0 && diffTodayAndDeadline < 3)
        ? OutOfDateWarning
        : null;
    const OutOfDateProcess =
      !ReturnDate && diffTodayAndDeadline >= 3 ? OutOfDateProcessWarning : null;
    const Due =
      !ReturnDate && (diffTodayAndDeadline === 0 || diffTodayAndDeadline === -1)
        ? DueWarning
        : null;
    return Due || OnTime || OutOfDate || OutOfDateProcess || null;
  };

  getMinDate = (listDate = []) => {
    const listCompare = [];
    listDate.forEach((item) => {
      if (item) {
        listCompare.push(new Date(item));
      }
    });
    if (listCompare && listCompare.length) {
      const minDate = min(listCompare);
      return minDate;
    }
    return;
  };

  processDataSummaryTab = (data, pagination) => {
    return data.map((item, i) => {
      return {
        ...item,
        index: pagination
          ? i + 1 + (pagination?.pageNo - 1) * PAGE_SIZE
          : i + 1,
        customerTxt:
          item.CustomerId === undefined || item.CustomerId === null
            ? ""
            : item.Customer && item.Customer.CustomerName
              ? item.Customer.CustomerName
              : "",
        contCategoryTxt:
          item.ContCategory === undefined || item.ContCategory === null
            ? ""
            : item.ContCategory.Abbr,
        consignmentStatusTxt: pagination
          ? this.renderStatus(item)
          : item?.ConsignmentStatus?.StatusName,
        customClearanceDateTxt: formmatDateToDDMMYYYYY(
          item.CustomClearanceDate,
        ),
        actions: this.renderActions(item),
        CreatedDate: item.CreatedDate
          ? formmatDateToDDMMYYYYY(item.CreatedDate)
          : null,
        ModifiedDate: item.ModifiedDate
          ? formmatDateToDDMMYYYYY(item.ModifiedDate)
          : null,
        notification: this.renderNotifications(item),
        CutOffDate: formatDateToDDMMYYHHmm(item.CutOffDate),
        ExportPortTxt: item?.PortExport?.Address,
        PortTxt: item?.PortDeport?.Address,
        ContainerYard: item?.ContYard?.Address,
        ContainerReturnYard: item?.ContReturnYard?.Address,
      };
    });
  };

  concatNoteColumnOfTabDetail(item) {
    const noteOfConsignment = item?.Consignment?.Note ?? "";
    const noteOfContainer = item?.Note ?? null;
    return (
      noteOfConsignment +
      " " +
      `${noteOfContainer ? "/" + noteOfContainer : ""}`
    );
  }

  processDataDetailTab = (data, pagination) => {
    return data.map((item, i) => {
      const Consignment = item?.Consignment;
      const TruckingPlan = item.TruckingPlan;
      const DemurrageDeadline = item?.Consignment?.DemurrageDeadline;
      const StorageDeadline = item?.Consignment?.StorageDeadline;
      const ContainerReturnDeadline =
        item?.Consignment?.ContainerReturnDeadline;
      let listDeadline = [
        DemurrageDeadline,
        StorageDeadline,
        ContainerReturnDeadline,
      ];
      let minDateDeadline = this.getMinDate(listDeadline) || null;
      const warningObj = this.getWarning(
        minDateDeadline,
        item.ContainerReturnDate,
      );
      item.PurchasePrice = formatNumberToReadableString(
        item?.PurchasePrice ?? 0,
      );
      item.PriceDifference = formatNumberToReadableString(
        item?.PriceDifference ?? 0,
      );
      item.SellingPrice = formatNumberToReadableString(item?.SellingPrice ?? 0);

      const pathDownpaymentTheFirst = `/management/order-management-retail/accounting/settlement-of-order/${item?.Consignment?.Id}/${item?.Consignment?.ConsignmentCode}`;
      const pathDownpaymentSecond = `/management/order-management-retail/detail/${item?.Consignment?.Id}/${item?.Consignment?.ConsignmentCode}`;
      return {
        ...item,
        STT: pagination ? i + 1 + (pagination.pageNo - 1) * PAGE_SIZE : i + 1,
        Customer: item?.Consignment?.Customer?.CustomerName,
        ConsignmentCode: pagination ? (
          <Fragment>
            <Link className="link" to={pathDownpaymentSecond} target="_blank">
              {item?.Consignment?.ConsignmentCode}
            </Link>
          </Fragment>
        ) : (
          item?.Consignment?.ConsignmentCode
        ),
        // item?.Consignment?.ConsignmentCode,
        ContCategory: item.ContCategory?.Abbr,
        ShippingLine: item?.Consignment?.ShippingLine?.Abbr,
        GoodsName: item?.Consignment?.Goods?.GoodsName,
        Depot: item?.Consignment?.PortDepot?.PortDepotName,
        DeclaringDate: item?.Consignment?.CustomsDeclarationDate
          ? formmatDateToDDMMYYYYY(item.Consignment.CustomsDeclarationDate)
          : null,
        ContStoringTerm: DemurrageDeadline
          ? formmatDateToDDMMYYYYY(DemurrageDeadline)
          : null,
        ShellStoringTerm: ContainerReturnDeadline
          ? formmatDateToDDMMYYYYY(ContainerReturnDeadline)
          : null,
        YardsSavingTerm: StorageDeadline
          ? formmatDateToDDMMYYYYY(StorageDeadline)
          : null,
        Status: item.ContStatus?.StatusName,
        Vessel: item.Consignment?.VesselNo,
        DeliveryDate: item?.TruckingPlan?.DeliveryDate
          ? formmatDateToDDMMYYYYY(item.TruckingPlan.DeliveryDate)
          : null,
        ReturningDate: item.ContainerReturnDate
          ? formmatDateToDDMMYYYYY(item.ContainerReturnDate)
          : null,
        // Route : tuyến đường
        ContSerial: pagination ? (
          <Fragment>
            <Link className="link" to={pathDownpaymentTheFirst}>
              {fommatCurrency(item.ContSerialNo)}
            </Link>
          </Fragment>
        ) : (
          fommatCurrency(item.ContSerialNo)
        ),
        Warning: warningObj ? (
          <div className="text-center">
            <WarningBadge color={warningObj.type} label={warningObj.text} />
          </div>
        ) : null,
        Actions: this.renderActionsDetail(item),

        BuyUnitPrice: item?.PurchasePrice ?? 0,
        DiffPrice: item?.PriceDifference ?? 0,
        RetailPrice: item?.SellingPrice ?? 0,
        ContQuantity: item.Consignment?.ContQuantity,
        Route: getRouteNameIsLoadUtils(item?.Routes),
        CutOffDate: formatDateToDDMMYYHHmm(Consignment?.CutOffDate),
        // ExportPortTxt :
        PortTxt: Consignment?.PortDeport?.Address,
        ContainerYard: Consignment?.ContYard?.Address,
        ContainerReturnYard: Consignment?.ContReturnYard?.Address,
        ExportPortTxt: item?.PortExport?.Address,
        Note: this.concatNoteColumnOfTabDetail(item),
      };
    });
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    // list status
    if (nextProps.statusInfoState !== this.props.statusInfoState) {
      const listStatuses = normalizeToOptions(
        nextProps.statusInfoState,
        "StatusName",
      );
      this.setState({
        listStatuses,
      });
    }
    //end status
    let isInputEmpty =
      nextProps.pritateState.input !== undefined ? false : true;

    let newIsLoading =
      nextProps.pritateState !== undefined
        ? nextProps.pritateState.isLoading
        : false;

    let newIsMsg =
      nextProps.pritateState !== undefined
        ? nextProps.pritateState.isMsg
        : false;
    let oldIsMsg =
      this.props.pritateState !== undefined
        ? this.props.pritateState.isMsg
        : false;

    let dataSources = isInputEmpty ? [] : nextProps.pritateState.input.data;
    let transportationPlan = nextProps.transportationPlan?.data || [];

    const paginationSummaryTab =
      nextProps?.pritateState?.input?.pagination ?? null;
    const paginationDetailTab =
      nextProps?.transportationPlan?.pagination ?? null;

    if (this.state.activeTab === SUMMARY_TAB) {
      dataSources = this.processDataSummaryTab(
        dataSources,
        paginationSummaryTab,
      );
    } else {
      dataSources = this.processDataDetailTab(
        transportationPlan,
        paginationDetailTab,
      );
    }
    let currentPage = isInputEmpty
      ? 0
      : nextProps.pritateState.input.pagination === undefined
        ? 0
        : nextProps.pritateState.input.pagination.pageNo || 0;

    // // update state
    this.setState({
      isLoading: newIsLoading,
      dataSources: dataSources,
      currentPage: currentPage,
    });

    if (newIsMsg !== oldIsMsg) {
      this.isShowMessage(nextProps.pritateState);
    }
  }

  renderNav = () => {
    return (
      <Nav tabs>
        <NavItem>
          <NavLink
            style={{ cursor: "pointer" }}
            active={this.state.activeTab === SUMMARY_TAB}
            onClick={() => {
              this.changeActiveTab(SUMMARY_TAB);
            }}
          >
            Tổng hợp
          </NavLink>
        </NavItem>
        <NavItem>
          <NavLink
            style={{ cursor: "pointer" }}
            active={this.state.activeTab === DETAIL_TAB}
            onClick={() => {
              this.changeActiveTab(DETAIL_TAB);
            }}
          >
            Chi tiết
          </NavLink>
        </NavItem>
      </Nav>
    );
  };

  setStateImage = (image) => {
    let dataImagesGallery = [...this.state.dataImagesGallery, image];
    dataImagesGallery = _.uniqBy(dataImagesGallery, "index");
    dataImagesGallery = _.sortBy(dataImagesGallery, ["index"]);
    this.setState({
      dataImagesGallery,
    });
  };

  openLightBox = (item) => {
    this.setState({
      isOpenModalImage: true,
      // consignmentId: item.Id
    });
    this.props.actionGetImageConsignment(item.Id).then((res) => {
      const srcs = [];
      const urls = res.action.payload.data.data?.map((item, i) => {
        srcs.push({
          src: `${import.meta.env.REACT_APP_HOST_URL}/${item.ImageUrl}`,
          index: i,
        });
        return item.ImageUrl;
      });
      const imageWithPdf = srcs.map((img) => {
        if (img.src.includes(".pdf")) {
          img.alt = img.src;
          img.src = "/assets/img/pdf.png";
        }
        return img;
      });
      this.setState({
        dataImagesGallery: imageWithPdf,
      });
      // processImageUrl(urls, this.setStateImage);
    });
  };

  uploadAllImage = (item) => {
    this.setState({ modalVisible: true, currentItem: item });
  };

  renderActions = (item) => {
    let url = `/management/transportation-plan/detail/${item.Id}`;
    return (
      <React.Fragment>
        <div className="btn-action">
          <Link to={url}>
          <Button
            className="button-action"
            onClick={() => this.onClickDetail(item)}
          >
            <InfoCircleOutlined/>
          </Button>
        </Link>
        <Button
          className="button-action"
          onClick={() => this.uploadAllImage(item)}
        >
          <UploadOutlined/>
        </Button>
        {item.HasUploadedPhoto ? (
          <Button
            className="button-action"
            onClick={() => this.openLightBox(item)}
          >
            <FileImageOutlined/>
          </Button>
        ) : null}
        </div>
      </React.Fragment>
    );
  };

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

  onShowHideSearch = () => {
    this.setState({
      showSearch: !this.state.showSearch,
    });
  };
  onHandleDateChange = (startDate, endDate) => {
    this.setState(
      {
        fromDate: startDate,
        toDate: endDate,
      },
      () => this.onSearch(1),
    );
  };
  onChangeStatus = (value) => {
    this.setState({
      StatusId: value,
    });
  };
  onChangeValue = (e) => {
    this.setState({
      value: e.target.value,
    });
  };
  onChangeFieldSearch = (value) => {
    this.setState({
      searchField: value,
      value: "",
    });
  };
  handleKeyUp = (e) => {
    if (e.key === "Enter") {
      this.onSearch(1);
    }
  };

  renderHeaderTable = () => {
    return (
      <Row
        form
        className="pb-3"
        style={{ display: "flex", justifyContent: "flex-start" }}
      >
        <Col lg={12} md={12} sm={12}>
          <InputGroup>
            <InputGroupAddon className="searchTextIcon" addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"> Ngày tạo lô</i>
              </InputGroupText>
            </InputGroupAddon>
            <DateRangePicker
              startDate={this.state.fromDate}
              startDatePlaceholderText="Từ ngày"
              startDateId="fromDate"
              endDate={this.state.toDate}
              endDatePlaceholderText="Đến ngày"
              endDateId="toDate"
              onDatesChange={({ startDate, endDate }) => {
                this.onHandleDateChange(startDate, endDate);
                // this.onSearch(1);
              }}
              focusedInput={this.state.focusedInput}
              onFocusChange={(focusedInput) => this.setState({ focusedInput })}
              isOutsideRange={(day) => false}
              displayFormat="DD/MM/YYYY"
              enableOutsideDays
              minimumNights={0}
              showClearDates
            />
          </InputGroup>
        </Col>
      </Row>
    );
  };

  renderPagination() {
    const pagination =
      this.state.activeTab === SUMMARY_TAB
        ? this.props?.pritateState?.input?.pagination
        : this.props?.transportationPlan?.pagination;
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className="header-table-actions-and-paging">
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.onChangePage(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.onChangePage(page, pageSize)}
              {...pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  renderStatus(item) {
    if (item.ConsignmentStatus === undefined || item.ConsignmentStatus === null)
      return null;
    const statusLabel = item.ConsignmentStatus.StatusName;
    return <WarningBadge label={statusLabel} />;
  }
  //TODO: add canh bao qua han cho lo hang
  renderNotifications(item) {
    if (isNull(item.UpdateBillNoStatus)) return "";
    const mess = isTrue(item.UpdateBillNoStatus) ? "Đúng hạn" : "Quá hạn";
    const color = isTrue(item.UpdateBillNoStatus) ? "success" : "danger";
    return <WarningBadge label={mess} color={color} />;
  }

  handleOnChangePageSize = (pageSize) => {
    if (this.props.searchUrl) {
      let searchParams = {};
      if (this.props.customSearch && this.props.customSearch.render) {
        searchParams = this.props.customSearch.extractSearchParams(
          this.props.search,
        );
      } else {
        searchParams = {
          value: this.props.search.textSearch,
          fromdate: this.props.search.startDate.format("YYYY-MM-DD"),
          todate: this.props.search.endDate.format("YYYY-MM-DD"),
        };
      }
      this.fetchReports(
        this.props.searchUrl,
        this.props.pagination.page,
        pageSize,
        searchParams,
      );
    }
  };

  setValueSearchAndSearchSummaryTab = (data) => {
    this.setState(
      {
        searchValue: {
          ...this.state.searchValue,
          summaryTab: {
            CustomerName: data.customerTxt || null,
            ConsignmentCode: data.ConsignmentCode || null,
          },
        },
      },
      () => {
        this.onSearch(1);
      },
    );
  };

  setValueSearchAndSearchDetailTab = (data) => {
    this.setState(
      {
        searchValue: {
          ...this.state.searchValue,
          detailTabs: {
            customerName: data.Customer || null,
            status: getValue(data.Status) || null,
            consignmentCode: data.ConsignmentCode || null,
            contNumber: data.ContSerial || null,
            note: data.Note || "",
          },
        },
      },
      () => {
        this.onSearch(1);
      },
    );
  };

  renderFilter() {
    const { activeTab } = this.state;
    const filterTabs = [
      {
        ConsignmentCode: "input",
        customerTxt: "input",
        onSearch: this.setValueSearchAndSearchSummaryTab,
      },
      {
        ConsignmentCode: "input",
        ContSerial: "input",
        Customer: "input",
        Status: { options: this.state.listStatuses, isNotMulti: true },
        Note: "input",
        onSearch: this.setValueSearchAndSearchDetailTab,
      },
    ];
    return filterTabs[activeTab];
  }

  renderTableContent() {
    const paginationSummaryTab =
      this?.props?.pritateState?.input?.pagination ?? null;
    const paginationDetailTab =
      this?.props?.transportationPlan?.pagination ?? null;
    const pagination =
      this.state.activeTab === 0 ? paginationSummaryTab : paginationDetailTab;
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.TRANSPORT_PLAN.key}TableData`}
          hover
          bordered
          striped
          responsive
          keepPositionWhenChangeData
          loading={this.state.isLoading}
          ref={this.table}
          dataSource={this.state.dataSources}
          pageSize={PAGE_SIZE}
          column={this.props.displayColumns}
          className={styleWithScrollTableV2("max-content-carmanage")}
          pagination={{
            // customizable: this.state.isLoading,
            customizable: true,
            total:
              pagination && pagination.totalRecord ? pagination.totalRecord : 0,
            current: pagination && pagination.pageNo ? pagination.pageNo : 1,
            onChange: (e) => this.onChangePage(e),
            onChangePageSize: this.props.allowChangePageSize
              ? this.handleOnChangePageSize
              : null,
          }}
          formatRow={[
            {
              condition: (item) =>
                item.ContStatusId === CONT_STATUS_SOLD ||
                item.ConsignmentStatusId === CONSIGNMENT_STATUS_SOLD,
              style: {
                backgroundColor:
                  DRIVER_PLAN_HIGHLIGHT_COLORS.JOINING_DRIVER_PLAN,
                fontWeight: 500,
              },
            },
          ]}
          allowSelection
          filterBy={this.renderFilter()}
          summaryBy={{
            label: "Tổng",
            aggregations: this.aggregations.map((field) => ({
              index: field,
              func: "sum",
            })),
          }}
          columnsFixed={this.state.activeTab === DETAIL_TAB ? 2 : 3}
        />
      </React.Fragment>
    );
  }

  renderCarHeader() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HearderCardTitleAndZoom title="Danh sách lô hàng" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <CustomBtn
                icon={"fa fa-file-excel"}
                name={"Excel"}
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExel();
                }}
              />

              <Button
                color="secondary"
                className="btn"
                onClick={this.onClickSetup}
              >
                <i className="fa fa-cog" aria-hidden="true"></i> Cài đặt
              </Button>
            </div>
          </Col>
        </Row>
      </div>
    );
  }
  closeBox = () => {
    this.setState({
      isOpenModalImage: false,
      consignmentId: null,
    });
  };
  renderImages() {
    const { dataImagesGallery } = this.state;
    const isEmpty = !dataImagesGallery.length;
    return (
      <>
        <Row className="align-items-center">
          <Col sm={12}>
            <Row className="mt-1">
              <Col sm={12} md={12} lg={12} xl={4}>
                <Modal
                  isOpen={this.state.isOpenModalImage}
                  toggle={() => this.closeBox()}
                  className={"modal-primary modal-lg " + this.props.className}
                  style={{ minWidth: "797px" }}
                >
                  <ModalBody id="modalBody">
                    {/* {isEmpty ? (
                      <div className = 'gallery-empty-wrapped'>
                        <span className="gallery-empty">Không có hình ảnh nào</span>{' '}
                      </div>
                    ) : ( */}
                    {/* <ImageGallery
                        items={dataImagesGallery}
                        showPlayButton={false}
                        showFullscreenButton={false}
                        showBullets={true}
                        showIndex={true}
                      /> */}
                    <GalleryImage
                      onClose={this.closeBox}
                      images={dataImagesGallery}
                    />
                    {/* )} */}
                  </ModalBody>
                </Modal>
              </Col>
            </Row>
          </Col>
        </Row>
      </>
    );
  }

  onClickRaiseButton = () => {
    this.uploadFile.click();
  };

  onChangeUpload = (e) => {
    this.setState({
      files: [...this.state.files].concat(Object.values(e.target.files)),
    });
  };

  removeFiles = (name) => {
    const newFiles = [...this.state.files].filter((file) => file.name !== name);
    this.setState({ files: newFiles });
  };

  onUpload = () => {
    if (this.state.files.length) {
      const data = new FormData();
      this.state.files.forEach((file) => {
        const filename = Date.now() + file.name;
        data.append("files", file);
        data.append("name", filename);
      });
      this.props
        .actionUploadImgALl(this.state.currentItem.Id, data)
        .then(() => {
          this.toastSuccess("Upload ảnh thành công!");
          this.setState({ files: [], modalVisible: false });
          this.onSearch(1);
        });
    } else {
      this.toastSuccess("Vui lòng chọn một hoặc nhiều ảnh!");
    }
  };

  uploadForm = () => {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                isOpen={this.state.modalVisible}
                toggle={() =>
                  this.setState({
                    modalVisible: !this.state.modalVisible,
                    files: [],
                  })
                }
                className={"modal-primary modal-lg"}
              >
                <ModalHeader
                  toggle={() =>
                    this.setState({
                      modalVisible: !this.state.modalVisible,
                      files: [],
                    })
                  }
                >
                  Upload ảnh
                </ModalHeader>
                <ModalBody>
                  <div className="clearfix">
                    <Button
                      onClick={this.onClickRaiseButton}
                      className="btn btn-info"
                    >
                      <input
                        accept="image/*"
                        hidden
                        type="file"
                        ref={(ref) => (this.uploadFile = ref)}
                        onChange={this.onChangeUpload}
                        multiple
                      />
                      <i className="fas fa-images"></i>&nbsp; Chọn ảnh
                    </Button>
                  </div>
                  <div>
                    {this.state.files && (
                      <div className="d-flex flex-wrap">
                        {this.state.files.map((file, index) => (
                          <div
                            className="d-flex justify-content-center img-box"
                            //style={{ width: '240px', padding: '10px', border: '1px solid gray', margin: '5px' }}
                            key={index}
                          >
                            <img
                              style={{ width: "190px" }}
                              className="img-item"
                              src={URL.createObjectURL(file)}
                              alt="feed"
                            />
                            <button
                              className="btn-trash"
                              style={{ border: "none" }}
                              onClick={() => this.removeFiles(file.name)}
                            >
                              <i className="fas fa-trash icon-trash"></i>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </ModalBody>
                <ModalFooter>
                  <FormGroup className="submitSection">
                    <Button
                      className="submitBtn float-right"
                      type="submit"
                      //disabled={submitting || pristine || invalid}
                      color="success"
                      onClick={this.onUpload}
                    >
                      <i className="fa fa-save"></i>&nbsp; Lưu
                    </Button>
                  </FormGroup>
                </ModalFooter>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  };

  render() {
    return (
      <div>
        {this.renderAlert()}
        {this.uploadForm()}
        <Row>
          <Col>
            <Card className={styleWithCard()}>
              {/* <ConditionalWrapper
                condition={this.state.activeTab === DETAIL_TAB}
                wrapper={(children) => <>{children}</>}
              > */}
              <CardHeader>{this.renderCarHeader()}</CardHeader>
              {/* </ConditionalWrapper> */}

              <CardBody>
                {/* setup */}
                {this.renderSetupDialog()}
                {/* <ConditionalWrapper
                  condition={this.state.activeTab === DETAIL_TAB}
                  wrapper={(children) => <>{children}</>}
                > */}
                {/* header table */}
                {this.renderHeaderTable()}
                {/* </ConditionalWrapper> */}
                {/* <Search onSearch={this.onSearch} IsAdd={false} placeholder="Nhập mã lô hoặc tên khách hàng" /> */}
                {this.renderNav()}
                {/* content table */}
                {this.renderTableContent()}
                {this.renderPagination()}
              </CardBody>
            </Card>
          </Col>
        </Row>
        {this.onClickEditContDetail()}
        {this.renderImages()}
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  const searchFormData = retrieveFormValues(state, "SearchOderManagement");
  return {
    ...state,
    pritateState: state.orderManagementStore,

    displayColumns: state.setupDialogStore.displayColumns.map((column) => {
      const styledColumn = column;
      if (
        column.index === "consignmentStatusTxt" ||
        column.index === "notification"
      ) {
        styledColumn.bodyClassName = "text-center";
      }
      return styledColumn;
    }),
    dataItems: state.settingInfoStore.dataItems,
    searchFormData,
    transportationPlan: state.transportationPlanStore.transportationPlan,
    statusInfoState: state.statusInfoStore.statusInfoCont.data,
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    exportExcel: (data) => dispatch(exportExcel(data)),
    getOrderManagementInputPerPage: (...params) =>
      dispatch(actionGetOrderManagementInputPerPage(...params)),
    searchOrderManagementInputPerPage: (...params) =>
      dispatch(actionSearchOrderManagementInputPerPage(...params)),
    searchOrderManagementInputPerPageAll: (...params) =>
      dispatch(actionSearchOrderManagementInputPerPageAll(...params)),
    getSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    actionSearchTranportationPlan: (payload) =>
      dispatch(actionSearchTranportationPlan(payload)),
    actionSearchTranportationPlanAll: (payload) =>
      dispatch(actionSearchTranportationPlanAll(payload)),
    actionUpdateContDetail: (payload, searchPayload) =>
      dispatch(actionUpdateContDetail(payload, searchPayload)),
    getStatusInfoOfCont: () => dispatch(actionGetStatusInfoOfCont()),
    actionGetImageConsignment: (id) => dispatch(actionGetImageConsignment(id)),
    actionUploadImgALl: (id, formData) =>
      dispatch(actionUploadImgALl(id, formData)),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(TransportationPlan);
