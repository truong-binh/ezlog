import React, { Component } from "react";
import DropZone from "react-dropzone";
import { connect } from "react-redux";
import { Button, Col, Form, FormGroup, Label, Row } from "reactstrap";
import { getAll } from "actions/employees";
import { isEmptyObject, isNull, isNullOrEmpty } from "commons/utils";
import {
  doEmailHasCorrectFormat,
  doPhoneNumberHasCorrectFormat,
  formatPhoneNumber,
  hasMaxLength,
  required,
  trimSpaceAndSpecialCharacterForUserName,
  validateEmails,
  validateField,
  validatePhoneNumbers,
} from "commons/ValidateUtils";
import { USER_STATUS_ACTIVE, USER_STATUS_INACTIVE } from "const/common";
import httpClient from "HttpClient";
import { Field, formValueSelector, reduxForm } from "redux-form";
import { OverlayWrapper } from "views/ConditionalWrapper";
import FileInputContainer from "views/FileInput";
import renderField from "views/FormComponent/renderField";
import renderTagsInput from "views/FormComponent/renderTagsInput";
// React select
import SearchableSelectInput from "views/FormComponent/SearchableSelectInput";
import SelectInput from "views/FormComponent/SelectInput";

const activity = [
  {
    label: USER_STATUS_ACTIVE,
    value: true,
  },
  {
    label: USER_STATUS_INACTIVE,
    value: false,
  },
];
class EditUserManagement extends Component {
  constructor(props) {
    super(props);
    this.state = {
      formValue: {},
      SignatureFileName: "",
      checkEditProfileImg: false,
      imageFiles: props.defaultValue?.SignatureImageDetail
        ? [
            {
              ...props.defaultValue?.SignatureImageDetail,
              preview: `/avatars/${props.defaultValue?.SignatureImageDetail?.Url}`,
              name: props.defaultValue?.SignatureImageDetail?.Name,
              size: props.defaultValue?.SignatureImageDetail?.Size,
            },
          ]
        : [],
      imagesDefault: props.defaultValue?.FaceImageDetail
        ? [
            {
              ...props.defaultValue?.FaceImageDetail,
              preview: `/avatars/${props.defaultValue?.FaceImageDetail?.Url}`,
              name: props.defaultValue?.FaceImageDetail?.Name,
              size: props.defaultValue?.FaceImageDetail?.Size,
            },
          ]
        : [
            {
              type: "image",
              preview: "/assets/img/defaultAvt.png",
              name: "defaultAvt.png",
              size: 3284,
            },
          ],
    };
  }

  static getDerivedStateFromProps(props, state) {
    if (state.formValue !== props.formValue) {
      return {
        ...state,
        formValue: props.formValue,
      };
    }
    return state;
  }

  onBlurFullName = (event) => {
    const fullName = this.state.formValue.FullName;
    const displayName = this.state.formValue.DisplayName;
    if (!displayName && fullName) {
      this.props.change("DisplayName", fullName);
    }
  };

  handleChange = (acceptedFiles) => {
    this.props.change("SignatureImage", acceptedFiles);
  };

  onChangeFaceImage = (value) => {
    this.setState({ imagesDefault: value, checkEditProfileImg: true });
    if (value[0]) {
      this.props.change("FaceImage", value);
    } else {
      this.props.change("FaceImage", [
        {
          preview: "/assets/img/defaultAvt.png",
          name: "defaultAvt.png",
          size: 3284,
        },
      ]);
    }
  };

  componentDidMount() {
    this.props.getAll();
  }

  changeEmployees = (item) => {
    if (item) {
      this.props.change("FullName", item.label);
      this.props.change("DisplayName", item.label);
    } else {
      this.props.change("FullName", "");
      this.props.change("DisplayName", "");
    }
  };

  downloadImage = async (urlImg) => {
    const imageUrl = `/avatars/${urlImg}`; // Đường dẫn API hoặc ảnh
    const response = await fetch(imageUrl);
    const blob = await response.blob();

    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "downloaded.jpg";
    document.body.appendChild(a);
    a.click();

    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  render() {
    const {
      handleSubmit,
      pristine,
      submitting,
      invalid,
      onHandleSubmit,
      handleCloseModal,
      listAll,
    } = this.props;
    const employees = listAll
      ? listAll.map((el) => {
          const firstName = el?.FirstName ?? "";
          const lastName = el?.LastName ?? "";
          const name = firstName + " " + lastName;
          return {
            value: el.Id,
            label: name,
          };
        })
      : [];
    const isEditModal = this.props.defaultValue && this.props.defaultValue.Id;
    const requiredPassWord = !isEditModal;
    const requiredConfirmationPassWord = !!this.props.formValue.Password;
    const imageUrl = this.props.defaultValue?.SignatureImageDetail?.Url;
    return (
      <OverlayWrapper active={this.props.loading || this.props.loadingSelect}>
        <Form
          onSubmit={(event) => {
            event.preventDefault();
            handleSubmit(onHandleSubmit);
          }}
        >
          {isEditModal ? (
            <Field type="hidden" name="Id" component={renderField} />
          ) : null}
          <Row>
            <Col>
              <FormGroup>
                <Label for="carLicense">
                  Tên đăng nhập
                  <span style={{ color: "red" }}>&nbsp;*</span>
                </Label>
                <Field
                  type="text"
                  name="UserName"
                  component={renderField}
                  // validate={[required, hasMaxLength('Tên đăng nhập', 50)]}
                  label="Nhập tên đăng nhập"
                  disabled={isEditModal}
                  normalize={(value) =>
                    trimSpaceAndSpecialCharacterForUserName(value)
                  }
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="">
                  Mật khẩu
                  {requiredPassWord && (
                    <span style={{ color: "red" }}>&nbsp;*</span>
                  )}
                </Label>
                <Field
                  placeholder="Nhập mật khẩu"
                  type="password"
                  name="Password"
                  component={renderField}
                  // validate={[hasMaxLength('Mật khẩu', 50)]}
                  label="Nhập mật khẩu"
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="">
                  Nhập lại mật khẩu
                  {requiredConfirmationPassWord && (
                    <span style={{ color: "red" }}>&nbsp;*</span>
                  )}
                </Label>
                <Field
                  placeholder="Nhập lại mật khẩu"
                  type="password"
                  name="ConfirmPassword"
                  component={renderField}
                  label="Nhập mật khẩu"
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="activity">
                  Nhân viên
                  <span style={{ color: "red" }}></span>
                </Label>
                <Field
                  type="select"
                  name="EmployeeInfoId"
                  options={employees}
                  component={SearchableSelectInput}
                  placeholder="Chọn nhân viên"
                  onChange={this.changeEmployees}
                />
              </FormGroup>
            </Col>
            <Col></Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="carLicense">
                  Họ tên
                  <span style={{ color: "red" }}>&nbsp;*</span>
                </Label>
                <Field
                  type="text"
                  name="FullName"
                  component={renderField}
                  label="Họ tên"
                  onBlur={this.onBlurFullName}
                  // validate={[required, hasMaxLength('Họ tên', 150)]}
                />
              </FormGroup>
              <FormGroup>
                <Label for="carLicense">
                  Tên hiển thị
                  <span style={{ color: "red" }}>&nbsp;*</span>
                </Label>
                <Field
                  type="text"
                  name="DisplayName"
                  component={renderField}
                  label="Nhập tên hiển thị"
                  // validate={[required, hasMaxLength('Tên hiển thị', 150)]}
                />
              </FormGroup>
              <FormGroup>
                <Label for="email">Email</Label>
                <Field
                  type="email"
                  name="Email"
                  component={renderTagsInput}
                  placeholder="Nhập địa chỉ email"
                  isValidFormat={doEmailHasCorrectFormat}
                />
              </FormGroup>
              <FormGroup>
                <Label for="phone">Số điện thoại</Label>
                <Field
                  type="text"
                  name="PhoneNumber"
                  component={renderTagsInput}
                  placeholder="Nhập số điện thoại"
                  isValidFormat={doPhoneNumberHasCorrectFormat}
                  formatValue={formatPhoneNumber}
                />
              </FormGroup>{" "}
              <FormGroup>
                <Label for="activity">
                  Hoạt động
                  <span style={{ color: "red" }}>&nbsp;*</span>
                </Label>
                <Field
                  type="select"
                  name="Actived"
                  options={activity}
                  component={SelectInput}
                  placeholder="Chọn hoạt động"
                  normalize={(value) =>
                    value === "true"
                      ? true
                      : value === "false"
                        ? false
                        : undefined
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="FaceImageDisplay">Ảnh cá nhân</Label>
                <Field
                  component={FileInputContainer}
                  imageFiles={this.state.imagesDefault}
                  name="FaceImageDisplay"
                  isTitle={false}
                  multiple={false}
                  onChange={(value) => this.onChangeFaceImage(value)}
                />
                <Field
                  type="hidden"
                  name="FaceImage"
                  component={renderField}
                ></Field>
              </FormGroup>
              <FormGroup>
                <Label for="SignatureImage ">
                  Chữ ký cá nhân{" "}
                  {!isNullOrEmpty(imageUrl) ? (
                    <a
                      className="text-info"
                      onClick={() => this.downloadImage(imageUrl)}
                    >
                      Tải ảnh xuống
                    </a>
                  ) : null}
                </Label>
                <DropZone
                  accept="image/jpeg, image/png, image/gif, image/bmp"
                  name="SignatureImage"
                  multiple={false}
                  onDrop={(acceptedFiles) => {
                    this.props.change("SignatureInput", acceptedFiles[0].name);
                    this.setState({ imageFiles: acceptedFiles });
                  }}
                  onChange={(acceptedFiles) => this.handleChange(acceptedFiles)}
                >
                  {({ getRootProps, getInputProps }) => (
                    <section>
                      <div {...getRootProps()}>
                        <input {...getInputProps()} />
                        <Field
                          style={{ cursor: "pointer" }}
                          component={renderField}
                          name="SignatureInput"
                          type="text"
                          label="Chọn ảnh chữ ký"
                          // value={this.state.SignatureFileName}
                        ></Field>
                      </div>
                    </section>
                  )}
                </DropZone>
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="SysGroups">
                  Chọn nhóm
                  <span style={{ color: "red" }}>&nbsp;*</span>
                </Label>
                <Field
                  type="select"
                  name="SysGroups"
                  options={this.props.groups}
                  component={SearchableSelectInput}
                  placeholder="Chọn nhóm"
                  multi
                  closeMenuOnSelect={false}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="Description">Mô tả</Label>
                <Field
                  type="textarea"
                  name="Description"
                  component={renderField}
                  label="Mô tả"
                />
              </FormGroup>
            </Col>
          </Row>
          <FormGroup className="submitSection">
            <Button
              className="submitBtn float-right"
              type="submit"
              disabled={submitting || pristine || invalid}
              color="success"
              onClick={handleSubmit((values) =>
                onHandleSubmit({
                  ...values,
                  checkEditProfileImg: this.state.checkEditProfileImg,
                  SignatureImage: this.state.imageFiles.map((file) => ({
                    ...file,
                    preview: file.preview
                      ? file.preview
                      : URL.createObjectURL(file),
                    name: file.name ? file.name : file.path,
                  })),
                }),
              )}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            <Button
              style={{ marginRight: "20px" }}
              className="submitBtn float-right ml-2"
              color="secondary"
              onClick={() => handleCloseModal()}
            >
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
          </FormGroup>
        </Form>
      </OverlayWrapper>
    );
  }
}

const selector = formValueSelector("UserForm");

const mapStateToProps = (state, props) => {
  // console.log('this.props: , props', props.defaultValue);
  return {
    ...state.userStore,
    initialValues: {
      ...props.defaultValue,
      Actived:
        !props.defaultValue || !props.defaultValue.Actived
          ? true
          : props.defaultValue.Actived,
      SignatureInput: props.defaultValue?.SignatureImageDetail?.Name
        ? props.defaultValue.SignatureImageDetail.Name
        : "",
    },
    formValue: {
      Password: selector(state, "Password"),
      FullName: selector(state, "FullName"),
      DisplayName: selector(state, "DisplayName"),
    },
    listAll: state.employeesReducer.listAll,
    loadingSelect: state.employeesReducer.loadingSelect,
  };
};

function validate(values) {
  // console.log('validate START', values);
  const errors = {};
  // check UserName
  validateField(
    values,
    "UserName",
    [required("Tên đăng nhập"), hasMaxLength("Tên đăng nhập", 50)],
    errors,
  );

  // Check password
  if (!values.Id && (values.Password === "" || values.Password === undefined)) {
    errors.Password = {
      message: "Bạn phải nhập mật khẩu",
    };
  } else if (values.Password && values.Password !== values.ConfirmPassword) {
    errors.ConfirmPassword = {
      message: "Mật khẩu xác nhận không khớp với mật khẩu.",
    };
  }
  // Check FullName
  validateField(
    values,
    "FullName",
    [required("Họ tên"), hasMaxLength("Họ tên", 150)],
    errors,
  );
  // Check DisplayName
  validateField(
    values,
    "DisplayName",
    [required("Tên hiển thị"), hasMaxLength("Tên hiển thị", 150)],
    errors,
  );
  // Check Email
  validateField(values, "Email", [validateEmails("Email", 50)], errors);
  // Check PhoneNumber
  validateField(
    values,
    "PhoneNumber",
    [validatePhoneNumbers("Số điện thoại", 50)],
    errors,
  );
  // Check actived
  if (values.Actived === undefined) {
    errors.Actived = {
      message: "Bạn phải chọn trạng thái hoạt động.",
    };
  }
  // Check groups
  if (!values.SysGroups || values.SysGroups.length === 0) {
    // console.log('SysGroups is invalid');
    errors.SysGroups = {
      message: "Bạn phải chọn người dùng thuộc nhóm nào.",
    };
  } else {
    // console.log('SysGroups is valid');
  }

  validateField(values, "Description", [hasMaxLength("Mô tả", 50)], errors);
  //validate ảnh chữ ký
  // validateField(values, 'SignatureInput', [required('ảnh chữ ký')], errors);
  // console.log('validate END', errors);
  return errors;
}

function asyncValidate(values) {
  const username = values.UserName;
  return httpClient.get(`/User/getByUserName/${username}`).then((res) => {
    const usernameHasExisted =
      !isNull(res.data.data) && !isEmptyObject(res.data.data);
    const isCreateCase = values.Id ? false : true;
    if (isCreateCase && usernameHasExisted) {
      throw Object.assign({
        UserName: {
          message: "Tên đăng nhập này đã tồn tại",
        },
      });
    }
  });
}

const mapDispatchToProps = (dispatch) => {
  return {
    getAll: () => {
      dispatch(getAll());
    },
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(
  reduxForm({
    form: "UserForm", // a unique identifier for this form,
    validate,
    asyncValidate,
  })(EditUserManagement),
);
