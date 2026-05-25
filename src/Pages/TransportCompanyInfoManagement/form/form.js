import React from "react";
import { connect } from "react-redux";
import { Button, Col,Form, FormGroup, Label, Row } from "reactstrap";
import { maxLength,required } from "commons/ValidateType";
import {
  doPhoneNumberHasCorrectFormat,
  formatPhoneNumber,
  hasMaxLength,
  validateField,
  validatePhoneNumbers,
} from "commons/ValidateUtils";
import { Field, reduxForm } from "redux-form";
import renderField from "views/CustomInput/ValidateField";
import renderTagsInput from "views/FormComponent/renderTagsInput";

import "Pages/TransportCompanyInfoManagement/style.css";

const max100 = maxLength(100);
const max30 = maxLength(30);
const max250 = maxLength(250);

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      valueJob: "",
      valueSex: "",
      isExist: false,
      isExistEmployeeCode: false,
      isUpdateValueJob: false,
      displayDriverInfo: false,
      cityId: "",
      districtId: "",
      isClearCity: false,
      isClearDistrict: false,
      valueDistrict: { label: 1, value: 1 },
      valueSubDistrict: {},
      valueCity: {},
    };
  }

  render() {
    const {
      pristine,
      invalid,
      submitting,
      handleCloseModal,
      onHandleSubmit,
    } = this.props;
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="a">
                Tên công ty
                <span style={{ color: "red" }}>*</span>
              </Label>
              <Field
                name="TransportCompany"
                type="text"
                validate={[max100, required]}
                component={renderField}
                label="Nhập vào tên công ty"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="LastName">Viết tắt</Label>
              <Field
                name="Abbr"
                type="text"
                validate={[max30]}
                component={renderField}
                label="Nhập vào tên viết tắt"
              />
            </FormGroup>
          </Col>
        </Row>
        <FormGroup>
          <Label for="PhoneNumber">Số điện thoại</Label>
          <Field
            name="PhoneNumber"
            type="textarea"
            component={renderTagsInput}
            isValidFormat={doPhoneNumberHasCorrectFormat}
            formatValue={formatPhoneNumber}
            label="Nhập vào số ĐT"
          />
        </FormGroup>
        <FormGroup>
          <Label for="Note">Ghi chú</Label>
          <Field
            name="Note"
            type="textarea"
            validate={max250}
            component={renderField}
            label="Nhập vào ghi chú"
          />
        </FormGroup>

        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={submitting || pristine || invalid}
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
    ...state,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
    },
  };
};

function validate(values) {
  const errors = {};
  // Check PhoneNumber
  validateField(
    values,
    "PhoneNumber",
    [
      hasMaxLength("Số điện thoại", 50),
      validatePhoneNumbers("Số điện thoại", 50),
    ],
    errors
  );

  return errors;
}

export default connect(mapStateToProps)(
  reduxForm({
    form: "tranportCompanyInfoManagement",
    validate,
  })(MyForm)
);
