import React from "react";
import { connect } from "react-redux";
import { Button, Col,Form, FormGroup, Label, Row } from "reactstrap";
import { required } from "commons/ValidateType";
import _ from "lodash";
import { Field, formValueSelector,reduxForm } from "redux-form";
import renderField from "views/CustomInput/ValidateField";

import "Pages/Accountant/DownPaymentOfOrder/style.css";

class FormDelete extends React.Component {
  constructor(props) {
    super(props);
    this.state = { acceptDelete: false };
  }

  findItemValid = (array, code) => {
    const dataItemValid = _.find(array, function (item) {
      return item.ReceiptCode === code;
    });
    return dataItemValid;
  };

  render() {
    const {
      pristine,
      submitting,
      handleCloseModal,
      onHandleSubmitDelete,
      defaultValueDelete,
      valueCode,
    } = this.props;
    const datas = defaultValueDelete.ReceiptAdvancePayment;
    const datasWithStatusOpen = _.filter(datas, function (item) {
      return item.Status === 2;
    });
    const dataItemValid = this.findItemValid(datasWithStatusOpen, valueCode);
    const acceptDelete = dataItemValid !== undefined && dataItemValid !== null;

    return (
      <React.Fragment>
        <Form onSubmit={this.props.handleSubmit(onHandleSubmitDelete)}>
          <Row>
            <Col>
              <FormGroup>
                <Label for="code">Nhập vào mã tạm ứng cần xóa</Label>
                <Field
                  type="text"
                  name="code"
                  component={renderField}
                  validate={required}
                ></Field>
              </FormGroup>
            </Col>
          </Row>

          <FormGroup className="submitSection">
            <Button
              className="submitBtn float-right"
              type="submit"
              disabled={submitting || pristine || !acceptDelete}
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
  const selector = formValueSelector("formDeleteDownpaymentOrderAccounting");
  const valueCode = selector(state, "code");
  let Status =
    props.defaultValue !== undefined ? props.defaultValue.Status : null;
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      statusId: Status,
    },
    valueCode,
  };
};

export default connect(mapStateToProps)(
  reduxForm({
    form: "formDeleteDownpaymentOrderAccounting",
  })(FormDelete)
);
