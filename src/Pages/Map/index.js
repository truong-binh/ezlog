import React, { Component } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import { connect } from 'react-redux';
import { Card, CardBody, Col, Modal, ModalBody, ModalHeader, Row } from 'reactstrap';
import {
  actionFiltersCarByDepartment,
  actionGetAllContainers,
  actionGetAllCustomersByType,
  actionGetCustomsClearanceCompletedByOrderManagementID,
  actionGetEmployeesByTransportCompanyID,
  actionsGetCarsInfo,
  actionsGetCarsLocation,
  actionUpdateDriverPlan,
  createDriverPlanCostNew,
  getInteralVehicles,
  resetTruckingFees,
  setCloseDriverPlanCostAddingModal,
  setCloseDriverPlanCostNormalModal,
  setOpenDriverPlanCostAddingModal,
  setOpenDriverPlanCostNormalModal,
  setOpenTemplateModal,
  updateDriverPlanCostNew
} from 'actions';
import { actionGetDriverPlanByID, actionGetDriverPlanByIDV2 } from 'actions/driverplan';
import { formatCarsNumber, formatNumberToReadableString, numberOf } from 'commons/MathUtils';
import { getValue } from 'commons/SelectUtils';
import { combinePlateNo, convertValue, dispatchFunctionMap } from 'commons/utils';
import { isNull, retrieveFormValues } from 'commons/utils';
import { debounce } from 'commons/utils';
import { BTN_SAVE_AND_CONTINUE, CUSTOMER_TYPE, DRIVER_PLAN_STATUSES } from 'const/common';
import httpClient from 'HttpClient';
import moment from 'moment';
import { DRIVER_PLAN_COST_FORM_NAME } from 'Pages/DriverPlanCostNew/components/DriverPlanCostForm';
import { NUMBER_FIELDS_COMMON, NUMBER_FIELDS_DETAIL } from 'Pages/DriverPlanCostNew/components/DriverPlanCostList';
import { initialValuesAddingForm } from 'Pages/DriverPlanCostNew/components/DriverPlanCostListSearch';
import { MAPPING_FIELD_VALUES } from 'Pages/DriverPlanCostNew/components/TemplateForm';
import DriverPlanCostFormContainer from 'Pages/DriverPlanCostNew/containers/DriverPlanCostFormContainer';
import { change } from 'redux-form';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import { toastError, toastInfo } from 'views/renderToast';

import EditDriverPlanForm from './Components/EditForm';
import MarkerWithInfoWindow from './Components/MarkerWithInfoWindow';
import SearchForm from './Components/SearchForm';
import { MAP_SEARCH_FORM } from './Components/SearchForm';

import 'leaflet/dist/leaflet.css';
function formatData(data, fields, func) {
  if (!data) return data;
  if (Array.isArray(data) && func) {
    // process data for array
    data.forEach((item) => {
      fields.forEach((field) => (item[field] = func(item[field])));
    });
    return data;
  } else if (typeof data === 'object' && func) {
    // process data for object
    fields.forEach((field) => (data[field] = func(data[field])));
    return data;
  }
}
const listFields = [
  'DepartureDate',
  'ReturnDate',
  'TruckingDate',
  'StartingPointId',
  'Distance',
  'TrunckingStatusId',
  'ReceiveStatusId'
];
const listFees = [
  'MealAllowance',
  'LawFee',
  'TicketFee',
  'WashFee',
  'IncurredFee',
  'OtherFee',
  'TravelAllowance',
  'StandardOil',
  'OilPrice',
  'OilMoney'
];
const DEBOUNCE_TIME = 750;

class ReactGoogleMaps extends Component {
  constructor(props) {
    super(props);
    this.state = {
      defaultZoom: 10,
      defaultCenter: [21.0313809, 105.7801173],
      listLocation: [],
      isOpenUpdateForm: false,
      modalData: {},
      defaultValueNormalForm: {}
    };
    this.mapRef = React.createRef();
  }

  componentDidMount() {
    this.props.actionGetAllCustomersByType(CUSTOMER_TYPE.CUSTOMER);
    this.props.getInteralVehicles();
    this.props.actionGetAllContainers();
    this.onClickSearch();
    try {
      setInterval(async () => {
        this.onClickSearch(true);
      }, 180000);
    } catch (e) {}
  }

  onSearch = (customerId, tractorTrailerId, isReload = false) => {
    this.props
      .actionsGetCarsInfo(customerId, tractorTrailerId)
      .then((res) => {
        const filterList = [];
        const listCars = this.props.listCars
          ? this.props.listCars.map((item) => {
              const plateNo = item.PlateNo ? item.PlateNo.replaceAll('.', '') : null;
              const cars = item.PrePlateNo && item.PlateNo ? `${item.PrePlateNo}-${formatCarsNumber(plateNo)}` : null;
              if (cars && /^[0-9]*$/.test(plateNo) && filterList.length < 99) {
                filterList.push(cars);
              }
              return;
            })
          : [];

        this.props
          .actionsGetCarsLocation(filterList.join(','))
          .then((res) => {
            const listLocation = this.props.listPosition?.map((pos) => {
              let result = {};
              this.props.listCars.forEach((cars) => {
                const carsNo =
                  cars.PrePlateNo && cars.PlateNo ? `${cars.PrePlateNo}-${formatCarsNumber(cars.PlateNo)}` : null;
                if (pos.Numberplate === carsNo) {
                  result = cars;
                  return;
                }
              });
              return { ...result, ...pos };
            });
            this.setState({ listLocation: listLocation });
            if (!isReload) this.mapRef.current.flyTo(this.cal(listLocation), 10);
          })
          .catch((err) => {
            this.toastError('Không có dữ liệu!');
          });
      })
      .catch((err) => {
        this.toastError('Không có dữ liệu!');
      });
  };

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, '');
  };

  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, '');
  };

  onClickCloseDriverPlanCostAddingModal = () => {
    this.props.setCloseDriverPlanCostAddingModal();
    this.onClickCloseUpdatingModal();
  };

  updateInfo = (updatedInfo) => {
    const { isOpenAddDriverCostModal, isOpenUpdateModal } = this.props;
    let screen = null;
    if (isOpenAddDriverCostModal) {
      screen = 'DriverPlanCostForm';
    } else if (isOpenUpdateModal) {
      screen = 'EditDriverPlan';
    }
    if (screen) {
      Object.keys(updatedInfo).forEach((field) => this.props.change(screen, field, updatedInfo[field]));
    }
  };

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
      'DestinationId'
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

  onChangeDriverPlanCodes = (item) => {
    listFields.forEach((el) => {
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, el, item[el]);
    });
    listFees.forEach((el) => {
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, el, formatNumberToReadableString(item[el]));
    });
  };

  onHandleSubmitAddDriverPlanCost = (values, buttonType) => {
    const payload = this.getAddingPayload(values);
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

  resetFieldsToContinue() {
    const RESET_FIELDS = [
      'MealAllowance',
      'LawFee',
      'TicketFee',
      'WashFee',
      'IncurredFee',
      'OtherFee',
      'TravelAllowance',
      'StandardOil',
      'OilPrice',
      'OilMoney',
      'ReceiveStatusId',
      // 'Note',
      'Distance',
      'ProfitRate'
    ];
    RESET_FIELDS.forEach((field) => this.props.change(DRIVER_PLAN_COST_FORM_NAME, field, null));
    // this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'TruckingPlanGroup', [{ TruckingTypeId: 1, IsContainerList: false }]);
    this.props.change(DRIVER_PLAN_COST_FORM_NAME, 'TrunckingStatusId', DRIVER_PLAN_STATUSES.NOT_TRANSPORT);
    this.props.change(
      DRIVER_PLAN_COST_FORM_NAME,
      'StartingPointId',
      this.props.addingFormData.TransportCompanyId.StartingPoint
    );
    const DATE_FIELD = {
      DepartureDate: moment().format('YYYY-MM-DDTHH:mm:ss.SSS'),
      ReturnDate: moment().format('YYYY-MM-DDTHH:mm:ss'),
      TruckingDate: moment().format('YYYY-MM-DDTHH:mm:ss.SSS'),
      DeliveryDate: moment().format('YYYY-MM-DD')
    };
    Object.keys(DATE_FIELD).forEach((field) => {
      this.props.change(DRIVER_PLAN_COST_FORM_NAME, field, DATE_FIELD[`${field}`]);
    });
  }

  updateVehicleAndEmployeeOptions() {
    const {
      addingFormData: {
        JoiningTruckingPlanId,
        TransportCompanyId,
        GroupCarsId,
        // TruckingDate = moment().format('YYYY-MM-DD'),
        DepartureDate
      }
    } = this.props;
    const TransportCompanyIdValue = getValue(TransportCompanyId);
    const carFilters = {
      transportCompanyID: TransportCompanyIdValue,
      departmentsID: getValue(GroupCarsId),
      truckingDate: DepartureDate?.slice(0, 10) ?? moment().format('YYYY-MM-DD')
    };
    const filterUsedVehicled = !isNull(JoiningTruckingPlanId);
    return Promise.allSettled([
      this.props.getVehiclesByDepartment(carFilters, filterUsedVehicled),
      this.props.getEmployeesByTransportCompanyID(TransportCompanyIdValue)
    ]);
  }

  refetchContainersFollowConsignment(payload) {
    const { ConsignmentId } = payload;
    if (ConsignmentId) this.props.actionGetCustomsClearanceCompletedByOrderManagementID(ConsignmentId);
    this.updateVehicleAndEmployeeOptions();
  }

  afterCreateOrEdit = (buttonType, payload) => {
    this.onClickSearch();
    this.toastSuccess();
    if (buttonType === BTN_SAVE_AND_CONTINUE) {
      this.resetFieldsToContinue();
      this.refetchContainersFollowConsignment(payload);
    } else {
      this.onClickCloseDriverPlanCostAddingModal();
      this.onClickCloseUpdatingModal();
    }
  };

  onClickOpenUpdatingModal = () => {
    this.setState({ isOpenUpdateForm: true });
  };

  onClickCloseUpdatingModal = () => {
    this.setState({ isOpenUpdateForm: false });
  };

  onClickCloseNormalDirverPlan = () => {
    this.props.setCloseDriverPlanCostNormalModal();
  };

  isObject(val) {
    if (val === null || val === undefined) {
      return false;
    }
    return typeof val === 'object';
  }

  convertFormValues(values) {
    const payload = { ...values };
    const SELECT_FIELDS = [
      'AssistantDriverId',
      'ConsignmentId',
      'ContSerialNoId1',
      'ContSerialNoId2',
      'FullContCategoryId1',
      'FullContCategoryId2',
      'EmployeeId',
      'SemiTrailerId',
      'TractorTrailerId',
      'groupcarsID',
      'TransportCompanyId',
      'ReceiveStatusId',
      'JoiningTruckingPlanId'
    ];
    convertValue(values, payload, SELECT_FIELDS, getValue);
    const NUMBER_FIELDS = [
      'ScaledOverallReceiveWeight',
      'ScaledOverallDeliveryWeight',
      'NetWeight',
      'DeliveryWeight',
      'ReceiveWeight',
      'PackageQuantity',
      'TrunckingStatusId',
      'TruckingFee',
      'RentedTruckingFee',
      'TravelAllowance',
      'StandardOil',
      'OverTime',
      'OverTimePrice',
      'OverTimeMoney',
      'OdometerIndex',
      'ContractTransportFeePrice',
      'TruckingFeeContract',
      'RealTransportFeePrice',
      'RentedBulkUnitPrice',
      'TicketFee'
    ];
    convertValue(values, payload, NUMBER_FIELDS, numberOf);

    /* 2020/07/15 LyLV Update TruckingFee START */
    payload.Routes = payload.Routes.map((route) => ({
      ...route,
      StartingPointId: getValue(route.StartingPointId),
      DestinationId: getValue(route.DestinationId),
      Distance: getValue(route.Distance),
      IsLoad: getValue(route.IsLoad) ?? false
    }));
    payload.ScreenSetting = this.props.originalSettings;
    /* 2020/07/15 LyLV Update TruckingFee END */

    return payload;
  }

  onSubmitEditNormalForm = debounce((payload, type) => {
    let payloadData = this.convertFormValues(payload);
    payloadData.RentedBulkUnitPrice = payloadData.RentedTruckingFee;
    payloadData.RealTransportFeePrice = payloadData.TruckingFee;
    payloadData.ContractTransportFeePrice = payloadData.TruckingFee;
    payloadData.TruckingFeeContract = payloadData.TruckingFee;
    payloadData.ContShellSerialNo = payloadData.ContShellSerialNo ? payloadData.ContShellSerialNo : null;
    payloadData.ContShellCategoryId = this.isObject(payload.ContShellCategoryId)
      ? payloadData.ContShellCategoryId
        ? payloadData.ContShellCategoryId.Id
        : null
      : payload.ContShellCategoryId;
    payloadData.CalculateByWeight = getValue(payloadData.CalculateByWeight);
    payloadData.TransformedSemiTrailerCategoryId = getValue(payloadData.TransformedSemiTrailerCategoryId);
    payloadData.DepartureDate = payloadData?.DepartureDateJoiningTruckingPlan ?? payloadData.DepartureDate;
    // call api
    let actionPromise = null;
    payloadData.currentPage = this.state.currentPage;
    payloadData.Id = payloadData.idOld;
    actionPromise = this.props.actionUpdateDriverPlan(payloadData);

    actionPromise
      .then((res) => {
        if (type === undefined) {
          this.toastSuccess();
          this.onClickCloseNormalDirverPlan();
          this.onClickCloseUpdatingModal();
        } else if (type === BTN_SAVE_AND_CONTINUE) {
          this.props.change('EditDriverPlan', 'ContSerialNoId1', null);
          this.props.change('EditDriverPlan', 'ContSerialNoId2', null);
          this.props.change('EditDriverPlan', 'EmployeeId', null);
          const defaultDateTime = moment();
          const newDateTime = defaultDateTime.format('YYYY-MM-DDTHH:mm:ss');
          const newDate = defaultDateTime.format('YYYY-MM-DD');
          const RENEW_TIME_FIELDS = {
            DepartureDate: moment().format('YYYY-MM-DDTHH:mm:ss.SSS'),
            ReturnDate: newDateTime,
            TruckingDate: newDateTime,
            DeliveryDate: newDate
          };
          Object.keys(RENEW_TIME_FIELDS).forEach((key) => {
            this.props.change('EditDriverPlan', key, RENEW_TIME_FIELDS[key]);
          });
          this.props.resetTruckingFees();
          const consignmentId = payloadData.ConsignmentId;
          const importationConsignments = this.props.importationConsignments;
          const selectedImportationConsignment = importationConsignments.find(
            (consignment) => consignment.Id === consignmentId
          );
          const selectedImportationConsignmentTruckingTypeId = selectedImportationConsignment.TruckingType.Id;
          if (selectedImportationConsignmentTruckingTypeId === 2) {
            this.props.actionGetCustomsClearanceCompletedByOrderManagementID(consignmentId);
          }
        }
      })
      .catch((e) => this.toastError());
  }, DEBOUNCE_TIME);

  onClickOpenDriverPlanCostAddingModal = (value) => {
    console.log('🚀 ~ file: index.js ~ line 501 ~ ReactGoogleMaps ~ value', value);
    const id = value.CoordinatingId ?? value.Id;
    if (value.CoordinatingId === null) {
      this.props.actionGetDriverPlanByID(id).then((res) => {
        this.setState({ defaultValueNormalForm: this.props.driverPlan ?? {} });
        this.props.setOpenDriverPlanCostNormalModal(value);
      });
    } else {
      this.props.actionGetDriverPlanByIDV2(id).then((res) => {
        const driverPlan = this.props.driverPlan;
        if (driverPlan) {
          const data = {
            ...initialValuesAddingForm,
            ...driverPlan,
            HasTruckingPlan: driverPlan.HasTruckingPlan,
            screenName: 'Map'
          };
          const payload = this.processDataPreEdit(data);
          this.props.setOpenDriverPlanCostAddingModal(payload);
        }
      });
    }
  };

  createNewDriverPlan = async (value) => {
    const cars = await httpClient
      .get('/tractortrailerinfo/getTractorTrailerByTransportCompanyId?transportCompanyId=1')
      .then((res) => {
        const data = res?.data?.data ?? [];
        return data;
      })
      .catch(() => []);
    const vehicleSelected = cars.find((el) => combinePlateNo(el) === value.Numberplate);
    const data = {
      ...initialValuesAddingForm,
      HasTruckingPlan: value.HasTruckingPlan,
      TractorTrailerId: vehicleSelected?.Id ?? null,
      TransportCompanyId: 1,
      VehicleCategoryId: vehicleSelected?.VehicleCategory?.Id ?? null,
      SemiTrailerId: vehicleSelected?.SemiTrailer?.Id ?? null,
      screenName: 'Map',
      EmployeeId: vehicleSelected?.EmployeeId ?? null,
      driverPhone: vehicleSelected?.Driver?.PhoneNumber ?? null,
      AssistantDriverId: vehicleSelected?.AssistantDriverId ?? null,
      assistantDriverPhone: vehicleSelected?.AssistantDriver?.PhoneNumber ?? null
    };

    const payload = this.processDataPreEdit(data);
    this.props.setOpenDriverPlanCostAddingModal(payload);
  };

  onClickTractors = (item) => {
    if (item.HasTruckingPlan) {
      const modalData = { TruckingPlans: item.TruckingPlans ?? [], carInfo: item };
      this.setState({ modalData: modalData });
      this.onClickOpenUpdatingModal();
    } else {
      this.createNewDriverPlan(item);
    }
  };

  processDataPreEdit(item) {
    if (!item?.Id) return item;
    const Distance = item.TruckingPlanGroups.map((plan) => plan.Routes[0]?.Distance);
    const TotalDistance = Distance.reduce((sum, dis) => sum + dis, 0);
    let commonInfo = item.TruckingPlanGroups[0];
    let TruckingPlanGroup = item?.TruckingPlanGroups;
    TruckingPlanGroup = formatData(TruckingPlanGroup, NUMBER_FIELDS_DETAIL, formatNumberToReadableString);
    TruckingPlanGroup.forEach((plan) => {
      plan.CustomerId = plan.Consignment.CustomerId;
      plan.ConsignmentId = {
        value: plan.ConsignmentId,
        label: plan?.Consignment?.ConsignmentCode
      };
      plan.TruckingTypeId = plan?.Consignment?.TruckingTypeId;
      plan.GoodsCategoryId = plan?.Consignment?.GoodsCategoryId;
      plan.WastageRate = plan?.Consignment?.WastageRate;
      plan.Distance = formatNumberToReadableString(plan?.Routes[0]?.Distance);
    });
    let editForm = {
      ...commonInfo,
      TruckingPlanGroup,
      Distance: formatNumberToReadableString(TotalDistance),
      VehicleCategoryId: commonInfo?.TractorTrailer?.VehicleCategory?.Id
    };
    editForm = formatData(editForm, NUMBER_FIELDS_COMMON, formatNumberToReadableString);

    return editForm;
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
        ? MAPPING_FIELD_VALUES[field]?.name[0] ?? null
        : MAPPING_FIELD_VALUES[field]?.name;
      const formFieldFunc = MAPPING_FIELD_VALUES[field].func;
      defaultValue[field] = formFieldFunc(values[formField]);
    });
    defaultValue['FromPlaceId'] = getValue(values?.Routes?.[0].StartingPointId ?? null);
    defaultValue['ToPlaceId'] = getValue(values?.Routes?.[0].DestinationId ?? null);
    defaultValue['Name'] = values.TemplateId?.Name ?? '';
    defaultValue['Code'] = values.TemplateId?.Code ?? '';
    defaultValue['Abbr'] = values.TemplateId?.Abbr ?? '';
    return defaultValue;
  }

  onClickItem = (item) => {
    const defaultCenter = item ? [item.Lt, item.Ln] : this.state.defaultCenter;
    this.setState({ defaultCenter: defaultCenter, defaultZoom: 12 });
    this.mapRef.current.flyTo(defaultCenter, 17);
  };

  onClickSearch = (isReload = false) => {
    const CarsNo = this.props.searchFormData?.CarsNo ? this.props.searchFormData.CarsNo.map((item) => item.value) : [];
    const Customers = this.props.searchFormData?.Customers
      ? this.props.searchFormData.Customers.map((item) => item.value)
      : [];
    const customerId = Customers.join(',');
    const tractorTrailerId = CarsNo.join(',');
    this.onSearch(customerId, tractorTrailerId, isReload);
  };

  renderDriverPlanAddingModal() {
    const { isOpenAddDriverCostModal, addingDriverPlan } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop='static'
                isOpen={isOpenAddDriverCostModal}
                toggle={() => this.onClickCloseDriverPlanCostAddingModal()}
                className={'modal-primary modal-lg driver-plan-modal'}
              >
                <ModalHeader toggle={() => this.onClickCloseDriverPlanCostAddingModal()}>
                  {addingDriverPlan?.Id ? 'Cập nhật điều xe ghép' : 'Thêm điều xe ghép'}
                </ModalHeader>
                <ModalBody>
                  <DriverPlanCostFormContainer
                    onCloseModal={this.onClickCloseDriverPlanCostAddingModal}
                    onHandleSubmit={this.onHandleSubmitAddDriverPlanCost}
                    onOpenTemplateModal={this.onClickOpenTemplateModal}
                    consignmentGoodTypes={this.props.consignmentGoodTypes}
                    onChangeDriverPlanCodes={this.onChangeDriverPlanCodes}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderDriverPlanUpdateModal() {
    const { isOpenAddDriverCostModal, addingDriverPlan, isOpenAddDriverNormalModal, normalDriverPlan } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop='static'
                isOpen={this.state.isOpenUpdateForm}
                toggle={() => this.onClickCloseUpdatingModal()}
                className={'modal-primary modal-lg driver-plan-modal'}
              >
                <ModalHeader toggle={() => this.onClickCloseUpdatingModal()}>Chọn chuyến xe</ModalHeader>
                <ModalBody>
                  <EditDriverPlanForm
                    onCloseModal={this.onClickCloseUpdatingModal}
                    onClickOpenTemplateModal={this.onClickOpenTemplateModal}
                    onClickCloseDriverPlanCostAddingModal={this.onClickCloseDriverPlanCostAddingModal}
                    onHandleSubmitAddDriverPlanCost={this.onHandleSubmitAddDriverPlanCost}
                    onClickOpenDriverPlanCostAddingModal={this.onClickOpenDriverPlanCostAddingModal}
                    onChangeDriverPlanCodes={this.onChangeDriverPlanCodes}
                    onClickCloseNormalDirverPlan={this.onClickCloseNormalDirverPlan}
                    onSubmitEditNormalForm={this.onSubmitEditNormalForm}
                    createNewDriverPlan={this.createNewDriverPlan}
                    consignmentGoodTypes={this.props.consignmentGoodTypes}
                    isOpenAddDriverCostModal={isOpenAddDriverCostModal}
                    isOpenAddDriverNormalModal={isOpenAddDriverNormalModal}
                    normalDriverPlan={normalDriverPlan}
                    defaultValueNormalForm={this.state.defaultValueNormalForm}
                    modalData={this.state.modalData}
                    loading={this.props.loading}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  cal(listLocation) {
    if (listLocation.length === 0) return [21.0313809, 105.7801173];
    let ln = 0;
    let lt = 0;
    listLocation.forEach((item) => {
      ln += item.Ln;
      lt += item.Lt;
    });
    return [lt / listLocation.length, ln / listLocation.length];
  }

  render() {
    return (
      <div className="animated fadeIn">
        <Card>
          <CardBody>
            <OverlayWrapper active={this.state.loading || this.props.loading}>
              <Row>
                <Col lg={9} md={9} sm={9}>
                  <MapContainer
                    whenCreated={(mapInstance) => {
                      this.mapRef.current = mapInstance;
                    }}
                    className="markercluster-map"
                    center={this.state.defaultCenter}
                    zoom={this.state.defaultZoom}
                    maxZoom={18}
                    style={{ height: `850px`, width: '100%' }}
                  >
                    <TileLayer
                      url={`https://mt0.google.com/vt/x={x}&y={y}&z={z}&hl=vi`}
                      attribution='&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors'
                    />
                    {this.state.listLocation.map((item, index) => {
                      return (
                        <MarkerWithInfoWindow
                          key={index.toString()}
                          location={item}
                          onClickMarkers={this.onClickTractors}
                        />
                      );
                    })}
                  </MapContainer>
                </Col>
                <Col lg={3} md={3} sm={3}>
                  <SearchForm
                    listPosition={this.state.listLocation}
                    onClickItem={this.onClickItem}
                    customers={this.props.customers}
                    onClickSearch={this.onClickSearch}
                  />
                </Col>
              </Row>
              {this.renderDriverPlanAddingModal()}
              {this.renderDriverPlanUpdateModal()}
            </OverlayWrapper>
          </CardBody>
        </Card>
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  const searchFormData = retrieveFormValues(state, MAP_SEARCH_FORM);
  const addingFormData = retrieveFormValues(state, DRIVER_PLAN_COST_FORM_NAME);
  return {
    ...state.driverPlanCostStore,
    listPosition: state.mapStore.listPosition,
    listCars: state.mapStore.listCars,
    customers: state.customerStore.allCustomersByType.data,
    allCars: state.vehicleInfoStore.allData.data,
    loading: state.mapStore.isLoading || state.driverPlanStore.isLoading,
    searchFormData,
    driverPlan: state.driverPlanStore.inputDetail.data,
    alertMessage: state.driverPlanCostStore.alertMessage || state.driverPlanStore.msg,
    addingFormData
  };
};

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    setCloseDriverPlanCostAddingModal,
    createDriverPlanCostNew,
    setOpenTemplateModal,
    setOpenDriverPlanCostAddingModal,
    updateDriverPlanCostNew,
    actionsGetCarsLocation,
    actionsGetCarsInfo,
    actionGetAllCustomersByType,
    getInteralVehicles,
    change,
    actionGetDriverPlanByID,
    actionGetDriverPlanByIDV2,
    setOpenDriverPlanCostNormalModal,
    setCloseDriverPlanCostNormalModal,
    actionGetCustomsClearanceCompletedByOrderManagementID,
    resetTruckingFees,
    actionUpdateDriverPlan,
    actionGetAllContainers,
    getVehiclesByDepartment: actionFiltersCarByDepartment,
    getEmployeesByTransportCompanyID: actionGetEmployeesByTransportCompanyID
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(ReactGoogleMaps);
