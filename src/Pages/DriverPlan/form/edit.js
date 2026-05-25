import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import {
  Button,
  CardBody,
  Col,
  Form,
  FormGroup,
  Input,
  Label,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row
} from 'reactstrap';
import { actionGetCalculatingCategory, createCustomer, fetchDispathedDriverPlans, getAllSettingInfo } from 'actions';
import { actionGetAllContainers } from 'actions/container';
import { actionGetDepartmentWithTractorTrailer } from 'actions/departmentInfo';
import { setRoutes } from 'actions/driverplan';
import { actionGetEmployeesByTransportCompanyID } from 'actions/employees';
import { fetchSetting } from 'actions/FieldSettingAction';
import { actionGetAllMoocs, getTypeRomooc } from 'actions/mooc';
import { getDataNormSetting } from 'actions/norm/NormSetting';
import {
  actionGetCustomsClearanceCompletedByOrderManagementID,
  actionGetOrderManagementByCustomsClearanceCompleted,
  actionUpdateTotalWeightConsignment
} from 'actions/ordermanagement';
import { createRouteAddress, fetchAllRouteAddresses, getRouteAddessByPortCategory } from 'actions/RouteAddressAction';
import { fetchSetupDialogColumnsFormulas } from 'actions/setupDialogFormularAction';
import { actionGetStatusInfoOfDriverPlan } from 'actions/statusinfo';
import { actionGetAllTransportCompany } from 'actions/transportCompanyInfo';
import { actionGetUnitTypeByCategory } from 'actions/unittype';
import { actionFiltersCarByDepartment } from 'actions/vehicleInfoManagementActions';
import { Popconfirm } from 'antd';
// import { calculatorOilByEditForm } from "../utils";
import { convertToNumber, formatCurrency } from 'commons/formatedNumber';
import { getValidateFuncs } from 'commons/formUtils';
import { formatNumberToReadableString, normalizeInputToReadableString, numberOf } from 'commons/MathUtils';
import { concatenateContCategory, convertMapToList } from 'commons/NormFormulaUtils';
import { makeReselectState, reselectGetOptions } from 'commons/selectorUtils';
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
import { checkContNo, checkValueSelect, IsDeliveryDateAfterDeliveryDate, required } from 'commons/ValidateType';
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
  DLV_RCV_WEIGHT_CALCULATING_OPTIONS,
  DRIVER_PLAN_TYPE,
  DRIVER_SCREEN_INDEX,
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
  TRUCKING_FEE_BY_WEIGHT_OPTIONS,
  TRUCKING_TYPE
} from 'const/common';
import dayjs from 'dayjs';
import httpClient from 'HttpClient';
import moment from 'moment';
import { MAPPING_FIELD_VALUES } from 'Pages/DriverPlanCost/components/TemplateForm';
import { change, Field, FieldArray, formValueSelector, getFormValues, reduxForm } from 'redux-form';
import Emitter from 'services/emitter';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import CreateInfosModal from 'views/CreateInfosModal/CreateInfosModal';
import DateTimeField from 'views/CustomInput/DateTimeField';
import SelectInput from 'views/CustomInput/SelectInput';
import renderField from 'views/CustomInput/ValidateField';
import CreatableSelectInput from 'views/FormComponent/CreatableSelectInput';
import renderCheckboxField from 'views/FormComponent/renderCheckboxField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import RouteGroups from './RouteGroups';
const CustomAlert = React.lazy(() => import('views/CustomAlert'));

const checkReturnDateCustom = (value, allValues, props, name) => {
  const DepartureDate = allValues.DepartureDate;
  const ReturnDate = allValues.ReturnDate;
  if (!DepartureDate || !ReturnDate) return null;
  const msg = moment(DepartureDate).isSameOrBefore(moment(ReturnDate), 'hour')
    ? undefined
    : 'Ngày giờ về phải lớn hơn hoặc bằng ngày giờ đi';

  return msg;
};
// const DRIVER_PLAN_SCREEN_NAME = 'DriverPlan';
// const importConsignment = ['KCNN', 'CBU', 'KDN'];
const NHAP_KD = 1;
const NHAP_KCN = 4;
const CBU = 7;
export const importConsignmentTypeId = [NHAP_KD, NHAP_KCN, CBU];
class EditDriverPlan extends React.PureComponent {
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
      JoiningTruckingPlanId: props?.defaultValue?.JoiningTruckingPlanId ? true : false,
      fieldNameCreate: {},
      modalAddressVisible: false,
      isShowModalAdditionalWeight: false,
      additionalWeightModel: {}
    };
    this.timeout = null;
  }

  updateFieldValue(fieldName, value) {
    this.props.dispatch(change('EditDriverPlan', fieldName, value));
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
    this.props.getOrderManagementByCustomsClearanceCompleted().then((res) => {
      this.setState({ loading: false });
    });

    //tuan chuyển sang index
    // this.props.fetchAllRouteAddresses();
    // this.props.getAllTransportCompany();
    // this.props.actionGetDepartmentWithTractorTrailer();
    // this.props.getUnitTypeByCategory(UNIT_TYPE_CATEGORY.WEIGHT_UNIT);
    // this.props.getAllSettingInfo();
    // this.props.actionGetCalculatingCategory();
    // this.props.getStatusInfoOfDriverPlan();
    // this.props.getAllMoocs();
    // this.props.getTypeRomooc();

    //TODO: 2021/06/02 Chinhnv add props get mooc types
    // this.props.fetchSetting(DRIVER_PLAN_SCREEN_NAME);
    // this.props.getDataNormSetting();
    //đóng

    this.props.fetchSetupDialogColumnsFormulas(OIL_NORM_SCREEN);
    this.props.fetchSetupDialogColumnsFormulas(TRAVEL_FEE_SCREEN);
    this.props.fetchSetupDialogColumnsFormulas(TRANSPORT_FEE_SCREEN);
    this.props.fetchSetupDialogColumnsFormulas(OUT_SOURCE_TRANSPORT_FEE_SCREEN);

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
      departmentsID: this.isNull(this.props.initialValues.groupcarsID)
        ? this.props?.departments?.[0]?.Id ?? null
        : this.props.initialValues.groupcarsID,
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

    // if (carFilters.transportCompanyID) {
    const fetchParams = {
      transportCompanyID: carFilters.transportCompanyID ?? 1,
      departmentsID: carFilters.departmentsID ?? 1
    };
    this.props.getVehiclesByDepartment(fetchParams);
    // }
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
      cont1: this.props.initialValues.ContSerialNo1,
      cont2: this.props.initialValues.ContSerialNo2,
      customerTxt: getCustomerTxt(this.props.initialValues.Consignment),
      billBookingNo: this.props.initialValues?.Consignment?.BillBookingNo
        ? this.props.initialValues.Consignment.BillBookingNo
        : null
    });
    // console.log(this.state.cont1, this.state.cont2);
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    // employees
    // console.log('UNSAFE_componentWillReceiveProps START');
    // console.log(this.props);
    // console.log(this.props.defaultValue);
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
      const inputParams = this.createInputParams(
        { ...route, routeIndex: routeIndex },
        params,
        CALCULATE_BY_EXTENDS_ADDRESS,
        !routeIndex
      );
      // const convertedInputParams = convertMapToList(inputParams);
      return calFunction
        ? calFunction(inputParams)(httpClient, { convertMapToList, settingField }).then((res) => {
            // console.log('calculatingTravelFee result', res, { ...route });
            // const FIELDS = ['TicketFee', 'MealAllowance', 'LawFee', 'TyreFee', 'OtherFee', 'TravelAllowance'];
            const currentRoute = this.props.formData.Routes[routeIndex];
            Object.keys(res).forEach((field) => {
              currentRoute[field] = res[field];
            });
            // console.log('calculatingTravelFee result END', route);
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
    let value = dayjs(e).format('YYYY-MM-DD');
    // TODO: 2021/06/10 Chinhnv add function fetchDispathedDriverPlans
    this.fetchDispathedDriverPlans(value);
    this.updateFieldValue('ReturnDate', e);
    this.updateFieldValue('DeliveryDate', e);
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
    this.props.getOrderManagementByCustomsClearanceCompleted(e);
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
    this.props.change('GoodTypeId', GoodTypeId);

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
          // console.log(data, 'aaaaaaaaaaaaaaaaaaaaaaaaaak');
          this.updateFieldValue('ContSerialNoId1', data[0].Id);
          this.updateFieldValue('IsContainerList', true);
          this.updateFieldValue('ContSealNo1', data[0]?.SealNo);
          this.updateFieldValue('ContSealNo2', data[1]?.SealNo);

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
      this.updateFieldValue('CalculateByWeight', 1);
    }

    //TODO: change value calculate weight mode ( 19/10/2021 by Chinhnv)
    const isDeliveryWeightCalculating = e.IsDeliveryWeightCalculating ?? null;
    if (!isNull(isDeliveryWeightCalculating)) {
      this.updateFieldValue('IsDeliveryWeightCalculating', isDeliveryWeightCalculating);
    }
    this.updateFieldValue('ReceiveWeightPerVehicle', e?.VehicleWeight ?? 0);
    this.updateFieldValue('TotalWeightOfConsignment', e?.TotalWeight ?? 0);
    this.updateFieldValue('TruckingTypeId', truckingTypeId);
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
        // console.log(e.SealNo);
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
      this.props.change('Routes', updateRoutes);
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
      this.props.change('FullContSerialNo1', null);
      this.props.change('FullContSerialNo2', null);
      this.props.change('FullContCategoryId1', null);
      this.props.change('FullContCategoryId2', null);
    } else {
      this.props.change('ContSerialNoId1', null);
      this.props.change('ContSerialNoId2', null);
    }
    this.setState({
      IsContainerList: checked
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
    const maxDispatchedContCount = this.getMaxDispatchedContCount();
    const currentTruckingCount = this.getTruckingCount();
    const truckingCount = this.adjustTruckingCount(currentTruckingCount, 'ContSerialNoId1', 'ContSerialNoId2');
    //    maxDispatchedContCount, currentTruckingCount, truckingCount);
    return (
      <Fragment>
        {truckingCount < maxDispatchedContCount ? (
          <Row form>
            <Col md={this.isNull(this.state.cont1) ? 12 : 4}>
              <FormGroup>
                <Label for="startDate">
                  Số CONT 1 <span className="text-danger">* </span>{' '}
                </Label>
                <Field
                  type="select"
                  name="ContSerialNoId1"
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
                      this.props.change('ContSerialNoId2', null);
                      this.props.change('ContSerialNo2', null);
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
                  <Field
                    type="text"
                    name="ContSealNo1"
                    component={renderField}
                    label="Nhập số seal1"
                    // validate={[checkContNo]}
                  />
                  {/* <Input
                    type="text"
                    // readOnly
                    onChange={(event) => {
                      this.setState({ ContSealNo1: event.target.value });
                    }}
                    // value={this.isNull(this.state.cont1.SealNo) ? '' : this.state.cont1.SealNo}

                    value={this.props.ContSealNo1}
                  /> */}
                </FormGroup>
              </Col>
            )}
          </Row>
        ) : null}

        {getContCategory(this.props.ContSerialNoId1, this.state.customsCleanrances) &&
        getContCategory(this.props.ContSerialNoId1, this.state.customsCleanrances).startsWith('20') &&
        this.state.customsCleanrances.filter((cont) => {
          const contValue = getValue(cont);
          const contLabel = cont.ContCategory && cont.ContCategory.Abbr ? cont.ContCategory.Abbr : '';
          const cont1Value = getValue(this.props.ContSerialNoId1);
          return contLabel.startsWith('20') && contValue !== cont1Value;
        }).length > 0 &&
        truckingCount + 1 < maxDispatchedContCount ? (
          <Row form>
            <Col md={this.isNull(this.state.cont2) ? 12 : 4}>
              <FormGroup>
                <Label for="startDate">Số CONT 2</Label>
                <Field
                  type="select"
                  name="ContSerialNoId2"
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
                      this.props.change('ContSerialNoId2', null);
                      this.props.change('ContSerialNo2', null);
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
                  <Field
                    type="text"
                    name="ContSealNo2"
                    component={renderField}
                    label="Nhập số seal2"
                    // validate={[checkContNo]}
                  />
                  {/* <Input
                    type="text"
                    // readOnly
                    onChange={(event) => {
                      this.setState({ ContSealNo2: event.target.value });
                    }}
                    // value={this.isNull(this.state.cont2.SealNo) ? '' : this.state.cont2.SealNo}
                    value={this.props.ContSealNo2}
                  /> */}
                </FormGroup>
              </Col>
            )}
          </Row>
        ) : null}
      </Fragment>
    );
  }

  onChangeFullContCategoryId1(e) {
    if (!e || e?.label?.startsWith('40')) {
      this.props.change('FullContCategoryId2', null);
      this.props.change('FullContSerialNo2', '');
    }
  }

  renderTypingInputableCont() {
    const { formData } = this.props;
    const FullContCategoryId1Label = getLabel(this.props.FullContCategoryId1, this.props.containers);
    const fullContCategoryId1IsCont20 = FullContCategoryId1Label && FullContCategoryId1Label.startsWith('20');

    const maxDispatchedContCount = this.getMaxDispatchedContCount();
    const currentTruckingCount = this.getTruckingCount();
    const truckingCount = this.adjustTruckingCount(currentTruckingCount, 'FullContSerialNo1', 'FullContSerialNo2');
    return (
      <Fragment>
        {truckingCount < maxDispatchedContCount ? (
          <Row form>
            <Col>
              <FormGroup>
                <Label for="startDate" className="d-flex flex-row justify-content-between">
                  <span>Số CONT 1</span>
                  <Field
                    idName="IsCheckValidateContNo1"
                    type="checkbox"
                    name="IsCheckValidateContNo"
                    component={renderCheckboxField}
                    normalize={(value) => !!value}
                    label="Check số cont"
                    className="mr-3"
                  />
                </Label>{' '}
                <Field
                  type="text"
                  name="FullContSerialNo1"
                  component={renderField}
                  label="Nhập số cont 1"
                  validate={getValidateFuncs(formData?.IsCheckValidateContNo, [], [checkContNo])}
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
                  name="FullContCategoryId1"
                  options={this.props.containers}
                  component={SearchableSelectInput}
                  placeholder="Nhập loại cont 1"
                  validate={[required]}
                  onChange={(e) => this.onChangeFullContCategoryId1(e)}
                />
              </FormGroup>
            </Col>
            <Col md={4}>
              <FormGroup>
                <Label for="startDate">Số seal1</Label>
                <Field
                  type="text"
                  name="ContSealNo1"
                  component={renderField}
                  label="Nhập số seal1"
                  // validate={[checkContNo]}
                />
                {/* <Input
                    type="text"
                    // readOnly
                    onChange={(event) => {
                      this.setState({ ContSealNo1: event.target.value });
                    }}
                    // value={this.isNull(this.state.cont1.SealNo) ? '' : this.state.cont1.SealNo}

                    value={this.props.ContSealNo1}
                  /> */}
              </FormGroup>
            </Col>
          </Row>
        ) : null}

        {fullContCategoryId1IsCont20 && truckingCount + 1 < maxDispatchedContCount ? (
          <Row form>
            <Col>
              <FormGroup>
                <Label for="startDate" className="d-flex flex-row justify-content-between">
                  <span>Số CONT 2</span>
                  <Field
                    idName="IsCheckValidateContNo2"
                    type="checkbox"
                    name="IsCheckValidateContNo"
                    component={renderCheckboxField}
                    normalize={(value) => !!value}
                    label="Check số cont"
                    className="mr-3"
                  />
                </Label>{' '}
                <Field
                  type="text"
                  name="FullContSerialNo2"
                  component={renderField}
                  label="Nhập số cont 2"
                  validate={getValidateFuncs(formData?.IsCheckValidateContNo, [], [checkContNo])}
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
                  name="FullContCategoryId2"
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
            <Col md={4}>
              <FormGroup>
                <Label for="startDate">Số seal2</Label>
                <Field
                  type="text"
                  name="ContSealNo2"
                  component={renderField}
                  label="Nhập số seal2"
                  // validate={[checkContNo]}
                />
                {/* <Input
                    type="text"
                    // readOnly
                    onChange={(event) => {
                      this.setState({ ContSealNo1: event.target.value });
                    }}
                    // value={this.isNull(this.state.cont1.SealNo) ? '' : this.state.cont1.SealNo}

                    value={this.props.ContSealNo1}
                  /> */}
              </FormGroup>
            </Col>
          </Row>
        ) : null}
      </Fragment>
    );
  }

  isRenderSelectableCont(props) {
    const isInputGood = props.GoodTypeId === GOOD_TYPE.INPUT_ODR_MNG;
    const isRetailGood = props.GoodTypeId === GOOD_TYPE.RETAIL_ODR_MNG;
    const isContainerList = props.IsContainerList;
    const result = isInputGood || (isRetailGood && isContainerList);
    return result;
  }

  renderSelectTemplate() {
    const screenTypeIsDriverPlanIncludingCost = this.props.screenType === DRIVER_SCREEN_INDEX.INCLUDING_COST;
    return (
      screenTypeIsDriverPlanIncludingCost && (
        <Row form>
          <Col>
            <FormGroup>
              <Label for="goodtype">Chọn mẫu</Label>
              <Field
                type="select"
                name="TemplateId"
                options={this.props.templates}
                component={SearchableSelectInput}
                placeholder="Chọn mẫu"
              ></Field>
            </FormGroup>
          </Col>
          {!this.isNull(this.state.customerTxt) ? (
            <Col>
              <FormGroup>
                <Label for="goodtype">Khách hàng</Label>
                <Input type="text" readOnly value={this.state.customerTxt} />
              </FormGroup>
            </Col>
          ) : null}
        </Row>
      )
    );
  }

  renderConsignmentInfo() {
    const isRenderSelectableCont = this.isRenderSelectableCont(this.props);
    const isRetailGood = this.props.GoodTypeId === GOOD_TYPE.RETAIL_ODR_MNG;
    const { ConsignmentId } = this.props.formData;
    // const hasSelectedConsignment = !isNull(ConsignmentId);
    const selectedConsignment = getObject(ConsignmentId, this.state.conts);
    const TruckingTypeId = selectedConsignment?.TruckingTypeId ?? null;
    const isContTypeConsignment = TruckingTypeId === TRUCKING_TYPE.CONT;
    const screenTypeIsDriverPlanIncludingCost = this.props.screenType === DRIVER_SCREEN_INDEX.INCLUDING_COST;

    return (
      <Fragment>
        <Row form>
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
              />
              <Field type="hidden" name="GoodTypeId" component={renderField} placeholder="Chọn loại hàng" disabled />
            </FormGroup>
          </Col>
          {!this.isNull(this.props.defaultValue.Id) && !this.state.JoiningTruckingPlanId ? (
            <Col md={6}>
              <FormGroup>
                <Label for="no">Mã điều xe hiện tại</Label>
                <Field type="text" name="DriverPlanCode" component={renderField} disabled />
              </FormGroup>
            </Col>
          ) : null}
        </Row>
        <Row>
          {!this.isNull(this.state.customerTxt) && !screenTypeIsDriverPlanIncludingCost ? (
            <Col>
              <FormGroup>
                <Label for="goodtype">Khách hàng</Label>
                <Input type="text" readOnly value={this.state.customerTxt} />
              </FormGroup>
            </Col>
          ) : null}
          {!this.isNull(this.state.billBookingNo) ? (
            <Col>
              <FormGroup>
                <Label for="goodtype">Booking/Mã vận đơn</Label>
                <Input type="text" readOnly value={this.state.billBookingNo} />
              </FormGroup>
            </Col>
          ) : null}
        </Row>

        {isContTypeConsignment ? (
          <div style={{ border: 'solid 1px #c8ced3', padding: '8px 12px', borderRadius: '8px' }}>
            {isRetailGood && (
              <Row form>
                <Col>
                  <FormGroup>
                    <Label style={{ display: 'inline-flex' }}>
                      <Field
                        idName="IsContainerList"
                        type="checkbox"
                        name="IsContainerList"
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
                          name="IsEmptyContainer"
                          component={renderCheckboxField}
                          onChange={this.onChangeIsEmptyContainer}
                        ></Field>
                        Container rỗng
                      </Label>
                    </FormGroup>
                  </Col>
                )}
              </Row>
            )}
            {this.state.IsEmptyContainer ? (
              <Row form>
                <Col>
                  <FormGroup>
                    <Label for="startDate">Số vỏ cont</Label>
                    <Field
                      type="text"
                      name="ContShellSerialNo"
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
                      name="ContShellCategoryId"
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
            {isRenderSelectableCont ? this.renderSelectableCont() : this.renderTypingInputableCont()}
          </div>
        ) : null}
      </Fragment>
    );
  }

  renderDateTime() {
    return (
      <Fragment>
        <Row form>
          <Col md={6}>
            <FormGroup>
              <Label for="DepartureDate">
                Ngày giờ đi <span className="text-danger">* </span>
              </Label>
              <Field
                type="datetime-local"
                name="DepartureDate"
                component={DateTimeField}
                onChange={(e) => this.onChangeDepartureDate(e)}
                // validate={[checkReturnDateCustom]}
              />
            </FormGroup>
          </Col>
          <Col md={6}>
            <FormGroup>
              <Label for="ReturnDate">Ngày giờ về</Label>
              <Field
                type="datetime-local"
                name="ReturnDate"
                component={DateTimeField}
                validate={[checkReturnDateCustom]}
              />
            </FormGroup>
          </Col>
        </Row>

        <Row form>
          <Col md={6}>
            <FormGroup>
              <Label for="status">Ngày điều xe</Label>
              <Field
                type="datetime-local"
                name="TruckingDate"
                component={renderField}
                onChange={(e) => this.onChangeTruckingDate(e)}
                validate={[required]}
                disabled
              />
            </FormGroup>
          </Col>

          <Col md={6}>
            <FormGroup>
              <Label for="status">Ngày trả hàng</Label>
              {/* <Field
                type="date"
                name="DeliveryDate"
                component={renderField}
                validate={[IsDeliveryDateAfterDeliveryDate]}
              /> */}
              <Field
                type="datetime-local"
                name="DeliveryDate"
                component={DateTimeField}
                validate={[IsDeliveryDateAfterDeliveryDate]}
              />
            </FormGroup>
          </Col>
        </Row>
      </Fragment>
    );
  }

  setAddressModalVisible = (value, fieldName, defaultValue) => {
    this.setState({
      modalAddressVisible: value,
      fieldNameCreate: fieldName,
      defaultValue
    });
  };

  renderRoute() {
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
            <div style={{ border: 'solid 1px #c8ced3', padding: '8px 12px', borderRadius: '8px', marginBottom: '8px' }}>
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
    const departureDate = driverPlan?.DepartureDate ?? null;
    //TODO: change time departureDate submit with JoiningTruckingPlan
    const initDepartureDate = this.initDepartureDate(departureDate);
    const { DepartureDate, ReturnDate, DeliveryDate } = this.props.formData;

    const updatingFieldValue = {
      TransportCompanyId: driverPlan?.TransportCompanyId ?? null,
      groupcarsID: driverPlan?.GroupCarsId ? driverPlan?.GroupCarsId : driverPlan?.TractorTrailerDepartmentId ?? null,
      TractorTrailerId: driverPlan?.TractorTrailerId ?? null,
      EmployeeId: driverPlan?.EmployeeId ?? null,
      driverPhone: driverPlan?.Driver?.PhoneNumber ?? null,
      AssistantDriverId: driverPlan?.AssistantDriverId ?? null,
      assistantDriverPhone: driverPlan?.TractorTrailer?.AssistantDriver?.PhoneNumber ?? null,
      DepartureDateJoiningTruckingPlan: initDepartureDate ? initDepartureDate : null,

      //TODO: 2021/06/02 Chinhnv update field mooc and mooc type,
      SemiTrailerId: driverPlan?.SemiTrailerId ?? null,
      TransformedSemiTrailerCategoryId: driverPlan?.TransformedSemiTrailerCategoryId ?? null,
      DepartureDate: driverPlan?.DepartureDate || DepartureDate || null,
      ReturnDate: driverPlan?.ReturnDate || ReturnDate || null,
      DeliveryDate: driverPlan?.DeliveryDate || DeliveryDate || null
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

  renderTruckInfo() {
    const {
      formData: { CustomerId, ConsignmentId, TransportCompanyId, groupcarsID, JoiningTruckingPlanId },
      consignments,
      dispatchedDriverPlans,
      transportCompanies,
      departments,
      vehicles,
      moocs,
      onClickAddCar,
      typeMooc
    } = this.props;

    const hasTransportCompanyData = !isNullOrEmpty(TransportCompanyId);
    let isInternalCompany = false;

    let isShowVehicle = false;
    if (hasTransportCompanyData) {
      const transportCompany = getObject(TransportCompanyId, transportCompanies);
      isInternalCompany = !isNullOrEmpty(transportCompany) && transportCompany.IsPrimaryCompany;
      const hasDepartmentdata = !isNullOrEmpty(groupcarsID);
      if (!isInternalCompany || hasDepartmentdata) {
        isShowVehicle = true;
      }
    }
    const selectedConsignment = getObject(ConsignmentId, consignments);
    const CustomerIsPrimaryCompany = selectedConsignment?.Customer?.IsPrimaryCompany ? true : false;
    const customerOrConsignmentIsSelected = [CustomerId, ConsignmentId].some((item) => !isNull(item));

    const couplingDriverPlanIsSelected = !isNull(JoiningTruckingPlanId);
    // const couplingDriverPlanHasTransportCompany = !isNull(JoiningTruckingPlanId?.TransportCompanyId ?? null);
    // const couplingDriverPlanHasDepartment = !isNull(JoiningTruckingPlanId?.GroupCarsId ?? null);
    // const couplingDriverPlanHasVehicle = !isNull(JoiningTruckingPlanId?.TractorTrailerId ?? null);
    const couplingDriverPlanHasMooc = !isNull(JoiningTruckingPlanId?.SemiTrailerId ?? null);
    //TODO: check input man hinh chi phi thi k dc thay doi lai xe
    // const hasUserInputTransportCost = this.props?.defaultValue?.HasInputedOnTransportCostScreen;
    return customerOrConsignmentIsSelected ? (
      <Fragment>
        <Row form>
          <Col md={3}>
            <Label for="no">Chọn xe</Label>
          </Col>
        </Row>
        <div style={{ border: 'solid 1px #c8ced3', padding: '8px 12px', borderRadius: '8px', marginBottom: '8px' }}>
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
            <Col md={hasTransportCompanyData && isInternalCompany ? 4 : 8}>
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
                  // disabled={hasUserInputTransportCost}
                  // disabled={couplingDriverPlanIsSelected && couplingDriverPlanHasTransportCompany}
                ></Field>
              </FormGroup>
            </Col>

            {hasTransportCompanyData && isInternalCompany ? (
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
            ) : null}
          </Row>
          {isShowVehicle && (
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
                    <Label for="customer">Chọn loại Rơ mooc</Label>
                    <Field
                      type="select"
                      name="TransformedSemiTrailerCategoryId"
                      options={typeMooc}
                      component={SearchableSelectInput}
                      placeholder="Chọn loại rơ mooc"
                      disabled
                    ></Field>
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
          )}
        </div>
      </Fragment>
    ) : null;
  }

  renderDriverInfo() {
    const {
      formData: { TractorTrailerId }
    } = this.props;
    const screenTypeIsDriverPlanIncludingCost =
      this.props.defaultValue.DriverPlanTypeId === DRIVER_PLAN_TYPE.INCLUDING_COST;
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
        <Row form>
          <Col md={3}>
            <Label for="no">Phụ xe</Label>
          </Col>
        </Row>
        <CardBody style={{ border: 'solid 1px #c8ced3' }}>
          <Row form>
            <Col md={6}>
              <FormGroup>
                <Label for="goodtype">Tên phụ xe</Label>
                <Field
                  type="select"
                  name="AssistantDriverId"
                  options={this.state.employees}
                  component={SearchableSelectInput}
                  placeholder="Chọn phụ xe"
                  onChange={(e) => this.onChangeAssistantDriver(e)}
                ></Field>
              </FormGroup>
            </Col>

            <Col md={6}>
              <FormGroup>
                <Label for="customer">Số điện thoại</Label>
                <Field type="text" name="assistantDriverPhone" component={renderField} label="Số điện thoại" readOnly />
              </FormGroup>
            </Col>
          </Row>
        </CardBody>
        {screenTypeIsDriverPlanIncludingCost && (
          <Row form>
            <Col>
              <FormGroup>
                <Label for="goodtype">Tên tàu</Label>
                <Field type="text" name="VesselNo" label="Nhập vào tên tàu" component={renderField}></Field>
              </FormGroup>
            </Col>
          </Row>
        )}
      </Fragment>
    ) : null;
  }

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

  renderExtraPlanInfo() {
    const selectedConsignment = getObject(this.props.formData.ConsignmentId, this.state.conts);
    const consignmentIsPackageType = selectedConsignment && selectedConsignment.TruckingTypeId === TRUCKING_TYPE.RETAIL;
    const isDisplayKmField = !isNull(this.props.formData.Id);
    const screenTypeIsDriverPlanIncludingCost = this.props.screenType === DRIVER_SCREEN_INDEX.INCLUDING_COST;
    // const truckingTypeId = selectedConsignment?.TruckingTypeId ?? null;
    // const isConsignmentTypeIsRoi = truckingTypeId === TRUCKING_TYPE.BULK;
    const drivelPlan = this?.props?.formData?.DriverPlanTypeId;
    const isDriverPlanSingle = drivelPlan !== DRIVER_PLAN_TYPE.INCLUDING_COST;
    const IsAdmin = this.props.IsAdmin == 'false' || this.props.IsAdmin == false ? false : true;
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="startDate">Lưu ca (ngày)</Label>
              <Field
                type="text"
                name="OverTime"
                component={renderField}
                label="Nhập số ngày lưu ca"
                normalize={(value) => formatNumberToReadableString(value)}
                onChange={(event) => this.onChangeOverTime(event)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="startDate">Giá lưu ca (đ)</Label>
              <Field
                type="text"
                name="OverTimePrice"
                component={renderField}
                label="Nhập giá lưu ca"
                normalize={(value) => formatNumberToReadableString(value)}
                onChange={(event) => this.onChangeOverTimePrice(event)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="startDate">Thành tiền (đ)</Label>
              <Field type="text" name="OverTimeMoney" component={renderField} label="Nhập thành tiền" disabled />
            </FormGroup>
          </Col>
          {isDisplayKmField ? (
            <Col>
              <FormGroup>
                <Label for="OdometerIndex">Chỉ số km</Label>
                <Field
                  type="text"
                  name="OdometerIndex"
                  component={renderField}
                  label="Nhập chỉ số km"
                  normalize={(value) => formatNumberToReadableString(value)}
                />
              </FormGroup>
            </Col>
          ) : null}
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="startDate">Cân tổng LX nhận (kg)</Label>
              <Field
                type="text"
                name="ScaledOverallReceiveWeight"
                component={renderField}
                label="Nhập cân tổng nhận"
                normalize={(value) => formatNumberToReadableString(value)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="startDate">Cân tổng LX giao (kg)</Label>
              <Field
                type="text"
                name="ScaledOverallDeliveryWeight"
                component={renderField}
                label="Nhập cân tổng giao"
                normalize={(value) => formatNumberToReadableString(value)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="startDate">Lượng tịnh</Label>
              <Field
                type="text"
                name="NetWeight"
                component={renderField}
                label="Nhập lượng tịnh"
                normalize={(value) => formatNumberToReadableString(value)}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          {/* TODO: checkbox tinh toan cuoc van chuyen theo tuyen/ chuyen cho hang roi*/}
          {/* TODO: 15/05/2023 Chinhnv: Bo dieu kien chon mode tinh cuoc vc k theo HTVC : isConsignmentTypeIsRoi*/}
          {isDriverPlanSingle && (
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
          )}
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="startDate">Lượng lái xe nhận (kg)</Label>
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
                  } else if (this.props.isDeliveryWeight) {
                    const ReceiveWeight = numberOf(e.target?.value);
                    const stringDeliveryWeight = formatNumberToReadableString(ReceiveWeight);
                    this.props.change('DeliveryWeight', stringDeliveryWeight);
                  }
                }}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="startDate">Lượng lái xe giao (kg)</Label>
              <Field
                type="text"
                name="DeliveryWeight"
                component={renderField}
                label="Nhập lượng lái xe giao"
                normalize={(value) => formatNumberToReadableString(value)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="no">Tính theo?</Label>
              <Field
                type="select"
                name="IsDeliveryWeightCalculating"
                component={SelectInput}
                options={DLV_RCV_WEIGHT_CALCULATING_OPTIONS}
                normalize={(value) => utils.isTrue(value)}
                isDisable={!IsAdmin}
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
        </Row>

        <Row form>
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
          {screenTypeIsDriverPlanIncludingCost && (
            <Col>
              <FormGroup>
                <Label for="startDate">Trả cước</Label>
                <Field
                  type="select"
                  name="ReceiveStatusId"
                  options={this.props.receiveStatuses}
                  component={SearchableSelectInput}
                  placeholder="Chọn trạng thái trả cước"
                />
              </FormGroup>
            </Col>
          )}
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
          <Col className="d-flex justify-content-center">
            <FormGroup>
              <Label for="startDate">Vé điện tử:</Label>
              <Field
                className="text-center"
                name="electronicTicket"
                idName="electronicTicket"
                component={renderCheckboxField}
                // placeholder="Chọn"
                // isClearable={false}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="startDate">Ngày giờ lấy vỏ</Label>
              <Field
                name="ShellTakingDate"
                component={DateTimeField}
                type="datetime-local"
                placeholder="Nhập ngày giờ lấy vỏ"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="endDate">Ngày giờ hạ vỏ</Label>
              <Field
                name="ShellReturningDate"
                component={DateTimeField}
                type="datetime-local"
                placeholder="Nhập ngày giờ hạ vỏ"
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="startDate">Ngày giờ đóng hàng</Label>
              <Field
                name="GoodsTakingDate"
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
                name="GoodsReturningDate"
                component={DateTimeField}
                type="datetime-local"
                placeholder="Nhập ngày giờ hạ hàng"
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
        <Row form>
          {this.props?.defaultValue?.Id ? (
            <span className="text-danger font-italic font-weight-bold">
              Lưu ý : Việc chỉnh sửa KHĐX sẽ cập nhật các định mức và chi phí của chuyến đã nhập trước đó. Vui lòng lựa
              chọn theo cài đặt bên dưới.
            </span>
          ) : null}
        </Row>
        <Row form className="mt-2">
          {this.props?.defaultValue?.Id ? (
            <Col>
              <FormGroup>
                <Label style={{ display: 'inline-flex' }}>
                  <Field
                    idName="isOverWriteNormValues"
                    type="checkbox"
                    name="isOverWriteNormValues"
                    component={renderCheckboxField}
                  ></Field>
                  Cập nhật định mức chi phí của chuyến
                </Label>
              </FormGroup>
            </Col>
          ) : null}
        </Row>
      </Fragment>
    );
  }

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
          {/* <Button
            className="float-right  mt-2"
            color="success"
            // type="submit"
            disabled={invalid || submitting || pristine || showLoader}
            onClick={handleSubmit((values) => this.handleSubmitEdit(values))}
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button> */}

          <div className="float-right">
            {' '}
            {!this.props?.formData?.isOverWriteNormValues && this.props?.defaultValue?.Id ? (
              <Popconfirm
                title="Cập nhật lại định mức"
                onConfirm={handleSubmit((values) => this.handleSubmitEdit({ ...values, isOverWriteNormValues: true }))}
                onCancel={handleSubmit((values) => this.handleSubmitEdit({ ...values, isOverWriteNormValues: false }))}
                okText="Cập nhật lại định mức"
                cancelText="Không cập nhật lại định mức"
              >
                {' '}
                <Button
                  className="float-right  mt-2"
                  color="success"
                  onClick={() => {
                    // handleSubmitEditCar({ ...formData, Id: defaultValue.Id });
                  }}
                  disabled={invalid || submitting || pristine || showLoader}
                >
                  <i className="fa fa-save"></i>&nbsp; Lưu
                </Button>
              </Popconfirm>
            ) : (
              <Button
                className="float-right  mt-2"
                color="success"
                onClick={handleSubmit((values) => this.handleSubmitEdit(values))}
                disabled={invalid || submitting || pristine || showLoader}
              >
                <i className="fa fa-save"></i>&nbsp; Lưu
              </Button>
            )}
          </div>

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

  onChangeTrungkingFee = (e) => {
    const value = convertToNumber(e.target.value);
    const formField = MAPPING_FIELD_VALUES.RealPrice.name;
    formField.forEach((itemField) => {
      this.props.change('EditDriverPlan', itemField, formatNumberToReadableString(value));
    });
  };
  onChangeRentedTruckingFee = (e) => {
    const value = convertToNumber(e.target.value);
    const formField = MAPPING_FIELD_VALUES.RealPrice.name;
    formField.forEach((itemField) => {
      this.props.change('EditDriverPlan', itemField, formatNumberToReadableString(value));
    });
  };
  renderNormInfo() {
    const screenTypeIsDriverPlanIncludingCost =
      this.props.defaultValue.DriverPlanTypeId === DRIVER_PLAN_TYPE.INCLUDING_COST;
    return (
      screenTypeIsDriverPlanIncludingCost && (
        <Fragment>
          <Row form>
            <Col>
              <FormGroup>
                <Label for="no">Giá cước vận chuyển</Label>
                <Field
                  type="text"
                  name="TruckingFee"
                  component={renderField}
                  normalize={normalizeInputToReadableString}
                  label="Nhập giá cước vận chuyển thực thu"
                  onChange={(e) => this.onChangeTrungkingFee(e)}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="no">Giá cước thuê ngoài</Label>
                <Field
                  type="text"
                  name="RentedTruckingFee"
                  component={renderField}
                  normalize={normalizeInputToReadableString}
                  label="Nhập giá cước thuê ngoài"
                  onChange={(e) => this.onChangeRentedTruckingFee(e)}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row form>
            <Col>
              <FormGroup>
                <Label for="no">Tiền đường</Label>
                <Field
                  type="text"
                  name="TravelAllowance"
                  component={renderField}
                  normalize={normalizeInputToReadableString}
                  label="Nhập tiền đường"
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
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="no">Định mức dầu (l)</Label>
                <Field
                  type="text"
                  name="StandardOil"
                  component={renderField}
                  normalize={normalizeInputToReadableString}
                  label="Nhập dịnh mức dầu"
                />
              </FormGroup>
            </Col>
          </Row>
        </Fragment>
      )
    );
  }

  handleSubmitEdit(values, type) {
    // console.log(values);
    //TODO: 2021/06/02 Chinhnv check not calculate norm when has JoiningTruckingPlanId
    // const { JoiningTruckingPlanId } = this.props.formData;
    /* 2020/10/05 LyLV calculating norm START */
    const {
      EditableTruckingFee,
      EditableTravelFee,
      DriverPlanTypeId,
      // isOverWriteNormValues,
      ReceiveWeightPerVehicle: receiveWeightPerVehicle,
      ReceiveWeight = 0,
      ConsignmentId
    } = this.props.formData;
    const isEditableTruckingFee = EditableTruckingFee === null || utils.isTrue(EditableTruckingFee);
    const isEditableTravelFee = EditableTravelFee === null || utils.isTrue(EditableTravelFee);
    const isEditableNorm = isEditableTruckingFee && isEditableTravelFee;
    const screenTypeIsDriverPlanNormal = DriverPlanTypeId !== DRIVER_PLAN_TYPE.INCLUDING_COST;
    const selectedConsignment = getObject(ConsignmentId, this.state.conts);
    const truckingTypeId = selectedConsignment?.TruckingTypeId ?? null;
    const isConsignmentTypeIsRoi = truckingTypeId === TRUCKING_TYPE.BULK;
    const paramsForSubmit = {
      isEditableNorm,
      screenTypeIsDriverPlanNormal,
      isOverWriteNormValues: values?.isOverWriteNormValues,
      values,
      type,
      ConsignmentId
    };

    //TODO: 15/05/2023 Chinhnv: Check mo modal confirm khi dieu qua khoi luong dieu van quy dinh theo lo hang
    if (receiveWeightPerVehicle < numberOf(ReceiveWeight) && isConsignmentTypeIsRoi) {
      this.setState({ isShowModalAdditionalWeight: true, additionalWeightModel: { paramsForSubmit } });
    } else {
      this.submitPayload(paramsForSubmit);
    }
  }

  confirmAddWeight = (totalWeight) => {
    const { paramsForSubmit } = this.state.additionalWeightModel;
    this.submitPayload({ ...paramsForSubmit, isRunActionAddWeight: true, totalWeight });
    this.setState({ isShowModalAdditionalWeight: false, additionalWeightModel: {} });
  };

  submitPayload = (paramsForSubmit) => {
    const {
      isEditableNorm,
      screenTypeIsDriverPlanNormal,
      isOverWriteNormValues,
      values,
      type,
      isRunActionAddWeight,
      totalWeight,
      ConsignmentId
    } = paramsForSubmit;
    // If user has manually inputed transport cost, disable auto-calculating transportcost
    if (isEditableNorm && screenTypeIsDriverPlanNormal && isOverWriteNormValues) {
      this.calculateNormOnSubmit(values).finally((res) => {
        this.props.onSubmitEdit(values, type);
      });
    } else {
      this.props.onSubmitEdit(values, type);
    }

    if (isRunActionAddWeight) {
      this.props.actionUpdateTotalWeightConsignment({ Id: getValue(ConsignmentId), TotalWeight: totalWeight });
    }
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

  renderConfirmAdditionalWeightModal() {
    const {
      ReceiveWeightPerVehicle: receiveWeightPerVehicle,
      ReceiveWeight = 0,
      TotalWeightOfConsignment = 0
    } = this.props.formData;
    const diffWeight = numberOf(ReceiveWeight) - receiveWeightPerVehicle;
    const newWeight = TotalWeightOfConsignment + diffWeight;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={6} lg={6} xl={6}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModalAdditionalWeight}
                className={'modal-warning modal-lg ' + this.props.className}
              >
                <ModalHeader>Cảnh báo</ModalHeader>
                <ModalBody>
                  <p>
                    {`Bạn đã nhập khối lượng vượt quá khối lượng khai báo trên mỗi xe : > ${receiveWeightPerVehicle} kg ( +${diffWeight} kg)`}{' '}
                  </p>
                  <p classNanme="font-weight-bold">{`Xác nhận thay đổi khối lượng khai báo của lô ? ( ${TotalWeightOfConsignment} kg => ${newWeight} kg )`}</p>
                </ModalBody>
                <ModalFooter>
                  <Button color="success" onClick={() => this.confirmAddWeight(newWeight)}>
                    Xác nhận
                  </Button>
                  <Button
                    color="secondary"
                    onClick={() => this.setState({ isShowModalAdditionalWeight: false, additionalWeightModel: {} })}
                  >
                    Đóng
                  </Button>
                </ModalFooter>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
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

  render() {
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
            {this.renderSelectTemplate()}
            {this.renderConfirmAdditionalWeightModal()}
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

const selector = formValueSelector('EditDriverPlan');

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
  //   const TractorTrailerId = state?.driverPlanStore?.data[0]?.TractorTrailer?.Id || null;
  const initialValues = {
    // TrunckingStatusId = "Chưa vận chuyển", check DB for more infomation
    // Cause DB of this will never changed by user, so it is fine.
    TrunckingStatusId: props?.defaultValue?.TrunckingStatusId ?? 9,
    EditableTravelFee: null,
    EditableTruckingFee: null,
    ...props.defaultValue,
    ContSealNo1: props.defaultValue?.ContSerialNo1?.SealNo,
    TransportCompanyId: props.defaultValue.TransportCompanyId ?? 1,
    GoodsTakingDate: props.defaultValue.GoodsTakingDate || props.defaultValue.DeliveryDate || null,
    CalculatingCategoryId: props?.defaultValue?.CalculatingCategoryId ?? CALCULATING_CATEGORY_NORMAL_TYPE_ID,
    groupcarsID:
      props.defaultValue.GroupCarsId !== null && props.defaultValue.GroupCarsId !== undefined
        ? props.defaultValue.GroupCarsId
        : props.defaultValue.TractorTrailer === undefined || props.defaultValue.TractorTrailer === null
        ? state.departmentStore?.departmentWithTractorTrailer[0]?.Id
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

    IsContainerList: !!props.defaultValue.IsContainerList,
    IsDeliveryWeightCalculating: utils.isTrue(props.defaultValue.IsDeliveryWeightCalculating),
    PackageQuantity: isNullOrEmpty(props.defaultValue.PackageQuantity) ? 0 : props.defaultValue.PackageQuantity,
    TractorFilter: utils.valueOrDefault(props.defaultValue.TractorFilter, false),
    OdometerIndex: formatNumberToReadableString(props?.defaultValue?.TractorTrailer?.OdometerIndex ?? null),
    DepartureDateJoiningTruckingPlan: null,
    Routes: props.defaultValue.Id ? [...props.defaultValue.Routes] : [{}],
    VesselNo: props?.defaultValue?.Consignment?.VesselNo ?? null,
    // EditableTruckingFee:
    //   props?.defaultValue?.EditableTruckingFee === null || props?.defaultValue?.EditableTruckingFee === undefined
    //     ? true
    //     : props?.defaultValue?.EditableTruckingFee,
    electronicTicket: props?.defaultValue?.ElectronicTicket,
    vehicleCategoryIdDefault: props?.defaultValue?.TractorTrailer?.VehicleCategory?.Id,
    isOverWriteNormValues: props?.defaultValue?.Id ? false : true,
    ReceiveWeightPerVehicle: props?.defaultValue?.Consignment?.VehicleWeight ?? 0,
    TotalWeightOfConsignment: props?.defaultValue?.Consignment?.TotalWeight ?? 0,
    CalculateByWeight: props?.defaultValue?.CalculateByWeight ?? 1,
    IsCheckValidateContNo: false,
    TruckingTypeId: props?.defaultValue?.Consignment?.TruckingTypeId ?? null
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
  const initialValues = getInitialValues(state, props);

  return {
    initialValues,
    isDeliveryWeight: isNull(initialValues?.DeliveryWeight) || initialValues?.DeliveryWeight === 0,
    allFormValues: getFormValues('EditDriverPlan')(state),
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
    formData: retrieveFormValues(state, 'EditDriverPlan'),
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
    calculatingCategories: reselectGetOptions(getCalculatingCategories)(state, 'Name'),
    allSettingInfos: state.settingInfoStore.dataSettings
  };
};

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    getStatusInfoOfDriverPlan: actionGetStatusInfoOfDriverPlan,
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
    getTypeRomooc: getTypeRomooc,
    actionGetCalculatingCategory: actionGetCalculatingCategory,
    getAllSettingInfo: getAllSettingInfo,
    getRouteAddessByPortCategory: getRouteAddessByPortCategory,
    actionUpdateTotalWeightConsignment
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

function validate(values) {
  const errors = {};
  if (values?.TruckingTypeId === TRUCKING_TYPE.RETAIL && values?.PackageQuantity < 1) {
    errors.PackageQuantity = 'Bạn phải nhập ít nhất 1 kiện';
  }
  // if (values.Routes?.length) {
  //   errors.Routes = [];
  //   values.Routes.forEach((route, index) => {
  //     if (route?.Distance && !route.StartingPointId) {
  //       errors.Routes.push({
  //         StartingPointId: 'Vui lòng chọn điểm đi'
  //       });
  //     }
  //     if (route?.Distance && !route.DestinationId) {
  //       errors.Routes.push({
  //         DestinationId: 'Vui lòng chọn điểm đến'
  //       });
  //     }
  //   });
  // }

  return errors;
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'EditDriverPlan',
    validate
    // destroyOnUnmount: false
  })(EditDriverPlan)
);
