import React from "react";
import { connect } from "react-redux";
import { Button, Col,Form, FormGroup, Label, Row } from "reactstrap";
import { checkValueSelect } from "commons/ValidateType";
import { Field, reduxForm } from "redux-form";
import SelectInput from "views/CustomInput/SelectInput";

import "Pages/Report/DeliveryDetailReport/style.css";
const customerNameType = [
  {
    value: 2,
    label: "Open",
  },
  {
    value: 3,
    label: "Close",
  },
];

class MyFormSubPayment extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  render() {
    const {
      pristine,
      submitting,
      handleCloseModal,
      onHandleSubmitSubPayment,
    } = this.props;
    return (
      <React.Fragment>
        <Form onSubmit={this.props.handleSubmit(onHandleSubmitSubPayment)}>
          <Row>
            <Col>
              <FormGroup>
                <Label for="statusId">Chọn trạng thái</Label>
                <Field
                  type="select"
                  name="statusId"
                  defaultValue="statusId"
                  options={customerNameType}
                  component={SelectInput}
                  placeholder="Chọn trạng thái"
                  validate={checkValueSelect}
                ></Field>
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
      </React.Fragment>
    );
  }
}

const mapStateToProps = (state, props) => {
  let Status =
    props.defaultValue !== undefined ? props.defaultValue.Status : null;
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      statusId: Status,
    },
  };
};

export default connect(mapStateToProps)(
  reduxForm({
    form: "formSubPayment",
  })(MyFormSubPayment)
);
