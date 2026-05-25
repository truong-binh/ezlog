import React from 'react';
import { connect } from 'react-redux';
import { Button, Col,Form, FormGroup, Label, Row } from 'reactstrap';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { fommatCurrency } from 'commons/ValidateEditable';
import { CONSIGNMENT_STATUS_IS_CLOSE } from 'const/common';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';

import 'Pages/Accountant/SettlementFollowCustomer/style.css';
class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      shipCategory: '',
      isChangeCheckbox: false,
      isChecked: false
    };
  }

  componentDidMount() {
    let settlementAmount = this.props.defaultValue.SettlementAmount;
    let paymentReceived = this.props.defaultValue.PaymentReceived;
    if (
      parseInt(paymentReceived) > parseInt(settlementAmount) &&
      this.props.defaultValue.ConsignmentStatusId !== CONSIGNMENT_STATUS_IS_CLOSE
    ) {
      this.setState({ isChangeCheckbox: true });
    }
  }

  changeBtnCheckbox = (event) => {
    this.setState({ isChecked: !this.state.isChecked });
  };

  changeValueCurrencyAdd = (event) => {
    let value = event.target.value;
    let settlementAmount =
      this.props.defaultValue.SettlementAmount !== null ? this.props.defaultValue.SettlementAmount : 0;
    let paymentReceived =
      this.props.defaultValue.PaymentReceived !== null ? this.props.defaultValue.PaymentReceived : 0;

    if (value !== '' && !Number.isNaN(value)) {
      let valueInput = value.replaceAll(/,/g, '');
      let { defaultValue } = this.props;
      let total = parseInt(valueInput) + parseInt(paymentReceived);
      if (total < parseInt(settlementAmount) || (defaultValue.payReturn <= 0 && defaultValue)) {
        this.setState({ isChangeCheckbox: false });
      } else {
        this.setState({ isChangeCheckbox: true });
      }
    }
  };

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit } = this.props;
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="a">Tổng tiền</Label>
              <Field name="SettlementAmount" type="text" component={renderField} label="" props={{ disabled: true }} />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="b">Đã thanh toán</Label>
              <Field name="PaymentReceived" type="text" component={renderField} label="" props={{ disabled: true }} />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="payReturn">Tiền còn lại</Label>
              <Field name="payReturn" type="text" component={renderField} props={{ disabled: true }} />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            {!this.state.isChecked ? (
              <FormGroup>
                <Label for="payAdd">Tiền thanh toán thêm</Label>
                <Field
                  name="payAdd"
                  type="text"
                  component={renderField}
                  label="Nhập vào tiền thanh toán thêm"
                  // validate={[number]}
                  onChange={(event) => this.changeValueCurrencyAdd(event)}
                  normalize={(value) => {
                    const valueWithoutComma = value.replaceAll(/(,|\D)/g, '');
                    const number = valueWithoutComma !== '' ? parseInt(valueWithoutComma) : '';
                    const formatedNumber = formatNumberToReadableString(number);
                    return formatedNumber;
                  }}
                />
              </FormGroup>
            ) : (
              <FormGroup>
                <Label for="payAdd">Tiền thanh toán thêm</Label>
                <Field
                  name="payAdd"
                  type="text"
                  component={renderField}
                  label="Nhập vào tiền thanh toán thêm"
                  disabled
                  onChange={(event) => this.changeValueCurrencyAdd(event)}
                  normalize={(value) => {
                    const valueWithoutComma = value.replaceAll(/(,|\D)/g, '');
                    const number = valueWithoutComma !== '' ? parseInt(valueWithoutComma) : '';
                    const formatedNumber = formatNumberToReadableString(number);
                    return formatedNumber;
                  }}
                />
              </FormGroup>
            )}
          </Col>
        </Row>
        {/* {this.state.isChangeCheckbox ? (
          <FormGroup>
            <Label for="ConsignmentClose"></Label>
            <Field
              idName="close"
              name="ConsignmentClose"
              component={renderCheckboxField}
              className="ml-2"
              label="Đóng quyết toán"
              onChange={(e) => this.changeBtnCheckbox(e)}
              value={this.state.isChecked}
            />
          </FormGroup>
        ) : (
          <FormGroup>
            <Label for="ConsignmentClose"></Label>
            <Field
              name="ConsignmentClose"
              component={renderCheckboxField}
              className="ml-2"
              label="Đóng quyết toán"
              isDisable={true}
              //   checked={true}
            />
          </FormGroup>
        )} */}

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
      SettlementAmount: props.defaultValue !== undefined ? fommatCurrency(props.defaultValue.SettlementAmount) : null,
      PaymentReceived: props.defaultValue !== undefined ? fommatCurrency(props.defaultValue.PaymentReceived) : null,
      payReturn:
        props.defaultValue !== undefined
          ? fommatCurrency(
              parseInt(props.defaultValue.SettlementAmount !== null ? props.defaultValue.SettlementAmount : 0) -
                parseInt(props.defaultValue.PaymentReceived !== null ? props.defaultValue.PaymentReceived : 0)
            )
          : null
    }
  };
};

export default connect(mapStateToProps)(
  reduxForm({
    form: 'depositShellManagement'
  })(MyForm)
);
