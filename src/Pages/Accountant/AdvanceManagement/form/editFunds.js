import React from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { getUserCus } from 'actions/accounting/downPaymentOfOrder';
import { getListPaymentOrder } from 'actions/downPaymentOfOrderList';
import { getAll, getEmployeesByPosition } from 'actions/employees';
import { fetchGroupUsers } from 'actions/groupAction';
import { actionGetAllUnitType } from 'actions/unittype';
import { initDateForInputField } from 'commons/dateUtils';
import { formatedNumber } from 'commons/formatedNumber';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { getValue } from 'commons/SelectUtils';
import { retrieveFormValues } from 'commons/utils';
import { checkValueSelect, required } from 'commons/ValidateType';
import { All_POSTITIONS_NO_DRIVER } from 'const/common';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

const ListModes = [
  { value: 1, label: 'Chi tạm ứng' },
  { value: 2, label: 'Hoàn ứng' }
];
const ADVANCE_PAYMENT = 1;
const REIMBUR_SEMENT = 2;

class FundsForm extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      formData: {},
      value: '',
      listAccountant: ''
    };
  }

  componentDidMount = () => {
    this.props.fetchGroupUsers(6, 1, 500).then((res) => {
      this.setState({ listAccountant: this.props.users });
    });
    this.props.getEmployeesByPosition(All_POSTITIONS_NO_DRIVER.join(','));
  };
  HandleChanMode = (e) => {
    if (getValue(e) === REIMBUR_SEMENT) {
      this.props.change('RecipientName', '');
    }
  };

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit } = this.props;
    let listAccountant =
      Array.isArray(this.props.listAll) && this.props.listAll
        ? this.props.listAll.map((el) => {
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
              <Label for="Mode">Chi tạm ứng/Hoàn ứng</Label>
              <Field
                type="select"
                onChange={this.HandleChanMode}
                name="Mode"
                options={ListModes}
                component={SearchableSelectInput}
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="ReceiverId">
                OPS/CUS thanh toán<span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="ReceiverId"
                options={listAccountant}
                component={SearchableSelectInput}
                placeholder="Chọn người thanh toán"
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
          {getValue(this.props?.formData?.Mode) ? (
            <Col>
              <FormGroup>
                <Label for="RecipientName">Kế toán</Label>
                <Field type="text" name="RecipientName" component={renderField} placeholder="Nhập người nhận"></Field>
              </FormGroup>
            </Col>
          ) : null}
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="TotalMoney">Số tiền</Label>
              <Field
                name="TotalMoney"
                normalize={(value) => formatedNumber(value)}
                type="text"
                component={renderField}
                label="Nhập số tiền"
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

const mapStateToProps = (state, props) => {
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      ReceiverId: props?.defaultValue?.ReceiverId,
      Mode: props.defaultValue?.TotalMoney && props.defaultValue.TotalMoney < 0 ? 2 : 1,
      TotalMoney: props?.defaultValue?.TotalMoney ? formatNumberToReadableString(props.defaultValue.TotalMoney) : '',
      AdvanceDate: props?.defaultValue?.AdvanceDate ? initDateForInputField(props?.defaultValue?.AdvanceDate) : null
    },
    users: state.groupStore.users,
    unitTypes: state.unitTypeStore.unitType.data,
    listData: state.listPaymentOrderStore.listData,
    listAll: state.employeesReducer.listAll,
    formData: retrieveFormValues(state, 'FundsForm')
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllUnitType: () => dispatch(actionGetAllUnitType()),
    getUserCus: () => dispatch(getUserCus()),
    getAllEmployees: () => dispatch(getAll()),
    getListPaymentOrder: (id) => dispatch(getListPaymentOrder(id)),
    fetchGroupUsers: (groupId, page, size) => dispatch(fetchGroupUsers(groupId, page, size)),
    getEmployeesByPosition: (positionId) => dispatch(getEmployeesByPosition(positionId))
  };
};
export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'FundsForm'
  })(FundsForm)
);
