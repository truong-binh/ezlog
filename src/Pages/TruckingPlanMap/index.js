import React, { Component } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import { connect } from 'react-redux';
import { Card, CardBody, Col, Modal, ModalBody, ModalHeader, Row } from 'reactstrap';
import {
  actionCreateDriverPlan,
  actionGetAllContainers,
  actionGetAllCustomersByType,
  actionGetCustomsClearanceCompletedByOrderManagementID,
  actionGetEmployeesByTransportCompanyID,
  actionsGetCarsInfo,
  actionsGetCarsLocation,
  createDriverPlanCostNew,
  getInteralVehicles,
  resetTruckingFees
} from 'actions';
import { actionGetDriverPlanByID } from 'actions/driverplan';
import { formatCarsNumber, numberOf } from 'commons/MathUtils';
import { getValue } from 'commons/SelectUtils';
import { combinePlateNo, convertValue, debounce, dispatchFunctionMap, retrieveFormValues } from 'commons/utils';
import { BTN_SAVE_AND_CONTINUE, CUSTOMER_TYPE, IS_PRIMARY_COMPANY } from 'const/common';
import httpClient from 'HttpClient';
import moment from 'moment';
import AddCar from 'Pages/DriverPlan/form/addcar';
import { DRIVER_PLAN_COST_FORM_NAME } from 'Pages/DriverPlanCostNew/components/DriverPlanCostForm';
import { change } from 'redux-form';
import Emitter from 'services/emitter';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import { toastError, toastInfo } from 'views/renderToast';

import EditDriverPlan from './Components/edit';
import MarkerWithInfoWindow from './Components/MarkerWithInfoWindow';
import SearchForm, { MAP_SEARCH_FORM } from './Components/SearchForm';

import 'leaflet/dist/leaflet.css';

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
      defaultValueNormalForm: {},
      isAddCar: false,
      transportId: '',
      carSelected: null
    };
    this.formValues = null;
    this.formState = null;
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
    } catch (e) {
      return;
    }

    Emitter.on('UPDATE_FORM_VALUES_OF_ADD_DRIVER_PLAN', (payload) => {
      this.formValues = payload.formValues;
      this.formState = payload.formState;
    });
  }

  onSearch = (customerId, tractorTrailerId, isReload = false) => {
    this.props
      .actionsGetCarsInfo(customerId, tractorTrailerId)
      .then(() => {
        let filterList = [];
        if (this.props?.listCars) {
          this.props.listCars.forEach((item) => {
            const plateNo = item.PlateNo ? item.PlateNo.replaceAll('.', '') : null;
            const cars = item.PrePlateNo && item.PlateNo ? `${item.PrePlateNo}-${formatCarsNumber(plateNo)}` : null;
            if (cars && /^[0-9]*$/.test(plateNo) && filterList.length < 99) {
              filterList.push(cars);
            }
          });
        } else {
          return [];
        }

        this.props
          .actionsGetCarsLocation(filterList.join(','))
          .then(() => {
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
          .catch(() => {
            this.toastError('Không có dữ liệu!');
          });
      })
      .catch(() => {
        this.toastError('Không có dữ liệu!');
      });
  };

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, '');
  };

  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, '');
  };

  onClickOpenUpdatingModal = (item) => {
    this.setState({ isOpenUpdateForm: true, carSelected: item });
  };

  onClickCloseUpdatingModal = () => {
    this.setState({ isOpenUpdateForm: false, carSelected: {} });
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

  onSubmitEdit = debounce((payload, type) => {
    let payloadData = this.convertFormValues(payload);
    payloadData.RentedBulkUnitPrice = payloadData.RentedTruckingFee;
    payloadData.RealTransportFeePrice = payloadData.TruckingFee;
    payloadData.ContractTransportFeePrice = payloadData.TruckingFee;
    // payloadData.TruckingFeeContract = payloadData.TruckingFee;
    payloadData.ContShellSerialNo = payloadData.ContShellSerialNo ? payloadData.ContShellSerialNo : null;
    payloadData.ContShellCategoryId = this.isObject(payload.ContShellCategoryId)
      ? payloadData.ContShellCategoryId
        ? payloadData.ContShellCategoryId.Id
        : null
      : payload.ContShellCategoryId;
    payloadData.CalculatingCategoryId = getValue(payloadData.CalculatingCategoryId);
    payloadData.CalculateByWeight = getValue(payloadData.CalculateByWeight);
    payloadData.TransformedSemiTrailerCategoryId = getValue(payloadData.TransformedSemiTrailerCategoryId);
    payloadData.DepartureDate = payloadData?.DepartureDateJoiningTruckingPlan ?? payloadData.DepartureDate;
    // call api
    let actionPromise = this.props.createDriverPlan(payloadData);
    payloadData.currentPage = this.state.currentPage;
    actionPromise.then((res) => {
      if (type === undefined) {
        this.onClickCloseUpdatingModal();
      } else if (type === BTN_SAVE_AND_CONTINUE) {
        this.props.change('EditDriverPlan', 'ContSerialNoId1', null);
        this.props.change('EditDriverPlan', 'ContSerialNoId2', null);
        // this.props.change('EditDriverPlan', 'TractorTrailerId', null);
        this.props.change('EditDriverPlan', 'EmployeeId', null);
        const defaultDateTime = moment();
        const newDateTime = defaultDateTime.format('YYYY-MM-DDTHH:mm:ss.SSS');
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
        const selectedImportationConsignmentTruckingTypeId = selectedImportationConsignment?.TruckingType?.Id;
        if (selectedImportationConsignmentTruckingTypeId === 2) {
          this.props.actionGetCustomsClearanceCompletedByOrderManagementID(consignmentId);
        }
      }
    });
  }, DEBOUNCE_TIME);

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
      DepartureDate: moment().format('YYYY-MM-DDTHH:mm:ss.SSS'),
      ReturnDate: moment().format('YYYY-MM-DDTHH:mm:ss'),
      TruckingDate: moment().format('YYYY-MM-DDTHH:mm:ss.SSS'),
      DeliveryDate: moment().format('YYYY-MM-DD'),
      TractorTrailerId: vehicleSelected?.Id ?? null,
      TransportCompanyId: IS_PRIMARY_COMPANY,
      VehicleCategoryId: vehicleSelected?.VehicleCategory?.Id ?? null,
      SemiTrailerId: vehicleSelected?.SemiTrailer?.Id ?? null,
      screenName: 'DriverPlan',
      EmployeeId: vehicleSelected?.EmployeeId ?? null,
      driverPhone: vehicleSelected?.Driver?.PhoneNumber ?? null,
      AssistantDriverId: vehicleSelected?.AssistantDriverId ?? null,
      assistantDriverPhone: vehicleSelected?.AssistantDriver?.PhoneNumber ?? null,
      TractorTrailer: vehicleSelected
    };

    return data;
  };

  onClickTractors = async (item) => {
    const data = await this.createNewDriverPlan(item);
    this.onClickOpenUpdatingModal(data);
  };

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

  onClickCloseAddCarModal = () => {
    this.setState({
      isAddCar: false
    });
  };

  onClickOpenAddCarModal = (transportId, fromScreen) => {
    let formData = this.convertFormValues(this.formValues);
    this.setState({
      isAddCar: true,
      // isEdit: false,
      modalUD: formData,
      formState: this.formState,
      transportId: transportId,
      fromScreen: fromScreen
    });
  };

  onSubmitAddCar = debounce((payload) => {
    payload.TransportCompanyId = getValue(payload.TransportCompanyId);
    payload.DriverFirstName = payload.DriverFirstName ? payload.DriverFirstName : null;
    payload.DriverLastName = payload.DriverLastName ? payload.DriverLastName : null;
    payload.DriverPhoneNumber = payload.DriverPhoneNumber ? payload.DriverPhoneNumber : null;
    this.props.createVehicleDriver(payload).then((res) => {
      const newCarId = res.action.payload.data.data?.Id;
      const newDriverId = res.action.payload.data.data?.Driver?.Id ?? null;
      const newAssistantDriverId = res.action.payload.data.data?.AssistantDriver?.Id ?? null;
      const newDriverPhoneNumber = res.action.payload.data.data?.Driver?.PhoneNumber ?? null;
      const newAssistantDriverPhoneNumber = res.action.payload.data.data?.AssistantDriver?.PhoneNumber ?? null;
      const notInputAssistantDriver = newDriverId && newAssistantDriverId && newAssistantDriverId === newDriverId;
      this.setState({ isOpenUpdateForm: true, isAddCar: false });
      const {
        TractorFilter,
        TransportCompanyId,
        groupcarsID,
        TruckingDate = moment().format('YYYY-MM-DDTHH:mm:ss.SSS')
      } = this.props.formData;
      const TransportCompanyIdValue = getValue(TransportCompanyId);
      const carFilters = {
        transportCompanyID: TransportCompanyIdValue,
        departmentsID: getValue(groupcarsID),
        truckingDate: TruckingDate
      };
      Promise.allSettled([
        this.props.getVehiclesByDepartment(carFilters, TractorFilter),
        this.props.getEmployeesByTransportCompanyID(TransportCompanyIdValue)
      ]).then((res1) => {
        this.props.change('EditDriverPlan', 'TractorTrailerId', newCarId);
        this.props.change('EditDriverPlan', 'EmployeeId', newDriverId);
        this.props.change('EditDriverPlan', 'driverPhone', newDriverPhoneNumber);
        this.props.change('EditDriverPlan', 'AssistantDriverId', notInputAssistantDriver ? null : newAssistantDriverId);
        this.props.change(
          'EditDriverPlan',
          'assistantDriverPhone',
          notInputAssistantDriver ? null : newAssistantDriverPhoneNumber
        );
      });
    });
  }, DEBOUNCE_TIME);

  renderAddCarModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isAddCar}
                toggle={() => this.onClickCloseAddCarModal()}
                className={'modal-primary modal-lg '}
              >
                <ModalHeader toggle={() => this.onClickCloseAddCarModal()}>Thêm xe</ModalHeader>
                <ModalBody>
                  <AddCar
                    transportId={this.state.transportId}
                    onSubmitEdit={(payload) => this.onSubmitAddCar(payload)}
                    onCloseModal={() => this.onClickCloseAddCarModal()}
                    fromScreen={this.state.fromScreen}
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
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isOpenUpdateForm}
                toggle={() => this.onClickCloseUpdatingModal()}
                className={'modal-primary modal-lg driver-plan-modal'}
              >
                <ModalHeader toggle={() => this.onClickCloseUpdatingModal()}>Điều xe</ModalHeader>
                <ModalBody>
                  <EditDriverPlan
                    // defaultValue={this.state.modalUD}
                    defaultValue={this.state.carSelected}
                    formState={this.state.formState}
                    onSubmitEdit={this.onSubmitEdit}
                    onCloseModal={() => this.onClickCloseUpdatingModal()}
                    onClickAddCar={(transportId, fromScreen) => this.onClickOpenAddCarModal(transportId, fromScreen)}
                    editType={'create'}
                    screenType={'EditDriverPlan'}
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
              {this.renderAddCarModal()}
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
    addingFormData,
    importationConsignments: state.orderManagementStore.input.data
  };
};

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    createDriverPlanCostNew,
    createDriverPlan: actionCreateDriverPlan,
    actionsGetCarsLocation,
    actionsGetCarsInfo,
    actionGetAllCustomersByType,
    getInteralVehicles,
    change,
    actionGetDriverPlanByID,
    actionGetCustomsClearanceCompletedByOrderManagementID,
    resetTruckingFees,
    actionGetAllContainers,
    getEmployeesByTransportCompanyID: actionGetEmployeesByTransportCompanyID
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(ReactGoogleMaps);
