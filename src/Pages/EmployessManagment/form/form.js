import React from "react";
import { connect } from "react-redux";
import { Button, Col, Form, FormGroup, Label, Row } from "reactstrap";
import {
  getAll,
  getBanks,
  getCity,
  getDistrict,
  getSubDistrictByDistrict,
} from "actions/employees";
import { getAllDepartment } from "actions/report/importRepairPayment";
import {
  formatNumberToReadableString,
  normalizeInputToReadableString,
  numberOf,
} from "commons/MathUtils";
import { getValue } from "commons/SelectUtils";
import { formmatDateToYYYYMMDD, retrieveFormValues } from "commons/utils";
import {
  checkDate,
  //   checkValidExist,
  checkValueSelect,
  email,
  maxLength,
  maxValue,
  minValue,
  required,
} from "commons/ValidateType";
import {
  doPhoneNumberHasCorrectFormat,
  formatPhoneNumber,
  hasMaxLength,
  validateField,
  validatePhoneNumbers,
} from "commons/ValidateUtils";
import { BTN_SAVE_AND_CONTINUE, JOB_POSITION } from "const/common";
import differenceInCalendarMonths from "date-fns/differenceInCalendarMonths";
import { Field, reduxForm } from "redux-form";
import SelectInput from "views/CustomInput/SelectInput";
import renderField from "views/CustomInput/ValidateField";
import FileInputContainer from "views/FileInput";
import GroupFieldCard from "views/FormComponent/GroupFieldCard";
import renderTagsInput from "views/FormComponent/renderTagsInput";
import SearchableSelectInput from "views/FormComponent/SearchableSelectInput";

import "Pages/EmployessManagment/style.css";

const dataSex = [
  {
    value: "Nam",
    label: "Nam",
  },
  {
    value: "Nữ",
    label: "Nữ",
  },
];

const dataClassDriver = [
  {
    value: "B1",
    label: "B1",
  },
  {
    value: "B2",
    label: "B2",
  },
  {
    value: "C",
    label: "C",
  },
  {
    value: "D",
    label: "D",
  },
  {
    value: "E",
    label: "E",
  },
  {
    value: "F",
    label: "F",
  },
];

const JOB_POSITION_FIELD_NAME = "JobPositionName";

// const drivers = ['Lái Xe', 'Lái Xe Ngoài'];
const max100 = maxLength(100);
const max20 = maxLength(20);
const max250 = maxLength(250);
const max12 = maxLength(12);
const maxValue100 = maxValue(100);
const minValue0 = minValue(0);
// const existValue = checkValidExist(true);
// const notExistValue = checkValidExist(false);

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
      imagesDefault: props.defaultValue?.ProfileImageDetail
        ? [
            {
              ...props.defaultValue?.ProfileImageDetail,
              preview: `/avatars/${props.defaultValue?.ProfileImageDetail?.Url}`,
              name: props.defaultValue?.ProfileImageDetail?.Name,
              size: props.defaultValue?.ProfileImageDetail?.Size,
            },
          ]
        : [
            {
              preview: "/assets/img/defaultAvt.png",
              name: "defaultAvt.png",
              size: 3284,
              type: "image",
            },
          ],
      checkEditProfileImg: false,
    };
  }

  componentDidMount() {
    // this.props.getAll();
    this.props.getAllDepartment();
    this.props.getCity();
    this.props.getBanks();
    if (this.props.modalStatus === "edit")
      if (this.props.defaultValue.City !== null) {
        this.setState({ cityId: this.props.defaultValue.City.Id });
        this.props.getDistrict(this.props.defaultValue.City.Id);
        if (
          this.props.defaultValue.District !== null &&
          this.props.defaultValue.SubDistrict !== null
        ) {
          this.setState({ districtId: this.props.defaultValue.District.Id });
          this.props.getSubDistrictByDistrict(
            this.props.defaultValue.District.Id,
          );
        }
      }
  }

  changeCity = (item) => {
    if (item) {
      this.props.getDistrict(item.value);
    } else {
      //   this.props.change("CityId", null);
      this.props.change("DistrictId", null);
      this.props.change("SubDistrictId", null);
    }
  };

  changeDistrict = (item) => {
    if (item) {
      this.props.getSubDistrictByDistrict(item.value);
    } else {
      this.props.change("DistrictId", null);
      this.props.change("SubDistrictId", null);
    }
  };

  //   changeSubDistrict = (item) => {
  //     if (item === null) {
  //       return;
  //     } else {
  //       this.setState({ valueSubDistrict: item });
  //     }
  //   };

  changeJob = (values) => {
    // this.setState({ isUpdateValueJob: true });
    // let index = event.nativeEvent.target.selectedIndex;
    // let title = event.nativeEvent.target[index].text;
    // let findJobDriver = drivers.find(function (element) {
    //   return element === title;
    // });
    // if (findJobDriver !== undefined) {
    //   this.setState({ displayDriverInfo: true });
    // } else {
    //   this.setState({ displayDriverInfo: false });
    // }
  };

  changeSex = (event) => {
    this.setState({ valueSex: event.target.value });
  };

  onChangeFaceImage = (value) => {
    this.setState({ imagesDefault: value, checkEditProfileImg: true });
    if (value[0]) {
      this.props.change("ProfileImage", value);
    } else {
      this.props.change("ProfileImage", [
        {
          preview: "/assets/img/defaultAvt.png",
          name: "defaultAvt.png",
          size: 3284,
        },
      ]);
    }
  };

  //   checkValueCitizenIdNo = (event) => {
  //     const value = event.target.value;
  //     if (value === undefined) {
  //       return;
  //     } else {
  //       const isExist = _.find(this.props.listAll, function (item) {
  //         return item.CitizenIdNo === value;
  //       });
  //       if (isExist !== undefined) {
  //         if (this.props.defaultValue !== undefined) {
  //           if (isExist.Id === this.props.defaultValue.Id) {
  //             this.setState({ isExist: false });
  //           } else {
  //             this.setState({ isExist: true });
  //           }
  //         } else {
  //           this.setState({ isExist: true });
  //         }
  //       } else {
  //         this.setState({ isExist: false });
  //       }
  //     }
  //   };
  //check employee code
  //   checkEmployeeCode = (event) => {
  //     let value = event.target.value;

  //     if (value === undefined) {
  //       return;
  //     } else {
  //       const isExist = _.find(this.props.listAll, function (item) {
  //         return item.EmployeeCode === value;
  //       });
  //       if (isExist !== undefined) {
  //         if (this.props.defaultValue !== undefined) {
  //           if (isExist.Id === this.props.defaultValue.Id) {
  //             this.setState({ isExistEmployeeCode: false });
  //           }

  //           this.setState({ isExistEmployeeCode: true });
  //         } else {
  //           this.setState({ isExistEmployeeCode: true });
  //         }
  //       } else {
  //         this.setState({ isExistEmployeeCode: false });
  //       }
  //     }
  //   };

  onChangeFieldRelateGuaranteeTotal = (e, field) => {
    const { GuaranteeMonth, MonthlyAmortization, GuaranteeMoney } =
      this.props.formData;
    const fieldRelate = {
      GuaranteeMonth,
      MonthlyAmortization,
      GuaranteeMoney,
      [field]: e.target.value,
    };
    const GuaranteeTotal =
      numberOf(fieldRelate.MonthlyAmortization) *
        numberOf(fieldRelate.GuaranteeMonth) +
      numberOf(fieldRelate.GuaranteeMoney);
    this.props.change(
      "GuaranteeTotal",
      formatNumberToReadableString(GuaranteeTotal),
    );
  };

  onChangeGuaranteeDate = (e, field) => {
    const {
      MonthlyAmortization,
      GuaranteeMoney,
      GuaranteeStartDate,
      GuaranteeExpried,
    } = this.props.formData;
    const dateGuarantee = {
      GuaranteeStartDate,
      GuaranteeExpried,
      [field]: e.target.value,
    };
    const startDate = dateGuarantee.GuaranteeStartDate
      ? new Date(dateGuarantee.GuaranteeStartDate)
      : null;
    const endDate = dateGuarantee.GuaranteeExpried
      ? new Date(dateGuarantee.GuaranteeExpried)
      : null;
    const diff =
      startDate && endDate
        ? differenceInCalendarMonths(endDate, startDate) + 1
        : null;

    const GuaranteeTotal =
      numberOf(MonthlyAmortization) * numberOf(diff) + numberOf(GuaranteeMoney);
    this.props.change(
      "GuaranteeTotal",
      formatNumberToReadableString(GuaranteeTotal),
    );
    this.props.change("GuaranteeMonth", diff);
  };

  render() {
    const {
      pristine,
      invalid,
      submitting,
      handleCloseModal,
      onHandleSubmit,
      listJobPosition,
      listTransportCompany,
      handleSubmit,
      formData: { JobPositionId },
    } = this.props;
    // const jobPositionIsDriver = JobPositionId?.some((item) => item.Id === JOB_POSITION.DRIVER) ?? false;
    const jobPositionIsDriver = getValue(JobPositionId) === JOB_POSITION.DRIVER;
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="FirstName">
                Họ, tên đệm
                <span style={{ color: "red" }}>*</span>
              </Label>
              <Field
                name="FirstName"
                type="text"
                validate={[max100, required]}
                component={renderField}
                label="Nhập vào họ,tên đệm"
              />
            </FormGroup>
            <FormGroup>
              <Label for="LastName">
                Tên <span style={{ color: "red" }}>*</span>
              </Label>
              <Field
                name="LastName"
                type="text"
                validate={[required, max100]}
                component={renderField}
                label="Nhập vào tên"
              />
            </FormGroup>
            <FormGroup>
              <Label for="DOB">Ngày sinh </Label>
              <Field
                name="DOB"
                component={renderField}
                type="date"
                validate={checkDate}
              />
            </FormGroup>
            <FormGroup>
              <Label for="exampleEmail">Giới tính</Label>
              <Field
                type="select"
                name="Sex"
                defaultValue="Sex"
                options={dataSex}
                component={SelectInput}
                placeholder="Chọn giới tính"
                onChange={(event) => this.changeSex(event)}
              ></Field>
            </FormGroup>
          </Col>
          <Col lg="4" md="4" sm="4">
            <FormGroup>
              <Label for="ProfileImageDisplay">Ảnh cá nhân</Label>
              <Field
                type="image"
                component={FileInputContainer}
                imageFiles={this.state.imagesDefault}
                name="ProfileImageDisplay"
                isTitle={false}
                multiple={false}
                onChange={(value) => this.onChangeFaceImage(value)}
              />
              <Field
                type="hidden"
                name="ProfileImage"
                component={renderField}
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row></Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="EmployeeCode">
                Mã nhân viên
                <span style={{ color: "red" }}>*</span>
              </Label>
              <Field
                name="EmployeeCode"
                type="text"
                component={renderField}
                // onChange={(e) => this.checkEmployeeCode(e)}
                validate={[
                  max20,
                  required,
                  //   this.state.isExistEmployeeCode ? existValue : notExistValue,
                ]}
                label="Nhập vào mã nhân viên"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="department">Phòng ban</Label>
              <Field
                type="select"
                name="DepartmentId"
                options={this.props?.listDepartment?.map((item) => {
                  return {
                    ...item,
                    label: item.DepartmentName,
                    value: item.Id,
                  };
                })}
                component={SearchableSelectInput}
                placeholder="Chọn phòng ban"
              ></Field>
            </FormGroup>
          </Col>
        </Row>

        <FormGroup>
          <Label for="JobPositionId">
            Vị trí công việc <span style={{ color: "red" }}>*</span>
          </Label>
          <Field
            type="select"
            name="JobPositionId"
            options={listJobPosition.map((e) => {
              return {
                ...e,
                value: e.Id,
                label: e[JOB_POSITION_FIELD_NAME],
              };
            })}
            validate={checkValueSelect}
            component={SearchableSelectInput}
            placeholder="Chọn vị trí công việc"
            // multi
          ></Field>
        </FormGroup>
        {jobPositionIsDriver ? (
          <React.Fragment>
            <GroupFieldCard title="Thông tin theo lái xe">
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="DrivingLicenseNo">Số bằng lái xe</Label>
                    <Field
                      name="DrivingLicenseNo"
                      type="text"
                      validate={[max100]}
                      component={renderField}
                      label="Nhập vào số bằng lái xe"
                    />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="DrivingLicenseClass">Hạng</Label>
                    <Field
                      name="DrivingLicenseClass"
                      type="text"
                      defaultValue="DrivingLicenseClass"
                      options={dataClassDriver}
                      component={SelectInput}
                      // validate={checkValueSelect}
                      placeholder="Chọn hạng"
                    />
                  </FormGroup>
                </Col>
              </Row>
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="DrivingLicenseDate">Ngày cấp</Label>
                    <Field
                      name="DrivingLicenseDate"
                      type="date"
                      validate={checkDate}
                      // validate={required}
                      component={renderField}
                    />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="DrivingLicenseExpirationDate">
                      Ngày hết hạn
                    </Label>
                    <Field
                      name="DrivingLicenseExpirationDate"
                      type="date"
                      validate={checkDate}
                      // validate={required}
                      component={renderField}
                    />
                  </FormGroup>
                </Col>
              </Row>
              <Row>
                <Col>
                  {" "}
                  <FormGroup>
                    <Label for="DrivingLicensePlace">Nơi cấp bằng lái xe</Label>
                    <Field
                      name="DrivingLicensePlace"
                      type="text"
                      validate={[max100]}
                      component={renderField}
                      label="Nhập vào nơi cấp"
                    />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="TransportCompanyId">
                      Công ty vận tải <span style={{ color: "red" }}>*</span>
                    </Label>
                    <Field
                      name="TransportCompanyId"
                      type="text"
                      defaultValue="TransportCompanyId"
                      options={listTransportCompany.map((e) => {
                        return {
                          value: e.Id,
                          label: e.CustomerName,
                        };
                      })}
                      validate={checkValueSelect}
                      component={SelectInput}
                      placeholder="Chọn công ty vận tải"
                    />
                  </FormGroup>
                </Col>
              </Row>
            </GroupFieldCard>
          </React.Fragment>
        ) : null}

        <GroupFieldCard title="Thông tin chi tiết">
          <Row>
            <Col>
              <FormGroup>
                <Label for="StartingWorkDate">Ngày bắt đầu làm việc</Label>
                <Field
                  name="StartingWorkDate"
                  type="date"
                  validate={checkDate}
                  component={renderField}
                />
              </FormGroup>
            </Col>

            <Col>
              <FormGroup>
                <Label for="EndDate">Ngày nghỉ việc</Label>
                <Field
                  name="EndDate"
                  type="date"
                  validate={checkDate}
                  component={renderField}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="Email">Email</Label>
                <Field
                  name="Email"
                  type="text"
                  component={renderField}
                  validate={[max100, email]}
                  label="Nhập vào email"
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="PhoneNumber">Số điện thoại</Label>
                <Field
                  name="PhoneNumber"
                  type="textarea"
                  component={renderTagsInput}
                  isValidFormat={doPhoneNumberHasCorrectFormat}
                  formatValue={formatPhoneNumber}
                  placeholder="Nhập vào số ĐT"
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="CitizenIdNo">Số CMND</Label>
                <Field
                  name="CitizenIdNo"
                  type="text"
                  validate={[
                    max12,
                    //   this.state.isExist ? existValue : notExistValue,
                  ]}
                  component={renderField}
                  // onChange={(e) => this.checkValueCitizenIdNo(e)}
                  label="Nhập vào số CMND"
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="CitzenIdCardDate">Ngày cấp </Label>
                <Field
                  name="CitzenIdCardDate"
                  type="date"
                  validate={checkDate}
                  component={renderField}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="CitzenIdCardPlace">Nơi cấp</Label>
                <Field
                  name="CitzenIdCardPlace"
                  type="text"
                  validate={max100}
                  component={renderField}
                  label="Nhập vào nơi cấp CMTND"
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="CityId1">Tỉnh, Thành phố</Label>
                <Field
                  type="select"
                  name="CityId"
                  defaultValue="CityId"
                  options={this.props.listCity.map((e) => {
                    return {
                      value: e.Id,
                      label: e.CityName,
                    };
                  })}
                  component={SearchableSelectInput}
                  placeholder="Chọn tỉnh , thành phố"
                  onChange={this.changeCity}
                ></Field>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="DistrictId1">Huyện , thị trấn</Label>
                <Field
                  type="select"
                  name="DistrictId"
                  defaultValue="DistrictId"
                  options={this.props.listDistrict.map((e) => {
                    return {
                      value: e.Id,
                      label: e.DistrictName,
                    };
                  })}
                  component={SearchableSelectInput}
                  isDisable={this.props.loadingSelect ? true : false}
                  placeholder="Chọn huyện , thị trấn"
                  onChange={this.changeDistrict}
                ></Field>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="SubDistrictId1">Xã , phường</Label>
                <Field
                  type="select"
                  name="SubDistrictId"
                  defaultValue="SubDistrictId"
                  options={this.props.listSubDistrict.map((e) => {
                    return {
                      value: e.Id,
                      label: e.SubDistrictName,
                    };
                  })}
                  component={SearchableSelectInput}
                  isDisable={this.props.loadingSelect ? true : false}
                  placeholder="Chọn xã , phường"
                ></Field>
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="a">Địa chỉ chi tiết</Label>
            <Field
              name="Address"
              type="text"
              component={renderField}
              validate={[max100]}
              label="Nhập vào địa chỉ chi tiết"
            />
          </FormGroup>
        </GroupFieldCard>

        {/*<Row>
          <Col>
            <FormGroup>
              <Label for="CityId">Tỉnh, Thành phố</Label>
              <Field
                type="select"
                name="CityId"
                defaultValue="CityId"
                options={this.props.listCity.map((e) => {
                  return {
                    value: e.Id,
                    label: e.CityName,
                  };
                })}
                component={SelectInput}
                placeholder="Chọn tỉnh , thành phố"
                onChange={(event) => this.changeCity(event)}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="DistrictId">Huyện , thị trấn</Label>
              <Field
                type="select"
                name="DistrictId"
                defaultValue="DistrictId"
                options={
                  this.state.cityId !== "" ||
                  (displayDistrictEdit !== null && this.state.cityId !== "")
                    ? this.props.listDistrict.map((e) => {
                        return {
                          value: e.Id,
                          label: e.DistrictName,
                        };
                      })
                    : []
                }
                component={SelectInput}
                isDisable={this.props.loadingSelect ? true : false}
                placeholder="Chọn huyện , thị trấn"
                onChange={(event) => this.changeDistrict(event)}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="SubDistrictId">Xã , phường</Label>
              <Field
                type="select"
                name="SubDistrictId"
                defaultValue="SubDistrictId"
                options={
                  (this.state.districtId !== "" && this.state.cityId !== "") ||
                  (displaySubDistrictEdit !== null &&
                    this.state.districtId !== "")
                    ? this.props.listSubDistrict.map((e) => {
                        return {
                          value: e.Id,
                          label: e.SubDistrictName,
                        };
                      })
                    : []
                }
                component={SelectInput}
                isDisable={this.props.loadingSelect ? true : false}
                placeholder="Chọn xã , phường"
                // onChange={(event) => this.changeSubDistrict(event)}
              ></Field>
            </FormGroup>
          </Col>
            </Row>*/}

        <GroupFieldCard title="Thông tin lương, phụ cấp">
          <Row>
            <Col>
              <FormGroup>
                <Label for="BasicSalary">Lương chính (VNĐ)</Label>
                <Field
                  name="BasicSalary"
                  type="text"
                  component={renderField}
                  validate={[max20]}
                  label="Nhập vào lương chính"
                  normalize={normalizeInputToReadableString}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="BasicSalary">Phụ cấp (VNĐ)</Label>
                <Field
                  name="Allowance"
                  type="text"
                  component={renderField}
                  validate={[max20]}
                  label="Nhập phụ cấp"
                  normalize={normalizeInputToReadableString}
                />
              </FormGroup>
            </Col>
          </Row>
          {/* <Row>
            <Col>
              <FormGroup>
                <Label for="BasicSalary">Tỉ lệ tính BHXH (%)</Label>
                <Field
                  name="SocialInsuranceRate"
                  type="number"
                  component={renderField}
                  validate={[max20, maxValue100, minValue0]}
                  min={0}
                  max={100}
                  label="Nhập vào tỉ lệ tính BHXH"
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="BasicSalary">Tỉ lệ tính phí công đoàn (%)</Label>
                <Field
                  name="TradeUnionFeeRate"
                  type="number"
                  component={renderField}
                  validate={[max20, maxValue100, minValue0]}
                  label="Nhập tỉ lệ tính phí công đoàn"
                  min={0}
                  max={100}
                />
              </FormGroup>
            </Col>
          </Row> */}
          <Row>
            <Col>
              <FormGroup>
                <Label for="BasicSalary">Tiền BHXH (tùy chọn)</Label>
                <Field
                  name="SocialInsurance"
                  type="number"
                  component={renderField}
                  validate={[max12, minValue0]}
                  min={0}
                  max={100}
                  label="Nhập vào tỉ lệ tính BHXH"
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="BasicSalary">Tiền công đoàn (tùy chọn)</Label>
                <Field
                  name="TradeUnionFee"
                  type="number"
                  component={renderField}
                  validate={[max12, minValue0]}
                  label="Nhập tỉ lệ tính phí công đoàn"
                  min={0}
                  max={100}
                  normalize={normalizeInputToReadableString}
                />
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="BankAccountBranchId">Tên ngân hàng</Label>
            <Field
              type="select"
              name="BankAccountBranchId"
              options={this.props.banks.map((b) => ({
                ...b,
                label: b.Name,
                value: b.Id,
              }))}
              component={SearchableSelectInput}
              placeholder="Chọn ngân hàng"
            ></Field>
          </FormGroup>
          <Row>
            <Col>
              <FormGroup>
                <Label for="BankAccountName">Người thụ hưởng</Label>
                <Field
                  name="BankAccountName"
                  type="text"
                  component={renderField}
                  label="Nhập vào tên người thụ hưởng"
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="BankAccountNo">Số tài khoản thụ hưởng</Label>
                <Field
                  name="BankAccountNo"
                  type="text"
                  component={renderField}
                  label="Nhập vào số tài khoản thụ hưởng"
                />
              </FormGroup>
            </Col>
          </Row>
        </GroupFieldCard>
        <React.Fragment>
          <GroupFieldCard title="Bảo lãnh, khấu hao">
            <Row>
              <Col>
                <FormGroup>
                  <Label for="BasicSalary">Tiền bảo lãnh (VNĐ)</Label>
                  <Field
                    name="GuaranteeMoney"
                    type="text"
                    component={renderField}
                    validate={[max20]}
                    label="Nhập tiền bảo lãnh"
                    normalize={normalizeInputToReadableString}
                    onChange={(e) =>
                      this.onChangeFieldRelateGuaranteeTotal(
                        e,
                        "GuaranteeMoney",
                      )
                    }
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="BasicSalary">Khấu hao tháng (VNĐ)</Label>
                  <Field
                    name="MonthlyAmortization"
                    type="text"
                    component={renderField}
                    validate={[max20]}
                    label="Nhập tiền khấu hao bảo lãnh"
                    normalize={normalizeInputToReadableString}
                    onChange={(e) =>
                      this.onChangeFieldRelateGuaranteeTotal(
                        e,
                        "MonthlyAmortization",
                      )
                    }
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="BasicSalary">Tổng bảo lãnh (VNĐ)</Label>
                  <Field
                    name="GuaranteeTotal"
                    type="text"
                    component={renderField}
                    validate={[max20]}
                    label="Nhập tổng bảo lãnh"
                    normalize={normalizeInputToReadableString}
                    onChange={(e) =>
                      this.onChangeFieldRelateGuaranteeTotal(
                        e,
                        "GuaranteeTotal",
                      )
                    }
                    disabled
                  />
                </FormGroup>
              </Col>
            </Row>
            <Row>
              <Col>
                <FormGroup>
                  <Label for="BasicSalary">Ngày bắt đầu khấu hao</Label>
                  <Field
                    name="GuaranteeStartDate"
                    type="date"
                    component={renderField}
                    label="Nhập tiền bảo lãnh"
                    onChange={(e) =>
                      this.onChangeGuaranteeDate(e, "GuaranteeStartDate")
                    }
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="BasicSalary">Hạn</Label>
                  <Field
                    name="GuaranteeExpried"
                    type="date"
                    component={renderField}
                    label="Nhập tiền bảo lãnh"
                    onChange={(e) =>
                      this.onChangeGuaranteeDate(e, "GuaranteeExpried")
                    }
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="BasicSalary">
                    Tổng số tháng khấu hao bảo lãnh
                  </Label>
                  <Field
                    name="GuaranteeMonth"
                    type="text"
                    component={renderField}
                    validate={[max20]}
                    label="Nhập tổng số tháng khấu hao bảo lãnh"
                    normalize={normalizeInputToReadableString}
                    disabled
                  />
                </FormGroup>
              </Col>
            </Row>
          </GroupFieldCard>
        </React.Fragment>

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
            // disabled={submitting || pristine || invalid}
            color="success"
            onClick={handleSubmit((values) =>
              onHandleSubmit({
                ...values,
                checkEditProfileImg: this.state.checkEditProfileImg,
              }),
            )}
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button
            className="submitBtn float-right"
            type="submit"
            // disabled={submitting || pristine || invalid}
            color="success"
            onClick={handleSubmit((values) =>
              onHandleSubmit({
                ...values,
                checkEditProfileImg: this.state.checkEditProfileImg,
                BTN_SAVE_AND_CONTINUE,
              }),
            )}
          >
            <i className="fa fa-save"></i>&nbsp; Lưu và tiếp tục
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
  const DOB =
    props.modalStatus === "edit"
      ? formmatDateToYYYYMMDD(props.defaultValue.DOB)
      : null;
  const StartingWorkDate =
    props.modalStatus === "edit"
      ? formmatDateToYYYYMMDD(props.defaultValue.StartingWorkDate)
      : null;
  const EndDate =
    props.modalStatus === "edit"
      ? formmatDateToYYYYMMDD(props.defaultValue.EndDate)
      : null;
  const DrivingLicenseDate =
    props.modalStatus === "edit"
      ? formmatDateToYYYYMMDD(props.defaultValue.DrivingLicenseDate)
      : null;
  const DrivingLicenseExpirationDate =
    props.modalStatus === "edit"
      ? formmatDateToYYYYMMDD(props.defaultValue.DrivingLicenseExpirationDate)
      : null;
  const CitzenIdCardDate =
    props.modalStatus === "edit"
      ? formmatDateToYYYYMMDD(props.defaultValue.CitzenIdCardDate)
      : null;
  const formData = retrieveFormValues(state, "employessManagement");
  return {
    initialValues: {
      ...props.defaultValue,
      DOB: DOB,
      StartingWorkDate: StartingWorkDate,
      EndDate: EndDate,
      DrivingLicenseDate: DrivingLicenseDate,
      DrivingLicenseExpirationDate: DrivingLicenseExpirationDate,
      CitzenIdCardDate: CitzenIdCardDate,
      // JobPositionId: normalizeToOptions(props.defaultValue?.JobPosition ?? [], JOB_POSITION_FIELD_NAME),
      TransportCompanyId:
        props.modalStatus === "edit"
          ? props.defaultValue.TransportCompanyId
          : props.listTransportCompany[0]?.Id,
      SubDistrictId:
        props.modalStatus === "edit" ? props.defaultValue.SubDistrictId : null,
      CityId:
        props.modalStatus === "edit" && props.defaultValue.City !== null
          ? props.defaultValue.City.Id
          : null,
      DistrictId:
        props.modalStatus === "edit" && props.defaultValue.District !== null
          ? props.defaultValue.District.Id
          : null,
      GuaranteeMonth: formatNumberToReadableString(
        props.defaultValue?.GuaranteeMonth,
      ),
      MonthlyAmortization: formatNumberToReadableString(
        props.defaultValue?.MonthlyAmortization,
      ),
      GuaranteeMoney: formatNumberToReadableString(
        props.defaultValue?.GuaranteeMoney,
      ),
      GuaranteeStartDate: formmatDateToYYYYMMDD(
        props.defaultValue?.GuaranteeStartDate,
      ),
      GuaranteeExpried: formmatDateToYYYYMMDD(
        props.defaultValue?.GuaranteeExpried,
      ),
      GuaranteeTotal: formatNumberToReadableString(
        props.defaultValue?.GuaranteeTotal,
      ),
      Allowance: formatNumberToReadableString(props.defaultValue?.Allowance),
    },
    formData,
    listAll: state.employeesReducer.listAll,
    listCity: state.employeesReducer.listCity,
    listDistrict: state.employeesReducer.listDistrict,
    listSubDistrict: state.employeesReducer.listSubDistrict,
    loadingSelect: state.employeesReducer.loadingSelect,
    listDepartment: state.importRepairPaymentReportStore.listDepartment,
    banks: state.employeesReducer.banks,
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
    getAllDepartment: () => {
      dispatch(getAllDepartment());
    },
    getBanks: () => dispatch(getBanks()),
  };
};

function validate(values) {
  // console.log('validate START', values);
  const errors = {};
  // Check PhoneNumber
  validateField(
    values,
    "PhoneNumber",
    [
      hasMaxLength("Số điện thoại", 50),
      validatePhoneNumbers("Số điện thoại", 50),
    ],
    errors,
  );

  return errors;
}

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(
  reduxForm({
    form: "employessManagement",
    validate,
  })(MyForm),
);
