import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import {
  Col,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Modal,
  ModalBody,
  ModalHeader,
  Row
} from 'reactstrap';
import { fetchDispathedDriverPlans } from 'actions';
import { setContInfo } from 'actions/driverplan';
import { actionGetTransportCustomer } from 'actions/transportCompanyInfo';
import {
  actionGetAllVehiclesByCompany,
  actionGetVehiclesByTransportCompany
} from 'actions/vehicleInfoManagementActions';
import { Button, Tooltip } from 'antd';
import { getObject, getValue, normalizeToOptions } from 'commons/SelectUtils';
import {
  composeContInfo,
  dispatchFunctionMap,
  getTransportCompanyDisplayname,
  isNull,
  isNullOrEmpty,
  retrieveFormValues
} from 'commons/utils';
import { TRUCKING_TYPE } from 'const/common';
import dayjs from 'dayjs';
import { get } from 'lodash';
import moment from 'moment';
import AddInputCont from 'Pages/DriverPlan/formModalInputCont/form';
import { change, Field } from 'redux-form';
import DateTimeField from 'views/CustomInput/DateTimeField';
import { renderField, SearchableSelectInput } from 'views/FormComponent/CustomInput';

import { FORM_NAME } from './FastDispatcherForm';
import { getTotalContNumber, isReachMaximum } from './FastDispatcherUtils';

const FullContCategoryId1Default = 1;
class VehicleContGroups extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      transportCompanyNames: [],
      contInfos: []
    };
  }

  componentDidMount = () => {
    this.props.actionGetTransportCustomer();
    const truckingDate = moment().format('YYYY-MM-DD');
    this.props.fetchDispathedDriverPlans({ truckingDate });
  };

  // INPUT CONT MODAL START ↓↓↓↓↓↓
  onHandleSubmitInputContNo(payload) {
    const FullContSerialNo1 = payload.FullContSerialNo1;
    const FullContSerialNo2 = payload.FullContSerialNo2;
    const FullContCategoryId1 = payload.FullContCategoryId1;
    const FullContCategoryId2 = payload.FullContCategoryId2;
    const FullContCategoryId1Value = getValue(FullContCategoryId1);
    const FullContCategoryId2Value = getValue(FullContCategoryId2);

    this.props.change(FORM_NAME, `${this.state.fieldUpdate}.FullContSerialNo1`, FullContSerialNo1);
    this.props.change(FORM_NAME, `${this.state.fieldUpdate}.FullContSerialNo2`, FullContSerialNo2);
    this.props.change(FORM_NAME, `${this.state.fieldUpdate}.FullContCategoryId1`, FullContCategoryId1Value);
    this.props.change(FORM_NAME, `${this.state.fieldUpdate}.FullContCategoryId2`, FullContCategoryId2Value);
    const contInfo = composeContInfo(
      FullContSerialNo1,
      FullContCategoryId1,
      FullContSerialNo2,
      FullContCategoryId2,
      this.props.contCategories
    );
    const newContInfos = [...this.props.contInfos];
    newContInfos.splice(this.state.indexForUpdate, 1, contInfo);
    this.props.setContInfo(newContInfos);
    this.handleCloseModal();
    // this.props.clearJoiningTruckingPlanId(this.state.indexForUpdate);
  }

  handleOpenModal(index, field) {
    const formData = this.props.formData;
    const modalData = {
      FullContSerialNo1: get(formData, `${field}.FullContSerialNo1`),
      FullContSerialNo2: get(formData, `${field}.FullContSerialNo2`),
      FullContCategoryId1: get(formData, `${field}.FullContCategoryId1`),
      FullContCategoryId2: get(formData, `${field}.FullContCategoryId2`)
    };
    this.setState({
      isShowModal: true,
      modalUD: modalData,
      indexForUpdate: index,
      fieldUpdate: field
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false,
      modalUD: {},
      indexForUpdate: -1,
      fieldUpdate: ''
    });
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
                  {'Nhập số cont'}
                </ModalHeader>
                <ModalBody>
                  <AddInputCont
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

  onChangeTransportCompany = (e, index) => {
    const id = e?.value ? e.value : null;
    if (id) this.props.actionGetVehiclesByTransportCompany(id);
    this.props.clearJoiningTruckingPlanId(index);
  };
  // INPUT CONT MODAL END ↑↑↑↑↑↑

  onChangeTractorTrailer(tractorTrailer, index) {
    const carObject = getObject(tractorTrailer, this.props.cars);
    let transportCompanyName = '';
    if (!isNull(carObject)) {
      const transportCompanyId = carObject.TransportCompanyId;
      const departmentId = carObject.DepartmentId;
      transportCompanyName = getTransportCompanyDisplayname(
        transportCompanyId,
        this.props.transportCompanies,
        departmentId,
        this.props.departments
      );
    }
    const newTransportCompanyNames = [...this.state.transportCompanyNames];
    newTransportCompanyNames.splice(index, 1, transportCompanyName);
    this.setState({
      transportCompanyNames: newTransportCompanyNames
    });
    this.props.clearJoiningTruckingPlanId(index);
  }

  isLastFieldFulFilled(fields, formData) {
    let lastField = null;
    //find last field
    fields.forEach((field, index) => {
      if (index === fields.length - 1) {
        lastField = field;
      }
    });
    const TractorTrailerId = get(formData, `${lastField}.TractorTrailerId`);
    const contInfo = get(formData, `${lastField}.FullContCategoryId1`);
    const TripNumbers = get(formData, `${lastField}.TripNumbers`);
    const TractorTrailerIdIsFulFilled = !isNullOrEmpty(TractorTrailerId);
    const contInfoIsFulFilled = !isNullOrEmpty(contInfo);
    const TripNumbersIsFulFilled = !isNullOrEmpty(TripNumbers);
    const result = TractorTrailerIdIsFulFilled && (contInfoIsFulFilled || TripNumbersIsFulFilled);
    return result;
  }

  componentWillReceiveProps(nextProps) {
    const { fields } = nextProps;
    const { ContQuantity, VehicleContGroups, TruckingTypeId } = nextProps.formData;
    const lastFieldIsFulFilled = this.isLastFieldFulFilled(fields, nextProps.formData);
    const overMaximum = isReachMaximum(nextProps.formData);
    if (lastFieldIsFulFilled && !overMaximum) {
      fields.push({});
      let currentVehicleContGroups = nextProps.formData.VehicleContGroups;
      if (isNull(currentVehicleContGroups)) {
        currentVehicleContGroups = [];
      }
      const newVehicleContGroups = [...currentVehicleContGroups];
      const itemTheLast = newVehicleContGroups[newVehicleContGroups?.length - 1];
      const contInfo = composeContInfo(
        null,
        itemTheLast?.FullContCategoryId1 ?? null,
        null,
        itemTheLast?.FullContCategoryId2 ?? null,
        this.props.contCategories
      );
      const newContInfos = [...this.props.contInfos];
      newContInfos.push(contInfo);
      this.props.setContInfo(newContInfos);

      const newVehicleContGroup = {
        TruckingDate: dayjs().format('YYYY-MM-DDTHHmmss'),
        routes: JSON.parse(JSON.stringify(nextProps.formData.Routes)),
        FullContCategoryId1: itemTheLast?.FullContCategoryId1 ?? null
        // FullContCategoryId2: itemTheLast?.FullContCategoryId2 ?? null
      };
      newVehicleContGroups.push(newVehicleContGroup);
      nextProps.change(FORM_NAME, 'VehicleContGroups', newVehicleContGroups);
    }
    if (ContQuantity < VehicleContGroups.length && TruckingTypeId === 2) {
      const newVehicleContGroups = [...VehicleContGroups];
      newVehicleContGroups.splice(ContQuantity);
      nextProps.change(FORM_NAME, 'VehicleContGroups', newVehicleContGroups);
    }
    if (ContQuantity !== 0 && VehicleContGroups.length === 0) {
      const newVehicleContGroups = [
        { TruckingDate: dayjs().format('YYYY-MM-DDTHHmmss'), FullContCategoryId1: FullContCategoryId1Default }
      ];
      nextProps.change(FORM_NAME, 'VehicleContGroups', newVehicleContGroups);
    }
  }

  removeRecord = (fields, index) => {
    fields.remove(index);
  };

  render() {
    const { fields, listVehicles, dispatchedDriverPlans, calculatingCategories, formData } = this.props;
    const totalCont = getTotalContNumber(formData) ?? 0;
    const contQuantity = formData?.ContQuantity ?? 0;
    let listTransportCompany = this.props?.transportCustomer
      ? this.props.transportCustomer.map((item) => {
          return {
            ...item,
            label: item.CustomerName,
            value: item.Id
          };
        })
      : [];
    let listCarRender = listVehicles
      ? listVehicles.map((el) => {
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
      : [];
    return (
      <Fragment>
        {fields.map((vehicleContGroup, index) => {
          return (
            <tr key={index}>
              {/* <td>{index + 1}</td> */}
              {/* <td style={{ verticalAlign: 'middle' }}>{this.state.transportCompanyNames[index]}</td> */}
              <td className="pl-0 pr-1">
                <Field
                  type="select"
                  name={`${vehicleContGroup}.JoiningTruckingPlanId`}
                  options={dispatchedDriverPlans.map((item) => {
                    const color = item.IsJoiningTruckingPlan ? '#f6c329' : '';
                    return { ...item, color: color };
                  })}
                  component={SearchableSelectInput}
                  placeholder="Chọn mã chuyến ghép"
                  onChange={(value) => this.props.onChangeJoiningTruckingPlanId(value, index)}
                />
              </td>
              <td className="pl-0 pr-1">
                <Field
                  type="select"
                  name={`${vehicleContGroup}.CustomerId`}
                  options={listTransportCompany}
                  component={SearchableSelectInput}
                  onChange={(e) => this.onChangeTransportCompany(e, index)}
                />
              </td>
              <td className="pl-0 pr-0">
                <Field
                  type="select"
                  name={`${vehicleContGroup}.TractorTrailerId`}
                  options={listCarRender}
                  component={SearchableSelectInput}
                  onChange={(tractorTrailer) => this.onChangeTractorTrailer(tractorTrailer, index)}
                />
              </td>
              <td className="pl-0 pr-0">
                <Field
                  type="select"
                  name={`${vehicleContGroup}.CalculatingCategoryId`}
                  options={calculatingCategories}
                  component={SearchableSelectInput}
                  onChange={(tractorTrailer) => this.onChangeTractorTrailer(tractorTrailer, index)}
                />
              </td>
              {this.props.truckingTypeId === TRUCKING_TYPE.CONT ? (
                <td>
                  <InputGroup style={{ zIndex: 0 }}>
                    <Input
                      type="text"
                      min="1"
                      disabled
                      value={this.props.contInfos[index] ? this.props.contInfos[index] : ''}
                    />
                    <InputGroupAddon
                      addonType="append"
                      style={{ margin: 0 }}
                      onClick={(e) => this.handleOpenModal(index, `${vehicleContGroup}`)}
                    >
                      <InputGroupText>
                        <i className="fa fa-pencil icon-edit" aria-hidden="true"></i>
                      </InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  <Field type="hidden" name={`${vehicleContGroup}.FullContSerialNo1`} component={renderField} />
                  <Field type="hidden" name={`${vehicleContGroup}.FullContSerialNo2`} component={renderField} />
                  <Field type="hidden" name={`${vehicleContGroup}.FullContCategoryId1`} component={renderField} />
                  <Field type="hidden" name={`${vehicleContGroup}.FullContCategoryId2`} component={renderField} />
                </td>
              ) : (
                <td>
                  <Field
                    type="text"
                    name={`${vehicleContGroup}.TripNumbers`}
                    component={renderField}
                    normalize={(value) => (value ? parseInt(value) : 0)}
                  />
                </td>
              )}

              <td>
                <Field
                  type="datetime-local"
                  value={moment().format()}
                  name={`${vehicleContGroup}.TruckingDate`}
                  component={DateTimeField}
                  onChange={(value, options) => {
                    this.props.updateVehicleContGroups('GoodsTakingDate', options, index);
                  }}
                />
              </td>
              <td>
                <Field
                  type="datetime-local"
                  value={moment().format()}
                  name={`${vehicleContGroup}.GoodsTakingDate`}
                  component={DateTimeField}
                />
              </td>
              {totalCont > contQuantity && formData?.TruckingTypeId === TRUCKING_TYPE.CONT ? (
                <td>
                  <Tooltip title="Xoá">
                    <Button
                      size="small"
                      type="primary"
                      ghost
                      danger
                      onClick={() => this.removeRecord(fields, index)}
                      disabled={index === 0}
                    >
                      X
                    </Button>
                  </Tooltip>
                </td>
              ) : null}
            </tr>
          );
        })}
        <tr style={{ display: 'none' }}>
          <td>{this.renderModalInputContNo()}</td>
        </tr>
      </Fragment>
    );
  }
}

function mapStateToProps(state) {
  const formData = retrieveFormValues(state, FORM_NAME);
  return {
    formData,
    contCategories: normalizeToOptions(state.depositShellReducers.listContCategory, 'Abbr'),
    dispatchedDriverPlans: normalizeToOptions(state.driverPlanCostStore.dispatchedDriverPlans, 'DriverPlanCode'),
    transportCustomer: state.transportCompanyStore.transportCompany.data,
    listVehicles: state.vehicleInfoStore.allData.data,
    contInfos: state.driverPlanStore.contInfos,
    customerInfos: state.driverPlanStore.customerInfos
  };
}

function mapDispatchToProps(dispatch) {
  const functionsMap = {
    change,
    actionGetTransportCustomer,
    actionGetAllVehiclesByCompany,
    actionGetVehiclesByTransportCompany,
    fetchDispathedDriverPlans,
    setContInfo
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(mapStateToProps, mapDispatchToProps)(VehicleContGroups);
