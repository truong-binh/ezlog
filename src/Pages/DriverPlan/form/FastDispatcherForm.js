import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import {
  Alert,
  Button,
  CardBody,
  Col,
  Form,
  FormGroup,
  Label,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
  Table
} from 'reactstrap';
import {
  actionCreateVehicleDriver,
  actionGetAllConsignmentGoodsType,
  actionGetAllDepartment,
  actionGetAllTransportCompany,
  actionGetConsignmentGoodsTypeById,
  actionGetGoodCategory,
  actionGetStatusInfoOfDriverPlan,
  fetchAllCustomers,
  fetchAllRouteAddresses,
  getAllCar,
  getAllSettingInfo,
  getContCategory,
  getSettingInfoByGroupId
} from 'actions';
import { createCustomer } from 'actions/customerAction';
import { setContInfo } from 'actions/driverplan';
import { getDataNormSetting } from 'actions/norm/NormSetting';
import { createRouteAddress, getRouteAddessByPortCategory } from 'actions/RouteAddressAction';
import { fetchSetupDialogColumnsFormulas } from 'actions/setupDialogFormularAction';
import { convertPriceNumber } from 'commons/formatedNumber';
import { normalizeInputToReadableString, numberOf, valueOf } from 'commons/MathUtils';
import { sum } from 'commons/MathUtils';
import { concatenateContCategory, convertMapToList } from 'commons/NormFormulaUtils';
import { makeReselectState, reselectGetOptions } from 'commons/selectorUtils';
import { getObject, getValue, normalizeToOption, normalizeToOptions } from 'commons/SelectUtils';
import {
  calculateVehicleQuantity,
  combinePlateNo,
  dispatchFunctionMap,
  getAddressCalculateNorm,
  getCustomerOptionsLabel,
  getDefaultValueCaculateByWeightSetting,
  getModeSettings,
  isNull,
  isNullOrEmpty,
  normalizeToPositiveNumber,
  retrieveFormValues,
  valueOrDefault
} from 'commons/utils';
import { composeContInfo } from 'commons/utils';
import { checkValueSelect, maxValue, minValue } from 'commons/ValidateType';
import { required, validateField } from 'commons/ValidateUtils';
import {
  BTN_SAVE_AND_CONTINUE,
  CALCULATE_BY_EXTENDS_ADDRESS,
  CALCULATE_BY_ROOT_ADDRESS,
  CALCULATE_BY_TRANSPORT_COST,
  CALCULATE_FROM_DETAIL_TO_EXTEND_ADDRESS,
  CALCULATE_OIL_NORM_MODE,
  CALCULATING_CATEGORY_NORMAL_TYPE_ID,
  DEFAULT_VEHICLE_WEIGHT,
  distanceUrl,
  GOOD_TYPE,
  GROUP_SETTING_INFOS,
  ODR_MNG_INPUT_TRUCKING_TYPE_OPTIONS,
  OIL_NORM_KEY,
  OIL_NORM_SCREEN,
  OUT_SOURCE_TRANSPORT_FEE_KEY,
  OUT_SOURCE_TRANSPORT_FEE_SCREEN,
  TIME_SHOW_ALERT_MESS,
  TRANSPORT_FEE_KEY,
  TRANSPORT_FEE_SCREEN,
  TRAVEL_FEE_KEY,
  TRAVEL_FEE_SCREEN,
  TRUCKING_FEE_BY_WEIGHT,
  TRUCKING_FEE_BY_WEIGHT_OPTIONS,
  TRUCKING_TYPE
} from 'const/common';
import dayjs from 'dayjs';
import httpClient from 'HttpClient';
import moment from 'moment';
import { Field, FieldArray, reduxForm } from 'redux-form';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import CreateInfosModal from 'views/CreateInfosModal/CreateInfosModal';
import CreatableSelectInput from 'views/FormComponent/CreatableSelectInput';
import { renderField, SearchableSelectInput, SelectInput } from 'views/FormComponent/CustomInput';

import { getTotalContNumber, isOverMaximum } from './FastDispatcherUtils';
import RouteGroups from './RouteGroups';
import { Th } from './styled_components';
import VehicleContGroups from './VehicleContGroups';

const AddCar = React.lazy(() => import('./addcar'));

export const LIST_COL = [1, 2, 2, 5, 2];
export const FORM_NAME = 'FastDispatcherForm';

const FAST_DISPATCHER_FORM = 'FAST_DISPATCHER_FORM';
const ALERT_TIME_OUT_IN_MILIS = 5000;
const FIRST_ROUTE = 0;
const maxValue100 = maxValue(100);
const minValue0 = minValue(0);
const FullContCategoryId1Default = 1;

class FastDispatcherForm extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      oilNormLoading: false,
      travelFeeLoading: false,
      truckingFeeLoading: false,
      goods: [],
      showAddCar: false,
      customerSelected: false,
      modalAddressVisible: false,
      fieldNameCreate: {},
      defaultValue: ''
    };
  }
  componentDidMount() {
    Promise.all([this.props.fetchAllCustomers()])
      .catch((err) => {
        this.toastError('Có lỗi xảy ra khi lấy dữ liêụ!');
      })
      .finally(() => {
        this.setState({ loading: false });
      });

    //tuan chuyển sang index
    // this.props.getAllConsignmentGoodsType(),
    // this.props.fetchAllRouteAddresses();
    // this.props.getAllTransportCompany();
    // this.props.getAllSettingInfo();
    // this.props.getStatusInfoOfDriverPlan();
    // this.props.getDataNormSetting();
    //đóng

    // thay thế bằng getAllConsignmentGoodsType
    this.props.getConsignmentGoodsTypeById(GOOD_TYPE.RETAIL_ODR_MNG);

    this.props.getAllCar();
    this.props.getAllDepartment();
    this.props.getAllGoodCategories().then((res) => {
      const goods = this.props?.goodCategories?.find((item) => item.Id === 1);
      this.setState({
        goods: normalizeToOptions(goods?.Goods, 'GoodsName')
      });
    });
    // this.props.getSettingInfoByGroupId(1);

    this.props.fetchSetupDialogColumnsFormulas(OIL_NORM_SCREEN);
    this.props.fetchSetupDialogColumnsFormulas(TRAVEL_FEE_SCREEN);
    this.props.fetchSetupDialogColumnsFormulas(TRANSPORT_FEE_SCREEN);
    this.props.fetchSetupDialogColumnsFormulas(OUT_SOURCE_TRANSPORT_FEE_SCREEN);
    this.props.getContCategory().then((res) => {
      const contCategories = res.value.data.data;
      if (
        this.props?.initialValues?.VehicleContGroups[0] &&
        this.props?.initialValues?.VehicleContGroups[0]?.FullContCategoryId1
      ) {
        const FullContCategoryId1 = this.props.initialValues.VehicleContGroups[0]?.FullContCategoryId1;
        const contInfo = composeContInfo(null, FullContCategoryId1, null, null, contCategories);
        const newContInfos = [contInfo];
        this.props.setContInfo(newContInfos);
      }
    });
  }

  componentWillReceiveProps(nextProps) {
    const formDataProps = this.props.formData;
    const formDataNext = nextProps.formData;
    const checkWeightChange =
      nextProps?.formData?.TruckingTypeId === TRUCKING_TYPE.BULK &&
      (formDataProps.TotalWeight !== Number(formDataNext.TotalWeight) ||
        formDataProps.VehicleWeight !== Number(formDataNext.VehicleWeight));
    // const isCalculateByWeightIsChanged = formDataProps.CalculateByWeight !== formDataNext.CalculateByWeight;
    if (checkWeightChange) {
      this.trackingVehicleChangeOfBulkTruckingType(nextProps);
    }

    // remove cause performance
    // const checkVehicleContGroupsChange = formDataProps.VehicleContGroups !== formDataNext.VehicleContGroups;
    // if (checkVehicleContGroupsChange || isCalculateByWeightIsChanged) {
    //   this.calculatingNorm(nextProps);
    // }
  }

  returnDeliveryWeight(isSpecialCase, weight) {
    if (isSpecialCase) {
      return Math.round(((weight * 97) / 100) * 100) / 100;
    } else {
      return weight;
    }
  }

  calculatingNormOnSubmit(values) {
    const thisRoutes = values.Routes;
    const thisVehicleContGroups = values.VehicleContGroups;
    const thisCustomerId = getValue(values.CustomerId);
    const thisTruckingTypeId = getValue(values.TruckingTypeId);
    const thisGoodsCategoryId = getValue(values.GoodsCategoryId);
    const thisPackageQuantity = numberOf(values.PackageQuantity);
    const thisTotalWeight = numberOf(values.TotalWeight);
    const thisVehicleQuantity = numberOf(values.VehicleQuantity);
    const calculateByWeightId = getValue(values.CalculateByWeight);
    const consignmentGoodsTypeId = getValue(values?.ConsignmentGoodsTypeId);
    const isCalculateByWeightIs97PercentWeight = calculateByWeightId === TRUCKING_FEE_BY_WEIGHT.BY_97_PERCENT_WEIGHT;
    // mặc định lượng giao nhận = 0
    // const thisWeightPerVehicle = thisVehicleQuantity === 0 ? 0 : thisTotalWeight / thisVehicleQuantity;
    const thisWeightPerVehicle = thisVehicleQuantity === 1 ? thisTotalWeight : 0;
    // const thisWeightPerPackage = thisPackageQuantity === 0 ? 0 : thisTotalWeight / thisPackageQuantity;
    const thisWeightPerPackage = thisPackageQuantity === 1 ? thisTotalWeight : 0;
    const thisPackageQuantityPerVehicle = thisVehicleQuantity === 0 ? 0 : thisPackageQuantity / thisVehicleQuantity;
    const thisLength = numberOf(values.Length);
    const thisWidth = numberOf(values.Width);
    const thisHeight = numberOf(values.Height);
    const thisCalculateByWeight = getValue(values.CalculateByWeight);

    let vehicleContGroups = thisVehicleContGroups;

    // if (routeIsChanged) {
    vehicleContGroups = thisVehicleContGroups.map((group) => {
      group.routes = thisRoutes.map((route) => {
        const copiedRoute = {
          ...route,
          DeliveryWeight: this.returnDeliveryWeight(isCalculateByWeightIs97PercentWeight, thisWeightPerVehicle),
          ReceiveWeight: thisWeightPerVehicle,
          PackageQuantity: thisPackageQuantityPerVehicle
        };
        return copiedRoute;
      });
      return group;
    });
    // }
    // Debounce processing for wait = 300ms START
    // const userHasInputtedVehicleContGroupsInfo = this.hasUserInputVehicleContGroups(values);

    const totalDistance = thisRoutes.reduce((distance, route) => distance + (route.Distance ?? 0), 0);

    // điểm bắt đầu chuyến
    const TruckingPlanStartingPointId = thisRoutes[0]?.StartingPointId;
    // điểm kết thúc chuyến
    const lastRouteIndex = thisRoutes.length ? thisRoutes.length - 1 : 0;
    const TruckingPlanDestinationPointId = thisRoutes[lastRouteIndex]?.DestinationId;

    const params = {
      vehicleContGroups,
      customerId: thisCustomerId,
      truckingTypeId: thisTruckingTypeId,
      goodsCategoryId: thisGoodsCategoryId,
      packageQuantity: thisPackageQuantityPerVehicle,
      weight: thisWeightPerVehicle,
      weightPerPackage: thisWeightPerPackage,
      receiveWeight: thisWeightPerVehicle,
      deliveryWeight: this.returnDeliveryWeight(isCalculateByWeightIs97PercentWeight, thisWeightPerVehicle),
      isDeliveryWeightCalculating: this?.props?.formData?.IsDeliveryWeightCalculating ?? false,
      length: thisLength,
      width: thisWidth,
      height: thisHeight,
      isGoodConsolidation: false,
      calculateByWeight: thisCalculateByWeight,
      totalDistance,
      TruckingPlanStartingPointId,
      TruckingPlanDestinationPointId,
      consignmentGoodsTypeId
    };
    this.setState({
      oilNormLoading: true,
      travelFeeLoading: true,
      truckingFeeLoading: true
    });
    // if (userHasInputtedVehicleContGroupsInfo) {
    return Promise.allSettled([
      this.calculatingOilNorm(params),
      this.calculatingTravelFeeNorm(params),
      this.calculatingTruckingFeeNorm(params),
      this.calculatingOutSourceTruckingFee(params)
    ]);
    // } else {
    // }
  }

  //   calculatingNorm(nextProps) {
  //     const nextRoutes = nextProps.formData.Routes;
  //     const nextVehicleContGroups = nextProps.formData.VehicleContGroups;
  //     const nextCustomerId = getValue(nextProps.formData.CustomerId);
  //     const nextTruckingTypeId = getValue(nextProps.formData?.TruckingTypeId);
  //     const nextGoodsCategoryId = getValue(nextProps.formData.GoodsCategoryId);
  //     const nextPackageQuantity = numberOf(nextProps.formData.PackageQuantity);
  //     const nextTotalWeight = numberOf(nextProps.formData.TotalWeight);
  //     const nextVehicleQuantity = numberOf(nextProps.formData.VehicleQuantity);
  //     const nextWeightPerVehicle = nextVehicleQuantity === 0 ? 0 : nextTotalWeight / nextVehicleQuantity;
  //     const nextWeightPerPackage = nextPackageQuantity === 0 ? 0 : nextTotalWeight / nextPackageQuantity;
  //     const nextPackageQuantityPerVehicle = nextVehicleQuantity === 0 ? 0 : nextPackageQuantity / nextVehicleQuantity;
  //     const nextLength = numberOf(nextProps.formData.Length);
  //     const nextWidth = numberOf(nextProps.formData.Width);
  //     const nextHeight = numberOf(nextProps.formData.Height);
  //     const nextCalculateByWeight = getValue(nextProps.formData.CalculateByWeight);

  //     const currentRoutes = this.props.formData.Routes;
  //     const currentVehicleContGroups = this.props.formData.VehicleContGroups;
  //     const currentCustomerId = getValue(this.props.formData.CustomerId);
  //     const currentTruckingTypeId = getValue(this.props.formData?.TruckingTypeId);
  //     const currentGoodsCategoryId = getValue(this.props.formData.GoodsCategoryId);
  //     const currentTotalWeight = numberOf(this.props.formData.TotalWeight);
  //     const currentPackageQuantity = numberOf(this.props.formData.PackageQuantity);
  //     const currentVehicleQuantity = numberOf(this.props.formData.VehicleQuantity);
  //     const currentWeightPerVehicle = currentVehicleQuantity === 0 ? 0 : currentTotalWeight / currentVehicleQuantity;
  //     const currentWeightPerPackage = currentPackageQuantity === 0 ? 0 : currentTotalWeight / currentPackageQuantity;
  //     const currentPackageQuantityPerVehicle =
  //       currentVehicleQuantity === 0 ? 0 : currentPackageQuantity / currentVehicleQuantity;
  //     const currentLength = numberOf(this.props.formData.Length);
  //     const currentWidth = numberOf(this.props.formData.Width);
  //     const currentHeight = numberOf(this.props.formData.Height);
  //     const currentCalculateByWeight = getValue(this.props.formData.CalculateByWeight);

  //     const routeIsChanged = this.isRoutesChange(nextRoutes, currentRoutes);
  //     const vehicleContGroupsIsChanged = nextVehicleContGroups !== currentVehicleContGroups;
  //     const customerIdIsChanged = nextCustomerId !== currentCustomerId;
  //     const truckingTypeIdIsChanged = nextTruckingTypeId !== currentTruckingTypeId;
  //     const goodsCategoryIdIsChanged = nextGoodsCategoryId !== currentGoodsCategoryId;
  //     const packageQuantityIsChanged = !floatEquals(nextPackageQuantityPerVehicle, currentPackageQuantityPerVehicle);
  //     const weightIsChanged = !floatEquals(nextWeightPerVehicle, currentWeightPerVehicle);
  //     const weightPerPackageIsChanged = !floatEquals(nextWeightPerPackage, currentWeightPerPackage);
  //     const lengthIsChanged = !floatEquals(nextLength, currentLength);
  //     const widthIsChanged = !floatEquals(nextWidth, currentWidth);
  //     const heightIsChanged = !floatEquals(nextHeight, currentHeight);
  //     const isCalculateByWeightIsChanged = nextCalculateByWeight !== currentCalculateByWeight;

  //     if (
  //       routeIsChanged ||
  //       vehicleContGroupsIsChanged ||
  //       customerIdIsChanged ||
  //       truckingTypeIdIsChanged ||
  //       goodsCategoryIdIsChanged ||
  //       packageQuantityIsChanged ||
  //       weightIsChanged ||
  //       weightPerPackageIsChanged ||
  //       lengthIsChanged ||
  //       widthIsChanged ||
  //       heightIsChanged ||
  //       isCalculateByWeightIsChanged
  //     ) {
  //       let vehicleContGroups = nextVehicleContGroups;

  //       // if (routeIsChanged) {
  //       vehicleContGroups = nextVehicleContGroups.map((group) => {
  //         group.routes = nextRoutes.map((route) => {
  //           const copiedRoute = {
  //             ...route,
  //             DeliveryWeight: nextWeightPerVehicle,
  //             ReceiveWeight: nextWeightPerVehicle,
  //             PackageQuantity: nextPackageQuantityPerVehicle
  //           };
  //           return copiedRoute;
  //         });
  //         return group;
  //       });
  //       // }
  //       // Debounce processing for wait = 300ms START
  //       const userHasInputtedVehicleContGroupsInfo = this.hasUserInputVehicleContGroups(nextProps.formData);
  //       if (userHasInputtedVehicleContGroupsInfo) {
  //         const params = {
  //           vehicleContGroups,
  //           customerId: nextCustomerId,
  //           truckingTypeId: nextTruckingTypeId,
  //           goodsCategoryId: nextGoodsCategoryId,
  //           packageQuantity: nextPackageQuantityPerVehicle,
  //           weight: nextWeightPerVehicle,
  //           weightPerPackage: nextWeightPerPackage,
  //           receiveWeight: nextWeightPerVehicle,
  //           deliveryWeight: nextWeightPerVehicle,
  //           isDeliveryWeightCalculating: false,
  //           length: nextLength,
  //           width: nextWidth,
  //           height: nextHeight,
  //           isGoodConsolidation: false,
  //           calculateByWeight: nextCalculateByWeight
  //         };
  //         this.setState({ oilNormLoading: true });
  //         this.setState({ travelFeeLoading: true });
  //         this.setState({ truckingFeeLoading: true });
  //         clearTimeout(this.timeout);
  //         this.timeout = setTimeout(() => {
  //           this.calculatingOilNorm(params);
  //           this.calculatingTravelFeeNorm(params);
  //           this.calculatingTruckingFeeNorm(params);
  //         }, 300);
  //       }
  //       // Debounce processing for wait = 300ms END
  //     }
  //   }

  getWeightPerVehicle(props) {
    const { TotalWeight = 0, VehicleQuantity = 0 } = props.formData;
    const vehicleQuantity = Math.round(VehicleQuantity);
    let result = 0;
    if (vehicleQuantity > 1e-6 && vehicleQuantity < -1e6) {
      result = TotalWeight / vehicleQuantity;
    }
    return result;
  }

  getPackageNumbersPerVehicle(props) {
    const { PackageQuantity = 0, VehicleQuantity = 0 } = props.formData;
    const vehicleQuantity = Math.round(VehicleQuantity);
    const packageQuantity = Math.round(PackageQuantity);

    let result = 0;

    if (vehicleQuantity > 1e-6 && vehicleQuantity < -1e-6) {
      result = Math.round(packageQuantity / vehicleQuantity);
    }
    return result;
  }

  // isFirstRoute: check có phải tuyến đầu tiên trong chuyến (index = 0), sử dụng để tính ĐM đối với 1 số KH
  createInputParams(group, route, params, type, isFirstRoute, isOutSource) {
    //TODO: check has RelatedAddressId to fetch norm
    const address = getAddressCalculateNorm(route, type);
    const startingPointId = address.startingPoint;
    const destinationId = address.destinationPoint;
    const isLoad = !!route.IsLoad;
    const distance = route.Distance;

    const tractorTrailerId = getValue(group.TractorTrailerId);
    const joiningTruckingPlanId = getValue(group?.JoiningTruckingPlanId);
    const transportCompanyId = group?.TractorTrailerId?.TransportCompanyId;
    const vehicleCategoryId = group?.TractorTrailerId?.VehicleCategory?.Id;
    const semiTrailerCategoryId =
      group.TractorTrailerId && group.TractorTrailerId.SemiTrailer
        ? group.TractorTrailerId.SemiTrailer.SemiTrailerCategoryId
        : null;
    const FullContCategoryId1Obj = getObject(group.FullContCategoryId1, this.props.contCategories);
    const FullContCategoryId2Obj = getObject(group.FullContCategoryId2, this.props.contCategories);
    const contUnitId1 = FullContCategoryId1Obj && FullContCategoryId1Obj.UnitId ? FullContCategoryId1Obj.UnitId : null;
    const contUnitId2 = FullContCategoryId2Obj && FullContCategoryId2Obj.UnitId ? FullContCategoryId2Obj.UnitId : null;
    const contCategoryId1 = FullContCategoryId1Obj ? FullContCategoryId1Obj.Id : null;
    const contCategoryId2 = FullContCategoryId2Obj ? FullContCategoryId2Obj.Id : null;

    const { weight = 0, weightPerPackage = 0, length = 0, width = 0, height = 0 } = params;
    const inputParams = {
      ...params,
      startingPointId,
      destinationId,
      isLoad,
      distance,
      tractorTrailerId,
      contCategory: concatenateContCategory(contCategoryId1, contCategoryId2),
      contCategoryId1,
      contCategoryId2,
      contUnitId1,
      contUnitId2,
      moocId: semiTrailerCategoryId,
      weight: isLoad ? weight : 0,
      weightPerPackage: isLoad ? weightPerPackage : 0,
      length: isLoad ? length : 0,
      width: isLoad ? width : 0,
      height: isLoad ? height : 0,
      calculatingNormFirstRoute: isFirstRoute,
      transportCompanyId,
      customerId: isOutSource ? transportCompanyId : params.customerId ?? null,
      calculatingCategoryId: group?.CalculatingCategoryId?.Id ?? CALCULATING_CATEGORY_NORMAL_TYPE_ID,
      routeIndex: route?.routeIndex,
      routeDefault: params.routes,
      vehicleCategoryId,
      joiningTruckingPlanId,
      DepartureDate: group?.TruckingDate ? moment(group?.TruckingDate, 'YYYY-MM-DDTHHmmss').format('YYYY-MM-DD') : null
    };
    delete inputParams['vehicleContGroups'];
    return inputParams;
  }

  calculatingOilNorm(params) {
    //TODO: check calculate norm mode
    const calculateOilNormMode = getModeSettings(
      this.props.allSettingInfos,
      GROUP_SETTING_INFOS.Calculate_oil_norm.GroupId,
      GROUP_SETTING_INFOS.Calculate_oil_norm.Name
    );
    const calculateOilNormByRoute = calculateOilNormMode === CALCULATE_OIL_NORM_MODE.ByRoute;
    const addressType = !calculateOilNormByRoute ? CALCULATE_BY_ROOT_ADDRESS : CALCULATE_FROM_DETAIL_TO_EXTEND_ADDRESS;
    const { vehicleContGroups } = params;
    const calFunction = this.props.functions[OIL_NORM_KEY];
    const settingField = this.props.settingFields[OIL_NORM_SCREEN].flattedColumns;
    return vehicleContGroups.forEach((group) => {
      const tractorTrailerId = group.TractorTrailerId;
      if (tractorTrailerId) {
        group.routes.map((route, index) => {
          const inputParams = this.createInputParams(
            group,
            { ...route, routeIndex: index },
            params,
            addressType,
            !index
          );
          // const convertedInputParams = convertMapToList(inputParams);
          return calFunction
            ? calFunction(inputParams)(httpClient, { convertMapToList, settingField }).then((res) => {
                Object.keys(res).forEach((field) => {
                  route[field] = res[field];
                });
                return route;
              })
            : Promise.resolve(route);
        });
      }
    });
  }

  calculatingTravelFeeNorm(params) {
    const { vehicleContGroups } = params;
    const calFunction = this.props.functions[TRAVEL_FEE_KEY];
    const settingField = this.props.settingFields[TRAVEL_FEE_SCREEN].flattedColumns;
    return vehicleContGroups.forEach((group) => {
      const tractorTrailerId = group.TractorTrailerId;
      if (tractorTrailerId) {
        group.routes.map((route, index) => {
          const inputParams = this.createInputParams(
            group,
            { ...route, routeIndex: index },
            params,
            CALCULATE_BY_EXTENDS_ADDRESS,
            !index
          );
          // const convertedInputParams = convertMapToList(inputParams);
          return calFunction
            ? calFunction(inputParams)(httpClient, { convertMapToList, settingField }).then((res) => {
                Object.keys(res).forEach((field) => {
                  route[field] = res[field];
                });
                return route;
              })
            : Promise.resolve(route);
        });
      }
    });
  }

  calculatingTruckingFeeNorm(params) {
    const { vehicleContGroups } = params;
    const calFunction = this.props.functions[TRANSPORT_FEE_KEY];
    const settingField = this.props.settingFields[TRANSPORT_FEE_SCREEN].flattedColumns;
    return vehicleContGroups.forEach((group) => {
      const tractorTrailerId = group.TractorTrailerId;
      if (tractorTrailerId) {
        group.routes.map((route, index) => {
          const inputParams = this.createInputParams(
            group,
            { ...route, routeIndex: index },
            params,
            CALCULATE_BY_TRANSPORT_COST,
            !index
          );
          // const convertedInputParams = convertMapToList(inputParams);
          return calFunction
            ? calFunction(inputParams)(httpClient, { convertMapToList, settingField, TRUCKING_TYPE }).then((res) => {
                // console.log('calculatingTruckingFee result', res, { ...route });

                Object.keys(res).forEach((field) => {
                  route[field] = res[field];
                });
                return route;
              })
            : Promise.resolve(route);
        });
      }
    });
  }

  //TODO: Add outsource transport fee 18/10/2021 Chinhnv
  calculatingOutSourceTruckingFee = (params) => {
    const { vehicleContGroups } = params;
    const calFunction = this.props.functions[OUT_SOURCE_TRANSPORT_FEE_KEY];
    const settingField = this.props.settingFields[OUT_SOURCE_TRANSPORT_FEE_SCREEN].flattedColumns;
    return vehicleContGroups.forEach((group) => {
      const tractorTrailerId = group.TractorTrailerId;
      if (tractorTrailerId) {
        group.routes.map((route, index) => {
          const inputParams = this.createInputParams(
            group,
            { ...route, routeIndex: index },
            params,
            CALCULATE_BY_TRANSPORT_COST,
            !index,
            true
          );
          // const convertedInputParams = convertMapToList(inputParams);
          return calFunction
            ? calFunction(inputParams)(httpClient, { convertMapToList, settingField, TRUCKING_TYPE }).then((res) => {
                // console.log('calculatingTruckingFee result', res, { ...route });

                Object.keys(res).forEach((field) => {
                  route[field] = res[field];
                });
                return route;
              })
            : Promise.resolve(route);
        });
      }
    });
  };

  isRoutesChange(nextRoutes, currentRoutes) {
    let result = false;
    const nextRoutesIsNull = isNull(nextRoutes);
    const currentRoutesIsNull = isNull(currentRoutes);
    if (nextRoutesIsNull || currentRoutesIsNull) {
      result = nextRoutesIsNull !== currentRoutesIsNull;
    } else if (nextRoutes.length !== currentRoutes.length) {
      result = true;
    } else {
      result = nextRoutes.some((nextRoute, index) => {
        const currentRoute = currentRoutes[index];
        return this.isRouteChange(nextRoute, currentRoute);
      });
    }
    return result;
  }

  isRouteChange(nextRoute, currentRoute) {
    const fields = ['StartingPointId', 'DestinationId', 'Distance', 'IsLoad'];
    const result = fields.some((field) => {
      const nextFieldVal = getValue(nextRoute[field]);
      const currentFieldVal = getValue(currentRoute[field]);
      return nextFieldVal !== currentFieldVal;
    });
    return result;
  }

  componentWillUnmount() {
    if (this.timeout) {
      clearTimeout(this.timeout);
    }
  }

  toastError = (message) => {
    const displayMessage = message ? message : this.props.alertMessage;
    toast.error(displayMessage, {
      containerId: 'FastDispatcherFormNotificationToast',
      autoClose: TIME_SHOW_ALERT_MESS
    });
  };

  calculateVehicleQuantity(formData) {
    const TotalWeight = convertPriceNumber(valueOrDefault(formData.TotalWeight, 0));
    const VehicleWeight = convertPriceNumber(valueOrDefault(formData.VehicleWeight, 0));
    const vehicleQuantity = calculateVehicleQuantity(TotalWeight, VehicleWeight);
    return vehicleQuantity;
  }

  trackingVehicleChangeOfBulkTruckingType(nextProps) {
    if (nextProps.formData?.TruckingTypeId === TRUCKING_TYPE.BULK) {
      const vehicleQuantityChangeTrackingFields = ['TotalWeight', 'VehicleWeight'];
      const isChangeField = vehicleQuantityChangeTrackingFields.some(
        (field) => this.props.formData[field] !== nextProps.formData[field]
      );
      if (isChangeField) {
        const vehicleQuantity = this.calculateVehicleQuantity(nextProps.formData);
        nextProps.change('VehicleQuantity', vehicleQuantity);
      }
    }
  }

  renderContQuantity() {
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="ContQuantity">Số lượng CONT</Label>
              <Field
                type="number"
                name="ContQuantity"
                component={renderField}
                label="Nhập số lượng CONT"
                normalize={(value) => normalizeToPositiveNumber(value)}
              />
            </FormGroup>
          </Col>
        </Row>
      </Fragment>
    );
  }

  onChangePackageQuantity = (event) => {
    const value = this.props.formData.PackageQuantity;
    const vehicleQuantity = this.props?.formData?.VehicleQuantity;
    if (isNullOrEmpty(vehicleQuantity) || vehicleQuantity <= 0) {
      this.props.change('VehicleQuantity', value);
    }
  };

  onChangeCustomer = (e) => {
    this.setState({ customerSelected: e ? true : false });
    const GoodsCategoryId = e?.GoodsCategory ? e.GoodsCategory.Id : null;
    const truckingTypeInfoId = e?.TruckingTypeInfo ? e.TruckingTypeInfo?.Id : null;
    const consignmentGoodsTypeId = e?.GoodTypeInfo ? e?.GoodTypeInfo?.Id : null;
    const Vat = e?.Vat;
    this.props.change('GoodsCategoryId', GoodsCategoryId ? GoodsCategoryId : 1);

    this.props.change('Vat', Vat);

    this.props.change(
      'ConsignmentGoodsType',
      consignmentGoodsTypeId ? consignmentGoodsTypeId : this.props?.consignmentGoodTypes?.[0]?.Id
    );
    this.props.change('TruckingTypeId', truckingTypeInfoId ? truckingTypeInfoId : 1);
    const normalGoods = this.props?.goodCategories?.find((item) => item.Id === 1);
    const goods = this.props?.goodCategories?.find((item) => item.Id === GoodsCategoryId);
    this.setState({
      goods: normalizeToOptions(goods ? goods?.Goods : normalGoods.Goods, 'GoodsName')
    });
    if (e) {
      const startingPoint = e?.StartingPointId ?? null;
      const destination = e?.DestinationPointId ?? null;
      const routes = [
        { StartingPointId: startingPoint, DestinationId: destination, Distance: 10, IsLoad: true },
        { StartingPointId: destination, DestinationId: startingPoint, Distance: 10, IsLoad: false }
      ];
      this.getDistancePromise(routes).then((res) => {
        this.props.change('Routes', routes);
      });
      this.props.change('IsDeliveryWeightCalculating', e?.IsDeliveryWeightCalculating ?? null);
    } else {
      const routes = [
        { StartingPointId: null, DestinationId: null, Distance: 0, IsLoad: true },
        { StartingPointId: null, DestinationId: null, Distance: 0, IsLoad: false }
      ];
      this.props.change('Routes', routes);
      this.props.change('IsDeliveryWeightCalculating', null);
    }
  };

  onCreateCustomerOption = (value) => {
    const trimValue = value.CustomerName.trim();
    const customer = {
      ...value,
      CustomerName: trimValue,
      CustomerCategories: [
        {
          CustomerTypeId: 1
        }
      ]
    };
    return this.props.createCustomer(customer).then((res) => {
      this.props.fetchAllCustomers().then((allCustomersData) => {
        const allCustomers = allCustomersData.value.data.data;
        const customer = allCustomers.find((item) => item.CustomerName === trimValue);
        const customerValue = normalizeToOption(customer, 'CustomerName');
        this.props.change('CustomerId', customerValue);
        this.setModalVisible(false);
      });
    });
  };

  setModalVisible = (value, fieldName, defaultValue) => {
    this.setState({
      modalVisible: value,
      fieldNameCreate: fieldName,
      defaultValue
    });
  };

  renderBulkAtributeInfo() {
    const consignmentIsBulkTruckingType = this.props?.formData?.TruckingTypeId === TRUCKING_TYPE.BULK;
    const consignmentIsRetailTruckingType = this.props?.formData?.TruckingTypeId === TRUCKING_TYPE.RETAIL;

    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="TotalWeight">
                Trọng lượng (kg) <span className="text-danger"> * </span>
              </Label>
              <Field
                type="text"
                name="TotalWeight"
                component={renderField}
                placeholder="Nhập trọng lượng"
                normalize={(value) => normalizeInputToReadableString(value, false, false)}
              />
            </FormGroup>
          </Col>
          {consignmentIsBulkTruckingType && (
            <Col>
              <FormGroup>
                <Label for="goodtype">
                  Trọng lượng chở mỗi xe (kg) <span className="text-danger"> * </span>
                </Label>
                <Field
                  type="text"
                  name="VehicleWeight"
                  component={renderField}
                  label="Nhập trọng lượng chở mỗi xe"
                  normalize={(value) => normalizeInputToReadableString(value, false, false)}
                />
              </FormGroup>
            </Col>
          )}
          {consignmentIsRetailTruckingType && (
            <Col>
              <FormGroup>
                <Label for="goodtype">
                  Số kiện <span className="text-danger"> * </span>
                </Label>
                <Field
                  type="text"
                  name="PackageQuantity"
                  component={renderField}
                  label="Nhập số kiện"
                  normalize={(value) => normalizeInputToReadableString(value, false, false)}
                  onBlur={this.onChangePackageQuantity}
                />
              </FormGroup>
            </Col>
          )}
          <Col md={3}>
            <FormGroup>
              <Label for="no">
                Số lượng xe
                {consignmentIsRetailTruckingType && <span className="text-danger"> * </span>}
              </Label>
              <Field
                type="text"
                name="VehicleQuantity"
                component={renderField}
                label="Số lượng xe"
                normalize={(value) => normalizeInputToReadableString(value, false, false)}
                disabled={consignmentIsBulkTruckingType}
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        {consignmentIsRetailTruckingType && (
          <Row form>
            <Col>
              <FormGroup>
                <Label for="no">Dài (m)</Label>
                <Field
                  type="text"
                  name="Length"
                  component={renderField}
                  label="Nhập chiều dài kiện"
                  normalize={(value) => normalizeInputToReadableString(value, false, false)}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="no">Rộng (m)</Label>
                <Field
                  type="text"
                  name="Width"
                  component={renderField}
                  label="Nhập chiều rộng kiện"
                  normalize={(value) => normalizeInputToReadableString(value, false, false)}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="no">Cao (m)</Label>
                <Field
                  type="text"
                  name="Height"
                  component={renderField}
                  label="Nhập chiều cao kiện"
                  normalize={(value) => normalizeInputToReadableString(value, false, false)}
                />
              </FormGroup>
            </Col>
          </Row>
        )}
      </Fragment>
    );
  }

  renderBasicConsignmentInfo() {
    return (
      <Row form>
        <Col>
          <FormGroup>
            <Label for="CustomerId">
              Khách hàng <span className="text-danger"> * </span>
            </Label>
            <Field
              type="select"
              name="CustomerId"
              options={this.props.allCustomers}
              component={CreatableSelectInput}
              placeholder="Chọn khách hàng"
              onChange={(e) => this.onChangeCustomer(e)}
              onCreateOption={(value) => this.setModalVisible(true, 'CustomerId', value)}
            />
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label for="ContractUnitPrice">VAT (%)</Label>
            <Field
              name="Vat"
              type="number"
              component={renderField}
              validate={[maxValue100, minValue0]}
              label="Nhập vào VAT %"
            />
          </FormGroup>
        </Col>
        {/* {this.props.editType === 'update' && (
          <Col>
            <FormGroup>
              <Label for="ConsignmentId">
                Mã lô <span className="text-danger"> * </span>
              </Label>
              <Field type="text" name="ConsignmentId" placeholder="Mã lô" component={renderField} disabled />
            </FormGroup>
          </Col>
        )} */}
      </Row>
    );
  }

  onChangeTruckingTypeId = (value) => {
    const truckingTypeId = value?.target?.value;

    if (truckingTypeId && truckingTypeId == TRUCKING_TYPE.BULK) {
      const calculateByWeightValue = getDefaultValueCaculateByWeightSetting(this.props.allSettingInfos);

      this.props.change('CalculateByWeight', calculateByWeightValue);
    } else {
      this.props.change('CalculateByWeight', null);
    }
    // do not use === cause truckingTypeId is string
    if (truckingTypeId == TRUCKING_TYPE.CONT) {
      const FullContCategoryId1 = FullContCategoryId1Default;
      const contInfo = composeContInfo(null, FullContCategoryId1, null, null, this.props.contCategories);
      const newContInfos = [contInfo];
      this.props.setContInfo(newContInfos);
      const VehicleContGroups = [{ TruckingDate: moment().format('YYYY-MM-DDTHH:mm:ss'), FullContCategoryId1 }];
      this.props.change('VehicleContGroups', VehicleContGroups);
    } else {
      const newContInfos = [];
      this.props.setContInfo(newContInfos);
      const VehicleContGroups = [{ TruckingDate: moment().format('YYYY-MM-DDTHH:mm:ss') }];
      this.props.change('VehicleContGroups', VehicleContGroups);
    }
  };

  onChangeGoodCateogryId(goodCategory) {
    this.props.change('GoodsId', null);
    let goodOptions = [];
    if (goodCategory) {
      const goods = goodCategory.Goods;
      goodOptions = normalizeToOptions(goods, 'GoodsName');
    }
    this.setState({ goods: goodOptions });
  }

  renderConsignmentInfo() {
    return (
      <Fragment>
        {this.renderBasicConsignmentInfo()}
        <Row form style={{ marginTop: '23px' }}>
          <Col md={12}>
            <Label for="no">Hình thức vận chuyển hàng</Label>
          </Col>
        </Row>
        <div style={{ border: 'solid 1px #c8ced3', padding: '8px 12px', borderRadius: '8px', marginBottom: '8px' }}>
          <Row form>
            <Col>
              <FormGroup>
                <Label for="numberOfCar">
                  Hình thức <span className="text-danger"> * </span>
                </Label>
                <Field
                  type="select"
                  name="TruckingTypeId"
                  options={ODR_MNG_INPUT_TRUCKING_TYPE_OPTIONS}
                  component={SelectInput}
                  placeholder="Chọn hình thức vận chuyển hàng"
                  normalize={(value) => numberOf(value)}
                  onChange={(value) => this.onChangeTruckingTypeId(value)}
                ></Field>
              </FormGroup>
            </Col>
            {/* {this.props.formData.TruckingTypeId !== TRUCKING_TYPE.RETAIL && ( */}
            <Col>
              <FormGroup>
                <Label for="no">
                  Loại lô hàng <span className="text-danger"> * </span>
                </Label>
                <Field
                  name="ConsignmentGoodsType"
                  type="select"
                  options={this.props.consignmentGoodTypes}
                  component={SearchableSelectInput}
                  placeholder="Chọn loại lô hàng"
                />
              </FormGroup>
            </Col>
            {/* )} */}
          </Row>
          {this.props?.formData?.TruckingTypeId === TRUCKING_TYPE.CONT && this.renderContQuantity()}
          {[TRUCKING_TYPE.BULK, TRUCKING_TYPE.RETAIL].includes(this.props?.formData?.TruckingTypeId) &&
            this.renderBulkAtributeInfo()}
        </div>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="no">
                Loại hàng <span className="text-danger"> * </span>
              </Label>
              <Field
                name="GoodsCategoryId"
                type="select"
                options={this.props.goodCategories}
                component={SearchableSelectInput}
                placeholder="Chọn loại hàng"
                onChange={(goodCategory) => this.onChangeGoodCateogryId(goodCategory)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="no">Tên hàng</Label>
              <Field
                name="GoodsId"
                type="select"
                options={this.state.goods}
                component={SearchableSelectInput}
                placeholder="Chọn tên hàng"
              />
            </FormGroup>
          </Col>
        </Row>
      </Fragment>
    );
  }

  onCreateOption = (value, index, field) => {
    const payload = {
      Address: value
    };
    return this.props.createRouteAddress(payload).then((res) => {
      const value = res.value.data.data;
      const changedValue = { ...value, value: value.Id, label: value.Address };
      // const changedValue = {value: value.Id};
      this.props.fetchAllRouteAddresses().then((res1) => {
        setTimeout(() => {
          this.props.change(`Routes[${index}].${field}`, changedValue);
          this.onChangeDestination(changedValue, index);
        }, 1000);
      });
    });
  };

  onAddNewRouteGroup = () => {
    const currentRoutes = this.props.selectedRouteValues;
    const length = currentRoutes.length;
    let lastRoute = currentRoutes[length - 1];
    const routeNextToLast = currentRoutes[length - 2];
    const newRoute = {
      StartingPointId: routeNextToLast.DestinationId,
      DestinationId: null,
      Distance: 0,
      IsLoad: true
    };
    lastRoute = {
      ...lastRoute,
      StartingPointId: null,
      Distance: 0,
      IsLoad: lastRoute.IsLoad ? true : false
    };
    this.getDistancePromise([newRoute, lastRoute]).then((res) => {
      currentRoutes.splice(length - 1, 1, newRoute, lastRoute);
      this.props.change('Routes', currentRoutes);
    });
  };

  onRemoveRouteGroup = () => {
    const currentRoutes = this.props.selectedRouteValues;
    const length = currentRoutes.length;
    if (length < 3) return;
    let lastRoute = currentRoutes[length - 1];
    let routeNextToDelete = currentRoutes[length - 3];
    lastRoute = {
      ...lastRoute,
      StartingPointId: routeNextToDelete.DestinationId,
      Distance: 0
    };
    this.getDistancePromise([lastRoute]).then((res) => {
      currentRoutes.splice(length - 2, 2, lastRoute);
      this.props.change('Routes', currentRoutes);
    });
  };

  onChangeDestination = (value, index) => {
    const currentRoutes = this.props.selectedRouteValues;
    const destinationId = getValue(value);
    const relatedAddressId = value?.RelatedAddressId ?? null;
    let indexRoute = currentRoutes[index];
    indexRoute = {
      ...indexRoute,
      DestinationId: destinationId,
      Destination: value,
      DestinationRelatedAddressId: relatedAddressId
    };
    const routes = [indexRoute];
    if (index < currentRoutes.length - 1) {
      let nextIndexRoute = currentRoutes[index + 1];
      nextIndexRoute = {
        ...nextIndexRoute,
        StartingPointId: destinationId,
        StartingPoint: value,
        StartingPointRelatedAddressId: relatedAddressId
      };
      routes.push(nextIndexRoute);
    }

    this.getDistancePromise(routes).then((res) => {
      currentRoutes.splice(index, routes.length, ...routes);
      this.props.change('Routes', currentRoutes);
    });
  };

  onChangeStartingPoint = (value, index) => {
    const currentRoutes = this.props.selectedRouteValues;
    const startingPointId = getValue(value);
    const relatedAddressId = value?.RelatedAddressId ?? null;
    let indexRoute = currentRoutes[index];
    const lastRouteIndex = currentRoutes.length - 1;
    indexRoute = {
      ...indexRoute,
      StartingPointId: startingPointId,
      StartingPoint: value,
      StartingPointRelatedAddressId: relatedAddressId
    };
    const routes = [indexRoute];
    if (index === FIRST_ROUTE) {
      // Set last destination = first startingpoint id if it is not set
      const lastRoute = currentRoutes[lastRouteIndex];
      const newLastRoute = {
        ...lastRoute,
        DestinationId: lastRoute.DestinationId ? lastRoute.DestinationId : startingPointId,
        Destination: lastRoute.DestinationId ? lastRoute.Destination : value,
        DestinationRelatedAddressId: relatedAddressId
      };
      routes.push(newLastRoute);
    }

    this.getDistancePromise(routes).then((res) => {
      currentRoutes.splice(index, 1, routes[FIRST_ROUTE]);
      if (routes.length > 1) {
        currentRoutes.splice(lastRouteIndex, 1, routes[routes.length - 1]);
      }
      this.props.change('Routes', currentRoutes);
    });
  };

  onChangeDistance = (event, index) => {
    // const currentRoutes = this.props.selectedRouteValues;
    // let indexRoute = currentRoutes[index];
    // const value = this.props.selectedRouteValues[index];
    // indexRoute = {
    //   ...indexRoute,
    //   Distance: value ? value : 0
    // };
    // currentRoutes.splice(index, 1, indexRoute);
    // this.props.change('Routes', currentRoutes);
  };

  onChangeIsLoad = (event, index) => {
    const value = event.target.checked;
    const currentRoutes = this.props.selectedRouteValues;
    let indexRoute = currentRoutes[index];
    indexRoute = {
      ...indexRoute,
      IsLoad: value
    };
    const newRoutes = [...currentRoutes];
    newRoutes.splice(index, 1, indexRoute);
    this.props.change('Routes', newRoutes);
  };

  getDistancePromise(routes) {
    return routes.reduce((previousPromise, route, index) => {
      return previousPromise.then((previousRes) => {
        return httpClient
          .get(distanceUrl, {
            params: {
              startingPointId: getValue(route.StartingPointId),
              destinationId: getValue(route.DestinationId)
            }
          })
          .then((res) => {
            if (res.data.data) {
              routes[index].Distance = res.data.data.Distance;
            } else {
              routes[index].Distance = 0;
            }
          });
      });
    }, Promise.resolve());
  }

  setAddressModalVisible = (value, fieldName, defaultValue) => {
    this.setState({
      modalAddressVisible: value,
      fieldNameCreate: fieldName,
      defaultValue
    });
  };

  renderRouteInfo() {
    const selectedConsignment = this.props.formData?.TruckingTypeId;
    const isConsignmentTypeIsRoi = selectedConsignment === TRUCKING_TYPE.BULK;

    return (
      <Fragment>
        <Row form>
          <Col md={3}>
            <Label for="no">Tuyến đường</Label>
          </Col>
        </Row>
        <div style={{ border: 'solid 1px #c8ced3', padding: '8px 12px', borderRadius: '8px' }}>
          <FieldArray
            name="Routes"
            component={RouteGroups}
            onCreateOption={this.onCreateOption}
            allAddresses={this.props.allAddresses}
            selectedRouteValues={this.props.selectedRouteValues}
            onAddNewField={this.onAddNewRouteGroup}
            onRemoveField={this.onRemoveRouteGroup}
            onChangeDestination={this.onChangeDestination}
            onChangeStartingPoint={this.onChangeStartingPoint}
            onChangeDistance={this.onChangeDistance}
            onChangeIsLoad={this.onChangeIsLoad}
            isEditForm={this.props.editType === 'update'}
            loading={this.props.allAddressesLoading}
            setAddressModalVisible={this.setAddressModalVisible}
          />
        </div>

        {/* TODO: checkbox tinh toan cuoc van chuyen theo tuyen/ chuyen cho hang roi*/}
        {isConsignmentTypeIsRoi && (
          <Row form>
            <Col>
              <FormGroup>
                <Label for="no">
                  Cước VC tính theo ? <span className="text-danger">*</span>
                </Label>
                <Field
                  type="select"
                  name="CalculateByWeight"
                  component={SearchableSelectInput}
                  options={TRUCKING_FEE_BY_WEIGHT_OPTIONS}
                  placeholder="Lựa chọn"
                  validate={checkValueSelect}
                />
              </FormGroup>
            </Col>
          </Row>
        )}
      </Fragment>
    );
  }

  showAddCarModal() {
    this.setState({
      showAddCar: true
    });
  }

  onChangeJoiningTruckingPlanId(value, index) {
    const { VehicleContGroups } = this.props.formData;
    if (value) {
      const VehicleContGroup = {
        ...VehicleContGroups[index],
        CustomerId: value.TransportCompanyId ?? null,
        TractorTrailerId: value.TractorTrailerId ?? null,
        TruckingDate: value.TruckingDate ? moment(value.TruckingDate).format('yyyy-MM-DD') : null,
        FullContCategoryId1: value.ContSerialNo1?.ContCategory?.Id ?? FullContCategoryId1Default,
        FullContCategoryId2: value.ContSerialNo2?.ContCategory?.Id ?? null,
        ContCategory: value.ContSerialNo1?.ContCategory.Abbr,
        CalculatingCategoryId: value?.CalculatingCategoryId ?? null
        // FullContSerialNo1: value?.ContSerialNo1?.ContSerialNo ?? null,
        // FullContSerialNo2: value?.ContSerialNo2?.ContSerialNo ?? null,
        // ContSerialNo: value?.ContSerialNo1?.ContSerialNo,
      };
      VehicleContGroups[index] = VehicleContGroup;

      this.props.change('VehicleContGroups', VehicleContGroups);
      const contInfos = VehicleContGroups.map((item, i) => {
        return item?.ContCategory ?? "20'DC";
      });
      this.props.setContInfo(contInfos);
    }
  }

  clearJoiningTruckingPlanId(index) {
    const { VehicleContGroups } = this.props.formData;
    const newVehicleContGroups = VehicleContGroups.map((item, i) => {
      if (index === i) {
        return {
          ...item,
          JoiningTruckingPlanId: null
        };
      } else {
        return { ...item };
      }
    });
    this.props.change('VehicleContGroups', newVehicleContGroups);
  }
  updateVehicleContGroups(name, value, index) {
    const { VehicleContGroups } = this.props.formData;
    VehicleContGroups[index] = {
      ...VehicleContGroups[index],
      [name]: value
    };
    this.props.change('VehicleContGroups', VehicleContGroups);
  }
  renderDriverInfo() {
    // const { CustomerId = null } = this.props.formData;
    // const customerIdValue = getValue(CustomerId);
    // const IsPrimaryCompany = CustomerId?.IsPrimaryCompany ? true : false;
    return (
      // this.state.customerSelected && (
      <Fragment>
        {this.state.showMessage && (
          <Fragment>
            <br />
            <Alert color="secondary">{this.state.errorMessage}</Alert>
          </Fragment>
        )}
        <Table className="list-car">
          <thead>
            <tr className="text-center">
              {/* <Th width={50}>STT</Th> */}
              <Th width={200} className="pl-0 pr-0">
                Mã chuyến ghép
              </Th>
              <Th width={200} className="pl-0 pr-0">
                Chủ xe
              </Th>
              <Th width={200} className="pl-0 pr-0">
                Số xe
              </Th>
              <Th width={200} className="pl-0 pr-0">
                Áp dụng chuyến
              </Th>
              {this.props?.formData?.TruckingTypeId === TRUCKING_TYPE.CONT ? (
                <Th width={200}>
                  CONT ({`${getTotalContNumber(this.props.formData)}/${this.props.formData.ContQuantity}`}){' '}
                  <span className="text-danger"> * </span>
                </Th>
              ) : (
                <Th width={200}>
                  Số chuyến (
                  {`${sum(
                    ...(this.props.formData.VehicleContGroups ? this.props.formData.VehicleContGroups : []).map(
                      (group) => valueOf(group.TripNumbers)
                    )
                  )}/${this.props.formData.VehicleQuantity}`}
                  ) <span className="text-danger"> * </span>
                </Th>
              )}

              <Th width={200}>
                Ngày đi <span className="text-danger"> * </span>
              </Th>
              <Th width={200}>Ngày đóng hàng</Th>
              {this.props?.formData?.TruckingTypeId === TRUCKING_TYPE.CONT ? <Th width={50}></Th> : null}
            </tr>
          </thead>
          <tbody>
            <FieldArray
              name="VehicleContGroups"
              component={VehicleContGroups}
              onChangeJoiningTruckingPlanId={(value, index) => this.onChangeJoiningTruckingPlanId(value, index)}
              clearJoiningTruckingPlanId={(index) => this.clearJoiningTruckingPlanId(index)}
              updateVehicleContGroups={(name, value, index) => this.updateVehicleContGroups(name, value, index)}
              calculatingCategories={this.props.calculatingCategories}
              // transportCompanies={this.props.allTransportCompanies.filter(
              //   (item) => item.Id !== customerIdValue || IsPrimaryCompany
              // )}
              // departments={this.props.allDepartments}
              // cars={this.props.allCars}
              truckingTypeId={this.props?.formData?.TruckingTypeId}
            />
          </tbody>
        </Table>
        <Row form></Row>
      </Fragment>
    );
  }

  renderExtraInfo() {
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label>Số ngày lưu ca</Label>
              <Field type="text" name="OverTime" component={renderField} placeholder="Nhập số ngày lưu ca" />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label>Trạng thái</Label>
              <Field
                type="select"
                name="TrunckingStatusId"
                component={SearchableSelectInput}
                placeholder="Chọn trạng thái"
                options={this.props.statuses}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label>Ghi chú</Label>
              <Field type="textarea" name="Note" component={renderField} />
            </FormGroup>
          </Col>
        </Row>
      </Fragment>
    );
  }

  onCloseModal() {
    this.props.onCloseModal();
  }

  renderButton() {
    const { invalid, submitting, pristine, handleSubmit } = this.props;
    return (
      <Fragment>
        {/* footer */}
        <FormGroup className="submitSection">
          <Button
            className="float-right  mt-2"
            style={{ backgroundColor: '#41BE6B', color: 'white' }}
            // type="submit"
            disabled={invalid || submitting || pristine}
            onClick={handleSubmit((values) => this.onHandleSubmit(values, FAST_DISPATCHER_FORM, BTN_SAVE_AND_CONTINUE))}
          >
            <i className="fa fa-save"></i>&nbsp; Lưu và tiếp tục
          </Button>
          <Button
            className="float-right  mt-2"
            color="success"
            // type="submit"
            disabled={invalid || submitting || pristine}
            onClick={handleSubmit((values) => this.onHandleSubmit(values, FAST_DISPATCHER_FORM))}
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button className="float-right  mt-2" color="secondary" onClick={() => this.onCloseModal()}>
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </FormGroup>
      </Fragment>
    );
  }

  hasUserInputVehicleContGroups(payload) {
    const tractorTrailers = [];
    let result = true;
    payload.VehicleContGroups.forEach((group) => {
      const TractorTrailerId = group.TractorTrailerId;
      const contInfo = group.FullContCategoryId1;
      const TripNumbers = group.TripNumbers;
      if (TractorTrailerId && (contInfo || TripNumbers)) {
        const data = {
          ...group,
          TractorTrailerId: getValue(group.TractorTrailerId)
        };
        tractorTrailers.push(data);
      }
    });
    if (tractorTrailers.length === 0) {
      result = false;
    }
    return result;
  }

  validateVehicleCont(payload) {
    // const userHasInputVehicleContGroups = this.hasUserInputVehicleContGroups(payload);
    const userInputIsOverMaximum = isOverMaximum(payload);
    let showMessage = false;
    let errorMessage = '';
    // if (!userHasInputVehicleContGroups) {
    //   showMessage = true;
    //   errorMessage = 'Bạn phải nhập ít nhập 1 xe';
    // } else
    if (userInputIsOverMaximum) {
      showMessage = true;
      errorMessage = 'Bạn đã nhập quá số lượng cho phép';
    }
    this.setState({
      showMessage: showMessage,
      errorMessage: errorMessage
    });
    // return userHasInputVehicleContGroups && !userInputIsOverMaximum;
    return !userInputIsOverMaximum;
  }

  onHandleSubmit = (payload, type, isContinue) => {
    if (type === FAST_DISPATCHER_FORM) {
      const isValid = this.validateVehicleCont(payload);
      if (isValid) {
        this.setState({ showMessage: false });
        this.calculatingNormOnSubmit(payload).finally((res) => {
          this.props.onSubmitEdit(payload, isContinue);
          this.setState({
            oilNormLoading: false,
            travelFeeLoading: false,
            truckingFeeLoading: false
          });
        });
      } else {
        this.timeout = setTimeout(() => {
          this.setState({ showMessage: false });
        }, ALERT_TIME_OUT_IN_MILIS);
      }
    }
  };

  onClickCloseAddCarModal = () => {
    this.setState({ showAddCar: false });
  };

  onSubmitAddCar = (payload) => {
    payload.TransportCompanyId = getValue(payload.TransportCompanyId);
    payload.DriverFirstName = payload.DriverFirstName ? payload.DriverFirstName : null;
    payload.DriverLastName = payload.DriverLastName ? payload.DriverLastName : null;
    payload.DriverPhoneNumber = payload.DriverPhoneNumber ? payload.DriverPhoneNumber : null;
    this.props.createVehicleDriver(payload).then((res) => {
      this.props.getAllCar().then((res) => {
        this.setState({ showAddCar: false });
      });
    });
  };

  renderAddCarModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.showAddCar}
                toggle={() => this.onClickCloseAddCarModal()}
                className={'modal-primary modal-lg '}
              >
                <ModalHeader toggle={() => this.onClickCloseAddCarModal()}>Thêm xe</ModalHeader>
                <ModalBody>
                  <AddCar
                    formData={this.state.editData}
                    onSubmitEdit={(payload) => this.onSubmitAddCar(payload)}
                    onCloseModal={() => this.onClickCloseAddCarModal()}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderAddCarButton() {
    return (
      <Row style={{ marginTop: 12 }}>
        <Col>
          <Button
            color="success"
            onClick={() => {
              this.showAddCarModal();
            }}
            className="mr-0"
          >
            <i className="fa fa-plus-circle" />
            <span style={{ fontSize: 14 }}> Thêm xe</span>
          </Button>
        </Col>
      </Row>
    );
  }

  renderForm = () => {
    return (
      <OverlayWrapper>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="CustomerName">
                  Tên khách hàng <span className="text-danger">*</span>
                </Label>
                <Field name="CustomerName" type="text" component={renderField} placeholder="Nhập tên khách hàng" />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="PreConsignmentCode">Mã khách hàng</Label>
                <Field name="PreConsignmentCode" type="text" component={renderField} placeholder="Nhập mã khách hàng" />
              </FormGroup>
            </Col>
          </Row>
        </Form>
      </OverlayWrapper>
    );
  };

  renderAddressForm = () => {
    const addresses =
      this.props.allAddresses?.map((e) => {
        return {
          value: e.Id,
          label: e.Address
        };
      }) ?? [];
    return (
      <OverlayWrapper>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="a">
                  Địa chỉ <span className="text-danger">*</span>
                </Label>
                <Field name="Address" type="text" component={renderField} placeholder="Nhập địa chỉ" />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="RelatedAddressId">Địa chỉ mở rộng</Label>
                <Field
                  type="select"
                  name="RelatedAddressId"
                  options={addresses}
                  component={SearchableSelectInput}
                  //   validate={checkValueSelect}
                  placeholder="Chọn địa chỉ mở rộng"
                ></Field>
              </FormGroup>
            </Col>
          </Row>
        </Form>
      </OverlayWrapper>
    );
  };

  onCreateAddress = (formValue) => {
    if (!formValue.Address) return;
    const { fieldNameCreate } = this.state;
    const address = {
      Address: formValue.Address,
      RelatedAddressId: formValue?.RelatedAddressId?.value,
      RelatedAddress: formValue?.RelatedAddressId?.label,
      IsActived: true,
      Latitude: null,
      Longitude: null
    };
    this.props.createRouteAddress(address).then((res) => {
      let changedValue = res.action.payload.data.data;
      changedValue = {
        ...changedValue,
        value: changedValue.Id,
        label: changedValue.Address
      };
      this.props.getRouteAddessByPortCategory('').then((res1) => {
        this.props.change(`Routes[${fieldNameCreate.index}][${fieldNameCreate.fieldName}]`, changedValue);
        this.setAddressModalVisible(false);
      });
    });
  };

  truckingNote() {
    return (
      <Row form>
        <Col>
          <FormGroup>
            <Label for="no">Ghi chú</Label>
            <Field type="textarea" name="TruckingNote" component={renderField} label="Nhập ghi chú" />
          </FormGroup>
        </Col>
      </Row>
    );
  }

  render() {
    const showLoader =
      this.state.loading ||
      this.props.loading ||
      this.state.oilNormLoading ||
      this.state.travelFeeLoading ||
      this.state.truckingFeeLoading;
    const { handleSubmit } = this.props;
    return (
      <div>
        <OverlayWrapper active={showLoader}>
          <ToastContainer
            enableMultiContainer={false}
            containerId={'FastDispatcherFormNotificationToast'}
            position={toast.POSITION.TOP_CENTER}
          />
          <CreateInfosModal
            modalVisible={this.state.modalVisible}
            setModalVisible={this.setModalVisible}
            onSubmit={(formValue) => this.onCreateCustomerOption(formValue)}
            defaultValue={this.state.defaultValue}
          >
            {this.renderForm()}
          </CreateInfosModal>
          <CreateInfosModal
            modalVisible={this.state.modalAddressVisible}
            setModalVisible={this.setAddressModalVisible}
            onSubmit={this.onCreateAddress}
            defaultValue={this.state.defaultValue}
            title="Tạo mới địa chỉ"
          >
            {this.renderAddressForm()}
          </CreateInfosModal>
          <CardBody>
            <Form onSubmit={handleSubmit(this.onHandleSubmit)}>
              {this.renderConsignmentInfo()}
              {this.renderRouteInfo()}
              {this.renderAddCarButton()}

              {this.renderDriverInfo()}
              {/* {this.renderExtraInfo()} */}
              {this.truckingNote()}
              {this.renderButton()}
              {this.renderAddCarModal()}
            </Form>
          </CardBody>
        </OverlayWrapper>
      </div>
    );
  }
}

function getInitialValues(state, props, consignmentGoodTypes) {
  const INITIAL_FIELDS = ['CustomerId', 'TruckingTypeId', 'ConsignmentGoodsType'];
  const initialValues = {};
  INITIAL_FIELDS.forEach((field) => {
    initialValues[field] = props.defaultValue[field] ?? null;
  });

  //   const consignmentGoodTypesFirst = consignmentGoodTypes[0] ? consignmentGoodTypes[0] : {};
  // let Weight = normalizeInputToReadableString(DEFAULT_VEHICLE_WEIGHT);
  let dataItems = state.settingInfoStore.dataSettings;
  let Weight = dataItems.filter((item) => item.Name === 'Default_Weight_Per_Vehicle')[0]?.CurrentValue;
  Weight = normalizeInputToReadableString(Weight ? parseInt(Weight) : DEFAULT_VEHICLE_WEIGHT);
  return {
    ...initialValues,
    TruckingTypeId: TRUCKING_TYPE.CONT,
    VehicleWeight: Weight,
    TotalWeight: 0,
    Routes: [
      { Distance: 0, IsLoad: true },
      { Distance: 0, IsLoad: false }
    ],
    VehicleContGroups: [
      {
        GoodsTakingDate: dayjs().format('YYYY-MM-DDTHHmmss'),
        TruckingDate: dayjs().format('YYYY-MM-DDTHHmmss'),
        FullContCategoryId1: FullContCategoryId1Default
      }
    ],
    ContQuantity: 1,
    GoodsCategoryId: 1,
    Length: 0,
    Width: 0,
    Height: 0,
    VehicleQuantity: 0,
    PackageQuantity: 0,
    ConsignmentGoodsType: 3
  };
}

const getAddress = (state) => state.addressStore.allAddresses;
const getCustomer = (state) => normalizeToOptions(state.customerStore.allCustomers, getCustomerOptionsLabel);
const getDepartments = (state) => state.departmentStore.allData ?? [];
const getTransportCompany = (state) => state.transportCompanyStore?.transportCompany?.data ?? [];
const getReceiveStatuses = (state) => state.statusInfoStore?.statusInfoDriverPlan?.data ?? [];
const getGoodCategories = (state) => state.customerStore.goods.data ?? [];
const getContainers = (state) => state.depositShellReducers?.listContCategory ?? [];
const getVehicles = (state) => normalizeToOptions(state.driverManyPlanReducers.listCar ?? [], combinePlateNo);

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, FORM_NAME);
  const selectedRouteValues = formData.Routes;
  // console.log(formData.ContQuantity);
  // đã thay thế để xử lý ở DB
  // const consignmentGoodTypes = [
  //   ...normalizeToOptions(state.goodsTypeStore.consignmentGoodsType, 'ConsignmentGoodsType')
  // ];
  // consignmentGoodTypes.splice(2, 1);
  let consignmentGoodTypes = state.goodsTypeStore.consignmentGoodsType.map((item) => {
    return {
      ...item,
      value: item.Id,
      label: item.ConsignmentGoodsType
    };
  });
  // Namtrco không cho điều xe không lô với loại LGE (id = 6)
  consignmentGoodTypes = consignmentGoodTypes.filter((item) => item.Id !== 6);
  const getCalculatingCategories = (state) => state.commonStore?.calculatingCategories ?? [];

  return {
    initialValues: getInitialValues(state, props, consignmentGoodTypes),
    allAddresses: reselectGetOptions(getAddress)(state, 'Address'),
    allCustomers: makeReselectState(getCustomer)(state),
    contInfos: state.driverPlanStore.contInfos,
    formData,
    selectedRouteValues,
    consignmentGoodTypes,
    allCars: makeReselectState(getVehicles)(state),
    allTransportCompanies: reselectGetOptions(getTransportCompany)(state, 'Abbr'),
    allDepartments: reselectGetOptions(getDepartments)(state, 'DepartmentName'),
    statuses: reselectGetOptions(getReceiveStatuses)(state, 'StatusName'),
    goodCategories: reselectGetOptions(getGoodCategories)(state, 'GoodsCategoryName'),
    loading: state.driverPlanStore.isLoading,
    contCategories: reselectGetOptions(getContainers)(state, 'Abbr'),
    formulas: state.normSettingStore.formulas,
    functions: state.normSettingStore.functions,
    settingFields: state.setupDialogFormularStore.settingFields,
    allSettingInfos: state.settingInfoStore.dataSettings,
    calculatingCategories: reselectGetOptions(getCalculatingCategories)(state, 'Name')
  };
}

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    createRouteAddress,
    fetchAllCustomers,
    getConsignmentGoodsTypeById: actionGetConsignmentGoodsTypeById,
    getAllConsignmentGoodsType: actionGetAllConsignmentGoodsType,
    fetchAllRouteAddresses,
    getAllTransportCompany: actionGetAllTransportCompany,
    getAllCar,
    getAllDepartment: actionGetAllDepartment,
    getStatusInfoOfDriverPlan: actionGetStatusInfoOfDriverPlan,
    getAllGoodCategories: actionGetGoodCategory,
    getDataNormSetting,
    fetchSetupDialogColumnsFormulas,
    createCustomer,
    createVehicleDriver: actionCreateVehicleDriver,
    getSettingInfoByGroupId: getSettingInfoByGroupId,
    setContInfo: setContInfo,
    getContCategory: getContCategory,
    getAllSettingInfo: getAllSettingInfo,
    getRouteAddessByPortCategory: getRouteAddessByPortCategory
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

function validate(values) {
  const errors = {};
  validateField(values, 'CustomerId', [required('')], errors);
  validateField(values, 'TruckingTypeId', [required('')], errors);
  if (values.TruckingTypeId === TRUCKING_TYPE.CONT) {
    validateField(values, 'ContQuantity', [required('')], errors);
    validateField(values, 'ConsignmentGoodType', [required('')], errors);
  } else if (values.TruckingTypeId === TRUCKING_TYPE.BULK) {
    validateField(values, 'ConsignmentGoodType', [required('')], errors);
    validateField(values, 'TotalWeight', [required('')], errors);
    validateField(values, 'VehicleWeight', [required('')], errors);
  } else {
    validateField(values, 'TotalWeight', [required('')], errors);
    validateField(values, 'PackageQuantity', [required('')], errors);
    validateField(values, 'VehicleQuantity', [required('')], errors);
  }
  validateField(values, 'GoodsCategoryId', [required('')], errors);
  // validateField(values, 'GoodsId', [required('')], errors);

  return errors;
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: FORM_NAME,
    validate
  })(FastDispatcherForm)
);
