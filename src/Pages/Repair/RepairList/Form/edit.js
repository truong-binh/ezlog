import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { createCustomer } from 'actions';
import { actionGetVehicleByDepartment, getPaymentCodeByEmployees } from 'actions/departmentInfo';
import { actionGetAllMoocs } from 'actions/mooc';
import { actiongetEmployeesRepair } from 'actions/repair/repairManagement';
import { actionGetAllSparePart } from 'actions/repair/sparePartsManagement';
import { getAllSuppier } from 'actions/repair/supplier';
import { actionGetAllVehicles } from 'actions/vehicleInfoManagementActions';
import { normalizeToOption, normalizeToOptions } from 'commons/SelectUtils';
import { dispatchFunctionMap, retrieveFormValues } from 'commons/utils';
import {
  CheckBrokenDateAndRepairedDate,
  CheckRepairedDateAndRepairFinishDate,
  checkValueSelect,
  maxLength,
  required
} from 'commons/ValidateType';
import { CUSTOMER_TYPE, REPAIR_LIST_STATUS } from 'const/common';
import moment from 'moment';
import { Field, formValueSelector, reduxForm } from 'redux-form';
import SelectInput from 'views/CustomInput/SelectInput';
import renderField from 'views/CustomInput/ValidateField';
import CreatableSelectInput from 'views/FormComponent/CreatableSelectInput';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

const max250 = maxLength(250);
const max20 = maxLength(20);

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      formData: {},
      value: '',
      allSparePart: [],
      allVehicles: [],
      isCheck: false,
      vehicleByDepartmentId: [],
      DepartmentId: '',
      isRequire: false,
      requireStatus: {
        car: true,
        mock: true,
        department: false
      },
      valueChange: {
        car: null,
        mock: null
      },
      disableCarInput: true
    };
  }
  onHandleChangeInput = (e) => {
    let formData = { ...this.state.formData };

    formData.content = e.target.value;
    this.setState({
      formData: { ...formData }
    });
  };
  handleChange = (e) => {
    this.setState({
      isCheck: !this.state.isCheck
    });
  };

  changeStatus = (event) => {
    let value = event.target.value;
    if (value) {
      if (value === '20') {
        this.setState({ isRequire: true });
      } else {
        this.setState({ isRequire: false });
      }
    } else {
      this.setState({ isRequire: false });
      return;
    }
  };

  componentDidMount = () => {
    this.props.getAllSparePart();
    this.props.getAllVehicles();
    // this.props.actiongetEmployeesRepair();
    this.props.getAllMoocs();
    this.props.getAllSuppier(CUSTOMER_TYPE.SPAREPART_PROVIDER);
    const { defaultValue, modalStatus } = this.props;
    let DepartmentId = null;
    let employessId = null;
    if (modalStatus === 'edit') {
      DepartmentId =
        defaultValue.TractorTrailer && defaultValue.TractorTrailer.DepartmentId
          ? defaultValue.TractorTrailer.DepartmentId
          : null;
      employessId = modalStatus === 'edit' ? (defaultValue.Employee ? defaultValue.Employee.Id : null) : null;
      if (DepartmentId !== null) {
        this.props.getVehicleByDepartment(DepartmentId);
      }

      this.props.getPaymentCodeByEmployees(employessId);
      this.setState({
        DepartmentId:
          defaultValue.TractorTrailer && defaultValue.TractorTrailer.DepartmentId
            ? defaultValue.TractorTrailer.DepartmentId
            : null
      });
    } else {
      DepartmentId = this.props.departmentData?.allData[0]?.Id;
      employessId = this.props.employees[0]?.Id;
      if (DepartmentId != null) {
        const { requireStatus } = this.state;
        let updateStatusRequire = { ...requireStatus, car: true, mock: false, department: false };
        this.props.getVehicleByDepartment(DepartmentId);
        this.setState({ disableCarInput: false, requireStatus: updateStatusRequire });
      }
      if (employessId != null) {
        this.props.getPaymentCodeByEmployees(employessId);
      }
    }
  };

  componentWillUnmount() {
    // this.props.resetTruckingFees();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isSparePartEmpty = nextProps !== undefined && nextProps.dataSparePart !== undefined ? false : true;
    let allSparePart = isSparePartEmpty ? [] : nextProps.dataSparePart.data.data;

    let isVehicleEmpty = nextProps !== undefined && nextProps.dataVehicles !== undefined ? false : true;
    let allVehicles = isVehicleEmpty ? [] : nextProps.dataVehicles.data;

    allSparePart.map((e) => {
      e.value = e.Id;
      e.label = e.SparePartName;
      return e;
    });

    allVehicles.map((e) => {
      let licensePlates = e.PrePlateNo + '-' + e.PlateNo;
      e.value = e.Id;
      e.label = licensePlates;
      return e;
    });

    if (JSON.stringify(this.props.employees) != JSON.stringify(nextProps.employees) && this.state.initLoadEmployees) {
      let employeesId = nextProps.employees[0]?.Id;
      if (employeesId) {
        this.props.change('Pic', employeesId);
        this.props.getPaymentCodeByEmployees(employeesId);
      }
      this.setState({
        initLoadEmployees: false
      });
    }

    this.setState({
      allSparePart: allSparePart,
      allVehicles: allVehicles
    });

    if (this.props.suppliers !== nextProps.suppliers && this.props.suppliers.length !== nextProps.suppliers.length) {
      if (this.props.modalStatus !== 'edit') {
        const itemTheFirst = nextProps?.suppliers[0]?.Id ?? null;
        if (itemTheFirst) {
          this.props.change('RepairPlaceId', itemTheFirst);
        }
      }
    }
  }

  onHandleChangeDepartment(e) {
    const { requireStatus } = this.state;
    let ID = e.target.value;
    if (ID !== '') {
      let updateStatusRequire = { ...requireStatus, car: true, mock: false, department: false };
      this.props.getVehicleByDepartment(parseInt(ID));
      this.setState({ disableCarInput: false, requireStatus: updateStatusRequire });
    } else {
      let updateStatusRequire = { ...requireStatus, car: false, mock: true, department: false };
      this.props.change('TractorTrailerId', null);
      this.setState({
        DepartmentId: '',
        disableCarInput: true,
        requireStatus: updateStatusRequire
      });
    }
    if (ID !== this.state.DepartmentId) {
      this.props.change('TractorTrailerId', null);
    }

    this.setState({
      DepartmentId: ID
    });
  }

  handelOnPress = (event) => {
    if (event.key === '?' || event.key === '&') {
      event.preventDefault();
    }
  };

  changeEmployees = (item) => {
    if (item) {
      this.props.getPaymentCodeByEmployees(item.value);
    } else {
      this.props.change('AdvancePaymentManagingId', null);
    }
  };

  changeCar = (item) => {
    const { valueChange } = this.state;

    if (item) {
      this.setState({ valueChange: { ...valueChange, car: item.value } });
      if (valueChange.mock !== null) {
        const dataUpdate = { car: false, mock: false };
        this.setState({ requireStatus: dataUpdate });
      } else {
        const dataUpdate = { car: true, mock: false };
        this.setState({ requireStatus: dataUpdate });
      }
    } else {
      if (valueChange.mock !== null) {
        const dataUpdate = { car: false, mock: true };
        this.setState({ requireStatus: dataUpdate });
      } else {
        const dataUpdate = { car: true, mock: true };
        this.setState({ requireStatus: dataUpdate });
      }
      this.props.change('TractorTrailerId', null);
      this.setState({ valueChange: { ...valueChange, car: null } });
    }
  };

  changeMooc = (item) => {
    const { valueChange } = this.state;
    if (item) {
      this.setState({ valueChange: { ...valueChange, mock: item.value } });
      if (valueChange.car !== null) {
        const dataUpdate = { car: false, mock: false, department: true };
        this.setState({ requireStatus: dataUpdate });
      } else {
        const dataUpdate = { car: false, mock: true, department: true };
        this.setState({ requireStatus: dataUpdate });
      }
    } else {
      if (valueChange.car !== null) {
        const dataUpdate = { car: true, mock: false, department: false };
        this.setState({ requireStatus: dataUpdate });
      } else {
        const dataUpdate = { car: true, mock: true, department: false };
        this.setState({ requireStatus: dataUpdate });
      }
      this.props.change('SemiTrailerId', null);
      this.setState({ valueChange: { ...valueChange, mock: null } });
    }
  };

  createPreConsignmentCode(supplierName) {
    const splitStrings = supplierName.split(' ');
    if (splitStrings && splitStrings.length === 0) return '';
    let strings = [];
    splitStrings.forEach((el) => {
      const firstCharacter = el.substring(0, 1);
      strings.push(firstCharacter.toUpperCase());
    });
    return strings.join('');
  }

  onCreateSupplierOption = (supplierName) => {
    const trimValue = supplierName.trim();
    const customer = {
      CustomerName: trimValue,
      CustomerCategories: [
        {
          CustomerTypeId: CUSTOMER_TYPE.SPAREPART_PROVIDER
        }
      ],
      PreConsignmentCode: this.createPreConsignmentCode(supplierName.trim())
    };
    return this.props.createCustomer(customer).then((res) => {
      this.props.getAllSuppier(CUSTOMER_TYPE.SPAREPART_PROVIDER).then((suppliersResponse) => {
        const suppliers = suppliersResponse.value.data.data;
        const supplier = suppliers.find((item) => item.CustomerName === trimValue);
        const customerValue = normalizeToOption(supplier, 'CustomerName');
        this.props.change('RepairPlaceId', customerValue);
      });
    });
    // console.log("customer",customer)
  };

  render() {
    const {
      pristine,
      submitting,
      invalid,
      handleCloseModal,
      onHandleSubmit,
      vehicleByDepartmentId,
      defaultValue,
      modalStatus,
      paymentCodes,
      employees
    } = this.props;
    let { DepartmentId, requireStatus, disableCarInput } = this.state;
    let statusRepair = this.props.statusRepair.data;
    let departmentData = this.props.departmentData.allData;
    let disableBillCode = modalStatus === 'edit' ? true : false;
    let disableDepartment = modalStatus === 'edit' ? true : false;
    let disableCar = modalStatus === 'edit' ? true : false;
    let disableMooc = defaultValue?.Status?.Id === REPAIR_LIST_STATUS.DONE ? true : false;
    let disableEmployees = modalStatus === 'edit' ? true : false;
    let disablePayment =
      modalStatus === 'edit' && defaultValue.SettlementStatusId === 3
        ? //   (modalStatus === "edit" && defaultValue.Status && defaultValue.Status.Id)
          true
        : false;
    // let disableStatus = modalStatus === 'edit' && defaultValue.Status && defaultValue.Status.Id === 20 ? true : false;
    //   || (modalStatus === "edit" && defaultValue.AdvancePaymentManagingId)

    // let listemployees =
    //   employees && employees.data
    //     ? employees.data.map((el) => {
    //         return {
    //           value: el.Id,
    //           label: el.FirstName + ' ' + el.LastName
    //         };
    //       })
    //     : [];

    let paymentCodesRender = paymentCodes
      ? paymentCodes.map((el) => {
          return {
            value: el.Id,
            label: el.AdvancePaymentCode
          };
        })
      : [];

    const carsRender = vehicleByDepartmentId
      ? vehicleByDepartmentId.map((item) => {
          return {
            value: item.Id,
            label: item.PrePlateNo + '-' + item.PlateNo
          };
        })
      : [];

    // console.log(this.props);

    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="BillCode">
                Mã hóa đơn <span className="text-danger"> * </span>
              </Label>
              <Field
                name="BillCode"
                type="text"
                component={renderField}
                validate={[max20, required]}
                label="Nhập mã hóa đơn"
                props={{ disabled: disableBillCode }}
                onKeyDown={(e) => this.handelOnPress(e)}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="DepartmentId">
                Phòng ban {requireStatus.car === true ? <span className="text-danger"> * </span> : null}
              </Label>
              {modalStatus === 'edit' ? (
                <Field
                  type="select"
                  name="DepartmentId"
                  options={departmentData.map((e) => {
                    return {
                      value: e.Id,
                      label: e.DepartmentName
                    };
                  })}
                  isDisable={true}
                  component={SelectInput}
                  validate={!disableDepartment && requireStatus.car === true ? checkValueSelect : null}
                  placeholder="Chọn phòng ban"
                  onChange={(e) => this.onHandleChangeDepartment(e)}
                  props={{ isDisable: disableDepartment }}
                ></Field>
              ) : (
                <Field
                  type="select"
                  name="DepartmentId"
                  options={departmentData.map((e) => {
                    return {
                      value: e.Id,
                      label: e.DepartmentName
                    };
                  })}
                  component={SelectInput}
                  validate={!disableDepartment && requireStatus.car === true ? checkValueSelect : null}
                  placeholder="Chọn phòng ban"
                  onChange={(e) => this.onHandleChangeDepartment(e)}
                  isDisable={requireStatus.department}
                ></Field>
              )}
            </FormGroup>
          </Col>
          {/*!isNull(this.props.formData.DepartmentId) && !isNull(vehicleByDepartmentId) ? (
            <Col>
              <FormGroup>
                <Label for="TractorTrailerId">
                  Số xe {requireStatus.car === true ? <span className="text-danger"> * </span> : null}
                </Label>
                <Field
                  type="select"
                  name="TractorTrailerId"
                  options={vehicleByDepartmentId.map((item) => {
                    return {
                      value: item.Id,
                      label: item.PrePlateNo + '-' + item.PlateNo
                    };
                  })}
                  component={SearchableSelectInput}
                  validate={requireStatus.car === true && !disableCar ? checkValueSelect : null}
                  placeholder="Chọn số xe"
                  props={{ isDisable: disableCar }}
                  onChange={this.changeCar}
                ></Field>
              </FormGroup>
            </Col>
                ) : null*/}
          <Col>
            <FormGroup>
              <Label for="TractorTrailerId">
                {/* Số xe {requireStatus.car === true ? <span className="text-danger"> * </span> : null} */}
                Số xe {<span className="text-danger"> * </span>}
              </Label>
              <Field
                type="select"
                name="TractorTrailerId"
                options={carsRender}
                component={SearchableSelectInput}
                validate={!disableCar ? checkValueSelect : null}
                placeholder="Chọn số xe"
                props={{ isDisable: disableCar || disableCarInput }}
                onChange={this.changeCar}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              {/* <Label>Rơ mooc {requireStatus.mock === true ? <span className="text-danger"> * </span> : null}</Label> */}
              <Label>Rơ mooc </Label>
              <Field
                type="select"
                name="SemiTrailerId"
                component={SearchableSelectInput}
                options={this.props.moocs}
                placeholder="Chọn rơ-mooc"
                onChange={this.changeMooc}
                // validate={requireStatus.mock === true && !disableMooc ? checkValueSelect : null}
                props={{ isDisable: disableMooc }}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Pic">
                Người phụ trách <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="Pic"
                options={this.props.employees}
                component={SearchableSelectInput}
                validate={checkValueSelect}
                placeholder="Chọn người phụ trách"
                onChange={this.changeEmployees}
                props={{ isDisable: disableEmployees }}
              ></Field>
            </FormGroup>
          </Col>
          <Col md={6}>
            <FormGroup>
              <Label for="AdvancePaymentManagingId">Mã hóa đơn tạm ứng</Label>
              <Field
                type="select"
                name="AdvancePaymentManagingId"
                options={paymentCodesRender}
                component={SearchableSelectInput}
                // validate={checkValueSelect}
                placeholder="Chọn mã hóa đơn tạm ứng"
                isDisable={disablePayment}
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <FormGroup>
          <Label for="RepairingContent">Nội dung sửa</Label>
          <Field
            name="RepairingContent"
            type="text"
            component={renderField}
            label="Nhập nội dung sửa chữa"
            validate={max250}
          />
        </FormGroup>
        <Row>
          <Col>
            <FormGroup>
              <Label for="DamagedDate">Ngày hỏng</Label>
              <Field name="DamagedDate" type="date" component={renderField} />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="RepairDate">
                Ngày sửa <span className="text-danger">*</span>
              </Label>
              <Field
                name="RepairDate"
                type="date"
                component={renderField}
                validate={[CheckBrokenDateAndRepairedDate, required]}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="RepairFinishDate">
                Ngày hoàn thành hồ sơ <span className="text-danger">*</span>
              </Label>
              <Field
                name="RepairFinishDate"
                type="date"
                component={renderField}
                validate={[required, CheckRepairedDateAndRepairFinishDate]}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="RepairPlace">
                Nơi sửa chữa{' '}
                {this.state.isCheck === true || (modalStatus === 'edit' && defaultValue.OutSource === true) ? (
                  <span className="text-center text-danger">*</span>
                ) : null}
              </Label>
              <Field
                name="RepairPlaceId"
                type="select"
                component={CreatableSelectInput}
                placeholder="Chọn nơi sửa chữa"
                options={this.props.suppliers}
                onCreateOption={(value) => this.onCreateSupplierOption(value)}
              />
            </FormGroup>
          </Col>
          {modalStatus === 'edit' ? (
            <Col>
              <FormGroup>
                <Label for="RepairingStatusId">Trạng thái</Label>
                <Field
                  name="RepairingStatusId"
                  type="text"
                  options={statusRepair.map((e) => {
                    return {
                      value: e.Id,
                      label: e.StatusName
                    };
                  })}
                  component={SelectInput}
                  placeholder="Chọn trạng thái"
                  // hidden="hidden"
                  onChange={(e) => this.changeStatus(e)}
                  // isDisable={disableStatus}
                />
              </FormGroup>
            </Col>
          ) : (
            <Field
              name="RepairingStatusId"
              type="text"
              options={statusRepair.map((e) => {
                return {
                  value: e.Id,
                  label: e.StatusName
                };
              })}
              component={SelectInput}
              placeholder="Chọn trạng thái"
              hidden="hidden"
              onChange={(e) => this.changeStatus(e)}
              // isDisable={disableStatus}
            />
          )}
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label>Hình thức thanh toán</Label>
              <Field
                component={renderField}
                name="PaymentMethod"
                type="text"
                label="Nhập hình thức thanh toán"
                validate={[max250]}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label>Ngày thanh toán</Label>
              <Field component={renderField} type="date" name="SettlementDate" label="Nhập ngày thanh toán" />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label>Ghi chú</Label>
              <Field component={renderField} name="Note" type="textarea" label="Nhập ghi chú" validate={[max250]} />
            </FormGroup>
          </Col>
        </Row>

        {/*<Row>
          <Col>
            <FormGroup>
              <Field
                label="Sử dụng phụ tùng ngoài kho?"
                name="OutSource"
                type="checkbox"
                component={renderCheckboxField}
                idName="OutSource"
                onChange={(e) => this.handleChange(e)}
                checked={this.state.isCheck}
                isDisable={modalStatus === 'edit' ? true : false}
              />
            </FormGroup>
          </Col>
        </Row>*/}
        {/* footer */}
        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={invalid || submitting || pristine}
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseModal()}>
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </FormGroup>
      </Form>
    );
  }
}

const parseDateDisplay = (value) => {
  let date = new Date();
  if (value === undefined || value === null) {
    return;
  } else {
    date = value.slice(0, 10);
    return date;
  }
};

const formatDate = () => {
  var d = new Date(),
    month = '' + (d.getMonth() + 1),
    day = '' + d.getDate(),
    year = d.getFullYear();

  if (month.length < 2) month = '0' + month;
  if (day.length < 2) day = '0' + day;
  const yearString = year;
  return 'HĐ' + (yearString + '').substring(2, 4) + month + day + '-' + Math.floor(Math.random() * 10000);
};

const mapStateToProps = (state, props) => {
  const selector = formValueSelector('repairManagement');
  const DepartmentIdReduxForm = selector(state, 'DepartmentId');
  const defaultDepartmentId = props?.departmentData?.allData?.find((i) => i.SortIndex == 1);
  const RepairDate =
    props.modalStatus === 'edit' ? parseDateDisplay(props.defaultValue.RepairDate) : moment().format('YYYY-MM-DD');
  const RepairFinishDate =
    props.modalStatus === 'edit'
      ? parseDateDisplay(props.defaultValue.RepairFinishDate)
      : moment().format('YYYY-MM-DD');
  const DepartmentId =
    props.modalStatus === 'edit'
      ? props.defaultValue.TractorTrailer && props.defaultValue.TractorTrailer.DepartmentId !== null
        ? props.defaultValue.TractorTrailer.DepartmentId
        : null
      : defaultDepartmentId?.Id ?? props.departmentData?.allData?.[0]?.Id;
  const billCode = props.modalStatus === 'create' ? formatDate() : props.defaultValue.BillCode;
  const DamagedDate = props.modalStatus === 'edit' ? parseDateDisplay(props.defaultValue.DamagedDate) : null;

  const Pic =
    props.modalStatus === 'edit'
      ? props.defaultValue.Employee
        ? props.defaultValue.Employee.Id
        : null
      : props.employees[0]?.Id;
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      RepairDate: RepairDate,
      RepairFinishDate: RepairFinishDate,
      DepartmentId: DepartmentId,
      BillCode: billCode,
      DamagedDate: DamagedDate,
      Pic: Pic,
      SettlementDate: props.defaultValue?.Id ? props.defaultValue?.SettlementDate?.slice(0, 10) : null
    },
    dataSparePart: state.SparePartStore.allData,
    dataVehicles: state.vehicleInfoStore.allData,
    vehicleByDepartmentId: state.departmentStore.vehicleByDepartmentId,
    paymentCodes: state.departmentStore.paymentCodes,

    moocs: normalizeToOptions(state.moocStore.moocData.data, 'SemiTrailerNo'),
    formData: retrieveFormValues(state, 'repairManagement'),
    suppliers: normalizeToOptions(state.supplierStore.suppliers, 'CustomerName'),
    DepartmentIdReduxForm
  };
};

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    getAllSparePart: actionGetAllSparePart,
    getAllVehicles: actionGetAllVehicles,
    getVehicleByDepartment: actionGetVehicleByDepartment,
    actiongetEmployeesRepair: actiongetEmployeesRepair,
    getPaymentCodeByEmployees,
    getAllMoocs: actionGetAllMoocs,
    getAllSuppier,
    createCustomer: createCustomer
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};
export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'repairManagement'
  })(MyForm)
);
