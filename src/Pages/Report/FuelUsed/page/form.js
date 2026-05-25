import React from "react";
import { connect } from "react-redux";
import { Button, Col, Form, FormGroup, Label, Row } from "reactstrap";
import { Field, reduxForm } from "redux-form";
import renderField from "views/CustomInput/ValidateField";

import "Pages/Report/FuelUsed/style.css";

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }
  render() {
    const {
      pristine,
      submitting,
      handleCloseModal,
      onHandleSubmit
    } = this.props;
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="cost">
                Đơn giá <span style={{ color: "red" }}>*</span>
              </Label>
              <Field
                name="cost"
                type="text"
                component={renderField}
                label="Nhập vào đơn giá"
                focus
              />
            </FormGroup>
          </Col>
        </Row>

        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={submitting || pristine}
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button
            className="submitBtn float-right ml-2"
            color="secondary"
            onClick={() => handleCloseModal()}
          >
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
      ...props.defaultValue
    }
  };
};

export default connect(mapStateToProps)(
  reduxForm({
    form: "FuelUsed"
  })(MyForm)
);
