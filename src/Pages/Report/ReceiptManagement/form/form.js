import React from 'react';
import { connect } from 'react-redux';
import { Button, Col,Form, FormGroup, Label, Row } from 'reactstrap';
import moment from 'moment';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/FormComponent/renderField';
class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  componentDidMount() {}

  render() {
    const { pristine, submitting, invalid, handleCloseModal, onHandleSubmit } = this.props;
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="a">Chuyển phơi phiếu cho khách hàng ?</Label>
              <Field
                name="EIRReceiverNotice"
                type="text"
                component={renderField}
                placeholder="Nhập thông tin chuyển phơi phiếu"
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="a">Ngày trả phơi phiếu</Label>
              <Field name="EIRReceiveDate" type="date" component={renderField} />
            </FormGroup>
          </Col>
        </Row>
        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={submitting || pristine || invalid}
            color="success"
            onClick={this.props.handleSubmit(this.props.onHandleSubmit)}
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

function validate(values) {
  // console.log('validate START', values);
  const errors = {};
  // check CustomerName
  //   validateField(
  //     values,
  //     "Address",
  //     [required("Địa chỉ"), hasMaxLength("Địa chỉ", 100)],
  //     errors
  //   );

  return errors;
}

const parseDateDisplay = (value) => {
  if (value === undefined || value === null) {
    return;
  } else {
    let date = value.slice(0, 10);
    return date;
  }
};

const mapStateToProps = (state, props) => {
  const { defaultValue } = props;
  return {
    initialValues: {
      ...props.defaultValue,
      EIRReceiveDate: defaultValue.EIRReceiveDate
        ? parseDateDisplay(defaultValue.EIRReceiveDate)
        : moment().format('YYYY-MM-DD')
    }
  };
};

export default connect(
  mapStateToProps,
  {}
)(
  reduxForm({
    form: 'receiptForm',
    validate
  })(MyForm)
);
