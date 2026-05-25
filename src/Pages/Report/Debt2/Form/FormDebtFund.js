import React, { useEffect } from 'react';
import { connect, useDispatch, useSelector } from 'react-redux';
import { Button, Col, FormGroup, Label, Row } from 'reactstrap';
import { getDebtAllBanks } from 'actions/Debt2';
import { normalizeToOptions } from 'commons/SelectUtils';
import { retrieveFormValues } from 'commons/utils';
import { required } from 'commons/ValidateType';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/FormComponent/renderField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

function FormDebtFund(props) {
  const dispatch = useDispatch();
  const { invalid, validate, handleSubmitBankInfo, closeOpenModal } = props;
  const { banks } = useSelector((state) => state.Debt2Store);
  const formData = useSelector((state) => retrieveFormValues(state, 'FormDebtFund'));

  useEffect(() => {
    dispatch(getDebtAllBanks());
  }, []);

  return (
    <div>
      <Row>
        <Col>
          <FormGroup>
            <Label>
              Ngân hàng <span style={{ color: 'red' }}>*</span>
            </Label>
            <Field
              type="input"
              name="BankAccountBranchId"
              placeholder="Chọn ngân hàng"
              options={normalizeToOptions(banks, 'Name')}
              component={SearchableSelectInput}
              validate={[required]}
            ></Field>
          </FormGroup>
        </Col>
      </Row>
      <Row>
        <Col>
          <FormGroup>
            <Label>
              Số tài khoản <span style={{ color: 'red' }}>*</span>
            </Label>
            <Field
              type="input"
              name="BankAccountNo"
              placeholder="Số tài khoản"
              component={renderField}
              validate={[required]}
            ></Field>
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label>
              Số tiền<span style={{ color: 'red' }}>*</span>
            </Label>
            <Field
              type="number"
              name="TotalMoney"
              placeholder="Số tiền"
              component={renderField}
              validate={[required]}
            ></Field>
          </FormGroup>
        </Col>
      </Row>
      <Row>
        <Col>
          <FormGroup className="submitSection">
            <Button
              disabled={invalid}
              onClick={() => {
                handleSubmitBankInfo(formData);
              }}
              className="submitBtn float-right"
              color="success"
            >
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            <Button onClick={closeOpenModal} className="submitBtn float-right ml-2" color="secondary">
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
    form: 'FormDebtFund'
  })(FormDebtFund)
);
