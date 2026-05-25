import React, { useEffect } from 'react';
import { connect, useDispatch, useSelector } from 'react-redux';
import { Button, Col, FormGroup, Label, Row } from 'reactstrap';
import { getAllBankAccount, getDebtBankAccountById } from 'actions/Debt2';
import { getValue } from 'commons/SelectUtils';
import { retrieveFormValues } from 'commons/utils';
import { maxLength, number, required } from 'commons/ValidateType';
import { Field, reduxForm } from 'redux-form';
import DateTimeField from 'views/CustomInput/DateTimeField';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';
import { normalizeInputToReadableString } from 'commons/MathUtils';
import { convertToNumber, formatedNumber } from 'commons/formatedNumber';
import { useMemo } from 'react';
const max20 = maxLength(20);

function FormPeriodResidualDebt(props) {
  const dispatch = useDispatch();
  const formData = useSelector((state) => retrieveFormValues(state, 'FormPeriodResidualDebt'));
  const { invalid, validate, handleSubmit } = props;

  useMemo(() => {
    const amount = convertToNumber(formData?.Quantity) * convertToNumber(formData?.UnitPrice);
    formData.Amount = formatedNumber(amount)
  }, [formData?.Quantity, formData?.UnitPrice])

  const getBankAccount = (value) => {
    props.change('BankInfoId', null);
    dispatch(getDebtBankAccountById(getValue(value)));
  };


  useEffect(() => {
    dispatch(getAllBankAccount());

    // if (props?.initialValues?.BankId) {
    //   getBankAccount(props.initialValues.BankId);
    // }
  }, []);
  return (
    <div>
      <Row>
        <Col>
          <FormGroup>
            <Label>
              Loại thanh toán <span style={{ color: 'red' }}>*</span>
            </Label>
            <Field
              type="input"
              name="PaymentTypeId"
              placeholder="Chọn phân loại"
              options={props.options.PaymentType}
              component={SearchableSelectInput}
              validate={[required]}
              disabled
            ></Field>
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label>
              Tên chi phí <span style={{ color: 'red' }}>*</span>
            </Label>
            <Field
              type="input"
              name="FeeName"
              placeholder="Nhập tên Chi phí"
              options={[]}
              component={renderField}
              validate={[required]}
            ></Field>
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label>Ngày thanh toán</Label>
            <Field
              type="input"
              name="PaymentDate"
              placeholder="Ngày thanh toán"
              options={[]}
              component={DateTimeField}
            ></Field>
          </FormGroup>
        </Col>
      </Row>
      <Row>
        <Col>
          <FormGroup>
            <Label>Số lượng</Label>
            <Field
              validate={[max20]}
              type="input"
              name="Quantity"
              normalize={(value) => normalizeInputToReadableString(value)}
              placeholder="Nhập số lượng"
              component={renderField}
            ></Field>
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label>Đơn giá</Label>
            <Field
              type="input"
              validate={[max20]}
              name="UnitPrice"
              normalize={(value) => normalizeInputToReadableString(value)}
              placeholder="Nhập đơn giá"
              component={renderField}
            ></Field>
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label>Thành tiền</Label>
            <Field disabled type="input" name="Amount" placeholder="0" component={renderField}></Field>
          </FormGroup>
        </Col>
      </Row>
      <Row>
        <Col>
          <FormGroup>
            <Label>Số hóa đơn</Label>
            <Field type="input" name="BuillNo" placeholder="Nhập số hóa đơn" component={renderField}></Field>
          </FormGroup>
        </Col>{' '}
        <Col>
          <FormGroup>
            <Label>Người giao</Label>
            <Field
              type="input"
              name="AccountantId"
              placeholder="Nhập người giao"
              options={props.options.Accounting}
              component={props.componentRender.AccountantId}
              disabled={props.disabled.AccountantId}
            ></Field>
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label>Người nhận</Label>
            <Field
              type="input"
              name="ReceiverId"
              placeholder="Nhập người nhận"
              options={props.options.Receiver}
              component={props.componentRender.ReceiverId}
              disabled={props.disabled.ReceiverId}
            ></Field>
          </FormGroup>
        </Col>
      </Row>
      <Row>
        <Col>
          <FormGroup>
            <Label>
              Số ngân hàng <span style={{ color: 'red' }}>*</span>
            </Label>
            <Field
              type="input"
              name="BankInfoId"
              placeholder="Chọn tài khoản"
              options={props.options.bankAccount}
              component={SearchableSelectInput}
              onChange={(value) => props.change('BankId', value?.BankAccountBranchId)}
              validate={[required]}
            ></Field>
          </FormGroup>
        </Col>{' '}
        <Col>
          <FormGroup>
            <Label>Ngân hàng</Label>
            <Field
              type="input"
              name="BankId"
              placeholder="Chọn ngân hàng"
              options={props.options.banks}
              component={SearchableSelectInput}
              onChange={(value) => getBankAccount(value)}
            ></Field>
          </FormGroup>
        </Col>{' '}
        <Col>
          <FormGroup>
            <Label>Số chứng từ</Label>
            <Field type="input" name="DocumentNo" placeholder="Nhập số chứng từ" component={renderField}></Field>
          </FormGroup>
        </Col>
      </Row>
      <Row>
        <Col>
          <FormGroup>
            <Label>Ghi chú</Label>
            <Field type="textarea" name="PaymentNote" placeholder="Ghi chú" component={renderField}></Field>
          </FormGroup>
        </Col>
      </Row>
      <Row>
        <Col>
          <FormGroup className="submitSection">
            <Button
              disabled={invalid}
              onClick={() => handleSubmit(formData)}
              className="submitBtn float-right"
              color="success"
            >
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            <Button className="submitBtn float-right ml-2" onClick={() => props.setOpenModal(false)} color="secondary">
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
          </FormGroup>
        </Col>
      </Row>
    </div>
  );
}

export default connect()(
  reduxForm({
    form: 'FormPeriodResidualDebt'
  })(FormPeriodResidualDebt)
);
