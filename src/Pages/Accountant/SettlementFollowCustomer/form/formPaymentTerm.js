import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { required } from 'commons/ValidateType';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';

import 'Pages/Accountant/SettlementFollowCustomer/style.css';

class MyFormPaymentTerm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  render() {
    const { onSubmitPaymentTerm, handleCloseModal, submitting, pristine } = this.props;
    return (
      <React.Fragment>
        <Form onSubmit={this.props.handleSubmit(onSubmitPaymentTerm)}>
          <Row>
            <Col>
              <FormGroup>
                <Label for="DuePaymentDate">
                  Nhập hạn thanh toán <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  name="DuePaymentDate"
                  validate={required}
                  type="date"
                  component={renderField}
                  label="Nhập hạn thanh toán"
                ></Field>
              </FormGroup>
            </Col>
          </Row>

          <FormGroup className="submitSection">
            <Button disabled={submitting || pristine} className="submitBtn float-right" type="submit" color="success">
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseModal()}>
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
          </FormGroup>
        </Form>
      </React.Fragment>
    );
  }
}

const mapStateToProps = (state, props) => {
  return {
    ...props
  };
};

export default connect(mapStateToProps)(
  reduxForm({
    form: 'formPaymentTerm'
  })(MyFormPaymentTerm)
);
