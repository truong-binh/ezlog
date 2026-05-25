import React from "react";
import { connect } from "react-redux";
import { Button, Col,Form, FormGroup, Label, Row } from "reactstrap";
import { Field, reduxForm } from "redux-form";
import renderField from "views/CustomInput/ValidateField";

import "Pages/Report/MaintenanceAndRepair/style.css";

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
                label=""
                focus
              />
            </FormGroup>
          </Col>
        </Row>

        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right ml-2"
            color="secondary"
            onClick={() => handleCloseModal()}
          >
            Hủy
          </Button>
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={submitting || pristine}
            color="primary"
          >
            Lưu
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
