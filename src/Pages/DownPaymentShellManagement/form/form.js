import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { getEmployees, getStatus } from 'actions/downpaymentShellManagement';
import { getEmployeesByPosition } from 'actions/employees';
import { convertToNumber } from 'commons/formatedNumber';
import { formatNumberToReadableString, normalizeInputToReadableString } from 'commons/MathUtils';
import { normalizeToOptions } from 'commons/SelectUtils';
import { composeDriverName, retrieveFormValues } from 'commons/utils';
import { change, Field, reduxForm } from 'redux-form';
import renderField from 'views/FormComponent/renderField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/DownPaymentShellManagement/style.css';
// import { isNull } from '../../../commons/utils';
// import { required, validateField } from "../../../commons/ValidateUtils";
const PaymentMethods = [
  {
    label: 'Tiền mặt',
    value: 1,
    Id: 1
  },
  {
    label: 'Chuyển khoản',
    value: 2,
    Id: 2
  }
];

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  componentDidMount() {
    this.props.getStatus();
    this.props.getEmployees();
    this.props.getEmployeesByPosition(7);
  }

  onChangeCollection(value) {
    const collection = convertToNumber(value?.target?.value ?? 0);
    const betCollection = convertToNumber(this.props.firstBet ?? 0);
    const newBetCollection = betCollection + collection;
    this.props.change('BetCollection', normalizeInputToReadableString(newBetCollection));
  }

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit, listEmployees, listStatus, invalid } = this.props;
    const listEmployeesRender = listEmployees
      ? listEmployees.map((el) => ({
          label: el.FirstName + ' ' + el.LastName,
          value: el.Id
        }))
      : [];
    const statusRender = listStatus
      ? listStatus.map((el) => ({
          label: el.StatusName,
          value: el.Id
        }))
      : [];
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="a">Người lấy cược</Label>
              <Field
                type="select"
                name="EmployeeId"
                defaultValue="EmployeeId"
                options={listEmployeesRender}
                component={SearchableSelectInput}
                placeholder="Chọn người lấy cược"
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="BetCollectionReceiverId">Người nhận</Label>
              <Field
                type="select"
                name="BetCollectionReceiverId"
                options={normalizeToOptions(this.props.Receivers, composeDriverName)}
                component={SearchableSelectInput}
                placeholder="Chọn người nhận"
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="DepositStatus">Trạng thái</Label>
              <Field
                type="select"
                name="DepositStatus"
                defaultValue="DepositStatus"
                options={statusRender}
                component={SearchableSelectInput}
                placeholder="Chọn trạng thái"
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="b">Hình thức thanh toán</Label>
              <Field
                type="select"
                name="PaymentMethodId"
                defaultValue="PaymentMethodId"
                options={PaymentMethods}
                component={SearchableSelectInput}
                placeholder="Chọn hình thức thanh toán"
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        {/*<FormGroup>
          <Label for="d">Nơi hạ vỏ</Label>
          <Field
            name="ReturnContainerYard"
            type="text"
            component={renderField}
            label="Nhập vào nơi hạ vỏ"
          />
        </FormGroup>*/}
        <Row>
          <Col>
            <FormGroup>
              <Label for="c">Ngày lấy cược</Label>
              <Field name="ExecutionDate" type="date" component={renderField} label="Nhập ngày lấy" />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="d">Ngày trả cược</Label>
              <Field name="DepositReturnDate" type="date" component={renderField} label="Nhập giá" />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="TotalAmount">Tổng cược</Label>
              <Field
                name="TotalAmount"
                type="text"
                component={renderField}
                label="Nhập tổng cược"
                disabled
                normalize={(value) => formatNumberToReadableString(value)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="MoneyArising">Phí phát sinh</Label>
              <Field
                name="MoneyArising"
                type="text"
                component={renderField}
                label="Nhập phí phát sinh"
                normalize={(value) => normalizeInputToReadableString(value, true)}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="BetCollection">Đã thu</Label>
              <Field
                name="BetCollection"
                type="text"
                component={renderField}
                disabled
                normalize={(value) => normalizeInputToReadableString(value, true)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="Collection">Thu cược</Label>
              <Field
                name="Collection"
                type="text"
                component={renderField}
                label="Nhập thu cược"
                normalize={(value) => normalizeInputToReadableString(value, true)}
                onChange={(value) => this.onChangeCollection(value)}
              />
            </FormGroup>
          </Col>
        </Row>
        <FormGroup>
          <Label for="e">Ghi chú</Label>
          <Field name="Note" type="textarea" component={renderField} label="" />
        </FormGroup>

        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={submitting || pristine || invalid}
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

const mapStateToProps = (state, props) => {
  const formData = retrieveFormValues(state, 'depositShellManagement1');
  const ExecutionDate = props.modalStatus === 'edit' ? parseDateDisplay(props.defaultValue.ExecutionDate) : null;
  const DepositReturnDate =
    props.modalStatus === 'edit' ? parseDateDisplay(props.defaultValue.DepositReturnDate) : null;
  return {
    initialValues: {
      ...props.defaultValue,
      ExecutionDate: ExecutionDate,
      DepositReturnDate: DepositReturnDate,
      MoneyArising: formatNumberToReadableString(props.defaultValue?.MoneyArising ?? 0),
      BetCollection: formatNumberToReadableString(props.defaultValue ? props.defaultValue.BetCollection : ''),
      TotalAmount: formatNumberToReadableString(props.defaultValue ? props.defaultValue.TotalAmount : ''),
      Collection: 0,
      PaymentMethodId: props.defaultValue?.PaymentMethodId ?? 2
    },
    firstBet: props.defaultValue ? props.defaultValue.BetCollection : 0,
    listStatus: state.downPaymentSellReducers.listStatus,
    listEmployees: state.downPaymentSellReducers.listEmployees,
    Receivers: state.employeesReducer.listAll,
    formData
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getStatus: () => {
      dispatch(getStatus());
    },
    getEmployees: () => {
      dispatch(getEmployees());
    },
    change,
    getEmployeesByPosition: (id) => dispatch(getEmployeesByPosition(id))
  };
};

function validate(values) {
  const errors = {};
  //   validateField(values, "EmployeeId", [required("này")], errors);
  //   validateField(values, "DepositStatus", [required("này")], errors);
  //   validateField(values, "ExecutionDate", [required("này")], errors);
  //   validateField(values, "DepositReturnDate", [required("này")], errors);
  return errors;
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'depositShellManagement1',
    validate
  })(MyForm)
);
