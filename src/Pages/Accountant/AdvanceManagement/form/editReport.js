import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { getUserCus } from 'actions/accounting/downPaymentOfOrder';
import { getFeeType } from 'actions/downPaymentOfOrder';
import { getAll, getEmployeesByPosition } from 'actions/employees';
import { actionGetOrderManagementInputByID } from 'actions/ordermanagement';
import { actionGetAllUnitType } from 'actions/unittype';
import { convertToNumber } from 'commons/formatedNumber';
import { formatNumberToReadableString, normalizeInputToReadableString } from 'commons/MathUtils';
import { normalizeToOptions } from 'commons/SelectUtils';
import { composeDriverName, isNullOrEmpty, retrieveFormValues } from 'commons/utils';
import { checkValueSelect, required } from 'commons/ValidateType';
import { All_POSTITIONS_NO_DRIVER, BTN_SAVE_AND_CONTINUE } from 'const/common';
import httpClient from 'HttpClient';
import moment from 'moment';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import InstantSearchSelect from 'views/FormComponent/InstantSearchSelect';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

class AdvanceReportForm extends React.Component {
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
      defaultConsignment: {
        id: this.props.defaultValue?.ConsignmentId ? this.props.defaultValue.ConsignmentId : null,
        label: this.props.defaultValue?.Consignment?.ConsignmentCode
          ? this.props.defaultValue.Consignment.ConsignmentCode
          : null
      },
      listCustomerService: '',
      listAccountant: '',
      Receivers: []
    };
  }

  componentDidMount = () => {
    this.props.getUserCus();
    this.props.getAllUnitType();
    this.props.getEmployeesByPosition(All_POSTITIONS_NO_DRIVER.join(',')).then((res) => {
      this.setState({
        Receivers: res?.value?.data?.data
      });
    });

    this.props.getEmployeesByPosition(7);
    this.props.getEmployeesByPosition(4);
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.totalMoney !== nextProps.totalMoney) {
      this.props.change('TotalMoney', normalizeInputToReadableString(nextProps.totalMoney));
    }
    if (!this.props.defaultValue?.AccountantId && this.props.Accountants !== nextProps.Accountants) {
      const AccountantAuth = nextProps.Accountants.find((item) => item.Id == this.props.employeeInfoId);
      if (AccountantAuth) {
        const AccountantId = {
          ...AccountantAuth,
          value: AccountantAuth.Id,
          label: composeDriverName(AccountantAuth)
        };
        this.props.change('AccountantId', AccountantId);
      }
    }
  }

  onChangeConsignment = (value) =>
    new Promise((resolve) => {
      clearTimeout(this.timeout);
      let consignments = [];
      this.timeout = setTimeout(() => {
        httpClient.get(`/Consignment/getByConsignmentCode?code=${value}`).then((res) => {
          consignments = res?.data?.data
            ? res.data.data.map((item) => {
                return {
                  ...item,
                  value: item.Id,
                  label: item.ConsignmentCode
                };
              })
            : [];
          resolve(consignments);
        });
      }, 500);
    });

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit, modalStatus } = this.props;
    const unitTypes = this.props.unitTypes.map((item) => {
      return {
        ...item,
        value: item.Id,
        label: item.UnitName
      };
    });

    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="ConsignmentId">Mã lô</Label>
              <Field
                defaultValue={this.state.defaultConsignment.id ? this.state.defaultConsignment : null}
                name="ConsignmentId"
                type="select"
                component={InstantSearchSelect}
                loadOptions={this.onChangeConsignment}
                placeholder="Nhập mã lô"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="Content">
                Nội dung phí<span className="text-danger"> * </span>
              </Label>
              <Field
                type="text"
                name="Content"
                component={renderField}
                validate={required}
                label="Nhập nội dung phí"
              ></Field>
            </FormGroup>
          </Col>
        </Row>

        <Row>
          <Col>
            <FormGroup>
              <Label for="ReceiverId">
                Người nhận<span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="ReceiverId"
                options={normalizeToOptions(this.state.Receivers, composeDriverName)}
                component={SearchableSelectInput}
                placeholder="Chọn người nhận"
                validate={checkValueSelect}
              ></Field>
            </FormGroup>
          </Col>

          <Col>
            <FormGroup>
              <Label for="UnitId">Đơn vị tính</Label>
              <Field
                type="select"
                name="UnitId"
                options={unitTypes}
                component={SearchableSelectInput}
                placeholder="Chọn đơn vị tính"
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Amount">Số lượng</Label>
              <Field name="Amount" type="number" component={renderField} label="Nhập số lượng" />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="Price">Đơn giá (VNĐ)</Label>
              <Field
                name="Price"
                type="text"
                normalize={(value) => normalizeInputToReadableString(value, true)}
                component={renderField}
                label="Nhập đơn giá"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="TotalMoney">Thành tiền (VNĐ)</Label>
              <Field
                name="TotalMoney"
                normalize={(value) => normalizeInputToReadableString(value)}
                type="text"
                component={renderField}
                disabled
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="OrderDate">Ngày giao chứng từ</Label>
              <Field name="OrderDate" type="date" component={renderField} />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="OrderDate">Ngày hóa đơn</Label>
              <Field name="SettlementDate" type="date" component={renderField} />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="OrderNum">Số hóa đơn</Label>
              <Field type="text" name="OrderNum" component={renderField} label="Nhập số hóa đơn"></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="AccountantId">
                Người giao tiền <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="AccountantId"
                options={normalizeToOptions(this.props.Accountants, composeDriverName)}
                component={SearchableSelectInput}
                placeholder="Chọn người giao tiền"
                validate={checkValueSelect}
                disabled
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Description">Ghi chú</Label>
              <Field name="Description" type="text" component={renderField} label="Nhập ghi chú" />
            </FormGroup>
          </Col>
        </Row>
        {/* footer */}
        <FormGroup className="submitSection">
          <Button className="submitBtn float-right" type="submit" disabled={submitting || pristine} color="success">
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button
            className="submitBtn float-right"
            disabled={submitting || pristine || modalStatus !== 'create'}
            color="success"
            onClick={this.props.handleSubmit((values) => onHandleSubmit(values, BTN_SAVE_AND_CONTINUE))}
          >
            <i className="fa fa-save"></i>&nbsp; Lưu và tiếp tục
          </Button>
          <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseModal()}>
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </FormGroup>
      </Form>
    );
  }
}

function calculateTotalMoney(quantity, unitPrice) {
  const Quantity = isNullOrEmpty(quantity) ? 0 : parseFloat(quantity);
  const UnitPrice = isNullOrEmpty(unitPrice) ? 0 : parseFloat(unitPrice);
  let totalMoney = UnitPrice * Quantity;
  return totalMoney;
}

const mapStateToProps = (state, props) => {
  let formValues = retrieveFormValues(state, 'AdvanceReportForm');
  let quantity = formValues.Amount ? formValues.Amount : 0;
  let unitPrice = formValues.Price ? convertToNumber(formValues.Price) : 0;
  const totalMoney = calculateTotalMoney(quantity, unitPrice);
  const customerService = state.employeesReducer.customerService;
  const accountant = state.employeesReducer.accountant;
  return {
    ...props,
    totalMoney: totalMoney,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      ReceiverId:
        props?.defaultValue?.TravelType === 2 ? props?.defaultValue?.AccountantId : props?.defaultValue?.ReceiverId,
      AccountantId:
        props?.defaultValue?.TravelType === 2 ? props?.defaultValue?.ReceiverId : props?.defaultValue?.AccountantId,
      OrderDate: props?.defaultValue?.OrderDate ? moment(props.defaultValue.OrderDate).format('yyyy-MM-DD') : null,
      SettlementDate: props?.defaultValue?.SettlementDate ? props.defaultValue.SettlementDate.slice(0, 10) : null,
      Price: props?.defaultValue?.Price ? formatNumberToReadableString(props.defaultValue.Price) : '',
      Amount: props.defaultValue?.Amount ?? 1
    },
    customerService,
    accountant,
    unitTypes: state.unitTypeStore.unitType.data,
    listFeeType: state.downPaymentOrder.listFeeType,
    employeeInfoId: state.authStore.employeeInfoId,
    Accountants: props.defaultValue?.TravelType === 1 ? customerService : accountant,
    Receivers: props.defaultValue?.TravelType === 1 ? accountant : customerService
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getUserCus: () => dispatch(getUserCus()),
    getAllUnitType: () => dispatch(actionGetAllUnitType()),
    getAllEmployees: () => dispatch(getAll()),
    getFeeType: (id) => dispatch(getFeeType(id)),
    getOrderManagementInputByID: (id) => dispatch(actionGetOrderManagementInputByID(id)),
    getEmployeesByPosition: (positionId) => dispatch(getEmployeesByPosition(positionId))
  };
};
export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'AdvanceReportForm'
  })(AdvanceReportForm)
);
