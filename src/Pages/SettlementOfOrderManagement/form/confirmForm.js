import React from "react";
import { connect } from "react-redux";
import { Button, Col,Form, FormGroup, Label, Row } from "reactstrap";
import { checkValueSelect } from "commons/ValidateType";
import { Field, reduxForm } from "redux-form";
import SelectInput from "views/CustomInput/SelectInput";

import "Pages/SettlementOfOrderManagement/style.css";
const customerNameType = [
  {
    value: 2,
    label: "Mở",
  },
  {
    value: 3,
    label: "Đóng",
  },
];

class ConfirmForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  render() {
    const {
      pristine,
      submitting,
      handleCloseModal,
      onHandleSubmit,
    } = this.props;
    return (
      <React.Fragment>
        <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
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
  let paymentOnBehalfStatusId =
    props.defaultValue !== undefined
      ? props.defaultValue.PaymentOnBehalfStatusId
      : null;
  let internalSettlementStatusId =
    props.defaultValue !== undefined
      ? props.defaultValue.InternalSettlementStatusId
      : null;
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      statusId:
        props.modalStatus === "behaft"
          ? paymentOnBehalfStatusId
          : internalSettlementStatusId,
    },
  };
};

export default connect(mapStateToProps)(
  reduxForm({
    form: "depositShellManagement",
  })(ConfirmForm)
);
