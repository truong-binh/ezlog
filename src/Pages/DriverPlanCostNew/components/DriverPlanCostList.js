import React, { Fragment } from "react";
import { connect } from "react-redux";
import { toast, ToastContainer } from "react-toastify";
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
import {
  actionCreateDriverPlan,
  actionCreateVehicleDriver,
  actionDeleteDriverPlanNew,
  actionFiltersCarByDepartment,
  actionGetAllContainers,
  actionGetAllCustomersByType,
  actionGetAllDepartment,
  actionGetAllTransportCompany,
  actionGetAllVehicles,
  actionGetConsignmentGoodsTypeById,
  actionGetCustomsClearanceCompletedByOrderManagementID,
  actionGetEmployeesByTransportCompanyID,
  actionGetGoodCategory,
  actionGetOrderManagementByCustomsClearanceCompleted,
  actionGetRouteByStartAndEnd,
  actionGetStatusInfoOfDriverPlan,
  actionUpdateDriverPlan,
  createDriverPlanCost,
  createDriverPlanCostNew,
  exportExcel,
  fetchAllRouteAddresses,
  fetchSetupDialogColumns,
  getReceiveStatus,
  getTruckingPlanCommand,
  searchDriverPlanCostPerPage,
  searchDriverPlanCostPerPageNew,
  searchDriverPlanCostPerPageNewAll,
  setCloseAddCarModal,
  setCloseDriverPlanCostAddingModal,
  setCloseDriverPlanUpdateModal,
  setCloseSetupDialogModal,
  setCloseTemplateModal,
  setOpenAddCarModal,
  setOpenDriverPlanCostAddingModal,
  setOpenDriverPlanUpdateModal,
  setOpenSetupDialogModal,
  setOpenTemplateModal,
  updateConsignmentInfoExtends,
  updateDriverPlanCostNew,
  updateInfoVAT,
  updatetruckingStatus,
  upsertDriverPlanTemplate,
} from "actions";
import { getAll as getAllEmployes } from "actions/employees";
import { actionGetAllMoocs, getTypeRomooc } from "actions/mooc";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { addProperty } from "commons/columnTreeUtils";
import { downloadExcel } from "commons/exportUtils";
import { convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString, numberOf } from "commons/MathUtils";
import { getObject, getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  combinePlateNo,
  composeContCategory,
  composeContSerial,
  composeDriverName,
  composeRouteName,
  composeTransportCompanyAbbr,
  convertValue,
  createTableDocToPdfCustomer,
  dispatchFunctionMap,
  formmatDateToDDMMYYYYY,
  isNull,
  isNullOrEmpty,
  renderHeaderReportPrint,
  retrieveFormValues,
} from "commons/utils";
import {
  BTN_SAVE_AND_CONTINUE,
  CUSTOMER_TYPE,
  DRIVER_PLAN_CONTEXT_MENU,
  DRIVER_PLAN_COST_EXCEL_FIELD_DEF_INDEX,
  DRIVER_PLAN_COST_EXCEL_REQUIRED_SETTINGS,
  DRIVER_PLAN_COST_EXCEL_SELECT_FIELDS,
  DRIVER_PLAN_COST_EXCEL_SELECT_FIELDS_MAPPING,
  DRIVER_PLAN_STATUSES,
  DRIVER_SCREEN_INDEX,
  GOOD_TYPE,
  NOT_NULL,
  NULL,
  ODR_MNG_INPUT_TRUCKING_TYPE_OPTIONS,
  SCREEN_NAME,
  TIME_SHOW_ALERT_MESS,
  TRUCKING_STATUS,
} from "const/common";
import { styleWithCard } from "const/styleConstant.js";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import moment from "moment";
import AddCar from "Pages/DriverPlan/form/addcar";
import EditDriverPlan from "Pages/DriverPlan/form/edit";
import PrintDriverPlan, {
  createDocDefinitionDriverPlan,
} from "Pages/DriverPlan/utils";
import DriverPlanCostFormContainer from "Pages/DriverPlanCostNew/containers/DriverPlanCostFormContainer";
import EditStatus from "Pages/DriverPlanCostNew/formEditStatus/form";
import { styleExportFile } from "Pages/DriverPlanCostNew/styles/columRenderFile";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import readXlsxFile from "read-excel-file";
import { change } from "redux-form";
import DeletePopConfirm from "views/DeletePopConfirm/DeletePopConfirm";
import { toastError, toastInfo } from "views/renderToast";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import { DRIVER_PLAN_COST_FORM_NAME } from "./DriverPlanCostForm";
import DriverPlanCostListSearch, {
  DRIVER_PLAN_COST_SEARCH_FORM_NAME,
} from "./DriverPlanCostListSearch";
import DriverPlanCostTable from "./DriverPlanCostTable";
import TemplateForm, { MAPPING_FIELD_VALUES } from "./TemplateForm";
import { FilePdfOutlined, SettingOutlined } from '@ant-design/icons';
import CustomizePaginationNew from 'views/CustomizePaginationNew';

pdfMake.vfs = pdfFonts;
import htmlToPdfMake from "html-to-pdfmake";
import { Tooltip } from "antd";

const DRIVER_PLAN_COST_NOTIFICATION_TOAST = "DriverPlanCostNotificationToast";
const DEFAULT_SAMPLE_CONT_CATEGORIES = [
  { value: 1, label: "20DC" },
  { value: 2, label: "40DC" },
  { value: 3, label: "20RF" },
  { value: 4, label: "40RF" },
  { value: 5, label: "20OT" },
  { value: 6, label: "40OT" },
  { value: 7, label: "40HC" } /*, {value: 8, label: '20DC'} */,
];

export const NUMBER_FIELDS_COMMON = [
  // THÔNG TIN TIỀN ĐƯỜNG
  "MealAllowance",
  "LawFee",
  "TicketFee",
  "WashFee",
  "IncurredFee",
  "OtherFee",
  "TravelAllowance",
  "RepairFee",
  "StandardOil",
  "OilPrice",
  "OilMoney",
  "ProfitRate",
];

export const NUMBER_FIELDS_DETAIL = [
  "OverTimeMoney",
  "TruckingFee",
  "RentedTruckingFee",
  "UnitPrice",
  "WastageRate",
  "CompensationPrice",
  "TruckingFeePrice",
  "DeliveryWeight",
  "ReceiveWeight",
];

export const NUMBER_ROUND_DETAIL = ["TruckingFee"];

class DriverPlanCostList extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      screenType: DRIVER_SCREEN_INDEX.INCLUDING_COST,
      isPrint: false,
      itemPrint: null,
      isShowModalEditStatus: false,
      modalUD: {},
      dataRoute: [],
      pageSize: import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE,
      aggregations: [
        "TransportFee",
        "OverTimeMoney",
        "RentedTruckingFee",
        "WastageRate",
        "MealAllowance",
        "LawFee",
        "WashFee",
        "IncurredFee",
        "OtherFee",
        "TravelAllowance",
        "OilPrice",
        "OilMoney",
      ],
    };
  }

  //#region Life Cycle START
  componentDidMount = () => {
    // get data setting
    this.props.getSettingInfoByGroupId(2);
    this.props
      .fetchSetupDialogColumns(SCREEN_NAME.DRIVER_PLAN_COST_LUONG_GA.key)
      .then((res) => {
        this.onSearch(1);
      })
      .catch((err) => {
        this.toastError();
      });
    this.props.getAllGoodCategories();
    this.props.getAllMoocs();
    //TODO: 2021/06/03 Chinhnv add props get mooc types
    this.props.getTypeRomooc();
    this.props.getConsignmentGoodsTypeById(GOOD_TYPE.RETAIL_ODR_MNG);
    this.props.getStatusInfoOfDriverPlan();
    this.props.getAllContainers();
  };

  // shouldComponentUpdate(nProps, nState) {
  //   const isDataChanged = ['columns', 'pagination', 'addingFormData'].some(field => this.props[field] !== nProps[field]);
  //   const isLoadingChanged = nState.isLoading !== this.state.isLoading;
  //   return isDataChanged || isLoadingChanged;
  // }
  //#endregion

  //#region logic function START

  onClickStatus = (item) => {
    this.setState({ isShowModalEditStatus: true, modalUD: item });
  };

  handleOpenModalEditStatus() {
    this.setState({
      isShowModalEditStatus: !this.state.isShowModalEditStatus,
    });
  }
  handleCloseModalEditStatus() {
    this.setState({
      isShowModalEditStatus: false,
    });
  }

  getGoodsCategoryTxt(driverPlan) {
    // driverPlan.Consignment?.GoodsCategory?.GoodsCategoryName ?? null;
    const { goodCategories } = this.props;
    const goodsCategoryIds = driverPlan.map(
      (plan) => plan.Consignment?.GoodsCategoryId ?? null,
    );
    const goodsCategoryTxt = goodsCategoryIds.map(
      (goodsCategoryId) =>
        getObject(goodsCategoryId, goodCategories)?.GoodsCategoryName ?? null,
    );
    // const goodsCategoryTxt = goodsCategoryObjs.map((goodsCategoryObj) => goodsCategoryObj? ?? null);
    return goodsCategoryTxt;
  }

  convertValueMapList = (fields, data, func) => {
    let result = {};
    fields.map((field) => {
      const fieldValue = data[field];
      const convertedValue = func ? func(fieldValue) : fieldValue;
      result[field] = convertedValue;
    });
    return result;
  };
  mapDriverPlan(driverPlans, pagination) {
    const { contCategories = DEFAULT_SAMPLE_CONT_CATEGORIES } = this?.props;
    const mappedDriverPlans = driverPlans?.map((driverPlan, index) => {
      const commonInfo =
        driverPlan.TruckingPlanGroups && driverPlan.TruckingPlanGroups[0]
          ? driverPlan.TruckingPlanGroups[0]
          : [];
      const TruckingPlanGroups = driverPlan.TruckingPlanGroups || [];
      // const statusId = driverPlan?.TrunckingStatus?.Id ?? null;
      // const statusIsCancel = statusId === TRUCKING_STATUS.CANCEL;
      const stt =
        (pagination ? (pagination?.pageNo - 1) * pagination?.pageSize : 0) +
        index +
        1;

      // Thông tin lô hàng
      const licencePlate = combinePlateNo(commonInfo?.TractorTrailer);
      const transportCompanyAbbr = composeTransportCompanyAbbr(
        commonInfo.TransportCompany,
        commonInfo?.TractorTrailer,
      );
      const driverTxt = composeDriverName(commonInfo?.Driver);
      // thông tin cước vận chuyển
      const FeeComon = this.convertValueMapList(
        NUMBER_FIELDS_COMMON,
        commonInfo,
        formatNumberToReadableString,
      );
      // thông tin chung, thông tin điều xe
      const DepartureDate = commonInfo?.DepartureDate
        ? formmatDateToDDMMYYYYY(commonInfo?.DepartureDate)
        : "";
      const ReturnDate = commonInfo?.ReturnDate
        ? formmatDateToDDMMYYYYY(commonInfo?.ReturnDate)
        : "";
      const truckingDateTxt = formmatDateToDDMMYYYYY(commonInfo?.TruckingDate);
      // thông tin chuyến hàng
      const consignmentTxt = TruckingPlanGroups.map(
        (item) => item?.Consignment?.ConsignmentCode ?? null,
      );
      const customerTxt = TruckingPlanGroups.map(
        (item) => item?.Consignment?.Customer?.CustomerName ?? null,
      );
      const truckingTypeId = TruckingPlanGroups.map(
        (plan) => plan?.Consignment?.TruckingTypeId ?? null,
      );
      const truckingTypeTxt = truckingTypeId.map((id) => {
        return (
          ODR_MNG_INPUT_TRUCKING_TYPE_OPTIONS.find((item) => item?.value === id)
            ?.label ?? null
        );
      });
      const goodsCategoryTxt = this.getGoodsCategoryTxt(TruckingPlanGroups);
      // const VesselNo = driverPlan.Consignment?.VesselNo ?? null;
      // const BillBookingDate = driverPlan.Consignment?.BillBookingDate ?? null;

      const routeName = TruckingPlanGroups.map((plan) =>
        composeRouteName(
          plan.Routes?.[0]?.StartingPoint,
          plan.Routes?.[0]?.Destination,
        ),
      );
      const Distance = TruckingPlanGroups.map(
        (plan) => plan.Routes[0]?.Distance,
      );
      const TotalDistance = Distance.reduce((sum, dis) => sum + dis, 0);
      // const arisingPoint = getArisingPoint(driverPlan.Routes);
      const contSerialNo = TruckingPlanGroups.map((plan) =>
        composeContSerial(
          plan.ContSerialNo1,
          plan.ContSerialNo2,
          plan.FullContSerialNo1,
          plan.FullContSerialNo2,
          contCategories,
        ),
      );
      const contCategory = TruckingPlanGroups.map((plan) =>
        composeContCategory(
          plan.ContSerialNo1,
          plan.ContSerialNo2,
          plan.FullContCategoryId1,
          plan.FullContCategoryId2,
          contCategories,
        ),
      );
      const DeliveryWeight = TruckingPlanGroups.map((plan) =>
        formatNumberToReadableString(plan.DeliveryWeight),
      );
      const ReceiveWeight = TruckingPlanGroups.map((plan) =>
        formatNumberToReadableString(plan.ReceiveWeight),
      );
      const PackageQuantity = TruckingPlanGroups.map((plan) =>
        formatNumberToReadableString(plan.PackageQuantity),
      );
      const OverTimeMoney = TruckingPlanGroups.map((plan) =>
        formatNumberToReadableString(plan.OverTimeMoney),
      );
      const TransportFee = TruckingPlanGroups.map((plan) =>
        formatNumberToReadableString(Math.round(plan.TruckingFee)),
      );
      const RentedTruckingFee = TruckingPlanGroups.map((plan) =>
        formatNumberToReadableString(plan.RentedTruckingFee),
      );
      const WastageRate = TruckingPlanGroups.map((plan) =>
        formatNumberToReadableString(plan.Consignment?.WastageRate),
      );
      const RefundPrice = TruckingPlanGroups.map((plan) =>
        formatNumberToReadableString(plan?.Consignment?.CompensationPrice),
      );
      const DriverPlanCode = TruckingPlanGroups.map(
        (plan) => plan.DriverPlanCode,
      );
      const receiveStatusTxt = commonInfo?.ReceiveStatus?.StatusName ?? null;
      const TrunckingStatus = commonInfo?.TrunckingStatus?.StatusName ?? null;
      // driverPlan.TrunckingStatus && driverPlan.TrunckingStatus.StatusName ? (
      //   <Button color="warning" onClick={() => this.onClickStatus(driverPlan)} size="sm" disabled={statusIsCancel}>
      //     {driverPlan.TrunckingStatus.StatusName}
      //   </Button>
      // ) : null;
      const actions = this.renderActions(driverPlan);
      const Note = commonInfo?.Note;
      // const noteDriver = driverPlan.EIRNotice ? driverPlan.EIRNotice + '( Lái xe )' : '';

      const mappedDriverPlan = {
        ...driverPlan,
        index: stt,
        licencePlate,
        transportCompanyAbbr,
        driverTxt,
        ...FeeComon,
        DepartureDate,
        ReturnDate,
        truckingDateTxt,
        consignmentTxt,
        customerTxt,
        truckingTypeTxt,
        // VesselNo,
        // BillBookingDate,
        goodsCategoryTxt,
        Distance,

        routeName,
        // arisingPoint,
        contSerialNo,
        contCategory,
        DeliveryWeight,
        ReceiveWeight,
        PackageQuantity,
        receiveStatusTxt,
        TrunckingStatus,
        actions,
        // Note: (
        //   <React.Fragment>
        //     <p>{note}</p>
        //     <p>{noteDriver}</p>
        //   </React.Fragment>
        // ),
        // DepartureDate
        OverTimeMoney,
        TransportFee,
        RentedTruckingFee,
        WastageRate,
        RefundPrice,
        Note,
        DriverPlanCode,
      };
      return mappedDriverPlan;
    });
    return mappedDriverPlans;
  }

  getSearchPayload(SearchMode, DateRange) {
    const {
      searchFormData: {
        // TruckingDateRange: { startDate, endDate },
        SearchType,
        SearchValue,
        // modeSearchDate,
        SearchSelect,
      },
    } = this.props;
    const { startDate, endDate } = DateRange;
    const searchPayload = {
      fromDate: startDate ? startDate.format("YYYY-MM-DD") : null,
      toDate: endDate ? endDate.format("YYYY-MM-DD") : null,
      SearchMode: getValue(SearchType),
      value: SearchType?.optionField ? getValue(SearchSelect) : SearchValue,
      modeDate: getValue(SearchMode),
    };
    return searchPayload;
  }

  onSearch(
    pageNo,
    SearchMode = this.props.searchFormData.modeSearchDate,
    DateRange = this.props.searchFormData.TruckingDateRange,
    pageSize = this.state.pageSize,
  ) {
    const payload = this.getSearchPayload(SearchMode, DateRange);
    this.props.searchDriverPlanCostPerPageNew(payload, pageNo, pageSize);
  }

  onClickSearch = (
    SearchMode = this.props.searchFormData.modeSearchDate,
    DateRange = this.props.TruckingDateRange,
  ) => {
    const pageNo = 1;
    this.onSearch(pageNo, SearchMode, DateRange);
  };

  handleOnChangePage = (pageNo, pageSize) => {
    this.onSearch(pageNo, undefined, undefined, pageSize);
  };

  onClickOpenEditModal = (item) => {
    this.props.setOpenDriverPlanUpdateModal(item);
  };

  onClickCloseEditModal = () => {
    this.props.setCloseDriverPlanUpdateModal();
  };

  onClickOpenDriverPlanCostAddingModal = (item) => {
    const payload = this.processDataPreEdit(item);
    this.props.setOpenDriverPlanCostAddingModal(payload);
  };
  processDataPreEdit(item) {
    if (!item?.Id) return item;
    // let editForm = item;
    const Distance = item.TruckingPlanGroups.map(
      (plan) => plan.Routes[0]?.Distance,
    );
    const TotalDistance = Distance.reduce((sum, dis) => sum + dis, 0);
    let commonInfo = item.TruckingPlanGroups[0];
    let TruckingPlanGroup = item?.TruckingPlanGroups;
    TruckingPlanGroup = formatData(
      TruckingPlanGroup,
      NUMBER_ROUND_DETAIL,
      Math.round,
    );
    TruckingPlanGroup = formatData(
      TruckingPlanGroup,
      NUMBER_FIELDS_DETAIL,
      formatNumberToReadableString,
    );
    TruckingPlanGroup.forEach((plan) => {
      plan.CustomerId = plan.Consignment.CustomerId;
      plan.ConsignmentId = {
        value: plan.ConsignmentId,
        label: plan?.Consignment?.ConsignmentCode,
      };
      plan.TruckingTypeId = plan?.Consignment?.TruckingTypeId;
      plan.GoodsCategoryId = plan?.Consignment?.GoodsCategoryId;
      plan.WastageRate = plan?.Consignment?.WastageRate;
      plan.Distance = formatNumberToReadableString(plan?.Routes[0]?.Distance);
    });
    let editForm = {
      ...commonInfo,
      Id: item.Id,
      TruckingPlanGroup,
      Distance: formatNumberToReadableString(TotalDistance),
      VehicleCategoryId: commonInfo?.TractorTrailer?.VehicleCategory?.Id,
    };
    editForm = formatData(
      editForm,
      NUMBER_FIELDS_COMMON,
      formatNumberToReadableString,
    );

    return editForm;
  }
  onClickOpenImportExcelModal = () => {
    return Promise.all([
      this.props.getOrderManagementByCustomsClearanceCompleted(),
      this.props.getAllCustomers(CUSTOMER_TYPE.CUSTOMER),
      this.props.getStatusInfoOfDriverPlan(),
      this.props.getReceiveStatus(),
      this.props.getAllTransportCompany(),
      this.props.getAllDepartment(),
      this.props.getAllVehicles(),
      this.props.fetchAllRouteAddresses(),
      this.props.getAllEmployes(),
      this.props.getAllGoodCategories(),
    ]);
  };

  onClickCloseDriverPlanCostAddingModal = () => {
    this.props.setCloseDriverPlanCostAddingModal();
  };

  onClickOpenAddCarModal = (transportId, fromScreen) => {
    this.props.setOpenAddCarModal(transportId, fromScreen);
  };

  onClickCloseAddCarModal = () => {
    this.props.setCloseAddCarModal();
  };

  onClickDelete = (item) => {
    let id = item.Id;
    // check by status of consignments and truckingstatus
    // ConsignmentStatusId=7: lô đã vận chuyển
    // TrunckingStatus=11: đã giao hàng
    // TrunckingStatus=28: Về bãi
    if (
      item?.Consignment?.ConsignmentStatusId === 7 ||
      item?.TrunckingStatus?.Id === 11 ||
      item?.TrunckingStatus?.Id === 28
    ) {
      this.toastError("Không xóa được lô hàng đã giao");
    } else {
      this.props.deleteDriverPlan(id).then((res) => {
        let pageNo = this.props.pagination.pageNo;
        if (this.props.driverPlans.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        this.onSearch(pageNo);
      });
    }
  };

  getAddingPayload(values) {
    const payload = { ...values };
    const SELECT_FIELDS = [
      // CHỌN XE
      "TransportCompanyId",
      "TractorTrailerId",
      "VehicleCategoryId",
      "SemiTrailerId",
      "EmployeeId",
      "AssistantDriverId",
      // 'TemplateId',
      // 'GroupCarsId',
      // 'JoiningTruckingPlanId',
      // THÔNG TIN TIỀN ĐƯỜNG
      "TrunckingStatusId",
      "ReceiveStatusId",
      "StartingPointId",
    ];
    const GROUP_SELECT_FIELDS = [
      // thông tin chuyến xe
      "CustomerId",
      "ConsignmentId",
      "TruckingTypeId",
      "GoodsCategoryId",
      "FullContCategoryId1",
      "FullContCategoryId2",
      "ContSerialNoId1",
      "ContSerialNoId2",
      "DestinationId",
      "CalculatingTypeId",
      // 'ShippingLineId'
    ];
    const NUMBER_FIELDS = [
      // THÔNG TIN CHUNG
      "Distance",
      "ProfitRate",
      // THÔNG TIN TIỀN ĐƯỜNG
      "MealAllowance",
      "LawFee",
      "TicketFee",
      "WashFee",
      "IncurredFee",
      "OtherFee",
      "TravelAllowance",
      "RepairFee",
      "StandardOil",
      "OilPrice",
      "OilMoney",
    ];
    const GROUP_NUMBER_FIELDS = [
      // thông tin chuyến xe
      "Distance",
      "TruckingFee",
      "TruckingFeePrice",
      "OverTimeMoney",
      "RentedTruckingFee",
      "WastageRate",
      "CompensationPrice",
      "ReceiveWeight",
      "DeliveryWeight",
      "Length",
      "Height",
      "Width",
      "Volume",
      "TotalWeight",
      "PackageQuantity",
    ];
    payload.TruckingPlanGroup.forEach((plan) => {
      // lấy giá đền bù là cho từng lô hàng
      plan.CompensationPrice = plan.Consignment?.CompensationPrice;
      convertValue(plan, plan, GROUP_SELECT_FIELDS, getValue);
    });
    payload.TruckingPlanGroup.forEach((plan) => {
      convertValue(plan, plan, GROUP_NUMBER_FIELDS, numberOf);
    });
    convertValue(values, payload, SELECT_FIELDS, getValue);
    convertValue(values, payload, NUMBER_FIELDS, numberOf);

    payload.GroupTransport = payload.TruckingPlanGroup;
    const DELETE_FIELDS = ["TruckingPlanGroup"];
    DELETE_FIELDS.forEach((field) => delete payload[field]);

    return payload;
  }

  resetFieldsToContinue() {
    const RESET_FIELDS = [
      "MealAllowance",
      "LawFee",
      "TicketFee",
      "WashFee",
      "IncurredFee",
      "OtherFee",
      "TravelAllowance",
      "StandardOil",
      "OilPrice",
      "OilMoney",
      "ReceiveStatusId",
    ];
    RESET_FIELDS.forEach((field) =>
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, field, null),
    );
    // this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'TruckingPlanGroup', [{ TruckingTypeId: 1, IsContainerList: false }]);
    this.props.change(
      DRIVER_PLAN_COST_FORM_NAME,
      "TrunckingStatusId",
      DRIVER_PLAN_STATUSES.NOT_TRANSPORT,
    );
    // this.props.change(
    //   DRIVER_PLAN_COST_FORM_NAME,
    //   'StartingPointId',
    //   this.props.addingFormData.TransportCompanyId.StartingPoint
    // );
    const DATE_FIELD = {
      DepartureDate: moment().format("YYYY-MM-DDTHH:mm:ss.SSS"),
      ReturnDate: moment().format("YYYY-MM-DDTHH:mm:ss"),
      TruckingDate: moment().format("YYYY-MM-DDTHH:mm:ss.SSS"),
      DeliveryDate: moment().format("YYYY-MM-DD"),
    };
    Object.keys(DATE_FIELD).forEach((field) => {
      this.props.change(
        DRIVER_PLAN_COST_FORM_NAME,
        field,
        DATE_FIELD[`${field}`],
      );
    });
  }

  refetchContainersFollowConsignment(payload) {
    const { ConsignmentId } = payload;
    if (ConsignmentId) this.props.getDispatchableContainers(ConsignmentId);
    // const fetchPrams = {
    //   transportCompanyID: getValue(TransportCompanyId),
    //   departmentsID: getValue(GroupCarsId),
    //   truckingDate: DepartureDate?.slice(0, 10) ?? null
    // };
    // this.props.getVehiclesByDepartment(fetchPrams, false);
    // this.props.getEmployeesByTransportCompanyID(TransportCompanyId);
    this.updateVehicleAndEmployeeOptions();
  }

  afterCreateOrEdit = (buttonType, payload) => {
    this.onSearch(1);
    this.toastSuccess();
    if (buttonType === BTN_SAVE_AND_CONTINUE) {
      this.resetFieldsToContinue();
      this.refetchContainersFollowConsignment(payload);
    } else {
      this.onClickCloseDriverPlanCostAddingModal();
    }
  };

  onHandleSubmitAddDriverPlanCost = (values, buttonType) => {
    let payload = this.getAddingPayload(values);
    payload.GroupTransport[0].IsFirst = true;
    if (values?.Id) {
      this.props
        .updateDriverPlanCostNew(payload)
        .then((res) => {
          this.afterCreateOrEdit(buttonType, payload);
        })
        .catch((err) => {
          this.toastError();
        });
    } else {
      this.props
        .createDriverPlanCostNew(payload)
        .then((res) => {
          this.afterCreateOrEdit(buttonType, payload);
        })
        .catch((err) => {
          this.toastError();
        });
    }
  };

  getEditingPayload = (values) => {
    const payload = { ...values };
    const SELECT_FIELDS = [
      "AssistantDriverId",
      "ConsignmentId",
      "ContSerialNoId1",
      "ContSerialNoId2",
      "FullContCategoryId1",
      "FullContCategoryId2",
      "EmployeeId",
      "SemiTrailerId",
      "TractorTrailerId",
      "groupcarsID",
      "TransportCompanyId",
      "ReceiveStatusId",
      "JoiningTruckingPlanId",
    ];
    convertValue(values, payload, SELECT_FIELDS, getValue);
    const NUMBER_FIELDS = [
      "ScaledOverallReceiveWeight",
      "ScaledOverallDeliveryWeight",
      "NetWeight",
      "DeliveryWeight",
      "ReceiveWeight",
      "PackageQuantity",
      "TrunckingStatusId",
      "TruckingFee",
      "RentedTruckingFee",
      "TravelAllowance",
      "StandardOil",
      "OverTime",
      "OverTimePrice",
      "OverTimeMoney",
      "OdometerIndex",
      "TicketFee",
    ];
    convertValue(values, payload, NUMBER_FIELDS, numberOf);
    payload.HasInputedOnTransportCostScreen =
      !!payload.HasInputedOnTransportCostScreen;

    /* 2020/07/15 LyLV Update TruckingFee START */
    payload.Routes = payload.Routes.map((route, index) => ({
      ...route,
      StartingPointId: getValue(route.StartingPointId),
      DestinationId: getValue(route.DestinationId),
      Distance: getValue(route.Distance),
      IsLoad: getValue(route.IsLoad),
      MealAllowance:
        route.SortIndex == 1 || index == 0 ? payload.TravelAllowance : 0,
      TravelAllowance:
        route.SortIndex == 1 || index == 0
          ? payload.TravelAllowance + payload.TicketFee
          : 0,
      TicketFee: route.SortIndex == 1 || index == 0 ? payload.TicketFee : 0,
      LawFee: 0,
      TyreFee: 0,
      OtherFee: 0,
    }));
    payload.ScreenSetting = this.props.originalSettings;
    /* 2020/07/15 LyLV Update TruckingFee END */

    return payload;
  };

  onSubmitEdit = (values, buttonType) => {
    const payloadData = this.getEditingPayload(values);
    payloadData.RentedBulkUnitPrice = payloadData.RentedTruckingFee;
    payloadData.RealTransportFeePrice = payloadData.TruckingFee;
    payloadData.ContractTransportFeePrice = payloadData.TruckingFee;
    payloadData.TruckingFeeContract = payloadData.TruckingFee;
    // payloadData.RealBulkUnitPrice = payloadData.TruckingFee
    payloadData.CalculateByWeight = getValue(payloadData.CalculateByWeight);
    payloadData.DepartureDate =
      payloadData?.DepartureDateJoiningTruckingPlan ??
      payloadData.DepartureDate;
    let action = null;
    if (payloadData.Id) {
      action = this.props.updateDriverPlan(payloadData);
    } else {
      action = this.props.createDriverPlan(payloadData);
    }
    // const consignmentData = {
    //   ...payloadData.Consignment,
    //   VesselNo: payloadData?.VesselNo ?? '',
    //   ConsignmentContainer:
    //     payloadData && payloadData.ConsignmentContainers && payloadData.ConsignmentContainers.length > 0
    //       ? payloadData?.ConsignmentContainers ?? [{}]
    //       : [{}]
    // };
    Promise.all([this.props.updateDriverPlan(payloadData)])
      .then((res) => {
        this.onClickCloseEditModal();
        const pageNo = this.props.pagination.pageNo;
        this.onSearch(pageNo);
        this.toastSuccess(this.props.editAlertMessage);
      })
      .catch((err) => {
        this.toastError(this.props.editAlertMessage);
      });
  };

  onSubmitAddCar = (values) => {
    const payload = this.getAddCarPayload(values);
    this.props
      .createVehicleDriver(payload)
      .then((res) => {
        this.props.setCloseAddCarModal();

        const updatingInfo = this.getUpdatingInfo(res); //Contain list of (key -> updatedValue) information
        this.updateVehicleAndEmployeeOptions().then((res1) => {
          this.updateInfo(updatingInfo);
        });
      })
      .catch((err) => {
        this.toastError();
      });
  };

  getAddCarPayload(values) {
    const payload = { ...values };
    payload.TransportCompanyId = getValue(payload.TransportCompanyId);
    payload.DriverFirstName = payload.DriverFirstName
      ? payload.DriverFirstName
      : null;
    payload.DriverLastName = payload.DriverLastName
      ? payload.DriverLastName
      : null;
    payload.DriverPhoneNumber = payload.DriverPhoneNumber
      ? payload.DriverPhoneNumber
      : null;
    return payload;
  }

  updateInfo = (updatedInfo) => {
    const { isOpenAddDriverCostModal, isOpenUpdateModal } = this.props;
    let screen = null;
    if (isOpenAddDriverCostModal) {
      screen = DRIVER_PLAN_COST_FORM_NAME;
    } else if (isOpenUpdateModal) {
      screen = "EditDriverPlan";
    }
    if (screen) {
      Object.keys(updatedInfo).forEach((field) =>
        this.props.change(screen, field, updatedInfo[field]),
      );
    }
  };

  updateVehicleAndEmployeeOptions() {
    const {
      addingFormData: {
        JoiningTruckingPlanId,
        TransportCompanyId,
        GroupCarsId,
        // TruckingDate = moment().format('YYYY-MM-DD'),
        DepartureDate,
      },
    } = this.props;
    const TransportCompanyIdValue = getValue(TransportCompanyId);
    const carFilters = {
      transportCompanyID: TransportCompanyIdValue,
      departmentsID: getValue(GroupCarsId),
      truckingDate:
        DepartureDate?.slice(0, 10) ?? moment().format("YYYY-MM-DD"),
    };
    const filterUsedVehicled = !isNull(JoiningTruckingPlanId);
    return Promise.allSettled([
      this.props.getVehiclesByDepartment(carFilters, filterUsedVehicled),
      this.props.getEmployeesByTransportCompanyID(TransportCompanyIdValue),
    ]);
  }

  getUpdatingInfo(response) {
    const newCarId = response.action.payload.data?.data?.Id ?? null;
    const newDriverId = response.action.payload.data?.data?.Driver?.Id ?? null;
    const newAssistantDriverId =
      response.action.payload.data?.data?.AssistantDriver?.Id ?? null;
    const newDriverPhoneNumber =
      response.action.payload.data?.data?.Driver?.PhoneNumber ?? null;
    const newAssistantDriverPhoneNumber =
      response.action.payload.data?.data?.AssistantDriver?.PhoneNumber ?? null;
    const assistantDriverIsNotInput =
      !newAssistantDriverId || newAssistantDriverId === newDriverId;
    const updatingInfo = {
      TractorTrailerId: newCarId,
      EmployeeId: newDriverId,
      driverPhone: newDriverPhoneNumber,
      AssistantDriverId: assistantDriverIsNotInput
        ? null
        : newAssistantDriverId,
      assistantDriverPhone: assistantDriverIsNotInput
        ? null
        : newAssistantDriverPhoneNumber,
    };
    return updatingInfo;
  }

  onClickOpenTemplateModal = (values) => {
    const defaultValue = this.getDefaultTemplateValue(values);
    // set value for props.templateData
    this.props.setOpenTemplateModal(defaultValue);
  };

  getDefaultTemplateValue(values) {
    const defaultValue = {};
    Object.keys(MAPPING_FIELD_VALUES).forEach((field) => {
      const formField = Array.isArray(MAPPING_FIELD_VALUES[field].name)
        ? (MAPPING_FIELD_VALUES[field]?.name[0] ?? null)
        : MAPPING_FIELD_VALUES[field]?.name;
      const formFieldFunc = MAPPING_FIELD_VALUES[field].func;
      defaultValue[field] = formFieldFunc(values[formField]);
    });
    defaultValue["FromPlaceId"] = getValue(
      values?.Routes?.[0].StartingPointId ?? null,
    );
    defaultValue["ToPlaceId"] = getValue(
      values?.Routes?.[0].DestinationId ?? null,
    );
    defaultValue["Name"] = values.TemplateId?.Name ?? "";
    defaultValue["Code"] = values.TemplateId?.Code ?? "";
    defaultValue["Abbr"] = values.TemplateId?.Abbr ?? "";
    return defaultValue;
  }

  onClickCloseTemplateModal = () => {
    this.props.setCloseTemplateModal();
  };

  getDriverPlanTemplavePayload(values) {
    const payload = { ...values };
    const NUMBER_FIELDS = ["RealPrice", "TravelFee", "OutRentPrice", "OilNorm"];
    const SELECT_FIELDS = ["TranporterCompanyId"];
    convertValue(values, payload, NUMBER_FIELDS, numberOf);
    convertValue(values, payload, SELECT_FIELDS, getValue);
    return payload;
  }

  onHandleSubmitTemplate = (values) => {
    const payload = this.getDriverPlanTemplavePayload(values);
    this.props
      .upsertDriverPlanTemplate(payload)
      .then((successResponse) => {
        this.toastSuccess(this.props.templateAlertMessage);
        this.onClickCloseTemplateModal();
      })
      .catch((errorResponse) => {
        this.toastError(this.props.templateAlertMessage);
      });
  };

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, DRIVER_PLAN_COST_NOTIFICATION_TOAST);
  };

  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, DRIVER_PLAN_COST_NOTIFICATION_TOAST);
  };

  onHandleCloseSetupDialogModal = () => {
    this.props.setCloseSetupDialogModal();
  };

  onHandleOpenSetupDialogModal = () => {
    this.props.setOpenSetupDialogModal();
  };

  copyRecord(record) {
    const DELETE_FIELDS = [
      "DriverPlanCode",
      "Consignment",
      "ConsignmentId",
      "Id",
    ];
    // const Distance = record.TruckingPlanGroups.map((plan) => plan.Routes[0]?.Distance);
    // const TotalDistance = Distance.reduce((sum, dis) => sum + dis, 0);
    // const commonInfo = record.TruckingPlanGroups[0];
    // const TruckingPlanGroup = record.TruckingPlanGroups;
    // const copiedRecord = {
    //   ...commonInfo,
    //   TruckingPlanGroup,
    //   Distance: TotalDistance
    // };

    const Record = this.processDataPreEdit(record);

    DELETE_FIELDS.forEach((field) => (Record[field] = null));
    Record.TruckingPlanGroup.forEach((plan) => {
      DELETE_FIELDS.forEach((field) => (plan[field] = null));
    });

    return Record;
  }

  handleClickContextMenu = (event, action) => {
    const {
      type,
      payload: { recordId, index },
    } = action;
    const record = this.props.driverPlans.find((item) => item.Id === recordId);
    if (type === DRIVER_PLAN_CONTEXT_MENU.EDIT) {
      // const Distance = record.TruckingPlanGroups.map((plan) => plan.Routes[0]?.Distance);
      // const TotalDistance = Distance.reduce((sum, dis) => sum + dis, 0);
      // const RecordEdit = {
      //   ...record.TruckingPlanGroups[0],
      //   TruckingPlanGroup: record.TruckingPlanGroups,
      //   Distance: TotalDistance,
      //   Id: record.Id
      // };
      this.onClickOpenDriverPlanCostAddingModal(record);
      // this.onClickOpenEditModal(record);
    } else if (type === DRIVER_PLAN_CONTEXT_MENU.DELETE) {
      let isAgreed = window.confirm("Bạn có chắc muốn xóa dòng này không?");
      if (isAgreed) {
        this.onClickDelete(record);
      }
    } else if (type === DRIVER_PLAN_CONTEXT_MENU.COPY) {
      // const copiedRecord = record
      const Record = this.copyRecord(record);
      this.onClickOpenDriverPlanCostAddingModal(Record);
    }
  };

  // exportExel = () => {
  //   downloadExcel(
  //     `${SCREEN_NAME.DRIVER_PLAN_COST_LUONG_GA.key}TableData`,
  //     `${SCREEN_NAME.DRIVER_PLAN_COST_LUONG_GA.value}.xlsx`,
  //     'Data',
  //     this.props.displayColumns,
  //     'Chi tiết kế hoạch điều xe ghép',
  //     this.props.dataItems
  //   );
  // };

  exportExel = (
    SearchMode = this.props.searchFormData.modeSearchDate,
    DateRange = this.props.searchFormData.TruckingDateRange,
  ) => {
    const payload = this.getSearchPayload(SearchMode, DateRange);
    const page = 1;
    const pageSize = 500;
    const params = { ...payload, page, pageSize };
    const resultAll = GetAllDataDowload(
      params,
      this.props?.searchDriverPlanCostPerPageNewAll,
    ).then((res) => {
      this.props
        .exportExcel({
          data: this.mapDriverPlan(res),
          displayColumnInfos: this.props.displayColumns,
          sheetName: `${SCREEN_NAME.DRIVER_PLAN_COST_LUONG_GA.value}`,
          title: `${SCREEN_NAME.DRIVER_PLAN_COST_LUONG_GA.value}`,
          companyInfo: this.props.dataItems,
          formulas: this.state.aggregations.reduce(
            (a, v) => ({ ...a, [v]: "sum" }),
            {},
          ),
        })
        .then(() => {
          this.setState({ disableExcel: false });
        });
    });
  };

  // createPdfColumnsDataSet(displayColumnsHierachy) {
  //   return displayColumnsHierachy.map((displayColumns) => {
  //     return displayColumns.map((column, index) => {
  //       const span = {};
  //       if (column.colSpan) {
  //         span.colSpan = column.colSpan;
  //       }
  //       if (column.rowSpan) {
  //         span.rowSpan = column.rowSpan;
  //       }
  //       return {
  //         text: column.label,
  //         alignment: 'center',
  //         width: { wpx: column.Size },
  //         ...span
  //       };
  //     });
  //   });
  // }

  // createPdfDataDataSet(displayColumnInfos, reports) {
  //   let data = [[]];
  //   const mapReport = null;
  //   if (reports && reports.length > 0) {
  //     const { pageNo, pageSize } = this.props.pagination;
  //     const exportReports = reports.map((report, index) => ({
  //       ...report,
  //       STT: (pageNo - 1) * pageSize + index + 1
  //     }));
  //     data = createPdfTableData(displayColumnInfos, exportReports, mapReport);
  //   } else {
  //     data = [displayColumnInfos.map((column) => '')];
  //   }
  //   return data;
  // }
  createDocDefinition() {
    let { dataItems } = this.props;
    // const table = htmlToPdfMake(
    //   document.getElementById(`${SCREEN_NAME.DRIVER_PLAN_COST_LUONG_GA.key}TableData`).outerHTML,

    // );
    const defaultStyles = {
      PageType: { pageSize: "A3", pageOrientation: "landscape" },
      th: {
        bold: true,
        fillColor: "#EEEEEE",
        color: "black",
        background: "#EEEEEE",
      },
      table: { fontSize: 7 },
    };
    const size = "auto";
    const table = createTableDocToPdfCustomer(
      `${SCREEN_NAME.DRIVER_PLAN_COST_LUONG_GA.key}TableData`,
      defaultStyles,
      size,
    );
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        { text: "THÔNG TIN KẾ HOẠCH ĐIỀU XE GHÉP", style: "header" },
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
    const docDefinition = this.createDocDefinition();
    // const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(`Kế hoạch điều xe ghép_ ${moment().format("DD-MM-YYYY")}.pdf`);
  };

  getDriverPlanModels(rows) {
    // console.log('getDriverPlanModels START', rows);
    const fieldDefinitions = rows[DRIVER_PLAN_COST_EXCEL_FIELD_DEF_INDEX];
    const rawDriverPlans = rows.slice(
      DRIVER_PLAN_COST_EXCEL_FIELD_DEF_INDEX + 1,
    );
    const driverPlans = rawDriverPlans
      .filter((rawDriverPlan) =>
        rawDriverPlan.some((item) => !isNullOrEmpty(item)),
      )
      .map((rawDriverPlan) => {
        const driverPlan = {};
        rawDriverPlan.forEach((item, index) => {
          const field = fieldDefinitions[index];
          driverPlan[field] = item;
        });
        return driverPlan;
      });
    // console.log('getDriverPlanModels END', driverPlans);
    return driverPlans;
  }

  assertExcelModelRequiredSettingField(
    field,
    driverPlanModel,
    setting,
    modelErrors,
  ) {
    // console.log('assertExcelModelRequiredSettingField START', field, driverPlanModel, setting, modelErrors);
    const fieldValue = driverPlanModel[field];
    const settingValue = setting[field];
    let assertFunc = null;
    if (settingValue === NULL) {
      assertFunc = (value) => isNullOrEmpty(value);
    } else if (settingValue === NOT_NULL) {
      assertFunc = (value) => !isNullOrEmpty(value);
    } else {
      assertFunc = (value) => value === settingValue;
    }
    const assertResult = assertFunc(fieldValue);
    if (!assertResult) {
      // Nếu giá trị trong field không valid thì lấy set mesage cho object modelErrors
      modelErrors[field] = `Trường ${field} phải có giá trị`;
    }
    // console.log('assertExcelModelRequiredSettingField END', assertResult);
    return assertResult;
  }

  assertExcelModelRequiredSetting(driverPlanModel, setting, modelErrors) {
    // console.log('assertExcelModelRequiredSetting START', driverPlanModel, setting, modelErrors);
    const fields = Object.keys(setting);
    if (fields.length === 0) return true;
    const conditionField = fields[0];
    const resultFields = fields.slice(1);
    const condition = this.assertExcelModelRequiredSettingField(
      conditionField,
      driverPlanModel,
      setting,
      {},
    );
    let result = true;
    if (condition) {
      result = resultFields.every((field) => {
        const fieldIsValid = this.assertExcelModelRequiredSettingField(
          field,
          driverPlanModel,
          setting,
          modelErrors,
        );
        return fieldIsValid;
      });
    }
    // console.log('assertExcelModelRequiredSetting END', result);
    return result;
  }

  validateModelFieldRequired(driverPlanModel, modelErrors) {
    // console.log('validateModelFieldRequired START', driverPlanModel, modelErrors);
    const modelIsValid = DRIVER_PLAN_COST_EXCEL_REQUIRED_SETTINGS.some(
      (setting) =>
        this.assertExcelModelRequiredSetting(
          driverPlanModel,
          setting,
          modelErrors,
        ),
    );
    // console.log('validateModelFieldRequired END', modelIsValid);
    return modelIsValid;
  }

  assertExcelModelExistedSetting(driverPlanModel, field, modelErrors) {
    // console.log('assertExcelModelExistedSetting START', driverPlanModel, field, modelErrors);
    const fieldObject = this.findFieldObject(field, driverPlanModel);
    let assertResult = true;
    if (!isNull(driverPlanModel[field]) && isNullOrEmpty(fieldObject)) {
      modelErrors[field] =
        `Trường ${field} (=${driverPlanModel[field]}) không tìm thấy trong CSDL`;
      assertResult = false;
    }
    // console.log('assertExcelModelExistedSetting END', assertResult);
    return assertResult;
  }

  validateModelFieldExisted(driverPlanModel, modelErrors) {
    // console.log('validateModelFieldExisted START', driverPlanModel, modelErrors);
    const modelIsValid = Object.keys(
      DRIVER_PLAN_COST_EXCEL_SELECT_FIELDS,
    ).every((field) =>
      this.assertExcelModelExistedSetting(driverPlanModel, field, modelErrors),
    );
    // console.log('validateModelFieldExisted END', modelIsValid);
    return modelIsValid;
  }

  validateModel(driverPlanModel) {
    // console.log('validateModel START', driverPlanModel);
    const modelErrors = {};
    const validInRequired = this.validateModelFieldRequired(
      driverPlanModel,
      modelErrors,
    );
    if (validInRequired) {
      // const valueHasExisted =
      this.validateModelFieldExisted(driverPlanModel, modelErrors);
    }
    // console.log('validateModel END', driverPlanModel, modelErrors);
    return modelErrors;
  }

  validateModels(driverPlanModels) {
    // console.log('validateModels START', driverPlanModels);
    const errors = [];
    driverPlanModels.forEach((driverPlanModel, index) => {
      const modelErrors = this.validateModel(driverPlanModel);
      if (modelErrors && Object.keys(modelErrors).length !== 0) {
        const error = {
          row: index,
          modelErrors,
        };
        errors.push(error);
      }
    });
    // console.log('validateModels END', errors);
    return errors;
  }

  convertErrorsToString(errors) {
    // console.log('convertErrorsToString START', errors);
    const message = JSON.stringify(errors);
    // console.log('convertErrorsToString END', message);
    return message;
  }

  showErrors(errors) {
    // console.log('showErrors START', errors);
    const message = this.convertErrorsToString(errors);
    // console.log('showErrors END', message);
    alert(message);
  }

  findFieldObject(driverPlanModelField, driverPlanModel) {
    // console.log('findFieldObject START', driverPlanModelField, driverPlanModel);
    const driverPlanModelFieldSetting =
      DRIVER_PLAN_COST_EXCEL_SELECT_FIELDS[driverPlanModelField];
    const optionsName = driverPlanModelFieldSetting.options;
    const optionsMappingField = driverPlanModelFieldSetting.optionField;
    const options = this.props.options[optionsName];
    // console.log('options', deepCopy(options));
    const model = options.find(
      (option) =>
        option[optionsMappingField] === driverPlanModel[driverPlanModelField],
    );
    // console.log('findFieldObject END', model);
    return model;
  }

  createDriverPlanImportingPayload(driverPlanModel) {
    // console.log('createDriverPlanImportingPayload START', driverPlanModel);
    const result = { ...driverPlanModel };
    Object.keys(DRIVER_PLAN_COST_EXCEL_SELECT_FIELDS_MAPPING).forEach(
      (resultField) => {
        const driverPlanModelField =
          DRIVER_PLAN_COST_EXCEL_SELECT_FIELDS_MAPPING[resultField];
        const fieldObject = this.findFieldObject(
          driverPlanModelField,
          driverPlanModel,
        );
        const fieldValue = getValue(fieldObject);
        result[resultField] = fieldValue;
      },
    );
    result.TransportCompany = this.findFieldObject(
      "TransportCompany",
      driverPlanModel,
    );
    result.TractorTrailer = this.findFieldObject(
      "TractorTrailer",
      driverPlanModel,
    );
    result.ReceiveStatus = this.findFieldObject(
      "ReceiveStatus",
      driverPlanModel,
    );
    result.TruckingType = this.findFieldObject("TruckingType", driverPlanModel);
    result.RouteExtensions = [
      {
        StartingPointId: result.StartingPointId,
        DestinationId: result.DestinationId,
        IsLoad: true,
        Distance: 0,
      },
      {
        DestinationId: result.StartingPointId,
        StartingPointId: result.DestinationId,
        IsLoad: false,
        Distance: 0,
      },
    ];
    // set ngày điều xe(TruckingDate) = current datetime to avoid double submit bug
    result.TruckingDate = moment().format("YYYY-MM-DDTHH:mm:ss.SSS");
    // console.log('createDriverPlanImportingPayload END', result);
    delete result.StartingPoint;
    delete result.Destination;
    return result;
  }

  createDriverPlanImportingPayloads(driverPlanModels) {
    // console.log('createDriverPlanImportingPayloads START', driverPlanModels);
    const result = driverPlanModels.map((driverPlanModel) =>
      this.createDriverPlanImportingPayload(driverPlanModel),
    );
    // console.log('createDriverPlanImportingPayloads END', result);
    return result;
  }

  handleDriverPlanImporting(payloads) {
    return new Promise((resolve, reject) => {
      // console.log('handleDriverPlanImporting START', payloads);
      if (payloads.length === 0) {
        reject();
        this.toastError("Dữ liệu trống.");
      } else {
        Promise.allSettled(
          payloads.map((payload) => this.props.createDriverPlanCost(payload)),
        )
          .then((responses) => {
            const hasFulfilled = responses.every(
              (response) => response.status === "fulfilled",
            );
            if (hasFulfilled) {
              resolve(responses);
              this.toastSuccess("Đã thêm thành công dữ liệu");
            } else {
              reject(responses);
              // console.error('ERR:', responses);
              this.toastError("Có lỗi, không thể thêm dữ liệu");
            }
          })
          .catch((err) => {
            reject(err);
            // console.error('ERR:', err);
            this.toastError("Có lỗi, không thể thêm dữ liệu");
          });
      }
      // console.log('handleDriverPlanImporting END');
    });
  }

  handleImportDriverPlanExcel = (rows) => {
    // console.log('handleImportDriverPlanExcel START', rows);
    const driverPlanModels = this.getDriverPlanModels(rows);
    const errors = this.validateModels(driverPlanModels);
    let promise = null;
    if (errors.length > 0) {
      this.showErrors(errors);
      // console.log('handleImportDriverPlanExcel END');
      promise = Promise.reject(errors);
    } else {
      const payloads = this.createDriverPlanImportingPayloads(driverPlanModels);
      // console.log('handleImportDriverPlanExcel END');
      promise = this.handleDriverPlanImporting(payloads);
    }
    return promise;
  };

  onChangeUploadFile = (file) => {
    return new Promise((resolve, reject) => {
      readXlsxFile(file).then((rows) => {
        this.handleImportDriverPlanExcel(rows)
          .then((responses) => {
            this.onSearch(1);
            resolve(responses);
          })
          .catch((err) => reject(err));
      });
    });
  };

  //#endregion

  //#region render START
  renderAlert() {
    return (
      <React.Fragment>
        <ToastContainer
          enableMultiContainer={false}
          containerId={DRIVER_PLAN_COST_NOTIFICATION_TOAST}
          position={toast.POSITION.TOP_CENTER}
        />
      </React.Fragment>
    );
  }
  onPrintDriverPlan = (payload) => {
    if (payload.typePrint) {
      const { itemPrint, dataRoute } = this.state;
      const { dataItems, itemTruckingPlanCommand, moocs } = this.props;
      const docDefinition = createDocDefinitionDriverPlan(
        itemPrint,
        dataItems,
        moocs,
        payload,
        itemTruckingPlanCommand,
        dataRoute,
      );
      pdfMake.createPdf(docDefinition).print();
      this.setState({ isPrint: false });
    } else {
      payload.ChargeNorm = convertToNumber(payload.ChargeNorm);
      payload.OilNormMore = convertToNumber(payload.OilNormMore);
      this.props
        .updateInfoVAT(payload)
        .then(() => {
          this.setState({ isPrint: false });
          toast.info("Cập nhật dữ liệu thành công", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        })
        .catch((err) => {
          toast.error("Đã xảy ra lỗi", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        });
    }
  };

  onClickOpenPrintPdf = (item) => {
    const dataRoute = [];
    this.props.getTruckingPlanCommand(item.Id);
    (item.Routes || []).forEach((itemRoute) => {
      const startingPointId =
        itemRoute?.StartingPoint?.RelatedAddressId || itemRoute.StartingPointId;
      const destinationId =
        itemRoute?.Destination?.RelatedAddressId || itemRoute.DestinationId;
      const RelatedAddressId =
        itemRoute?.StartingPoint?.RelatedAddressId ||
        itemRoute?.Destination?.RelatedAddressId;
      if (RelatedAddressId) {
        const isMatching = true;
        this.props
          .actionGetRouteByStartAndEnd(
            startingPointId,
            destinationId,
            isMatching,
          )
          .then((res) => {
            const data = res.action.payload.data.data;
            if (data) {
              dataRoute.push(data);
            }
          });
      } else {
        dataRoute.push(itemRoute);
      }
    });
    this.setState({
      dataRoute,
      isPrint: true,
      itemPrint: item,
    });
  };

  onClickClosePrintModal = () => {
    this.setState({
      isPrint: !this.state.isPrint,
    });
  };

  onHandleSubmitEditStatus(payload) {
    this.props
      .updatetruckingStatus({
        Id: payload.Id,
        TrunckingStatusId: getValue(payload.TrunckingStatusId),
      })
      .then((res) => {
        this.handleCloseModalEditStatus();
        this.onSearch(1);
        this.toastSuccess();
      })
      .catch((err) => {
        this.toastError();
      });
  }

  onChangePageSize = (value) => {
    const pageSize = Number(value);
    this.setState({ pageSize });
    this.onSearch(1, undefined, undefined, pageSize);
  };

  renderPrintDriverPlanModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isPrint}
                toggle={() => this.onClickClosePrintModal()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickClosePrintModal()}>
                  Chọn loại lệnh điều xe
                </ModalHeader>
                <ModalBody>
                  <PrintDriverPlan
                    moocs={this.props.moocs}
                    // record = {this.state.itemPrint}
                    handleCloseModal={() => this.onClickClosePrintModal()}
                    onHandleSubmit={(payload) =>
                      this.onPrintDriverPlan(payload)
                    }
                    defaultValue={this.state.itemPrint}
                  />
                  {/* {PrintDriverPlan()} */}
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }
  renderActions = (item) => {
    const statusIsDelivered =
      item.TrunckingStatusId === TRUCKING_STATUS.DA_GIAO_HANG;
    const statusIsReturnYard =
      item.TrunckingStatusId === TRUCKING_STATUS.VE_BAI;
    const isDisableBtnEdit = statusIsDelivered || statusIsReturnYard;
    return (
      <Fragment>
        {/* <Button
          className="button-action mr-1"
          onClick={(event) => this.onClickOpenPrintPdf(item)}
          color="secondary"
          disabled={!item.TractorTrailerId}
        >
          {' '}
          <i className="fa fa-print" aria-hidden="true" style={{ color: 'black' }}></i>
        </Button> */}
        <Button
          className="button-action mr-1"
          onClick={() => this.onClickOpenDriverPlanCostAddingModal(item)}
          color="warning"
          disabled={isDisableBtnEdit}
        >
          <i className="fa fa-edit" aria-hidden="true"></i>{" "}
        </Button>

        <DeletePopConfirm
          onOk={() => this.onClickDelete(item)}
          onCancel={() => {}}
          button={{
            color: "danger",
          }}
          confirmTitle={"Thông báo"}
          okText={"Xóa"}
          cancelText={"Hủy"}
          okIcon={"fa fa-check"}
          cancelIcon={"fa fa-times"}
          className="button-action"
        />
      </Fragment>
    );
  };

  renderListHeader() {
    return (
      <div>
        <Row>
          <Col md="7" xs="7">
            <HeaderCardTitleAndZoom
              title={SCREEN_NAME.DRIVER_PLAN_COST_LUONG_GA.value}
            />
          </Col>
          <Col md="5" xs="5">
            <div className="d-flex" style={{ float: "right" }}>
              <CustomBtn
                onHandleClick={() => {
                  this.exportExel();
                }}
              />

              <Tooltip title="Pdf">
                <Button
                  className="second-btn"
                  onClick={(event) => this.onClickDownloadPdf()}
                  disabled={this.props.driverPlans ? false : true}
                >
                  <FilePdfOutlined style={{ color: "red" }}/>
                </Button>
              </Tooltip>
              <Tooltip title="Cài đặt">
                <Button
                  className="second-btn"
                  onClick={this.onHandleOpenSetupDialogModal}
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

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.props.isShowSetupModal}
          screenName={SCREEN_NAME.DRIVER_PLAN_COST_LUONG_GA.key}
          handleCloseModal={() => this.onHandleCloseSetupDialogModal()}
        />
      </div>
    );
  }
  handleKeyUp = (e) => {
    if (e.key === "Enter") {
      this.onClickSearch();
    }
  };
  renderHeaderTable() {
    return (
      <DriverPlanCostListSearch
        onClickSearch={this.onClickSearch}
        onClickOpenDriverPlanCostAddingModal={
          this.onClickOpenDriverPlanCostAddingModal
        }
        onClickOpenImportExcelModal={this.onClickOpenImportExcelModal}
        onChangeUploadFile={this.onChangeUploadFile}
        handleKeyUp={this.handleKeyUp}
        onChangePage={this.handleOnChangePage}
        onSearch={(...rest) => this.onSearch(...rest)}
      />
    );
  }

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className="header-table-actions-and-paging">
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.handleOnChangePage(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.handleOnChangePage(page, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  renderTableContent() {
    const { driverPlans, pagination, driverPlansLoading, displayColumns } =
      this.props;
    const mappedDriverPlans = this.mapDriverPlan(driverPlans, pagination);
    const loading = this.state.isLoading || driverPlansLoading;

    return (
      <DriverPlanCostTable
        aggregations={this.state.aggregations}
        displayColumns={displayColumns}
        driverPlans={mappedDriverPlans}
        pagination={pagination}
        loading={loading}
        handleOnChangePage={this.handleOnChangePage}
        handleClickContextMenu={this.handleClickContextMenu}
        onChangePageSize={this.onChangePageSize}
      />
    );
  }

  renderEditModal() {
    const { isOpenUpdateModal, updatingDriverPlan } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={isOpenUpdateModal}
                toggle={() => this.onClickCloseEditModal()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseEditModal()}>
                  Sửa kế hoạch điều xe
                </ModalHeader>
                <ModalBody>
                  <EditDriverPlan
                    defaultValue={updatingDriverPlan}
                    onSubmitEdit={this.onSubmitEdit}
                    onCloseModal={() => this.onClickCloseEditModal()}
                    onClickAddCar={(transportId, fromScreen) =>
                      this.onClickOpenAddCarModal(transportId, fromScreen)
                    }
                    editType="update"
                    screenName={SCREEN_NAME.DRIVER_PLAN_COST_LUONG_GA.key}
                    screenType={this.state.screenType}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderAddCarModal() {
    const {
      addCarData: { fromScreen, transportId },
      isOpenAddCarModal,
    } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={isOpenAddCarModal}
                toggle={() => this.onClickCloseAddCarModal()}
                className={"modal-primary modal-lg "}
              >
                <ModalHeader toggle={() => this.onClickCloseAddCarModal()}>
                  Thêm xe
                </ModalHeader>
                <ModalBody>
                  <AddCar
                    formData={this.state.editData}
                    transportId={transportId}
                    onSubmitEdit={(payload) => this.onSubmitAddCar(payload)}
                    onCloseModal={() => this.onClickCloseAddCarModal()}
                    fromScreen={fromScreen}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderDriverPlanAddingModal() {
    const { isOpenAddDriverCostModal, addingDriverPlan } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={isOpenAddDriverCostModal}
                toggle={() => this.onClickCloseDriverPlanCostAddingModal()}
                className={"modal-primary modal-lg driver-plan-modal"}
              >
                <ModalHeader
                  toggle={() => this.onClickCloseDriverPlanCostAddingModal()}
                >
                  {addingDriverPlan?.Id
                    ? "Cập nhật điều xe ghép"
                    : "Thêm điều xe ghép"}
                </ModalHeader>
                <ModalBody>
                  <DriverPlanCostFormContainer
                    onCloseModal={this.onClickCloseDriverPlanCostAddingModal}
                    onHandleSubmit={this.onHandleSubmitAddDriverPlanCost}
                    onOpenTemplateModal={this.onClickOpenTemplateModal}
                    consignmentGoodTypes={this.props.consignmentGoodTypes}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderTemplateModal() {
    const { templateData, isOpenTemplateModal } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={isOpenTemplateModal}
                toggle={() => this.onClickCloseTemplateModal()}
                className={"modal-primary modal-lg "}
              >
                <ModalHeader toggle={() => this.onClickCloseTemplateModal()}>
                  Lưu mẫu
                </ModalHeader>
                <ModalBody>
                  <TemplateForm
                    defaultValue={templateData}
                    onHandleSubmit={(payload) =>
                      this.onHandleSubmitTemplate(payload)
                    }
                    onCloseModal={() => this.onClickCloseTemplateModal()}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderEditStatusModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModalEditStatus}
                toggle={() => this.handleOpenModalEditStatus()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModalEditStatus()}>
                  Cập nhật trạng thái điều xe
                </ModalHeader>
                <ModalBody>
                  <EditStatus
                    defaultValue={this.state.modalUD}
                    handleCloseModal={() => this.handleCloseModalEditStatus()}
                    onHandleSubmit={(payload) =>
                      this.onHandleSubmitEditStatus(payload)
                    }
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  render() {
    return (
      <div>
        {this.renderAlert()}
        <Row>
          <Col xl={12}>
            <Card className={styleWithCard()}>
              <div>
                <CardHeader>{this.renderListHeader()}</CardHeader>
              </div>
              <CardBody>
                <div>
                  {/* header table */}
                  {this.renderHeaderTable()}
                </div>

                {/* content table */}
                {this.renderTableContent()}
                {this.renderPagination()}

                {/* render edit modal */}
                {this.renderEditModal()}

                {/* render add driver plan modal */}
                {this.renderDriverPlanAddingModal()}

                {/* render add car modal */}
                {this.renderAddCarModal()}

                {/* render add car modal */}
                {this.renderTemplateModal()}
                {/* setup */}
                {this.renderSetupDialog()}
                {this.renderPrintDriverPlanModal()}
                {this.renderEditStatusModal()}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
  //#endregion
}

const DRIVERPLAN_COST_SETTINGs = {
  trunkingStatusTxt: {
    bodyClassName: "text-center",
  },
};

function getVehicleOptions(originalVehicles) {
  const vehicleOptions = normalizeToOptions(originalVehicles, (item) =>
    combinePlateNo(item),
  );
  return vehicleOptions;
}

const mapStateToProps = (state) => {
  const searchFormData = retrieveFormValues(
    state,
    DRIVER_PLAN_COST_SEARCH_FORM_NAME,
  );
  const addingFormData = retrieveFormValues(state, DRIVER_PLAN_COST_FORM_NAME);
  const alertMessage =
    state.driverPlanCostStore?.alertMessage ||
    state.setupDialogStore?.alertMessage ||
    state.vehicleInfoStore?.msg ||
    state.driverPlanStore?.msg;

  const editAlertMessage = state.driverPlanStore?.msg;
  const templateAlertMessage = state.templateStore?.alertMessage;
  let consignmentGoodTypes = state.goodsTypeStore.consignmentGoodsType.map(
    (item) => {
      return {
        ...item,
        value: item.Id,
        label: item.ConsignmentGoodsType,
      };
    },
  );
  return {
    ...state.driverPlanCostStore,
    templateData: state.driverPlanCostStore.templateData,
    alertMessage,
    editAlertMessage,
    templateAlertMessage,
    displayColumns: addProperty(
      state.setupDialogStore.displayColumns,
      DRIVERPLAN_COST_SETTINGs,
    ),
    displayColumnInfos: state.setupDialogStore.displayColumnInfos,
    searchFormData,
    addingFormData,
    isShowSetupModal: state.setupDialogStore.isShowSetupModal,
    goodCategories: normalizeToOptions(
      state.customerStore?.goods?.data ?? [],
      "GoodsCategoryName",
    ),
    dataItems: state.settingInfoStore.dataItems,
    moocs: state.moocStore.moocData.data,
    options: {
      consignments: normalizeToOptions(
        state.orderManagementStore?.input?.data ?? [],
        "ConsignmentCode",
      ),
      customers: normalizeToOptions(
        state.customerStore?.allCustomersByType?.data ?? [],
        "CustomerName",
      ),
      goodCategories: normalizeToOptions(
        state.customerStore?.goods?.data ?? [],
        "GoodsCategoryName",
      ),
      statuses: normalizeToOptions(
        state.statusInfoStore?.statusInfoDriverPlan?.data ?? [],
        "StatusName",
      ),
      receiveStatuses: normalizeToOptions(
        state.statusInfoStore?.receiveStatuses,
        "StatusName",
      ),
      transportCompanies: normalizeToOptions(
        state.transportCompanyStore?.transportCompany?.data ?? [],
        "CustomerName",
      ),
      departments: normalizeToOptions(
        state.departmentStore?.allData ?? [],
        "DepartmentName",
      ),
      allAddresses: normalizeToOptions(
        state.addressStore?.allAddresses,
        "Address",
      ),
      vehicles: getVehicleOptions(state.vehicleInfoStore?.allData?.data ?? []),
      moocs: normalizeToOptions(
        state.moocStore?.moocData?.data ?? [],
        "SemiTrailerNo",
      ),
      employees: normalizeToOptions(
        state.employeesReducer?.listAll ?? [],
        (item) => composeDriverName(item),
      ),
      dispatchedDriverPlans: normalizeToOptions(
        state.driverPlanCostStore?.dispatchedDriverPlans,
        "DriverPlanCode",
      ),
      truckingTypes: ODR_MNG_INPUT_TRUCKING_TYPE_OPTIONS,
      containers: normalizeToOptions(
        state.containerStore?.containersData?.data ?? [],
        "Abbr",
      ),
      typeMooc: normalizeToOptions(
        state?.moocStore?.typeMooc?.data ?? [],
        "SemiTrailerCategoryName",
      ),
    },
    consignmentGoodTypes,
  };
};

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    setOpenSetupDialogModal,
    setCloseSetupDialogModal,
    fetchSetupDialogColumns,
    searchDriverPlanCostPerPage,
    exportExcel,

    setOpenDriverPlanUpdateModal,
    setCloseDriverPlanUpdateModal,
    setOpenDriverPlanCostAddingModal,
    setCloseDriverPlanCostAddingModal,
    setOpenAddCarModal,
    setCloseAddCarModal,
    setOpenTemplateModal,
    setCloseTemplateModal,

    createDriverPlanCost,
    updateDriverPlan: actionUpdateDriverPlan,
    createDriverPlan: actionCreateDriverPlan,
    deleteDriverPlan: actionDeleteDriverPlanNew,
    createVehicleDriver: actionCreateVehicleDriver,
    getVehiclesByDepartment: actionFiltersCarByDepartment,
    getEmployeesByTransportCompanyID: actionGetEmployeesByTransportCompanyID,
    change,
    upsertDriverPlanTemplate,
    getAllGoodCategories: actionGetGoodCategory,

    getDispatchableContainers:
      actionGetCustomsClearanceCompletedByOrderManagementID,
    getOrderManagementByCustomsClearanceCompleted:
      actionGetOrderManagementByCustomsClearanceCompleted,
    getAllCustomers: actionGetAllCustomersByType,
    getStatusInfoOfDriverPlan: actionGetStatusInfoOfDriverPlan,
    getReceiveStatus,
    getAllTransportCompany: actionGetAllTransportCompany,
    getAllDepartment: actionGetAllDepartment,
    getAllVehicles: actionGetAllVehicles,
    fetchAllRouteAddresses,
    getAllEmployes,
    getAllContainers: actionGetAllContainers,

    getSettingInfoByGroupId,
    getAllMoocs: actionGetAllMoocs,
    getTruckingPlanCommand,
    updatetruckingStatus: updatetruckingStatus,
    updateInfoVAT,
    actionGetRouteByStartAndEnd,
    getTypeRomooc: getTypeRomooc,
    updateConsignmentInfoExtends: updateConsignmentInfoExtends,
    getConsignmentGoodsTypeById: actionGetConsignmentGoodsTypeById,
    createDriverPlanCostNew,
    searchDriverPlanCostPerPageNew,
    searchDriverPlanCostPerPageNewAll,
    updateDriverPlanCostNew,
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(DriverPlanCostList);

function formatData(data, fields, func) {
  if (!data) return data;
  if (Array.isArray(data) && func) {
    // process data for array
    data.forEach((item) => {
      fields.forEach((field) => (item[field] = func(item[field])));
    });
    return data;
  } else if (typeof data === "object" && func) {
    // process data for object
    fields.forEach((field) => (data[field] = func(data[field])));
    return data;
  }
}
