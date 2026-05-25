import React, { Component } from "react";
import { connect } from "react-redux";
import { Button, Col, Form, FormGroup, Label, Row } from "reactstrap";
import { actionGetAllUsers, getInteralVehicles } from "actions";
import { getApprovedStatus } from "actions/repair/importSparePartManagement";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import { composePlateNo, retrieveFormValues } from "commons/utils";
import { required } from "commons/ValidateType";
import { validateField } from "commons/ValidateUtils";
import moment from "moment";
import viewFile from "Pages/Repair/ImportAccessoryManagement/viewFile";
import { Field, reduxForm } from "redux-form";
import { OverlayWrapper } from "views/ConditionalWrapper";
import renderField from "views/FormComponent/renderField";
import SearchableSelectInput from "views/FormComponent/SearchableSelectInput";

export const WAITING_FOR_APPROVED_STATUS_ID = 2;
export const NEW_REQUETED_STATUS_ID = 1;
export const APPROVED_STATUS_ID = 3;
export const REJECTED_STATUS = 4;

class ApprovedForm extends Component {
  constructor(props) {
    super(props);
    this.state = {
      approvedStatuses: [],
    };
  }
  componentDidMount() {
    this.props.getApprovedStatus().then((res) => {
      const data = res.action.payload.data.data;
      if (data && data.length) {
        const status = this.getStatus(data);
        this.setState({ approvedStatuses: status });
      }
    });
    const authUser = this.props.authUser;
    const RequesterId = this.props.defaultValue?.Approved?.RequesterId;
    this.props.getInteralVehicles();
    this.props.actionGetAllUsers().then((res) => {
      if (!RequesterId) {
        const data = res.action.payload.data.data;
        let Requester = data.find((item) => item.UserName === authUser);
        Requester.value = Requester.Id;
        Requester.label = Requester.DisplayName;
        this.props.change("RequesterId", Requester);
      }
    });
  }

  getStatus = (approvedStatuses) => {
    if (!approvedStatuses && !approvedStatuses?.length) return [];
    const approvedStatusInit = getValue(
      this.props.initialValues.ApprovedStatusId,
    );
    if (approvedStatusInit === REJECTED_STATUS) {
      let statuses = approvedStatuses.filter(
        (item) =>
          item.Id === REJECTED_STATUS ||
          item.Id === WAITING_FOR_APPROVED_STATUS_ID,
      );
      return normalizeToOptions(statuses, "Name");
    } else {
      return normalizeToOptions(approvedStatuses, "Name");
    }
  };
  onChangeFile = (value, imageFiles, isAddFile) => {
    this.props.change("imageFiles", value);
  };

  getBase64ImageFromURL = (url) => {
    return new Promise((resolve, reject) => {
      var img = new Image();
      img.setAttribute("crossOrigin", "anonymous");

      img.onload = () => {
        var canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;

        var ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);

        var dataURL = canvas.toDataURL("image/png");

        resolve(dataURL);
      };

      img.onerror = (error) => {
        reject(error);
      };

      img.src = url;
    });
  };

  mapSignatureToBase64 = async (listSigns) => {
    const results = await Promise.all(
      listSigns.map(async (e) => {
        const url = e.Approver?.FaceImageDetail
          ? `${import.meta.env.REACT_APP_HOST_URL}/${e.Approver?.SignatureImageDetail?.Url.replaceAll("\\", "/")}`
          : "/assets/img/emptySign.jpg";
        const result = await this.getBase64ImageFromURL(url);
        return { ...e, img: result, name: e.Approver.FullName };
      }),
    );
    results.sort(function (a, b) {
      return a.SignPosition - b.SignPosition;
    });
    return results;
  };

  handleViewFile = async () => {
    const data = this.props.sparepartOder;
    const { dataItems, dataUnit } = this.props;
    const listSigns = this.props.sparePartOrder
      ? this.props.sparePartOrder.ApprovedSigns
      : [];
    const approvedSigns = await this.mapSignatureToBase64(listSigns);
    viewFile(
      data,
      dataItems,
      dataUnit,
      null,
      approvedSigns ? approvedSigns : [],
    );
  };
  render() {
    const ApprovedStatusId = getValue(this.props.formData.ApprovedStatusId);
    const isRequiredApprover =
      ApprovedStatusId === WAITING_FOR_APPROVED_STATUS_ID;
    const {
      submitting,
      pristine,
      invalid,
      handleCloseModal,
      defaultValue,
      onHandleSubmit,
    } = this.props;
    const isDisable =
      defaultValue.ApprovedStatus &&
      defaultValue.ApprovedStatus.Id >= WAITING_FOR_APPROVED_STATUS_ID &&
      defaultValue.ApprovedStatus.Id !== REJECTED_STATUS;
    const disableStatus =
      getValue(this.props.initialValues.ApprovedStatusId) !== REJECTED_STATUS;
    // console.log(this.props.defaultValue);
    return (
      <>
        <OverlayWrapper active={this.props.loading}>
          <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
            <Row>
              <Col>
                <FormGroup>
                  <Label for="note">
                    Số đề xuất <span className="text-danger"> * </span>
                  </Label>
                  <Field
                    name="Code"
                    type="text"
                    component={renderField}
                    label="Nhập số đề xuất"
                    disabled
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="note">
                    Mã phê duyệt <span className="text-danger"> * </span>
                  </Label>
                  <Field
                    name="CodeApproval"
                    type="text"
                    component={renderField}
                    label="Nhập số đề xuất"
                    disabled={this.props.defaultValue.ApprovedStatus}
                  />
                </FormGroup>
              </Col>
            </Row>
            <FormGroup>
              <Label for="note">
                Nội dung <span className="text-danger"> * </span>
              </Label>
              <Field
                name="Subject"
                type="textarea"
                component={renderField}
                label="Nhập nội dung đề xuất phê duyệt"
                disabled={isDisable}
              />
            </FormGroup>
            {/* <Row>
                            <Col>
                                <FormGroup>
                                    <Label>Khách hàng <span className="text-danger"> * </span></Label>
                                    <Field name='CustomerId' type='select' component={SearchableSelectInput} placeholder='Chọn khách hàng' />
                                </FormGroup>
                            </Col>
                            <Col>
                                <FormGroup>
                                    <Label>Lô hàng</Label>
                                    <Field name='ConsignmentId' type='select' component={SearchableSelectInput} placeholder='Chọn lô hàng' />
                                </FormGroup>
                            </Col>
                        </Row> */}
            <Row>
              <Col>
                <FormGroup>
                  <Label>Số xe</Label>
                  <Field
                    type="select"
                    name="TractorTrailerInfoId"
                    component={SearchableSelectInput}
                    placeholder="Chọn xe"
                    options={this.props.listAllCar}
                    disabled={isDisable}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label>
                    Người yêu cầu <span className="text-danger"> * </span>
                  </Label>
                  <Field
                    type="select"
                    name="RequesterId"
                    component={SearchableSelectInput}
                    placeholder="Chọn người yêu cầu"
                    options={this.props.AllUsers}
                    disabled
                  />
                </FormGroup>
              </Col>
            </Row>
            <Row>
              <Col>
                <FormGroup>
                  <Label>
                    Ngày đưa yêu cầu <span className="text-danger"> * </span>
                  </Label>
                  <Field
                    type="date"
                    name="RequestDate"
                    component={renderField}
                    label="Chọn ngày đưa yêu cầu"
                    disabled={isDisable}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label>Định mức ngày có</Label>
                  <Field
                    name="ApprovedDeadline"
                    type="date"
                    component={renderField}
                    label="Chọn ngày hạn duyệt"
                    disabled={isDisable}
                  />
                </FormGroup>
              </Col>
            </Row>
            <Row>
              <Col>
                <FormGroup>
                  <Label>
                    Người duyệt{" "}
                    {isRequiredApprover && (
                      <span className="text-danger"> * </span>
                    )}
                  </Label>
                  <Field
                    type="select"
                    name="ApproverId"
                    component={SearchableSelectInput}
                    placeholder="Chọn người duyệt"
                    options={this.props.AllUsers}
                    disabled={isDisable}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label>
                    Trạng thái <span className="text-danger"> * </span>
                  </Label>
                  <Field
                    type="select"
                    name="ApprovedStatusId"
                    component={SearchableSelectInput}
                    placeholder="Chọn trạng thái"
                    options={this.state.approvedStatuses}
                    disabled={disableStatus}
                  />
                </FormGroup>
              </Col>
            </Row>
            {/* <Row>
                            <Col>
                                <FormGroup>
                                    <Label>Tổng tiền</Label>
                                    <Field type='text' name='TotalMoney' component={renderField} disabled normalize={(value) => formatedNumber(value)} />
                                </FormGroup>
                            </Col>
                            <Col>
                                <FormGroup>
                                    <Label>Phương thức thanh toán <span className="text-danger"> * </span></Label>
                                    <Field type='select' name='PaymentMethod' component={SearchableSelectInput} placeholder='Chọn phương thức thanh toán' options={PaymentMethods} disabled />
                                </FormGroup>
                            </Col>
                        </Row> */}
            {/* {this.props.initialValues.Files} */}
            <FormGroup>
              <Label>
                File đính kèm{" "}
                <Button onClick={this.handleViewFile}>
                  <i className="fa fa-file-pdf" style={{ color: "red" }}></i>
                </Button>
              </Label>
              {/* <Field
                                component={FileInputContainer}
                                name='imageFiles'
                                imageFiles={this.props.formData?.imageFiles}
                                onChangeFile={this.onChangeFile}
                            /> */}
            </FormGroup>
            <FormGroup className="submitSection">
              <Button
                className="submitBtn float-right ml-2"
                color="secondary"
                onClick={() => handleCloseModal()}
              >
                <i className="fa fa-times"></i>&nbsp; Đóng
              </Button>
              <Button
                className="submitBtn float-right"
                type="submit"
                disabled={submitting || pristine || invalid}
                color="success"
              >
                <i className="fa fa-save"></i>&nbsp; Đề xuất
              </Button>
            </FormGroup>
          </Form>
        </OverlayWrapper>
      </>
    );
  }
}

const getImages = (files) => {
  return files.map((item) => {
    return {
      ...item,
      name: item.Name,
      preview: `${import.meta.env.REACT_APP_HOST_URL}/${item.Url}`,
      size: item.Size,
      type: "image",
    };
  });
};

const mapStateToProps = (state, props) => {
  // const SparePartOrder = props.defaultValue?.SparePartOrder
  return {
    initialValues: {
      // ...props.defaultValue,
      ApprovedStatusId:
        props.defaultValue?.ApprovedStatus?.Id ||
        WAITING_FOR_APPROVED_STATUS_ID,
      // Subject : props.defaultValue?.Subject,
      ...props.defaultValue.Approved,
      //   RequestDate: props.defaultValue?.Approved?.RequestDate?.slice(0, 10),
      ApprovedDeadline: props.defaultValue?.Approved?.ApprovedDeadline?.slice(
        0,
        10,
      ),
      // ...props.defaultValue,
      ApprovedId: props.defaultValue?.Approved?.Id,
      imageFiles: props.defaultValue?.ApprovedFiles
        ? getImages(props.defaultValue.ApprovedFiles)
        : null,
      ObjectId: props.defaultValue?.Approved?.ObjectId || props.defaultValue.Id,
      Code: props.defaultValue.Code,
      CodeApproval: props.defaultValue?.Approved?.Code,
      RequestDate: props.defaultValue?.RequestDate
        ? props.defaultValue.RequestDate.slice(0, 10)
        : moment().format("YYYY-MM-DD"),
    },
    formData: retrieveFormValues(state, "ImportAccessoryApprovedForm"),
    listAllCar: normalizeToOptions(
      state.vehicleInfoStore.allData.data,
      (item) => composePlateNo(item),
    ),
    AllUsers: normalizeToOptions(state.userStore.users, "DisplayName"),
    approvedStatuses: normalizeToOptions(
      state.ImportSparePartStore.approvedStatuses,
      "Name",
    ),
    sparepartOder: state.ImportSparePartStore?.sparepartOder,
    dataItems: state.settingInfoStore.dataItems,
    dataUnit: state.SparePartStore.dataUnit?.data?.data,
    authUser: state.authStore.authUser,
    loading:
      state.ImportSparePartStore.isLoading ||
      state.vehicleInfoStore.isLoading ||
      state.userStore.loading,
  };
};

const mapDispatchToProps = {
  getInteralVehicles,
  actionGetAllUsers,
  getApprovedStatus,
};

function validate(values) {
  const errors = {};
  validateField(values, "RequesterId", [required], errors);
  validateField(values, "RequestDate", [required], errors);
  validateField(values, "ApprovedStatusId", [required], errors);
  validateField(values, "Code", [required], errors);
  validateField(values, "CodeApproval", [required], errors);
  validateField(values, "Subject", [required], errors);
  const ApprovedStatusId = getValue(values.ApprovedStatusId);
  if (ApprovedStatusId === WAITING_FOR_APPROVED_STATUS_ID) {
    validateField(values, "ApproverId", [required], errors);
  }
  return errors;
}

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(
  reduxForm({
    form: "ImportAccessoryApprovedForm",
    validate,
  })(ApprovedForm),
);
