import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label,Row } from 'reactstrap';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { parseDateToStringSearch } from 'Pages/MobileWeb/Components/CommonsDate';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import renderCheckboxField from 'views/FormComponent/renderCheckboxField';

class FormInputFee extends React.Component {
  constructor(props) {
    super(props);
    this.state = { isExist: false };
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.defaultValue !== nextProps.defaultValue) {
      const statusTransport =
        nextProps.defaultValue && nextProps.defaultValue.TrunckingStatus
          ? nextProps.defaultValue.TrunckingStatus.Abbr
          : '';
      const isEdit = statusTransport === 'Chưa vận chuyển';
      const driverReceiveStatus =
        nextProps.defaultValue && nextProps.defaultValue.ReceiveStatus ? nextProps.defaultValue.ReceiveStatus.Id : '';
      this.props.initialize({
        ...nextProps.defaultValue,
        ReturnTruckingFeeDate:
          nextProps.defaultValue && nextProps.defaultValue.ReturnTruckingFeeDate
            ? nextProps.defaultValue.ReturnTruckingFeeDate.slice(0, 10)
            : parseDateToStringSearch(new Date()),
        RealBulkUnitPrice:
          nextProps.defaultValue & (nextProps.defaultValue.RealBulkUnitPrice !== null) &&
          nextProps.defaultValue.RealBulkUnitPrice !== ''
            ? nextProps.defaultValue.RealBulkUnitPrice
            : 0,
        IsCheckFee: driverReceiveStatus === 31 && isEdit === false && driverReceiveStatus !== '' ? true : false
      });
    }
  }

  render() {
    const { pristine, submitting, invalid, onHandleSubmit, defaultValue } = this.props;
    const statusTransport = defaultValue && defaultValue.TrunckingStatus ? defaultValue.TrunckingStatus.Abbr : '';
    const isEdit = statusTransport === 'Chưa vận chuyển';
    const driverReceiveStatus = defaultValue && defaultValue.ReceiveStatus ? defaultValue.ReceiveStatus.Abbr : '';
    const isCheckReceivedFee = driverReceiveStatus === 'Lái xe nhận' || driverReceiveStatus === 'Lái xe đã nhận';
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row className="pb-3">
          <Col>
            <Label for="OverTime">Số ngày lưu ca</Label>
            <Field name="OverTime" type="number" component={renderField} label="Số ngày lưu ca" disabled />
          </Col>
        </Row>
        <Row className="pb-3">
          <Col>
            <Label for="OverTime">Tiền lưu ca</Label>
            <Field
              name="OverTimePrice"
              type="text"
              component={renderField}
              label="Tiền lưu ca"
              normalize={(value) => {
                const valueWithoutComma = value.replaceAll(/(,|\D)/g, '');
                const number = valueWithoutComma !== '' ? parseInt(valueWithoutComma) : '';
                const formatedNumber = formatNumberToReadableString(number);
                return formatedNumber;
              }}
              disabled
            />
          </Col>
        </Row>
        <Row className="pb-3">
          <Col>
            <Label for="RealBulkUnitPrice">Cước phải thu</Label>
            <Field
              name="RealBulkUnitPrice"
              type="text"
              component={renderField}
              label="Cước phải thu"
              normalize={(value) => {
                const valueWithoutComma = value.replaceAll(/(,|\D)/g, '');
                const number = valueWithoutComma !== '' ? parseInt(valueWithoutComma) : '';
                const formatedNumber = formatNumberToReadableString(number);
                return formatedNumber;
              }}
              disabled
            />
          </Col>
        </Row>
        <Row className="pb-3">
          <Col>
            <Field
              name="ReturnTruckingFeeDate"
              type="date"
              component={renderField}
              placeholder="Ngày thu"
              disabled={isEdit || !isCheckReceivedFee}
            />
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Field
                idName="test4"
                name="IsCheckFee"
                component={renderCheckboxField}
                className="ml-2"
                label="Đã thu cước"
                isDisable={!isCheckReceivedFee}
              />
            </FormGroup>
          </Col>
        </Row>

        <FormGroup className="submitSection text-center">
          <Button
            className="submitBtn"
            type="submit"
            size="sm"
            disabled={submitting || invalid || isEdit || !isCheckReceivedFee}
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Xác nhận
          </Button>
        </FormGroup>
      </Form>
    );
  }
}

const mapStateToProps = (state, props) => {
  return {
    ...props,
    ...state,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      ReturnTruckingFeeDate:
        props.defaultValue && props.defaultValue.ReturnTruckingFeeDate
          ? props.defaultValue.ReturnTruckingFeeDate.slice(0, 10)
          : parseDateToStringSearch(new Date()),
      RealBulkUnitPrice:
        props.defaultValue &&
        props.defaultValue.RealBulkUnitPrice !== null &&
        props.defaultValue.RealBulkUnitPrice !== ''
          ? props.defaultValue.RealBulkUnitPrice
          : 0
    }
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    // getAll: () => {
    //   dispatch(getAll());
    // },
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'formInputFeeInfo'
  })(FormInputFee)
);
