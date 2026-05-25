import React, { Component } from "react";
import { connect } from "react-redux";
import {
  actionGetAllConsignmentGoodsType,
  actionGetAllContainers,
  actionGetAllCustomersByType,
  actionGetAllTruckType,
  actionGetGoodCategory,
  actionGetOrderManagementByCustomsClearanceCompleted,
  actionUpdateManyTruckingPlan,
  actionUpdateOrderManagement,
  actionUpdateOrderManagementDailytrucking,
  actionUpdateTransportationPlanList,
  createCustomer,
  createDailyTransportPlan,
  creatPlan,
  creatPlanDailytrucking,
  deleteDailyTransportPlan,
  exportExcel,
  fetchDailyTransportPlans,
  fetchDailyTransportPlansAll,
  fetchDailyTransportPlansV2,
  fetchDailyTransportPlansV2All,
  fetchSetupDialogColumns,
  getEmployeesByPosition,
  getRouteAddessByPortCategory,
  getSettingInfoByGroupId,
  setCloseDailyTransportPlanModal,
  setCloseSetupDialogModal,
  setOpenDailyTransportPlanModal,
  setOpenSetupDialogModal,
  updateDailyTransportPlan,
  updateDailyTransportPlanInfo,
} from "actions";
import { actionCreateNotification } from "actions/notification";
import { downloadExcel } from "commons/exportUtils";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { normalizeInputToReadableString, numberOf } from "commons/MathUtils";
import {
  NOTIFICATION_WS_URLS,
  pushNotification,
} from "commons/notificationConfigUtils";
import {
  getValue,
  normalizeToOption,
  normalizeToOptions,
} from "commons/SelectUtils";
import {
  composeDriverName,
  createTableDocToPdfCustomer,
  dispatchFunctionMap,
  formatDateToDDMMYYHHmm,
  formatDateToHHmm,
  formmatDateToDDMMYYYYY,
  getCustomerAndAbbrName,
  getDistancePromise,
  isNull,
  isNullOrEmpty,
  renderHeaderReportPrint,
  retrieveFormValues,
} from "commons/utils";
import {
  CUSTOMER_TYPE,
  DEFAULT_VEHICLE_WEIGHT,
  JOB_POSITION,
  ORDER_MANAGEMENT_RETAIL,
  ORDER_MANAGEMENT_RETAIL_ID,
  SCREEN_NAME,
  TRUCKING_TYPE,
} from "const/common";
// Import custom utils
import { dataImg } from "file/logo-image";
import moment from "moment";
// Import custom components
import {
  DAILY_TRANSPORT_PLAN_LIST_NOTIFICATION_TOAST,
  DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME,
  DailyTransportPlanList,
  DailyTransportPlanTableRowButton,
} from "Pages/DailyTransportPlanManagement/components";
import { DRIVER_PLANS } from "Pages/DailyTransportPlanManagement/components/DailyTransportPlanList";
import {
  createFormPayload,
  createFormPayloadMultipleValues,
  getAddressPoint,
  getMultiplePointOfRoutes,
  getMultiplePointOfRoutesText,
  getPayloadCreateTrackingPlan,
  getPayloadUpdateContainer,
  getTotalWeightInput,
  initialDefaultRoute,
} from "Pages/DailyTransportPlanManagement/components/utils";
import { styleExportFile } from "Pages/DailyTransportPlanManagement/styles/columRenderFile";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import qs from "query-string";
import { change } from "redux-form";
import { toastError, toastInfo } from "views/renderToast";

//#region local constant
pdfMake.vfs = pdfFonts;
const SELECT_TYPE = {
  CUSTOMER: 1,
  PORTDEPOT: 2,
  SHIPPINGLINE: 3,
  GOODS_TYPES: 4,
  CONT_TYPE: 5,
  EXCECUTION_CUSTOM_BRANCH: 6,
  SUPERVISION_CUSTOMERE_BRANCH: 7,
  STATUS: 7,
};
const TAB_INFO = [
  { screenName: SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.key },
  { screenName: SCREEN_NAME.DAILY_TRANSPORT_PLAN_SHEDULE.key },
];
const CANCEL_TRUCKING_PLAN_ID = 35;

//#endregion

class DailyTransportPlanListContainer extends Component {
  //#region lifecycle START
  constructor(props) {
    super(props);
    this.state = {
      activeTab: 0,
      TruckingTypeId: 1,
      formType: null,
      allAddressesById: [],
      ConsignmentGoodsTypesById: {},
      disableExcel: false,
      isShowModalCreateMultiTrucking: false,
    };
  }
  componentDidMount() {
    const LinkConsignment = localStorage.getItem("LinkConsignment");
    if (LinkConsignment) {
      this.props.setOpenDailyTransportPlanModal({
        LinkConsignment: JSON.parse(LinkConsignment),
      });
      localStorage.removeItem("LinkConsignment");
    }
    Promise.allSettled([
      this.props.getSettingInfoByGroupId(2),
      this.props.fetchSetupDialogColumns(
        SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.key,
      ),
      this.setDefaultUrlParams(),
      this.props.actionGetAllTruckType(),
      this.props.actionGetAllContainers(),
      this.props.actionGetAllCustomersByType(CUSTOMER_TYPE.CUSTOMER),
      // this.props.actionGetOrderManagementByCustomsClearanceCompleted('', 25),
      this.props.actionGetGoodCategory(),
      this.props.getRouteAddessByPortCategory(""),
    ]).catch((err) => {
      const { alertMessage, settingDialogAlertMessage } = this.props;
      this.toastError(alertMessage || settingDialogAlertMessage);
    });
    this.props.getAllConsignmentGoodsType().then((res) => {
      const data = res?.value?.data?.data || [];
      const ConsignmentGoodsTypesById = {};
      data.forEach((item) => {
        ConsignmentGoodsTypesById[item.Id] = item;
      });
      this.setState({
        ConsignmentGoodsTypesById,
      });
    });
    this.props.getEmployeesByPosition(JOB_POSITION.CUS);
  }
  componentWillReceiveProps(nextProps) {
    if (this.props.allAddresses !== nextProps.allAddresses) {
      const allAddressesById = {};
      const allAddresses = nextProps.allAddresses;
      if (allAddresses.length) {
        allAddresses.forEach((item) => {
          allAddressesById[item.Id] = item;
        });
      }
      this.setState({
        allAddressesById,
      });
    }
  }
  //#endregion

  //#region logic START
  onHandleOpenSetupDialogModal = () => {
    this.props.setOpenSetupDialogModal();
  };

  onHandleCloseSetupDialogModal = () => {
    this.props.setCloseSetupDialogModal();
  };

  onClickSearch = () => {
    // this.props.change(DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME, 'TruckingDateRange', { startDate, endDate });
    setTimeout(() => {
      this.onSearch(1, this.props.pagination.pageSize, this.state.activeTab);
    }, 100);
  };

  onClickOpenFormModal = (item = {}, type) => {
    this.setState({ formType: type });
    this.props.setOpenDailyTransportPlanModal(item);
  };

  onClickCloseFormModal = () => {
    this.props.setCloseDailyTransportPlanModal();
  };

  onClickOpenFormCreateMultiTruckingModal = () => {
    this.setState({ isShowModalCreateMultiTrucking: true });
  };

  handleCloseModalCreateMultiTrucking = () => {
    this.setState({ isShowModalCreateMultiTrucking: false });
  };

  mapModelUpdateTruckingPlan = async (payload, cancelPlans) => {
    const truckingPlans = payload?.TruckingPlans ?? [];
    const consignment = payload?.Consignment;
    const payloadUpdatedTruckingPlan =
      await this.processingPayloadForCreateTruckingPlan(payload, 0);
    const routeOfTruckingPlanSaved = truckingPlans.map((el) => el.Routes);
    const tractorTrailers = payloadUpdatedTruckingPlan?.tractorTrailers ?? [];
    const tractorTrailersUpdated = [];
    const CalculatingCategoryId = getValue(payload.CalculatingCategoryId);
    truckingPlans.forEach((plan, index) => {
      const currentTractorTrailer = tractorTrailers[index];
      const routes = currentTractorTrailer?.routes ?? [];
      const reMapRoutes = routes.map((route, routeIndex) => {
        const currentRoutesSaved = routeOfTruckingPlanSaved[index];
        const {
          DestinationId,
          DestinationRelatedAddressId,
          Distance,
          IsLoad,
          StartingPointId,
          StartingPointRelatedAddressId,
        } = route;
        return {
          ...currentRoutesSaved[routeIndex],
          DestinationId,
          DestinationRelatedAddressId,
          Distance,
          IsLoad,
          StartingPointId,
          StartingPointRelatedAddressId,
        };
      });
      //const { DeliveryDate, DispatchPersonnelId, GoodsReturningDate } = currentTractorTrailer;
      const isChooseDetailRoute =
        payload?.isMultiplePoint &&
        !isNullOrEmpty(payload.RouteDetails) &&
        !isNullOrEmpty(payload.RouteDetails[0]) &&
        payload?.RouteDetails[0].length > 2;
      const itemUpdate = {
        ...plan,
        GoodsTakingDate: payload.PackingDate
          ? `${moment(payload.ApplyDate).format("YYYY-MM-DD")}T${payload.PackingDate}`
          : `${moment(payload.ApplyDate).format("YYYY-MM-DD")}T${moment().format("HH:mm")}`,
        CalculatingCategoryId: CalculatingCategoryId,
        ReturnDate: currentTractorTrailer?.DeliveryDate, // cập nhật ngày đi ngày về > a cường theo kh <
        Routes: isChooseDetailRoute ? routes : reMapRoutes,
        DeliveryDate: currentTractorTrailer?.DeliveryDate,
        GoodsReturningDate: currentTractorTrailer?.GoodsReturningDate,
        DepartureDate: currentTractorTrailer?.DeliveryDate,
        DispatchPersonnelId: currentTractorTrailer?.DispatchPersonnelId,
        GoodTypeId: consignment?.GoodTypeId,
        GoodsCategoryId: consignment?.GoodsCategoryId,
        TruckingNote: payload?.Note,
      };
      const isCancelPlan = cancelPlans?.some((p) => p.Id === plan.Id);
      if (isCancelPlan) {
        itemUpdate.TrunckingStatusId = CANCEL_TRUCKING_PLAN_ID;
      }
      tractorTrailersUpdated.push(itemUpdate);
    });
    return tractorTrailersUpdated;
  };

  sendNotification = (data) => {
    const groups = data.GroupId.map((group) => group.Id);
    const payload = {
      title: data.Subject,
      message: data.Content,
      data: {},
      group_user_ids: groups,
    };
    pushNotification(payload, NOTIFICATION_WS_URLS.SEND_TO_GROUP);
  };

  generateDriverPlanCode = (truckingPlans) => {
    let result = "";
    truckingPlans.forEach((t, i) => {
      if (i === truckingPlans.length - 1) {
        result = result + t.DriverPlanCode;
      } else result = result + t.DriverPlanCode + ",";
    });
    return result;
  };

  createNotification = (dataUpdate, canclePlans) => {
    const groupIdsString = this.props.dataItems
      .find(
        (setting) =>
          setting.Name === "Push_Notification_Update_Trucking_Plan_Group_Ids",
      )
      .CurrentValue?.split(",");
    const groupIdsObj = groupIdsString.map((v) => ({ Id: Number(v) }));
    const today = moment().format("YYYY-MM-DD");
    const now = moment().format("hh:mm");
    const payload = {
      GroupId: groupIdsObj,
      Content: `Bộ phận kế hoạch đã cập nhật kế hoạch vận chuyển lô hàng: ${
        dataUpdate.Consignment.ConsignmentCode
      }\nThời gian: ${today} - ${now}\nNgười chỉnh sửa: ${dataUpdate.ModifiedBy ?? dataUpdate.CreatedBy}\nGhi chú: ${
        dataUpdate?.Note ?? ""
      }`,
      EffectiveDate: today,
      ExpireDate: today,
      ExpiredDate: moment().add(7, "d").format("YYYY-MM-DD"),
      Subject: `Thông báo cập nhật kế hoạch điều xe - ${dataUpdate.Consignment.ConsignmentCode}`,
      Quantity: 1,
    };
    if (canclePlans?.length) {
      const driverPlanCode = this.generateDriverPlanCode(canclePlans);
      payload.Subject = `Thông báo hủy kế hoạch điều xe`;
      payload.Content = `Bộ phận kế hoạch đã hủy kế hoạch vận chuyển chuyến: ${driverPlanCode}\nThời gian: ${today} - ${now}\nNgười chỉnh sửa: ${
        dataUpdate.ModifiedBy ?? dataUpdate.CreatedBy
      }\nLý do: ${dataUpdate?.Note ?? ""}`;
    }
    this.props.actionCreateNotification(payload).then(() => {
      this.sendNotification(payload);
    });
  };

  onHandleSingleSubmit = async (values, canclePlans) => {
    const payload = createFormPayload(values, this.props);
    const payloadForUpdateContainer = getPayloadUpdateContainer(
      payload?.UpdateContainer,
    );

    //TODO: Apply new weight voi case la hang roi/kien va la tao KHVC normal
    const weightApply = this.getTotalWeightAddConsignment({
      ...payload,
      ConsignmentId: payload?.consignment,
    });

    const payloadUpdateConsignment = {
      Id: getValue(values?.ConsignmentId),
      CutOffDate: values?.CutOffDate,
      TotalWeight: weightApply ?? 0,
    };
    let action = null;
    const payloadForUpdateTruckingPlan = await this.mapModelUpdateTruckingPlan(
      values,
      canclePlans,
    );
    payload.MultiPointOfRoutes = payload?.isMultiplePoint
      ? JSON.stringify(payloadForUpdateTruckingPlan[0]?.Routes)
      : "";
    // payload.MultiPointOfRoutes = getRouteNameFromListAddingFeeWithAllPoint(payloadForUpdateTruckingPlan[0]?.Routes);
    const isCreate = isNull(payload.Id);
    const pageNo = isCreate ? 1 : this.props.pagination.pageNo;
    if (isCreate) {
      //   console.log(292);
      action = this.props.createDailyTransportPlan(payload);
    } else {
      //   console.log(295);
      action = this.props.updateDailyTransportPlan(payload);
    }
    action
      .then(async (res) => {
        // TODO: update container when input - cont trucking
        // Cập nhật lại ngày giờ đi , ngày giờ về cho xe đã điều > yc a cường theo kh <
        const mapPayloadForUpdateTruckingPlan =
          payloadForUpdateTruckingPlan.map((el) => {
            return {
              ...el,
              IsConfirmUpdatePlan: false,
              IsNotUpdateContainer: true,
            };
          });
        if (!isNullOrEmpty(payloadForUpdateContainer)) {
          const mapPayloadUpdateContainer = payloadForUpdateContainer.map(
            (el) => this.props.updateTransportationPlan(el),
          );

          Promise.allSettled([
            ...mapPayloadUpdateContainer,
            this.props.updateOrderManagementDailytrucking(
              payloadUpdateConsignment,
              1,
            ),
            this.props.actionUpdateDriverPlans(mapPayloadForUpdateTruckingPlan),
          ]).finally(() => {
            this.onSearch(
              pageNo,
              this.props.pagination.pageSize,
              this.state.activeTab,
            );
          });
        } else {
          Promise.allSettled([
            this.props.actionUpdateDriverPlans(mapPayloadForUpdateTruckingPlan),
            this.props.updateOrderManagementDailytrucking(
              payloadUpdateConsignment,
              1,
            ),
          ]).finally(() => {
            this.onSearch(
              pageNo,
              this.props.pagination.pageSize,
              this.state.activeTab,
            );
          });
        }
        this.onClickCloseFormModal();
        this.toastSuccess(this.props.formAlertMessage);
        this.createNotification(payload, canclePlans);
      })
      .catch((err) => {
        this.toastError(this.props.formAlertMessage);
      });
  };

  onHandelMultipleSubmit = (values) => {
    const payload = createFormPayloadMultipleValues(values, this.props);
    const PackingDate = payload?.[0]?.PackingDate;
    const GoodsReturningDate = payload?.[0]?.GoodsReturningDate;
    const { ConsignmentId: consignmentSelected, CutOffDate } = values;
    const ConsignmentContainer =
      consignmentSelected?.ConsignmentContainerCategory.map((item) => {
        const ContCategoryId = this.props.containers.filter((it) => {
          return it.Id === item?.ContCategoryId;
        });
        return { ...item, Abbr: ContCategoryId?.[0]?.Abbr ?? null };
      });

    const payloadUpdateConsignment = {
      ...consignmentSelected,
      CutOffDate,
      PackingDate,
      GoodsReturningDate,
      ConsignmentContainer: ConsignmentContainer ?? [],
    };
    const consignmentTypeUpdate =
      payloadUpdateConsignment?.GoodTypeId === ORDER_MANAGEMENT_RETAIL_ID
        ? ORDER_MANAGEMENT_RETAIL
        : null;
    const updateConsignmentAction = this.props.updateOrderManagement(
      payloadUpdateConsignment,
      consignmentTypeUpdate,
    );
    let actions = payload.map((el) => this.props.createDailyTransportPlan(el));
    Promise.all([...actions, updateConsignmentAction])
      .then(() => {
        this.onSearch(1, this.props.pagination.pageSize, this.state.activeTab);
        this.toastSuccess(this.props.formAlertMessage);
        this.onClickCloseFormModal();
      })
      .catch(() => {
        this.toastError(this.props.formAlertMessage);
      });
  };

  onHandleSubmit = (values, canclePlans) => {
    const { PlanInfoGroups } = values;
    if (!isNullOrEmpty(PlanInfoGroups) && !isNullOrEmpty(PlanInfoGroups[0])) {
      this.onHandelMultipleSubmit(values);
    } else {
      //   console.log(367);
      this.onHandleSingleSubmit(values, canclePlans);
    }
  };

  processingPayloadForCreateMultiTruckingPlan = async (payload) => {
    let results = [];
    for (let i = 0; i < payload?.length; i++) {
      const result = await this.processingPayloadForCreateTruckingPlan(
        payload[i],
        i,
      );
      results.push(result);
    }
    return results;
  };

  submitCreateTruckingPlans(payload, params) {
    const { ConsignmentId: consignmentSelected, CutOffDate } = payload;

    //TODO: Apply new weight voi case la hang roi/kien va la tao KHVC normal
    const weightApply = this.getTotalWeightAddConsignment(payload);
    const ConsignmentContainer =
      consignmentSelected?.ConsignmentContainerCategory.map((item) => {
        const ContCategoryId = this.props.containers.filter((it) => {
          return it.Id === item?.ContCategoryId;
        });
        return { ...item, Abbr: ContCategoryId?.[0]?.Abbr ?? null };
      });
    const payloadUpdateConsignment = {
      ...consignmentSelected,
      CutOffDate,
      ConsignmentContainer: ConsignmentContainer ?? [],
      TotalWeight: weightApply ?? 0,
    };
    const consignmentTypeUpdate =
      payloadUpdateConsignment?.GoodTypeId === ORDER_MANAGEMENT_RETAIL_ID
        ? ORDER_MANAGEMENT_RETAIL
        : null;
    let tractorTrailers = [];
    let routesDetailForSaveDailyPlan = [];
    params.forEach((el, i) => {
      const param = el.tractorTrailers.map((trucking) => {
        const route = {
          index: i,
          routes: trucking?.routes ?? [],
        };
        routesDetailForSaveDailyPlan.push(route);
        return { ...trucking, mapDailyIndex: i };
      });
      tractorTrailers = [...tractorTrailers, ...param];
    });

    const {
      CalculateByWeight,
      ConsignmentId,
      GoodTypeId,
      IsContainerList,
      TruckingTypeId,
      IsSplitRoute,
    } = params[0];
    const paramsSubmit = {
      CalculateByWeight,
      ConsignmentId,
      GoodTypeId,
      IsContainerList,
      TruckingTypeId,
      IsSplitRoute,
      tractorTrailers,
    };
    const payloadForCreatePlan = createFormPayloadMultipleValues(
      payload,
      this.props,
      {
        routesDetailForSaveDailyPlan,
        tractorTrailers,
      },
    );

    const actions = payloadForCreatePlan.map((el) =>
      this.props.createDailyTransportPlan(el),
    );
    Promise.all(actions)
      .then((res) => {
        const dailyTransportIds = res.map((item) => {
          return item?.value?.data?.data?.Id;
        });
        const payloadCreateTruckingPlan = {
          ...paramsSubmit,
          tractorTrailers: paramsSubmit?.tractorTrailers.map((el) => {
            return {
              ...el,
              DailyTransportPlanId: dailyTransportIds[el.mapDailyIndex],
            };
          }),
        };

        this.createTruckingPlanActions(payloadCreateTruckingPlan);
        // this.props.updateOrderManagement(payloadUpdateConsignment, consignmentTypeUpdate);
        this.props.updateOrderManagementDailytrucking(
          payloadUpdateConsignment,
          consignmentTypeUpdate,
        );
      })
      .catch(() => {
        this.toastError("Thêm mới dữ liệu thất bại !");
        return;
      });
  }

  getTotalWeightAddConsignment = (payload) => {
    const { ConsignmentId: consignmentSelected } = payload;

    //TODO: Check dieu kien them KL lo hang roi/kien trong KHDX normal
    const isTruckingCont =
      getValue(payload?.TruckingTypeId) === TRUCKING_TYPE.CONT;
    const totalWeightConsignment = getTotalWeightInput(payload);
    const oldWeight = consignmentSelected?.TotalWeight ?? 0;
    const newWeight =
      totalWeightConsignment.pushWeight > 0 &&
      totalWeightConsignment.totalTonInputted > 0 &&
      !totalWeightConsignment.isMinusTruckingNumber
        ? totalWeightConsignment?.totalWeight
        : oldWeight;

    //TODO: Apply new weight voi case la hang roi/kien va la tao KHVC normal
    const weightApply =
      !payload?.IsSplitRoute && !isTruckingCont ? newWeight : oldWeight;
    return weightApply;
  };

  onCreateDriverPlan = async (payload) => {
    // console.log(431);
    const { PlanInfoGroups } = payload;
    if (!isNullOrEmpty(PlanInfoGroups) && !isNullOrEmpty(PlanInfoGroups[0])) {
      //   console.log(436);
      const params = PlanInfoGroups.map((el, i) => {
        return {
          ...payload,
          ...PlanInfoGroups[i],
        };
      });
      const paramsForCreateTruckingPlan =
        await this.processingPayloadForCreateMultiTruckingPlan(params);
      this.submitCreateTruckingPlans(payload, paramsForCreateTruckingPlan);
    } else {
      // console(446);s
      const paramForCreateTruckingPlan =
        await this.processingPayloadForCreateTruckingPlan(payload, 0);
      this.submitCreateTruckingPlan(payload, paramForCreateTruckingPlan);
      this.toastSuccess(
        this.props.formAlertMessage || "Thêm mới dữ liệu thành công",
      );
    }
  };

  mapRouteWithPromiseData = async (routes) => {
    return getDistancePromise(routes).then((res) => {
      return res;
    });
  };

  processingPayloadForCreateTruckingPlan = async (
    payload,
    routeDetailIndex,
  ) => {
    let routeMappedInfo = [];
    const { RouteDetails = [] } = this.props.formData;
    const routeItemOfDetail = RouteDetails[routeDetailIndex];
    const {
      ApplyDate,
      TruckingTripNumber,
      DestinationId,
      PortId,
      DailyContainer,
      ConsignmentGoodsTypeId,
      ConsignmentId,
      ConsignmentContainer,
      ContainerYard,
      TruckingTypeId,
      PackingDate,
      isImportContWhenConsignmentCreated,
      ContCategory,
      ContainerReturnYard = null,
      Note,
      PortExportId,
      DispatchPersonnelId,
      GoodsReturningDate,
      isMultiplePoint,
      CalculateByWeight,
    } = payload;
    const goodTypeId = ConsignmentId?.GoodTypeId ?? null;
    const totalWeight = ConsignmentId?.TotalWeight ?? 0;
    const packageQuantity = ConsignmentId?.PackageQuantity ?? 0;
    const packageQuantityPerVehicle =
      totalWeight && packageQuantity ? totalWeight / packageQuantity : 0;
    const calculateByWeightValue = getValue(CalculateByWeight);
    // const calculateByWeightValue = getDefaultValueCaculateByWeightSetting(this.props.dataItems);
    const consignmentGoodsTypeId = ConsignmentGoodsTypeId?.Id
      ? ConsignmentGoodsTypeId?.Id
      : (ConsignmentGoodsTypeId ?? null);
    const { allAddresses } = this.props;
    const paramForGetDefaultRoute = {
      PortId,
      DestinationId,
      ContainerYard,
      ContainerReturnYard,
      consignmentGoodsTypeId,
      packageQuantityPerVehicle,
      allAddresses,
    };
    if (!isNullOrEmpty(routeItemOfDetail) && isMultiplePoint) {
      routeMappedInfo = routeItemOfDetail;
    } else {
      const routes = initialDefaultRoute(paramForGetDefaultRoute);
      routeMappedInfo = await this.mapRouteWithPromiseData(routes);
    }
    const truckingInfo = {
      PackingDate: payload?.PackingDate,
      ApplyDate,
      ConsignmentId,
      CalculateByWeight: calculateByWeightValue,
      GoodTypeId: goodTypeId,
      IsContainerList: !isNullOrEmpty(DailyContainer) ? true : false,
      TripNumbers: null,
      DeliveryDate: ApplyDate
        ? `${moment(ApplyDate).format("YYYY-MM-DD")}`
        : moment().format("YYYY-MM-DD:HHmmss"),
      DeliveryReturnDate:
        PackingDate && ApplyDate
          ? `${moment(ApplyDate).format("YYYY-MM-DD")}T${PackingDate}`
          : moment().format("YYYY-MM-DD:HHmmss"),
      TruckingTripNumber,
      GoodsReturningDate:
        GoodsReturningDate && ApplyDate
          ? `${moment(ApplyDate).format("YYYY-MM-DD")}T${GoodsReturningDate}`
          : moment().format("YYYY-MM-DD:HHmmss"),
      DailyContainer,
      ConsignmentContainer,
      truckingTypeId: TruckingTypeId?.Id ? TruckingTypeId?.Id : TruckingTypeId,
      isImportContWhenConsignmentCreated,
      ContCategory,
      Note,
      PortExportId,
      DispatchPersonnelId: getValue(DispatchPersonnelId),
      CalculatingCategoryId: getValue(payload.CalculatingCategoryId),
      Ton: numberOf(payload?.Ton ?? 0),
      IsSplitRoute: payload?.IsSplitRoute ?? false,
    };
    const params = getPayloadCreateTrackingPlan(truckingInfo, routeMappedInfo);
    return params;
  };

  mapParamsSubmitWithConsignmentId(consignmentId, params) {
    const arrayParams = Array.isArray(params)
      ? params
      : params?.tractorTrailers;
    const payload = arrayParams.map((param) => {
      return {
        ...param,
        ConsignmentId: consignmentId,
      };
    });
    return payload;
  }

  createTruckingPlanActions(payload) {
    this.props
      .creatPlanDailytrucking(payload)
      .then(() => {
        this.toastSuccess("Tạo kế hoạch thành công !");
        this.onSearch(1, this.props.pagination.pageSize, DRIVER_PLANS);
        this.onClickCloseFormModal();
        this.handleCloseModalCreateMultiTrucking();
      })
      .catch((err) => {
        //TODO: Tự động xóa KHVC trong TH tạo lỗi DXe
        const dailyTransportPlanIds = payload?.tractorTrailers?.map(
          (el) => el?.DailyTransportPlanId ?? -1,
        );
        const filterDailyPlanCreated = dailyTransportPlanIds?.filter(
          (el) => el > 0,
        );
        const dailyPlanIdsForDelete = new Set(
          Array.from([...filterDailyPlanCreated]),
        );
        dailyPlanIdsForDelete.forEach((id) => {
          this.props.deleteDailyTransportPlan(id);
        });
        this.toastError(
          err?.response?.data?.message ??
            "Tạo kế hoạch thất bại. Vui lòng thử lại sau !",
        );
        this.onClickCloseFormModal();
        this.handleCloseModalCreateMultiTrucking();
      });
  }
  onHandleSubmitReturn = (values) => {
    const payload = createFormPayload(values, this.props);
    let action = null;
    const isCreate = isNull(payload.Id);
    if (isCreate) {
      action = this.props.createDailyTransportPlan(payload);
    } else {
      action = this.props.updateDailyTransportPlan(payload);
    }
    return action
      .then((res) => {
        // if (payload.TruckingTypeId !== 2 || !isCreate || payload.ConsignmentId || payload.isSaveBtn)
        //   this.onClickCloseFormModal();
        // else {
        //   const todayTransportPlan = this.props.dailyTransportPlan?.DailyTransportPlanInfos?.find((item) =>
        //     item.Id ? item : null
        //   );
        //   this.props.change('DailyTransportPlanForm', 'Id', this.props.dailyTransportPlan?.Id);
        //   this.props.change('DailyTransportPlanForm', 'ApplyDate', todayTransportPlan.ApplyDate);
        //   this.props.change('DailyTransportPlanForm', 'ConsignmentId', { value: todayTransportPlan.ConsignmentId });
        // }
        // if (isCreate) {
        const pageNo = isCreate ? 1 : this.props.pagination.pageNo;
        this.onSearch(
          pageNo,
          this.props.pagination.pageSize,
          this.state.activeTab,
        );
        // }

        this.toastSuccess(this.props.formAlertMessage);
      })
      .catch((err) => {
        this.toastError(this.props.formAlertMessage);
      });
  };

  submitCreateTruckingPlan(payload, params) {
    const { isImportContWhenConsignmentCreated } = this.props.formData;
    const payloadForCreatePlan = createFormPayload(payload, this.props);
    if (isNull(payload.ConsignmentId)) {
      this.props
        .createDailyTransportPlan(payloadForCreatePlan)
        .then((res) => {
          const dailyTransportPlanInfos =
            res?.value?.data?.data?.DailyTransportPlanInfos ??
            res?.value?.data?.data;
          const dailyTransportPlanInfo = Array.isArray(dailyTransportPlanInfos)
            ? dailyTransportPlanInfos[0]
            : dailyTransportPlanInfos || null;
          const consignmentId = dailyTransportPlanInfo?.ConsignmentId || null;

          const payloadSubmitCreateTruckingPlan =
            this.mapParamsSubmitWithConsignmentId(consignmentId, params);
          const dailyTransportPlanId = res?.value?.data?.data?.Id;
          const payloadObj = {
            ...params,
            tractorTrailers: payloadSubmitCreateTruckingPlan.map((el) => {
              return {
                ...el,
                DailyTransportPlanId: dailyTransportPlanId,
              };
            }),
            ConsignmentId: params?.ConsignmentId || consignmentId,
            GoodTypeId:
              params?.GoodTypeId ||
              dailyTransportPlanInfo?.Consignment?.GoodTypeId ||
              null,
          };
          this.createTruckingPlanActions(payloadObj);
        })
        .catch((err) => {
          this.toastError("Thêm mới dữ liệu thất bại !");
          return;
        });
    } else {
      if (isImportContWhenConsignmentCreated) {
        this.onHandleSubmitReturn(payload).then((res) => {
          const dailyTransportPlanId = res?.value?.data?.data?.Id;
          this.createTruckingPlanActions({
            ...params,
            tractorTrailers: params?.tractorTrailers.map((el) => {
              return {
                ...el,
                DailyTransportPlanId: dailyTransportPlanId,
              };
            }),
          });
          this.onSearch(
            1,
            this.props.pagination.pageSize,
            this.state.activeTab,
          );
        });
      } else {
        this.props
          .createDailyTransportPlan(payloadForCreatePlan)
          .then((res) => {
            const dailyTransportPlanId = res?.value?.data?.data?.Id;
            this.createTruckingPlanActions({
              ...params,
              tractorTrailers: params?.tractorTrailers.map((el) => {
                return {
                  ...el,
                  DailyTransportPlanId: dailyTransportPlanId,
                };
              }),
            });
            this.onSearch(
              1,
              this.props.pagination.pageSize,
              this.state.activeTab,
            );
          })
          .catch((err) => {
            this.toastError("Thêm mới dữ liệu thất bại !");
            return;
          });
      }
    }
  }
  isToday(date) {
    return date?.slice(0, 10) === moment().format("YYYY-MM-DD");
  }

  onClickDelete = (item) => {
    if (!isNull(item.Id)) {
      this.props.deleteDailyTransportPlan(item.Id).then((res) => {
        let pageNo = this.props.pagination.pageNo;
        if (this.props.dailyTransportPlans.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        this.toastSuccess(this.props.alertMessage);
        this.onSearch(
          pageNo,
          this.props.pagination.pageSize,
          this.state.activeTab,
        );
      });
    } else {
      this.toastError("Không thể xóa kế hoạch điều xe");
    }
  };

  // exportExel = () => {
  //   downloadExcel(
  //     `${SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.key}TableData`,
  //     `Danh sách ${SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.value}.xlsx`,
  //     'Data',
  //     this.props.displayColumns,
  //     `Danh sách ${SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.value}`,
  //     this.props.dataItems
  //   );
  // };

  exportExel = async (tabId = DRIVER_PLANS) => {
    const { activeTab } = this.state;
    const searchFormData = { ...this.props.searchFormData };
    const payload = this.getSearchPayload(searchFormData, activeTab);
    this.setState({ disableExcel: true });
    const page = 1;
    const pageSize = 100;
    const params = { ...payload, page, pageSize };
    // console.log('params', params);
    const fetchApi =
      tabId === activeTab
        ? this.props?.fetchDailyTransportPlansV2All
        : this.props.fetchDailyTransportPlansAll;
    const resultsAll = await GetAllDataDowload(params, fetchApi);
    try {
      activeTab === tabId
        ? this.props.exportExcel({
            data: this.mapDailyTransportPlans(resultsAll),
            displayColumnInfos: this.props.displayColumns,
            sheetName: `Danh sách ${SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.value}`,
            seachTime: {
              fromDate: moment(payload.fromDate).format("l"),
              toDate: moment(payload.toDate).format("l"),
            },
            title: `Danh sách ${SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.value}`,
            companyInfo: this.props.dataItems,
            // formulas: aggregations
          })
        : downloadExcel(
            `${SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.key}TableData`,
            `Danh sách ${SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.value}.xlsx`,
            "Data",
            this.props.displayColumns,
            `Danh sách ${SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.value}`,
            this.props.dataItems,
          );
      this.setState({ disableExcel: false });
    } catch (error) {
      this.setState({ disableExcel: false });
      console.log("error", error);
    }
  };

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, DAILY_TRANSPORT_PLAN_LIST_NOTIFICATION_TOAST);
  };

  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, DAILY_TRANSPORT_PLAN_LIST_NOTIFICATION_TOAST);
  };

  onClickDownloadPdf = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Danh sách ${SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.value}_${moment().format("DD-MM-YYYY")}.pdf`,
      );
  };

  handleOnChangePage = (page, size) => {
    this.onSearch(page, size ?? this.props.pagination.pageSize, this.state.activeTab);
  };

  renderSerialNos = (dailyTransportPlan) => {
    if (
      !isNull(dailyTransportPlan) &&
      !isNullOrEmpty(dailyTransportPlan.ConsignmentContainers)
    ) {
      return dailyTransportPlan.ConsignmentContainers.map((cont) => {
        const contSerialNo = cont?.ContSerialNo ?? null;
        const contCategory = cont?.ContCategory?.Abbr ?? "";
        return contSerialNo ? `${contSerialNo} (${contCategory})` : "";
      })
        .filter(Boolean)
        .join(", ");
    }
    return "";
  };

  getContainerCategoriesLabel = (containers, defaultValue) => {
    if (isNullOrEmpty(containers)) return defaultValue;
    return Array.from(
      new Set(containers?.map((el) => el?.ContCategory?.Abbr ?? "CXĐ")),
    ).join(",");
  };

  mapDailyTransportPlans = (dailyTransportPlans, pagination) => {
    const { ConsignmentGoodsTypesById } = this.state;
    const allAddressesById = this.state.allAddressesById;
    const mappedDailyTransportPlans = dailyTransportPlans.map(
      (dailyTransportPlan, dailyTransportPlanIndex) => {
        const index =
          (pagination
            ? (pagination?.pageNo - 1) * pagination?.pageSize +
              dailyTransportPlanIndex
            : dailyTransportPlanIndex) + 1;
        const actions = this.renderActions(dailyTransportPlan);
        //   const totalTripPlanToday = dailyTransportPlan.DailyTransportPlanInfos
        //     ? dailyTransportPlan.DailyTransportPlanInfos.find((e) => {
        //         return e.Id;
        //       })
        //     : {};
        const SealNo =
          dailyTransportPlan &&
          Array.isArray(dailyTransportPlan.ConsignmentContainers)
            ? dailyTransportPlan.ConsignmentContainers.map(
                (cont) => cont.SealNo,
              )
                .filter(Boolean)
                .join(" , ")
            : "";
        const Consignment = dailyTransportPlan?.Consignment || {};
        const ConsignmentGoodsTypeId =
          Consignment?.ConsignmentGoodsTypeId || null;
        const pickUpPoint = dailyTransportPlan?.PortDeport?.Address ?? "";
        const destination = dailyTransportPlan?.Destination?.Address ?? "";
        const depositePickup = dailyTransportPlan?.ContYard?.Address ?? "";
        const depositeReturnPoint = allAddressesById[
          dailyTransportPlan?.ContainerReturnYard
        ]
          ? allAddressesById[dailyTransportPlan?.ContainerReturnYard]?.Address
          : "";
        const addressPoints = getAddressPoint({
          ...dailyTransportPlan,
          pickUpPoint,
          destination,
          depositePickup,
          depositeReturnPoint,
        });
        const contCategoryDefault = Consignment?.ContCategory?.ContCategoryName
          ? Consignment?.ContCategory.Abbr
          : "";
        const BillBookingNo = Consignment?.BillBookingNo ?? "";
        const CustomsDeclarationNo = Consignment?.CustomsDeclarationNo ?? "";
        const mappedDailyTransportPlan = {
          ...dailyTransportPlan,
          STT: index,
          Customer: getCustomerAndAbbrName(Consignment?.Customer),
          ConsignmentCode: Consignment?.ConsignmentCode ?? "",
          BillBookingNo,
          CustomsDeclarationNo,
          VesselName: Consignment?.VesselNo ?? "",
          CarsAmount: Consignment?.VehicleQuantity
            ? normalizeInputToReadableString(Consignment?.VehicleQuantity)
            : normalizeInputToReadableString(Consignment?.ContQuantity),
          StartDate: dailyTransportPlan.ApplyDate
            ? moment(dailyTransportPlan.ApplyDate).format("DD/MM/yyyy")
            : "",
          EndDate: Consignment?.EstimatedTruckingPlanFinishDate
            ? moment(Consignment?.EstimatedTruckingPlanFinishDate).format(
                "DD/MM/yyyy",
              )
            : "",
          GoodsType: Consignment?.GoodsCategoryInfo?.GoodsCategoryName ?? "",
          ReceivedPoint: addressPoints[0],
          DeliveredPoint: pagination ? (
            <div
              dangerouslySetInnerHTML={{
                __html: getMultiplePointOfRoutes(
                  dailyTransportPlan?.MultiPointOfRoutes,
                  addressPoints[1],
                  true,
                ),
              }}
            ></div>
          ) : (
            getMultiplePointOfRoutesText(
              dailyTransportPlan?.MultiPointOfRoutes,
              addressPoints[1],
              true,
            )
          ),
          ReturnContainerYard: addressPoints[2],
          ContainerYard: depositePickup,
          AmountTodayCars: dailyTransportPlan?.TruckingTripNumber,
          Note: dailyTransportPlan?.Note ?? "",
          Ton: dailyTransportPlan?.Ton,
          ShellCategory: dailyTransportPlan?.ShellCategory?.Name ?? "",
          Time: dailyTransportPlan?.PackingDate
            ? moment(dailyTransportPlan.PackingDate).format("HH:mm")
            : "",
          ContNo: this.renderSerialNos(dailyTransportPlan),
          SealNo: SealNo,
          contsNum: dailyTransportPlan.ConsignmentContainers?.length ?? 0,
          ContCategory: this.getContainerCategoriesLabel(
            dailyTransportPlan?.ConsignmentContainers,
            contCategoryDefault,
          ),
          PlansNumber: dailyTransportPlan.TruckingTripNumber ?? 0,
          actions,
          ApplyDate: formmatDateToDDMMYYYYY(dailyTransportPlan?.ApplyDate),
          ApplyDateTime: formatDateToHHmm(dailyTransportPlan?.PackingDate),
          CreatedDate: formmatDateToDDMMYYYYY(dailyTransportPlan?.CreatedDate),
          ConsignmentGoodsTypeTxt:
            ConsignmentGoodsTypeId &&
            ConsignmentGoodsTypesById[ConsignmentGoodsTypeId]
              ? ConsignmentGoodsTypesById[ConsignmentGoodsTypeId]
                  ?.ConsignmentGoodsType
              : null,
          PortExportName: dailyTransportPlan?.PortExport?.Address,
          CutOfDate: formatDateToDDMMYYHHmm(
            dailyTransportPlan?.Consignment?.CutOffDate,
          ),
          DispatchPersonnel: composeDriverName(
            dailyTransportPlan?.DispatchPersonnel,
          ),
        };
        return mappedDailyTransportPlan;
      },
    );
    return mappedDailyTransportPlans;
  };

  renderActions = (item) => {
    return (
      <DailyTransportPlanTableRowButton
        data={item}
        onClickOpenEditModal={this.onClickOpenFormModal}
        onClickDelete={this.onClickDelete}
      />
    );
  };

  createDocDefinition() {
    let { dataItems } = this.props;
    // const table = htmlToPdfMake(
    //   document.getElementById(`${SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.key}TableData`).outerHTML,
    //   { tableAutoSize: true }
    // );
    const defaultStyle = {
      th: {
        bold: true,
        fillColor: "#EEEEEE",
        color: "black",
        background: "#EEEEEE",
      },
      table: { fontSize: 10 },
      PageType: { pageSize: "A3", pageOrientation: "landscape" },
      span: { bold: false, fontSize: 10, color: "black" },
      a: "",
    };
    const size = "auto";
    const table = createTableDocToPdfCustomer(
      `${SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.key}TableData`,
      defaultStyle,
      size,
    );
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        {
          text: `THÔNG TIN ${SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.value.toUpperCase()}`,
          style: "header",
        },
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

  getSearchPayload(searchFormData, tabId) {
    const searchPayload =
      tabId === DRIVER_PLANS
        ? {
            DispatchPersonnelId:
              searchFormData?.DispatchPersonnel?.value || null,
            CustomsDeclarationNo: searchFormData?.CustomsDeclarationNo || null,
            BillBookingNo: searchFormData?.BillBookingNo || null,
            CustomerName: searchFormData.CustomerName || null,
            ConsignmentCode: searchFormData.ConsignmentCode || null,
            ShippingLine: searchFormData.ShippingLine || null,
            // filterContent: searchFormData.SearchValue,
            fromDate: searchFormData.TruckingDateRange?.startDate
              ? moment(searchFormData.TruckingDateRange?.startDate).format(
                  "YYYY-MM-DD",
                )
              : "",
            toDate: searchFormData.TruckingDateRange?.endDate
              ? moment(searchFormData.TruckingDateRange?.endDate).format(
                  "YYYY-MM-DD",
                )
              : "",
            Destination: searchFormData.Destination || null,
            StartingPoint: searchFormData.StartingPoint || null,
            ContSerialNo: searchFormData.ContSerialNo || null,
            cutOffDate: searchFormData.cutOffDate
              ? moment(searchFormData.cutOffDate).format("YYYY-MM-DDTHH:mm")
              : null,
            applydate: searchFormData.applydate || null,
            ConsignmentGoodsType: searchFormData.ConsignmentGoodsType || null,
            Note: searchFormData.Note || null,
          }
        : {
            CustomerName: searchFormData.CustomerName || null,
            ConsignmentCode: searchFormData.ConsignmentCode || null,
            ShippingLine: searchFormData.ShippingLine || null,
            fromDate: searchFormData.monthYear
              ? moment(searchFormData.monthYear).format("YYYY-MM")
              : "",
          };
    return searchPayload;
  }

  onSearch(pageNo, pageSize = this.props.pagination.pageSize, tabId) {
    const searchFormData = { ...this.props.searchFormData };
    const payload = this.getSearchPayload(searchFormData, tabId);
    this.setUrlParams(payload, pageNo, pageSize);
    return tabId === DRIVER_PLANS
      ? this.props.fetchDailyTransportPlansV2(payload, pageNo, pageSize)
      : this.props.fetchDailyTransportPlans(payload, pageNo, pageSize);
  }

  setUrlParams(payload, pageNo, pageSize) {
    const pathname = this.props.location.pathname;
    this.props.history.push({
      pathname: pathname,
      search:
        "?" +
        new URLSearchParams({ ...payload, page: pageNo, pageSize }).toString(),
    });
  }

  setDefaultUrlParams() {
    // set default search params
    const search = this.props.location.search;
    const { value = "", page = 1 } = qs.parse(search);
    this.props.change(
      DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME,
      "SearchValue",
      value,
    );

    const promise = new Promise((resolve) => {
      setTimeout(
        () =>
          this.onSearch(
            page,
            this.props.pagination.pageSize,
            this.state.activeTab,
          ).then((res) => resolve(res)),
        1000,
      );
    });
    return promise;
  }

  changeActiveTab = (value) => {
    this.setState({ activeTab: value });
    this.props.fetchSetupDialogColumns(TAB_INFO[value].screenName);
    this.onSearch(1, this.props.pagination.pageSize, value);
  };

  onChangeSelectBox = (event, type) => {
    const { dataItems, change } = this.props;
    switch (type) {
      case SELECT_TYPE.GOODS_TYPES: {
        this.setState({
          goodsType:
            event.target.value === undefined || event.target.value === null
              ? null
              : parseInt(event.target.value),
        });
        //  update unit default 1 if goods type equals 1
        let goodsType = parseInt(event.target.value);
        this.setState({ TruckingTypeId: goodsType });
        if (goodsType === 1) {
          change("DailyTransportPlanForm", "ConsignmentContainer", [{}]);
          // let Weight = normalizeInputToReadableString(DEFAULT_VEHICLE_WEIGHT);
          const dataItemsDefault = dataItems?.find(
            (item) => item.Name === "Default_Weight_Per_Vehicle",
          );
          let Weight = dataItemsDefault?.CurrentValue;
          Weight = normalizeInputToReadableString(
            Weight ? parseInt(Weight) : DEFAULT_VEHICLE_WEIGHT,
          );
          change("DailyTransportPlanForm", "VehicleWeight", Weight);
        }
        break;
      }
      default:
        break;
    }
  };

  onCreateCustomerOption = (value) => {
    const trimValue = value.CustomerName.trim();
    const customer = {
      ...value,
      CustomerName: trimValue,
      CustomerCategories: [
        {
          CustomerTypeId: CUSTOMER_TYPE.CUSTOMER,
        },
      ],
    };
    return this.props.createCustomer(customer).then((res) => {
      this.props
        .actionGetAllCustomersByType(CUSTOMER_TYPE.CUSTOMER)
        .then((allCustomersData) => {
          const allCustomers = allCustomersData.value.data.data;
          const customer = allCustomers.find(
            (item) => item.CustomerName === trimValue,
          );
          const customerValue = normalizeToOption(customer, "CustomerName");
          const GoodsCategoryId = customer.GoodsCategoryId ?? null;
          this.props.change(
            "DailyTransportPlanForm",
            "CustomerId",
            customerValue,
          );
          this.props.change(
            "DailyTransportPlanForm",
            "GoodsCategoryId",
            GoodsCategoryId,
          );
          this.props.change("DailyTransportPlanForm", "ConsignmentId", null);
        });
    });
  };

  onChangeCustomer = (value) => {
    if (value) {
      const GoodsCategoryId = value.GoodsCategoryId ?? null;
      const startingPoint = value?.StartingPointId ?? null;
      const destination = value?.DestinationPointId ?? null;
      this.props.change("DailyTransportPlanForm", "PortId", startingPoint);
      this.props.change("DailyTransportPlanForm", "DestinationId", destination);
      this.props.change(
        "DailyTransportPlanForm",
        "GoodsCategoryId",
        GoodsCategoryId,
      );
    } else {
      this.props.change("DailyTransportPlanForm", "PortId", null);
      this.props.change("DailyTransportPlanForm", "DestinationId", null);
    }
  };

  onSubmitDailyPlan = (payload) => {
    payload = {
      ...payload,
      TruckingTripNumber: payload.AmountTodayCars
        ? Number(payload.AmountTodayCars)
        : 0,
      Description: null,
    };
    this.props
      .updateDailyTransportPlanInfo(payload)
      .then((res) => {
        this.toastSuccess(this.props.formAlertMessage);
        this.onSearch(1, this.props.pagination.pageSize, this.state.activeTab);
      })
      .catch((err) => this.toastError(this.props.formAlertMessage));
  };

  //#endregion

  //#region render START
  render() {
    return (
      <DailyTransportPlanList
        disableExcel={this.state.disableExcel}
        onHandleOpenSetupDialogModal={this.onHandleOpenSetupDialogModal}
        onHandleCloseSetupDialogModal={this.onHandleCloseSetupDialogModal}
        onClickSearch={this.onClickSearch}
        onClickOpenFormModal={this.onClickOpenFormModal}
        onClickCloseFormModal={this.onClickCloseFormModal}
        onHandleSubmit={this.onHandleSubmit}
        exportExel={this.exportExel}
        onClickDownloadPdf={this.onClickDownloadPdf}
        handleOnChangePage={this.handleOnChangePage}
        mapDailyTransportPlans={this.mapDailyTransportPlans}
        changeActiveTab={this.changeActiveTab}
        activeTab={this.state.activeTab}
        screenName={TAB_INFO[this.state.activeTab].screenName}
        formType={this.state.formType}
        searchFormData={this.props.searchFormData}
        //form
        truckingTypes={this.props.truckingTypes}
        onChangeSelectBox={this.onChangeSelectBox}
        TruckingTypeId={this.state.TruckingTypeId}
        containers={this.props.containers}
        customers={this.props.customers}
        consignments={this.props.consignments}
        goodCategories={this.props.goodCategories}
        allAddresses={this.props.allAddresses}
        onCreateCustomerOption={this.onCreateCustomerOption}
        onChangeCustomer={this.onChangeCustomer}
        onSubmitDailyPlan={this.onSubmitDailyPlan}
        onCreateDriverPlan={this.onCreateDriverPlan}
        isShowModalCreateMultiTrucking={
          this.state.isShowModalCreateMultiTrucking
        }
        handleCloseModalCreateMultiTrucking={
          this.handleCloseModalCreateMultiTrucking
        }
        onClickOpenFormCreateMultiTruckingModal={
          this.onClickOpenFormCreateMultiTruckingModal
        }
      />
    );
  }
  //#endregion
}

DailyTransportPlanListContainer.propTypes = {};

function mapStateToProps(state) {
  const DAILY_TRANSPORT_PLAN_FORM_NAME = "DailyTransportPlanForm";
  const searchFormData = retrieveFormValues(
    state,
    DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME,
  );
  const formData = retrieveFormValues(state, DAILY_TRANSPORT_PLAN_FORM_NAME);
  return {
    ...state.dailyTransportPlanStore,
    settingDialogAlertMessage: state.setupDialogStore.alertMessage,
    searchFormData,
    dataItems: state.settingInfoStore.dataItems,
    truckingTypes: state.truckingTypeStore.truckingTypes,
    containers: normalizeToOptions(
      state.containerStore?.containersData?.data ?? [],
      "Abbr",
    ),
    customers: normalizeToOptions(
      state.customerStore?.allCustomersByType?.data ?? [],
      "CustomerName",
    ),
    consignments: normalizeToOptions(
      state.orderManagementStore?.input?.data ?? [],
      "ConsignmentCode",
    ),
    goodCategories: normalizeToOptions(
      state.customerStore?.goods?.data ?? [],
      "GoodsCategoryName",
    ),
    allAddresses: normalizeToOptions(
      state.addressStore?.allAddresses ?? [],
      "Address",
    ),
    displayColumns: state.setupDialogStore.displayColumns,
    formData,
  };
}

function mapDispatchToProps(dispatch) {
  const functionsMap = {
    getSettingInfoByGroupId,
    exportExcel,
    setOpenSetupDialogModal,
    setCloseSetupDialogModal,
    setOpenDailyTransportPlanModal,
    setCloseDailyTransportPlanModal,
    fetchSetupDialogColumns,
    fetchDailyTransportPlans,
    fetchDailyTransportPlansAll,
    createDailyTransportPlan,
    updateDailyTransportPlan,
    deleteDailyTransportPlan,
    updateDailyTransportPlanInfo,
    change,
    actionGetAllTruckType,
    actionGetAllContainers,
    actionGetAllCustomersByType,
    actionGetOrderManagementByCustomsClearanceCompleted,
    actionGetGoodCategory,
    getRouteAddessByPortCategory,
    createCustomer,
    creatPlan,
    getEmployeesByPosition,
    creatPlanDailytrucking,
    fetchDailyTransportPlansV2,
    fetchDailyTransportPlansV2All,
    getAllConsignmentGoodsType: actionGetAllConsignmentGoodsType,
    updateOrderManagement: actionUpdateOrderManagement,
    updateOrderManagementDailytrucking:
      actionUpdateOrderManagementDailytrucking,
    actionUpdateDriverPlans: actionUpdateManyTruckingPlan,
    actionCreateNotification,
    updateTransportationPlan: actionUpdateTransportationPlanList,
  };

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(DailyTransportPlanListContainer);
