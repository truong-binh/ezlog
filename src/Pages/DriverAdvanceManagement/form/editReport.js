import React from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { getUserCus } from 'actions/accounting/downPaymentOfOrder';
import { getListPaymentOrder } from 'actions/downPaymentOfOrderList';
import { getAll } from 'actions/employees';
import { fetchGroupUsers } from 'actions/groupAction';
import { actionGetAllUnitType } from 'actions/unittype';
import { convertToNumber, formatedNumber } from 'commons/formatedNumber';
import { normalizeInputToReadableString } from 'commons/MathUtils';
import { isNullOrEmpty, normalizeToPositiveNumber, retrieveFormValues } from 'commons/utils';
import { checkValueSelect, required } from 'commons/ValidateType';
import moment from 'moment';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

const ListModes = [
  { value: 2, label: 'Hoàn ứng' },
  { value: 1, label: 'Chi tạm ứng' }
];
class DriverAdvanceReport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      formData: {},
      value: '',
      listAccountant: ''
    };
  }

  componentDidMount = () => {
    this.props.getAllEmployees();
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.totalMoney !== nextProps.totalMoney) {
      this.props.change('TotalMoney', formatedNumber(nextProps.totalMoney));
    }
  }

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit } = this.props;
    let listAccountant =
      Array.isArray(this.props.listEmployees) && this.props.listEmployees
        ? this.props.listEmployees.map((el) => {
            return {
              value: el.Id,
              label: el.FirstName && el.LastName ? `${el.FirstName} ${el.LastName}` : ''
            };
          })
        : [];
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <ToastContainer position={toast.POSITION.TOP_CENTER} />
        <Row>
          <Col>
            <FormGroup>
              <Label for="Content">
                Nội dung <span className="text-danger"> * </span>
              </Label>
              <Field
                type="text"
                name="Content"
                component={renderField}
                validate={required}
                label="Nhập nội dung "
              ></Field>{' '}
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="TravelType">Chi tạm ứng/Hoàn ứng</Label>
              <Field type="select" name="TravelType" options={ListModes} component={SearchableSelectInput}></Field>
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
                options={listAccountant}
                component={SearchableSelectInput}
                placeholder="Chọn người nhận"
                validate={checkValueSelect}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="AdvanceDate">Ngày tạm ứng</Label>
              <Field name="AdvanceDate" type="date" component={renderField} />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Amount">Số lượng</Label>
              <Field
                name="Amount"
                type="number"
                component={renderField}
                label="Nhập số lượng"
                normalize={(value) => normalizeToPositiveNumber(value)}
              />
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
                normalize={(value) => formatedNumber(value)}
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
  let formValues = retrieveFormValues(state, 'DriverAdvanceReport');
  let quantity = formValues.Amount ? formValues.Amount : 0;
  let unitPrice = formValues.Price ? convertToNumber(formValues.Price) : 0;
  const totalMoney = calculateTotalMoney(quantity, unitPrice);
  return {
    ...props,
    form: undefined,
    totalMoney: totalMoney,
    initialValues: {
      ...props.defaultValue,
      ReceiverId: props?.defaultValue?.ReceiverId,
      TravelType:
        props.defaultValue?.TravelType ?? (props.defaultValue?.TotalMoney && props.defaultValue.TotalMoney < 0 ? 2 : 1),
      Amount: props.defaultValue?.Amount ?? 1,
      AdvanceDate: props?.defaultValue?.AdvanceDate ? moment(props.defaultValue.AdvanceDate).format('yyyy-MM-DD') : null
    },
    users: state.groupStore.users,
    unitTypes: state.unitTypeStore.unitType.data,
    listData: state.listPaymentOrderStore.listData,
    listEmployees: state.employeesReducer.listAll
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllUnitType: () => dispatch(actionGetAllUnitType()),
    getUserCus: () => dispatch(getUserCus()),
    getAllEmployees: () => dispatch(getAll()),
    getListPaymentOrder: (id) => dispatch(getListPaymentOrder(id)),
    fetchGroupUsers: (groupId, page, size) => dispatch(fetchGroupUsers(groupId, page, size))
  };
};
export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'DriverAdvanceReport'
  })(DriverAdvanceReport)
);
