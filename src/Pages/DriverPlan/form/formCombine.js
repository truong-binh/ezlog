import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import { Button, Card, CardBody, Col, Form, FormGroup, Input, Label, Row } from 'reactstrap';
import {
  actionGetAllCustomersByType,
  actionGetCalculatingCategory,
  actionGetConsignmentGoodsTypeById,
  actionGetGoodCategory,
  createCustomer,
  fetchDispathedDriverPlans,
  getAllSettingInfo,
  getSettingInfoByGroupId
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
  actionGetOrderManagementByCustomsClearanceCompleted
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
import { getLabel, getObject, getValue, normalizeToOption, normalizeToOptions } from 'commons/SelectUtils';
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
import { checkContNo, checkValueSelect, required } from 'commons/ValidateType';
import {
  BTN_SAVE_AND_CONTINUE,
  BTN_SAVE_AND_NO_NOTIFICATION,
  CALCULATE_BY_EXTENDS_ADDRESS,
  CALCULATE_BY_ROOT_ADDRESS,
  CALCULATE_BY_TRANSPORT_COST,
  CALCULATE_FROM_DETAIL_TO_EXTEND_ADDRESS,
  CALCULATE_OIL_NORM_MODE,
  CALCULATING_CATEGORY_NORMAL_TYPE_ID,
  CUSTOMER_TYPE,
  DEFAULT_VEHICLE_WEIGHT,
  distanceUrl,
  DRIVER_PLAN_TYPE,
  DRIVER_SCREEN_INDEX,
  GOOD_TYPE,
  GROUP_SETTING_INFOS,
  ODR_MNG_INPUT_TRUCKING_TYPE_OPTIONS,
  OIL_NORM_KEY,
  OIL_NORM_SCREEN,
  OUT_SOURCE_TRANSPORT_FEE_KEY,
  OUT_SOURCE_TRANSPORT_FEE_SCREEN,
  TRANSPORT_FEE_KEY,
  TRANSPORT_FEE_SCREEN,
  TRAVEL_FEE_KEY,
  TRAVEL_FEE_SCREEN,
  TRUCKING_FEE_BY_WEIGHT,
  TRUCKING_FEE_BY_WEIGHT_OPTIONS,
  TRUCKING_TYPE
} from 'const/common';
import httpClient from 'HttpClient';
import moment from 'moment';
import { MAPPING_FIELD_VALUES } from 'Pages/DriverPlanCost/components/TemplateForm';
import { change, Field, FieldArray, formValueSelector, getFormValues, reduxForm } from 'redux-form';
import Emitter from 'services/emitter';
import CreateInfosModal from 'views/CreateInfosModal/CreateInfosModal';
import CustomAlert from 'views/CustomAlert';
import DateTimeField from 'views/CustomInput/DateTimeField';
import renderField from 'views/CustomInput/ValidateField';
import CreatableSelectInput from 'views/FormComponent/CreatableSelectInput';
import renderCheckboxField from 'views/FormComponent/renderCheckboxField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import RouteGroups from './RouteGroups';

// const importConsignment = ['KCNN', 'CBU', 'KDN'];
const NHAP_KD = 1;
const NHAP_KCN = 4;
const CBU = 7;

export const importConsignmentTypeId = [NHAP_KD, NHAP_KCN, CBU];
class FormCombine extends React.PureComponent {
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

      isShowFieldByCars: false,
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
      IsContainerCombineList: false,
      IsEmptyContainer: false,
      JoiningTruckingPlanId: props?.defaultValue?.JoiningTruckingPlanId ? true : false,
      modalAddressVisible: false,
      fieldNameCreate: {},
      defaultValue: ''
    };
    this.timeout = null;
  }

  isObject(val) {
    if (val === null || val === undefined) {
      return false;
    }
    return typeof val === 'object';
  }

  updateFieldValue(fieldName, value) {
    this.props.dispatch(change('FormCombine', fieldName, value));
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

  componentDidMount = () => {
    // console.log('componentDidMount START');
    this.props.getOrderManagementByCustomsClearanceCompleted().then((res) => {
      this.setState({ loading: false });
    });
    // this.props.getAllContainers();

    this.props.fetchSetupDialogColumnsFormulas(OIL_NORM_SCREEN);
    this.props.fetchSetupDialogColumnsFormulas(TRAVEL_FEE_SCREEN);
    this.props.fetchSetupDialogColumnsFormulas(TRANSPORT_FEE_SCREEN);
    this.props.fetchSetupDialogColumnsFormulas(OUT_SOURCE_TRANSPORT_FEE_SCREEN);
    this.props.getSettingInfoByGroupId(1);
    //tuân chuyển sang index
    // this.props.fetchAllRouteAddresses();
    // this.props.getAllTransportCompany();
    // this.props.actionGetDepartmentWithTractorTrailer();
    // this.props.getUnitTypeByCategory(UNIT_TYPE_CATEGORY.WEIGHT_UNIT);
    // this.props.getAllMoocs();
    // this.props.getStatusInfoOfDriverPlan();
    // this.props.getAllCustomers(CUSTOMER_TYPE.CUSTOMER);
    // this.props.getConsignmentGoodsTypeById(GOOD_TYPE.RETAIL_ODR_MNG);
    // this.props.getAllGoodCategories(GOOD_TYPE.RETAIL_ODR_MNG);

    // this.props.actionGetCalculatingCategory();
    //TODO: 2021/06/02 Chinhnv add props get mooc types
    // this.props.fetchSetting(DRIVER_PLAN_SCREEN_NAME);
    // this.props.getDataNormSetting();
    // this.props.getAllSettingInfo();
    // this.props.getTypeRomooc();
    //đóng

    const DepartureDate = this.props.defaultValue?.DepartureDate?.slice(0, 10) ?? null;
    const truckingDate = DepartureDate ? DepartureDate : moment().format('YYYY-MM-DD');
    this.fetchDispathedDriverPlans(truckingDate);

    // update state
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
      // this.props.getCustomsClearanceCompletedByOrderManagementID(this.props.initialValues.consignmentOld.Id);
    }

    if (carFilters.transportCompanyID) {
      const fetchParams = {
        transportCompanyID: carFilters.transportCompanyID,
        departmentsID: carFilters.departmentsID
      };
      this.props.getVehiclesByDepartment(fetchParams);
    }
    // this.props.getEmployeesByTransportCompanyID(
    //   carFilters.transportCompanyID
    // );
    if (!this.isNull(this.props.initialValues.TractorTrailer)) {
      this.props.getEmployeesByTransportCompanyID(this.props.initialValues.TractorTrailer.TransportCompanyId);
    }
    let driver = this.isNull(this.props.initialValues.TractorTrailer)
      ? null
      : this.props.initialValues.TractorTrailer.Driver;
    let assistantDriver = this.isNull(this.props.initialValues.TractorTrailer)
      ? null
      : this.props.initialValues.TractorTrailer.AssistantDriver;

    // update data field
    this.updateFieldValue('EmployeeId', this.isNull(driver) ? null : driver.Id);
    this.updateFieldValue('driverPhone', this.isNull(driver) ? null : driver.PhoneNumber);
    this.updateFieldValue('AssistantDriverId', this.isNull(assistantDriver) ? null : assistantDriver.Id);
    this.updateFieldValue(
      'assistantDriverPhone',
      this.isNull(assistantDriver) || this.isNull(assistantDriver.PhoneNumber) ? null : assistantDriver.PhoneNumber
    );

    // this.updateFieldValue(
    //   "carsID",
    //   this.isNull(this.props.initialValues.TractorTrailer) ||
    //     this.isNull(this.props.initialValues.TractorTrailer.DepartmentId)
    //     ? ""
    //     : this.props.initialValues.TractorTrailer.DepartmentId
    // );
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
    // end update field

    // update state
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
      // isShowCars: this.isNull(this.props.initialValues.DepartureDate)
      //   ? false
      //   : true,
      isShowDriverOwner:
        !this.isNull(this.props.initialValues.TractorTrailer) &&
        !this.isNull(this.props.initialValues.TractorTrailer.EmployeeId),
      isShowDriverSub:
        !this.isNull(this.props.initialValues.TractorTrailer) &&
        !this.isNull(this.props.initialValues.TractorTrailer.AssistantDriverId),
      // cont1: this.props.initialValues.ContSerialNo1,
      // cont2: this.props.initialValues.ContSerialNo2,
      customerTxt: getCustomerTxt(this.props.initialValues.Consignment),
      billBookingNo: this.props.initialValues?.Consignment?.BillBookingNo
        ? this.props.initialValues.Consignment.BillBookingNo
        : null
    });
    // console.log('componentDidMount END');
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    // employees
    // console.log('UNSAFE_componentWillReceiveProps START');
    // console.log(this.props);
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
    let customsCleanrances = [];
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
    // let isMoocsEmpty =
    //   nextProps.moocState.moocData !== undefined && nextProps.moocState.moocData.data !== undefined ? false : true;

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
    /* 2020/07/15 LyLV Add Route START */
    if (this.props.defaultRoutes !== nextProps.defaultRoutes) {
      this.props.change('Routes', nextProps.defaultRoutes);
    }
    if (this.props.OilMoney !== nextProps.OilMoney) {
      this.props.change('OilMoney', nextProps.OilMoney);
    }
    /* 2020/07/15 LyLV Add Route END */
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
      // customsCleanrances: customsCleanrances,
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

  //  remove cause performance
  // componentDidUpdate(prevProps, prevState, snapShot) {
  //   /* 2020/10/05 LyLV calculating norm START */
  //   const hasUserInputTransportCost = this.props.defaultValue.HasInputedOnTransportCostScreen;
  //   const screenTypeIsDriverPlanNormal = this.props.formData.DriverPlanTypeId !== DRIVER_PLAN_TYPE.INCLUDING_COST;
  //   // If user has manually inputed transport cost, disable auto-calculating transportcost
  //   if (!hasUserInputTransportCost && screenTypeIsDriverPlanNormal) {
  //     this.calculateNorm(prevProps);
  //   }
  //   /* 2020/10/05 LyLV calculating norm END */
  //   // Reset Consignment if it is not exist on consignments
  //   const {
  //     formData: { ConsignmentId }
  //   } = this.props;
  //   const selectedConsignment = getObject(ConsignmentId, this.state.conts);
  //   if (!isNull(ConsignmentId) && isNull(selectedConsignment)) {
  //     this.props.change('ConsignmentId', null);
  //     this.setState({ customerTxt: null });
  //   }
  // }

  fetchDispathedDriverPlans(truckingDate) {
    this.props.fetchDispathedDriverPlans({ truckingDate: truckingDate });
  }

  calculateNormOnSubmit(values) {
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
    const truckingTypeId = selectedConsignment ? selectedConsignment.TruckingTypeId : null;
    const customerId =
      selectedConsignment && selectedConsignment.Customer && selectedConsignment.Customer.Id
        ? selectedConsignment.Customer.Id
        : null;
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
    const consignmentGoodsTypeId = selectedConsignment?.ConsignmentGoodsTypeId ?? null;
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
      vehicleCategoryId: this.props?.formData?.TractorTrailerId?.VehicleCategory?.Id ?? vehicleCategoryDefault,
      consignmentGoodsTypeId,
      DepartureDate
    };

    return this.trackingNorm(params, values);
  }

  calculateNormOnSubmitCombine(values) {
    const nextRoutes = this.props.formData.RoutesCombine;
    const nextTractorTrailer = this.props.formData?.TractorTrailerId;
    const transportCompanyId =
      (nextTractorTrailer?.TransportCompanyId ?? null) || (this?.props?.formData?.TransportCompanyId ?? null);
    const nextTractorTrailerId = getValue(nextTractorTrailer);
    const nextContCategory1Obj = this.getContCategoryCombine1Obj(this.props);
    const nextContCategory2Obj = this.getContCategoryCombine2Obj(this.props);
    const fullContCategoryId1 = this?.props?.formData?.FullContCategoryCombineId1 ?? null;
    const fullContCategoryId2 = this?.props?.formData?.FullContCategoryCombineId2 ?? null;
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
    const GoodsCategoryId = getValue(this.props?.formData?.GoodsCategoryCombineId);
    const truckingTypeId = getValue(this.props?.formData?.TruckingTypeCombineId);
    const customerId = getValue(this.props?.formData?.CustomerCombineId);
    const length = getValue(this.props?.formData?.LengthCombine);
    const width = getValue(this.props?.formData?.widthCombine);
    const height = getValue(this.props?.formData?.heightCombine);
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
    const consignmentGoodsTypeId = this.props?.formData?.ConsignmentGoodsTypeCombine;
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
      calculatingCategoryId: getValue(this.props?.formData?.CalculatingCategoryCombineId),
      vehicleCategoryId: this.props?.formData?.TractorTrailerId?.VehicleCategory?.Id ?? vehicleCategoryDefault,
      consignmentGoodsTypeId,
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

  isRouteChange(nextRoutes, currentRoutes) {
    let result = false;
    const nextRoutesIsNull = isNull(nextRoutes);
    const currentRoutesIsNull = isNull(currentRoutes);

    if (nextRoutesIsNull || currentRoutesIsNull) {
      result = nextRoutesIsNull !== currentRoutesIsNull;
    } else if (nextRoutes.length !== currentRoutes.length) {
      result = true;
    } else {
      const fields = ['StartingPointId', 'DestinationId', 'Distance', 'IsLoad'];

      nextRoutes.every((nextRoute, index) => {
        if (result) return false;
        const currentRoute = currentRoutes[index];
        fields.every((field) => {
          const nextFieldVal = getValue(nextRoute[field]);
          const currentFieldVal = getValue(currentRoute[field]);
          result = nextFieldVal !== currentFieldVal;
          return !result;
        });
        return true;
      });
    }
    return result;
  }

  getContCategory2Obj(props) {
    const contCategory = this.getContCategoryObj(props, 'ContSerialNoId2', 'FullContCategoryId2');
    return contCategory;
  }

  getContCategory1Obj(props) {
    const contCategory = this.getContCategoryObj(props, 'ContSerialNoId1', 'FullContCategoryId1');
    return contCategory;
  }

  getContCategoryCombine2Obj(props) {
    const contCategory = this.getContCategoryObj(props, 'ContSerialCombineNoId2', 'FullContCategoryCombineId2');
    return contCategory;
  }

  getContCategoryCombine1Obj(props) {
    const contCategory = this.getContCategoryObj(props, 'ContSerialCombineNoId1', 'FullContCategoryCombineId1');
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
      const inputParams = this.createInputParams(route, params, CALCULATE_BY_TRANSPORT_COST, !index, true);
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
    // const {
    //   routes
    //   // truckingTypeId,
    //   // cont1CategoryId,
    //   // cont2CategoryId,
    //   // goodsCategoryId,
    //   // tractorTrailerId
    // } = params;
    const calFunction = this.props.functions[TRAVEL_FEE_KEY];
    const settingField = this.props.settingFields[TRAVEL_FEE_SCREEN].flattedColumns;
    return values.Routes.map((route, routeIndex) => {
      const inputParams = this.createInputParams(route, params, CALCULATE_BY_EXTENDS_ADDRESS, !routeIndex);
      // const convertedInputParams = convertMapToList(inputParams);
      return calFunction
        ? calFunction(inputParams)(httpClient, { convertMapToList, settingField }).then((res) => {
            // console.log('calculatingTravelFee result', res, { ...route });
            // const FIELDS = ['TicketFee', 'MealAllowance', 'LawFee', 'TyreFee', 'OtherFee', 'TravelAllowance'];
            // const currentRoute = this.props.formData.Routes[routeIndex];
            Object.keys(res).forEach((field) => {
              route[field] = res[field];
            });
            // console.log('calculatingTravelFee result END', currentRoute);
            return route;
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
            // console.log('calculatingOilNorm result', res, { ...route });
            Object.keys(res).forEach((field) => {
              route[field] = res[field];
            });
            // console.log('calculatingOilNorm result END', route);
            return route;
          })
        : Promise.resolve(route);
    });
  }

  toggle = (tab) => {
    if (this.state.activeTab !== tab) {
      this.setState({ activeTab: tab });
    }
  };

  isNull(val) {
    if (val === undefined || val === null || val === '') {
      return true;
    }
    return false;
  }

  onChangeTransportCompany = (e) => {
    //console.log('onChangeTransportCompany START');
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

  onChangeDepartureDate(e) {
    this.updateFieldValue('JoiningTruckingPlanId', null);
    if (this.isNull(e)) {
      return;
    }
    let value = e.target.value;
    // TODO: 2021/06/10 Chinhnv add function fetchDispathedDriverPlans
    const splitDate = value.split('T');
    const dateValueForDispathedDriverPlans = splitDate[0];
    this.fetchDispathedDriverPlans(dateValueForDispathedDriverPlans);
    this.updateFieldValue('ReturnDate', value);
    this.updateFieldValue('DeliveryDate', value);
  }

  onChangeTruckingDate(e) {
    let carFilters = { ...this.state.carFilters };
    carFilters.truckingDate = this.isNull(e) ? null : e.target.value;
    this.setState({
      carFilters: carFilters
    });
  }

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
      // truckingDate: DepartureDate?.slice(0, 10) ?? null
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

  onChangeContShellCategory = (e) => {
    const id = e?.Id ? e.Id : '';
    if (this.props.FullContCategoryId1) {
      return;
    } else {
      this.props.change('FullContCategoryId1', id);
    }
  };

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
    this.props.getOrderManagementByCustomsClearanceCompleted(e, 100);
  }, 500);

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
    // const GoodTypeId = e ? e.GoodTypeId : null;
    // this.props.change('GoodTypeId', GoodTypeId);

    this.setState({
      cont1: null,
      cont2: null,
      placeholder: 'Chọn số cont'
    });
    if (this.isNull(e)) {
      return;
    }
    let goodsType = e?.TruckingTypeId === undefined || e?.TruckingTypeId === null ? -1 : e?.TruckingTypeId;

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
    // if (goodsType === 2) {
    //   this.props.getCustomsClearanceCompletedByOrderManagementID(e.Id);
    // }

    this.findRoutesBasedOnConsignmentId(e);

    const truckingTypeId = e.TruckingTypeId;
    if (truckingTypeId === TRUCKING_TYPE.RETAIL) {
      this.updatePackageWeightField(e);
    }

    //TODO: init value select CalculateByWeight
    const drivelPlan = this?.props?.formData?.DriverPlanTypeId;
    const isDriverPlanSingle = drivelPlan !== DRIVER_PLAN_TYPE.INCLUDING_COST;
    if (truckingTypeId === TRUCKING_TYPE.BULK && isDriverPlanSingle) {
      const calculateByWeightValue = getDefaultValueCaculateByWeightSetting(this.props.dataItems);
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

  // handleCont40Input(type, e) {
  //   // console.log('handleCont40Input', type, e);

  // }

  onChangeContsType = (type, e) => {
    this.handleNullInput(type, e);
    // this.handleDupplicateInput(type, e);
    // this.handleCont40Input(type, e);
  };

  isShowAlert(msg) {
    this.setState({
      isAlert: true,
      message: msg,
      typeMessage: 'error'
    });
    // refresh state to default after show alert:)
    setTimeout(() => {
      this.setState({
        isAlert: false
      });
    }, 3000);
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

  onChangeAssistantDriver(e) {
    this.updateFieldValue('assistantDriverPhone', e === null || e === undefined ? '' : e.PhoneNumber);
  }

  renderAlert() {
    return (
      <React.Fragment>
        {this.state.isAlert ? <CustomAlert type={this.state.typeMessage} message={this.state.message} /> : null}
      </React.Fragment>
    );
  }

  onAddNewRouteGroup = (RoutesName) => {
    const currentRoutes =
      RoutesName === 'RoutesCombine' ? this.props.selectedRouteCombineValues : this.props.selectedRouteValues;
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
      this.props.change(RoutesName, currentRoutes);
    });
  };

  onRemoveRouteGroup = (RoutesName) => {
    const currentRoutes =
      RoutesName === 'RoutesCombine' ? this.props.selectedRouteCombineValues : this.props.selectedRouteValues;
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
      this.props.change(RoutesName, Routes);
    });
  };

  onChangeDestination = (value, index, routeGroup) => {
    const currentRoutes =
      routeGroup === 'RoutesCombine' ? this.props.selectedRouteCombineValues : this.props.selectedRouteValues;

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
      this.props.change(routeGroup, [...currentRoutes]);
    });
  };

  onChangeStartingPoint = (value, index, routeGroup) => {
    const currentRoutes =
      routeGroup === 'RoutesCombine' ? this.props.selectedRouteCombineValues : this.props.selectedRouteValues;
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

    if (!Routes[currentRoutes.length - 1].DestinationId) {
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
      this.props.change(routeGroup, updateRoutes);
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

  onChangeIsLoad = (event, index, RoutesName) => {
    const value = event.target.checked;
    const currentRoutes =
      RoutesName === 'RoutesCombine' ? this.props.selectedRouteCombineValues : this.props.selectedRouteValues;
    let indexRoute = currentRoutes[index];
    indexRoute = {
      ...indexRoute,
      IsLoad: value
    };
    const newRoutes = [...currentRoutes];
    newRoutes.splice(index, 1, indexRoute);
    this.props.change(RoutesName, newRoutes);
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

  getAddress(item, field) {
    if (!item) return {};
    const routes = item.Routes;
    if (!routes || routes.length === 0) return {};
    const firstRoute = routes[0];
    const firstRouteAddress = firstRoute[field];
    if (!firstRouteAddress) return {};
    return firstRouteAddress;
  }

  onChangeDrivingStatusFilterOfCar = (event) => {
    // console.log('onChangeDrivingStatusFilterOfCar', event);
    const carFilters = this.state.carFilters;
    const checked = event.target.checked;
    this.props.change('TractorTrailerId', null);

    if (carFilters.transportCompanyID) {
      if ((carFilters.truckingDate === null || carFilters.truckingDate === '') && checked) {
        const truckingDate = moment().format('YYYY-MM-DDTHH:mm:ss.SSS');
        carFilters.truckingDate = truckingDate;
        this.props.change('TruckingDate', truckingDate);
      }
      this.setState({ carFilters: carFilters });
      const fetchParams = {
        transportCompanyID: carFilters.transportCompanyID,
        departmentsID: carFilters.departmentsID
      };
      this.props.getVehiclesByDepartment(fetchParams);
    }
  };

  onChangeTractorTrailer = (tractorTrailer) => {
    this.updateFieldValue('EmployeeId', this.isNull(tractorTrailer) ? null : tractorTrailer.EmployeeId);
    this.updateFieldValue('JoiningTruckingPlanId', null);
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
      // const changedValue = {value: value.Id};
      this.props.fetchAllRouteAddresses().then((res1) => {
        setTimeout(() => {
          this.props.change(`Routes[${index}].${field}`, changedValue);
          this.onChangeDestination(changedValue, index);
        }, 1000);
      });
    });
  };

  onChangeIsContainerList = (event) => {
    const checked = event.target.checked;
    if (checked) {
      this.props.change('FullContSerialCombineNo1', null);
      this.props.change('FullContSerialCombineNo2', null);
      this.props.change('FullContCategoryCombineId1', null);
      this.props.change('FullContCategoryCombineId2', null);
    } else {
      this.props.change('ContSerialCombineNoId1', null);
      this.props.change('ContSerialCombineNoId2', null);
    }
    this.setState({
      IsContainerCombineList: checked
    });
  };

  onChangeIsEmptyContainer = (event) => {
    const checked = event.target.checked;
    this.setState({ IsEmptyContainer: checked });
  };

  getMaxDispatchedContCount() {
    const consignmentId = this.props.consignmentId;
    const consignment = getObject(consignmentId, this.state.conts);
    if (isNullOrEmpty(consignment)) return 0;
    const truckingType = consignment.TruckingTypeId;
    let contCount = 0;
    if (truckingType === TRUCKING_TYPE.BULK) {
      contCount = consignment.VehicleQuantity;
    } else {
      contCount = consignment.ContQuantity;
    }
    return contCount;
  }

  getTruckingCount() {
    const consignmentId = this.props.consignmentId;
    const consignment = getObject(consignmentId, this.state.conts);
    if (isNull(consignment)) return 0;
    let contCount = consignment.TruckingCount;
    return contCount;
  }

  isSelectOriginalConsignment() {
    const consignment = this.props.consignmentId;
    const isSelectedTheOrigin = getValue(consignment) === this.props.defaultValue.ConsignmentId;
    return isSelectedTheOrigin;
  }

  /**
   * In the edit screen, the server returned trucking count already added current selected cont.
   *
   * @param {*} truckingCount
   * @param {*} fields
   */
  adjustTruckingCount(truckingCount, ...fields) {
    let result = truckingCount;
    const isEditForm = !isNull(this.props.formData.Id);
    const userHasSelectedOriginalConsignment = this.isSelectOriginalConsignment();
    if (isEditForm && userHasSelectedOriginalConsignment) {
      fields.forEach((field) => {
        const hasInputCont1 = !isNull(this.props[field]);
        if (hasInputCont1) result--;
      });
    }
    return result;
  }

  renderSelectableCont() {
    // const maxDispatchedContCount = this.getMaxDispatchedContCount();
    // const currentTruckingCount = this.getTruckingCount();
    // const truckingCount = this.adjustTruckingCount(
    //   currentTruckingCount,
    //   'ContSerialCombineNoId1',
    //   'ContSerialCombineNoId2'
    // );
    // console.log('maxDispatchedCount, currentTruckingCount, currentTruckingCount',
    //    maxDispatchedContCount, currentTruckingCount, truckingCount);
    return (
      <Fragment>
        <Row form>
          <Col md={this.isNull(this.state.cont1) ? 12 : 4}>
            <FormGroup>
              <Label for="startDate">
                Số CONT 1 <span className="text-danger">* </span>{' '}
              </Label>
              <Field
                type="select"
                name="ContSerialCombineNoId1"
                options={this.state.customsCleanrances.filter((cont) => {
                  const contValue = getValue(cont);
                  const ContSerialNoId2 = this.props.ContSerialNoId2;
                  const cont2Value = getValue(ContSerialNoId2);
                  return contValue !== cont2Value;
                })}
                component={SearchableSelectInput}
                placeholder={this.state.contPlaceholder}
                onChange={(e) => {
                  this.onChangeContsType(1, e);
                  if (!e || e.ContCategory?.Abbr?.startsWith('40')) {
                    this.props.change('ContSerialCombineNoId2', null);
                    this.props.change('ContSerialCombineNo2', null);
                    this.setState({
                      cont2: null
                    });
                  }
                }}
                validate={this.state.goodsType === 2 ? [checkValueSelect] : []}
              />
            </FormGroup>
          </Col>

          {this.isNull(this.state.cont1) ? null : (
            <Col md={4}>
              <FormGroup>
                <Label for="endDate">Loại CONT 1</Label>
                <Input
                  type="text"
                  readOnly
                  value={this.isNull(this.state.cont1.ContCategory) ? '' : this.state.cont1.ContCategory.Abbr}
                />
              </FormGroup>
            </Col>
          )}

          {this.isNull(this.state.cont1) ? null : (
            <Col md={4}>
              <FormGroup>
                <Label for="startDate">Số seal1</Label>
                <Input
                  type="text"
                  readOnly
                  value={this.isNull(this.state.cont1.SealNo) ? '' : this.state.cont1.SealNo}
                />
              </FormGroup>
            </Col>
          )}
        </Row>

        <Row form>
          <Col md={this.isNull(this.state.cont2) ? 12 : 4}>
            <FormGroup>
              <Label for="startDate">Số CONT 2</Label>
              <Field
                type="select"
                name="ContSerialCombineNoId2"
                options={this.state.customsCleanrances.filter((cont) => {
                  const contValue = getValue(cont);
                  const contLabel = cont.ContCategory && cont.ContCategory.Abbr ? cont.ContCategory.Abbr : '';
                  const ContSerialNoId1 = this.props.ContSerialNoId1;
                  const cont1Value = getValue(ContSerialNoId1);
                  return contLabel.startsWith('20') && contValue !== cont1Value;
                })}
                component={SearchableSelectInput}
                placeholder={this.state.contPlaceholder}
                onChange={(e) => {
                  this.onChangeContsType(2, e);
                  if (!e) {
                    this.props.change('ContSerialCombineNoId2', null);
                    this.props.change('ContSerialCombineNo2', null);
                    this.setState({
                      cont2: null
                    });
                  }
                }}
              />
            </FormGroup>
          </Col>

          {this.isNull(this.state.cont2) ? null : (
            <Col md={4}>
              <FormGroup>
                <Label for="endDate">Loại CONT 2</Label>
                <Input
                  type="text"
                  readOnly
                  value={this.isNull(this.state.cont2.ContCategory) ? '' : this.state.cont2.ContCategory.Abbr}
                />
              </FormGroup>
            </Col>
          )}

          {this.isNull(this.state.cont2) ? null : (
            <Col md={4}>
              <FormGroup>
                <Label for="startDate">Số seal2</Label>
                <Input
                  type="text"
                  readOnly
                  value={this.isNull(this.state.cont2.SealNo) ? '' : this.state.cont2.SealNo}
                />
              </FormGroup>
            </Col>
          )}
        </Row>
      </Fragment>
    );
  }

  onChangeFullContCategoryId1(e) {
    if (!e || e?.label?.startsWith('40')) {
      this.props.change('FullContCategoryCombineId2', null);
      this.props.change('FullContSerialCombineNo2', '');
    }
  }

  renderTypingInputableCont() {
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="startDate">Số cont1 </Label>
              <Field
                type="text"
                name="FullContSerialCombineNo1"
                component={renderField}
                label="Nhập số cont 1"
                validate={[checkContNo]}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="startDate">
                Loại cont1 <span className="text-danger">* </span>{' '}
              </Label>
              <Field
                type="select"
                name="FullContCategoryCombineId1"
                options={this.props.containers}
                component={SearchableSelectInput}
                placeholder="Nhập loại cont 1"
                validate={[required]}
                onChange={(e) => this.onChangeFullContCategoryId1(e)}
              />
            </FormGroup>
          </Col>
        </Row>

        <Row form>
          <Col>
            <FormGroup>
              <Label for="startDate">Số cont2</Label>
              <Field
                type="text"
                name="FullContSerialCombineNo2"
                component={renderField}
                label="Nhập số cont 2"
                validate={[checkContNo]}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="startDate">
                Loại cont2
                {!isNullOrEmpty(this.props.FullContSerialNo2) && <span className="text-danger"> * </span>}
              </Label>
              <Field
                type="select"
                name="FullContCategoryCombineId2"
                options={this.props.containers.filter((container) => {
                  const containerLabel = getLabel(container, this.props.containers);
                  return !containerLabel || containerLabel.startsWith('20');
                })}
                component={SearchableSelectInput}
                placeholder="Nhập loại cont 2"
                validate={!isNullOrEmpty(this.props.FullContSerialNo2) ? [required] : []}
              />
            </FormGroup>
          </Col>
        </Row>
      </Fragment>
    );
  }

  isRenderSelectableCont(props) {
    const isInputGood = props.GoodTypeId === GOOD_TYPE.INPUT_ODR_MNG;
    const isRetailGood = props.GoodTypeId === GOOD_TYPE.RETAIL_ODR_MNG;
    const isContainerCombineList = props.IsContainerCombineList;
    const result = isInputGood || (isRetailGood && isContainerCombineList);
    return result;
  }

  setAddressModalVisible = (value, fieldName, defaultValue) => {
    this.setState({
      modalAddressVisible: value,
      fieldNameCreate: fieldName,
      defaultValue
    });
  };

  renderRoute(RoutesName) {
    // console.log(this.props.selectedRouteValues);
    return (
      <Fragment>
        {this.props.consignmentId && (
          <Fragment>
            <Row form>
              <Col md={3}>
                <Label for="no">Tuyến đường</Label>
              </Col>
            </Row>
            <CardBody style={{ border: 'solid 1px #c8ced3' }}>
              <FieldArray
                name={RoutesName}
                component={RouteGroups}
                onCreateOption={this.onCreateOption}
                allAddresses={this.props.allAddresses}
                selectedRouteValues={
                  RoutesName === 'RoutesCombine'
                    ? this.props.selectedRouteCombineValues
                    : this.props.selectedRouteValues
                }
                onAddNewField={() => this.onAddNewRouteGroup(RoutesName)}
                onRemoveField={() => this.onRemoveRouteGroup(RoutesName)}
                onChangeDestination={(value, index) => this.onChangeDestination(value, index, RoutesName)}
                onChangeStartingPoint={(value, index) => this.onChangeStartingPoint(value, index, RoutesName)}
                onChangeDistance={this.onChangeDistance}
                onChangeIsLoad={(value, index) => this.onChangeIsLoad(value, index, RoutesName)}
                isEditForm={!isNull(this.props.formData.Id)}
                initialDestination={this.getAddress(this.props.defaultValue, 'Destination')}
                loading={this.props.allAddressesLoading}
                setAddressModalVisible={this.setAddressModalVisible}
              />
            </CardBody>
          </Fragment>
        )}
      </Fragment>
    );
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
      PreConsignmentCode: this.createPreConsignmentCode(transportCompanyName.trim())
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
    // console.log(driverPlan);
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

  onChangeOverTimePrice = (event) => {
    const OverTimePrice = event.target.value;
    const { OverTime } = this.props.formData;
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
      </Fragment>
    );
  }

  onChangeTrungkingFee = (e) => {
    const value = convertToNumber(e.target.value);
    const formField = MAPPING_FIELD_VALUES.RealPrice.name;
    formField.forEach((itemField) => {
      this.props.change('FormCombine', itemField, formatNumberToReadableString(value));
    });
  };
  onChangeRentedTruckingFee = (e) => {
    const value = convertToNumber(e.target.value);
    const formField = MAPPING_FIELD_VALUES.RealPrice.name;
    formField.forEach((itemField) => {
      this.props.change('FormCombine', itemField, formatNumberToReadableString(value));
    });
  };

  returnDeliveryWeight(isSpecialCase, weight) {
    if (isSpecialCase) {
      return Math.round(((weight * 97) / 100) * 100) / 100;
    } else {
      return weight;
    }
  }

  handleSubmitEdit = async (values, type) => {
    //TODO: 2021/06/02 Chinhnv check not calculate norm when has JoiningTruckingPlanId
    // const { JoiningTruckingPlanId } = this.props.formData;
    /* 2020/10/05 LyLV calculating norm START */
    // const hasUserInputTransportCost = this.props.defaultValue.HasInputedOnTransportCostScreen;
    const { EditableTruckingFee, EditableTravelFee, DriverPlanTypeId } = this.props.formData;
    const isEditableTruckingFee = EditableTruckingFee === null || utils.isTrue(EditableTruckingFee);
    const isEditableTravelFee = EditableTravelFee === null || utils.isTrue(EditableTravelFee);
    const isEditableNorm = isEditableTruckingFee && isEditableTravelFee;
    const screenTypeIsDriverPlanNormal = DriverPlanTypeId !== DRIVER_PLAN_TYPE.INCLUDING_COST;
    // If user has manually inputed transport cost, disable auto-calculating transportcost

    const thisVehicleQuantity = numberOf(values.VehicleQuantityCombine);
    const thisTotalWeight = numberOf(values.TotalWeightCombine);
    const thisWeightPerVehicle = thisVehicleQuantity === 1 ? thisTotalWeight : 0;
    const calculateByWeightId = getValue(values.CalculateByWeightCombine);
    const isCalculateByWeightIs97PercentWeight = calculateByWeightId === TRUCKING_FEE_BY_WEIGHT.BY_97_PERCENT_WEIGHT;
    const thisPackageQuantity = numberOf(values.PackageQuantityCombine);
    const thisPackageQuantityPerVehicle = thisVehicleQuantity === 0 ? 0 : thisPackageQuantity / thisVehicleQuantity;

    const RoutesCombine = values.RoutesCombine.map((route) => {
      return {
        ...route,
        DeliveryWeight: this.returnDeliveryWeight(isCalculateByWeightIs97PercentWeight, thisWeightPerVehicle),
        ReceiveWeight: thisWeightPerVehicle,
        PackageQuantity: thisPackageQuantityPerVehicle
      };
    });

    const checkRoute = getValue(values.TruckingTypeCombineId) === TRUCKING_TYPE.CONT;

    const payloadCombine = {
      ...values,

      CalculatingCategoryId: values.CalculatingCategoryCombineId,
      IsContainerList: values.IsContainerCombineList,
      ConsignmentId: values?.ConsignmentCombineId,
      ConsignmentGoodsType: values?.ConsignmentGoodsTypeCombine,
      ContSerialNo1: values?.ContSerialCombineNo1,
      ContSerialNo2: values?.ContSerialCombineNo2,
      ContSerialNoId1: values?.ContSerialCombineNoId1,
      ContSerialNoId2: values?.ContSerialCombineNoId2,
      CustomerId: getValue(values?.CustomerCombineId),
      FullContCategoryId1: values?.FullContCategoryCombineId1,
      FullContCategoryId2: values?.FullContCategoryCombineId2,
      FullContSerialNo1: values?.FullContSerialCombineNo1,
      FullContSerialNo2: values?.FullContSerialCombineNo2,
      GoodsCategoryId: values?.GoodsCategoryCombineId,
      Height: values?.HeightCombine,
      Length: values?.LengthCombine,
      PackageQuantity: values?.PackageQuantityCombine,
      Routes: checkRoute ? values.RoutesCombine : RoutesCombine,
      TotalWeight: values?.TotalWeightCombine,
      TruckingTypeId: getValue(values?.TruckingTypeCombineId),
      VehicleQuantity: values?.VehicleQuantityCombine,
      VehicleWeight: values?.VehicleWeightCombine,
      JoiningTruckingPlanId: values.Id,
      Width: values?.WidthCombine,
      GoodsReturningDate: values?.GoodsReturningDateCombine,
      GoodsTakingDate: values?.GoodsTakingDateCombine,
      CalculateByWeight: values?.CalculateByWeightCombine,
      VehicleContGroups: [
        {
          JoiningTruckingPlanId: values.Id,
          CalculatingCategoryId: getValue(values.CalculatingCategoryCombineId),
          CustomerId: getValue(values?.CustomerCombineId),
          TractorTrailerId: values?.TractorTrailer,
          TransportCompanyId: values?.TransportCompany,
          FullContCategoryId1: getValue(values?.FullContCategoryCombineId1),
          FullContCategoryId2: getValue(values?.FullContCategoryCombineId2),
          FullContSerialNo1: values?.FullContSerialCombineNo1,
          FullContSerialNo2: values?.FullContSerialCombineNo2,
          TruckingDate: values?.DepartureDate,
          routes: checkRoute ? values.RoutesCombine : RoutesCombine,
          TripNumbers: numberOf(values?.TripNumbersCombine),
          DeliveryDate: values.GoodsTakingDateCombine ?? values.DeliveryDate
          // TractorTrailer:payload.TractorTrailer,
        }
      ]
    };
    if (isEditableNorm && screenTypeIsDriverPlanNormal) {
      await this.calculateNormOnSubmit(values)
        .then((res) => {
          // do something
        })
        .finally((res) => {
          values[BTN_SAVE_AND_NO_NOTIFICATION] = BTN_SAVE_AND_NO_NOTIFICATION;
          this.props.onSubmitEdit(values, type);
        });
    } else {
      this.props.onSubmitEdit({ ...values, BTN_SAVE_AND_NO_NOTIFICATION }, type);
    }
    await this.calculateNormOnSubmitCombine(payloadCombine)
      .then((res) => {
        // do something
      })
      .finally((res) => {
        this.props.onSubmitFormCombine(payloadCombine, type);
      });
  };

  isContTypeConsignment() {
    // const hasSelectedConsignment = !isNull(ConsignmentId);
    // const TruckingTypeId = selectedConsignment?.TruckingTypeId ?? null;
    // const isContTypeConsignment = TruckingTypeId === TRUCKING_TYPE.CONT;
    return (
      <>
        {
          <CardBody style={{ border: 'solid 1px #c8ced3' }}>
            <Row form>
              <Col>
                <FormGroup>
                  <Label style={{ display: 'inline-flex' }}>
                    <Field
                      idName="IsContainerCombineList"
                      type="checkbox"
                      name="IsContainerCombineList"
                      component={renderCheckboxField}
                      onChange={this.onChangeIsContainerList}
                    ></Field>
                    Chọn container từ danh sách
                  </Label>
                </FormGroup>
              </Col>
              {this.props.screenName === 'DriverPlanCost' ? null : (
                <Col>
                  <FormGroup>
                    <Label style={{ display: 'inline-flex' }}>
                      <Field
                        idName="IsEmptyContainer"
                        type="checkbox"
                        name="IsEmptyContainerCombine"
                        component={renderCheckboxField}
                        onChange={this.onChangeIsEmptyContainer}
                      ></Field>
                      Container rỗng
                    </Label>
                  </FormGroup>
                </Col>
              )}
            </Row>
            {this.state.IsEmptyContainer ? (
              <Row form>
                <Col>
                  <FormGroup>
                    <Label for="startDate">Số vỏ cont</Label>
                    <Field
                      type="text"
                      name="ContShellSerialNoCombine"
                      component={renderField}
                      label="Nhập số vỏ cont"
                      validate={[checkContNo]}
                    />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="startDate">
                      Loại vỏ cont<span className="text-danger">* </span>{' '}
                    </Label>
                    <Field
                      type="select"
                      name="ContShellCategoryCombine  Id"
                      options={this.props.containers}
                      component={SearchableSelectInput}
                      placeholder="Nhập loại vỏ cont"
                      validate={[required]}
                      onChange={(e) => this.onChangeContShellCategory(e)}
                    />
                  </FormGroup>
                </Col>
              </Row>
            ) : null}
            {this.props.IsContainerCombineList ? this.renderSelectableCont() : this.renderTypingInputableCont()}
          </CardBody>
        }
      </>
    );
  }
  handleChangeBulk = debounce((e) => {
    const { TotalWeightCombine, VehicleWeightCombine, TruckingTypeCombineId } = this.props.formData;
    if (getValue(TruckingTypeCombineId) === TRUCKING_TYPE.BULK) {
      const { name, value } = e.target;
      let VehicleQuantityCombine = 0;
      if (name === 'TotalWeightCombine') {
        VehicleQuantityCombine = numberOf(value ?? 0) / numberOf(VehicleWeightCombine ?? 0);
      } else if (name === 'VehicleWeightCombine') {
        VehicleQuantityCombine = numberOf(TotalWeightCombine ?? 0) / numberOf(value ?? 0);
      }
      // vehicleQuantity = Math.round(VehicleQuantityCombine);
      if (VehicleQuantityCombine - parseInt(VehicleQuantityCombine) > 0) {
        VehicleQuantityCombine = parseInt(VehicleQuantityCombine) + 1;
      } else {
        VehicleQuantityCombine = parseInt(VehicleQuantityCombine);
      }
      this.props.change('VehicleQuantityCombine', VehicleQuantityCombine);
    }
  }, 100);

  renderBulkAtributeInfo() {
    const { TruckingTypeCombineId } = this.props.formData;
    const consignmentIsBulkTruckingType = getValue(TruckingTypeCombineId) === TRUCKING_TYPE.BULK;
    const consignmentIsRetailTruckingType = getValue(TruckingTypeCombineId) === TRUCKING_TYPE.RETAIL;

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
                name="TotalWeightCombine"
                component={renderField}
                placeholder="Nhập trọng lượng"
                validate={[required]}
                onChange={(e) => this.handleChangeBulk(e)}
                normalize={(value) => normalizeInputToReadableString(value, false, false)}
              />
            </FormGroup>
          </Col>
          {consignmentIsBulkTruckingType && (
            <>
              <Col>
                <FormGroup>
                  <Label for="goodtype">
                    Trọng lượng chở mỗi xe (kg) <span className="text-danger"> * </span>
                  </Label>
                  <Field
                    type="text"
                    name="VehicleWeightCombine"
                    component={renderField}
                    onChange={(e) => this.handleChangeBulk(e)}
                    label="Nhập trọng lượng chở mỗi xe"
                    normalize={(value) => normalizeInputToReadableString(value, false, false)}
                  />
                </FormGroup>
              </Col>
            </>
          )}
          {consignmentIsRetailTruckingType && (
            <Col>
              <FormGroup>
                <Label for="goodtype">
                  Số kiện <span className="text-danger"> * </span>
                </Label>
                <Field
                  type="text"
                  name="PackageQuantityCombine"
                  component={renderField}
                  label="Nhập số kiện"
                  normalize={(value) => normalizeInputToReadableString(value, false, false)}
                  onBlur={this.onChangePackageQuantity}
                />
              </FormGroup>
            </Col>
          )}
          <Col>
            <FormGroup>
              <Label for="goodtype">
                Số chuyến <span className="text-danger"> * </span>
              </Label>
              <Field
                type="text"
                name="TripNumbersCombine"
                component={renderField}
                label="Nhập số chuyến"
                validate={[required]}
                normalize={(value) => normalizeInputToReadableString(value, false, false)}
              />
            </FormGroup>
          </Col>
          <Col md={3}>
            <FormGroup>
              <Label for="no">
                Số lượng xe
                {consignmentIsRetailTruckingType && <span className="text-danger"> * </span>}
              </Label>
              <Field
                type="text"
                name="VehicleQuantityCombine"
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
                  name="LengthCombine"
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
                  name="WidthCombine"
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
                  name="HeightCombine"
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

  renderGeneralInformation() {
    const {
      formData: { CustomerId, ConsignmentId, JoiningTruckingPlanId },
      consignments,
      transportCompanies,
      vehicles,
      moocs
    } = this.props;
    const selectedConsignment = getObject(ConsignmentId, consignments);

    const CustomerIsPrimaryCompany = selectedConsignment?.Customer?.IsPrimaryCompany ? true : false;
    const screenTypeIsDriverPlanIncludingCost = this.props.screenType === DRIVER_SCREEN_INDEX.INCLUDING_COST;

    return (
      <>
        <Row>
          <Col>
            <FormGroup>
              <Label for="goodtype">
                Chủ xe <span className="text-danger">* </span>{' '}
              </Label>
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
                // disabled={hasUserInputTransportCost}
                disabled
                // disabled={couplingDriverPlanIsSelected && couplingDriverPlanHasTransportCompany}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="customer">Số xe</Label>
              <Field
                type="select"
                name="TractorTrailerId"
                options={vehicles}
                component={SearchableSelectInput}
                placeholder="Chọn xe"
                onChange={(value) => this.onChangeTractorTrailer(value)}
                // disabled={hasUserInputTransportCost}
                disabled
              ></Field>
            </FormGroup>
          </Col>
          {/* <Col>
              <FormGroup>
                <Label for="customer">Loại xe</Label>
                <Field
                  type="select"
                  name="VehicleCategoryId"
                  options={[]}
                  component={SearchableSelectInput}
                  placeholder="Chọn loại xe"
                  // disabled={isCustomForMapTrucking}
                  //   onChange={onChangeVehicleCategory}
                ></Field>
              </FormGroup>
            </Col> */}
          <Col>
            <FormGroup>
              <Label for="customer">Số mooc</Label>
              <Field
                type="select"
                name="SemiTrailerId"
                options={moocs}
                component={SearchableSelectInput}
                placeholder="Chọn rơ mooc"
                // disabled={couplingDriverPlanIsSelected && couplingDriverPlanHasMooc}
                disabled
                onChange={this.changeRomooc}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="goodtype">Tên lái xe</Label>
              <Field
                type="select"
                name="EmployeeId"
                options={this.state.employees}
                component={SearchableSelectInput}
                placeholder="Chọn lái xe"
                disabled
                onChange={(e) => this.onChangeDriverOwner(e)}
              ></Field>
            </FormGroup>
          </Col>

          <Col>
            <FormGroup>
              <Label for="customer">Số điện thoại</Label>
              <Field type="text" name="driverPhone" component={renderField} label="Số điện thoại" readOnly />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          {!this.isNull(this.state.customerTxt) && !screenTypeIsDriverPlanIncludingCost ? (
            <Col>
              <FormGroup>
                <Label for="goodtype">Khách hàng</Label>
                <Input type="text" readOnly value={this.state.customerTxt} />
              </FormGroup>
            </Col>
          ) : null}
          <Col>
            <FormGroup>
              <Label for="no">
                Mã lô <span className="text-danger">* </span>
              </Label>
              <Field
                type="select"
                name="ConsignmentId"
                options={this.state.conts}
                component={SearchableSelectInput}
                placeholder="Chọn mã lô"
                onChange={(e) => this.onChangeConts(e)}
                validate={[checkValueSelect]}
                onInputChange={(e) => this.onInputChangeConts(e)}
                disabled
              />
              <Field type="hidden" name="GoodTypeId" component={renderField} placeholder="Chọn loại hàng" disabled />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="DepartureDate">
                Ngày giờ đi <span className="text-danger">* </span>
              </Label>
              <Field
                type="datetime-local"
                name="DepartureDate"
                component={renderField}
                onChange={(e) => this.onChangeDepartureDate(e)}
                // validate={[checkReturnDateCustom]}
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
        </Row>
        <Row>
          <Col>{this.renderRoute('Routes')}</Col>
        </Row>
      </>
    );
  }
  // handleChangeConsignmentGoodsTypeCombine(value) {
  //   console.log(value);
  // }
  handleChangeConsimentCombine = (e) => {
    const { CalculatingCategoryId } = this.props.formData;
    const changeConsignmentCombine = {
      CustomerCombineId: e?.Customer?.Id,
      TruckingTypeCombineId: e?.TruckingType?.Id,
      ConsignmentGoodsTypeCombine: e?.ConsignmentGoodsTypeId,
      GoodsCategoryCombineId: e?.GoodsCategoryId,
      FullContCategoryCombineId1: e?.ConsignmentContainerCategory?.[0]?.ContCategoryId,
      FullContCategoryCombineId2: e?.ConsignmentContainerCategory?.[0]?.ContCategoryId,
      CalculatingCategoryCombineId: CalculatingCategoryId ?? CALCULATING_CATEGORY_NORMAL_TYPE_ID
      // FullContCategoryCombineId1:FullContCategoryCombineId2
    };
    Object.keys(changeConsignmentCombine).forEach((key) => {
      if (changeConsignmentCombine[key]) {
        this.props.change([key], changeConsignmentCombine[key]);
      }
    });
    let goodsType = e?.TruckingTypeId === undefined || e?.TruckingTypeId === null ? -1 : e?.TruckingTypeId;
    if (goodsType === 2) {
      this.props.getCustomsClearanceCompletedByOrderManagementID(e.Id).then((res) => {
        this.setState({
          customsCleanrances: res.value.data.data.map((e) => {
            e.value = e.Id;
            e.label = e.ContSerialNo;
            return e;
          })
        });
      });
    }
  };

  renderShippingInformation() {
    const { ConsignmentId, TruckingTypeCombineId, ConsignmentCombineId, GoodsCategoryCombineId } = this.props.formData;
    // const hasSelectedConsignment = !isNull(ConsignmentId);
    const selectedConsignment = getObject(ConsignmentId, this.state.conts);
    const TruckingTypeId = selectedConsignment?.TruckingTypeId ?? null;
    const isConsignmentTypeIsRoi = getValue(TruckingTypeCombineId) === TRUCKING_TYPE.BULK;

    return (
      <>
        <Row>
          <Col>{this.renderRoute('RoutesCombine')}</Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="no">
                Khách hàng <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="CustomerCombineId"
                options={(this.props?.customerState?.allCustomersByType?.data ?? []).map((item) => ({
                  value: item.Id,
                  label: item.CustomerName
                }))}
                component={SearchableSelectInput}
                placeholder="Chọn khách hàng"
                validate={[checkValueSelect]}
                // onChange={(e) => this.onChangeCustomers(e)}
                loading={this.props.customerLoading}
                disabled={ConsignmentCombineId}
                // onCreateOption={(value) => this.onCreateCustomerOption(value)}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="no">Mã lô</Label>
              <Field
                type="select"
                name="ConsignmentCombineId"
                options={this.state.conts}
                component={SearchableSelectInput}
                placeholder="Chọn mã lô"
                onChange={(e) => this.handleChangeConsimentCombine(e)}
                // validate={[checkValueSelect]}
                onInputChange={(e) => this.onInputChangeConts(e)}
              />
              <Field type="hidden" name="GoodTypeId" component={renderField} placeholder="Chọn loại hàng" disabled />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="startDate">Hình thức vận chuyển</Label>
              <Field
                type="select"
                name="TruckingTypeCombineId"
                options={ODR_MNG_INPUT_TRUCKING_TYPE_OPTIONS}
                component={SearchableSelectInput}
                placeholder="Chọn"
                disabled={ConsignmentCombineId}
                // onChange={this.handleChangeConsignmentGoodsTypeCombine}
                isClearable={false}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="startDate">Loại lô hàng</Label>
              <Field
                type="select"
                name="ConsignmentGoodsTypeCombine"
                options={this.props.consignmentGoodTypes}
                component={SearchableSelectInput}
                disabled={ConsignmentCombineId}
                placeholder="Chọn"
                isClearable={false}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="goodtype">
                Loại hàng <span className="text-danger">* </span>{' '}
              </Label>
              <Field
                name="GoodsCategoryCombineId"
                type="select"
                options={this.props.goodCategories}
                component={SearchableSelectInput}
                disabled={ConsignmentCombineId && GoodsCategoryCombineId}
                placeholder="Chọn loại hàng"
                validate={[required]}
                // onChange={(goodCategory) => this.onChangeGoodCateogryId(goodCategory)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="startDate">Áp dụng cho chuyến ?</Label>
              <Field
                type="select"
                name="CalculatingCategoryCombineId"
                options={this.props.calculatingCategories}
                component={SearchableSelectInput}
                placeholder="Chọn"
                // disabled={!ConsignmentCombineId}
                isClearable={false}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="startDate">Ngày giờ đóng hàng</Label>
              <Field
                name="GoodsTakingDateCombine"
                component={DateTimeField}
                type="datetime-local"
                placeholder="Nhập ngày giờ đóng hàng"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="endDate">Ngày giờ hạ hàng</Label>
              <Field
                name="GoodsReturningDateCombine"
                component={DateTimeField}
                type="datetime-local"
                placeholder="Nhập ngày giờ hạ hàng"
              />
            </FormGroup>
          </Col>
        </Row>
        {isConsignmentTypeIsRoi && !ConsignmentCombineId && (
          <Row form>
            <Col>
              <FormGroup>
                <Label for="no">
                  Cước VC tính theo ? <span className="text-danger">*</span>
                </Label>
                <Field
                  type="select"
                  name="CalculateByWeightCombine"
                  component={SearchableSelectInput}
                  options={TRUCKING_FEE_BY_WEIGHT_OPTIONS}
                  placeholder="Lựa chọn"
                  validate={checkValueSelect}
                />
              </FormGroup>
            </Col>
          </Row>
        )}
        {getValue(TruckingTypeCombineId) === TRUCKING_TYPE.CONT
          ? this.isContTypeConsignment()
          : this.renderBulkAtributeInfo()}
        <Row form>
          <Col md={12}>
            <FormGroup>
              <Label for="customer">Ghi chú</Label>
              <Field type="textarea" name="TruckingNote" component={renderField} label="Nhập ghi chú" />
            </FormGroup>
          </Col>
        </Row>
      </>
    );
  }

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
      <div>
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
      </div>
    );
  };

  render = () => {
    const { handleSubmit } = this.props;
    return (
      <div>
        {this.renderAlert()}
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
          <Form id="form-create-driver" onSubmit={handleSubmit((values) => this.handleSubmitEdit(values))}>
            <Card className="card-border-style mt-4">
              <CardBody className="card-color card-cover">
                <span className="label-card">
                  <b>Thông tin chung</b>
                </span>
                {this.renderGeneralInformation()}
              </CardBody>
            </Card>
            <Card className="card-border-style mt-4">
              <CardBody className="card-color card-cover">
                <span className="label-card">
                  <b>Thông tin vận chuyển</b>
                </span>
                {this.renderShippingInformation()}
              </CardBody>
            </Card>
          </Form>
          {this.renderFooterButton()}
        </CardBody>
      </div>
    );
  };
}

const selector = formValueSelector('FormCombine');

function getSelectedRoutes(Routes) {
  if (!Routes) return [];
  else return Routes;
}

function getContCategory(cont, containers) {
  const foundCont = getObject(cont, containers);
  if (!foundCont || !foundCont.ContCategory) return null;
  // const result = { ...cont.ContCategory, value: cont.ContCategory.Id, label: cont.ContCategory.Abbr};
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
  // console.log('getCustomerTxt START', Consignment);
  if (isNull(Consignment) || isNull(Consignment.Customer)) return null;
  const result = Consignment.Customer.CustomerName;
  // console.log('getCustomerTxt END', result);
  return result;
}

function getInitialValues(state, props) {
  let dataItems = state.settingInfoStore.dataItems;
  let Weight = dataItems.filter((item) => item.Name === 'Default_Weight_Per_Vehicle')[0]?.CurrentValue;
  Weight = normalizeInputToReadableString(Weight ? parseInt(Weight) : DEFAULT_VEHICLE_WEIGHT);
  const initialValues = {
    // TrunckingStatusId = "Chưa vận chuyển", check DB for more infomation
    // Cause DB of this will never changed by user, so it is fine.
    TrunckingStatusId: 9,
    EditableTravelFee: null,
    EditableTruckingFee: null,
    ...props.defaultValue,
    VehicleWeightCombine: Weight,
    CustomerCombineId: props.defaultValue?.Consignment?.CustomerId ?? null,
    ConsignmentGoodsTypeCombine: props.defaultValue?.ConsignmentGoodsType?.Id ?? null,
    // TruckingTypeCombineId:
    //   props?.defaultValue?.TractorTrailer?.VehicleCategory?.Id > 2
    //     ? TRUCKING_TYPE.RETAIL
    //     : props.defaultValue?.Consignment.TruckingTypeId,
    TruckingTypeCombineId: props.defaultValue?.Consignment.TruckingTypeId,
    GoodsCategoryCombineId: props.defaultValue?.Consignment.GoodsCategoryId ?? 1,
    CalculatingCategoryCombineId: props.defaultValue?.CalculatingCategoryId ?? CALCULATING_CATEGORY_NORMAL_TYPE_ID,
    // CalculatingCategoryCombineId: CALCULATING_CATEGORY_NORMAL_TYPE_ID,
    // TruckingDateCombineId: utils.valueOrDefault(
    //   moment(props.defaultValue.DepartureDate).format('YYYY-MM-DD'),
    //   moment().format('YYYY-MM-DD')
    // ),
    TotalWeightCombine: 1,
    PackageQuantityCombine: 1,
    TripNumbersCombine: 1,
    VehicleQuantityCombine: 1,
    FullContCategoryCombineId1: 1,
    ContQuantity: 1,
    FullContCategoryCombineId2: null,
    TransportCompanyId: props.defaultValue.TransportCompanyId ?? 1,
    GoodsTakingDate: props.defaultValue.DeliveryDate ?? null,
    GoodsTakingDateCombine: props.defaultValue.GoodsTakingDate ?? moment().format('YYYY-MM-DD'),
    GoodsReturningDateCombine: props.defaultValue.GoodsReturningDate ?? moment().format('YYYY-MM-DD'),
    CalculatingCategoryId: props?.defaultValue?.CalculatingCategoryId ?? CALCULATING_CATEGORY_NORMAL_TYPE_ID,
    groupcarsID:
      props.defaultValue.GroupCarsId !== null && props.defaultValue.GroupCarsId !== undefined
        ? props.defaultValue.GroupCarsId
        : props.defaultValue.TractorTrailer === undefined || props.defaultValue.TractorTrailer === null
        ? 1
        : props.defaultValue.TractorTrailer.DepartmentId,
    TractorTrailerId:
      props.defaultValue.TractorTrailerId !== null && props.defaultValue.TractorTrailerId !== undefined
        ? props.defaultValue.TractorTrailerId
        : props.defaultValue.TractorTrailer === undefined || props.defaultValue.TractorTrailer === null
        ? null
        : props.defaultValue.TractorTrailer.Id,

    idOld:
      props.defaultValue.idOld === null || props.defaultValue.idOld === undefined
        ? props.defaultValue.Id
        : props.defaultValue.idOld,
    consignmentOld:
      props.defaultValue.consignmentOld === null || props.defaultValue.consignmentOld === undefined
        ? props.defaultValue.Consignment
        : props.defaultValue.consignmentOld,
    GoodTypeId: props.defaultValue.Consignment ? props.defaultValue.Consignment.GoodTypeId : null,
    TruckingNote:
      props.defaultValue.TruckingNote !== null && props.defaultValue.TruckingNote !== undefined
        ? props.defaultValue.TruckingNote
        : props.defaultValue.Note,
    Note:
      props.defaultValue.Note !== null && props.defaultValue.Note !== undefined
        ? props.defaultValue.Note
        : props.defaultValue.TravelFee === null ||
          props.defaultValue.TravelFee === undefined ||
          props.defaultValue.TravelFee.Note === undefined ||
          props.defaultValue.TravelFee.Note === null
        ? ''
        : props.defaultValue.TravelFee.Note,
    ...props.defaultValue.TravelFee,
    DepartureDate: utils.valueOrDefault(props.defaultValue.DepartureDate, moment().format('YYYY-MM-DDTHH:mm:ss.SSS')),
    DeliveryDate:
      props.defaultValue === undefined ||
      props.defaultValue.DeliveryDate === undefined ||
      props.defaultValue.DeliveryDate === null
        ? null
        : props.defaultValue.DeliveryDate,

    TruckingDate: utils.valueOrDefault(props.defaultValue.TruckingDate, moment().format('YYYY-MM-DDTHH:mm:ss.SSS')),
    ReturnDate: utils.valueOrDefault(props.defaultValue.ReturnDate, moment().format('YYYY-MM-DDTHH:mm:ss.SSS')),

    IsContainerCombineList: !!props.defaultValue.IsContainerList,
    IsContainerList: !!props.defaultValue.IsContainerList,
    IsDeliveryWeightCalculating: utils.isTrue(props.defaultValue.IsDeliveryWeightCalculating),
    PackageQuantity: isNullOrEmpty(props.defaultValue.PackageQuantity) ? 0 : props.defaultValue.PackageQuantity,
    TractorFilter: utils.valueOrDefault(props.defaultValue.TractorFilter, false),
    OdometerIndex: formatNumberToReadableString(props?.defaultValue?.TractorTrailer?.OdometerIndex ?? null),
    DepartureDateJoiningTruckingPlan: null,
    Routes: props.defaultValue.Id ? [...props.defaultValue.Routes] : [{}],
    RoutesCombine: props.defaultValue.Id ? [...props.defaultValue.Routes] : [{}, {}],
    VesselNo: props?.defaultValue?.Consignment?.VesselNo ?? null,
    // EditableTruckingFee:
    //   props?.defaultValue?.EditableTruckingFee === null || props?.defaultValue?.EditableTruckingFee === undefined
    //     ? true
    //     : props?.defaultValue?.EditableTruckingFee,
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

const mapStateToProps = (state, props) => {
  //  console.log(state);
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
  const RoutesCombine = selector(state, 'RoutesCombine');
  const selectedRouteValues = getSelectedRoutes(Routes);
  const selectedRouteCombineValues = getSelectedRoutes(RoutesCombine);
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
  const IsContainerCombineList = selector(state, 'IsContainerCombineList');
  let consignmentGoodTypes = state.goodsTypeStore.consignmentGoodsType.map((item) => {
    return {
      ...item,
      value: item.Id,
      label: item.ConsignmentGoodsType
    };
  });
  // Namtrco không cho điều xe không lô với loại LGE (id = 6)
  consignmentGoodTypes = consignmentGoodTypes.filter((item) => item.Id !== 6);

  return {
    initialValues: getInitialValues(state, props),
    allFormValues: getFormValues('FormCombine')(state),
    form: undefined,
    consignmentGoodTypes,
    isTwoWayLoad: IsTwoWayLoad,
    TravelAllowance: travelAllowance,
    statusInfoState: state.statusInfoStore,
    customerState: state.customerStore,
    orderManagementState: state.orderManagementStore,
    consignments: normalizeToOptions(state.orderManagementStore.input.data, 'ConsignmentCode'),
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
    selectedRouteCombineValues: selectedRouteCombineValues,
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
    containers: state.containerStore.containersData.data.map((container) => ({
      ...container,
      value: container.Id,
      label: container.Abbr
    })),
    FullContSerialNo1: selector(state, 'FullContSerialNo1'),
    FullContCategoryId1: selector(state, 'FullContCategoryId1'),
    FullContCategoryId2: selector(state, 'FullContCategoryId2'),
    FullContSerialNo2: selector(state, 'FullContSerialNo2'),
    IsContainerCombineList,
    moocs: normalizeToOptions(state.moocStore.moocData.data, 'SemiTrailerNo'),
    goodCategories: normalizeToOptions(state.customerStore.goods.data, 'GoodsCategoryName'),
    formData: retrieveFormValues(state, 'FormCombine'),
    formulas: state.normSettingStore.formulas,
    functions: state.normSettingStore.functions,
    settingFields: state.setupDialogFormularStore.settingFields,
    templates: [{ value: 1, label: 'Mẫu 1: NVV - Hàng rời - Ninh Bình' }],
    receiveStatuses: normalizeToOptions(state.statusInfoStore?.receiveStatuses, 'StatusName'),
    dispatchedDriverPlans: normalizeToOptions(state.driverPlanCostStore.dispatchedDriverPlans, 'DriverPlanCode'),
    vehicles: normalizeToOptions(state.vehicleInfoStore.vehiclesByDepartment?.data ?? [], (item) =>
      combinePlateNo(item)
    ),
    transportCompanies: normalizeToOptions(state.transportCompanyStore.transportCompany?.data ?? [], 'CustomerName'),
    departments: normalizeToOptions(state.departmentStore.departmentWithTractorTrailer ?? [], 'DepartmentName'),
    dataItems: state.settingInfoStore.dataItems,
    typeMooc: normalizeToOptions(state?.moocStore?.typeMooc?.data ?? [], 'SemiTrailerCategoryName'),
    IsAdmin: state.authStore.IsAdmin,
    CalculateByWeight: CalculateByWeight ?? props.defaultValue.CalculateByWeight ?? null,
    calculatingCategories: normalizeToOptions(state.commonStore.calculatingCategories, 'Name'),
    allSettingInfos: state.settingInfoStore.dataSettings
  };
};

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    getStatusInfoOfDriverPlan: actionGetStatusInfoOfDriverPlan,
    getConsignmentGoodsTypeById: actionGetConsignmentGoodsTypeById,
    getAllGoodCategories: actionGetGoodCategory,
    getOrderManagementByCustomsClearanceCompleted: actionGetOrderManagementByCustomsClearanceCompleted,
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
    getSettingInfoByGroupId: getSettingInfoByGroupId,
    getTypeRomooc: getTypeRomooc,
    actionGetCalculatingCategory: actionGetCalculatingCategory,
    getAllSettingInfo: getAllSettingInfo,
    getAllCustomers: actionGetAllCustomersByType,
    getRouteAddessByPortCategory: getRouteAddessByPortCategory
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

function validate(values) {
  const errors = {};
  if (values.PackageQuantity < 1) {
    errors.PackageQuantity = 'Bạn phải nhập ít nhất 1 kiện';
  }
  if (values.TripNumbersCombine > values.VehicleQuantityCombine) {
    errors.TripNumbersCombine = 'Số chuyến phải bé hơn hoặc bằng số lượng xe';
  }
  return errors;
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'FormCombine',
    validate
    // destroyOnUnmount: false
  })(FormCombine)
);
