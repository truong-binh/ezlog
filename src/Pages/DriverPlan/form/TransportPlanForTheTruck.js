import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import { Button, CardBody, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import {
  actionGetCalculatingCategory,
  createCustomer,
  fetchAllCustomers,
  fetchDispathedDriverPlans,
  getAllSettingInfo
} from 'actions';
import { actionGetAllContainers } from 'actions/container';
import { actionGetDepartmentWithTractorTrailer } from 'actions/departmentInfo';
import { setRoutes } from 'actions/driverplan';
import { actionGetEmployeesByTransportCompanyID } from 'actions/employees';
import { fetchSetting } from 'actions/FieldSettingAction';
import { actionGetAllMoocs, getTypeRomooc } from 'actions/mooc';
import { getDataNormSetting } from 'actions/norm/NormSetting';
import {
  actionGetCustomsClearanceCompletedByOrderManagementID,
  actionGetOrderManagementByCustomsClearanceCompletedNew
} from 'actions/ordermanagement';
import { createRouteAddress, fetchAllRouteAddresses, getRouteAddessByPortCategory } from 'actions/RouteAddressAction';
import { fetchSetupDialogColumnsFormulas } from 'actions/setupDialogFormularAction';
import { actionGetStatusInfoOfDriverPlan } from 'actions/statusinfo';
import { actionGetAllTransportCompany } from 'actions/transportCompanyInfo';
import { actionGetUnitTypeByCategory } from 'actions/unittype';
import { actionFiltersCarByDepartment } from 'actions/vehicleInfoManagementActions';
// import { calculatorOilByEditForm } from "../utils";
import { convertToNumber, formatCurrency } from 'commons/formatedNumber';
import { formatNumberToReadableString, normalizeInputToReadableString, numberOf } from 'commons/MathUtils';
import { concatenateContCategory, convertMapToList } from 'commons/NormFormulaUtils';
import { makeReselectState, reselectGetOptions } from 'commons/selectorUtils';
import { getObject, getValue, normalizeToOption, normalizeToOptions } from 'commons/SelectUtils';
import * as utils from 'commons/utils';
import {
  combinePlateNo,
  debounce,
  dispatchFunctionMap,
  getDefaultValueCaculateByWeightSetting,
  isNull,
  isNullOrEmpty,
  retrieveFormValues
} from 'commons/utils';
import {
  IsDeliveryDateAfterDeliveryDate,
  IsDeliveryDateAfterGoodsTakingDate,
  maxLength,
  minValue,
  required
} from 'commons/ValidateType';
import {
  BTN_SAVE_AND_CONTINUE,
  CALCULATE_BY_EXTENDS_ADDRESS,
  CALCULATE_BY_ROOT_ADDRESS,
  CALCULATE_BY_TRANSPORT_COST,
  CALCULATE_FROM_DETAIL_TO_EXTEND_ADDRESS,
  CALCULATE_OIL_NORM_MODE,
  CALCULATING_CATEGORY_NORMAL_TYPE_ID,
  CUSTOMER_TYPE,
  DISPATCH_CAR_SCR,
  distanceUrl,
  DRIVER_PLAN_TYPE,
  GOOD_TYPE,
  GROUP_SETTING_INFOS,
  OIL_NORM_KEY,
  OIL_NORM_SCREEN,
  OUT_SOURCE_TRANSPORT_FEE_KEY,
  OUT_SOURCE_TRANSPORT_FEE_SCREEN,
  TRANSPORT_FEE_KEY,
  TRANSPORT_FEE_SCREEN,
  TRAVEL_FEE_KEY,
  TRAVEL_FEE_SCREEN,
  TRUCKING_TYPE
} from 'const/common';
import httpClient from 'HttpClient';
import moment from 'moment';
import { change, Field, FieldArray, formValueSelector, getFormValues, reduxForm } from 'redux-form';
import Emitter from 'services/emitter';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import CreateInfosModal from 'views/CreateInfosModal/CreateInfosModal';
import DateTimeField from 'views/CustomInput/DateTimeField';
import SelectInput from 'views/CustomInput/SelectInput';
import renderField from 'views/CustomInput/ValidateField';
import CreatableSelectInput from 'views/FormComponent/CreatableSelectInput';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import RouteGroups from './RouteGroups';
const CustomAlert = React.lazy(() => import('views/CustomAlert'));

const NHAP_KD = 1;
const NHAP_KCN = 4;
const CBU = 7;

const minValue0 = minValue(0);
const maxLength11 = maxLength(11);

export const importConsignmentTypeId = [NHAP_KD, NHAP_KCN, CBU];
class TransportPlanForTheTruck extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      activeTab: '1',
      goodsType: -1,
      customerTxt: null,
      billBookingNo: null,
      driver: null,
      TravelAllowance: 0,
      isShowCars: true,
      isShowCarGroup: false,
      isShowDriverOwner: false,
      isShowDriverSub: false,
      carFilters: {
        transportCompanyID: null,
        departmentsID: null,
        truckingDate: null
      },
      cont1: null,
      cont2: null,
      status: [],
      customers: [],
      conts: [],
      transportCompanies: [],
      departments: [],
      unitTypes: [],
      customsCleanrances: [],
      cars: [],
      employees: [],
      carGroupPlaceholder: 'Chọn nhóm xe',
      carPlaceholder: 'Chọn xe',
      contPlaceholder: 'Chọn số cont',
      isDisabledByStatusCont: false,
      isCheck: false,
      loading: true,
      oilNormLoading: false,
      travelFeeLoading: false,
      truckingFeeLoading: false,
      IsContainerList: false,
      IsEmptyContainer: false,
      manualInput: false,
      JoiningTruckingPlanId: props?.defaultValue?.JoiningTruckingPlanId ? true : false,
      modalVisible: false,
      modalAddressVisible: false,
      fieldNameCreate: {},
      defaultValue: ''
    };
    this.timeout = null;
  }

  updateFieldValue(fieldName, value) {
    this.props.dispatch(change('TransportPlanForTheTruck', fieldName, value));
  }

  normalizeDefaultRoute(defaultRoutes) {
    if (!defaultRoutes) return [];
    const result = defaultRoutes.map((route) => ({
      StartingPointId: getValue(route.StartingPointId),
      DestinationId: getValue(route.DestinationId),
      Distance: route.Distance,
      IsLoad: route.IsLoad
    }));
    return result;
  }

  getOrderManagementByCustomsClearanceCompleted(e) {
    const params = {
      searchValue: e,
      pagesize: 50,
      TruckingTypeId: TRUCKING_TYPE.BULK
    };

    return this.props.getOrderManagementByCustomsClearanceCompleted(params);
  }

  componentDidMount = () => {
    this.getOrderManagementByCustomsClearanceCompleted().then((res) => {
      this.setState({
        loading: false
      });
    });

    this.props.fetchAllCustomers();

    this.props.fetchSetupDialogColumnsFormulas(OIL_NORM_SCREEN);
    this.props.fetchSetupDialogColumnsFormulas(TRAVEL_FEE_SCREEN);
    this.props.fetchSetupDialogColumnsFormulas(TRANSPORT_FEE_SCREEN);
    this.props.fetchSetupDialogColumnsFormulas(OUT_SOURCE_TRANSPORT_FEE_SCREEN);

    const DepartureDate = this.props.defaultValue?.DepartureDate?.slice(0, 10) ?? null;
    const truckingDate = DepartureDate ? DepartureDate : moment().format('YYYY-MM-DD');
    this.fetchDispathedDriverPlans(truckingDate);

    if (!this.isNull(this.props.formState)) {
      this.setState({
        ...this.props.formState
      });
    }

    let carFilters = {
      transportCompanyID: this.isNull(this.props.initialValues.TractorTrailer)
        ? null
        : this.props.initialValues.TractorTrailer.TransportCompanyId,
      departmentsID: this.isNull(this.props.initialValues.TractorTrailer)
        ? null
        : this.props.initialValues.TractorTrailer.DepartmentId,
      truckingDate: this.isNull(this.props.initialValues.TruckingDate) ? null : this.props.initialValues.TruckingDate
    };
    this.setState({
      carFilters: carFilters
    });
    if (
      !this.isNull(this.props.initialValues.consignmentOld) &&
      this.props.initialValues.consignmentOld.TruckingTypeId === 2
    ) {
      this.props.getCustomsClearanceCompletedByOrderManagementID(this.props.initialValues.consignmentOld.Id);
    }

    const fetchParams = {
      transportCompanyID: carFilters.transportCompanyID ?? 1,
      departmentsID: carFilters.departmentsID ?? 1
    };
    this.props.getVehiclesByDepartment(fetchParams);
    if (!this.isNull(this.props.initialValues.TractorTrailer)) {
      this.props.getEmployeesByTransportCompanyID(this.props.initialValues.TractorTrailer.TransportCompanyId);
    }
    let driver = this.isNull(this.props.initialValues.TractorTrailer)
      ? null
      : this.props.initialValues.TractorTrailer.Driver;
    let assistantDriver = this.isNull(this.props.initialValues.TractorTrailer)
      ? null
      : this.props.initialValues.TractorTrailer.AssistantDriver;

    this.updateFieldValue('EmployeeId', this.isNull(driver) ? null : driver.Id);
    this.updateFieldValue('driverPhone', this.isNull(driver) ? null : driver.PhoneNumber);
    this.updateFieldValue('AssistantDriverId', this.isNull(assistantDriver) ? null : assistantDriver.Id);
    this.updateFieldValue(
      'assistantDriverPhone',
      this.isNull(assistantDriver) || this.isNull(assistantDriver.PhoneNumber) ? null : assistantDriver.PhoneNumber
    );

    this.updateFieldValue('ContSerialNoId1', this.props.initialValues.ContSerialNoId1);
    this.updateFieldValue('ContSerialNoId2', this.props.initialValues.ContSerialNoId2);
    if (
      !this.isNull(this.props.initialValues.TractorTrailer) &&
      !this.isNull(this.props.initialValues.TractorTrailer.Department)
    ) {
      this.setState({
        isShowCarGroup: true
      });
      this.updateFieldValue('groupcarsID', this.props.initialValues.TractorTrailer.Department.Id);
    }

    this.setState({
      isDisabledByStatusCont:
        !this.isNull(this.props.initialValues.consignmentOld) &&
        !this.isNull(this.props.initialValues.consignmentOld.ConsignmentStatusId) &&
        (this.props.initialValues.consignmentOld.ConsignmentStatusId === 7 ||
          this.props.initialValues.consignmentOld.ConsignmentStatusId === 8)
          ? true
          : false,
      driver: driver,
      assistantDriver: assistantDriver,
      isShowCarGroup: this.isNull(this.props.initialValues.TractorTrailer)
        ? false
        : this.isNull(this.props.initialValues.TractorTrailer.DepartmentId)
        ? false
        : true,
      goodsType: !this.isNull(this.props.initialValues.consignmentOld)
        ? this.props.initialValues.consignmentOld.TruckingTypeId
        : null,
      isShowDriverOwner:
        !this.isNull(this.props.initialValues.TractorTrailer) &&
        !this.isNull(this.props.initialValues.TractorTrailer.EmployeeId),
      isShowDriverSub:
        !this.isNull(this.props.initialValues.TractorTrailer) &&
        !this.isNull(this.props.initialValues.TractorTrailer.AssistantDriverId),
      cont1: this.props.initialValues.ContSerialNo1,
      cont2: this.props.initialValues.ContSerialNo2,
      customerTxt: getCustomerTxt(this.props.initialValues.Consignment),
      billBookingNo: this.props.initialValues?.Consignment?.BillBookingNo
        ? this.props.initialValues.Consignment.BillBookingNo
        : null
    });
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    // employees
    let isEmployeesEmpty =
      nextProps.employeesState !== undefined && nextProps.employeesState.employeesByTransportCompanyID !== undefined
        ? false
        : true;

    let employees = isEmployeesEmpty ? [] : nextProps.employeesState.employeesByTransportCompanyID;
    employees.map((e) => {
      e.value = e.Id;
      e.label = e.FirstName + ' ' + e.LastName;
      return e;
    });

    // vehicle
    let isCarsEmpty =
      nextProps.vehicleInfoState.vehiclesByDepartment !== undefined &&
      nextProps.vehicleInfoState.vehiclesByDepartment.data !== undefined
        ? false
        : true;

    let cars = isCarsEmpty ? [] : nextProps.vehicleInfoState.vehiclesByDepartment.data;
    cars.map((e) => {
      e.value = e.Id;
      e.label = combinePlateNo(e);
      return e;
    });

    // customs clearances
    let isCustomsCleanrancesEmpty =
      nextProps.orderManagementState.customsCleanrances !== undefined &&
      nextProps.orderManagementState.customsCleanrances.data !== undefined
        ? false
        : true;

    let customsCleanrances = isCustomsCleanrancesEmpty ? [] : nextProps.orderManagementState.customsCleanrances.data;

    customsCleanrances.map((e) => {
      e.value = e.Id;
      e.label = e.ContSerialNo;
      return e;
    });

    // unit types
    let isUnitTypesEmpty =
      nextProps.unitTypeState.unitType !== undefined && nextProps.unitTypeState.unitType.data !== undefined
        ? false
        : true;

    let unitTypes = isUnitTypesEmpty ? [] : nextProps.unitTypeState.unitType.data;
    unitTypes.map((e) => {
      e.value = e.Id;
      e.label = e.UnitName;
      return e;
    });

    // departments
    let isDepartmentsEmpty =
      nextProps.departmentState !== undefined && nextProps.departmentState.allData !== undefined ? false : true;

    let departments = isDepartmentsEmpty ? [] : nextProps.departmentState.allData;
    departments.map((e) => {
      e.value = e.Id;
      e.label = e.DepartmentName;
      return e;
    });

    // transport company
    let isTransportCompanyEmpty =
      nextProps.transportCompanyState.transportCompany !== undefined &&
      nextProps.transportCompanyState.transportCompany.data !== undefined
        ? false
        : true;

    let transportCompanies = isTransportCompanyEmpty ? [] : nextProps.transportCompanyState.transportCompany.data;
    transportCompanies.map((e) => {
      e.value = e.Id;
      e.label = e.CustomerName;
      return e;
    });

    // conts
    let isContsEmpty =
      nextProps.orderManagementState.input !== undefined && nextProps.orderManagementState.input.data !== undefined
        ? false
        : true;

    let conts = isContsEmpty ? [] : nextProps.orderManagementState.input.data;
    conts.map((e) => {
      e.value = e.Id;
      e.label = e.ConsignmentCode;
      return e;
    });

    // if update push consignment
    if (!isNull(this.props.initialValues.Id)) {
      let consignment = this.props.initialValues.consignmentOld;
      if (consignment) {
        consignment.value = consignment.Id;
        consignment.label = consignment.ConsignmentCode;
        let isExists = conts.some((item) => item.value === consignment.value);
        if (!isExists) {
          conts.push(consignment);
        }
      }

      // cars
      if (!this.isNull(this.props.initialValues.TractorTrailer)) {
        let car = this.props.initialValues.TractorTrailer;
        car.value = car.Id;
        car.label = combinePlateNo(car);
        let isExistsCar = cars.some((item) => item.value === car.value);
        if (!isExistsCar) {
          cars.push(car);
        }
      }

      if (!this.isNull(this.props.initialValues.ContSerialNo1)) {
        let cont1 = this.props.initialValues.ContSerialNo1;
        cont1.value = cont1.Id;
        cont1.label = cont1.ContSerialNo;

        let isCont1Exists = customsCleanrances.some((item) => item.value === cont1.value);
        if (!isCont1Exists) {
          customsCleanrances.push(cont1);
        }
      }

      if (!this.isNull(this.props.initialValues.ContSerialNo2)) {
        let cont2 = this.props.initialValues.ContSerialNo2;
        cont2.value = cont2.Id;
        cont2.label = cont2.ContSerialNo;
        let isCont2Exists = customsCleanrances.some((item) => item.value === cont2.value);
        if (!isCont2Exists) {
          customsCleanrances.push(cont2);
        }
      }
    }

    // customers
    let isCustomersEmpty =
      nextProps.customerState.customers !== undefined && nextProps.customerState.customers.data !== undefined
        ? false
        : true;

    let customers = isCustomersEmpty ? [] : nextProps.customerState.customers.data;
    customers.map((e) => {
      e.value = e.Id;
      e.label = e.CustomerName;
      return e;
    });
    // status info
    let isStatusInfoEmpty =
      nextProps.statusInfoState.statusInfoDriverPlan !== undefined &&
      nextProps.statusInfoState.statusInfoDriverPlan.data !== undefined
        ? false
        : true;

    let status = isStatusInfoEmpty ? [] : nextProps.statusInfoState.statusInfoDriverPlan.data;
    status.map((e) => {
      e.value = e.Id;
      e.label = e.StatusName;
      return e;
    });
    // let routes = [];
    if (this.props.defaultRoutes !== nextProps.defaultRoutes) {
      this.props.change('Routes', nextProps.defaultRoutes);
    }
    if (this.props.OilMoney !== nextProps.OilMoney) {
      this.props.change('OilMoney', nextProps.OilMoney);
    }
    if (this.props.StandardOil !== nextProps.StandardOil) {
      this.props.change('StandardOil', nextProps.StandardOil);
    }

    // update state
    this.setState({
      TravelAllowance: formatCurrency(nextProps.TravelAllowance),
      OilMoney: formatCurrency(nextProps.OilMoney),
      unitTypes: unitTypes,

      status: status,
      customers: customers,
      conts: conts,

      transportCompanies: transportCompanies,
      departments: departments,
      customsCleanrances: customsCleanrances,
      cars: cars,
      employees: employees.map((e) => {
        e.value = e.Id;
        e.label = e.FirstName + ' ' + e.LastName;
        return e;
      }),

      isTwoWayLoad: this.isNull(nextProps.isTwoWayLoad) ? false : nextProps.isTwoWayLoad
    });
    // emit data to index
    Emitter.emit('UPDATE_FORM_VALUES_OF_ADD_DRIVER_PLAN', {
      formValues: { ...nextProps.initialValues, ...nextProps.allFormValues },
      // formValues: nextProps.allFormValues,
      formState: { ...this.state }
    });
    /* 2020/07/28 LyLV change cont to null START */
    if (this.props.ContSerialNoId1 !== nextProps.ContSerialNoId1 && nextProps.ContSerialNoId1 === null) {
      this.onChangeContsType(1, null);
    }

    if (this.props.ContSerialNoId2 !== nextProps.ContSerialNoId2 && nextProps.ContSerialNoId2 === null) {
      this.onChangeContsType(2, null);
    }
    /* 2020/07/28 LyLV change cont to null END */
    /* 2020/07/30 LyLV Show car group on start START */
    if (
      this.props.defaultValue.TransportCompanyId !== nextProps.defaultValue.TransportCompanyId &&
      nextProps.defaultValue.TransportCompanyId === 1
    ) {
      this.setState({
        isShowCarGroup: true
      });
    }
    /* 2020/07/30 LyLV Show car group on start END */
    /* 2020/08/27 LyLV Show customer text START */
    if (this.props.defaultValue !== nextProps.defaultValue) {
      this.setState({
        customerTxt: getCustomerTxt(nextProps.defaultValue.Consignment)
      });
    }
    /* 2020/08/27 LyLV Show customer text END */

    // console.log('UNSAFE_componentWillReceiveProps END');
  }

  fetchDispathedDriverPlans(truckingDate) {
    this.props.fetchDispathedDriverPlans({ truckingDate: truckingDate });
  }

  calculateNormOnSubmit(values, type) {
    const nextRoutes = this.props.formData.Routes;
    const nextTractorTrailer = this.props.formData?.TractorTrailerId;
    const transportCompanyId =
      (nextTractorTrailer?.TransportCompanyId ?? null) || (this?.props?.formData?.TransportCompanyId ?? null);
    const nextTractorTrailerId = getValue(nextTractorTrailer);
    const nextContCategory1Obj = this.getContCategory1Obj(this.props);
    const nextContCategory2Obj = this.getContCategory2Obj(this.props);
    const fullContCategoryId1 = this?.props?.formData?.FullContCategoryId1 ?? null;
    const fullContCategoryId2 = this?.props?.formData?.FullContCategoryId2 ?? null;
    const nextContCatetoryId1 =
      nextContCategory1Obj && nextContCategory1Obj.Id ? nextContCategory1Obj.Id : fullContCategoryId1;
    const nextContCatetoryId2 =
      nextContCategory2Obj && nextContCategory2Obj.Id ? nextContCategory2Obj.Id : fullContCategoryId2;
    const nextContUnitId1 = nextContCategory1Obj && nextContCategory1Obj.UnitId ? nextContCategory1Obj.UnitId : null;
    const nextContUnitId2 = nextContCategory2Obj && nextContCategory2Obj.UnitId ? nextContCategory2Obj.UnitId : null;
    // const nextConsignmentId = this.props.formData.ConsignmentId;
    const nextDeliveryWeight = numberOf(this.props.formData.DeliveryWeight);
    const nextReceiveWeight = numberOf(this.props.formData.ReceiveWeight);
    const nextWeight = this.props.formData.IsDeliveryWeightCalculating ? nextDeliveryWeight : nextReceiveWeight;
    const nextSemiTrailerCategoryId = this.getSemiTrailerCategoryId(this.props);
    const nextIsGoodConsolidation = this.props.formData.TractorFilter;
    const nextCalculateByWeight = getValue(this.props.formData.CalculateByWeight);
    // TODO: 2021/06/02 Chinhnv check mooc type category
    const nextMoocTypeCategoryId = this.getMoocTypeCategoryId(this.props);

    const selectedConsignment = getObject(this.props.formData.ConsignmentId, this.state.conts);
    const GoodsCategoryId =
      selectedConsignment && selectedConsignment.GoodsCategoryId ? selectedConsignment.GoodsCategoryId : null;
    const truckingTypeId = selectedConsignment ? selectedConsignment.TruckingTypeId : TRUCKING_TYPE.BULK;
    const customerId =
      selectedConsignment && selectedConsignment.Customer && selectedConsignment.Customer.Id
        ? selectedConsignment.Customer.Id
        : values.CustomerId;
    const length = selectedConsignment ? selectedConsignment.Length : 0;
    const width = selectedConsignment ? selectedConsignment.Width : 0;
    const height = selectedConsignment ? selectedConsignment.Height : 0;
    const packageQuantity = numberOf(this.props.formData.PackageQuantity);
    const weightPerPackage = packageQuantity === 0 ? 0 : nextWeight / packageQuantity;

    const isDeliveryWeightCalculating = this.props.formData.IsDeliveryWeightCalculating;
    // tổng khoảng cách của các tuyến
    const totalDistance = nextRoutes.reduce((distance, route) => distance + (route.Distance ?? 0), 0);

    // điểm bắt đầu chuyến
    const TruckingPlanStartingPointId = nextRoutes[0]?.StartingPointId;
    // điểm kết thúc chuyến
    const lastRouteIndex = nextRoutes.length ? nextRoutes.length - 1 : 0;
    const TruckingPlanDestinationPointId = nextRoutes[lastRouteIndex]?.DestinationId;
    const EditableTruckingFee = this.props.formData?.EditableTruckingFee;
    const vehicleCategoryDefault = this.props?.formData?.vehicleCategoryIdDefault;
    const DepartureDate = this?.props?.formData?.DepartureDate ?? null;

    const params = {
      routes: nextRoutes,
      truckingTypeId,
      contCategory: concatenateContCategory(nextContCatetoryId1, nextContCatetoryId2),
      contCategoryId1: nextContCatetoryId1,
      contCategoryId2: nextContCatetoryId2,
      contUnitId1: nextContUnitId1,
      contUnitId2: nextContUnitId2,
      goodsCategoryId: GoodsCategoryId,
      tractorTrailerId: nextTractorTrailerId,
      customerId,
      deliveryWeight: nextDeliveryWeight,
      receiveWeight: nextReceiveWeight,
      weight: nextWeight,
      weightPerPackage,
      isDeliveryWeightCalculating,
      moocId: nextMoocTypeCategoryId ? nextMoocTypeCategoryId : nextSemiTrailerCategoryId,
      packageQuantity,
      length,
      width,
      height,
      isGoodConsolidation: nextIsGoodConsolidation,
      calculateByWeight: nextCalculateByWeight,
      totalDistance,
      TruckingPlanStartingPointId,
      TruckingPlanDestinationPointId,
      transportCompanyId,
      editableTruckingFee: EditableTruckingFee,
      calculatingCategoryId: getValue(this.props?.formData?.CalculatingCategoryId),
      joiningTruckingPlanId: getValue(this.props?.formData?.JoiningTruckingPlanId),
      vehicleCategoryId: this.props?.formData?.TractorTrailerId?.VehicleCategory?.Id ?? vehicleCategoryDefault,
      DepartureDate
    };

    return this.trackingNorm(params, values);
  }

  trackingNorm = (params, values) => {
    return Promise.allSettled(
      this.calculatingOilNorm(params, values),
      this.calculatingTravelFee(params, values),
      this.calculatingTruckingFee(params, values),
      this.calculatingOutSourceTruckingFee(params, values)
    );
  };

  getSemiTrailerCategoryId(props) {
    const semiTrailerId = props.formData.SemiTrailerId;
    const semiTrailerObject = getObject(semiTrailerId, props.moocs);
    const semiTrailerCategoryId = semiTrailerObject ? semiTrailerObject.SemiTrailerCategoryId : null;

    return semiTrailerCategoryId;
  }

  getMoocTypeCategoryId(props) {
    const semiTrailerId = props.formData.TransformedSemiTrailerCategoryId;
    const semiTrailerObject = getObject(semiTrailerId, props.typeMooc);
    const semiTrailerCategoryId = semiTrailerObject ? semiTrailerObject.Id : null;

    return semiTrailerCategoryId;
  }

  getContCategory2Obj(props) {
    const contCategory = this.getContCategoryObj(props, 'ContSerialNoId2', 'FullContCategoryId2');
    return contCategory;
  }

  getContCategory1Obj(props) {
    const contCategory = this.getContCategoryObj(props, 'ContSerialNoId1', 'FullContCategoryId1');
    return contCategory;
  }

  getContCategoryObj(props, selectableFieldName, typingFieldName) {
    const contSerialNoId = props.formData[selectableFieldName];
    const contSerialNoIdObj = getObject(contSerialNoId, this.state.customsCleanrances);
    const contSerialNoIdCategoryObj =
      contSerialNoIdObj && contSerialNoIdObj.ContCategory ? contSerialNoIdObj.ContCategory : {};
    const fullContCategoryIdObj = props.formData[typingFieldName] ? props.formData[typingFieldName] : {};
    const isRenderSelectableCont = this.isRenderSelectableCont(props);
    const contCategoryObj = isRenderSelectableCont ? contSerialNoIdCategoryObj : fullContCategoryIdObj;
    return contCategoryObj;
  }

  // isFirstRoute: check có phải tuyến đầu tiên trong chuyến (index = 0), sử dụng để tính ĐM đối với 1 số KH
  createInputParams(route, params, type, isFirstRoute, isOutSourceFee) {
    //TODO: check has RelatedAddressId to fetch norm
    const address = utils.getAddressCalculateNorm(route, type);
    const startingPointId = address.startingPoint;
    const destinationId = address.destinationPoint;
    const isLoad = !!route.IsLoad;
    const distance = route.Distance;
    const { weight = 0, weightPerPackage = 0, length = 0, width = 0, height = 0 } = params;
    const inputParams = {
      ...params,
      startingPointId,
      destinationId,
      isLoad,
      distance,
      weight: isLoad ? weight : 0,
      weightPerPackage: isLoad ? weightPerPackage : 0,
      length: isLoad ? length : 0,
      width: isLoad ? width : 0,
      height: isLoad ? height : 0,
      calculatingNormFirstRoute: isFirstRoute,
      customerId: isOutSourceFee ? getValue(params.transportCompanyId) ?? null : getValue(params.customerId) ?? null,
      routeIndex: route?.routeIndex,
      routeDefault: params.routes
    };

    delete inputParams['routes'];
    return inputParams;
  }

  calculatingTruckingFee(params, values) {
    const calFunction = this.props.functions[TRANSPORT_FEE_KEY];
    const settingField = this.props.settingFields[TRANSPORT_FEE_SCREEN].flattedColumns;
    return values.Routes.map((route, index) => {
      const inputParams = this.createInputParams(
        { ...route, routeIndex: index },
        params,
        CALCULATE_BY_TRANSPORT_COST,
        !index
      );
      // const convertedInputParams = convertMapToList(inputParams);
      return calFunction
        ? calFunction(inputParams)(httpClient, { convertMapToList, settingField, TRUCKING_TYPE }).then((res) => {
            //   console.log('calculatingTruckingFee result', res, { ...route });
            Object.keys(res).forEach((field) => {
              route[field] = res[field];
            });

            return route;
          })
        : Promise.resolve(route);
    });
  }

  //TODO: Add outsource transport fee 18/10/2021 Chinhnv
  calculatingOutSourceTruckingFee(params, values) {
    const calFunction = this.props.functions[OUT_SOURCE_TRANSPORT_FEE_KEY];

    const settingField = this.props.settingFields[OUT_SOURCE_TRANSPORT_FEE_SCREEN].flattedColumns;
    return values.Routes.map((route, index) => {
      const inputParams = this.createInputParams(
        { ...route, routeIndex: index },
        params,
        CALCULATE_BY_TRANSPORT_COST,
        !index,
        true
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

  calculatingTravelFee(params, values) {
    const calFunction = this.props.functions[TRAVEL_FEE_KEY];
    const settingField = this.props.settingFields[TRAVEL_FEE_SCREEN].flattedColumns;
    return values.Routes.map((route, routeIndex) => {
      const inputParams = this.createInputParams(
        { ...route, routeIndex: routeIndex },
        params,
        CALCULATE_BY_EXTENDS_ADDRESS,
        !routeIndex
      );
      return calFunction
        ? calFunction(inputParams)(httpClient, { convertMapToList, settingField }).then((res) => {
            // const FIELDS = ['TicketFee', 'MealAllowance', 'LawFee', 'TyreFee', 'OtherFee', 'TravelAllowance'];
            const currentRoute = this.props.formData.Routes[routeIndex];
            Object.keys(res).forEach((field) => {
              currentRoute[field] = res[field];
            });
            return currentRoute;
          })
        : Promise.resolve(route);
    });
  }

  calculatingOilNorm(params, values) {
    //TODO: check calculate norm mode
    const calculateOilNormMode = utils.getModeSettings(
      this.props.allSettingInfos,
      GROUP_SETTING_INFOS.Calculate_oil_norm.GroupId,
      GROUP_SETTING_INFOS.Calculate_oil_norm.Name
    );
    const calculateOilNormByRoute = calculateOilNormMode === CALCULATE_OIL_NORM_MODE.ByRoute;
    const addressType = !calculateOilNormByRoute ? CALCULATE_BY_ROOT_ADDRESS : CALCULATE_FROM_DETAIL_TO_EXTEND_ADDRESS;
    const calFunction = this.props.functions[OIL_NORM_KEY];
    const settingField = this.props.settingFields[OIL_NORM_SCREEN].flattedColumns;
    return values.Routes?.map((route, index) => {
      const inputParams = this.createInputParams({ ...route, routeIndex: index }, params, addressType, !index);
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

  isNull(val) {
    if (val === undefined || val === null || val === '') {
      return true;
    }
    return false;
  }

  onChangeTransportCompany = (e) => {
    const selectedValue = getValue(e);
    const previousValue = this.props.CompanyId;
    if (selectedValue !== previousValue) {
      this.updateFieldValue('groupcarsID', null);
      this.updateFieldValue('TractorTrailerId', null);
      this.updateFieldValue('JoiningTruckingPlanId', null);
      this.updateFieldValue('SemiTrailerId', null);
      this.setState({
        isShowCarGroup: false,
        isShowDriverOwner: false,
        carFilters: { truckingDate: this.state.carFilters.truckingDate },
        carGroupPlaceholder: 'Chọn nhóm xe',
        carPlaceholder: 'Chọn xe'
      });
      this.setState({
        cars: []
      });
      let carFilters = { ...this.state.carFilters };
      carFilters.transportCompanyID = selectedValue;
      // get cars by filters
      carFilters.departmentsID = null;
      if (selectedValue) {
        if (e.IsPrimaryCompany) {
          let firstDepartment = this.props.departments[0];
          this.updateFieldValue('groupcarsID', firstDepartment?.Id);
          this.onChangeDepartments(firstDepartment, false);
          carFilters.departmentsID = firstDepartment?.Id;
        }
        const fetchParams = {
          transportCompanyID: carFilters.transportCompanyID,
          departmentsID: carFilters.departmentsID
        };
        this.props.getVehiclesByDepartment(fetchParams);
        // get list driver owner
        this.props.getEmployeesByTransportCompanyID(e.Id);
        this.setState({
          isShowCarGroup: e.IsPrimaryCompany === 1,
          isShowDriverOwner: true,
          carFilters: carFilters
        });
      }
    }
  };

  onChangeDepartments(department, refetchVehicle = true) {
    this.updateFieldValue('TractorTrailerId', null);
    this.updateFieldValue('JoiningTruckingPlanId', null);
    this.updateFieldValue('SemiTrailerId', null);
    this.setState({
      carPlaceholder: 'Chọn xe'
    });
    if (this.isNull(department)) {
      return;
    }
    const {
      formData: { TransportCompanyId }
    } = this.props;

    const fetchParams = {
      transportCompanyID: getValue(TransportCompanyId),
      departmentsID: getValue(department)
    };
    // get cars by filters
    if (refetchVehicle) {
      this.props.getVehiclesByDepartment(fetchParams);
    }
    let carFilters = { ...this.state.carFilters, departmentsID: getValue(department) };
    this.setState({
      carFilters: carFilters
    });
  }

  getRelatedAddressRoute(routes, consignment) {
    const { ConsignmentGoodsTypeId, ContainerReturnYard } = consignment;
    if (!routes || utils.isEmptyArray(routes)) return [];
    const lastIndex = routes.length - 1;
    const results = routes.map((el, i) => {
      const isImportAndLastRoute = lastIndex === i && importConsignmentTypeId.includes(ConsignmentGoodsTypeId);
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

  findRoutesBasedOnConsignmentId(consignment) {
    const initialConsignmentId = this.props.initialValues.ConsignmentId;
    const selectedConsignmentId = consignment.Id;
    if (selectedConsignmentId === initialConsignmentId) {
      // Edit case, select back to the initial value
      const currentRoutes = this.props.initialValues.Routes;
      this.props.setRoutes(this.getRelatedAddressRoute(currentRoutes, consignment));
    } else {
      let initialRoutes = consignment.DefaultRoute;
      if (!initialRoutes || initialRoutes.length === 0) {
        initialRoutes = [{}, {}];
      }
      this.props.setRoutes(this.getRelatedAddressRoute(initialRoutes, consignment));
    }
  }
  onInputChangeConts = debounce((e) => {
    this.getOrderManagementByCustomsClearanceCompleted(e);
  }, 250);

  onChangeConts(e) {
    // reset data field
    this.updateFieldValue('ContSerialNoId1', null);
    this.updateFieldValue('ContSerialNoId2', null);
    this.updateFieldValue('ContSerialNo1', null);
    this.updateFieldValue('ContSerialNo2', null);
    this.updateFieldValue('FullContSerialNo1', null);
    this.updateFieldValue('FullContSerialNo2', null);
    this.updateFieldValue('FullContCategoryId1', null);
    this.updateFieldValue('FullContCategoryId2', null);
    const GoodTypeId = e ? e.GoodTypeId : null;
    const CustomerId = e ? e.Customer.Id : null;
    this.props.change('GoodTypeId', GoodTypeId);
    this.props.change('CustomerId', CustomerId);

    this.setState({
      cont1: null,
      cont2: null,
      placeholder: 'Chọn số cont'
    });
    if (this.isNull(e)) {
      return;
    }

    let goodsType = e.TruckingTypeId === undefined || e.TruckingTypeId === null ? -1 : e.TruckingTypeId;

    // update tracking fee
    let trackingFee = { ...this.state.trackingFee };
    trackingFee.ContSerialNoId1 = null;
    trackingFee.ContSerialNoId2 = null;
    this.setState({
      goodsType: goodsType,
      customsCleanrances: [],
      customerTxt: this.isNull(e.Customer) ? null : e.Customer.CustomerName,
      billBookingNo: e.BillBookingNo ? e.BillBookingNo : '',
      trackingFee: trackingFee
    });

    // conts
    if (goodsType === 2) {
      this.props.getCustomsClearanceCompletedByOrderManagementID(e.Id).then((res) => {
        const data = res.value.data.data;
        if (!utils.isEmptyArray(data)) {
          this.updateFieldValue('ContSerialNoId1', data[0].Id);
          this.updateFieldValue('IsContainerList', true);
          this.handleNullInput(1, data[0]);
        }
      });
    }

    this.findRoutesBasedOnConsignmentId(e);

    const truckingTypeId = e.TruckingTypeId;
    if (truckingTypeId === TRUCKING_TYPE.RETAIL) {
      this.updatePackageWeightField(e);
    }

    //TODO: init value select CalculateByWeight
    const drivelPlan = this?.props?.formData?.DriverPlanTypeId;
    const isDriverPlanSingle = drivelPlan !== DRIVER_PLAN_TYPE.INCLUDING_COST;
    if (truckingTypeId === TRUCKING_TYPE.BULK && isDriverPlanSingle) {
      const calculateByWeightValue = getDefaultValueCaculateByWeightSetting(this.props.allSettingInfos);
      this.updateFieldValue('CalculateByWeight', calculateByWeightValue);
    } else {
      this.updateFieldValue('CalculateByWeight', null);
    }

    //TODO: change value calculate weight mode ( 19/10/2021 by Chinhnv)
    const isDeliveryWeightCalculating = e.IsDeliveryWeightCalculating ?? null;
    if (!isNull(isDeliveryWeightCalculating)) {
      this.updateFieldValue('IsDeliveryWeightCalculating', isDeliveryWeightCalculating);
    }
  }

  updatePackageWeightField(e) {
    const { TotalWeight = 0, PackageQuantity = 0, VehicleQuantity } = e;
    // const weightPerPackage = PackageQuantity === 0 ? 0 : TotalWeight / PackageQuantity;
    const weightPerVehicle = VehicleQuantity === 0 ? 0 : TotalWeight / VehicleQuantity;
    const packagePerVehicle = VehicleQuantity === 0 ? 0 : PackageQuantity / VehicleQuantity;

    const { DeliveryWeight, ReceiveWeight } = this.props.formData;
    const receiveWeight = numberOf(ReceiveWeight);
    const deliveryWeight = numberOf(DeliveryWeight);
    const currentPackageQuantity = this.props.formData.PackageQuantity;

    if (isNullOrEmpty(DeliveryWeight) || deliveryWeight <= 0) {
      this.props.change('DeliveryWeight', weightPerVehicle);
    }
    if (isNullOrEmpty(ReceiveWeight) || receiveWeight <= 0) {
      this.props.change('ReceiveWeight', weightPerVehicle);
    }
    if (isNullOrEmpty(currentPackageQuantity) || currentPackageQuantity <= 0) {
      this.props.change('PackageQuantity', packagePerVehicle);
    }
  }

  handleNullInput(type, e) {
    switch (type) {
      case 1:
        this.setState({
          cont1: isNull(e) ? null : e
        });
        break;
      case 2:
        this.setState({
          cont2: isNull(e) ? null : e
        });
        break;
      default:
        break;
    }
    return;
  }

  onChangeContsType = (type, e) => {
    this.handleNullInput(type, e);
  };

  renderAlert() {
    return (
      <React.Fragment>
        {this.state.isAlert ? <CustomAlert type={this.state.typeMessage} message={this.state.message} /> : null}
      </React.Fragment>
    );
  }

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
      const Routes = currentRoutes.slice(0, length - 2).concat([lastRoute]);
      this.props.change('Routes', Routes);
    });
  };

  onChangeDestination = (value, index) => {
    const currentRoutes = [...this.props.selectedRouteValues];
    const destinationId = getValue(value);
    const relatedAddressId = value?.RelatedAddressId ?? null;
    let indexRoute = currentRoutes[index];
    indexRoute = {
      ...indexRoute,
      Destination: value,
      DestinationId: destinationId,
      DestinationRelatedAddressId: relatedAddressId
    };
    const routes = [indexRoute];

    if (index < currentRoutes.length - 1) {
      let nextIndexRoute = currentRoutes[index + 1];
      nextIndexRoute = {
        ...nextIndexRoute,
        StartingPoint: value,
        StartingPointId: destinationId,
        StartingPointRelatedAddressId: relatedAddressId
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
          IsLoad: route.IsLoad,
          StartingPointRelatedAddressId: route.StartingPointRelatedAddressId,
          DestinationRelatedAddressId: route.DestinationRelatedAddressId
        };
        return newRoute;
      });

      currentRoutes.splice(index, newRoutes.length, ...newRoutes);
      this.props.change('Routes', [...currentRoutes]);
    });
  };

  onChangeStartingPoint = (value, index) => {
    const currentRoutes = this.props.selectedRouteValues;
    const startingPointId = getValue(value);
    const relatedAddressId = value?.RelatedAddressId ?? null;
    const { Routes } = this.props.formData;
    let indexRoute = currentRoutes[index];
    indexRoute = {
      ...indexRoute,
      StartingPoint: value,
      StartingPointId: startingPointId,
      StartingPointRelatedAddressId: relatedAddressId
    };
    let lastRoute = currentRoutes[currentRoutes.length - 1];

    if (!Routes?.[currentRoutes.length - 1]?.DestinationId) {
      lastRoute = {
        ...lastRoute,
        DestinationId: startingPointId,
        DestinationRelatedAddressId: relatedAddressId
      };
    }
    const routes = [indexRoute, lastRoute];

    this.getDistancePromise(routes).then((res) => {
      let updateRoutes = [...currentRoutes];
      updateRoutes.splice(index, 1, indexRoute);
      updateRoutes.splice(currentRoutes.length - 1, 1, lastRoute);
      this.props.change('Routes', updateRoutes);
    });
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
    return Promise.all(
      routes.map((route, index) => {
        const startingPointId = getValue(route.StartingPointId);
        const destinationId = getValue(route.DestinationId);
        const params = { startingPointId, destinationId };
        return httpClient.get(distanceUrl, { params }).then((res) => {
          if (res.data.data) {
            routes[index].Distance = res.data.data.Distance;
          } else {
            routes[index].Distance = 0;
          }
          return routes[index];
        });
      })
    );
  }

  getAddress(item, field) {
    if (!item) return {};
    const routes = item.Routes;
    if (!routes || routes.length === 0) return {};
    const firstRoute = routes[0];
    const firstRouteAddress = firstRoute[field];
    if (!firstRouteAddress) return {};
    return firstRouteAddress;
  }

  onChangeTractorTrailer = (tractorTrailer) => {
    this.updateFieldValue('EmployeeId', this.isNull(tractorTrailer) ? null : tractorTrailer.EmployeeId);
    this.updateFieldValue('JoiningTruckingPlanId', null);
    this.updateFieldValue('VehicleName', tractorTrailer?.VehicleCategory?.VehicleName);
    this.updateFieldValue(
      'driverPhone',
      this.isNull(tractorTrailer) ||
        this.isNull(tractorTrailer.Driver) ||
        this.isNull(tractorTrailer.Driver.PhoneNumber)
        ? ''
        : tractorTrailer.Driver.PhoneNumber
    );

    this.updateFieldValue(
      'assistantDriverPhone',
      this.isNull(tractorTrailer) ||
        this.isNull(tractorTrailer.AssistantDriver) ||
        this.isNull(tractorTrailer.AssistantDriver.PhoneNumber)
        ? ''
        : tractorTrailer.AssistantDriver.PhoneNumber
    );
    this.updateFieldValue(
      'AssistantDriverId',
      this.isNull(tractorTrailer) || this.isNull(tractorTrailer.AssistantDriverId)
        ? null
        : tractorTrailer.AssistantDriverId
    );
    if (!isNullOrEmpty(tractorTrailer)) {
      const MoocId = tractorTrailer?.MoocId ?? null;
      const moocType = tractorTrailer?.SemiTrailer?.SemiTrailerCategoryId ?? null;
      this.props.change('SemiTrailerId', MoocId);
      this.props.change('TransformedSemiTrailerCategoryId', moocType);
    }
    this.props.getEmployeesByTransportCompanyID(tractorTrailer?.TransportCompanyId ?? null);
  };

  onCreateOption = (value, index, field) => {
    const payload = {
      Address: value
    };
    return this.props.createRouteAddress(payload).then((res) => {
      const value = res.value.data.data;
      const changedValue = { ...value, value: value.Id, label: value.Address };
      this.props.fetchAllRouteAddresses().then((res1) => {
        setTimeout(() => {
          this.props.change(`Routes[${index}].${field}`, changedValue);
          this.onChangeDestination(changedValue, index);
        }, 1000);
      });
    });
  };

  /**
   * In the edit screen, the server returned trucking count already added current selected cont.
   *
   * @param {*} truckingCount
   * @param {*} fields
   */

  isRenderSelectableCont(props) {
    const isInputGood = props.GoodTypeId === GOOD_TYPE.INPUT_ODR_MNG;
    const isRetailGood = props.GoodTypeId === GOOD_TYPE.RETAIL_ODR_MNG;
    const isContainerList = props.IsContainerList;
    const result = isInputGood || (isRetailGood && isContainerList);
    return result;
  }

  createPreConsignmentCode(transportCompanyName) {
    const splitStrings = transportCompanyName.split(' ');
    if (splitStrings && splitStrings.length === 0) return '';
    let strings = [];
    splitStrings.forEach((el) => {
      const firstCharacter = el.substring(0, 1);
      strings.push(firstCharacter.toUpperCase());
    });
    return strings.join('');
  }

  onCreateTransportCompanyOption = (transportCompanyName) => {
    const trimValue = transportCompanyName.trim();
    const customer = {
      CustomerName: trimValue,
      CustomerCategories: [
        {
          CustomerTypeId: CUSTOMER_TYPE.TRANSPORT_COMPANY
        }
      ],
      PreConsignmentCode: trimValue
    };
    return this.props.createCustomer(customer).then((res) => {
      this.props.getAllTransportCompany(CUSTOMER_TYPE.TRANSPORT_COMPANY).then((transportCompanysResponse) => {
        const transportCompanys = transportCompanysResponse.value.data.data;
        const transportCompany = transportCompanys.find((item) => item.CustomerName === trimValue);
        const customerValue = normalizeToOption(transportCompany, 'CustomerName');
        this.props.change('TransportCompanyId', customerValue);
      });
    });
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

  onChangeJoiningTruckingPlanId = (driverPlan) => {
    const { Routes } = this.props.formData;
    const routeCoppied = [...Routes];
    let theLastRoute = routeCoppied[routeCoppied.length - 1];
    theLastRoute.DestinationId = null;
    theLastRoute.Distance = 0;
    routeCoppied.splice(routeCoppied.length - 1, 1, theLastRoute);
    const departureDate = driverPlan?.DepartureDate ?? null;
    //TODO: change time departureDate submit with JoiningTruckingPlan
    const initDepartureDate = this.initDepartureDate(departureDate);

    const updatingFieldValue = {
      TransportCompanyId: driverPlan?.TransportCompanyId ?? null,
      groupcarsID: driverPlan?.GroupCarsId ? driverPlan?.GroupCarsId : driverPlan?.TractorTrailerDepartmentId ?? null,
      TractorTrailerId: driverPlan?.TractorTrailerId ?? null,
      EmployeeId: driverPlan?.EmployeeId ?? null,
      driverPhone: driverPlan?.Driver?.PhoneNumber ?? null,
      AssistantDriverId: driverPlan?.AssistantDriverId ?? null,
      assistantDriverPhone: driverPlan?.TractorTrailer?.AssistantDriver?.PhoneNumber ?? null,
      DepartureDate: departureDate ? departureDate : null,
      DepartureDateJoiningTruckingPlan: initDepartureDate ? initDepartureDate : null,
      VehicleName: driverPlan?.TractorTrailer?.VehicleCategory?.VehicleName ?? null,
      //TODO: 2021/06/02 Chinhnv update field mooc and mooc type,
      SemiTrailerId: driverPlan?.SemiTrailerId ?? null,
      TransformedSemiTrailerCategoryId: driverPlan?.TransformedSemiTrailerCategoryId ?? null,
      ReturnDate: driverPlan?.ReturnDate ?? null,
      DeliveryDate: driverPlan?.DeliveryDate ?? null,
      Routes: routeCoppied
    };
    Object.keys(updatingFieldValue).forEach((field) => {
      this.updateFieldValue(field, updatingFieldValue[field]);
    });
    const fetchParams = {
      transportCompanyID: updatingFieldValue?.TransportCompanyId ?? null,
      departmentsID: updatingFieldValue?.groupcarsID ?? null
      // truckingDate: DepartureDate?.slice(0, 10) ?? null
    };
    this.props.getVehiclesByDepartment(fetchParams);
    this.props.getEmployeesByTransportCompanyID(updatingFieldValue?.TransportCompanyId ?? null);
    this.setState({
      JoiningTruckingPlanId: driverPlan ? true : false
    });
  };

  changeRomooc = (item) => {
    if (item) {
      const categoryId = item?.SemiTrailerCategoryId ?? null;
      this.props.change('TransformedSemiTrailerCategoryId', categoryId);
    } else {
      this.props.change('TransformedSemiTrailerCategoryId', null);
    }
  };

  updateOverTimeMoney(OverTime, OverTimePrice) {
    const overTimeValue = numberOf(OverTime);
    const overTimePriceValue = numberOf(OverTimePrice);
    const overTimeMoney = overTimeValue * overTimePriceValue;
    const formatedOverTimeMoney = formatNumberToReadableString(overTimeMoney);
    this.props.change('OverTimeMoney', formatedOverTimeMoney);
  }

  onChangeOverTime = (event) => {
    const OverTime = event.target.value;
    const { OverTimePrice } = this.props.formData;
    this.updateOverTimeMoney(OverTime, OverTimePrice);
  };

  isAllContSelected() {
    const cont1Value = getValue(this.props.ContSerialNoId1);
    const cont2Value = getValue(this.props.ContSerialNoId2);
    const { ConsignmentId } = this.props.formData;
    const TruckingTypeId = ConsignmentId?.TruckingTypeId;
    // nếu là hàng cont
    if (TruckingTypeId === TRUCKING_TYPE.CONT) {
      const remainingConts = this.state.customsCleanrances.filter((cont) => {
        const contValue = getValue(cont);
        return contValue !== cont1Value && contValue !== cont2Value;
      });
      const remainingContsIsEmpty = remainingConts.length === 0;
      const hasSelectedAllCont = remainingContsIsEmpty;
      return hasSelectedAllCont;
    } else {
      // nếu là hàng rời + hàng kiện
      const selectedConsignment = getObject(ConsignmentId, this.state.conts);
      return selectedConsignment && selectedConsignment.VehicleQuantity === selectedConsignment.TruckingCount + 1;
    }
  }

  renderFooterButton() {
    const { invalid, pristine, submitting, onCloseModal, handleSubmit } = this.props;
    const showLoader =
      this.state.loading ||
      this.props.loading ||
      this.state.oilNormLoading ||
      this.state.travelFeeLoading ||
      this.state.truckingFeeLoading;
    const hasSelectedAllCont = this.isAllContSelected();

    // const isInputGood = this.props.GoodTypeId === GOOD_TYPE.INPUT_ODR_MNG;
    return (
      <Fragment>
        <FormGroup className="submitSection">
          {/* footer */}
          <Button
            className="float-right  mt-2"
            color="success"
            // type="submit"
            disabled={invalid || submitting || pristine || showLoader}
            onClick={handleSubmit((values) => this.handleSubmitEdit(values))}
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          {isNull(this.props.formData.Id) && (
            <Button
              className="float-right  mt-2"
              style={{ backgroundColor: '#41BE6B', color: 'white' }}
              // type="submit"
              disabled={
                invalid ||
                submitting ||
                pristine ||
                showLoader ||
                // bỏ điều kiện điều xe cho hàng đủ
                // thêm điều kiện chọn trong list container
                hasSelectedAllCont ||
                !isNull(this.props.formData.Id)
              }
              onClick={handleSubmit((values) => this.handleSubmitEdit(values, BTN_SAVE_AND_CONTINUE))}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu và tiếp tục
            </Button>
          )}
          <Button className="float-right  mt-2" color="secondary" onClick={() => onCloseModal()}>
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </FormGroup>
      </Fragment>
    );
  }

  getPayloadManualInput(values) {
    const payload = { ...values };
    payload.Routes = values.Routes.map((item) => {
      if (item.IsLoad) {
        return {
          ...item,
          RentedBulkUnitPrice: Number(payload.RentedBulkUnitPrice) ?? 0,
          RealTransportFeePrice: Number(payload.RealTransportFeePrice) ?? 0,
          ContractTransportFeePrice: Number(payload.ContractTransportFeePrice) ?? 0,
          AdvancesPaidByCustomers: Number(payload.AdvancesPaidByCustomers) ?? 0,
          MealAllowance: Number(payload.MealAllowance) ?? 0,
          LawFee: Number(payload.LawFee) ?? 0,
          TicketFee: Number(payload.TicketFee) ?? 0,
          IncurredPayment: Number(payload.IncurredPayment) ?? 0,
          OtherPayment: Number(payload.OtherPayment) ?? 0
        };
      }
      return {
        ...item,
        RentedBulkUnitPrice: 0,
        RealTransportFeePrice: 0,
        ContractTransportFeePrice: 0,
        AdvancesPaidByCustomers: 0,
        MealAllowance: 0,
        LawFee: 0,
        TicketFee: 0,
        IncurredPayment: 0,
        OtherPayment: 0
      };
    });
    delete payload.MealAllowance;
    delete payload.LawFee;
    delete payload.TicketFee;
    delete payload.IncurredPayment;
    delete payload.OtherPayment;

    return payload;
  }

  getPayloadFastDispatcherForm(values) {
    const payload = {
      ...values,
      routes: values.Routes,
      GoodsCategoryId: TRUCKING_TYPE.BULK,
      TruckingTypeId: TRUCKING_TYPE.BULK,
      ConsignmentGoodsType: 3,
      TotalWeight: values.ReceiveWeight ?? 1,
      VehicleWeight: 1,
      PackageQuantity: values.PackageQuantity ?? 1,
      VehicleQuantity: 1,
      VehicleContGroups: [
        {
          TruckingDate: values.GoodsTakingDate,
          GoodsTakingDate: values.GoodsTakingDate,
          DeliveryDate: values.DeliveryDate,
          ContCategory: "20'DC",
          CustomerId: values.CustomerId,
          JoiningTruckingPlanId: values.JoiningTruckingPlanId,
          TractorTrailerId: {
            ...values.TractorTrailerId,
            EmployeeId: values?.EmployeeId ? getValue(values?.EmployeeId) : values?.TractorTrailerId?.EmployeeId
          },
          routes: values.Routes,
          FullContCategoryId1: 1,
          FullContCategoryId2: null,
          TripNumbers: 1,
          CalculatingCategoryId: getValue(values.CalculatingCategoryId) ?? 1,
          EmployeeId: getValue(values.EmployeeId),
          TruckingNote: values?.TruckingNote
        }
      ]
    };

    return payload;
  }

  handleSubmitEdit(values, type) {
    const hasUserInputTransportCost = this.props.defaultValue.HasInputedOnTransportCostScreen;
    const screenTypeIsDriverPlanNormal = this.props.formData.DriverPlanTypeId !== DRIVER_PLAN_TYPE.INCLUDING_COST;
    const manualInput = this.state.manualInput;
    if (values.ConsignmentId) {
      if (!hasUserInputTransportCost && !manualInput && screenTypeIsDriverPlanNormal) {
        this.calculateNormOnSubmit(values)
          .then((res) => {})
          .finally((res) => {
            this.props.onSubmitEdit(values, type);
          });
      } else {
        const payload = this.getPayloadManualInput(values);
        this.props.onSubmitEdit(payload, type);
      }
    } else {
      if (!manualInput) {
        this.calculateNormOnSubmit(values)
          .then((res) => {})
          .finally((res) => {
            const payload = this.getPayloadFastDispatcherForm(values);
            this.props.onSubmitFastDispatcherForm(payload, type);
          });
      } else {
        const payloadManualInput = this.getPayloadManualInput(values);
        const payloadFastDispatcher = this.getPayloadFastDispatcherForm(payloadManualInput);
        this.props.onSubmitFastDispatcherForm(payloadFastDispatcher, type);
      }
    }
  }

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

  renderConsignmentInfo() {
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="CustomerId">Khách hàng</Label>
              <Field
                type="select"
                name="CustomerId"
                options={this.props.allCustomers}
                component={CreatableSelectInput}
                placeholder="Chọn khách hàng"
                onCreateOption={(value) => this.setModalVisible(true, 'CustomerId', value)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="no">Mã lô</Label>
              <Field
                type="select"
                name="ConsignmentId"
                options={this.state.conts}
                component={SearchableSelectInput}
                placeholder="Chọn mã lô"
                onChange={(e) => this.onChangeConts(e)}
                onInputChange={(e) => this.onInputChangeConts(e)}
              />
              <Field type="hidden" name="GoodTypeId" component={renderField} placeholder="Chọn loại hàng" disabled />
            </FormGroup>
          </Col>
        </Row>
      </Fragment>
    );
  }

  renderDateTime() {
    return (
      <Fragment>
        <Row form>
          <Col md={6}>
            <FormGroup>
              <Label for="status">Ngày đóng hàng</Label>
              <Field
                name="GoodsTakingDate"
                component={DateTimeField}
                type="datetime-local"
                placeholder="Nhập ngày giờ đóng hàng"
              />
            </FormGroup>
          </Col>

          <Col md={6}>
            <FormGroup>
              <Label for="status">Ngày trả hàng</Label>
              <Field
                name="DeliveryDate"
                component={DateTimeField}
                type="datetime-local"
                placeholder="Nhập ngày giờ đóng hàng"
              />
              {/* <Field
                type="date"
                name="DeliveryDate"
                component={renderField}
                validate={[IsDeliveryDateAfterGoodsTakingDate]}
              /> */}
            </FormGroup>
          </Col>
        </Row>
      </Fragment>
    );
  }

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

  setAddressModalVisible = (value, fieldName, defaultValue) => {
    this.setState({
      modalAddressVisible: value,
      fieldNameCreate: fieldName,
      defaultValue
    });
  };

  renderRoute() {
    return (
      <Fragment>
        <Row form>
          <Col md={3}>
            <Label for="no">Tuyến đường</Label>
          </Col>
        </Row>
        <div style={{ border: 'solid 1px #c8ced3', padding: '8px 12px', borderRadius: '8px', marginBottom: 8 }}>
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
            isEditForm={!isNull(this.props.formData.Id)}
            initialDestination={this.getAddress(this.props.defaultValue, 'Destination')}
            loading={this.props.allAddressesLoading}
            setAddressModalVisible={this.setAddressModalVisible}
          />
        </div>
      </Fragment>
    );
  }

  renderTruckInfo() {
    const {
      formData: { CustomerId, ConsignmentId, TransportCompanyId, groupcarsID, JoiningTruckingPlanId },
      consignments,
      dispatchedDriverPlans,
      transportCompanies,
      departments,
      vehicles,
      moocs,
      onClickAddCar
    } = this.props;

    const hasTransportCompanyData = !isNullOrEmpty(TransportCompanyId);
    let isInternalCompany = false;

    if (hasTransportCompanyData) {
      const transportCompany = getObject(TransportCompanyId, transportCompanies);
      isInternalCompany = !isNullOrEmpty(transportCompany) && transportCompany.IsPrimaryCompany;
      const hasDepartmentdata = !isNullOrEmpty(groupcarsID);
    }
    const selectedConsignment = getObject(ConsignmentId, consignments);
    const CustomerIsPrimaryCompany = selectedConsignment?.Customer?.IsPrimaryCompany ? true : false;

    const couplingDriverPlanIsSelected = !isNull(JoiningTruckingPlanId);
    // const couplingDriverPlanHasTransportCompany = !isNull(JoiningTruckingPlanId?.TransportCompanyId ?? null);
    // const couplingDriverPlanHasDepartment = !isNull(JoiningTruckingPlanId?.GroupCarsId ?? null);
    // const couplingDriverPlanHasVehicle = !isNull(JoiningTruckingPlanId?.TractorTrailerId ?? null);
    const couplingDriverPlanHasMooc = !isNull(JoiningTruckingPlanId?.SemiTrailerId ?? null);
    //TODO: check input man hinh chi phi thi k dc thay doi lai xe
    // const hasUserInputTransportCost = this.props?.defaultValue?.HasInputedOnTransportCostScreen;
    return (
      <Fragment>
        <Row form>
          <Col md={3}>
            <Label for="no">Chọn xe</Label>
          </Col>
        </Row>
        <div style={{ border: 'solid 1px #c8ced3', padding: '8px 12px', borderRadius: '8px', marginBottom: 8 }}>
          <Row form>
            <Col md={4}>
              <FormGroup>
                <Label for="exampleSelect">Mã chuyến ghép</Label>
                <Field
                  type="select"
                  name="JoiningTruckingPlanId"
                  options={dispatchedDriverPlans.map((item) => {
                    const color = item.IsJoiningTruckingPlan ? '#f6c329' : '';
                    return { ...item, color: color };
                  })}
                  component={SearchableSelectInput}
                  placeholder="Chọn mã chuyến ghép"
                  onChange={(value) => this.onChangeJoiningTruckingPlanId(value)}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="goodtype">Chủ xe</Label>
                <Field
                  type="select"
                  name="TransportCompanyId"
                  // Không cho phép điều xe từ công ty của khách hàng
                  // trừ khi khách hàng là chủ công ty sử dụng phần mềm
                  options={transportCompanies.filter((item) => item.Id !== CustomerId || CustomerIsPrimaryCompany)}
                  component={CreatableSelectInput}
                  placeholder="Chọn chủ xe"
                  onChange={(value) => this.onChangeTransportCompany(value)}
                  onCreateOption={(value) => this.onCreateTransportCompanyOption(value)}
                ></Field>
              </FormGroup>
            </Col>
            <Fragment>
              <Col md={4}>
                <FormGroup>
                  <Label for="exampleSelect">Nhóm xe</Label>
                  <Field
                    type="select"
                    name="groupcarsID"
                    options={departments}
                    component={SearchableSelectInput}
                    placeholder="Chọn nhóm xe"
                    onChange={(department) => this.onChangeDepartments(department)}
                    // disabled={hasUserInputTransportCost}

                    // disabled={couplingDriverPlanIsSelected && couplingDriverPlanHasDepartment}
                  />
                </FormGroup>
              </Col>
            </Fragment>
          </Row>

          <React.Fragment>
            <Row form>
              <Col md={4}>
                <FormGroup>
                  <Label for="customer">Xe</Label>
                  <Field
                    type="select"
                    name="TractorTrailerId"
                    options={vehicles}
                    component={SearchableSelectInput}
                    placeholder="Chọn xe"
                    onChange={(value) => this.onChangeTractorTrailer(value)}
                    // disabled={hasUserInputTransportCost}

                    // disabled={couplingDriverPlanIsSelected && couplingDriverPlanHasVehicle}
                  ></Field>
                </FormGroup>
              </Col>
              <Col md={4}>
                <FormGroup>
                  <Label for="customer">Rơ mooc</Label>
                  <Field
                    type="select"
                    name="SemiTrailerId"
                    options={moocs}
                    component={SearchableSelectInput}
                    placeholder="Chọn rơ mooc"
                    disabled={couplingDriverPlanIsSelected && couplingDriverPlanHasMooc}
                    onChange={this.changeRomooc}
                  ></Field>
                </FormGroup>
              </Col>
              <Col md={4}>
                <FormGroup>
                  <Label for="customer">Chọn loại xe</Label>
                  <Field type="text" name="VehicleName" disabled component={renderField} placeholder="Chọn loại xe" />
                </FormGroup>
              </Col>
            </Row>
            <Row>
              <Col md={4}>
                <FormGroup>
                  <Button
                    color="success"
                    onClick={() => onClickAddCar(TransportCompanyId, DISPATCH_CAR_SCR.DIEU_1_XE)}
                    className="mr-0"
                    disabled={isInternalCompany}
                  >
                    <i className="fa fa-plus-circle" />
                    <span style={{ fontSize: 14 }}> Thêm xe</span>
                  </Button>
                </FormGroup>
              </Col>
            </Row>
          </React.Fragment>
        </div>
      </Fragment>
    );
  }

  onChangeDriverOwner(e) {
    this.updateFieldValue('JoiningTruckingPlanId', null);
    if (this.isNull(e)) {
      this.updateFieldValue('driverPhone', '');
      this.setState({
        isShowDriverSub: false
      });
    } else {
      this.updateFieldValue('driverPhone', e.PhoneNumber);
      this.setState({
        isShowDriverSub: true
      });
    }
  }

  renderDriverInfo() {
    const {
      formData: { TractorTrailerId }
    } = this.props;
    return !isNull(TractorTrailerId) ? (
      <Fragment>
        <Row form>
          <Col md={3}>
            <Label for="no">Lái xe</Label>
          </Col>
        </Row>
        <CardBody style={{ border: 'solid 1px #c8ced3' }}>
          <Row form>
            <Col md={6}>
              <FormGroup>
                <Label for="goodtype">Tên lái xe</Label>
                <Field
                  type="select"
                  name="EmployeeId"
                  options={this.state.employees}
                  component={SearchableSelectInput}
                  placeholder="Chọn lái xe"
                  onChange={(e) => this.onChangeDriverOwner(e)}
                ></Field>
              </FormGroup>
            </Col>

            <Col md={6}>
              <FormGroup>
                <Label for="customer">Số điện thoại</Label>
                <Field type="text" name="driverPhone" component={renderField} label="Số điện thoại" readOnly />
              </FormGroup>
            </Col>
          </Row>
        </CardBody>
      </Fragment>
    ) : null;
  }

  async calculateRoadMoney(value) {
    const result = await this.calculateNormOnSubmit(value);

    await setTimeout(() => {
      const totals = {};
      const roadMoney = [
        'DestinationId',
        'RentedBulkUnitPrice',
        'RealTransportFeePrice',
        'ContractTransportFeePrice',
        'AdvancesPaidByCustomers',
        'MealAllowance',
        'LawFee',
        'TicketFee',
        'IncurredPayment',
        'OtherFee'
      ];
      const total = roadMoney.forEach((key) => {
        totals[key] = result.reduce((prev, next) => {
          return (prev += next?.value?.[key] ?? null);
        }, 0);
      });
      Object.keys(totals).forEach((key) => {
        this.props.change(key, totals[key]);
      });
    }, 50);
  }

  handleChangeManualInput() {
    if (!this.state.manualInput) {
      this.setState({
        manualInput: true
      });
    }
  }

  renderNormInfo() {
    const { onChangeTravelAllowance } = this.props;
    return (
      <Fragment>
        <Row form>
          <Col md={3}>
            <Label for="no">Thông tin tiền đường</Label>
          </Col>
        </Row>
        <div style={{ border: 'solid 1px #c8ced3', padding: '8px 12px', borderRadius: '8px', marginBottom: '8px' }}>
          <Row form>
            <Col>
              <FormGroup>
                <Label for="no">Lấy định mức</Label>
                <Button
                  onClick={() => {
                    this.calculateRoadMoney(this.props.formData);
                  }}
                  color="warning"
                  style={{ width: '100%', padding: '5px' }}
                >
                  <i className="fa fa-refresh" aria-hidden="true"></i>
                </Button>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label>Cước thuê ngoài</Label>
                <Field
                  type="text"
                  name="RentedBulkUnitPrice"
                  component={renderField}
                  normalize={normalizeInputToReadableString}
                  label="Nhập Cước thuê ngoài"
                  validate={[minValue0, maxLength11]}
                  onChange={() => this.handleChangeManualInput()}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label>Cước thực thu</Label>
                <Field
                  type="text"
                  name="RealTransportFeePrice"
                  component={renderField}
                  normalize={normalizeInputToReadableString}
                  label="Nhập Cước thực thu"
                  validate={[minValue0, maxLength11]}
                  onChange={() => this.handleChangeManualInput()}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="no">Cước hợp đồng</Label>
                <Field
                  type="text"
                  name="ContractTransportFeePrice"
                  component={renderField}
                  normalize={normalizeInputToReadableString}
                  label="Nhập Cước hợp đồng"
                  validate={[minValue0, maxLength11]}
                  onChange={() => this.handleChangeManualInput()}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="no">Khách tạm ứng</Label>
                <Field
                  type="text"
                  name="AdvancesPaidByCustomers"
                  component={renderField}
                  normalize={normalizeInputToReadableString}
                  label="Nhập Khách tạm ứng"
                  validate={[minValue0, maxLength11]}
                  onChange={() => this.handleChangeManualInput()}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row form>
            <Col>
              <FormGroup>
                <Label>Tiền ăn</Label>
                <Field
                  type="text"
                  name="MealAllowance"
                  component={renderField}
                  normalize={normalizeInputToReadableString}
                  label="Nhập tiền ăn"
                  validate={[minValue0, maxLength11]}
                  onChange={() => this.handleChangeManualInput()}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label>Tiền luật</Label>
                <Field
                  type="text"
                  name="LawFee"
                  component={renderField}
                  normalize={normalizeInputToReadableString}
                  label="Nhập tiền luật"
                  validate={[minValue0, maxLength11]}
                  onChange={() => this.handleChangeManualInput()}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="no">Tiền vé</Label>
                <Field
                  type="text"
                  name="TicketFee"
                  component={renderField}
                  normalize={normalizeInputToReadableString}
                  label="Nhập tiền vé"
                  validate={[minValue0, maxLength11]}
                  onChange={() => this.handleChangeManualInput()}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="no">Phát sinh</Label>
                <Field
                  type="text"
                  name="IncurredPayment"
                  component={renderField}
                  normalize={normalizeInputToReadableString}
                  label="Nhập Phát sinh"
                  validate={[minValue0, maxLength11]}
                  onChange={() => this.handleChangeManualInput()}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="no">Chi phí khác</Label>
                <Field
                  type="text"
                  name="OtherFee"
                  component={renderField}
                  normalize={normalizeInputToReadableString}
                  label="Nhập Chi phí khác"
                  validate={[minValue0, maxLength11]}
                  onChange={() => this.handleChangeManualInput()}
                />
              </FormGroup>
            </Col>
          </Row>
        </div>
      </Fragment>
    );
  }

  renderExtraPlanInfo() {
    const selectedConsignment = getObject(this.props.formData.ConsignmentId, this.state.conts);
    const consignmentIsPackageType = selectedConsignment && selectedConsignment.TruckingTypeId === TRUCKING_TYPE.RETAIL;
    const truckingTypeId = selectedConsignment?.TruckingTypeId ?? null;
    const drivelPlan = this?.props?.formData?.DriverPlanTypeId;
    const isDriverPlanSingle = drivelPlan !== DRIVER_PLAN_TYPE.INCLUDING_COST;
    const IsAdmin = this.props.IsAdmin == 'false' || this.props.IsAdmin == false ? false : true;
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="startDate">Lượng lái xe nhận (Tấn)</Label>
              <Field
                type="text"
                name="ReceiveWeight"
                component={renderField}
                label="Nhập lượng lái xe nhận"
                normalize={(value) => formatNumberToReadableString(value)}
                onChange={(e) => {
                  if (this.props.CalculateByWeight == 3 || this.props.CalculateByWeight?.value == 3) {
                    const ReceiveWeight = numberOf(e.target?.value);
                    const DeliveryWeight = Math.round(((ReceiveWeight * 97) / 100) * 100) / 100;
                    const stringDeliveryWeight = formatNumberToReadableString(DeliveryWeight);
                    this.props.change('DeliveryWeight', stringDeliveryWeight);
                  }
                }}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="startDate">Áp dụng cho chuyến ?</Label>
              <Field
                type="select"
                name="CalculatingCategoryId"
                options={this.props.calculatingCategories}
                component={SearchableSelectInput}
                placeholder="Chọn"
                isClearable={false}
              />
            </FormGroup>
          </Col>
          {consignmentIsPackageType && (
            <Col>
              <FormGroup>
                <Label for="no">
                  Số kiện <span className="text-danger">* </span>{' '}
                  {`(Tổng: ${this.props.formData.ConsignmentId.PackageQuantity})`}
                </Label>
                <Field
                  type="text"
                  name="PackageQuantity"
                  component={renderField}
                  validate={[required]}
                  label="Nhập số kiện"
                  normalize={(value) => formatNumberToReadableString(value)}
                />
              </FormGroup>
            </Col>
          )}
          <Col>
            <FormGroup>
              <Label for="startDate">Trạng thái</Label>
              <Field
                type="select"
                name="TrunckingStatusId"
                options={this.state.status}
                component={SelectInput}
                // placeholder="Chọn trạng thái"
              />
            </FormGroup>
          </Col>
        </Row>

        <Row form>
          <Col md={12}>
            <FormGroup>
              <Label for="customer">Ghi chú</Label>
              <Field type="textarea" name="TruckingNote" component={renderField} label="Nhập ghi chú" />
            </FormGroup>
          </Col>
        </Row>
      </Fragment>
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

  render() {
    const { handleSubmit } = this.props;
    return (
      <div>
        {this.renderAlert()}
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
          <Form onSubmit={handleSubmit((values) => this.handleSubmitEdit(values))}>
            {this.renderConsignmentInfo()}
            {this.renderDateTime()}
            {this.renderRoute()}
            {this.renderTruckInfo()}
            {this.renderDriverInfo()}
            {this.renderNormInfo()}
            {this.renderExtraPlanInfo()}

            {this.renderFooterButton()}
          </Form>
        </CardBody>
      </div>
    );
  }
}

const selector = formValueSelector('TransportPlanForTheTruck');

function getSelectedRoutes(Routes) {
  if (!Routes) return [];
  else return Routes;
}

function getContCategory(cont, containers) {
  const foundCont = getObject(cont, containers);
  if (!foundCont || !foundCont.ContCategory) return null;
  const result = foundCont.ContCategory.Abbr;
  return result;
}

function multiply(value1, value2) {
  if (isNullOrEmpty(value1) || isNullOrEmpty(value2)) return null;
  let realVal1 = parseInt(value1);
  let realVal2 = parseInt(value2);
  const result = realVal1 * realVal2;
  return result;
}

function getCustomerTxt(Consignment) {
  if (isNull(Consignment) || isNull(Consignment.Customer)) return null;
  const result = Consignment.Customer.CustomerName;
  return result;
}

function getInitialValues(state, props) {
  const initialValues = {
    TrunckingStatusId: 9,
    ...props.defaultValue,
    TransportCompanyId: props.defaultValue?.TransportCompanyId ?? 1,
    GoodsTakingDate: moment().format('YYYY-MM-DDTHH:mm:ss.SSS'),
    CalculatingCategoryId: props?.defaultValue?.CalculatingCategoryId ?? CALCULATING_CATEGORY_NORMAL_TYPE_ID,
    groupcarsID:
      props.defaultValue?.GroupCarsId !== null && props.defaultValue?.GroupCarsId !== undefined
        ? props.defaultValue?.GroupCarsId
        : props.defaultValue?.TractorTrailer === undefined || props.defaultValue?.TractorTrailer === null
        ? state.departmentStore?.departmentWithTractorTrailer[0]?.Id
        : props.defaultValue?.TractorTrailer.DepartmentId,
    TractorTrailerId:
      props.defaultValue?.TractorTrailerId !== null && props.defaultValue?.TractorTrailerId !== undefined
        ? props.defaultValue?.TractorTrailerId
        : props.defaultValue?.TractorTrailer === undefined || props.defaultValue?.TractorTrailer === null
        ? null
        : props.defaultValue?.TractorTrailer.Id,

    idOld:
      props.defaultValue?.idOld === null || props.defaultValue?.idOld === undefined
        ? props.defaultValue?.Id
        : props.defaultValue?.idOld,
    consignmentOld:
      props.defaultValue?.consignmentOld === null || props.defaultValue?.consignmentOld === undefined
        ? props.defaultValue?.Consignment
        : props.defaultValue?.consignmentOld,
    GoodTypeId: props.defaultValue?.Consignment ? props.defaultValue?.Consignment.GoodTypeId : null,
    TruckingNote:
      props.defaultValue?.TruckingNote !== null && props.defaultValue?.TruckingNote !== undefined
        ? props.defaultValue?.TruckingNote
        : props.defaultValue?.Note,
    Note:
      props.defaultValue?.Note !== null && props.defaultValue?.Note !== undefined
        ? props.defaultValue?.Note
        : props.defaultValue?.TravelFee === null ||
          props.defaultValue?.TravelFee === undefined ||
          props.defaultValue?.TravelFee.Note === undefined ||
          props.defaultValue?.TravelFee.Note === null
        ? ''
        : props.defaultValue?.TravelFee.Note,
    ...props.defaultValue?.TravelFee,
    DepartureDate: utils.valueOrDefault(props.defaultValue?.DepartureDate, moment().format('YYYY-MM-DDTHH:mm:ss.SSS')),
    DeliveryDate:
      props.defaultValue === undefined ||
      props.defaultValue?.DeliveryDate === undefined ||
      props.defaultValue?.DeliveryDate === null
        ? null
        : props.defaultValue?.DeliveryDate,

    TruckingDate: utils.valueOrDefault(props.defaultValue?.TruckingDate, moment().format('YYYY-MM-DDTHH:mm:ss.SSS')),
    ReturnDate: utils.valueOrDefault(props.defaultValue?.ReturnDate, moment().format('YYYY-MM-DDTHH:mm:ss.SSS')),

    IsContainerList: !!props.defaultValue?.IsContainerList,
    IsDeliveryWeightCalculating: utils.isTrue(props.defaultValue?.IsDeliveryWeightCalculating),
    PackageQuantity: isNullOrEmpty(props.defaultValue?.PackageQuantity) ? 0 : props.defaultValue?.PackageQuantity,
    TractorFilter: utils.valueOrDefault(props.defaultValue?.TractorFilter, false),
    OdometerIndex: formatNumberToReadableString(props?.defaultValue?.TractorTrailer?.OdometerIndex ?? null),
    DepartureDateJoiningTruckingPlan: null,
    Routes: props.defaultValue?.Id ? [...props.defaultValue?.Routes] : [{ IsLoad: true }, {}],
    VesselNo: props?.defaultValue?.Consignment?.VesselNo ?? null,
    EditableTruckingFee:
      props?.defaultValue?.EditableTruckingFee === null || props?.defaultValue?.EditableTruckingFee === undefined
        ? true
        : props?.defaultValue?.EditableTruckingFee,
    electronicTicket: props?.defaultValue?.ElectronicTicket,
    vehicleCategoryIdDefault: props?.defaultValue?.TractorTrailer?.VehicleCategory?.Id
  };
  const FORMAT_READABLE_FIELDS = [
    'TruckingFee',
    'RentedTruckingFee',
    'TravelAllowance',
    'StandardOil',
    'OverTime',
    'OverTimePrice',
    'OverTimeMoney',
    'TicketFee'
  ];
  FORMAT_READABLE_FIELDS.forEach((field) => {
    initialValues[field] = formatNumberToReadableString(props.defaultValue?.[field]);
  });
  const drivelPlan = props?.defaultValue?.DriverPlanTypeId;
  const isDriverPlanSingle = drivelPlan !== DRIVER_PLAN_TYPE.INCLUDING_COST;
  initialValues.TravelAllowance = !isDriverPlanSingle
    ? formatNumberToReadableString(
        convertToNumber(initialValues.TravelAllowance) - convertToNumber(initialValues.TicketFee)
      )
    : initialValues.TravelAllowance;
  return initialValues;
}

const getCalculatingCategories = (state) => state.commonStore?.calculatingCategories ?? [];
const getCustomer = (state) => normalizeToOptions(state.customerStore.allCustomers, utils.getCustomerOptionsLabel);

const getTypeMooc = (state) => state?.moocStore?.typeMooc?.data ?? [];
const getDepartments = (state) => state.departmentStore?.departmentWithTractorTrailer ?? [];
const getTransportCompany = (state) => state.transportCompanyStore?.transportCompany?.data ?? [];
const getDispatchDriverPlan = (state) => state.driverPlanCostStore?.dispatchedDriverPlans ?? [];
const getReceiveStatuses = (state) => state.statusInfoStore?.receiveStatuses ?? [];
const getMoocs = (state) => state.moocStore?.moocData?.data ?? [];
const getConsignment = (state) => state.orderManagementStore?.input?.data ?? [];
const getContainers = (state) => state.containerStore?.containersData?.data ?? [];
const getVehicles = (state) =>
  normalizeToOptions(state.vehicleInfoStore?.vehiclesByDepartment?.data ?? [], (item) => combinePlateNo(item));

const mapStateToProps = (state, props) => {
  const {
    TicketFee,
    MealAllowance,
    LawFee,
    TyreFee,
    OtherFee,
    LoadStandardOil,
    NonLoadStandardOil,
    StandardOil,
    OilPrice,
    IsTwoWayLoad,
    CalculateByWeight
  } = selector(
    state,
    'TicketFee',
    'MealAllowance',
    'LawFee',
    'TyreFee',
    'OtherFee',
    'LoadStandardOil',
    'NonLoadStandardOil',
    'StandardOil',
    'OilPrice',
    'IsTwoWayLoad',
    'CalculateByWeight'
  );

  let ticketFee = convertToNumber(TicketFee);
  let mealAllowance = convertToNumber(MealAllowance);
  let lawFee = convertToNumber(LawFee);
  let tyreFee = convertToNumber(TyreFee);
  let otherFee = convertToNumber(OtherFee);

  ticketFee = ticketFee === null ? 0 : parseInt(ticketFee);
  mealAllowance = mealAllowance === null ? 0 : parseInt(mealAllowance);
  lawFee = lawFee === null ? 0 : parseInt(lawFee);
  tyreFee = tyreFee === null ? 0 : parseInt(tyreFee);
  otherFee = otherFee === null ? 0 : parseInt(otherFee);

  let travelAllowance = ticketFee + mealAllowance + lawFee + tyreFee + otherFee;

  const Routes = selector(state, 'Routes');
  const selectedRouteValues = getSelectedRoutes(Routes);
  const consignmentId = selector(state, 'ConsignmentId');
  const ContSerialNoId1 = selector(state, 'ContSerialNoId1');
  const ContSerialNoId2 = selector(state, 'ContSerialNoId2');

  const standardOilSetting = state.fieldSettingStore.settings['StandardOil'];
  let calculatedOilMoney = selector(state, 'OilMoney');
  if (!!standardOilSetting) {
    calculatedOilMoney = multiply(StandardOil, OilPrice);
  }
  const CompanyId = selector(state, 'TransportCompanyId');
  const TractorFilter = selector(state, 'TractorFilter');
  const GoodTypeId = selector(state, 'GoodTypeId');
  const IsContainerList = selector(state, 'IsContainerList');

  return {
    initialValues: getInitialValues(state, props),
    allFormValues: getFormValues('TransportPlanForTheTruck')(state),
    form: undefined,
    isTwoWayLoad: IsTwoWayLoad,
    TravelAllowance: travelAllowance,
    statusInfoState: state.statusInfoStore,
    customerState: state.customerStore,
    orderManagementState: state.orderManagementStore,
    transportCompanyState: state.transportCompanyStore,
    departmentState: state.departmentStore,
    moocState: state.moocStore,
    unitTypeState: state.unitTypeStore,
    vehicleInfoState: state.vehicleInfoStore,
    employeesState: state.employeesReducer,
    addDriverPlanState: state.addDriverPlanStore,
    allAddresses: state.addressStore.allAddresses,
    allAddressesLoading: state.addressStore.loading,
    selectedRouteValues: selectedRouteValues,
    defaultRoutes: state.driverPlanStore.defaultRoutes,
    Routes: Routes,
    consignmentId: consignmentId,
    LoadStandardOil: LoadStandardOil,
    NonLoadStandardOil: NonLoadStandardOil,
    OilMoney: calculatedOilMoney,
    loading: !!state.driverPlanStore.isLoading || !!state.addDriverPlanStore.isLoading || state.moocStore.isLoading,
    ContSerialNoId1: ContSerialNoId1,
    ContSerialNoId2: ContSerialNoId2,
    settings: state.fieldSettingStore.settings,
    originalSettings: state.fieldSettingStore.originalSettings,
    CompanyId: CompanyId,
    TractorFilter: TractorFilter,
    GoodTypeId: GoodTypeId,
    containers: reselectGetOptions(getContainers)(state, 'Abbr'),
    FullContSerialNo1: selector(state, 'FullContSerialNo1'),
    FullContCategoryId1: selector(state, 'FullContCategoryId1'),
    FullContCategoryId2: selector(state, 'FullContCategoryId2'),
    FullContSerialNo2: selector(state, 'FullContSerialNo2'),
    IsContainerList,
    formData: retrieveFormValues(state, 'TransportPlanForTheTruck'),
    formulas: state.normSettingStore.formulas,
    functions: state.normSettingStore.functions,
    settingFields: state.setupDialogFormularStore.settingFields,
    templates: [{ value: 1, label: 'Mẫu 1: NVV - Hàng rời - Ninh Bình' }],
    vehicles: makeReselectState(getVehicles)(state),
    transportCompanies: reselectGetOptions(getTransportCompany)(state, 'CustomerName'),
    departments: reselectGetOptions(getDepartments)(state, 'DepartmentName'),
    consignments: reselectGetOptions(getConsignment)(state, 'ConsignmentCode'),
    receiveStatuses: reselectGetOptions(getReceiveStatuses)(state, 'StatusName'),
    dispatchedDriverPlans: reselectGetOptions(getDispatchDriverPlan)(state, 'DriverPlanCode'),
    typeMooc: reselectGetOptions(getTypeMooc)(state, 'SemiTrailerCategoryName'),
    moocs: reselectGetOptions(getMoocs)(state, 'SemiTrailerNo'),
    IsAdmin: state.authStore.IsAdmin,
    CalculateByWeight: CalculateByWeight ?? props.defaultValue.CalculateByWeight ?? null,
    calculatingCategories: reselectGetOptions(getCalculatingCategories)(state, 'Name'),
    allCustomers: makeReselectState(getCustomer)(state),
    allSettingInfos: state.settingInfoStore.dataSettings
  };
};

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    getStatusInfoOfDriverPlan: actionGetStatusInfoOfDriverPlan,
    getOrderManagementByCustomsClearanceCompleted: actionGetOrderManagementByCustomsClearanceCompletedNew,
    getAllTransportCompany: actionGetAllTransportCompany,
    actionGetDepartmentWithTractorTrailer: actionGetDepartmentWithTractorTrailer,
    getUnitTypeByCategory: actionGetUnitTypeByCategory,
    getCustomsClearanceCompletedByOrderManagementID: actionGetCustomsClearanceCompletedByOrderManagementID,
    getVehiclesByDepartment: actionFiltersCarByDepartment,
    getEmployeesByTransportCompanyID: actionGetEmployeesByTransportCompanyID,
    fetchAllRouteAddresses,
    setRoutes,
    getAllContainers: actionGetAllContainers,
    createRouteAddress,
    fetchSetting,
    getAllMoocs: actionGetAllMoocs,
    getDataNormSetting,
    fetchSetupDialogColumnsFormulas,
    fetchDispathedDriverPlans,
    createCustomer: createCustomer,
    getTypeRomooc: getTypeRomooc,
    actionGetCalculatingCategory: actionGetCalculatingCategory,
    getAllSettingInfo: getAllSettingInfo,
    fetchAllCustomers: fetchAllCustomers,
    getRouteAddessByPortCategory: getRouteAddessByPortCategory
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

function validate(values) {
  const errors = {};
  if (values.PackageQuantity < 1) {
    errors.PackageQuantity = 'Bạn phải nhập ít nhất 1 kiện';
  }
  return errors;
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'TransportPlanForTheTruck',
    validate
  })(TransportPlanForTheTruck)
);
