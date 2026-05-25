import React, { Component } from 'react';
import { connect } from 'react-redux';
import {
  actionFiltersCarByDepartment,
  actionGetAllContainers,
  actionGetAllCustomersByType,
  actionGetAllDepartment,
  actionGetAllMoocs,
  actionGetAllTransportCompany,
  actionGetCalculatingCategory,
  actionGetCustomsClearanceCompletedByOrderManagementID,
  actionGetEmployeesByTransportCompanyID,
  actionGetGoodCategory,
  actionGetOrderManagementByCustomsClearanceCompleted,
  actionGetStatusInfoOfDriverPlan,
  createRouteAddress,
  fetchAllRouteAddresses,
  fetchAllTemplates,
  fetchDispathedDriverPlans,
  getReceiveStatus,
  getTypeRomooc,
  setOpenAddCarModal
} from 'actions';
import { createCustomer } from 'actions/customerAction';
import { getAll } from 'actions/shippingLine';
import { convertToNumber } from 'commons/formatedNumber';
import { formatNumberToReadableString, numberOf } from 'commons/MathUtils';
import { getObject, getValue, normalizeToOption, normalizeToOptions } from 'commons/SelectUtils';
import {
  combinePlateNo,
  composeDriverName,
  debounce,
  dispatchFunctionMap,
  isNull,
  isNullOrEmpty,
  retrieveFormValues
} from 'commons/utils';
import { CUSTOMER_TYPE, distanceUrl, GOOD_TYPE, TRUCKING_TYPE } from 'const/common';
import httpClient from 'HttpClient';
import moment from 'moment';
import { importConsignmentTypeId } from 'Pages/DriverPlan/form/edit';
import DriverPlanCostForm, { DRIVER_PLAN_COST_FORM_NAME } from 'Pages/DriverPlanCost/components/DriverPlanCostForm';
import { MAPPING_FIELD_VALUES } from 'Pages/DriverPlanCost/components/TemplateForm';
import PropTypes from 'prop-types';
import { change } from 'redux-form';
import { reselectGetOptions } from 'commons/selectorUtils';

class DriverPlanCostFormContainer extends React.PureComponent {
  //#region life cycle
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      modalVisible: false,
      defaultValue: '',
    };
  }
  componentDidMount() {
    // Promise.all([this.props.getOrderManagementByCustomsClearanceCompleted()]).then((res) => {
    this.setState({ loading: false });
    // });
    // this.props.getAllContainers();
    // this.props.fetchAllRouteAddresses();
    // this.props.getAllCustomers(CUSTOMER_TYPE.CUSTOMER);
    // this.props.getAllGoodCategories();
    // this.props.getStatusInfoOfDriverPlan();
    // this.props.getAllTransportCompany();
    // this.props.getAllDepartment();
    // this.props.getAllMoocs();
    this.props.fetchAllTemplates();
    // this.props.getReceiveStatus();
    this.props.fetchDispathedDriverPlans({ truckingDate: moment().format('YYYY-MM-DD') });
    this.props.getAllShippingLine();
    this.props.actionGetCalculatingCategory();
  }
  //#endregion

  //#region  logic START
  getMaxDispatchedContCount = () => {
    const {
      addingFormData: { ConsignmentId },
      options: { consignments }
    } = this.props;
    const consignment = getObject(ConsignmentId, consignments);
    if (isNullOrEmpty(consignment)) return 0;
    const truckingType = consignment.TruckingTypeId;
    let contCount = 0;
    if (truckingType === TRUCKING_TYPE.BULK) {
      contCount = consignment.VehicleQuantity;
    } else {
      contCount = consignment.ContQuantity;
    }
    return contCount;
  };

  getTruckingCount = () => {
    const {
      addingFormData: { ConsignmentId },
      options: { consignments }
    } = this.props;
    const consignment = getObject(ConsignmentId, consignments);
    if (isNull(consignment)) return 0;
    let contCount = consignment.TruckingCount;
    return contCount;
  };

  onChangeFullContCategoryId1 = (e) => {
    if (!e || e?.label?.startsWith('40')) {
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'FullContCategoryId2', null);
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'FullContSerialNo2', '');
    }
  };

  isAllContSelected = () => {
    const {
      addingFormData: { ConsignmentId, FullContCategoryId1, FullContCategoryId2 },
      options: { containers }
    } = this.props;
    const TruckingTypeId = ConsignmentId?.TruckingTypeId;
    const cont1Value = getValue(FullContCategoryId1);
    const cont2Value = getValue(FullContCategoryId2);
    const isContTruckingType = TruckingTypeId === TRUCKING_TYPE.CONT;
    const remainingConts = containers.filter((cont) => {
      const contValue = getValue(cont);
      return contValue !== cont1Value && contValue !== cont2Value;
    });
    const remainingContsIsEmpty = remainingConts.length === 0;
    const hasSelectedAllCont = isContTruckingType && remainingContsIsEmpty;
    return hasSelectedAllCont;
  };

  updateOverTimeMoney(OverTime, OverTimePrice) {
    const overTimeValue = numberOf(OverTime);
    const overTimePriceValue = numberOf(OverTimePrice);
    const overTimeMoney = overTimeValue * overTimePriceValue;
    const formatedOverTimeMoney = formatNumberToReadableString(overTimeMoney);
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'OverTimeMoney', formatedOverTimeMoney);
  }

  onChangeOverTime = (event) => {
    const OverTime = event.target.value;
    const { OverTimePrice } = this.props.addingFormData;
    this.updateOverTimeMoney(OverTime, OverTimePrice);
  };

  onChangeOverTimePrice = (event) => {
    const OverTimePrice = event.target.value;
    const { OverTime } = this.props.addingFormData;
    this.updateOverTimeMoney(OverTime, OverTimePrice);
  };

  onChangeDepartureDate = (e) => {
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'JoiningTruckingPlanId', null);

    if (isNull(e)) {
      return;
    }
    let value = e.target.value;
    const truckingDate = value?.slice(0, 10) ?? null;
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'ReturnDate', value);
    // this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'TruckingDate', truckingDate);
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'DeliveryDate', truckingDate);
    const fetchDispathedDriverPlansParams = {
      truckingDate
    };
    this.refetchDispatchedDriverPlans(fetchDispathedDriverPlansParams);
  };

  onChangeReturnDate = (event) => {
    if (isNull(event)) {
      return;
    }
    let value = event.target.value;
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'DeliveryDate', value.slice(0, 10));
  };

  onInputChange = debounce((e) => {
    this.props.getOrderManagementByCustomsClearanceCompleted(e);
  }, 250);

  onChangeConsignment = (consignment) => {
    const {
      addingFormData: { TemplateId }
    } = this.props;
    const updatingData = {
      CustomerId: consignment?.Customer?.Id ?? null,
      GoodsCategoryId: consignment?.GoodsCategoryId ?? null,
      TruckingTypeId: consignment?.TruckingTypeId ?? null,
      GoodTypeId: consignment?.GoodTypeId ?? GOOD_TYPE.RETAIL_ODR_MNG,
      VesselNo: consignment?.VesselNo ?? null,
      ShippingLineId: consignment?.ShippingLineId ?? null,
      ContSerialNoId1: null,
      ContSerialNoId2: null,
      WastageRate: consignment?.WastageRate ?? null
    };

    Object.keys(updatingData).forEach((field) =>
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, field, updatingData[field])
    );

    if (consignment) {
      const consignmentId = consignment.Id;
      this.props.getDispatchableContainers(consignmentId);
      if (isNull(TemplateId)) {
        const Routes = consignment.DefaultRoute;
        const isImport = importConsignmentTypeId.includes(consignment?.ConsignmentGoodsTypeId);
        if (isImport && Routes.length) {
          const lastIndex = Routes.length - 1;
          Routes[lastIndex].DestinationId = consignment?.ContainerReturnYard;
        }
        this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'Routes', Routes);
      }
    }
  };

  onChangeCustomer = (customer) => {
    const updatingData = {
      GoodsCategoryId: customer?.GoodsCategoryId ?? null
    };

    Object.keys(updatingData).forEach((field) =>
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, field, updatingData[field])
    );

    if (customer) {
      const startingPoint = customer?.StartingPointId ?? null;
      const destination = customer?.DestinationPointId ?? null;
      const routes = [
        { StartingPointId: startingPoint, DestinationId: destination, Distance: 10, IsLoad: true },
        { StartingPointId: destination, DestinationId: startingPoint, Distance: 10, IsLoad: false }
      ];
      this.getDistancePromise(routes).then((res) => {
        this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'Routes', routes);
      });
    } else {
      const routes = [
        { StartingPointId: null, DestinationId: null, Distance: 0, IsLoad: true },
        { StartingPointId: null, DestinationId: null, Distance: 0, IsLoad: false }
      ];
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'Routes', routes);
    }
  };

  onChangeDriverPlanTemplate = (template) => {
    const {
      options: { allAddresses }
    } = this.props;
    if (template) {
      const ROUTE_FIELDS = ['FromPlaceId', 'ToPlaceId'];
      Object.keys(MAPPING_FIELD_VALUES).forEach((field) => {
        if (!ROUTE_FIELDS.includes(field)) {
          const templateValue = template[field];
          const formField = MAPPING_FIELD_VALUES[field].name;
          if (Array.isArray(formField)) {
            formField.forEach((itemField) => {
              this.props.change(DRIVER_PLAN_COST_FORM_NAME, itemField, templateValue);
            });
          } else {
            this.props.change(DRIVER_PLAN_COST_FORM_NAME, formField, templateValue);
          }
        }
      });
      const startingPointId = template['FromPlaceId'];
      const destinationId = template['ToPlaceId'];
      const startingPoint = getObject(startingPointId, allAddresses);
      const destination = getObject(destinationId, allAddresses);
      // get distance of routes
      const Routes = [
        { StartingPointId: startingPoint, DestinationId: destination, Distance: 0, IsLoad: true },
        { StartingPointId: destination, DestinationId: startingPoint, Distance: 0, IsLoad: false }
      ];
      this.getDistancePromise(Routes).then((res) => {
        this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'Routes', Routes);
      });
    }
  };

  onAddNewRouteGroup = () => {
    const {
      addingFormData: { Routes }
    } = this.props;
    const currentRoutes = Routes;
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
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'Routes', currentRoutes);
    });
  };

  onRemoveRouteGroup = () => {
    const {
      addingFormData: { Routes }
    } = this.props;
    const currentRoutes = Routes;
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
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'Routes', currentRoutes);
    });
  };

  onChangeDestination = (value, index) => {
    const {
      addingFormData: { Routes }
    } = this.props;
    const currentRoutes = Routes;
    const destinationId = getValue(value);
    let indexRoute = currentRoutes[index];
    indexRoute = {
      ...indexRoute,
      Destination: value,
      DestinationId: destinationId
    };
    const routes = [indexRoute];
    if (index < currentRoutes.length - 1) {
      let nextIndexRoute = currentRoutes[index + 1];
      nextIndexRoute = {
        ...nextIndexRoute,
        StartingPoint: value,
        StartingPointId: destinationId
      };
      routes.push(nextIndexRoute);
    }

    this.getDistancePromise(routes).then((res) => {
      const newRoutes = routes.map((route, j) => {
        const newRoute = {
          ...currentRoutes[index + j],
          ...route,
          Distance: route.Distance,
          StartingPointId: route.StartingPointId,
          DestinationId: route.DestinationId,
          IsLoad: route.IsLoad
        };
        return newRoute;
      });
      currentRoutes.splice(index, newRoutes.length, ...newRoutes);
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'Routes', [...currentRoutes]);
    });
  };

  onChangeStartingPoint = (value, index) => {
    const {
      addingFormData: { Routes }
    } = this.props;
    const currentRoutes = Routes;

    const startingPointId = getValue(value);
    let lastRoute = currentRoutes[currentRoutes.length - 1];
    lastRoute = {
      ...lastRoute,
      Destination: value,
      DestinationId: startingPointId
    };
    let indexRoute = currentRoutes[index];
    indexRoute = {
      ...indexRoute,
      StartingPoint: value,
      StartingPointId: startingPointId
    };
    let routes = [indexRoute, lastRoute];

    this.getDistancePromise(routes).then((res) => {
      let updateRoutes = [...currentRoutes];
      updateRoutes.splice(index, 1, indexRoute);
      updateRoutes.splice(currentRoutes.length - 1, 1, lastRoute);
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'Routes', updateRoutes);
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
    // this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'Routes', currentRoutes);
  };

  onChangeIsLoad = (event, index) => {
    const value = event.target.checked;
    const {
      addingFormData: { Routes }
    } = this.props;
    const currentRoutes = Routes;
    let indexRoute = currentRoutes[index];
    indexRoute = {
      ...indexRoute,
      IsLoad: value
    };
    const newRoutes = [...currentRoutes];
    newRoutes.splice(index, 1, indexRoute);
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'Routes', newRoutes);
  };

  getDistancePromise(routes) {
    return Promise.all(
      routes.map((route, index) => {
        const startingPointId = getValue(route.StartingPointId);
        const destinationId = getValue(route.DestinationId);
        const params = { startingPointId, destinationId };
        return httpClient.get(distanceUrl, { params }).then((res) => {
          // console.log('process get distance response START....');
          if (res.data.data) {
            routes[index].Distance = res.data.data.Distance;
          } else {
            routes[index].Distance = 0;
          }
          // console.log('process get distance response END');
          return routes[index];
        });
      })
    );
  }
  onCreateAddressOption = (value, index, field) => {
    const payload = {
      Address: value
    };
    return this.props.createRouteAddress(payload).then((res) => {
      const value = res.value.data.data;
      const changedValue = { ...value, value: value.Id, label: value.Address };
      // const changedValue = {value: value.Id};
      this.props.fetchAllRouteAddresses().then((res1) => {
        setTimeout(() => {
          this.props.change(DRIVER_PLAN_COST_FORM_NAME, `Routes[${index}].${field}`, changedValue);
          this.onChangeDestination(changedValue, index);
        }, 1000);
      });
    });
  };

  resetTransportCompanyRelatedField() {
    const RESET_FIELDS = [
      'GroupCarsId',
      'JoiningTruckingPlanId',
      'TractorTrailerId',
      'SemiTrailerId',
      'EmployeeId',
      'driverPhone',
      'AssistantDriverId',
      'assistantDriverPhone'
    ];
    RESET_FIELDS.forEach((field) => {
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, field, null);
    });
  }

  refetchTransportCompanyRelatedFieldOptions(transportCompany, refetchTractorTrailers = true) {
    const {
      addingFormData: { GroupCarsId, DepartureDate }
    } = this.props;
    const fetchParams = {
      transportCompanyID: getValue(transportCompany),
      departmentsID: getValue(GroupCarsId)
      // truckingDate: DepartureDate?.slice(0, 10) ?? null
    };
    if (refetchTractorTrailers) {
      this.refetchTractorTrailers(fetchParams);
    }
    this.refetchEmployees(transportCompany);
  }

  checkCouplingDriverPlanUniformity(currentData) {
    const {
      addingFormData: { JoiningTruckingPlanId }
    } = this.props;
    const couplingDriverPlanData = {
      TransportCompanyId: JoiningTruckingPlanId?.TransportCompanyId ?? null,
      GroupCarsId: JoiningTruckingPlanId?.GroupCarsId ?? null,
      TractorTrailerId: JoiningTruckingPlanId?.TractorTrailerId ?? null,
      SemiTrailerId: JoiningTruckingPlanId?.SemiTrailerId ?? null,
      DriverId: JoiningTruckingPlanId?.EmployeeId ?? null,
      AssistantDriverId: JoiningTruckingPlanId?.AssistantDriverId ?? null
    };
    const dataIsChanged = Object.keys(currentData).some((field) => {
      const currentFieldValue = currentData[field];
      const couplingDriverPlanFieldValue = couplingDriverPlanData[field];
      const fieldValueIsDifferentWithCouplingFieldValue =
        !isNull(couplingDriverPlanFieldValue) && couplingDriverPlanFieldValue !== currentFieldValue;
      return fieldValueIsDifferentWithCouplingFieldValue;
    });
    if (dataIsChanged) {
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'JoiningTruckingPlanId', null);
    }
  }
  checkCouplingDriverPlanUniformityFollowTransportCompany(transportCompany) {
    const {
      addingFormData: { GroupCarsId, TractorTrailerId, SemiTrailerId, EmployeeId, AssistantDriverId }
    } = this.props;
    const currentData = {
      TransportCompanyId: getValue(transportCompany),
      GroupCarsId: getValue(GroupCarsId),
      TractorTrailerId: getValue(TractorTrailerId),
      SemiTrailerId: getValue(SemiTrailerId),
      DriverId: getValue(EmployeeId),
      AssistantDriverId: getValue(AssistantDriverId)
    };
    this.checkCouplingDriverPlanUniformity(currentData);
  }

  onChangeTransportCompany = (transportCompany) => {
    let defaultDepartmentId = null;
    let defaultDepartment = null;
    if (transportCompany && transportCompany.IsPrimaryCompany) {
      const {
        options: { departments }
      } = this.props;
      defaultDepartment = departments[0];
      defaultDepartmentId = defaultDepartment?.Id ?? null;
    }
    this.resetTransportCompanyRelatedField();
    // if defaultDepartmentId is valid, not refetch TractorTrailers
    // cause fetch 1 time below
    const refetchTractorTrailers = defaultDepartmentId ? false : true;
    this.refetchTransportCompanyRelatedFieldOptions(transportCompany, refetchTractorTrailers);
    this.checkCouplingDriverPlanUniformityFollowTransportCompany(transportCompany);

    if (defaultDepartmentId) {
      this.resetDepartmentRelatedField();
      this.checkCouplingDriverPlanUniformityFollowDepartment(defaultDepartment);
      const fetchParams = {
        transportCompanyID: getValue(transportCompany),
        departmentsID: defaultDepartmentId
      };
      this.refetchTractorTrailers(fetchParams);
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'GroupCarsId', defaultDepartmentId);
    }
  };

  refetchDispatchedDriverPlans(fetchParams) {
    this.props.fetchDispathedDriverPlans(fetchParams);
  }

  refetchEmployees(transportCompany) {
    const transportCompanyId = getValue(transportCompany);
    return this.props.getEmployeesByTransportCompanyID(transportCompanyId);
  }

  resetDepartmentRelatedField() {
    const RESET_FIELDS = ['TractorTrailerId', 'EmployeeId', 'driverPhone', 'AssistantDriverId', 'assistantDriverPhone'];
    RESET_FIELDS.forEach((field) => {
      this.props.change(field, null);
    });
  }
  refetchDepartmentRelatedFieldOptions(department) {
    const {
      addingFormData: { TransportCompanyId, TruckingDate, DepartureDate }
    } = this.props;
    const fetchParams = {
      transportCompanyID: getValue(TransportCompanyId),
      departmentsID: getValue(department)
      // truckingDate: DepartureDate?.slice(0, 10) ?? null
    };
    this.refetchTractorTrailers(fetchParams);
  }
  checkCouplingDriverPlanUniformityFollowDepartment(department) {
    const {
      addingFormData: { TransportCompanyId, TractorTrailerId, SemiTrailerId, EmployeeId, AssistantDriverId }
    } = this.props;
    const currentData = {
      TransportCompanyId: getValue(TransportCompanyId),
      GroupCarsId: getValue(department),
      TractorTrailerId: getValue(TractorTrailerId),
      SemiTrailerId: getValue(SemiTrailerId),
      DriverId: getValue(EmployeeId),
      AssistantDriverId: getValue(AssistantDriverId)
    };
    this.checkCouplingDriverPlanUniformity(currentData);
  }

  onChangeDepartments = (department) => {
    this.resetDepartmentRelatedField();
    this.refetchDepartmentRelatedFieldOptions(department);
    this.checkCouplingDriverPlanUniformityFollowDepartment(department);
  };

  refetchTractorTrailers = (fetchParams, filterUsedVehicled) => {
    return this.props.getVehiclesByDepartment(fetchParams, filterUsedVehicled);
  };

  onChangeIsContainerList = (event) => {
    const checked = event.target.checked;
    if (checked) {
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'FullContSerialNo1', null);
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'FullContSerialNo2', null);
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'FullContCategoryId1', null);
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'FullContCategoryId2', null);
    } else {
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'ContSerialNoId1', null);
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'ContSerialNoId2', null);
    }
  };

  updateTractorTrailerRelatedFields(tractorTrailer) {
    const settingVal = {};
    settingVal.EmployeeId = tractorTrailer?.EmployeeId ?? null;
    settingVal.SemiTrailerId = tractorTrailer?.MoocId ?? null;
    settingVal.driverPhone = tractorTrailer?.Driver?.PhoneNumber ?? null;
    settingVal.AssistantDriverId = tractorTrailer?.AssistantDriverId ?? null;
    settingVal.assistantDriverPhone = tractorTrailer?.AssistantDriver?.PhoneNumber ?? null;
    settingVal.SemiTrailerId = tractorTrailer?.MoocId ?? null;
    settingVal.TransformedSemiTrailerCategoryId = tractorTrailer?.SemiTrailer?.SemiTrailerCategoryId ?? null;
    const SETTING_FIELDS = [
      'EmployeeId',
      'SemiTrailerId',
      'driverPhone',
      'AssistantDriverId',
      'assistantDriverPhone',
      'SemiTrailerId',
      'TransformedSemiTrailerCategoryId'
    ];
    SETTING_FIELDS.forEach((field) => this.props.change(DRIVER_PLAN_COST_FORM_NAME, field, settingVal[field]));
  }

  checkCouplingDriverPlanUniformityFollowTractorTrailer(tractorTrailer) {
    const {
      addingFormData: { TransportCompanyId, GroupCarsId, SemiTrailerId, EmployeeId, AssistantDriverId }
    } = this.props;
    const currentData = {
      TransportCompanyId: getValue(TransportCompanyId),
      GroupCarsId: getValue(GroupCarsId),
      TractorTrailerId: getValue(tractorTrailer),
      SemiTrailerId: getValue(SemiTrailerId),
      DriverId: getValue(EmployeeId),
      AssistantDriverId: getValue(AssistantDriverId)
    };
    this.checkCouplingDriverPlanUniformity(currentData);
  }

  onChangeTractorTrailer = (tractorTrailer) => {
    this.updateTractorTrailerRelatedFields(tractorTrailer);
    this.checkCouplingDriverPlanUniformityFollowTractorTrailer(tractorTrailer);
  };

  updateDriverRelatedFields(driver) {
    const driverPhone = driver?.PhoneNumber ?? null;
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'driverPhone', driverPhone);
  }

  checkCouplingDriverPlanUniformityFollowDriver(driver) {
    const {
      addingFormData: { TransportCompanyId, GroupCarsId, SemiTrailerId, TractorTrailerId, AssistantDriverId }
    } = this.props;
    const currentData = {
      TransportCompanyId: getValue(TransportCompanyId),
      GroupCarsId: getValue(GroupCarsId),
      TractorTrailerId: getValue(TractorTrailerId),
      SemiTrailerId: getValue(SemiTrailerId),
      DriverId: getValue(driver),
      AssistantDriverId: getValue(AssistantDriverId)
    };
    this.checkCouplingDriverPlanUniformity(currentData);
  }

  onChangeDriver = (driver) => {
    this.updateDriverRelatedFields(driver);
    this.checkCouplingDriverPlanUniformityFollowDriver(driver);
  };

  updateAssistantDriverRelatedFields(driver) {
    const assistantDriverPhone = driver?.PhoneNumber ?? null;
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'assistantDriverPhone', assistantDriverPhone);
  }

  checkCouplingDriverPlanUniformityFollowAssistantDriver(driver) {
    const {
      addingFormData: { TransportCompanyId, GroupCarsId, SemiTrailerId, TractorTrailerId, EmployeeId }
    } = this.props;
    const currentData = {
      TransportCompanyId: getValue(TransportCompanyId),
      GroupCarsId: getValue(GroupCarsId),
      TractorTrailerId: getValue(TractorTrailerId),
      SemiTrailerId: getValue(SemiTrailerId),
      DriverId: getValue(EmployeeId),
      AssistantDriverId: getValue(driver)
    };
    this.checkCouplingDriverPlanUniformity(currentData);
  }

  onChangeAssistantDriver = (driver) => {
    this.updateAssistantDriverRelatedFields(driver);
    this.checkCouplingDriverPlanUniformityFollowAssistantDriver(driver);
  };

  onChangeFullContCategoryId1 = (cont) => {
    const RESET_FIELDS = ['FullContCategoryId2', 'FullContSerialNo2'];
    if (isNull(cont) || cont?.label?.startsWith('40')) {
      RESET_FIELDS.forEach((field) => this.props.change(DRIVER_PLAN_COST_FORM_NAME, field, null));
    }
  };

  onChangeContSerialNoId1 = (cont) => {
    const RESET_FIELDS = ['ContSerialNoId2'];
    if (isNull(cont) || cont?.ContCategory?.Abbr?.startsWith('40')) {
      RESET_FIELDS.forEach((field) => this.props.change(DRIVER_PLAN_COST_FORM_NAME, field, null));
    }
  };

  onChangeLength = (event) => {
    const length = event.target.value;
    const {
      addingFormData: { Width, Height }
    } = this.props;
    const volumeParams = {
      length,
      width: Width,
      height: Height
    };
    this.calculateVolume(volumeParams);
  };
  onChangeWidth = (event) => {
    const width = event.target.value;
    const {
      addingFormData: { Length, Height }
    } = this.props;
    const volumeParams = {
      Length,
      width,
      height: Height
    };
    this.calculateVolume(volumeParams);
  };
  onChangeHeight = (event) => {
    const height = event.target.value;
    const {
      addingFormData: { Length, Width }
    } = this.props;
    const volumeParams = {
      length: Length,
      width: Width,
      height
    };
    this.calculateVolume(volumeParams);
  };

  calculateVolume(volumeParams) {
    const { width, length, height } = volumeParams;
    const volume = numberOf(width) * numberOf(length) * numberOf(height);
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'Volume', volume);
  }

  getContSerialNo1Options = () => {
    const {
      options: { dispatchableContainers },
      addingFormData: { ContSerialNoId2 }
    } = this.props;
    const contSerialNoId1Containers = dispatchableContainers.filter((cont) => {
      const contValue = getValue(cont);
      const cont2Value = getValue(ContSerialNoId2);
      return contValue !== cont2Value;
    });
    return contSerialNoId1Containers;
  };

  getContSerialNo2Options = () => {
    const {
      options: { dispatchableContainers },
      addingFormData: { ContSerialNoId1 }
    } = this.props;
    const contSerialNoId2Containers = dispatchableContainers.filter((cont) => {
      const contValue = getValue(cont);
      const contLabel = cont.ContCategory && cont.ContCategory.Abbr ? cont.ContCategory.Abbr : '';
      const cont1Value = getValue(ContSerialNoId1);
      return contLabel.startsWith('20') && contValue !== cont1Value;
    });
    return contSerialNoId2Containers;
  };

  onClickAddCar = (transportCompanyId, screenType) => {
    this.props.setOpenAddCarModal(transportCompanyId, screenType);
  };

  initDepartureDate(time) {
    if (!time) return null;
    const checkMinisecond = /(\.\d+)/g.test(time);
    if (checkMinisecond) return time;
    let initDepartureDate = new Date(time);
    initDepartureDate.setMilliseconds(Math.random() * 1000);
    const milliseconds = initDepartureDate.getMilliseconds();
    return time + '.' + milliseconds;
  }

  updateJoiningTruckingPlanIdRelatedFieldData(driverPlan) {
    const {
      addingFormData: { TransportCompanyId, GroupCarsId }
    } = this.props;
    const departureDate = driverPlan?.DepartureDate ?? null;
    //TODO: change time departureDate submit with JoiningTruckingPlan
    const initDepartureDate = this.initDepartureDate(departureDate);
    const updatingFieldValue = {
      TransportCompanyId: driverPlan?.TransportCompanyId ?? TransportCompanyId,
      GroupCarsId: driverPlan?.TractorTrailerDepartmentId ?? GroupCarsId,
      TractorTrailerId: driverPlan?.TractorTrailerId ?? null,
      EmployeeId: driverPlan?.EmployeeId ?? null,
      driverPhone: driverPlan?.Driver?.PhoneNumber ?? null,
      AssistantDriverId: driverPlan?.AssistantDriverId ?? null,
      assistantDriverPhone: driverPlan?.TractorTrailer?.AssistantDriver?.PhoneNumber ?? null,
      //TODO: 2021/06/03 Chinhnv update field mooc and mooc type
      SemiTrailerId: driverPlan?.SemiTrailerId ?? null,
      TransformedSemiTrailerCategoryId: driverPlan?.TransformedSemiTrailerCategoryId ?? null,
      DepartureDate: departureDate ? departureDate : null,
      DepartureDateJoiningTruckingPlan: initDepartureDate ? initDepartureDate : null,
      ReturnDate: driverPlan?.ReturnDate ?? null,
      DeliveryDate: driverPlan?.DeliveryDate?.slice(0, 10) ?? null
    };
    Object.keys(updatingFieldValue).forEach((field) => {
      const fieldValue = updatingFieldValue[field];

      this.props.change(DRIVER_PLAN_COST_FORM_NAME, field, fieldValue);
    });
  }

  refetchJoiningTruckingPlanIdRelatedFieldOptions(driverPlan) {
    const {
      addingFormData: { TransportCompanyId, DepartureDate, GroupCarsId }
    } = this.props;
    const transportCompanyId = driverPlan?.TransportCompanyId ?? TransportCompanyId;
    const departmentId = driverPlan?.TractorTrailerDepartmentId ?? GroupCarsId;
    const fetchTractorTrailerParams = {
      transportCompanyID: transportCompanyId,
      departmentsID: departmentId
      // truckingDate: DepartureDate?.slice(0, 10) ?? null
    };
    const fetchParamsIsNotNull = Object.keys(fetchTractorTrailerParams).some(
      (field) => !isNull(fetchTractorTrailerParams[field])
    );
    const allActions = [];
    if (fetchParamsIsNotNull) {
      const filterUsedVehicled = !isNull(driverPlan);
      allActions.push(this.refetchTractorTrailers(fetchTractorTrailerParams, filterUsedVehicled));
    }

    if (transportCompanyId) {
      allActions.push(this.refetchEmployees(transportCompanyId));
    }
    return Promise.allSettled(allActions);
  }

  onChangeJoiningTruckingPlanId = (driverPlan) => {
    this.refetchJoiningTruckingPlanIdRelatedFieldOptions(driverPlan).then((res) => {
      this.updateJoiningTruckingPlanIdRelatedFieldData(driverPlan);
    });
  };
  onChangeTruckingFee = (e) => {
    const value = convertToNumber(e.target.value);
    const formField = MAPPING_FIELD_VALUES.RealPrice.name;
    formField.forEach((itemField) => {
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, itemField, formatNumberToReadableString(value));
    });
  };
  onChangeRentedTruckingFee = (e) => {
    const value = convertToNumber(e.target.value);
    const formField = MAPPING_FIELD_VALUES.OutRentPrice.name;
    formField.forEach((itemField) => {
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, itemField, formatNumberToReadableString(value));
    });
  };

  setModalVisible = (value, fieldName, defaultValue) => {
    this.setState({
      modalVisible: value,
      fieldNameCreate: fieldName,
      defaultValue
    });
  };

  onCreateCustomerOption = (value, props) => {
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
      this.props.getAllCustomers(CUSTOMER_TYPE.CUSTOMER).then((allCustomersData) => {
        const allCustomers = allCustomersData.value.data.data;
        const customer = allCustomers.find((item) => item.CustomerName === trimValue);
        const customerValue = normalizeToOption(customer, 'CustomerName');
        props.change('CustomerId', customerValue);
        this.setModalVisible(false);
      });
    });
  };
  //#endregion

  changeRomooc = (item) => {
    if (item) {
      const categoryId = item?.SemiTrailerCategoryId ?? null;
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'TransformedSemiTrailerCategoryId', categoryId);
    } else {
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'TransformedSemiTrailerCategoryId', null);
    }
  };

  updateFieldValue = (fieldName, value) => {
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, fieldName, value);
  };

  render() {
    const { createDriverPlanLoading, fetchDispathedDriverPlansLoading, fetchVehicleLoading, fetchEmployeeLoading } =
      this.props;
    const formLoading =
      this.state.loading ||
      createDriverPlanLoading ||
      fetchDispathedDriverPlansLoading ||
      fetchVehicleLoading ||
      fetchEmployeeLoading;
    return (
      <DriverPlanCostForm
        {...this.props.options}
        loading={formLoading}
        onCloseModal={this.props.onCloseModal}
        onHandleSubmit={this.props.onHandleSubmit}
        onOpenTemplateModal={this.props.onOpenTemplateModal}
        //Route props
        onCreateAddressOption={this.onCreateAddressOption}
        onAddNewRouteGroup={this.onAddNewRouteGroup}
        onRemoveRouteGroup={this.onRemoveRouteGroup}
        onChangeStartingPoint={this.onChangeStartingPoint}
        onChangeDestination={this.onChangeDestination}
        onChangeDistance={this.onChangeDistance}
        onChangeIsLoad={this.onChangeIsLoad}
        //Consignment Info
        onChangeConsignment={this.onChangeConsignment}
        onChangeDriverPlanTemplate={this.onChangeDriverPlanTemplate}
        onChangeCustomer={this.onChangeCustomer}
        onInputChange={this.onInputChange}
        // Trucking type info
        isAllContSelected={this.isAllContSelected}
        onChangeIsContainerList={this.onChangeIsContainerList}
        onChangeContSerialNoId1={this.onChangeContSerialNoId1}
        onChangeFullContCategoryId1={this.onChangeFullContCategoryId1}
        getMaxDispatchedContCount={this.getMaxDispatchedContCount}
        getTruckingCount={this.getTruckingCount}
        getContSerialNo1Options={this.getContSerialNo1Options}
        getContSerialNo2Options={this.getContSerialNo2Options}
        onChangeLength={this.onChangeLength}
        onChangeWidth={this.onChangeWidth}
        onChangeHeight={this.onChangeHeight}
        //Date time
        onChangeDepartureDate={this.onChangeDepartureDate}
        onChangeReturnDate={this.onChangeReturnDate}
        // transport company + car + driver
        onChangeTransportCompany={this.onChangeTransportCompany}
        onChangeDepartments={this.onChangeDepartments}
        onChangeTractorTrailer={this.onChangeTractorTrailer}
        onChangeDriver={this.onChangeDriver}
        onChangeAssistantDriver={this.onChangeAssistantDriver}
        onClickAddCar={this.onClickAddCar}
        onChangeJoiningTruckingPlanId={this.onChangeJoiningTruckingPlanId}
        // extra info
        onChangeOverTime={this.onChangeOverTime}
        onChangeOverTimePrice={this.onChangeOverTimePrice}
        onChangeTruckingFee={this.onChangeTruckingFee}
        onChangeRentedTruckingFee={this.onChangeRentedTruckingFee}
        onCreateCustomerOption={this.onCreateCustomerOption}
        changeRomooc={this.changeRomooc}
        consignmentGoodTypes={this.props.consignmentGoodTypes}
        updateFieldValue={this.updateFieldValue}
        setModalVisible={this.setModalVisible}
        modalVisible={this.state.modalVisible}
        defaultValue={this.state.defaultValue}
        calculatingCategories={this.props.calculatingCategories}
      />
    );
  }
}

DriverPlanCostFormContainer.propTypes = {
  onHandleSubmit: PropTypes.func,
  onCloseModal: PropTypes.func
};

function getVehicleOptions(originalVehicles, addingFormData) {
  const { JoiningTruckingPlanId, TractorTrailerId } = addingFormData;
  const couplingDriverPlanCodeIsNotNull = !isNull(JoiningTruckingPlanId);
  const tractorTrailerId = getValue(TractorTrailerId);

  let vehicles = originalVehicles;
  if (couplingDriverPlanCodeIsNotNull) {
    vehicles = originalVehicles.filter((vehicle) => vehicle.Id === tractorTrailerId);
  }
  const vehicleOptions = normalizeToOptions(vehicles, (item) => combinePlateNo(item));
  return vehicleOptions;
}

function mapStateToProps(state, props) {
  const addingFormData = retrieveFormValues(state, DRIVER_PLAN_COST_FORM_NAME);
  const getCalculatingCategories = (state) => state.commonStore?.calculatingCategories ?? [];
  return {
    ...state.driverPlanCostStore,
    addingFormData,
    // loading
    fetchVehicleLoading: state.vehicleInfoStore.isLoading,
    fetchEmployeeLoading: state.employeesReducer.loading,
    calculatingCategories: reselectGetOptions(getCalculatingCategories)(state, 'Name'),
    // select options START
    options: {
      templates: normalizeToOptions(state.templateStore?.allTemplates, 'Code'),
      consignments: normalizeToOptions(state.orderManagementStore?.input?.data ?? [], 'ConsignmentCode'),
      customers: normalizeToOptions(state.customerStore?.allCustomersByType?.data ?? [], 'CustomerName'),
      goodCategories: normalizeToOptions(state.customerStore?.goods?.data ?? [], 'GoodsCategoryName'),
      containers: normalizeToOptions(state.containerStore?.containersData?.data ?? [], 'Abbr'),
      dispatchableContainers: normalizeToOptions(
        state.orderManagementStore?.customsCleanrances?.data ?? [],
        (item) => item.ContSerialNo
      ),
      statuses: normalizeToOptions(state.statusInfoStore?.statusInfoDriverPlan?.data ?? [], 'StatusName'),
      receiveStatuses: normalizeToOptions(state.statusInfoStore?.receiveStatuses, 'StatusName'),
      transportCompanies: normalizeToOptions(state.transportCompanyStore?.transportCompany?.data ?? [], 'CustomerName'),
      departments: normalizeToOptions(state.departmentStore?.allData ?? [], 'DepartmentName'),
      allAddresses: normalizeToOptions(state.addressStore?.allAddresses, 'Address'),
      vehicles: getVehicleOptions(state.vehicleInfoStore?.vehiclesByDepartment?.data ?? [], addingFormData),
      moocs: normalizeToOptions(state.moocStore?.moocData?.data ?? [], 'SemiTrailerNo'),
      employees: normalizeToOptions(state.employeesReducer?.employeesByTransportCompanyID ?? [], (item) =>
        composeDriverName(item)
      ),
      dispatchedDriverPlans: normalizeToOptions(state.driverPlanCostStore?.dispatchedDriverPlans, 'DriverPlanCode'),
      shippingLines: normalizeToOptions(state.shippingLineReducers?.listAll, 'ShippingLine'),
      typeMooc: normalizeToOptions(state?.moocStore?.typeMooc?.data ?? [], 'SemiTrailerCategoryName')
    }
  };
}

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    getAllShippingLine: getAll,
    getAllCustomers: actionGetAllCustomersByType,
    getAllContainers: actionGetAllContainers,
    getAllGoodCategories: actionGetGoodCategory,
    getOrderManagementByCustomsClearanceCompleted: actionGetOrderManagementByCustomsClearanceCompleted,
    getDispatchableContainers: actionGetCustomsClearanceCompletedByOrderManagementID,
    fetchAllRouteAddresses,
    getStatusInfoOfDriverPlan: actionGetStatusInfoOfDriverPlan,
    getReceiveStatus,
    getAllTransportCompany: actionGetAllTransportCompany,
    getAllDepartment: actionGetAllDepartment,
    getVehiclesByDepartment: actionFiltersCarByDepartment,
    getAllMoocs: actionGetAllMoocs,
    getEmployeesByTransportCompanyID: actionGetEmployeesByTransportCompanyID,
    fetchAllTemplates,
    fetchDispathedDriverPlans,
    change,
    setOpenAddCarModal,
    createRouteAddress,
    createCustomer,
    getTypeRomooc: getTypeRomooc,
    actionGetCalculatingCategory: actionGetCalculatingCategory,
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(DriverPlanCostFormContainer);
