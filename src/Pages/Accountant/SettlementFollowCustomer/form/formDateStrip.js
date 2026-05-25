import React from 'react';
import { connect, useSelector } from 'react-redux';
import { Button, Col, FormGroup, Label, Row } from 'reactstrap';
import { retrieveFormValues } from 'commons/utils';
import { required } from 'commons/ValidateType';
import moment from 'moment';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/FormComponent/renderField';

const checkReturnDateCustom = (value, allValues, props, name) => {
  const startDate = allValues.startDate;
  const endDate = allValues.endDate;
  if (!startDate || !endDate) return null;
  const msg = moment(startDate).isSameOrBefore(moment(endDate), 'hour')
    ? undefined
    : 'Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu';

  return msg;
};

function FormDateStrip(props) {
  const { handleSubmitModal, handleCloseModal, change, invalid } = props;
  const formData = useSelector((state) => retrieveFormValues(state, 'FormDateStripForm'));

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSubmitModal(formData);
  };

  const handleChaneEndDate = (event) => {
    const value = event?.target?.value;
    if (value && !formData?.DebitMonth) {
      change('DebitMonth', moment(value).format('YYYY-MM'));
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Row>
        <Col>
          <FormGroup>
            <Label>
              Chọn ngày bắt đầu <span style={{ color: 'red' }}>*</span>
            </Label>
            <Field
              validate={required}
              type="date"
              name="startDate"
              placeholder="Chọn ngày bắt đầu"
              component={renderField}
            ></Field>
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label>
              Chọn ngày kết thúc <span style={{ color: 'red' }}>*</span>
            </Label>
            <Field
              validate={[required, checkReturnDateCustom]}
              onChange={(event) => {
                handleChaneEndDate(event);
              }}
              type="date"
              name="endDate"
              placeholder="Chọn ngày kết thúc"
              component={renderField}
            ></Field>
          </FormGroup>
        </Col>
      </Row>
      <Row>
        <Col>
          {' '}
          <FormGroup>
            <Label>
              Chọn tháng debit <span style={{ color: 'red' }}>*</span>
            </Label>
            <Field
              validate={[required]}
              type="month"
              name="DebitMonth"
              placeholder="Chọn ngày kết thúc"
              component={renderField}
            ></Field>
          </FormGroup>
        </Col>
      </Row>
      <Row>
        <Col>
          <FormGroup className="submitSection">
            <Button disabled={invalid} className="submitBtn float-right" type="submit" color="success">
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            <Button className="submitBtn float-right ml-2" color="secondary" onClick={handleCloseModal}>
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
          </FormGroup>
        </Col>
      </Row>
    </form>
  );
}

const formatDate = (value) => {
  if (!value) return null;
  return moment(value).format('YYYY-MM-DD');
};

const formatDateMonth = (value) => {
  if (!value) return null;

  return moment(value).format('YYYY-MM');
};

const mapStateToProps = (state, props) => {
  const defaultValue = props.paymentTerm.length === 1 ? props.paymentTerm[0] : {};
  return {
    ...props,
    initialValues: {
      startDate: formatDate(defaultValue.StartDateText),
      endDate: formatDate(defaultValue.EndDateText),
      DebitMonth: formatDateMonth(defaultValue.DebitMonthText)
    }
  };
};

export default connect(mapStateToProps)(
  reduxForm({
    form: 'FormDateStripForm'
  })(FormDateStrip)
);
