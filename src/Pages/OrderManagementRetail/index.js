import React, { Fragment } from "react";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import ReactTooltip from "react-tooltip";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  InputGroup,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
} from "reactstrap";
import { CBadge } from "@coreui/react";
import {
  actionGetAllContainers,
  actionGetAllCustomBranch,
  actionGetAllPortCategory,
  actionGetAllProductCategory,
  actionGetAllRouters,
  actionGetAllTruckType,
  actionGetConsignmentGoodsTypeById,
  actionGetStatusInfoOfContNo,
  exportExcel,
  getAllSettingInfo,
  setOpenDailyTransportPlanModal,
} from "actions";
import { getDeclarationFlow } from "actions/CustomerServiceAction";
import { actionGetGoodCategory } from "actions";
import { getDataNormSetting } from "actions/norm/NormSetting";
import {
  actionCreateOrderManagement,
  actionDeleteOrderExportManagementByID,
  actionGetOrderManagementInputPerPage,
  actionSearchOrderManagementInputPerPage,
  actionSearchOrderManagementInputPerPageAll,
  actionUpdateOrderManagement,
  getAreas,
  resetData,
} from "actions/ordermanagement";
import { actionGetPortDepotsByCustomBranch } from "actions/portdepot";
import { getRouteAddessByPortCategory } from "actions/RouteAddressAction";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { getAll } from "actions/shippingLine";
import { Tooltip } from "antd";
import { convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { numberOf } from "commons/MathUtils";
import { makeReselectState } from "commons/selectorUtils";
import { getValue } from "commons/SelectUtils";
import { TriangleBadges } from "commons/triangleBadges";
import {
  checkRedirectDownpaymentTheFirst,
  detectPointsOnRoutes,
  formatConsignmentCode,
  formatDateToDDMMYYHHmm,
  formmatDateToDDMMYYYYY,
  getCustomerAndAbbrName,
  isNull,
  isNullOrEmpty,
  mapAddressNameWithPointType,
  removeSpecialCharacterUrl,
  retrieveFormValues,
} from "commons/utils";
import { fommatCurrency } from "commons/ValidateEditable";
import {
  BTN_SAVE_AND_CONTINUE,
  CONSIGNMENT_GOOD_TYPE,
  CONSIGNMENT_STATUS,
  IS_DELIVERY_POINT,
  IS_PACKING_POINT,
  IS_PICK_CONTAINER_POINT,
  LOCAL_STORAGE_ITEM_TITLE,
  ORDER_MANAGEMENT_RETAIL,
  ORDER_MNG_CONTEXT_MENU,
  ORDER_MNG_IN_COMMON_OTHER_ADDRESSES,
  PAGE_SIZE,
  SCREEN_NAME,
  SHOW_ALERT,
  TRUCKING_TYPE,
} from "const/common";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant.js";
import moment from "moment";
import { HISTORY_TYPE } from "Pages/History/const";
import { DETAIL_CLICK } from "Pages/OrderManagementInput/const";
import SearchOderManagementRetail from "Pages/OrderManagementInput/form/search";
import { QUOTATION_LIST_NOTIFICATION_TOAST } from "Pages/Repair/PurchasingAndQuotation/components";
import { change, reset } from "redux-form";
import Emitter from "services/emitter";
import CommonsInfoModal from "views/CommonsInfoModal";
import ContCategories from "views/CommonsInfoModal/ContCategories";
import { ConditionalWrapper } from "views/ConditionalWrapper";
import CopyableLabel from "views/CopyableLabel";
import CustomizeTable from "views/CustomizeTable/CustomizeTable";
import { toastError } from "views/renderToast";
import { CustomBtn } from "views/UtitButton/CustomBtn";
import {
  CopyOutlined,
  EditOutlined,
  HistoryOutlined,
  InfoCircleOutlined,
  LinkOutlined,
  PlusOutlined,
  ProductOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import BaseInfoModalBtn from "containers/BaseInfoModalBtn";
import { headerPaging } from "const/styleConstant";

import EditOrderManagementInput from "./form/edit";

import "./style.css";
const DeletePopConfirm = React.lazy(
  () => import("views/DeletePopConfirm/DeletePopConfirm"),
);
const SetupDialog = React.lazy(() => import("views/SetupDialog"));
const ScriptTool = React.lazy(() => import("Pages/ScriptTool.js"));
const HeaderCardTitleAndZoom = React.lazy(
  () => import("containers/HeaderCardTitleAndZoom"),
);
const CustomAlert = React.lazy(() => import("views/CustomAlert"));

const TITLE_EDIT_FORM = "Sửa thông tin quản lý lô hàng";
const TITLE_CREATE_FORM = "Thêm mới lô hàng";
const TITLE_SCRIPTTOOL_FORM = "Tiện ích bổ sung";

const DEFAULT_SEARCH = {
  status: [
    { value: 4, label: "Đang nhập dữ liệu" },
    { value: 6, label: "Có thể vận chuyển" },
  ],
};

class OrderManagementInput extends React.Component {
  constructor(props) {
    super(props);
    const payloadSearchOrderInput = localStorage.getItem(
      LOCAL_STORAGE_ITEM_TITLE.OrderRetail,
    );
    const payloadSaved = JSON.parse(payloadSearchOrderInput);
    this.state = {
      isLoading: false,
      dataSources: [],
      currentPage: payloadSaved?.currentPage ?? 1,
      totalRecord: 1,
      pagination: {
        customizable: true,
      },
      searchPayload: {
        value: "",
      },
      editTitle: "",
      isEdit: false,
      openScripTool: false,
      editType: "create",
      isShowSetupModal: false,
      searchParams: DEFAULT_SEARCH,
      disableExcel: false,
    };

    this.table = React.createRef();
  }

  onRowDoubleClick = (item) => {
    const rawItem =
      this.state.dataSources.find((row) => row.Id === item.Id) ?? item;
    const consignmentCode =
      item.ConsignmentCode_raw ??
      (typeof rawItem.ConsignmentCode === "string"
        ? rawItem.ConsignmentCode
        : "");
    if (!item.Id || !consignmentCode) return;
    const url = `/management/order-management-retail/detail/${item.Id}/${removeSpecialCharacterUrl(consignmentCode)}`;
    this.props.history.push(url);
  };

  // Ngăn Link điều hướng khi double-click — để ô <td> xử lý mở chi tiết theo dòng
  onLinkDoubleClick = (e) => {
    e.preventDefault();
  };

  aggregations = [
    "PaymentOnBehalfAmount",
    "InternalSettlementAmount",
    "SettlementAmount",
    "Weight",
    "PackageQuantity",
    "CarNumberByPackage",
    "ContQuantity",
  ];

  exportExel = async () => {
    try {
      this.setState({ disableExcel: true });
      const searchPayload = this.getSearchPayLoad();
      const params = {
        ...searchPayload,
        Page: 1,
        PageSize: 100,
        type: ORDER_MANAGEMENT_RETAIL,
      };

      const resultAll = await GetAllDataDowload(
        params,
        this.props?.searchOrderManagementInputPerPageAll,
      );
      const aggregations = {};
      this.aggregations.forEach((i) => {
        aggregations[i] = "sum";
      });

      this.props.exportExcel({
        data: this.mapData(resultAll),
        displayColumnInfos: this.props.displayColumns,
        sheetName: `${SCREEN_NAME.ORDER_MANAGEMENT_RETAIL.value}`,
        seachTime: {
          fromDate: moment(searchPayload.fromDate).format("l"),
          toDate: moment(searchPayload.toDate).format("l"),
        },
        title: "Quản lý lô hàng",
        companyInfo: this.props.dataItems,
        formulas: aggregations,
      });

      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      this.toastError("Tạo file thất bại");
    }
  };

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, QUOTATION_LIST_NOTIFICATION_TOAST);
  };

  saveDataSearch(data) {
    localStorage.setItem(
      LOCAL_STORAGE_ITEM_TITLE.OrderRetail,
      JSON.stringify(data),
    );
  }

  getSearchPayLoad = (
    searchParams = this.state.searchParams,
    searchFormData = this.props.searchFormData,
  ) => {
    const { startDate, endDate } = searchFormData.DateRange;
    const searchPayload = {
      ImportBill: searchParams?.ImportBill ?? null,
      fromDate: startDate ? startDate.format("YYYY-MM-DD") : null,
      toDate: endDate ? endDate.format("YYYY-MM-DD") : null,
      ConsignmentCode: searchParams.ConsignmentCode,
      CustomerName: searchParams.customerTxt,
      BillBookingNo: searchParams.BillBookingNo,
      ConsignmentGoodsType: searchParams.ConsignmentGoodsType,
      ConsignmentGoodsName: searchParams.goodsName,
      CreatedBy: searchParams.CreatedBy,
      CustomsDeclarationNo: searchParams.CustomsDeclarationNo,
      StartingPoint: searchParams.takeDepositeOrGood,
      Destination: searchParams.destinationTxt,
      containerReturnYard: searchParams.containerYardOrGoodTxt,
      Note: searchParams.Note,
      Abbr: searchParams.ContType,
      ShippingLine: searchParams.shippingLineTxt,
      StatusIds: (searchParams.status ?? [])
        .map((item) => getValue(item))
        .join(","),
    };
    return searchPayload;
  };

  onSearch = (
    page = 1,
    searchParams = this.state.searchParams,
    searchFormData = this.props.searchFormData,
    pageSize = PAGE_SIZE,
  ) => {
    let currentPage = page ?? this.state.currentPage;
    const searchPayload = this.getSearchPayLoad(searchParams, searchFormData);
    this.saveDataSearch({ currentPage, ...searchPayload });
    if (!searchPayload) {
      this.props.getOrderManagementInputPerPage(
        currentPage,
        pageSize,
        ORDER_MANAGEMENT_RETAIL,
      );
      return;
    }
    this.props.searchOrderManagementInputPerPage(
      searchPayload,
      currentPage,
      pageSize,
      ORDER_MANAGEMENT_RETAIL,
    );
  };

  onChangePage(e, size) {
    this.setState({ currentPage: e });
    this.onSearch(e, this.state.searchParams, this.props.searchFormData, size);
  }

  isObject(val) {
    if (val === null || val === undefined) return false;
    return typeof val === "object";
  }

  isNull(val) {
    if (val === null || val === undefined) return true;
    return false;
  }

  getValue(DestinationId) {
    if (!DestinationId) return null;
    if (this.isObject(DestinationId)) return DestinationId.value;
    return DestinationId;
  }

  onSubmitEdit(payload, submitType) {
    const result = { ...payload };
    result.CustomerId = this.isObject(result.CustomerId)
      ? result.CustomerId.Id
      : this.isNull(result.Customer)
        ? result.CustomerId
        : result.Customer.Id;

    result.GoodTypeId = 2;
    result.ContQuantity =
      result?.ConsignmentContainer?.reduce((prev, next) => {
        return (prev += Number(next.ContQuantity));
      }, 0) ?? null;

    result.TruckingTypeId = this.isNull(result.TruckingTypeId)
      ? null
      : parseInt(result.TruckingTypeId);
    result.IsContBulk = !!result.IsContBulk;

    result.TotalWeight = numberOf(result.TotalWeight);
    result.VehicleQuantity = numberOf(result.VehicleQuantity);
    result.PackageQuantity = numberOf(result.PackageQuantity);
    result.VehicleWeight = numberOf(result.VehicleWeight);
    result.Length = numberOf(result.Length);
    result.Width = numberOf(result.Width);
    result.Height = numberOf(result.Height);
    result.PortExportId = getValue(result.PortExportId);

    result.PortId = this.isObject(result.PortId)
      ? (result.PortId.value ?? null)
      : this.isNull(result.PortId)
        ? null
        : result.PortId;

    result.ShippingLineId = this.isObject(result.ShippingLineId)
      ? result.ShippingLineId.Id
      : this.isNull(result.ShippingLine)
        ? result.ShippingLineId
        : result.ShippingLine.Id;

    result.GoodId = getValue(result.GoodId);
    result.DispatchPersonnelId = getValue(result.DispatchPersonnelId);
    result.ExecutionCustomBranchId = this.isObject(
      result.ExecutionCustomBranchId,
    )
      ? result.ExecutionCustomBranchId.Id
      : this.isNull(result.ExecutionCustomBranch)
        ? result.ExecutionCustomBranchId
        : result.ExecutionCustomBranch.Id;

    result.SupervisionCustomBranchId = this.isObject(
      result.SupervisionCustomBranchId,
    )
      ? result.SupervisionCustomBranchId.Id
      : this.isNull(result.DestinationId?.CustomsBranch)
        ? result.SupervisionCustomBranchId
        : result.DestinationId.CustomsBranch.Id;

    result.UnitId = this.isObject(result.UnitId)
      ? result.UnitId.Id
      : this.isNull(result.Unit)
        ? result.UnitId
        : result.Unit.Id;

    result.AreaId = this.isObject(result.AreaId)
      ? this.isNull(result.AreaId.value)
        ? null
        : result.AreaId.value
      : this.isNull(result.AreaId)
        ? null
        : result.AreaId;

    result.SeaRouteId = getValue(result.SeaRoute);
    result.DeclarationFlow = getValue(result.DeclarationFlow);

    const isCreate = this.isNull(result.Id);
    if (isCreate) {
      result.ConsignmentStatusId = CONSIGNMENT_STATUS.TRANSPORTABLE;
    } else if (result.ConsignmentStatusId) {
      result.ConsignmentStatusId = parseInt(result.ConsignmentStatusId);
    }

    const ConsignmentContainer = result.ConsignmentContainer.map((group) => {
      const contCategoryId = this.isObject(group.ContCategoryId)
        ? group.ContCategoryId.Id
        : group.ContCategoryId;
      const contQuantity = !isNaN(group.ContQuantity)
        ? parseInt(group.ContQuantity)
        : 0;
      const Abbr = this.isObject(group.ContCategoryId)
        ? group.ContCategoryId.Abbr
        : group.Abbr;
      return { ContCategoryId: contCategoryId, ContQuantity: contQuantity, Abbr };
    });
    result.ConsignmentContainer = ConsignmentContainer;

    result.DestinationId = this.getValue(result.DestinationId);
    result.ContainerYard = this.getValue(result.ContainerYard);
    result.ContainerReturnYard = this.getValue(result.ContainerReturnYard);
    result.CustomsDeclarationNo = !isNullOrEmpty(result.CustomsDeclarationNo)
      ? result.CustomsDeclarationNo.join(",")
      : null;
    result.Vat = result.Vat ? convertToNumber(result.Vat) : null;

    result.currentPage = this.state.currentPage;
    result.ConsignmentGoodsTypeId = this.getValue(result.ConsignmentGoodsType);
    result.TruckingTypeId =
      result.ConsignmentGoodsTypeId === CONSIGNMENT_GOOD_TYPE.RETAIL
        ? TRUCKING_TYPE.BULK
        : result.TruckingTypeId;
    result.GoodsCategoryId = this.getValue(result.GoodsCategoryId);
    result.WastageRate = this.isNull(result.WastageRate)
      ? null
      : Number(result.WastageRate);
    result.CompensationPrice = this.isNull(result.CompensationPrice)
      ? null
      : numberOf(result.CompensationPrice);
    result.AcceptableWastageWeight = this.isNull(result.AcceptableWastageWeight)
      ? null
      : numberOf(result.AcceptableWastageWeight);

    result.CustomsDeclarationDate =
      result.CustomsDeclarationDate === "" ? null : result.CustomsDeclarationDate;
    result.DepartureArivalDate =
      result.DepartureArivalDate === "" ? null : result.DepartureArivalDate;
    result.ContainerReturnDeadline =
      result.ContainerReturnDeadline === "" ? null : result.ContainerReturnDeadline;
    result.CutOffDate = result.CutOffDate === "" ? null : result.CutOffDate;
    result.IsDeliveryWeightCalculating = getValue(result.IsDeliveryWeightCalculating);
    result.DemurrageDeadline =
      result.DemurrageDeadline === "" ? null : result.DemurrageDeadline;
    result.StorageDeadline =
      result.StorageDeadline === "" ? null : result.StorageDeadline;

    const redundantFields = [
      "Destination", "ContYard", "ExecutionCustomBranch",
      "SupervisionCustomBranch", "Customer", "GoodType", "PortDeport",
      "ContCategory", "ConsignmentStatus", "TruckingType", "ContYardCategory",
      "SysConsignmentGoodsType", "yardCategory", "destinationCategoryId",
    ];
    redundantFields.forEach((field) => delete result[field]);

    let actionPromise = null;
    if (this.state.editType === "create") {
      actionPromise = this.props.createOrderManagement(result, ORDER_MANAGEMENT_RETAIL);
    } else {
      actionPromise = this.props.updateOrderManagement(result, ORDER_MANAGEMENT_RETAIL);
    }
    actionPromise.then((res) => {
      this.onSearch();
      if (submitType !== BTN_SAVE_AND_CONTINUE) {
        this.setState({ isEdit: false });
      } else {
        this.props.reset("EditOrderManagementRetail");
      }
      if (submitType === DETAIL_CLICK) {
        const consignment = res.action.payload.data.data;
        this.props.history.push(
          `/management/order-management-retail/detail/${consignment.Id}/${consignment.ConsignmentCode}`,
        );
      }
    });
  }

  componentDidMount = () => {
    const payloadSearchOrderInput = localStorage.getItem(
      LOCAL_STORAGE_ITEM_TITLE.OrderRetail,
    );
    const payloadSaved = JSON.parse(payloadSearchOrderInput);
    if (payloadSaved && payloadSaved.fromDate && payloadSaved.toDate) {
      this.props.change("SearchOderManagement", "DateRange", {
        startDate: moment(payloadSaved.fromDate),
        endDate: moment(payloadSaved.toDate),
      });
      this.props.change("SearchOderManagement", "value", payloadSaved?.value ?? "");
    }
    this.props.getDataNormSetting();
    this.props
      .getSetupDialogColumns(SCREEN_NAME.ORDER_MANAGEMENT_RETAIL.key)
      .then((res) => {
        this.onSearch(1);
        this.props.getPortDepotsByCustomBranch(5, ORDER_MNG_IN_COMMON_OTHER_ADDRESSES);
        this.props.getRouteAddessByPortCategory("");
        this.props.getStatusInfoOfContNo();
        this.props.getDeclarationFlow();
        this.props.actionGetAllRouters();
      });

    Emitter.on(SHOW_ALERT, (payload) => {
      this.setState({ ...payload });
    });

    this.props.getAllGoodCategories();
    this.props.actionGetAllTruckType();
    this.props.getAllCustomBranch();
    this.props.getAllShippingLine();
    this.props.getRouteAddessByPortCategory("");
    this.props.getAllSettingInfo();
    this.props.getAllPortCategory();
    this.props.getAllContainers();
    this.props.getConsignmentGoodsTypeById(2);
    this.props.getAreas();
  };

  componentDidUpdate(prevProps, prevState) {
    ReactTooltip.rebuild();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isInputEmpty =
      nextProps.pritateState.input !== undefined ? false : true;
    let newIsLoading =
      nextProps.pritateState !== undefined
        ? nextProps.pritateState.isLoadingGetList
        : false;
    let dataSources = isInputEmpty ? [] : nextProps.pritateState.input.data;
    let totalRecord = isInputEmpty
      ? 0
      : this.isNull(nextProps.pritateState.input.pagination)
        ? 0
        : nextProps.pritateState.input.pagination === undefined
          ? 0
          : nextProps.pritateState.input.pagination.totalRecord || 0;
    let currentPage = isInputEmpty
      ? 0
      : nextProps.pritateState.input.pagination === undefined
        ? 0
        : nextProps.pritateState.input.pagination.pageNo || 0;
    let pagination = { customizable: true };

    if (totalRecord > PAGE_SIZE) {
      pagination = {
        total: totalRecord,
        current: currentPage,
      };
    }

    this.setState({
      isLoading: newIsLoading,
      dataSources: dataSources,
      isAlert: dataSources.length > 0 ? false : true,
      currentPage: currentPage,
      totalRecord: totalRecord,
      pagination: pagination,
    });
  }

  componentWillUnmount() {
    this.props.resetData();
  }

  onClickLinkRedirect = (name, value) => {
    localStorage.setItem(name, value);
  };

  onClickDelete = (item) => {
    let msg = null;
    switch (item.ConsignmentStatusId) {
      case 7: msg = "Không xóa được lô hàng đã vận chuyển"; break;
      case 8: msg = "Không xóa được lô hàng đã quyết toán"; break;
      default: break;
    }
    switch (item.PaymentOnBehalfStatusId) {
      case 3: msg = "Không xóa được lô hàng đã tạm ứng"; break;
      default: break;
    }
    if (msg !== null) {
      this.setState({ isAlert: true, message: msg, typeMessage: "error" });
      setTimeout(() => this.setState({ isAlert: false }), 2000);
      return;
    }
    let id = item.Id;
    let currentPage =
      this.state.dataSources.length > 1
        ? this.state.currentPage
        : this.state.currentPage === 1
          ? this.state.currentPage
          : this.state.currentPage - 1;
    let pagination = { ...this.state.pagination };
    pagination.current = currentPage;
    this.setState({ pagination, currentPage });
    this.props.deleteOrderManagement(id, currentPage).then(() => {
      this.onSearch();
    });
  };

  onClickEdit = (item) => {
    if (item.ConsignmentStatusId === 8) {
      this.setState({
        isAlert: true,
        message: "Không cập nhật được lô hàng đã quyết toán",
        typeMessage: "error",
      });
      setTimeout(() => this.setState({ isAlert: false }), 2000);
      return;
    }
    const itemWithConsignmentContainerInfo = item;
    if (item.ConsignmentContainer.length === 0) {
      itemWithConsignmentContainerInfo.ConsignmentContainer.push({});
    }
    this.setState({
      editTitle: TITLE_EDIT_FORM,
      isEdit: true,
      editType: "update",
      modalUD: itemWithConsignmentContainerInfo,
    });
  };

  onClickAdd = () => {
    this.setState({
      editTitle: TITLE_CREATE_FORM,
      isEdit: true,
      editType: "create",
      modalUD: {},
    });
  };

  onEditModalOpened = () => {
    this.resetModalPosition();
  };

  onClickCloseEditModal = () => {
    this.setState({ isEdit: false });
    this.resetModalPosition();
  };

  resetModalPosition = () => {
    const modalEl = document.querySelector(
      ".order-retail-edit-modal .modal-dialog",
    );
    if (modalEl) {
      modalEl.style.position = "";
      modalEl.style.margin = "";
      modalEl.style.left = "";
      modalEl.style.top = "";
      modalEl.style.transform = "";
    }
  };

  onModalHeaderMouseDown = (e) => {
    if (e.target.closest("button")) return;
    const modal = e.currentTarget.closest(".modal-dialog");
    if (!modal) return;
    e.preventDefault();
    const rect = modal.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const offsetY = e.clientY - rect.top;
    modal.style.position = "fixed";
    modal.style.margin = "0";
    modal.style.transform = "none";
    modal.style.left = `${rect.left}px`;
    modal.style.top = `${rect.top}px`;

    const onMouseMove = (moveEvent) => {
      const modalW = modal.offsetWidth;
      const modalH = modal.offsetHeight;
      const maxX = window.innerWidth - modalW;
      const maxY = window.innerHeight - modalH;
      const nextX = Math.max(0, Math.min(moveEvent.clientX - offsetX, maxX));
      const nextY = Math.max(0, Math.min(moveEvent.clientY - offsetY, maxY));
      modal.style.left = `${nextX}px`;
      modal.style.top = `${nextY}px`;
    };

    const onMouseUp = () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };

  onClickDetail = (item) => {
    let urlLink = `/management/order-management-retail/detail/${item.Id}/${item.ConsignmentCode}`;
    this.props.history.push(urlLink);
  };

  onClickCopy = (item) => {
    let customersCode = item?.Customer?.PreConsignmentCode ?? null;
    const companyName = localStorage.getItem("abbrCompanyName") === "NTC";
    if (companyName) {
      customersCode = this.selectConsignmentCode(
        item?.Customer?.PreConsignmentCode ?? null,
        item?.SysConsignmentGoodsType?.Abbr ?? null,
      );
    }
    const data = {
      ...item,
      ConsignmentCode: formatConsignmentCode(
        customersCode,
        item?.SysConsignmentGoodsType?.Abbr ?? null,
      ),
    };
    delete data.Id;
    this.setState({ editTitle: TITLE_CREATE_FORM, isEdit: true, editType: "create", modalUD: data });
  };

  selectConsignmentCode(customerAbbr, consignmentGoodsTypeAbbr) {
    if (isNull(customerAbbr) || this.isNull(consignmentGoodsTypeAbbr)) return null;
    if (consignmentGoodsTypeAbbr === "LGE") return customerAbbr + "E";
    else if (consignmentGoodsTypeAbbr === "KCNN") return customerAbbr + "N";
    else if (consignmentGoodsTypeAbbr === "CBU") return "CBU";
    else return customerAbbr;
  }

  linkToDailyTransportPlan(item) {
    window.open("/management/daily-transport-plan-management");
    const LinkConsignment = { ...item, ConsignmentContainerCategory: item.ConsignmentContainer };
    localStorage.setItem("LinkConsignment", JSON.stringify(LinkConsignment));
  }

  openTabHistory(item) {
    const ConsignmentCode = item?.ConsignmentCode.replaceAll("/", "|");
    window.open(`/history/${HISTORY_TYPE.ORDER_MANAGEMENT}/${item?.Id}/${ConsignmentCode}`);
  }

  renderActions = (item) => {
    let url = `/management/order-management-retail/detail/${item.Id}/${removeSpecialCharacterUrl(item.ConsignmentCode)}`;
    return (
      <Fragment>
        <div className="action-btn">
          <Tooltip title="Chi tiết">
            <Link to={url}>
              <Button className="button-action" onClick={() => this.onClickDetail(item)}>
                <InfoCircleOutlined />
              </Button>
            </Link>
          </Tooltip>
          <Tooltip title="Chỉnh sửa">
            <Button
              className="button-action"
              onClick={() => this.onClickEdit(item)}
              disabled={item.ConsignmentStatusId >= 8}
            >
              <EditOutlined />
            </Button>
          </Tooltip>
          <Tooltip title="Tạo KHVC">
            <Button onClick={() => this.linkToDailyTransportPlan(item)} className="button-action">
              <LinkOutlined />
            </Button>
          </Tooltip>
          <Tooltip title="Xem lịch sử chỉnh sửa">
            <Button onClick={() => this.openTabHistory(item)} className="button-action">
              <HistoryOutlined />
            </Button>
          </Tooltip>
          <Tooltip title="Nhân bản">
            <Button className="button-action" onClick={() => this.onClickCopy(item)}>
              <CopyOutlined />
            </Button>
          </Tooltip>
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
      </Fragment>
    );
  };

  renderAlert() {
    return (
      <Fragment>
        {this.state.isAlert ? (
          <CustomAlert type={this.state.typeMessage} message={this.state.message} />
        ) : null}
      </Fragment>
    );
  }

  renderProgress(item) {
    const { TruckingCount, ContQuantity, VehicleQuantity, ContSolds } = item;
    const progress =
      (ContSolds || 0) + "/" + (TruckingCount || 0) + "/" + (ContQuantity || VehicleQuantity || 0);
    return progress;
  }

  getOtherAddress(item, attribute) {
    const allAddresses = this.props.allAddresses;
    const address = allAddresses?.find?.((e) => e.Id === item[attribute]);
    return address?.PortDepotName;
  }

  getContType = (conts) => {
    if (!conts || conts.length === 0) return "";
    return conts.map((item) => item.Abbr).join(",");
  };

  handleClickContextMenu = (event, action) => {
    const { type, payload: { recordId } } = action;
    const record = this.state.dataSources.find((item) => item.Id === recordId);
    if (type === ORDER_MNG_CONTEXT_MENU.EDIT) {
      this.onClickEdit(record);
    } else if (type === ORDER_MNG_CONTEXT_MENU.DELETE) {
      let isAgreed = window.confirm("Bạn có chắc muốn xóa dòng này không?");
      if (isAgreed) this.onClickDelete(record);
    } else if (type === ORDER_MNG_CONTEXT_MENU.DETAIL) {
      this.onClickDetail(record);
    } else if (type === ORDER_MNG_CONTEXT_MENU.COPY) {
      this.onClickCopy(record);
    }
  };

  setSearchParamsAndSearch = (data) => {
    const searchData = { ...this.state.searchParams, ...data };
    this.setState({ searchParams: searchData });
    this.onSearch(1, searchData);
  };

  mapData(dataSources, html) {
    return dataSources.map((item, i) => {
      const isRedirectDownpaymentFirst = checkRedirectDownpaymentTheFirst(
        item.InstalmentsNumber,
        item.PaymentOnBehalfStatusId,
      );
      const pathListDownpayment = `/management/order-management-retail/accounting/down-payment-order-list/${item.Id}/${removeSpecialCharacterUrl(item.ConsignmentCode)}`;
      const pathDownpaymentTheFirst = `/management/order-management-retail/accounting/down-payment-order/${item.Id}/${removeSpecialCharacterUrl(item.ConsignmentCode)}/first/0`;
      const pointDetected = detectPointsOnRoutes(item?.DefaultRoute, {
        consignmentGoodTypeId: item?.ConsignmentGoodsTypeId,
      });
      return {
        ...item,
        ConsignmentCode_raw: item.ConsignmentCode,
        ConsignmentCode: html ? (
          item.ConsignmentCode[0] === "A" && item.ConsignmentCode[1] === "T" ? (
            <Fragment>
              <Link
                className="link"
                to={`/management/order-management-retail/detail/${item?.Id}/${item?.ConsignmentCode}`}
                target="_blank"
                rel="noopener noreferrer"
                onDoubleClick={this.onLinkDoubleClick}
              >
                <CopyableLabel>{item.ConsignmentCode}</CopyableLabel>
                <TriangleBadges deg="137" top="-6px" right="-9px" />
              </Link>
            </Fragment>
          ) : (
            <Link
              className="link"
              to={`/management/order-management-retail/detail/${item?.Id}/${item?.ConsignmentCode}`}
              target="_blank"
              rel="noopener noreferrer"
              onDoubleClick={this.onLinkDoubleClick}
            >
              <CopyableLabel>{item.ConsignmentCode}</CopyableLabel>
            </Link>
          )
        ) : (
          <CopyableLabel>{item.ConsignmentCode}</CopyableLabel>
        ),
        index: html ? i + 1 + (this.state.currentPage - 1) * PAGE_SIZE : i + 1,
        portExport: item?.PortExport?.Address ?? "",
        ModifiedDate: item.ModifiedDate ? moment(item.ModifiedDate).format("DD-MM-YYYY") : "",
        CreateDate: item.CreatedDate ? moment(item.CreatedDate).format("DD-MM-YYYY") : "",
        customerTxt: getCustomerAndAbbrName(item?.Customer),
        goodsTxt: this.isNull(item.GoodsCategoryInfo) ? "" : item.GoodsCategoryInfo.GoodsCategoryName,
        shippingLineTxt: item.ShippingLine === undefined || item.ShippingLine === null ? "" : item.ShippingLine.ShippingLine,
        portTxt: item.PortDeport === undefined || item.PortDeport === null ? this.getOtherAddress(item, "PortId") : item.PortDeport.Address,
        status:
          item.ConsignmentStatus === undefined || item.ConsignmentStatus === null
            ? null
            : html ? (
              <Fragment>
                <h5>
                  <CBadge color="warning" className="mfs-auto rounded-pill">
                    {item.ConsignmentStatus?.StatusName ?? ""}
                  </CBadge>
                </h5>
              </Fragment>
            ) : (
              item.ConsignmentStatus?.StatusName ?? ""
            ),
        PaymentOnBehalfAmount: html ? (
          <Fragment>
            <Tooltip title="👉 Click để quản lý tạm ứng , làm hàng">
              <Link
                className="link"
                onClick={() => this.onClickLinkRedirect("statusPaymentBehaft", item.PaymentOnBehalfStatusId)}
                onDoubleClick={this.onLinkDoubleClick}
                to={isRedirectDownpaymentFirst === true ? pathDownpaymentTheFirst : pathListDownpayment}
              >
                {fommatCurrency(item.PaymentOnBehalfAmount)}
              </Link>
            </Tooltip>
          </Fragment>
        ) : (
          fommatCurrency(item.PaymentOnBehalfAmount)
        ),
        // ← field _raw lưu số thực để tính tổng (không dùng summaryBy nữa nhưng giữ để backward compat)
        PaymentOnBehalfAmount_raw: item.PaymentOnBehalfAmount,
        InternalSettlementAmount: html ? (
          <Fragment>
            <Tooltip title="👉 Click để quản lý quyết toán nội bộ">
              <Link
                className="link"
                onClick={() => this.onClickLinkRedirect("statusSettlementOrder", item.InternalSettlementStatusId)}
                onDoubleClick={this.onLinkDoubleClick}
                to={`/management/order-management-retail/accounting/settlement-of-order/${item.Id}/${removeSpecialCharacterUrl(item.ConsignmentCode)}`}
              >
                {fommatCurrency(item.InternalSettlementAmount)}
              </Link>
            </Tooltip>
          </Fragment>
        ) : (
          fommatCurrency(item.InternalSettlementAmount)
        ),
        InternalSettlementAmount_raw: item.InternalSettlementAmount,
        SettlementAmount: html ? (
          <Fragment>
            <Tooltip title="👉 Click để quản lý quyết toán KH">
              <Link
                className="link"
                onClick={() => this.onClickLinkRedirect("statusSettlementCustomer", item.SettlementStatusId)}
                onDoubleClick={this.onLinkDoubleClick}
                to={`/management/order-management-retail/accounting/settlement-customer/${item.Id}/${removeSpecialCharacterUrl(item.ConsignmentCode)}`}
              >
                {fommatCurrency(item.SettlementAmount)}
              </Link>
            </Tooltip>
          </Fragment>
        ) : (
          fommatCurrency(item.SettlementAmount)
        ),
        SettlementAmount_raw: item.SettlementAmount,
        ConsignmentGoodsType: this.isNull(item.SysConsignmentGoodsType)
          ? null
          : item.SysConsignmentGoodsType.ConsignmentGoodsType,
        progress: (
          <Tooltip title="Lượng đã bán / Lượng đã điều / Lượng khai báo">
            {this.renderProgress(item)}
          </Tooltip>
        ),
        actions: html ? this.renderActions(item) : null,
        TruckingTypeTxt: item.TruckingType ? item.TruckingType.TruckingType : "",
        SupervisionCustomBranch: item.SupervisionCustomBranch ? item.SupervisionCustomBranch.CustomsBranch : "",
        ExecutionCustomBranch: item.ExecutionCustomBranch ? item.ExecutionCustomBranch.CustomsBranch : "",
        CustomsDeclarationDate: formmatDateToDDMMYYYYY(item.CustomsDeclarationDate),
        BillBookingDate: formmatDateToDDMMYYYYY(item.BillBookingDate),
        containerYardTxt: item.ContYard ? item.ContYard.Abbr : "",
        CustomsClearanceDate: formmatDateToDDMMYYYYY(item.CustomsClearanceDate),
        QuarantineDate: formmatDateToDDMMYYYYY(item.QuarantineDate),
        QualityCheckDate: formmatDateToDDMMYYYYY(item.QualityCheckDate),
        RecievingResultDate: formmatDateToDDMMYYYYY(item.RecievingResultDate),
        DemurrageDeadline: formmatDateToDDMMYYYYY(item.DemurrageDeadline),
        ContainerReturnDeadline: formmatDateToDDMMYYYYY(item.ContainerReturnDeadline),
        StorageDeadline: formmatDateToDDMMYYYYY(item.StorageDeadline),
        ReceivingDODate: formmatDateToDDMMYYYYY(item.ReceivingDODate),
        CutOffDate: formatDateToDDMMYYHHmm(item.CutOffDate),
        ImportBill: item.ImportBill ? item.ImportBill : "",
        ExportBill: item.ExportBill ? item.ExportBill : "",
        DepartureArivalDate: formmatDateToDDMMYYYYY(item.DepartureArivalDate),
        ContType: this.getContType(item.ConsignmentContainer),
        Weight: item.TotalWeight,
        WeightPerCar: item.VehicleWeight,
        PackageQuantity: item.PackageQuantity,
        CarNumberByPackage: item.VehicleQuantity,
        Note: html ? (
          <ConditionalWrapper
            condition={(item?.Note?.length ?? null) > 50}
            wrapper={(children) => (
              <Fragment>
                <ReactTooltip place="top" id={`${item?.Id}-Note`} />
                <p data-tip={children} data-for={`${item?.Id}-Note`}>
                  {item?.Note?.slice(0, 50) ?? null}...
                </p>
              </Fragment>
            )}
          >
            {item?.Note ?? ""}
          </ConditionalWrapper>
        ) : (
          item?.Note ?? ""
        ),
        goodsName: item?.Good?.GoodsName ?? "",
        takeDepositeOrGood: mapAddressNameWithPointType(pointDetected, IS_PACKING_POINT),
        destinationTxt: mapAddressNameWithPointType(pointDetected, IS_DELIVERY_POINT),
        containerYardOrGoodTxt: mapAddressNameWithPointType(pointDetected, IS_PICK_CONTAINER_POINT),
      };
    });
  }

  getSummaryBy = () => ({
    label: "Tổng",
    aggregations: [
      {
        index: "PaymentOnBehalfAmount",
        maskIndex: "PaymentOnBehalfAmount_raw",
        func: "sum",
      },
      {
        index: "InternalSettlementAmount",
        maskIndex: "InternalSettlementAmount_raw",
        func: "sum",
      },
    ],
  });

  renderTableContent() {
    return (
      <Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.ORDER_MANAGEMENT_RETAIL.key}TableData`}
          hover
          bordered
          striped
          fixHeaderAt={0}
          headerZIndex={5}
          isColumnFixed
          onRowDoubleClick={this.onRowDoubleClick}
          responsive
          columnsFixed={2}
          loading={this.state.isLoading}
          ref={this.table}
          dataSource={this.mapData(this.state.dataSources, true)}
          pageSize={PAGE_SIZE}
          column={this.props.displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          pagination={{ ...this.state.pagination, customizable: true }}
          allowSelection
          contextMenuProps={{
            showContextMenu: true,
            contextMenus: [
              { icon: "fa fa-info-circle", color: "info",    text: "Chi tiết"  },
              { icon: "fa fa-edit",        color: "warning", text: "Sửa"       },
              { icon: "fa fa-trash",       color: "danger",  text: "Xóa"       },
              { icon: "fa fa-copy",        color: "success", text: "Nhân bản"  },
            ],
            handleClick: this.handleClickContextMenu,
          }}
          filterBy={{
            ConsignmentCode:        "input",
            ImportBill:             "input",
            customerTxt:            "input",
            ConsignmentGoodsType:   "input",
            BillBookingNo:          "input",
            goodsName:              "input",
            CreatedBy:              "input",
            CustomsDeclarationNo:   "input",
            takeDepositeOrGood:     "input",
            destinationTxt:         "input",
            containerYardOrGoodTxt: "input",
            Note:                   "input",
            shippingLineTxt:        "input",
            actions:                "buttonDelete",
            ContType:               "input",
            status: {
              options: this.props.statusInfoContNo.map((item) => ({
                label: item.StatusName,
                value: item.Id,
              })),
              isNotMulti: false,
            },
            onSearch: this.setSearchParamsAndSearch,
          }}
          defaultSearch={this.state.searchParams}
          summaryBy={this.getSummaryBy()}
        />
      </Fragment>
    );
  }

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew
              onChange={(page, pageSize) => this.onChangePage(page, pageSize)}
              onShowSizeChange={(page, pageSize) => this.onChangePage(page, pageSize)}
              {...this.props?.pritateState?.input?.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    );
  }

  renderEditModal() {
    return (
      <Modal
        backdrop="static"
        isOpen={this.state.isEdit}
        toggle={this.onClickCloseEditModal}
        className={`modal-primary modal-lg ${this.props.className ?? ""}`}
        modalClassName="order-retail-edit-modal"
        centered
        onOpened={this.onEditModalOpened}
        onClosed={this.resetModalPosition}
      >
        <ModalHeader
          toggle={this.onClickCloseEditModal}
          className="draggable-modal-header"
          onMouseDown={this.onModalHeaderMouseDown}
        >
          {this.state.editTitle}
        </ModalHeader>
        <ModalBody className="order-retail-edit-modal-body">
          {this.state.isEdit ? (
            <EditOrderManagementInput
              key={`${this.state.editType}-${this.state.modalUD?.Id ?? "new"}`}
              dataItems={this.props.dataItems}
              editType={this.state.editType}
              defaultValue={this.state.modalUD}
              onSubmitEdit={(payload, submitType) =>
                this.onSubmitEdit(payload, submitType)
              }
              onCloseModal={this.onClickCloseEditModal}
            />
          ) : null}
        </ModalBody>
      </Modal>
    );
  }

  renderScriptToolModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.openScripTool}
                toggle={() => this.onClickCloseScriptTool()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseScriptTool()}>
                  {this.state.editTitle}
                </ModalHeader>
                <ModalBody>
                  <ScriptTool
                    ORDER_MANAGEMENT_RETAIL={ORDER_MANAGEMENT_RETAIL}
                    onSearchOrdermanagermantInput={this.onSearch}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  onClickOpenScriptTool() {
    this.setState({ editTitle: TITLE_SCRIPTTOOL_FORM, openScripTool: true });
  }

  onClickCloseScriptTool() {
    this.setState({ editTitle: TITLE_SCRIPTTOOL_FORM, openScripTool: false });
  }

  renderCarHeader() {
    return (
      <div>
        <Row>
          <Col md="5" xs="5">
            <HeaderCardTitleAndZoom title="Danh sách lô hàng" />
          </Col>
          <Col md="7" xs="7">
            <div className="d-flex" style={{ float: "right" }}>
              <Button className="btn-primary" onClick={this.onClickAdd}>
                <PlusOutlined /> Thêm mới
              </Button>
              <BaseInfoModalBtn tooltip={"Loại container"} modalTitle={"Thông tin loại container"} />
              <Link
                to={{ pathname: "/management/extends-function", query: { activeTab: "2" } }}
                target="_blank"
              >
                <Tooltip title="Tiện ích bổ sung">
                  <Button className="second-btn">
                    <ProductOutlined />
                  </Button>
                </Tooltip>
              </Link>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => this.exportExel()}
              />
              <Tooltip title="Cài đặt">
                <Button className="second-btn" onClick={this.onClickSetup}>
                  <SettingOutlined />
                </Button>
              </Tooltip>
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  onClickSetup = () => {
    this.setState({ isShowSetupModal: true });
  };

  handleCloseSetupModal = () => {
    this.setState({ isShowSetupModal: false });
  };

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={SCREEN_NAME.ORDER_MANAGEMENT_RETAIL.key}
          handleCloseModal={this.handleCloseSetupModal}
        />
      </div>
    );
  }

  render() {
    return (
      <div>
        {this.renderAlert()}
        <CommonsInfoModal>
          <ContCategories />
        </CommonsInfoModal>
        <Row>
          <Col xl={12}>
            <Card className={styleWithCard()}>
              <div>
                <CardHeader>{this.renderCarHeader()}</CardHeader>
              </div>
              <CardBody>
                <div>
                  <SearchOderManagementRetail
                    onSearch={this.onSearch}
                    onClickAdd={this.onClickAdd}
                    IsAdd={false}
                    IsPagination={false}
                    placeholder="Nhập mã lô, tên khách hàng, số booking/vận đơn"
                    pagination={this.props?.pritateState?.input?.pagination}
                    onChangePage={(page) => this.onChangePage(page)}
                  />
                </div>
                {this.renderTableContent()}
                {this.renderPagination()}
              </CardBody>
            </Card>
          </Col>
        </Row>
        {this.renderSetupDialog()}
        {this.renderEditModal()}
        {this.renderScriptToolModal()}
      </div>
    );
  }
}

const mapColumns = (state, props) => {
  return state.setupDialogStore?.displayColumns.map((column) => {
    const styledColumn = column;
    if (column.index === "status") {
      styledColumn.bodyClassName = "text-center";
    }
    return styledColumn;
  });
};

const mapStateToProps = (state) => {
  const searchFormData = retrieveFormValues(state, "SearchOderManagement");
  return {
    ...state,
    dataItems: state.settingInfoStore.dataItems,
    pritateState: state.orderManagementStore,
    allAddresses: state.addressStore.allAddresses,
    statusInfoContNo: state.statusInfoStore?.statusInfoContNo?.data,
    displayColumns: makeReselectState(mapColumns)(state),
    searchFormData,
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllGoodCategories: (params) => dispatch(actionGetGoodCategory(params)),
    actionGetAllTruckType: (params) => dispatch(actionGetAllTruckType(params)),
    getAllProductCategory: (params) => dispatch(actionGetAllProductCategory(params)),
    getAllCustomBranch: (params) => dispatch(actionGetAllCustomBranch(params)),
    getAllShippingLine: (params) => dispatch(getAll(params)),
    getRouteAddessByPortCategory: (params) => dispatch(getRouteAddessByPortCategory(params)),
    getAllSettingInfo: (params) => dispatch(getAllSettingInfo(params)),
    getAllPortCategory: (params) => dispatch(actionGetAllPortCategory(params)),
    getAllContainers: (params) => dispatch(actionGetAllContainers(params)),
    getConsignmentGoodsTypeById: (id) => dispatch(actionGetConsignmentGoodsTypeById(id)),
    getAreas: (params) => dispatch(getAreas(params)),
    deleteOrderManagement: (id, currentPage) =>
      dispatch(actionDeleteOrderExportManagementByID(id, currentPage)),
    updateOrderManagement: (...params) => dispatch(actionUpdateOrderManagement(...params)),
    getDeclarationFlow: (payload) => dispatch(getDeclarationFlow(payload)),
    createOrderManagement: (...params) => dispatch(actionCreateOrderManagement(...params)),
    exportExcel: (data) => dispatch(exportExcel(data)),
    getOrderManagementInputPerPage: (pageNo, pageSize, type) =>
      dispatch(actionGetOrderManagementInputPerPage(pageNo, pageSize, type)),
    searchOrderManagementInputPerPage: (payload, pageNo, pageSize, type) =>
      dispatch(actionSearchOrderManagementInputPerPage(payload, pageNo, pageSize, type)),
    searchOrderManagementInputPerPageAll: (payload, pageNo, pageSize, type) =>
      dispatch(actionSearchOrderManagementInputPerPageAll(payload, pageNo, pageSize, type)),
    getSetupDialogColumns: (screenName) => dispatch(fetchSetupDialogColumns(screenName)),
    getPortDepotsByCustomBranch: (id, type) =>
      dispatch(actionGetPortDepotsByCustomBranch(id, type)),
    resetData: () => dispatch(resetData()),
    change: (...payload) => dispatch(change(...payload)),
    reset: (formName) => dispatch(reset(formName)),
    getStatusInfoOfContNo: () => dispatch(actionGetStatusInfoOfContNo()),
    actionGetAllRouters: () => dispatch(actionGetAllRouters()),
    getDataNormSetting: () => dispatch(getDataNormSetting()),
    setOpenDailyTransportPlanModal: (payload) =>
      dispatch(setOpenDailyTransportPlanModal(payload)),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(OrderManagementInput);