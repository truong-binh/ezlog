import React, { Component } from 'react';
import { connect } from 'react-redux';
import {
  actionGetAllContainers,
  actionGetAllCustomersByType,
  actionGetAllDepartment,
  actionGetAllMoocs,
  actionGetAllTransportCompany,
  actionGetAllTruckType,
  actionGetAllVehicleCategory,
  actionGetCustomsClearanceCompletedByOrderManagementID,
  actionGetEmployeesByTransportCompanyID,
  actionGetGoodCategory,
  actionGetOrderManagementByCustomsClearanceCompleted,
  actionGetStatusInfoOfDriverPlan,
  actionGetVehiclesByTransportCompany,
  createRouteAddress,
  fetchAllRouteAddresses,
  fetchAllTemplates,
  fetchCalculatingType,
  fetchDispathedDriverPlans,
  fetchNormTransportCostNew,
  getReceiveStatus,
  setOpenAddCarModal
} from 'actions';
import { createCustomer } from 'actions/customerAction';
import { getDataNormSetting } from 'actions/norm/NormSetting';
import { getAll } from 'actions/shippingLine';
import { convertToNumber } from 'commons/formatedNumber';
import { formatNumberToReadableString, numberOf } from 'commons/MathUtils';
import { getObject, getValue, normalizeToOption, normalizeToOptions } from 'commons/SelectUtils';
import {
  combinePlateNo,
  composeDriverName,
  convertValue,
  debounce,
  dispatchFunctionMap,
  isNull,
  isNullOrEmpty,
  retrieveFormValues
} from 'commons/utils';
import {
  CUSTOMER_TYPE,
  distanceUrl,
  GOOD_TYPE,
  ODR_MNG_INPUT_TRUCKING_TYPE_OPTIONS,
  TRUCKING_SALARY_KEY,
  TRUCKING_TYPE
} from 'const/common';
import httpClient from 'HttpClient';
import moment from 'moment';
import DriverPlanCostForm, { DRIVER_PLAN_COST_FORM_NAME } from 'Pages/DriverPlanCostNew/components/DriverPlanCostForm';
import { MAPPING_FIELD_VALUES } from 'Pages/DriverPlanCostNew/components/TemplateForm';
import PropTypes from 'prop-types';
import { change } from 'redux-form';

const CALCULATE_TYPE_3 = 3;
const CALCULATE_TYPE_1 = 1;
const CALCULATE_TYPE_5 = 5;
const CALCULATE_TYPE_4 = 4;
const CALCULATE_PARAMS_GET_EXTENDS = {
  [CALCULATE_TYPE_1]: [{ VariableName: 'Distance', FormulaOrValue: 'distance' }],
  [CALCULATE_TYPE_5]: [{ VariableName: 'DestinationId', FormulaOrValue: 'Destination' }],
  [CALCULATE_TYPE_4]: [{ VariableName: 'Distance', FormulaOrValue: 'distance' }]
};
const DATA_REQUIRED_EXTEND = {
  [CALCULATE_TYPE_1]: [{ VariableName: 'Weight', FormulaOrValue: 'weight' }],
  [CALCULATE_TYPE_3]: [{ VariableName: 'Distance', FormulaOrValue: 'distance' }]
};
class DriverPlanCostFormContainer extends Component {
  //#region life cycle
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      timeOutUpdate: null
    };
  }
  componentDidMount() {
    Promise.all([this.props.getOrderManagementByCustomsClearanceCompleted()]).then((res) => {
      this.setState({ loading: false });
    });
    this.props.getAllTransportCompany();
    this.props.getAllContainers();
    this.props.fetchAllRouteAddresses();
    this.props.getAllGoodCategories();
    this.props.getStatusInfoOfDriverPlan();
    this.props.getAllCustomers(CUSTOMER_TYPE.CUSTOMER);
    // this.props.getAllDepartment();
    this.props.getAllMoocs();
    this.props.fetchAllTemplates();
    this.props.getReceiveStatus();
    this.props.fetchDispathedDriverPlans({ truckingDate: moment().format('YYYY-MM-DD') });
    this.props.getAllShippingLine();
    this.props.getTypeCar();
    this.props.fetchCalculatingType();
    this.props.getDataNormSetting();
    this.props.actionGetAllTruckType();
  }
  componentWillReceiveProps(nextProps) {
    if (this.props.TransportCompanies !== nextProps.TransportCompanies && nextProps.TransportCompanies.length) {
      let TransportCompany = this.props?.addingDriverPlan?.TransportCompanyId
        ? this.props.addingDriverPlan.TransportCompanyId
        : nextProps.TransportCompanies.find((item) => item.IsPrimaryCompany);
      TransportCompany = this.props.addingDriverPlan?.TransportCompanyId
        ? TransportCompany
        : {
            ...TransportCompany,
            label: TransportCompany?.CustomerName,
            value: TransportCompany?.Id
          };
      if (!this.props.addingDriverPlan?.TransportCompanyId) {
        this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'TransportCompanyId', TransportCompany);
        if (this.props.addingDriverPlan.screenName === 'Map') {
          return;
        } else {
          this.onChangeTransportCompany(TransportCompany);
        }
      } else {
        this.refetchTransportCompanyRelatedFieldOptions(TransportCompany);
      }
      if (!this.props.addingDriverPlan?.TruckingPlanGroup[0].CustomerId) {
        this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'TruckingPlanGroup[0][CustomerId]', TransportCompany);
        this.onChangeCustomer(TransportCompany, 'TruckingPlanGroup[0]', 0, TransportCompany?.StartingPointId);
      }
      // this.onChangeTransportCompany(PrimaryCompany);
    }
  }
  //#endregion

  //#region  logic START
  getMaxDispatchedContCount = (ConsignmentId) => {
    const {
      // addingFormData: { ConsignmentId },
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

  getTruckingCount = (ConsignmentId) => {
    const {
      // addingFormData: {
      //   TruckingPlanGroup: { ConsignmentId }
      // },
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

  onChangeConsignment = (consignment, item) => {
    // const {
    //   addingFormData: { TemplateId }
    // } = this.props;
    const updatingData = {
      CustomerId: consignment?.Customer?.Id ?? null,
      GoodsCategoryId: consignment?.GoodsCategoryId ?? null,
      TruckingTypeId: consignment?.TruckingTypeId ?? null,
      GoodTypeId: consignment?.GoodTypeId ?? GOOD_TYPE.RETAIL_ODR_MNG,
      VesselNo: consignment?.VesselNo ?? null,
      ShippingLineId: consignment?.ShippingLineId ?? null,
      ContSerialNoId1: null,
      ContSerialNoId2: null,
      WastageRate: consignment?.WastageRate ?? null,
      DestinationId: consignment?.DestinationId ?? null
    };

    Object.keys(updatingData).forEach((field) =>
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, item + `[${field}]`, updatingData[field])
    );

    if (consignment) {
      const consignmentId = consignment.Id;
      this.props.getDispatchableContainers(consignmentId);
      // if (isNull(TemplateId)) {
      //   const Routes = consignment.DefaultRoute;
      //   this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'Routes', Routes);
      // }
    }
    // get distance
    this.onChangeDestination(updatingData?.DestinationId, item);
  };

  onChangeCustomer = (customer, fileParent, index, StartingPointId = this.props?.addingFormData?.StartingPointId) => {
    const updatingData = {
      GoodsCategoryId: customer?.GoodsCategoryId ?? null,
      DestinationId: customer?.DestinationPointId ?? null
    };

    Object.keys(updatingData).forEach((field) =>
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, `${fileParent}[${field}]`, updatingData[field])
    );
    if (customer) {
      const startingPoint = getValue(StartingPointId);
      const destination = customer?.DestinationPointId ?? null;
      const routes = [{ StartingPointId: startingPoint, DestinationId: destination }];
      this.getDistancePromise(routes)
        .then((res) => {
          this.props.change(DRIVER_PLAN_COST_FORM_NAME, `${fileParent}[Distance]`, res[0].Distance);
        })
        .then(() => this.updateTotalDistance());
    } else {
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, `${fileParent}[Distance]`, null);
      this.updateTotalDistance();
    }
    // cập nhật đơn giá
    const addingFormData = this.props.addingFormData;
    this.fetchUnitPriceNorm(addingFormData, index);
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

  updateTotalDistance = (value, index) => {
    let Distances = this.props.addingFormData.TruckingPlanGroup.map((item) => convertToNumber(item.Distance));
    if (index !== undefined && index !== null) {
      Distances[index] = value;
    }
    const Total = Distances.reduce((sum, Distance) => sum + Distance, 0);
    const TotalDistance = formatNumberToReadableString(Math.round(Total));
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, `Distance`, TotalDistance);
  };

  onChangeDestination = (value, field, index) => {
    const destinationId = getValue(value);
    const indexRoute = {
      StartingPointId: getValue(this.props.addingFormData?.StartingPointId) || undefined,
      DestinationId: destinationId
    };
    const routes = [indexRoute];
    this.getDistancePromise(routes)
      .then((res) => {
        this.props.change(DRIVER_PLAN_COST_FORM_NAME, `${field}[Distance]`, res[0].Distance);
      })
      .then(() => {
        this.updateTotalDistance();
        this.fetchUnitPriceNorm(this.props.addingFormData, index);
      })
      .catch(() => {
        const value = 0;
        this.props.change(DRIVER_PLAN_COST_FORM_NAME, `${field}[Distance]`, value);
        this.updateTotalDistance(value, index);
        let addingFormData = this.props.addingFormData;
        addingFormData.TruckingPlanGroup[index].Distance = 0;
        this.fetchUnitPriceNorm(addingFormData, index);
      });
  };

  onChangeStartingPoint = (value) => {
    const {
      addingFormData: { TruckingPlanGroup }
    } = this.props;
    const startingPointId = getValue(value);

    const routes = TruckingPlanGroup.map((plan) => {
      return {
        StartingPointId: startingPointId,
        DestinationId: getValue(plan.DestinationId)
      };
    });

    this.getDistancePromise(routes)
      .then((res) => {
        res.map((route, index) => {
          this.props.change(DRIVER_PLAN_COST_FORM_NAME, `TruckingPlanGroup[${index}][Distance]`, route.Distance);
        });
      })
      .then(() => {
        // total distance
        this.updateTotalDistance();
        this.fetchUnitPriceNorm(this.props.addingFormData);
      });
  };

  onChangeDistance = (event, field, index) => {
    // const currentRoutes = this.props.selectedRouteValues;
    // let indexRoute = currentRoutes[index];
    // const value = this.props.selectedRouteValues[index];
    // indexRoute = {
    //   ...indexRoute,
    //   Distance: value ? value : 0
    // };
    // currentRoutes.splice(index, 1, indexRoute);
    // this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'Routes', currentRoutes);
    const value = Math.round(convertToNumber(event.target.value) * 10) / 10;
    const Distance = formatNumberToReadableString(value);
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, `${field}[Distance]`, Distance);
    const TruckingPlanGroup = this.props.addingFormData.TruckingPlanGroup;
    let Distances = TruckingPlanGroup.map((item) => convertToNumber(item?.Distance) || 0);
    Distances[index] = value;
    const TotalDistance = Distances.reduce((sum, dis) => sum + dis, 0);
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'Distance', formatNumberToReadableString(TotalDistance));
    this.fetchUnitPriceNormAfterTyping(index);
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
        const startingPointId = getValue(route.StartingPointId) || undefined;
        const destinationId = getValue(route.DestinationId) || undefined;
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
  onCreateAddressOption = (value, field) => {
    const payload = {
      Address: value
    };
    return this.props.createRouteAddress(payload).then((res) => {
      const value = res.value.data.data;
      const changedValue = {
        // ...value,
        value: value.Id,
        label: value.Address
      };
      // const changedValue = {value: value.Id};
      this.props.fetchAllRouteAddresses().then((res1) => {
        // tạo mới địa chỉ thì chưa có khoảng cách => k fetch route lấy khoảng cách
        // setTimeout(() => {
        this.props.change(DRIVER_PLAN_COST_FORM_NAME, `${field}[DestinationId]`, changedValue);
        this.props.change(DRIVER_PLAN_COST_FORM_NAME, `${field}[Distance]`, 0);
        // }, 1000);
        // this.onChangeDestination(changedValue, field);
      });
    });
  };

  resetTransportCompanyRelatedField(transportCompany) {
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
    const MAP_FIELDS = [
      {
        fieldName: 'StartingPointId',
        fieldValue: transportCompany.StartingPointId
      }
    ];
    RESET_FIELDS.forEach((field) => {
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, field, null);
    });
    MAP_FIELDS.forEach((field) => {
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, field.fieldName, field.fieldValue);
    });
  }

  refetchTransportCompanyRelatedFieldOptions(transportCompany) {
    const {
      addingFormData: { GroupCarsId, DepartureDate }
    } = this.props;
    const fetchParams = {
      transportCompanyID: getValue(transportCompany),
      departmentsID: getValue(GroupCarsId)
      // truckingDate: DepartureDate?.slice(0, 10) ?? null
    };
    this.refetchTractorTrailers(fetchParams.transportCompanyID);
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
    // thay đổi chủ xe => set lại xe bằng null => k đủ đk để fetch lại đơn giá
    this.resetTransportCompanyRelatedField(transportCompany);
    this.refetchTransportCompanyRelatedFieldOptions(transportCompany);
    this.checkCouplingDriverPlanUniformityFollowTransportCompany(transportCompany);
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
  // refetchDepartmentRelatedFieldOptions(department) {
  //   const {
  //     addingFormData: { TransportCompanyId, TruckingDate, DepartureDate }
  //   } = this.props;
  //   const fetchParams = {
  //     transportCompanyID: getValue(TransportCompanyId),
  //     departmentsID: getValue(department)
  //     // truckingDate: DepartureDate?.slice(0, 10) ?? null
  //   };
  //   this.refetchTractorTrailers(fetchParams);
  // }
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

  // onChangeDepartments = (department) => {
  //   this.resetDepartmentRelatedField();
  //   this.refetchDepartmentRelatedFieldOptions(department);
  //   this.checkCouplingDriverPlanUniformityFollowDepartment(department);
  // };

  refetchTractorTrailers = (transportCompanyID) => {
    return this.props.getAllVehiclesByCompany(transportCompanyID);
  };

  onChangeIsContainerList = (event, field) => {
    const checked = event.target.checked;
    if (checked) {
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, `${field}.FullContSerialNo1`, null);
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, `${field}.FullContSerialNo2`, null);
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, `${field}.FullContCategoryId1`, null);
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, `${field}.FullContCategoryId2`, null);
    } else {
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, `${field}.ContSerialNoId1`, null);
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, `${field}.ContSerialNoId2`, null);
    }
  };

  updateTractorTrailerRelatedFields(tractorTrailer) {
    // check trong list tồn tại giá trị => cập nhật giá tr
    const settingVal = {};
    settingVal.EmployeeId = this.props.options.employees.find((item) => item.Id === tractorTrailer?.EmployeeId)
      ? tractorTrailer?.EmployeeId
      : null;
    settingVal.driverPhone = settingVal.EmployeeId ? tractorTrailer?.Driver?.PhoneNumber : null;
    settingVal.AssistantDriverId = this.props.options.employees.find(
      (item) => item.Id === tractorTrailer?.AssistantDriverId
    )
      ? tractorTrailer?.AssistantDriverId
      : null;
    settingVal.assistantDriverPhone = settingVal.AssistantDriverId
      ? tractorTrailer?.AssistantDriver?.PhoneNumber
      : null;
    settingVal.SemiTrailerId = this.props.options.moocs.find((item) => item.Id === tractorTrailer?.MoocId)
      ? tractorTrailer?.MoocId
      : null;
    settingVal.TransformedSemiTrailerCategoryId = tractorTrailer?.SemiTrailer?.SemiTrailerCategoryId ?? null;
    settingVal.VehicleCategoryId = tractorTrailer?.VehicleCategory?.Id ?? null;
    const SETTING_FIELDS = [
      'EmployeeId',
      'driverPhone',
      'AssistantDriverId',
      'assistantDriverPhone',
      'SemiTrailerId',
      'TransformedSemiTrailerCategoryId',
      'VehicleCategoryId'
    ];
    SETTING_FIELDS.forEach((field) => this.props.change(DRIVER_PLAN_COST_FORM_NAME, field, settingVal[field]));
    const addingFormData = this.props.addingFormData;
    addingFormData.TractorTrailerId = tractorTrailer;
    this.fetchUnitPriceNorm(addingFormData);
  }

  updateTruckingFee = (index, TruckingPlanGroup) => {
    if (index !== null && index !== undefined) {
      const plan = TruckingPlanGroup ? TruckingPlanGroup : this.props.addingFormData.TruckingPlanGroup[index];
      const IsTruckingTypeBulk =
        getValue(this.props.addingFormData.TruckingPlanGroup[index]?.TruckingTypeId) === TRUCKING_TYPE.BULK;
      const ReceiveWeight = numberOf(plan?.ReceiveWeight);
      const TruckingFeePrice = numberOf(plan?.TruckingFeePrice);
      let value = IsTruckingTypeBulk ? ReceiveWeight * TruckingFeePrice : TruckingFeePrice;
      value = formatNumberToReadableString(Math.round(value));
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, `TruckingPlanGroup[${index}].TruckingFee`, value);
    }
  };

  fetchUnitPriceNormAfterTyping = (index) => {
    // sau khi nhập xong hẳn => gọi api lấy bảng giá
    if (this.state.timeOutUpdate) {
      try {
        clearTimeout(this.state.timeOutUpdate);
      } catch (error) {
        return;
      }
    }
    let data = setTimeout(() => {
      this.fetchUnitPriceNorm(this.props.addingFormData, index);
    }, 500);
    this.setState({ timeOutUpdate: data });
  };

  fetchUnitPriceNorm = (addingFormData, index) => {
    const { TractorTrailerId, TruckingPlanGroup } = addingFormData;
    if (!getValue(TractorTrailerId)) {
      this.updateTruckingFee(index);
      return;
    }
    const fetchAll = index === null || index === undefined;
    const TruckingPlanGroupShort = fetchAll ? TruckingPlanGroup : [TruckingPlanGroup[index]];
    // if (fetchAll) {
    // tính lại toàn bộ TruckingPhanGroup (khi thay đổi xe / điểm lấy hàng)
    TruckingPlanGroupShort.forEach((plan, indexShort) => {
      const indexPlan = fetchAll ? indexShort : index;
      const { Distance, ReceiveWeight, GoodsCategoryId, CalculatingTypeId, DestinationId, TruckingTypeId } = plan;
      if (!getValue(CalculatingTypeId)) {
        this.updateTruckingFee(indexPlan);
        return;
      }

      const distance = numberOf(Distance);
      const weight = numberOf(ReceiveWeight);
      // params để tính toán
      const paramExtends = {
        distance,
        weight,
        index: indexPlan,
        TruckingTypeId: getValue(TruckingTypeId),
        Destination: getValue(DestinationId)
      };

      // param call api
      let params = {
        TractorTrailerId: getValue(TractorTrailerId),
        GoodsCategoryId: getValue(GoodsCategoryId),
        CalculatingTypeId: getValue(CalculatingTypeId)
      };
      // params for each calculate type
      const dataGetExtend = CALCULATE_PARAMS_GET_EXTENDS[params?.CalculatingTypeId] || null;
      if (dataGetExtend && dataGetExtend.length) {
        dataGetExtend.forEach((pairField) => (params[pairField.VariableName] = paramExtends[pairField.FormulaOrValue]));
      }
      // data requied each case
      let dataRequired = {
        ...params
      };
      const requiredExtend = DATA_REQUIRED_EXTEND[params?.CalculatingTypeId] || null;
      if (requiredExtend && requiredExtend.length) {
        requiredExtend.forEach(
          (pairField) => (dataRequired[pairField.VariableName] = paramExtends[pairField.FormulaOrValue])
        );
      }

      const notEligible = Object.keys(dataRequired).some((field) => !dataRequired[field]);
      if (notEligible) {
        this.updateTruckingFee(indexPlan);
        return;
      }

      // check trường hợp gọi api update form
      this.processPreCalulate(params, paramExtends);
    });
  };

  processPreCalulate = async (params, paramExtends) => {
    if (params.CalculatingTypeId === CALCULATE_TYPE_3) {
      // gà sạch
      let unitPrice70 = 0;
      let unitPrice30 = 0;
      // fetch gà sạch 70
      await this.props
        .fetchNormTransportCostNew({ ...params, Distance: paramExtends.distance * 0.7, TypeId: 1 })
        .then((res) => {
          const dataNorm = res.value.data.data;
          const distance70 = (Math.round(paramExtends.distance * 10) / 10) * 0.7;
          const paramExtend = { ...paramExtends, distance: distance70, isNotChangeForm: true };
          unitPrice70 = this.calculateKmNormSteps(dataNorm, paramExtend) || 0;
        });
      // fetch gà sạch 30
      await this.props
        .fetchNormTransportCostNew({ ...params, Distance: paramExtends.distance * 0.3, TypeId: 2 })
        .then((res) => {
          const dataNorm = res.value.data.data;
          const distance30 = (Math.round(paramExtends.distance * 10) / 10) * 0.3;
          const paramExtend = { ...paramExtends, distance: distance30, isNotChangeForm: true };
          unitPrice30 = this.calculateKmNormSteps(dataNorm, paramExtend) || 0;
        });
      const price = unitPrice70 + unitPrice30;
      //   const PriceFormat = formatNumberToReadableString(price);
      // this.props.change(
      //   DRIVER_PLAN_COST_FORM_NAME,
      //   `TruckingPlanGroup[${paramExtends.index}].TruckingFeePrice`,
      //   formatNumberToReadableString(PriceFormat)
      // );
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, `TruckingPlanGroup[${paramExtends.index}].TruckingFeePrice`, null);
      this.props.change(
        DRIVER_PLAN_COST_FORM_NAME,
        `TruckingPlanGroup[${paramExtends.index}].TruckingFee`,
        formatNumberToReadableString(Math.round(price))
      );
    } else {
      this.props.fetchNormTransportCostNew(params).then((res) => {
        const dataNorm = res.value.data.data;
        this.calculateTruckingFee(dataNorm, paramExtends);
      });
    }
  };

  calculateTruckingFee = (dataNorm, paramExtends) => {
    switch (dataNorm.CalculatingTypeId) {
      case 1:
        this.calculateKmNorm(dataNorm, paramExtends);
        break;
      case 2:
      case 5:
        this.calculateMaxNorm(dataNorm, paramExtends);
        break;
      case 3:
      case 4:
        this.calculateKmNormSteps(dataNorm, paramExtends);
        break;
      default:
        this.resetTruckingFee(paramExtends);
        break;
    }
  };
  resetTruckingFee = (paramExtends) => {
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, `TruckingPlanGroup[${paramExtends.index}].TruckingFeePrice`, null);
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, `TruckingPlanGroup[${paramExtends.index}].TruckingFee`, null);
  };

  calculateKmNorm = (dataNorm, paramExtends) => {
    const { index, weight } = paramExtends;
    // const ListNorm = dataNorm.TransportFee;
    // const ListField = Object.keys(ListNorm);
    // index max
    // let IndexKm = ListField.length;
    //value max
    let normApply = dataNorm.Max;

    // // tìm khoảng km của khoảng cách
    // const startIndex = ListField.length - 1;
    // for (let i = startIndex; i >= 0; i--) {
    //   const kmCeiling = numberOf(ListField[i].replace('Km', ''));
    //   const kmFloor = ListField[i - 1] ? numberOf(ListField[i - 1].replace('Km', '')) : 0;
    //   if (distance > kmFloor && distance <= kmCeiling) {
    //     IndexKm = i;
    //     break;
    //   }
    // }
    // // tìm định mức gần nhất có giá trị
    // for (let i = IndexKm; i < ListField.length; i++) {
    //   const field = ListField[i];
    //   if (ListNorm[`${field}`]) {
    //     normApply = dataNorm[`${ListField[i]}`];
    //     break;
    //   }
    // }

    const unitPrice = normApply;
    let price = normApply * weight;
    price = dataNorm.MinTransportFee && dataNorm.MinTransportFee > price ? dataNorm.MinTransportFee : price;
    const TruckingFee = Math.round(paramExtends?.TruckingTypeId === TRUCKING_TYPE.BULK ? price : unitPrice);
    this.props.change(
      DRIVER_PLAN_COST_FORM_NAME,
      `TruckingPlanGroup[${index}].TruckingFeePrice`,
      formatNumberToReadableString(unitPrice)
    );
    this.props.change(
      DRIVER_PLAN_COST_FORM_NAME,
      `TruckingPlanGroup[${index}].TruckingFee`,
      formatNumberToReadableString(TruckingFee)
    );
  };
  calculateMaxNorm = (dataNorm, paramExtends) => {
    // const unitPrice = Math.max([dataNorm.Max, dataNorm.Min])
    const { index, weight } = paramExtends;
    const unitPrice = dataNorm.Max;
    let price = dataNorm.Max * weight;
    const isMinSmaller = price > dataNorm.MinTransportFee;
    price = isMinSmaller ? price : dataNorm.MinTransportFee;
    const TruckingFee = Math.round(paramExtends?.TruckingTypeId === TRUCKING_TYPE.BULK ? price : unitPrice);
    const TruckingFeeFormat = formatNumberToReadableString(TruckingFee);
    const unitPriceFinal = isMinSmaller ? unitPrice : dataNorm.MinTransportFee;
    this.props.change(
      DRIVER_PLAN_COST_FORM_NAME,
      `TruckingPlanGroup[${index}].TruckingFeePrice`,
      formatNumberToReadableString(unitPriceFinal)
    );
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, `TruckingPlanGroup[${index}].TruckingFee`, TruckingFeeFormat);
  };
  calculateKmNormSteps = (dataNorm, paramExtends) => {
    if (paramExtends.TruckingTypeId !== TRUCKING_TYPE.BULK) return null;
    const { index, distance, isNotChangeForm } = paramExtends;
    let price = 0;
    let distanceKm = distance;
    const ListNorm = dataNorm?.TransportFee;
    if (!ListNorm) return;
    Object.keys(ListNorm).forEach((field) => {
      if (ListNorm[field]) {
        let km = numberOf(field.replace('Km', ''));
        // hết distanceKm thoát vòng lặp
        if (distanceKm <= 0) return;
        // tính bậc thang
        km = distanceKm > km ? km : distanceKm;
        price += km * ListNorm[field];
        distanceKm -= km;
      }
    });
    // hết các định mức mà vẫn còn distanceKm => áp dụng max
    if (distanceKm) {
      price += dataNorm.Max * distanceKm;
    }

    price = dataNorm.MinTransportFee && dataNorm.MinTransportFee > price ? dataNorm.MinTransportFee : price;
    if (!isNotChangeForm) {
      // change form
      const PriceFormat = formatNumberToReadableString(price);
      this.props.change(
        DRIVER_PLAN_COST_FORM_NAME,
        `TruckingPlanGroup[${index}].TruckingFeePrice`,
        formatNumberToReadableString(PriceFormat)
      );
      this.props.change(
        DRIVER_PLAN_COST_FORM_NAME,
        `TruckingPlanGroup[${index}].TruckingFee`,
        formatNumberToReadableString(Math.round(price))
      );
    }
    return price || 0;
  };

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

  calculateVolumeTruckingPlanGroup(volumeParams, TruckingPlanGroupField) {
    const { Length, Width, Height } = volumeParams;
    const volume = numberOf(Width) * numberOf(Length) * numberOf(Height);
    const FieldVolume = TruckingPlanGroupField + `[Volume]`;
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, FieldVolume, volume);
  }

  onChangeFieldRelateToVolumn = (event, field, index, TruckingPlanGroupField) => {
    const TruckingPlanGroup = this.props.addingFormData.TruckingPlanGroup[index];
    const volumeParams = {
      ...TruckingPlanGroup,
      [field]: event.target.value
    };
    this.calculateVolumeTruckingPlanGroup(volumeParams, TruckingPlanGroupField);
  };

  calculateVolume(volumeParams) {
    const { width, length, height } = volumeParams;
    const volume = numberOf(width) * numberOf(length) * numberOf(height);
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'Volume', volume);
  }

  getContSerialNo1Options = (ContSerialNoId2) => {
    const {
      options: { dispatchableContainers }
    } = this.props;
    const contSerialNoId1Containers = dispatchableContainers.filter((cont) => {
      const contValue = getValue(cont);
      const cont2Value = getValue(ContSerialNoId2);
      return contValue !== cont2Value;
    });
    return contSerialNoId1Containers;
  };

  getContSerialNo2Options = (ContSerialNoId1) => {
    const {
      options: { dispatchableContainers }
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
    const checkMinisecond = /(:|\.)\d{3}/g.test(time);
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
      DepartureDateJoiningTruckingPlan: initDepartureDate ? initDepartureDate : null
    };
    Object.keys(updatingFieldValue).forEach((field) => {
      const fieldValue = updatingFieldValue[field];

      this.props.change(DRIVER_PLAN_COST_FORM_NAME, field, fieldValue);
    });
  }

  refetchJoiningTruckingPlanIdRelatedFieldOptions(driverPlan) {
    const {
      addingFormData: { TransportCompanyId, GroupCarsId }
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

  onCreateCustomerOption = (value, props) => {
    const trimValue = value.trim();
    const customer = {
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
  //
  onAddNewField = () => {
    let CustomerId = this.props.TransportCompanies.find((item) => item.IsPrimaryCompany);
    CustomerId = {
      ...CustomerId,
      label: CustomerId?.CustomerName,
      value: CustomerId?.Id
    };
    const TruckingPlanGroup = [...this.props.addingFormData.TruckingPlanGroup, { CustomerId, TruckingTypeId: 1 }];
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'TruckingPlanGroup', TruckingPlanGroup);
    setTimeout(() => {
      const index = TruckingPlanGroup.length - 1;
      this.onChangeCustomer(CustomerId, `TruckingPlanGroup[${index}]`, index);
    }, 500);
  };
  //

  onRemoveField = (index) => {
    const lengthGroup = this.props.addingFormData.TruckingPlanGroup?.length;
    let TruckingPlanGroup = [];

    let TruckingPlanGroup1 = this.props.addingFormData.TruckingPlanGroup.slice(0, index);
    let TruckingPlanGroup2 =
      index === lengthGroup - 1 ? [] : this.props.addingFormData.TruckingPlanGroup.slice(index + 1);
    TruckingPlanGroup = TruckingPlanGroup1.concat(TruckingPlanGroup2);

    this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'TruckingPlanGroup', TruckingPlanGroup);
  };

  onChangeOilMoney = (e, field) => {
    const data = {
      OilPrice: convertToNumber(this.props.addingFormData.OilPrice),
      StandardOil: convertToNumber(this.props.addingFormData.StandardOil),
      [field]: convertToNumber(e.target.value)
    };
    const OilMoney = formatNumberToReadableString(Math.round((data.OilPrice * data.StandardOil) / 1000) * 1000);
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'OilMoney', OilMoney);
  };

  onChangeTravelAllowance = (e, field) => {
    const addingFormData = this.props.addingFormData;
    const data = {
      MealAllowance: convertToNumber(addingFormData.MealAllowance),
      LawFee: convertToNumber(addingFormData.LawFee),
      TicketFee: convertToNumber(addingFormData.TicketFee),
      IncurredFee: convertToNumber(addingFormData.IncurredFee),
      OtherFee: convertToNumber(addingFormData.OtherFee),
      [field]: convertToNumber(e.target.value)
    };
    const values = Object.values(data);
    const total = values.reduce((sum, value) => sum + value, 0);
    const TravelAllowance = Math.round(total / 1000) * 1000;
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'TravelAllowance', formatNumberToReadableString(TravelAllowance));
  };

  onChangeVehicleCategory = (value) => {
    const SMRMType = 2;
    const isSMRM = getValue(value) === SMRMType;
    if (isSMRM) {
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'SemiTrailerId', null);
    }
  };

  onChangeTruckingType = (value, field, index) => {
    const TruckingType =
      this.props.addingFormData?.TruckingPlanGroup &&
      this.props.addingFormData?.TruckingPlanGroup[index] &&
      this.props.addingFormData?.TruckingPlanGroup[index].TruckingTypeId
        ? this.props.addingFormData.TruckingPlanGroup[index].TruckingTypeId
        : null;

    const RESET_FIELDS = [
      'ReceiveWeight',
      'DeliveryWeight',
      'FullContSerialNo1',
      'FullContCategoryId1',
      'FullContSerialNo2',
      'FullContCategoryId2',
      'ContSerialNoId1',
      'ContSerialNoId2',
      'Length',
      'Width',
      'Height',
      'TotalWeight',
      'PackageQuantity',
      'Volume'
    ];
    if (getValue(value) !== getValue(TruckingType) && TruckingType) {
      RESET_FIELDS.forEach((fieldChild) => {
        this.props.change(DRIVER_PLAN_COST_FORM_NAME, `${field}[${fieldChild}]`, null);
      });
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, `${field}[IsContainerList]`, false);
    }
    this.updateTruckingFee(index);
  };

  onChangeGoodsCategory = (value, field, index) => {
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, `${field}[CalculatingTypeId]`, value?.CalculatingType?.Id);
    const addingFormData = this.props.addingFormData;
    addingFormData.TruckingPlanGroup[index].GoodsCategoryId = value;
    addingFormData.TruckingPlanGroup[index].CalculatingTypeId = value?.CalculatingType?.Id || undefined;
    this.fetchUnitPriceNorm(addingFormData, index);
  };

  onChangeReceiveWeight = (e, field, index) => {
    this.fetchUnitPriceNormAfterTyping(index);
  };

  onChangeTruckingFeePrice = (e, field, index) => {
    const TruckingPlanGroup = this.props.addingFormData.TruckingPlanGroup[index];
    TruckingPlanGroup.TruckingFeePrice = e.target.value;
    this.updateTruckingFee(index, TruckingPlanGroup);
  };
  onChangeCalculatingType = (value, field, index) => {
    const addingFormData = this.props.addingFormData;
    addingFormData.TruckingPlanGroup[index].CalculatingTypeId = value;
    this.fetchUnitPriceNorm(addingFormData, index);
  };

  calculateSalary(payload, values) {
    const calFunction = this.props.functions[TRUCKING_SALARY_KEY];
    return calFunction
      ? calFunction(payload)(httpClient, {}).then((res) => {
          Object.keys(res).forEach((field) => {
            values[field] = res[field];
          });
          return values;
        })
      : Promise.resolve(values);
  }

  getAddingPayload(values) {
    const payload = { ...values };
    const SELECT_FIELDS = [
      // CHỌN XE
      'TransportCompanyId',
      'TractorTrailerId',
      'VehicleCategoryId',
      'SemiTrailerId',
      'EmployeeId',
      'AssistantDriverId',
      // 'TemplateId',
      // 'GroupCarsId',
      // 'JoiningTruckingPlanId',
      // THÔNG TIN TIỀN ĐƯỜNG
      'TrunckingStatusId',
      'ReceiveStatusId',
      'StartingPointId'
    ];
    const GROUP_SELECT_FIELDS = [
      // thông tin chuyến xe
      'CustomerId',
      'ConsignmentId',
      'TruckingTypeId',
      'GoodsCategoryId',
      'FullContCategoryId1',
      'FullContCategoryId2',
      'ContSerialNoId1',
      'ContSerialNoId2',
      'DestinationId',
      'CalculatingTypeId'
      // 'ShippingLineId'
    ];
    const NUMBER_FIELDS = [
      // THÔNG TIN CHUNG
      'Distance',
      'ProfitRate',
      // THÔNG TIN TIỀN ĐƯỜNG
      'MealAllowance',
      'LawFee',
      'TicketFee',
      'WashFee',
      'IncurredFee',
      'OtherFee',
      'TravelAllowance',
      'RepairFee',
      'StandardOil',
      'OilPrice',
      'OilMoney'
    ];
    const GROUP_NUMBER_FIELDS = [
      // thông tin chuyến xe
      'Distance',
      'TruckingFee',
      'TruckingFeePrice',
      'OverTimeMoney',
      'RentedTruckingFee',
      'WastageRate',
      'CompensationPrice',
      'ReceiveWeight',
      'DeliveryWeight',
      'Length',
      'Height',
      'Width',
      'Volume',
      'TotalWeight',
      'PackageQuantity'
    ];
    payload.TruckingPlanGroup.forEach((plan) => {
      convertValue(plan, plan, GROUP_SELECT_FIELDS, getValue);
    });
    payload.TruckingPlanGroup.forEach((plan) => {
      convertValue(plan, plan, GROUP_NUMBER_FIELDS, numberOf);
    });
    convertValue(values, payload, SELECT_FIELDS, getValue);
    convertValue(values, payload, NUMBER_FIELDS, numberOf);

    payload.GroupTransport = payload.TruckingPlanGroup;
    const DELETE_FIELDS = ['TruckingPlanGroup'];
    DELETE_FIELDS.forEach((field) => delete payload[field]);

    return payload;
  }

  onHandleUpdateTruckingSalary = () => {
    let addingFormData = { ...this.props.addingFormData };
    let payload = this.getAddingPayload(addingFormData);
    payload.GroupTransport[0].IsFirst = true;
    this.calculateSalary(payload, payload).then((res) => {
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, `OtherFee`, Math.round(res.OtherFee));
    });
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
        // onChangeDepartments={this.onChangeDepartments}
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
        onAddNewField={this.onAddNewField}
        changeIsContainerList={this.changeIsContainerList}
        onChangeFieldRelateToVolumn={this.onChangeFieldRelateToVolumn}
        onRemoveField={this.onRemoveField}
        onChangeOilMoney={this.onChangeOilMoney}
        onChangeTravelAllowance={this.onChangeTravelAllowance}
        onChangeVehicleCategory={this.onChangeVehicleCategory}
        onChangeTruckingType={this.onChangeTruckingType}
        onChangeGoodsCategory={this.onChangeGoodsCategory}
        onChangeReceiveWeight={this.onChangeReceiveWeight}
        onChangeTruckingFeePrice={this.onChangeTruckingFeePrice}
        onChangeCalculatingType={this.onChangeCalculatingType}
        onChangeDriverPlanCodes={this.props.onChangeDriverPlanCodes}
        onHandleUpdateTruckingSalary={this.onHandleUpdateTruckingSalary}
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
  return {
    ...state.driverPlanCostStore,
    addingFormData,
    // loading
    fetchVehicleLoading: state.vehicleInfoStore.isLoading,
    fetchEmployeeLoading: state.employeesReducer.loading,
    TransportCompanies: state.transportCompanyStore?.transportCompany?.data,
    formulas: state.normSettingStore.formulas,
    functions: state.normSettingStore.functions,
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
      vehicles: getVehicleOptions(state.vehicleInfoStore?.allData?.data ?? [], addingFormData),
      moocs: normalizeToOptions(state.moocStore?.moocData?.data ?? [], 'SemiTrailerNo'),
      employees: normalizeToOptions(state.employeesReducer?.employeesByTransportCompanyID ?? [], (item) =>
        composeDriverName(item)
      ),
      dispatchedDriverPlans: normalizeToOptions(state.driverPlanCostStore?.dispatchedDriverPlans, 'DriverPlanCode'),
      shippingLines: normalizeToOptions(state.shippingLineReducers?.listAll, 'ShippingLine'),
      typeMooc: normalizeToOptions(state?.moocStore?.typeMooc?.data ?? [], 'SemiTrailerCategoryName'),
      typeCar: normalizeToOptions(state?.vehicleCategoriesStore?.listAll?.data, 'VehicleName'),
      // truckingTypes: ODR_MNG_INPUT_TRUCKING_TYPE_OPTIONS,
      truckingTypes: state.truckingTypeStore.truckingTypes.map((item) => ({
        value: item.Id,
        label: item.TruckingType
      })),
      calculatingType: normalizeToOptions(state.TransportCostNewStore.calculatingType, 'Name')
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
    // getVehiclesByDepartment: actionFiltersCarByDepartment,
    getAllMoocs: actionGetAllMoocs,
    getEmployeesByTransportCompanyID: actionGetEmployeesByTransportCompanyID,
    fetchAllTemplates,
    fetchDispathedDriverPlans,
    change,
    setOpenAddCarModal,
    createRouteAddress,
    createCustomer,
    getDataNormSetting,
    // getTypeRomooc: getTypeRomooc,
    getTypeCar: actionGetAllVehicleCategory,
    getAllVehiclesByCompany: actionGetVehiclesByTransportCompany,
    fetchNormTransportCostNew,
    fetchCalculatingType,
    actionGetAllTruckType
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(DriverPlanCostFormContainer);
