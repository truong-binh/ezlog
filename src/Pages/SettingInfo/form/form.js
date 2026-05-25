import React from "react";
import { connect } from "react-redux";
import { Button, Col,Form, FormGroup, Label, Row } from "reactstrap";
import {
  getAll,
  getCity,
  getDistrict,
  getSubDistrictByDistrict,
} from "actions/employees";
// import renderTagsInput from "../../../views/FormComponent/renderTagsInput";
// import {
//   doPhoneNumberHasCorrectFormat,
//   formatPhoneNumber,
//   hasMaxLength,
//   validatePhoneNumbers,
//   validateField,
// } from "../../../commons/ValidateUtils";
import { mapValueToFieldReport } from "commons/utils";
import {
  maxLength,
  //   email,
  number,
  required,
  //   checkValueSelect,
  //   checkDate,
} from "commons/ValidateType";
import { Field, reduxForm } from "redux-form";
// import SelectInput from "../../../views/CustomInput/SelectInput";
import renderField from "views/CustomInput/ValidateField";

import "Pages/SettingInfo/style.css";

const max100 = maxLength(100);
const max30 = maxLength(30);
const max250 = maxLength(250);
const max12 = maxLength(12);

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
      handleCloseForm,
      //   onHandleSubmit,
    } = this.props;
    return (
      <Form>
        <Row>
          <Col>
            <FormGroup>
              <Label for="CompanyName">Tên công ty</Label>
              <Field
                name="CompanyName"
                type="text"
                validate={[max100]}
                component={renderField}
                label="Nhập vào tên công ty"
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Taxcode">Mã số thuế</Label>
              <Field
                name="Taxcode"
                type="text"
                validate={[max30, number]}
                component={renderField}
                label="Nhập vào mã số thuế"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="PhoneNumber">Số điện thoại</Label>
              <Field
                name="PhoneNumber"
                type="text"
                component={renderField}
                validate={[number, max12, required]}
                // isValidFormat={doPhoneNumberHasCorrectFormat}
                // formatValue={formatPhoneNumber}
                label="Nhập vào số ĐT"
              />
            </FormGroup>
          </Col>
        </Row>

        <FormGroup>
          <Label for="Address">Địa chỉ chi tiết</Label>
          <Field
            name="Address"
            type="textarea"
            validate={[max250, required]}
            component={renderField}
            label="Nhập vào địa chỉ chi tiết"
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
            onClick={() => handleCloseForm()}
          >
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </FormGroup>
      </Form>
    );
  }
}

const mapStateToProps = (state, props) => {
  let { defaultValue } = props;
  let array = defaultValue ? defaultValue : [];
  let companyName = mapValueToFieldReport(array, "Report_Company_Name");
  let address = mapValueToFieldReport(array, "Report_Company_Address");
  let taxCode = mapValueToFieldReport(array, "Report_Company_Tax_Code");
  let phone = mapValueToFieldReport(array, "Report_Company_Phone");
  const companyNameField = companyName ? companyName : "";
  const addressField = address ? address : "";
  const taxCodeField = taxCode ? taxCode : "";
  const phoneField = phone ? phone : "";

  return {
    ...props,
    ...state,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      CompanyName: companyNameField,
      Taxcode: taxCodeField,
      PhoneNumber: phoneField,
      Address: addressField,
    },
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAll: () => {
      dispatch(getAll());
    },
    getCity: () => {
      dispatch(getCity());
    },
    getDistrict: (id) => {
      dispatch(getDistrict(id));
    },
    getSubDistrictByDistrict: (id) => {
      dispatch(getSubDistrictByDistrict(id));
    },
  };
};

// function validate(values) {
//   // console.log('validate START', values);
//   const errors = {};
//   // Check PhoneNumber
//   validateField(
//     values,
//     "PhoneNumber",
//     [
//       hasMaxLength("Số điện thoại", 20),
//       validatePhoneNumbers("Số điện thoại", 50),
//     ],
//     errors
//   );

//   return errors;
// }

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: "editHeaderReport",
    // validate,
  })(MyForm)
);
