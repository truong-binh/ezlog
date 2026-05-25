import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { normalizeToOptions } from 'commons/SelectUtils';
import { maxLength } from 'commons/ValidateType';
import { PAYMENT_STATUS_ID_TRANSPORT_CODE_WITH_DRIVER_ACTIONS } from 'const/common';
import moment from 'moment';
import { change, Field, getFormValues, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

const max100 = maxLength(100);
class FormEdit extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  onChangeStatus = (e) => {
    const check = e?.value ?? null;
    const now = moment().format('yyyy-MM-DD');
    if (check === PAYMENT_STATUS_ID_TRANSPORT_CODE_WITH_DRIVER_ACTIONS.PAID) {
      if (!this.props.formData?.SettlementPaymentDate) {
        this.props.change('SettlementPaymentDate', now);
      }
    } else if (check === PAYMENT_STATUS_ID_TRANSPORT_CODE_WITH_DRIVER_ACTIONS.REQUEST) {
      if (!this.props.formData.AdvancePaymentDate) {
        this.props.change('AdvancePaymentDate', now);
      }
      this.props.change('SettlementPaymentDate', null);
    }
  };

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit } = this.props;
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="AdvancePayment">Tiền tạm ứng (VNĐ)</Label>
              <Field
                name="AdvancePayment"
                type="text"
                component={renderField}
                validate={[max100]}
                label="Nhập vào tiền tạm ứng"
                normalize={(value) => {
                  const valueWithoutComma = value.replaceAll(/(,|\D)/g, '');
                  const number = valueWithoutComma !== '' ? parseInt(valueWithoutComma) : '';
                  const formatedNumber = formatNumberToReadableString(number);
                  return formatedNumber;
                }}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="PaymentStatusId">Trạng thái thanh toán</Label>
              <Field
                type="select"
                name="PaymentStatusId"
                options={this.props.status}
                component={SearchableSelectInput}
                placeholder="Chọn trạng thái"
                onChange={this.onChangeStatus}
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="AdvancePaymentDate">Ngày tạm ứng</Label>
              <Field
                name="AdvancePaymentDate"
                type="date"
                component={renderField}
                label="Ngày tạm ứng"
                // disabled={isApprovalDisableEdit}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="SettlementPaymentDate">Ngày thanh toán</Label>
              <Field
                name="SettlementPaymentDate"
                type="date"
                component={renderField}
                label="Ngày thanh toán"
                // disabled={isApprovalDisableEdit}
              />
            </FormGroup>
          </Col>
        </Row>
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
  const formData = getFormValues('updateRouteCostFee')(state);
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      AdvancePaymentDate: props.defaultValue?.AdvancePaymentDate
        ? moment(props.defaultValue?.AdvancePaymentDate).format('yyyy-MM-DD')
        : null,
      SettlementPaymentDate: props.defaultValue?.SettlementPaymentDate
        ? moment(props.defaultValue?.SettlementPaymentDate).format('yyyy-MM-DD')
        : null
    },
    formData,
    status: normalizeToOptions(state.statusInfoStore.transportCostFeeStatusWithDriverAction, 'StatusName')
  };
};

export const mapDispatchToProps = (dispatch) => {
  return {
    change
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'updateRouteCostFee'
  })(FormEdit)
);
