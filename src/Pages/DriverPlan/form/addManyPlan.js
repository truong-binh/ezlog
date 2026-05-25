import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import Select, { createFilter } from 'react-select';
import {
  Button,
  Card,
  CardBody,
  Col,
  Form,
  FormGroup,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Label,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
  Table
} from 'reactstrap';
import { getAllSettingInfo } from 'actions';
import {
  changeCustomers,
  changeInfoCar,
  changeInfoCarNotCont,
  changeInfoCarProductOther,
  changeInputContNo,
  changeItemCont,
  changeTransportDate,
  changeTransportDateNotCont,
  changeTransportDateProductOther,
  changeTripNumber,
  getAllCar,
  getFirstDataCont,
  getFirstDataNotCont,
  getFirstDataProductOther,
  resetContInfo
} from 'actions/driverManyPlan';
import { getDataNormSetting } from 'actions/norm/NormSetting';
import {
  actionGetCustomsClearanceCompletedByOrderManagementID,
  actionGetOrderManagementByCustomsClearanceCompleted
} from 'actions/ordermanagement';
import { createRouteAddress, fetchAllRouteAddresses, getRouteAddessByPortCategory } from 'actions/RouteAddressAction';
import { actionGetAllRouters, getAllReferenceRoutes } from 'actions/router';
import { fetchSetupDialogColumnsFormulas } from 'actions/setupDialogFormularAction';
import { actionGetAllTransportCompany, actionGetTransportCustomer } from 'actions/transportCompanyInfo';
import {
  actionCreateVehicleDriver,
  actionGetAllVehiclesByCompany,
  actionGetVehiclesByTransportCompany
} from 'actions/vehicleInfoManagementActions';
import { concatenateContCategory, convertMapToList } from 'commons/NormFormulaUtils';
import { reselectGetOptions } from 'commons/selectorUtils';
import {
  debounce,
  getAddressCalculateNorm,
  getDefaultValueCaculateByWeightSetting,
  getModeSettings,
  isEmptyArray,
  isNull,
  isNullOrEmpty,
  retrieveFormValues
} from 'commons/utils';
import { checkValueSelect } from 'commons/ValidateType';
import {
  BTN_SAVE_AND_CONTINUE,
  CALCULATE_BY_EXTENDS_ADDRESS,
  CALCULATE_BY_ROOT_ADDRESS,
  CALCULATE_BY_TRANSPORT_COST,
  CALCULATE_FROM_DETAIL_TO_EXTEND_ADDRESS,
  CALCULATE_OIL_NORM_MODE,
  CALCULATING_CATEGORY_NORMAL_TYPE_ID,
  GROUP_SETTING_INFOS,
  OIL_NORM_KEY,
  OIL_NORM_SCREEN,
  OUT_SOURCE_TRANSPORT_FEE_KEY,
  OUT_SOURCE_TRANSPORT_FEE_SCREEN,
  TRANSPORT_FEE_KEY,
  TRANSPORT_FEE_SCREEN,
  TRAVEL_FEE_KEY,
  TRAVEL_FEE_SCREEN,
  TRUCKING_FEE_BY_WEIGHT_OPTIONS,
  TRUCKING_TYPE
} from 'const/common';
import { validateRequired } from 'const/validate';
import httpClient from 'HttpClient';
import { find } from 'lodash';
import AddInputCont from 'Pages/DriverPlan/formModalInputCont/form';
import { Field, FieldArray, formValueSelector, reduxForm } from 'redux-form';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import CreateInfosModal from 'views/CreateInfosModal/CreateInfosModal';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import AddManyPlanRouteGroups from './AddManyPlanRouteGroups';
import { importConsignmentTypeId } from './edit';

import 'Pages/DriverPlan/style.css';

const AddCar = React.lazy(() => import('./addcar'));
const distanceUrl = `/routeinfo/getByStartAndEnd`;
const styleContant = {
  listCar: 'list-car'
};
class AddManyPlan extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      displayCustomers: false,
      displayTable: false,
      truckingTypeId: '',
      IsReferenceRoute: false,
      showSearch: true,
      isShowModal: false,
      modalStatus: 'create',
      modalUD: [],
      indexForUpdate: '',
      goodTypeId: '',
      checkImportListCont: false,
      vehicleQuantity: '',
      truckingCount: '',
      defaultTransportCompany: true,
      billBookingNo: null,
      transportCustomerSelected: [],
      loading: true,
      showAddCar: false,
      disableSubmit: false,
      modalAddressVisible: false,
      fieldNameCreate: {},
      defaultValue: ''
    };
  }

  componentDidMount = () => {
    // this.props.getAllTransportCompany();
    this.props.actionGetOrderManagementByCustomsClearanceCompleted().finally((res) => {
      this.setState({
        loading: false
      });
    });

    //tuan chuyển sang index
    // this.props.getAllSettingInfo();
    // this.props.getDataNormSetting();
    // this.props.fetchAllRouteAddresses();
    //đóng

    this.props.getFirstDataCont();
    this.props.getAllCar();
    this.props.getFirstDataNotCont();
    this.props.getAllRouters();
    this.props.getAllReferenceRoutes();
    this.props.getFirstDataProductOther();
    this.props.fetchSetupDialogColumnsFormulas(OIL_NORM_SCREEN);
    this.props.fetchSetupDialogColumnsFormulas(TRAVEL_FEE_SCREEN);
    this.props.fetchSetupDialogColumnsFormulas(TRANSPORT_FEE_SCREEN);
    this.props.fetchSetupDialogColumnsFormulas(OUT_SOURCE_TRANSPORT_FEE_SCREEN);
    this.props.getTransportCustomer();
  };

  // remove cause performance
  // componentWillReceiveProps(nextProps) {
  //   /* 2020/10/17 LyLV calculating norm START */
  //   this.calculateNorm(nextProps);
  //   /* 2020/10/17 LyLV calculating norm END */
  // }

  getVehicleContGroups(props) {
    // const tableContIsShown = this.isTableContShown();
    const tableBulkIsShown = this.isTableBulkShown();
    const tableRetailIsShown = this.isTableRetailShown();
    let vehicleContGroups = props.listDataCont;
    vehicleContGroups.forEach((element) => {
      element.TractorTrailerId = element.car;
      element.FullContCategoryId1 = element.cont && element.cont.length > 0 ? element.cont[0].ContCategory : null;
      element.FullContCategoryId2 = element.cont && element.cont.length > 1 ? element.cont[1].ContCategory : null;
      element.DeliveryDate = element.transportDate ? element.transportDate : null;
      element.TripNumbers = null;
    });

    if (tableBulkIsShown) {
      vehicleContGroups = props.listDataNotCont;
      vehicleContGroups.forEach((element) => {
        element.FullContCategoryId1 = null;
        element.FullContCategoryId2 = null;
      });
    } else if (tableRetailIsShown) {
      vehicleContGroups = props.listDataForProductOther;
    }
    return vehicleContGroups;
  }

  getCustomerId(props) {
    const consignment = props.formData.ConsignmentId;
    const customer = consignment ? consignment.Customer : null;
    const customerId = customer && customer.Id ? customer.Id : null;
    return customerId;
  }

  getTruckingTypeId(props) {
    const consignment = props.formData.ConsignmentId;
    const truckingTypeId = consignment ? consignment.TruckingTypeId : null;
    return truckingTypeId;
  }

  getGoodsId(props) {
    const consignment = props.formData.ConsignmentId;
    const goodId = consignment ? consignment.GoodsCategoryId : null;
    return goodId;
  }

  getConsignmentGoodsTypeId(props) {
    const consignment = props.formData.ConsignmentId;
    const consignmentGoodsTypeId = consignment?.ConsignmentGoodsTypeId ?? null;
    return consignmentGoodsTypeId;
  }

  getLength(props) {
    const consignment = props.formData.ConsignmentId;
    const length = consignment ? consignment.Length : 0;
    return length;
  }

  getHeight(props) {
    const consignment = props.formData.ConsignmentId;
    const height = consignment ? consignment.Height : 0;
    return height;
  }

  getWidth(props) {
    const consignment = props.formData.ConsignmentId;
    const width = consignment ? consignment.Width : 0;
    return width;
  }

  getVehicleNumber(props) {
    const consignment = props.formData.ConsignmentId;
    const count = consignment ? consignment.VehicleQuantity : 0;
    return count;
  }

  getVehicleWeight(props) {
    const consignment = props.formData.ConsignmentId;
    const count = consignment ? consignment.VehicleQuantity : 0;
    return count;
  }

  getPackageQuantity(props) {
    const consignment = props.formData.ConsignmentId;
    const count = consignment ? consignment.PackageQuantity : 0;
    return count;
  }

  getTotalWeight(props) {
    const consignment = props.formData.ConsignmentId;
    const count = consignment ? consignment.TotalWeight : 0;
    return count;
  }

  getVehicleQuantity(props) {
    const consignment = props.formData.ConsignmentId;
    const count = consignment ? consignment.VehicleQuantity : 0;
    return count;
  }

  isVehicleContGroupsChanged(nextVehicleContGroups, currentVehicleContGroups) {
    let result = false;
    const nextVehicleContGroupsIsNull = isNull(nextVehicleContGroups);
    const currentVehicleContGroupsIsNull = isNull(currentVehicleContGroups);
    if (nextVehicleContGroupsIsNull || currentVehicleContGroupsIsNull) {
      result = nextVehicleContGroupsIsNull !== currentVehicleContGroupsIsNull;
    } else if (nextVehicleContGroups.length !== currentVehicleContGroups.length) {
      result = true;
    } else {
      result = nextVehicleContGroups.some((nextGroup, index) => {
        const currentGroup = currentVehicleContGroups[index];
        return this.isVehicleContGroupChanged(nextGroup, currentGroup);
      });
    }

    return result;
  }

  isVehicleContGroupChanged(nextVehicleContGroup, currentVehicleContGroup) {
    // console.log('nextVehicleContGroup', nextVehicleContGroup);
    // console.log('currentVehicleContGroup', currentVehicleContGroup);
    const TRACKING_CHANGED_FIELDS = [
      'TractorTrailerId',
      'FullContCategoryId1',
      'FullContCategoryId2',
      'DeliveryDate',
      'TripNumbers'
    ];
    const someFieldsAreChanged = TRACKING_CHANGED_FIELDS.some(
      (field) => nextVehicleContGroup[field] !== currentVehicleContGroup[field]
    );
    // console.log('someFieldsAreChanged', someFieldsAreChanged);
    return someFieldsAreChanged;
  }

  calculateNormOnSubmit() {
    const thisRoutes = this.props.formData.Routes;
    const thisVehicleContGroups = this.getVehicleContGroups(this.props);
    const thisCustomerId = this.getCustomerId(this.props);
    const thisTruckingTypeId = this.getTruckingTypeId(this.props);
    const thisGoodId = this.getGoodsId(this.props);

    const packageQuantity = this.getPackageQuantity(this.props);
    const thisTotalWeight = this.getTotalWeight(this.props);
    const thisVehicleQuantity = this.getVehicleQuantity(this.props);
    // mặc định DeliveryWeight và ReceiveWeight =  0
    // const thisWeightPerPackage = packageQuantity === 0 ? 0 : thisTotalWeight / packageQuantity;
    const thisWeightPerPackage = 0;
    // const thisWeightPerVehicle = thisVehicleQuantity === 0 ? 0 : thisTotalWeight / thisVehicleQuantity;
    const thisWeightPerVehicle = 0;
    const thisPackageQuantityPerVehicle = thisVehicleQuantity === 0 ? 0 : thisTotalWeight / packageQuantity;
    const thisCalculateByWeight = getValue(this.props.formData.CalculateByWeight);

    const vehicleContGroups = thisVehicleContGroups ? thisVehicleContGroups : [];
    vehicleContGroups.forEach((group) => {
      group.routes = thisRoutes.map((route) => {
        const copiedRoute = {
          ...route,
          DeliveryWeight: thisWeightPerVehicle,
          ReceiveWeight: thisWeightPerVehicle,
          PackageQuantity: thisPackageQuantityPerVehicle
        };
        return copiedRoute;
      });
      return group;
    });
    const length = this.getLength(this.props);
    const width = this.getWidth(this.props);
    const height = this.getHeight(this.props);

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
      goodsCategoryId: thisGoodId,
      length,
      width,
      height,
      packageQuantity: thisPackageQuantityPerVehicle,
      weight: thisWeightPerVehicle,
      weightPerPackage: thisWeightPerPackage,
      isDeliveryWeightCalculating: this?.props?.formData?.IsDeliveryWeightCalculating ?? false,
      deliveryWeight: thisWeightPerVehicle,
      receiveWeight: thisWeightPerVehicle,
      isGoodConsolidation: false,
      calculateByWeight: thisCalculateByWeight,
      totalDistance,
      TruckingPlanStartingPointId,
      TruckingPlanDestinationPointId,
      consignmentGoodsTypeId: this.getConsignmentGoodsTypeId(this.props)
    };
    return Promise.allSettled([
      this.calculatingOilNorm(params),
      this.calculatingTravelFeeNorm(params),
      this.calculatingTruckingFeeNorm(params),
      this.calculatingOutSourceTruckingFee(params)
    ]);
  }

  getValue(FullContCategoryId) {
    const result = FullContCategoryId
      ? typeof FullContCategoryId === 'object'
        ? FullContCategoryId.Id
        : FullContCategoryId
      : null;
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
    const tractorTrailerId = group.TractorTrailerId ? getValue(group.TractorTrailerId) : getValue(group.car);
    const transportCompanyId = group?.TractorTrailerId?.TransportCompanyId;
    const vehicleCategoryId = group?.TractorTrailerId?.VehicleCategory?.Id;
    const semiTrailerCategoryId =
      group.TractorTrailerId?.SemiTrailerCategoryId ?? group.TractorTrailerId?.SemiTrailer?.SemiTrailerCategoryId;
    const contCategoryId1 = this.getValue(group.FullContCategoryId1);
    const contCategoryId2 = this.getValue(group.FullContCategoryId2);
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
      moocId: semiTrailerCategoryId,
      weight: isLoad ? weight : 0,
      weightPerPackage: isLoad ? weightPerPackage : 0,
      length: isLoad ? length : 0,
      width: isLoad ? width : 0,
      height: isLoad ? height : 0,
      calculatingNormFirstRoute: isFirstRoute,
      transportCompanyId,
      customerId: isOutSource ? transportCompanyId : params.customerId ?? null,
      calculatingCategoryId: CALCULATING_CATEGORY_NORMAL_TYPE_ID,
      routeIndex: route?.routeIndex,
      routeDefault: params.routes,
      vehicleCategoryId,
      DepartureDate: group?.transportDate ?? null
    };
    delete inputParams['vehicleContGroups'];
    return inputParams;
  }

  calculatingOilNorm = (params) => {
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
      if (!isNullOrEmpty(tractorTrailerId)) {
        group.routes.forEach((route, index) => {
          const inputParams = this.createInputParams(
            group,
            { ...route, routeIndex: index },
            params,
            addressType,
            !index
          );
          // const convertedInputParams = convertMapToList(inputParams);
          return calFunction
            ? calFunction(inputParams)(httpClient, {
                convertMapToList,
                settingField
              }).then((res) => {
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

  calculatingTravelFeeNorm = (params) => {
    const { vehicleContGroups } = params;
    const calFunction = this.props.functions[TRAVEL_FEE_KEY];
    const settingField = this.props.settingFields[TRAVEL_FEE_SCREEN].flattedColumns;
    return vehicleContGroups.forEach((group) => {
      const tractorTrailerId = group.TractorTrailerId;
      if (!isNullOrEmpty(tractorTrailerId)) {
        group.routes.forEach((route, index) => {
          const inputParams = this.createInputParams(
            group,
            { ...route, routeIndex: index },
            params,
            CALCULATE_BY_EXTENDS_ADDRESS,
            !index
          );
          // const convertedInputParams = convertMapToList(inputParams);
          return calFunction
            ? calFunction(inputParams)(httpClient, { convertMapToList, settingField, TRUCKING_TYPE }).then((res) => {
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

  calculatingTruckingFeeNorm = (params) => {
    const { vehicleContGroups } = params;
    const calFunction = this.props.functions[TRANSPORT_FEE_KEY];
    const settingField = this.props.settingFields[TRANSPORT_FEE_SCREEN].flattedColumns;
    return vehicleContGroups.forEach((group) => {
      const tractorTrailerId = group.TractorTrailerId;
      if (!isNullOrEmpty(tractorTrailerId)) {
        group.routes.forEach((route, index) => {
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
  };

  //TODO: Add outsource transport fee 18/10/2021 Chinhnv
  calculatingOutSourceTruckingFee = (params) => {
    const { vehicleContGroups } = params;
    const calFunction = this.props.functions[OUT_SOURCE_TRANSPORT_FEE_KEY];
    const settingField = this.props.settingFields[OUT_SOURCE_TRANSPORT_FEE_SCREEN].flattedColumns;
    return vehicleContGroups.forEach((group) => {
      const tractorTrailerId = group.TractorTrailerId;
      if (!isNullOrEmpty(tractorTrailerId)) {
        group.routes.forEach((route, index) => {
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

  handleOpenModal(status, modalUD, index) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalUD: modalUD,
      indexForUpdate: index
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false
    });
  }

  //define function for router

  onChangeStartingPoint = (value, index) => {
    const currentRoutes = this.props.selectedRouteValues;
    const startingPointId = getValue(value);
    const relatedAddressId = value?.RelatedAddressId ?? null;
    let indexRoute = currentRoutes[index];
    indexRoute = {
      ...indexRoute,
      StartingPointId: startingPointId,
      StartingPointRelatedAddressId: relatedAddressId,
      StartingPoint: value
    };
    let lastRoute = currentRoutes[currentRoutes.length - 1];
    lastRoute = {
      ...lastRoute,
      DestinationId: startingPointId,
      Destination: value,
      DestinationRelatedAddressId: relatedAddressId
    };
    const routes = [indexRoute, lastRoute];

    this.getDistancePromise(routes).then((res) => {
      let updateRoutes = [...currentRoutes];
      updateRoutes.splice(index, 1, indexRoute);
      updateRoutes.splice(currentRoutes.length - 1, 1, lastRoute);
      this.props.change('Routes', updateRoutes);
    });
  };

  //   onChangeDestination = (value, index) => {
  //     const currentRoutes = this.props.selectedRouteValues;
  //     let indexRoute = currentRoutes[index];
  //     let nextIndexRoute = currentRoutes[index + 1];
  //     indexRoute = {
  //       ...indexRoute,
  //       DestinationId: value,
  //     };
  //     nextIndexRoute = {
  //       ...nextIndexRoute,
  //       StartingPointId: value,
  //     };
  //     this.getDistancePromise([indexRoute, nextIndexRoute]).then((res) => {
  //       currentRoutes.splice(index, 2, indexRoute, nextIndexRoute);
  //       this.props.change("Routes", currentRoutes.splice(0, 2));
  //     });
  //   };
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

  onChangeDistance = (event, index) => {
    // const currentRoutes = this.props.selectedRouteValues;
    // let indexRoute = currentRoutes[index];
    // const value = this.props.selectedRouteValues[index];
    // indexRoute = {
    //   ...indexRoute,
    //   Distance: value ? value : 0,
    // };
    // currentRoutes.splice(index, 1, indexRoute);
    // this.props.change("Routes", currentRoutes);
  };

  onChangeIsLoad = (event, index) => {
    const value = event.target.checked;
    const currentRoutes = this.props.selectedRouteValues;
    currentRoutes[index].IsLoad = value;
  };

  getAddress(item, field) {
    if (!item) return {};
    const routes = item.Routes;
    if (!routes || routes.length === 0) return {};
    const firstRoute = routes[0];
    const firstRouteAddress = firstRoute[field];
    if (!firstRouteAddress) return {};
    return firstRouteAddress;
  }

  getRelatedAddressRoute(routes, { ConsignmentGoodsTypeId = null, ContainerReturnYard = null } = {}) {
    if (!routes || isEmptyArray(routes)) return [];
    const lastIndex = routes.length - 1;
    const results = routes.map((el, i) => {
      const isImportAndLastRoute =
        ConsignmentGoodsTypeId && lastIndex === i && importConsignmentTypeId.includes(ConsignmentGoodsTypeId);
      const StartingPoint = el?.StartingPoint;
      const Destination = isImportAndLastRoute ? ContainerReturnYard : el?.Destination;
      return {
        ...el,
        StartingPointRelatedAddressId: StartingPoint?.RelatedAddressId ?? null,
        DestinationRelatedAddressId: Destination?.RelatedAddressId ?? null
      };
    });
    return results;
  }

  //   getDistancePromise(routes) {
  //     return routes.reduce((previousPromise, route, index) => {
  //       return previousPromise.then((previousRes) => {
  //         return httpClient
  //           .get(distanceUrl, {
  //             params: {
  //               startingPointId: getValue(route.StartingPointId),
  //               destinationId: getValue(route.DestinationId),
  //             },
  //           })
  //           .then((res) => {
  //             if (res.data.data) {
  //               routes[index].Distance = res.data.data.Distance;
  //             } else {
  //               routes[index].Distance = 0;
  //             }
  //           });
  //       });
  //     }, Promise.resolve());
  //   }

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

  onChangeInputConsignmentCode = debounce((e) => {
    this.props.actionGetOrderManagementByCustomsClearanceCompleted(e);
  }, 250);

  //define add many transport plan
  changeConsignmentCode = (item) => {
    const { data } = this.props.input;
    if (item) {
      const indexValueId = data
        .map((el) => {
          return el.Id;
        })
        .indexOf(item.value);
      this.setState({
        displayCustomers: true,
        displayTable: true,
        truckingTypeId: item.truckingTypeId,
        goodTypeId: item.GoodTypeId,
        vehicleQuantity: item.VehicleQuantity,
        truckingCount: item.TruckingCount,
        defaultTransportCompany: true,
        billBookingNo: item?.BillBookingNo ? item.BillBookingNo : null
      });
      this.props.change('Customer', data[indexValueId].Customer ? data[indexValueId].Customer.CustomerName : '');
      this.props.change('Routes', this.getRelatedAddressRoute(item.DefaultRoute, item));
      this.props.actionGetCustomsClearanceCompletedByOrderManagementID(item.value);
      this.props.resetContInfo();
      this.props.getFirstDataProductOther();
      this.props.getFirstDataNotCont();
    } else {
      this.setState({
        displayCustomers: false,
        displayTable: false
      });
      this.props.resetContInfo();
      this.props.change('Customer', null);
    }
    const truckingTypeId = item?.TruckingTypeId;

    //TODO: init value select CalculateByWeight
    if (truckingTypeId === TRUCKING_TYPE.BULK) {
      const calculateByWeightValue = getDefaultValueCaculateByWeightSetting(this.props.allSettingInfos);
      this.props.change('CalculateByWeight', calculateByWeightValue);
    } else {
      this.props.change('CalculateByWeight', null);
    }

    //TODO: change value calculate weight mode ( 19/10/2021 by Chinhnv)
    const isDeliveryWeightCalculating = item.IsDeliveryWeightCalculating ?? null;
    if (!isNull(isDeliveryWeightCalculating)) {
      this.props.change('IsDeliveryWeightCalculating', isDeliveryWeightCalculating);
    }
  };

  //acion for good is cont
  changeContNo(values, index, listContNotChange) {
    this.props.changeItemCont(values, index, listContNotChange);
  }

  changeCar(value, index, listContNotChange) {
    this.setState({
      [`transportCompanyCar${index}`]: value
        ? value.Department && value.Department.Abbr
          ? value.Department.Abbr
          : value.TransportCompany && value.TransportCompany.PreConsignmentCode
          ? value.TransportCompany.PreConsignmentCode
          : ''
        : '',
      defaultTransportCompany: false
    });
    this.props.changeInfoCar({
      value: value,
      index: index,
      listContNotChange: listContNotChange
    });
  }

  changeTransportCustomer = (e, i) => {
    const id = e?.value ? e.value : null;
    if (id) this.props.getVehiclesByTransportCompany(id);
    let transportCustomerSelected = [...this.state.transportCustomerSelected];
    transportCustomerSelected[i] = e;
    this.props.changeCustomers(transportCustomerSelected);
    this.props.changeInfoCarNotCont({ value: { TransportCompanyId: e?.value }, index: i });
    // this.setState({ transportCustomerSelected: transportCustomerSelected });
  };

  checkHasCont40DC = (array) => {
    const result = find(array, function (el) {
      return el.UnitId === 6;
    });
    return result !== null && result !== undefined ? true : false;
  };

  checkHasCont20DC = (array) => {
    const result = find(array, function (el) {
      return el.UnitId === 5;
    });
    return result !== null && result !== undefined ? true : false;
  };

  checkLimitCont = (array, i) => {
    const hasCont40 = this.checkHasCont40DC(array);
    const hasCont20 = this.checkHasCont20DC(array);
    if (hasCont40) {
      return true;
    } else if (hasCont20 && array.length === 2) {
      return true;
    }
  };

  checkDisabelCont40 = (array) => {
    const hasCont20 = this.checkHasCont20DC(array);
    if (hasCont20 && array.length === 1) {
      let disabelCont40 = true;
      return disabelCont40;
    }
  };

  //change transport date
  changeValueTransportDate = (e, index, listContNotChange) => {
    const date = e.target.value;
    this.props.changeTransportDate({
      date: date,
      index: index,
      listContNotChange: listContNotChange
    });
  };

  //check validate submit data
  checkSubmitDataCont = (arr) => {
    const dataCheckValid = arr.map((el, i) => {
      return {
        ...el,
        isValid:
          i === 0
            ? el.cont.length > 0
              ? true
              : false
            : el.cont.length > 0
            ? true
            : el.cont.length === 0
            ? true
            : false,
        indexValue: i
      };
    });

    const result = dataCheckValid.filter((el) => {
      return el.isValid === false;
    });
    return result;
  };

  checkSubmitDataNotCont = (arr) => {
    const dataCheckValid = arr.map((el, i) => {
      return {
        ...el,
        // isValid:
        //   i === 0
        //     ? el.TractorTrailerId !== '' && el.TractorTrailerId !== null && el.TripNumbers !== ''
        //       ? true
        //       : false
        //     : el.TractorTrailerId !== '' && el.TractorTrailerId !== null && el.TripNumbers !== ''
        //     ? true
        //     : (el.TractorTrailerId === '' || el.TractorTrailerId === null) && el.TripNumbers === ''
        //     ? true
        //     : false,
        isValid:
          i === 0
            ? el.TripNumbers !== ''
              ? true
              : false
            : el.TripNumbers !== ''
            ? true
            : el.TripNumbers === ''
            ? true
            : false,
        indexValue: i
      };
    });
    // console.log('dataCheckValid', dataCheckValid);
    const result = dataCheckValid.filter((el) => {
      return el.isValid === false;
    });
    return result;
  };

  checkSubmitDataProductOther = (arr) => {
    const dataCheckValid = arr.map((el, i) => {
      return {
        ...el,
        isValid:
          i === 0
            ? el.FullContCategoryId1 !== ''
              ? true
              : false
            : el.FullContCategoryId1 !== ''
            ? true
            : el.FullContCategoryId1 === ''
            ? true
            : false,
        indexValue: i
      };
    });

    const result = dataCheckValid.filter((el) => {
      return el.isValid === false;
    });
    return result;
  };

  renderTableCont(array, dataContNotUse, listCarRender, contDataTheFirst, listTransportCompany) {
    return (
      <React.Fragment>
        <Row>
          <Table bordered className={`${styleContant.listCar}`}>
            <thead>
              <tr>
                <th>Chủ xe</th>
                <th>Số xe</th>
                <th>
                  DS CONT <span className="text-danger"> * </span>
                  {this.state.goodTypeId === 2 ? (
                    <div className="checkbox float-right">
                      <label>
                        <input
                          type="checkbox"
                          className="pt-2"
                          checked={this.state.checkImportListCont}
                          onChange={(e) => this.changeImportListCont(e)}
                        />
                        Chọn từ DS CONT
                      </label>
                    </div>
                  ) : null}
                </th>
                <th>
                  Ngày giờ đi <span className="text-danger"> * </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {array.map((el, i) => (
                <tr key={i}>
                  <td style={{ width: '220px' }}>
                    <Select
                      styles={{
                        control: (el) => ({
                          ...el,
                          border: 'none'
                        })
                      }}
                      placeholder={'Chọn chủ xe'}
                      isClearable
                      value={this.props.listCustomers[i]}
                      onChange={(e) => this.changeTransportCustomer(e, i)}
                      options={listTransportCompany}
                    />
                  </td>
                  {/* <td>{this.state.defaultTransportCompany ? '' : this.state[`transportCompanyCar${i}`]}</td> */}
                  <td style={{ width: '200px' }}>
                    <Select
                      styles={{
                        control: (el) => ({
                          ...el,
                          border: 'none'
                        })
                      }}
                      placeholder={'Chọn xe'}
                      isClearable
                      value={el.car}
                      onChange={(values) => this.changeCar(values, i, dataContNotUse)}
                      options={listCarRender}
                    />
                  </td>
                  <td style={{ width: '300px' }}>
                    <Select
                      placeholder={'Chọn CONT'}
                      styles={{
                        control: (el) => ({
                          ...el,
                          border: 'none',
                          zIndex: 0
                        })
                      }}
                      value={el.listContChange}
                      onChange={(values) => this.changeContNo(values, i, dataContNotUse)}
                      options={
                        el.useListContNotChange
                          ? this.checkLimitCont(el.listContChange, i)
                            ? el.listContChange
                            : this.checkDisabelCont40(el.listContChange)
                            ? dataContNotUse.map((el) => {
                                return {
                                  ...el,
                                  isDisabled: el.UnitId === 6 ? true : false
                                };
                              })
                            : dataContNotUse
                          : this.checkLimitCont(el.listContChange, i)
                          ? el.listContChange
                          : this.checkDisabelCont40(el.listContChange)
                          ? contDataTheFirst.map((el) => {
                              return {
                                ...el,
                                isDisabled: el.UnitId === 6 ? true : false
                              };
                            })
                          : contDataTheFirst
                      }
                      isMulti
                    />
                  </td>
                  <td>
                    <Input
                      style={{ width: '200px', border: 'none' }}
                      type="datetime-local"
                      value={el.transportDate}
                      onChange={(e) => this.changeValueTransportDate(e, i, dataContNotUse)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Row>
      </React.Fragment>
    );
  }

  changeValueTransportDateNotCont = (e, i) => {
    this.props.changeTransportDateNotCont({ value: e.target.value, index: i });
  };

  changeCarNotCont = (value, i) => {
    this.setState({
      [`transportCompanyCarNotCont${i}`]: value
        ? value.Department && value.Department.Abbr
          ? value.Department.Abbr
          : value.TransportCompany && value.TransportCompany.PreConsignmentCode
          ? value.TransportCompany.PreConsignmentCode
          : ''
        : '',
      defaultTransportCompany: false
    });
    this.props.changeInfoCarNotCont({ value: value, index: i });
  };

  changeTripNumberValue = (e, i) => {
    this.props.changeTripNumber(e.target.value, i);
  };

  handelOnPressTripNumber = (e) => {
    const value = e.target.value;
    if ((value === '' || parseInt(value) < 1) && e.keyCode === 96) {
      e.preventDefault();
    }
  };

  renderTableNotCont(array, listCarRender, listTransportCompany) {
    return (
      <React.Fragment>
        <Row>
          <Table bordered>
            <thead>
              <tr>
                <th style={{ width: '90px' }}>Chủ xe</th>
                <th style={{ minWidth: '156px' }}>Số xe</th>
                <th style={{ width: '150px' }}>
                  Số chuyến (Chưa vận chuyển :
                  {parseInt(this.props.formData.ConsignmentId?.VehicleQuantity ?? 0) -
                    parseInt(this.props.formData.ConsignmentId?.TruckingCount ?? 0) +
                    '/' +
                    parseInt(this.props.formData.ConsignmentId?.VehicleQuantity ?? 0) +
                    ')'}
                  <span className="text-danger"> * </span>
                </th>
                <th>
                  Ngày giờ đi <span className="text-danger"> * </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {array.map((el, i) => (
                <tr key={i}>
                  <td style={{ width: '220px' }} key={i}>
                    <Select
                      styles={{
                        control: (el) => ({
                          ...el,
                          border: 'none'
                        })
                      }}
                      placeholder={'Chọn chủ xe'}
                      isClearable
                      value={this.props.listCustomers[i]}
                      onChange={(e) => this.changeTransportCustomer(e, i)}
                      options={listTransportCompany}
                    />
                  </td>
                  {/* <td>{this.state.defaultTransportCompany ? '' : this.state[`transportCompanyCarNotCont${i}`]}</td> */}
                  <td style={{ width: '160px' }}>
                    <Select
                      placeholder={'Chọn xe'}
                      styles={{
                        control: (el) => ({
                          ...el,
                          border: 'none'
                        })
                      }}
                      isClearable
                      value={el.TractorTrailerId}
                      onChange={(values) => this.changeCarNotCont(values, i)}
                      options={listCarRender}
                    />
                  </td>
                  <td style={{ width: '300px' }}>
                    <Input
                      type="number"
                      value={el.TripNumbers}
                      min="1"
                      onChange={(e) => this.changeTripNumberValue(e, i)}
                      onKeyDown={(e) => this.handelOnPressTripNumber(e)}
                    />
                  </td>
                  <td style={{ width: '209px' }}>
                    <Input
                      type="datetime-local"
                      style={{ border: 'none' }}
                      value={el.DeliveryDate}
                      onChange={(e) => this.changeValueTransportDateNotCont(e, i)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Row>
      </React.Fragment>
    );
  }

  changeImportListCont = (e) => {
    const value = e.target.checked;
    this.setState({ checkImportListCont: !this.state.checkImportListCont });
    this.props.change('isSelectFromListCont', value);
  };

  renderTableTypeOther(array, listCarRender, listTransportCompany) {
    return (
      <React.Fragment>
        <Row>
          <Table bordered className={`${styleContant.listCar}`} style={{ marginLeft: 16, marginRight: 16 }}>
            <thead>
              <tr>
                <th style={{ width: '80px' }}>Chủ xe</th>
                <th style={{ minWidth: '156px' }}>Số xe</th>
                <th>
                  CONT <span className="text-danger"> * </span>
                  <div className="checkbox float-right">
                    <label style={{ marginBottom: 0 }}>
                      <input
                        type="checkbox"
                        className="pt-2"
                        checked={this.state.checkImportListCont}
                        onChange={(e) => this.changeImportListCont(e)}
                      />
                      Chọn từ DS CONT
                    </label>
                  </div>
                </th>
                <th style={{ width: '60px' }}>
                  Ngày giờ đi <span className="text-danger"> * </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {array.map((el, i) => {
                const cont1 =
                  el.FullContCategoryId1 !== '' && el.FullContSerialNo1 !== '' && el.ContLabel1 !== ''
                    ? el.FullContSerialNo1 + '(' + el.ContLabel1 + ')'
                    : el.FullContCategoryId1 !== ''
                    ? el.ContLabel1
                    : '';
                const cont2 =
                  el.FullContCategoryId2 !== '' && el.FullContSerialNo2 !== '' && el.ContLabel2 !== ''
                    ? ', ' + el.FullContSerialNo2 + '(' + el.ContLabel2 + ')'
                    : el.FullContCategoryId2 !== ''
                    ? ' ,' + el.ContLabel2
                    : '';
                return (
                  <tr key={i}>
                    {/* <td>
                      {this.state.defaultTransportCompany ? '' : this.state[`transportCompanyCarProductOther${i}`]}
                    </td> */}
                    <td style={{ width: '220px' }}>
                      <Select
                        styles={{
                          control: (el) => ({
                            ...el,
                            border: 'none'
                          })
                        }}
                        placeholder={'Chọn chủ xe'}
                        isClearable
                        value={this.props.listCustomers[i]}
                        onChange={(e) => this.changeTransportCustomer(e, i)}
                        options={listTransportCompany}
                      />
                    </td>
                    <td style={{ width: '160px' }}>
                      <Select
                        styles={{
                          control: (el) => ({
                            ...el,
                            border: 'none'
                          })
                        }}
                        placeholder={'Chọn xe'}
                        value={el.TractorTrailerId}
                        onChange={(values) => this.changeCarProductOther(values, i)}
                        options={listCarRender}
                        isClearable
                        filterOption={createFilter({ ignoreAccents: false })}
                      />
                    </td>
                    <td style={{ width: '250px' }}>
                      <InputGroup style={{ zIndex: 0 }}>
                        <Input type="text" value={cont1 + '' + cont2} min="1" disabled />
                        <InputGroupAddon addonType="append">
                          <InputGroupText>
                            <i
                              className="fa fa-pencil icon-edit"
                              aria-hidden="true"
                              onClick={(e) => this.handleOpenModal('', el, i)}
                            ></i>
                          </InputGroupText>
                        </InputGroupAddon>
                      </InputGroup>
                    </td>
                    <td>
                      <Input
                        style={{ width: '209px', border: 'none' }}
                        type="datetime-local"
                        value={el.DeliveryDate}
                        onChange={(e) => this.changeValueDateProductOther(e, i)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </Row>
      </React.Fragment>
    );
  }

  onShowHideSearch = () => {
    const currentValue = !this.state.showSearch;
    this.setState({ showSearch: currentValue });
  };

  changeCarProductOther = (value, i) => {
    this.setState({
      [`transportCompanyCarProductOther${i}`]: value
        ? value.Department && value.Department.Abbr
          ? value.Department.Abbr
          : value.TransportCompany && value.TransportCompany.PreConsignmentCode
          ? value.TransportCompany.PreConsignmentCode
          : ''
        : '',
      defaultTransportCompany: false
    });
    this.props.changeInfoCarProductOther({ value: value, index: i });
  };

  changeValueDateProductOther = (e, i) => {
    this.props.changeTransportDateProductOther({
      value: e.target.value,
      index: i
    });
  };

  onHandleSubmitInputContNo(payload) {
    const data = {
      ContLabel1: payload.ContLabel1 ? payload.ContLabel1 : '',
      ContLabel2: payload.ContLabel2 ? payload.ContLabel2 : '',
      FullContCategoryId1: payload.FullContCategoryId1
        ? typeof payload.FullContCategoryId1 === 'object'
          ? payload.FullContCategoryId1.value
          : payload.FullContCategoryId1
        : '',
      FullContCategoryId2: payload.FullContCategoryId2
        ? typeof payload.FullContCategoryId2 === 'object'
          ? payload.FullContCategoryId2.value
          : payload.FullContCategoryId2
        : '',
      FullContSerialNo1: payload.FullContSerialNo1 ? payload.FullContSerialNo1 : '',
      FullContSerialNo2: payload.FullContSerialNo2 ? payload.FullContSerialNo2 : ''
    };
    this.handleCloseModal();
    this.props.changeInputContNo(data, this.state.indexForUpdate);
  }

  renderModalInputContNo() {
    const listFullContSerialNo1Used = this.props.listDataForProductOther
      ? this.props.listDataForProductOther.map((el) => {
          return el.FullContSerialNo1;
        })
      : [];
    const listFullContSerialNo2Used = this.props.listDataForProductOther
      ? this.props.listDataForProductOther.map((el) => {
          return el.FullContSerialNo2;
        })
      : [];

    const dataContUsed = listFullContSerialNo1Used.concat(listFullContSerialNo2Used);
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                // toggle={() => this.handleOpenModal("create")}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader
                // toggle={() => this.handleOpenModal("create")}
                >
                  {'Nhập số CONT'}
                </ModalHeader>
                <ModalBody>
                  <AddInputCont
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalUD}
                    contNoUsed={dataContUsed}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmitInputContNo={(payload) => this.onHandleSubmitInputContNo(payload)}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  isTableContShown() {
    const consignmentIsFull = this.state.goodTypeId === 1;
    const truckingTypeIsCont = this.state.truckingTypeId === 2;
    const consignmentIsShortImportCont = this.state.checkImportListCont;
    const result = truckingTypeIsCont && (consignmentIsFull || consignmentIsShortImportCont);
    return result;
  }
  isTableBulkShown() {
    // const consignmentIsFull = this.state.goodTypeId === 1;
    // const consignmentIsShort = this.state.goodTypeId === 2;
    const truckingTypeIsBulk = this.state.truckingTypeId !== 2;
    const result = truckingTypeIsBulk;
    return result;
  }
  isTableRetailShown() {
    const consignmentIsShort = this.state.goodTypeId === 2;
    const truckingTypeIsCont = this.state.truckingTypeId === 2;
    const userHasSelectedDirectTypingCont = !this.state.checkImportListCont;
    const result = consignmentIsShort && truckingTypeIsCont && userHasSelectedDirectTypingCont;
    return result;
  }
  renderNote() {
    return (
      <>
        <Row>
          <Col>
            <FormGroup>
              <Label>Ghi chú</Label>
              <Input type="text" onChange={(e) => this.props.change('NoteOfListData', e.target.value)} />
            </FormGroup>
          </Col>
        </Row>
      </>
    );
  }

  enableSubmit = () => {
    this.setState({
      disableSubmit: false
    });
  };

  handleSubmitAddManyPlan = (values, type, callback) => {
    this.setState(
      {
        disableSubmit: true
      },
      debounce(() => {
        this.calculateNormOnSubmit()
          .then((res) => {
            // do st
          })
          .finally((res) => {
            this.props.onSubmitAddManyPlan(values, type, callback);
          });
      }),
      750
    );
  };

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

  showAddCarModal() {
    this.setState({
      showAddCar: true
    });
  }

  onClickCloseAddCarModal = () => {
    this.setState({ showAddCar: false });
  };

  onSubmitAddCar = (payload) => {
    payload.TransportCompanyId = getValue(payload.TransportCompanyId);
    payload.DriverFirstName = payload.DriverFirstName ? payload.DriverFirstName : '';
    payload.DriverLastName = payload.DriverLastName ? payload.DriverLastName : '';
    payload.DriverPhoneNumber = payload.DriverPhoneNumber ? payload.DriverPhoneNumber : '';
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
                    formData={{}}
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
  onRemoveField = (index) => {
    const routes = this.props.formData.Routes.filter((item, indexRoute) => indexRoute !== index);
    this.props.change('Routes', routes);
  };

  onAddNewField = (index) => {
    const routes = this.props.formData.Routes;
    const indexLastRoute = this.props.formData.Routes.length - 1;
    const lastRoute = routes[indexLastRoute];
    const newRoute = {
      StartingPointId: lastRoute.DestinationId,
      DestinationId: null,
      Distance: null,
      IsLoad: false,
      StartingPointRelatedAddressId: lastRoute.DestinationRelatedAddressId,
      DestinationRelatedAddressId: null
    };
    this.props.change('Routes', [...routes, newRoute]);
  };

  getConsignmentCodeData = (input) => {
    return (
      input?.data?.map((el) => {
        return {
          ...el,
          label: el.ConsignmentCode,
          value: el.Id,
          truckingTypeId: el.TruckingTypeId,
          DefaultRoute: this.getRelatedAddressRoute(el.DefaultRoute),
          GoodTypeId: el.GoodTypeId,
          VehicleQuantity: el.VehicleQuantity,
          TruckingCount: el.TruckingCount,
          GoodsCategoryId: el.GoodsCategoryId
        };
      }) ?? []
    );
  };

  getContDataTheFirst = (customsCleanrances, dataContUsedReturn) =>
    customsCleanrances?.data?.map((el, i) => {
      const dataCheck = find(dataContUsedReturn, function (item) {
        return item.value === el.Id;
      });
      return {
        ...el,
        label: el.ContSerialNo + '(' + el.ContCategory?.Abbr + ')',
        value: el.Id,
        UnitId: el.ContCategory?.UnitId,
        isChanged: dataCheck !== null && dataCheck !== undefined ? true : false
      };
    }) ?? [];

  getCarOptions = (listVehicles, customerId, customerIsPrimaryCompany) =>
    listVehicles
      ?.map((el) => {
        return {
          ...el,
          label: el.PrePlateNo + '-' + el.PlateNo,
          value: el.Id,
          EmployeeId: el.EmployeeId,
          AssistantDriverId: el.AssistantDriverId,
          TransportCompanyId: el.TransportCompanyId,
          DepartmentId: el.DepartmentId,
          TripNumbers: null
        };
      })
      .filter((item) => item.TransportCompanyId !== customerId || customerIsPrimaryCompany) ?? [];

  setAddressModalVisible = (value, fieldName, defaultValue) => {
    this.setState({
      modalAddressVisible: value,
      fieldNameCreate: fieldName,
      defaultValue
    });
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

  render = () => {
    const {
      pristine,
      submitting,
      onCloseModal,
      handleSubmit,
      input,
      listDataCont,
      customsCleanrances,
      dataContUsedReturn,
      listDataNotCont,
      listDataForProductOther,
      listVehicles
    } = this.props;
    const selectedConsignment = this.props.formData.ConsignmentId;
    const truckingTypeId = selectedConsignment?.TruckingTypeId ?? null;
    const isConsignmentTypeIsRoi = truckingTypeId === TRUCKING_TYPE.BULK;
    // console.log('isConsignmentTypeIsRoi', isConsignmentTypeIsRoi, truckingTypeId, selectedConsignment);

    const cardBorderStyle = this.state.showSearch
      ? {
          border: '1px solid #c8ced3',
          borderRadius: 5
        }
      : {
          borderTop: 'none',
          borderLeft: 'none',
          borderRight: 'none',
          borderBottom: 'none',
          borderRadius: 0
        };

    const consignmentCodeData = this.getConsignmentCodeData(input);
    const contDataTheFirst = this.getContDataTheFirst(customsCleanrances, dataContUsedReturn);
    const dataContNotUse = contDataTheFirst.filter(function (el) {
      return el.isChanged === false;
    });
    const ConsignmentId = this.props.formData.ConsignmentId;
    const CustomerIsPrimaryCompany = ConsignmentId?.Customer?.IsPrimaryCompany ? true : false;
    const CustomerId = ConsignmentId?.CustomerId;
    const listCarRender = this.getCarOptions(listVehicles, CustomerId, CustomerIsPrimaryCompany);
    const listTransportCompany = this.props?.transportCustomer ?? [];

    // console.log('renderDriverInfo', listCar, listCarRender, CustomerId);
    const checkSubmitCont = this.checkSubmitDataCont(listDataCont).length > 0;
    const checkSubmitNotCont = this.checkSubmitDataNotCont(listDataNotCont).length > 0;
    const checkSubmitProductOther = this.checkSubmitDataProductOther(listDataForProductOther).length > 0;
    /* 2020/10/21 LyLV Refactor condition to display table START */
    const tableContIsShown = this.isTableContShown();
    const tableBulkIsShown = this.isTableBulkShown();
    const tableRetailIsShown = this.isTableRetailShown();
    /* 2020/10/21 LyLV Refactor condition to display table END */
    return (
      <div>
        <OverlayWrapper active={this.state.disableSubmit || this.state.loading || this.props.loading} isMulti={false}>
          {this.renderModalInputContNo()}
          <CreateInfosModal
            modalVisible={this.state.modalAddressVisible}
            setModalVisible={this.setAddressModalVisible}
            onSubmit={this.onCreateAddress}
            defaultValue={this.state.defaultValue}
            title="Tạo mới địa chỉ"
          >
            {this.renderAddressForm()}
          </CreateInfosModal>
          <div>
            {this.renderAddCarModal()}
            <Form id={!this.state.displayCustomers ? 'form-create-driver' : ''}>
              <Card className="p-4">
                <Row form>
                  <Col>
                    <FormGroup>
                      <Label for="no">
                        Mã lô <span className="text-danger">* </span>
                      </Label>
                      <Field
                        type="select"
                        name="ConsignmentId"
                        options={consignmentCodeData}
                        component={SearchableSelectInput}
                        placeholder="Chọn mã lô"
                        validate={[validateRequired]}
                        onChange={this.changeConsignmentCode}
                        onInputChange={(e) => this.onChangeInputConsignmentCode(e)}
                      />
                    </FormGroup>
                  </Col>
                </Row>
                <Row style={{ marginBottom: 12 }}>
                  {this.state.displayCustomers ? (
                    <Col>
                      <FormGroup>
                        <Label for="no">Khách hàng</Label>
                        <Field type="text" name="Customer" component={renderField} disabled />
                      </FormGroup>
                    </Col>
                  ) : null}
                  {this.state.billBookingNo ? (
                    <Col>
                      <FormGroup>
                        <Label for="billBookingNo">Booking/Mã vận đơn</Label>
                        <Input type="text" name="billBookingNo" disabled value={this.state.billBookingNo} />
                      </FormGroup>
                    </Col>
                  ) : null}
                </Row>
                {this.state.displayCustomers && (
                  <Card style={{ ...cardBorderStyle }} className="pt-2">
                    <div
                      className="card-color"
                      style={{
                        padding: "12px 20px 8px",
                        marginTop: -30
                      }}
                    >
                      <span
                        style={{
                          width: 200,
                          backgroundColor: '#fff',
                          padding: 5,
                          borderRadius: 5,
                          marginLeft: this.state.showSearch ? -15 : -20
                        }}
                        disabled={this.props.loading}
                        onClick={this.onShowHideSearch}
                      >
                        <b>
                          <Fragment>
                            <i className="fa fa-angle-down" /> Thông tin tuyến đường
                          </Fragment>
                        </b>
                      </span>
                      {this.state.showSearch ? (
                        <div style={{ marginTop: this.state.showSearch ? 10 : 0 }}>
                          <Fragment>
                            <div>
                              <FieldArray
                                name="Routes"
                                component={AddManyPlanRouteGroups}
                                allAddresses={this.props.allAddresses}
                                onChangeDestination={this.onChangeDestination}
                                onChangeDistance={this.onChangeDistance}
                                onChangeIsLoad={this.onChangeIsLoad}
                                onChangeStartingPoint={this.onChangeStartingPoint}
                                createRouteAddress={this.props.createRouteAddress}
                                fetchAllRouteAddresses={this.props.fetchAllRouteAddresses}
                                onRemoveField={this.onRemoveField}
                                onAddNewField={this.onAddNewField}
                                setAddressModalVisible={this.setAddressModalVisible}
                              />
                            </div>
                          </Fragment>
                        </div>
                      ) : null}
                    </div>
                  </Card>
                )}
                {/* TODO: checkbox tinh toan cuoc van chuyen theo tuyen/ chuyen cho hang roi*/}
                {isConsignmentTypeIsRoi && (
                  <Row>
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
              </Card>
              {/* 2020/10/21 LyLV Refactor condition to display table START */}
              {this.state.displayTable ? (
                <Fragment>
                  {tableContIsShown &&
                    this.renderTableCont(
                      listDataCont,
                      dataContNotUse,
                      listCarRender,
                      contDataTheFirst,
                      listTransportCompany
                    )}
                  {tableBulkIsShown && this.renderTableNotCont(listDataNotCont, listCarRender, listTransportCompany)}
                  {tableRetailIsShown &&
                    this.renderTableTypeOther(listDataForProductOther, listCarRender, listTransportCompany)}
                </Fragment>
              ) : null}
              {/* 2020/10/21 LyLV Refactor condition to display table END */}
              {/* footer */}
              {/* {
                this.state.displayTable ? this.renderNote() : null
              } */}
              {this.state.displayTable && this.renderAddCarButton()}
              <FormGroup className="submitSection">
                {!this.state.disableSubmit && (
                  <Button
                    className="float-right submitBtn"
                    style={{ backgroundColor: '#41BE6B', color: 'white' }}
                    // type="submit"
                    disabled={
                      this.state.disableSubmit || submitting || pristine || this.state.goodTypeId === 1
                        ? this.state.truckingTypeId === TRUCKING_TYPE.CONT
                          ? checkSubmitCont
                          : checkSubmitNotCont
                        : this.state.truckingTypeId === TRUCKING_TYPE.CONT
                        ? this.state.checkImportListCont
                          ? checkSubmitCont
                          : checkSubmitProductOther
                        : checkSubmitNotCont
                    }
                    onClick={handleSubmit((values) =>
                      this.handleSubmitAddManyPlan(values, BTN_SAVE_AND_CONTINUE, this.enableSubmit)
                    )}
                  >
                    <i className="fa fa-save"></i>&nbsp; Lưu và tiếp tục
                  </Button>
                )}
                {!this.state.disableSubmit && (
                  <Button
                    className="float-right submitBtn"
                    color="success"
                    type="submit"
                    onClick={handleSubmit((values) => this.handleSubmitAddManyPlan(values, '', this.enableSubmit))}
                    disabled={
                      submitting || pristine || this.state.goodTypeId === 1
                        ? this.state.truckingTypeId === TRUCKING_TYPE.CONT
                          ? checkSubmitCont
                          : checkSubmitNotCont
                        : this.state.truckingTypeId === TRUCKING_TYPE.CONT
                        ? this.state.checkImportListCont
                          ? checkSubmitCont
                          : checkSubmitProductOther
                        : checkSubmitNotCont
                    }
                  >
                    <i className="fa fa-save"></i>&nbsp; Lưu
                  </Button>
                )}
                <Button className="float-right submitBtn" color="secondary" onClick={() => onCloseModal()}>
                  <i className="fa fa-times"></i>&nbsp; Đóng
                </Button>
              </FormGroup>
            </Form>
          </div>
        </OverlayWrapper>
      </div>
    );
  };
}

function getSelectedRoutes(Routes) {
  if (!Routes) return [];
  else return Routes;
}

function getValue(value) {
  if (!value) return null;
  let result = value;
  if (typeof value === 'object') {
    result = value.value;
  }
  return result;
}

const getTransportCompanyOptions = (state) => state.transportCompanyStore?.transportCompany?.data ?? [];

const mapStateToProps = (state, props) => {
  const selector = formValueSelector('AddManyPlan');
  const Routes = selector(state, 'Routes');
  const selectedRouteValues = getSelectedRoutes(Routes);
  const formData = retrieveFormValues(state, 'AddManyPlan');
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      Routes: [{}]
    },
    transportCompanyState: state.transportCompanyStore,
    transportCustomer: reselectGetOptions(getTransportCompanyOptions)(state, 'CustomerName'),
    input: state.orderManagementStore.input,
    listDataCont: state.driverManyPlanReducers.listDataCont,
    customsCleanrances: state.orderManagementStore.customsCleanrances,
    loading: state.orderManagementStore.isLoading || state.driverManyPlanReducers.loading,
    dataContUsedReturn: state.driverManyPlanReducers.dataContUsedReturn,
    listContUsed: state.driverManyPlanReducers.listContUsed,
    listCar: state.driverManyPlanReducers.listCar,
    listDataNotCont: state.driverManyPlanReducers.listDataNotCont,
    listDataForProductOther: state.driverManyPlanReducers.listDataForProductOther,
    //router
    allAddresses: state.addressStore.allAddresses,
    IsReferenceRoute: selector(state, 'IsReferenceRoute'),
    referenceRoutes: state.routersStore.referenceRoutes.map((route) => ({
      ...route,
      value: route.Id,
      label: route.RouteName
    })),
    selectedRouteValues: selectedRouteValues,
    Routes: Routes,
    formData,
    formulas: state.normSettingStore.formulas,
    functions: state.normSettingStore.functions,
    settingFields: state.setupDialogFormularStore.settingFields,
    listVehicles: state.vehicleInfoStore.allData.data,
    listCustomers: state.driverManyPlanReducers.listCustomers,
    allSettingInfos: state.settingInfoStore.dataSettings
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllTransportCompany: () => dispatch(actionGetAllTransportCompany()),
    actionGetOrderManagementByCustomsClearanceCompleted: (e) =>
      dispatch(actionGetOrderManagementByCustomsClearanceCompleted(e)),
    getFirstDataCont: () => dispatch(getFirstDataCont()),
    actionGetCustomsClearanceCompletedByOrderManagementID: (id) =>
      dispatch(actionGetCustomsClearanceCompletedByOrderManagementID(id)),
    changeItemCont: (data, i, listContNotChange) => dispatch(changeItemCont(data, i, listContNotChange)),
    changeTransportDate: (value) => dispatch(changeTransportDate(value)),
    resetContInfo: () => dispatch(resetContInfo()),
    getAllCar: () => dispatch(getAllCar()),
    changeInfoCar: (data) => dispatch(changeInfoCar(data)),
    getFirstDataNotCont: () => dispatch(getFirstDataNotCont()),
    changeTripNumber: (value, i) => dispatch(changeTripNumber(value, i)),
    changeTransportDateNotCont: (value) => dispatch(changeTransportDateNotCont(value)),
    changeInfoCarNotCont: (value) => dispatch(changeInfoCarNotCont(value)),
    getAllRouters: () => dispatch(actionGetAllRouters()),
    fetchAllRouteAddresses: (...params) => dispatch(fetchAllRouteAddresses(...params)),
    getAllReferenceRoutes: (...params) => dispatch(getAllReferenceRoutes(...params)),
    getFirstDataProductOther: () => dispatch(getFirstDataProductOther()),
    changeInfoCarProductOther: (value) => dispatch(changeInfoCarProductOther(value)),
    changeTransportDateProductOther: (value) => dispatch(changeTransportDateProductOther(value)),
    changeInputContNo: (value, i) => dispatch(changeInputContNo(value, i)),
    getDataNormSetting: (...params) => dispatch(getDataNormSetting(...params)),
    fetchSetupDialogColumnsFormulas: (...params) => dispatch(fetchSetupDialogColumnsFormulas(...params)),
    createRouteAddress: (payload) => dispatch(createRouteAddress(payload)),
    getTransportCustomer: () => dispatch(actionGetTransportCustomer()),
    getAllVehiclesByCompany: (id) => dispatch(actionGetAllVehiclesByCompany(id)),
    getVehiclesByTransportCompany: (id) => dispatch(actionGetVehiclesByTransportCompany(id)),
    createVehicleDriver: (payload) => dispatch(actionCreateVehicleDriver(payload)),
    changeCustomers: (changedData) => dispatch(changeCustomers(changedData)),
    getAllSettingInfo: () => dispatch(getAllSettingInfo()),
    getRouteAddessByPortCategory: (id) => dispatch(getRouteAddessByPortCategory(id))
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'AddManyPlan'
  })(AddManyPlan)
);
