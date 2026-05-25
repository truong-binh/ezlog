// import library
import React, { Component, Fragment } from "react";
import { connect } from "react-redux";
import {
  Button,
  CardBody,
  Col,
  Form,
  FormGroup,
  Label,
  Modal,
  ModalBody,
  // Input,
  ModalHeader,
  Row,
} from "reactstrap";
// import { checkValueSelect } from '../../../commons/ValidateType';
import Card from "reactstrap/lib/Card";
import { approvalGetSparePartOrderById } from "actions/AprrovalAction";
import { getValue } from "commons/SelectUtils";
import {
  // isNull,
  // isNullOrEmpty,
  retrieveFormValues,
} from "commons/utils";
// import { normalizeInputToReadableString } from '../../../commons/MathUtils';
import {
  // hasMaxLength,
  //  hasMaxValue,
  required,
  validateField,
} from "commons/ValidateUtils";
import moment from "moment";
import {
  NEW_REQUETED_STATUS_ID,
  REJECTED_STATUS,
  // WAITING_FOR_APPROVED_STATUS_ID
} from "Pages/Repair/ImportAccessoryManagement/form/approved";
import PropTypes from "prop-types";
import {
  Field,
  // FieldArray,
  // getFormValues
  reduxForm,
} from "redux-form";
// import custom components
import { OverlayWrapper } from "views/ConditionalWrapper";
import {
  renderField,
  SearchableSelectInput,
  // SelectInput,
  // renderCheckboxField
} from "views/FormComponent/CustomInput";

import { APPROVAL_TAB, PROPOSAL_TAB } from "./AprrovalList";
import SignatureForm from "./SignatureForm";

// import renderUpload from '../../../commons/renderUpload';
import "Pages/AprrovalManagement/styles/style.css";

export const APRROVAL_FORM_NAME = "AprrovalForm";

const NEW_APPROVED_STATUS_ID = 1;
const APPROVED_STATUS_ID = 3;
const APPROVAL_SPARE_PART = 1;
export const FORWARD_STATUS_IDS = [5, 6];
const OBJECT_TYPE_APPROVAL = 2;

class AprrovalForm extends Component {
  constructor(props) {
    super(props);
    this.state = { showSignatureForm: false };
    this.uploadFile = React.createRef();
  }
  changeStatus = (e) => {
    if (
      (e?.Id === 5 || e.Id === 3) &&
      this.props?.typeForm === "edit" &&
      this.props.defaultValue.ObjectType !== OBJECT_TYPE_APPROVAL
    ) {
      this.setState({ showSignatureForm: true });
    }
    if (e?.Id >= APPROVED_STATUS_ID) {
      const ApprovedDate = moment().format("yyyy-MM-DD");
      this.props.change("ApprovedDate", ApprovedDate);
    } else {
      this.props.change("ApprovedDate", null);
    }
  };
  //#region render START
  renderAprrovalInfo() {
    const isEdit = this.props.typeForm === "edit";
    const isDetail = this.props.typeForm === "detail";
    const { ApprovedStatusId } = this.props.defaultValue;
    // const isDisableWhenApproved = ApprovedStatusId && ApprovedStatusId === APPROVED_STATUS_ID;
    // const isWaitingForApproved = ApprovedStatusId && ApprovedStatusId === WAITING_FOR_APPROVED_STATUS_ID;
    // const isApprover = this.props.authUser === Approver?.UserName;
    // const isDisableWhenWaitingApproved = isWaitingForApproved &&
    // const isDisableEdit = isDetail || isDisableWhenApproved || isWaitingForApproved;
    // const editWhenAuthUserIsApprover = !(isWaitingForApproved && isApprover) && isDisableEdit;
    const statusId = getValue(this.props.formData.ApprovedStatusId);
    const disableApprovedDate = statusId < APPROVED_STATUS_ID ? true : false;
    const disableNextApproverId = !FORWARD_STATUS_IDS.includes(statusId);
    const isApprovalTab = this.props.activeTab === APPROVAL_TAB;
    const isProposalTab = !isApprovalTab;
    const disableWhenRequestedTab =
      this.props.activeTab === PROPOSAL_TAB &&
      ApprovedStatusId !== NEW_REQUETED_STATUS_ID &&
      ApprovedStatusId !== REJECTED_STATUS;
    const disableFixField =
      (ApprovedStatusId > NEW_REQUETED_STATUS_ID || isApprovalTab) &&
      !(isProposalTab && ApprovedStatusId === REJECTED_STATUS) &&
      isEdit;
    const ApprovedStatusIdForm = getValue(this.props.formData.ApprovedStatusId);
    return (
      <Fragment>
        <Row form>
          {/* {
            OBJECT_TYPE_HAVE_CODE.includes(this.props.formData.ObjectType) && (
              <Col>
                <FormGroup>
                  <Label for="Code">
                    Mã đề xuất
            </Label>
                  <Field
                    name="CodeOder"
                    component={renderField}
                    type="text"
                    placeholder="Nhập mã đề xuất"
                    disabled={isDisableEdit}
                  />
                  <Field type="hidden" name="Id" component={renderField} />
                </FormGroup>
              </Col>
            )
          } */}
          <Col>
            <FormGroup>
              <Label for="Code">
                Mã phê duyệt <span className="text-danger"> * </span>
              </Label>
              <Field
                name="Code"
                component={renderField}
                type="text"
                placeholder="Nhập mã phê duyệt"
                disabled={isEdit || isDetail}
              />
              <Field type="hidden" name="Id" component={renderField} />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ApprovedDeadline">
                Hạn duyệt
                {/* <span className="text-danger"> * </span> */}
              </Label>
              <Field
                name="ApprovedDeadline"
                component={renderField}
                type="date"
                placeholder="Nhập hạn duyệt"
                disabled={disableFixField || isDetail}
              />
            </FormGroup>
          </Col>
          {/* <Col>
            <FormGroup>
              <Label for="ApprovalType">
                Phân loại <span className="text-danger"> * </span>
              </Label>
              <Field
                name="ApprovalType"
                component={SearchableSelectInput}
                options={this.props.customers}
                placeholder="Chọn phân loại phê duyệt" />
            </FormGroup>
          </Col> */}
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="RequestDate">
                Ngày đưa yêu cầu <span className="text-danger"> * </span>
              </Label>
              <Field
                name="RequestDate"
                component={renderField}
                type="date"
                placeholder="Nhập ngày đưa yêu cầu"
                disabled={disableFixField || isDetail}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="RequestedUser">
                Người yêu cầu <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="RequesterId"
                component={SearchableSelectInput}
                options={this.props.requestedUsers}
                placeholder="Chọn người yêu cầu"
                disabled={this.props.formData.RequesterId}
              />
            </FormGroup>
          </Col>
        </Row>
        <FormGroup>
          <Label for="Subject">
            Nội dung <span className="text-danger"> * </span>
          </Label>
          <Field
            name="Subject"
            component={renderField}
            type="textarea"
            placeholder="Nhập nội dung"
            disabled={disableFixField || isDetail}
          />
        </FormGroup>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="Customer">Khách hàng</Label>
              <Field
                type="select"
                name="CustomerId"
                component={SearchableSelectInput}
                options={this.props.customers}
                placeholder="Chọn khách hàng"
                disabled={disableFixField || isDetail}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="Consignment">Lô hàng</Label>
              <Field
                type="select"
                name="ConsignmentId"
                component={SearchableSelectInput}
                options={this.props.consignments}
                placeholder="Chọn lô hàng"
                disabled={disableFixField || isDetail}
              />
            </FormGroup>
          </Col>
        </Row>

        <Row form>
          <Col>
            <FormGroup>
              <Label for="TractorTrailer">Số xe</Label>
              <Field
                type="select"
                name="TractorTrailerInfoId"
                component={SearchableSelectInput}
                options={this.props.tractorTrailers}
                placeholder="Chọn xe"
                disabled={disableFixField || isDetail}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ApprovalUser">
                Người duyệt <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="ApproverId"
                component={SearchableSelectInput}
                options={this.props.approvalUsers}
                placeholder="Chọn người duyệt"
                // validate={[required]}
                disabled={disableFixField || isDetail}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="ApprovalStatus">
                Trạng thái <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                isClearable={false}
                name="ApprovedStatusId"
                component={SearchableSelectInput}
                options={this.props.approvalStatuses}
                placeholder="Chọn trạng thái"
                disabled={disableWhenRequestedTab || isDetail}
                onChange={(value) => {
                  this.props.onChangeStatus(value);
                  this.changeStatus(value);
                }}
              />
              <Field
                type="hidden"
                name="ApprovedSigns"
                component={renderField}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ApprovedDate">
                Ngày duyệt{" "}
                {!disableApprovedDate ? (
                  <span className="text-danger"> * </span>
                ) : null}
              </Label>
              <Field
                name="ApprovedDate"
                component={renderField}
                type="date"
                placeholder="Nhập ngày duyệt"
                disabled={disableApprovedDate || isProposalTab || isDetail}
                // validate={[required]}
              />
            </FormGroup>
          </Col>
        </Row>
        {
          <FormGroup>
            <Label>
              Người chuyển duyệt{" "}
              {FORWARD_STATUS_IDS.includes(ApprovedStatusIdForm) ? (
                <span className="text-danger"> * </span>
              ) : null}{" "}
            </Label>
            <Field
              type="select"
              name="NextApproverId"
              component={SearchableSelectInput}
              options={this.props.approvalUsers}
              placeholder="Chọn người chuyển duyệt"
              disabled={disableNextApproverId || isProposalTab || isDetail}
            />
          </FormGroup>
        }

        {isEdit && (
          <Row form>
            <Col>
              <FormGroup>
                <Label for="Description">
                  Nội dung phê duyệt{" "}
                  {ApprovedStatusIdForm >= APPROVED_STATUS_ID ? (
                    <span className="text-danger"> * </span>
                  ) : null}
                </Label>
                <Field
                  name="Description"
                  component={renderField}
                  type="textarea"
                  placeholder="Nhập nội dung phê duyệt"
                  // validate={[required]}
                  disabled={disableApprovedDate || isProposalTab || isDetail}
                />
              </FormGroup>
            </Col>
          </Row>
        )}

        <Row form>
          <Col>
            <FormGroup>
              <Label for="Attachment">
                File đính kèm
                {this.props.initialValues.ObjectType ===
                  APPROVAL_SPARE_PART && (
                  <Button onClick={this.props.handleViewFile}>
                    <i className="fa fa-file-pdf" style={{ color: "red" }}></i>
                  </Button>
                )}
              </Label>
              {/* {this.props.initialValues.ObjectType !== APPROVAL_SPARE_PART && (
                <Field
                  component={FileInputContainer}
                  name="imageFiles"
                  imageFiles={this.props.formData?.imageFiles}
                  // disabled={disableFixField || isDetail}
                  disabled={isDetail || isEdit}
                />
              )} */}
            </FormGroup>
          </Col>
        </Row>
        {this.renderFileInfo()}
        {isDetail ? (
          <FormGroup>
            <Label>Lịch sử phê duyệt:</Label>
            {(this.props.formData?.ApprovedHistories || []).map((item, i) => {
              return (
                <>
                  <Card className="card-history" id={i}>
                    <div>
                      <span>
                        Người yêu cầu : {item?.Requester?.DisplayName}
                      </span>
                    </div>
                    <div>
                      <span>
                        Người phê duyệt : {item?.Approver?.DisplayName}
                      </span>
                    </div>
                    <div>
                      <span>Nội dung phê duyệt: {item?.Description}</span>
                    </div>
                  </Card>
                </>
              );
            })}
          </FormGroup>
        ) : null}
      </Fragment>
    );
  }

  onClickCloseSignatureForm = () => {
    this.setState({ showSignatureForm: false });
    const id = this.props?.defaultValue?.Id ? this.props.defaultValue.Id : "";
    this.props.approvalGetSparePartOrderById(id).then((res) => {
      const approvedSigns = this.props?.sparePartOrder?.ApprovedSigns
        ? this.props.sparePartOrder.ApprovedSigns
        : [];
      this.props.change("ApprovedSigns", approvedSigns);
    });
  };

  renderSignatureForm() {
    return (
      <Row className="align-items-center mb-1">
        <Col sm={12}>
          <Row>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.showSignatureForm}
                toggle={() => this.onClickCloseSignatureForm()}
                className={"modal-primary modal-lg "}
              >
                <ModalHeader toggle={() => this.onClickCloseSignatureForm()}>
                  Chọn chữ ký
                </ModalHeader>
                <ModalBody>
                  <SignatureForm
                    // formData={this.state.editData}
                    // onSubmitEdit={(payload) => this.onSubmitAddCar(payload)}
                    onCloseModal={() => this.onClickCloseSignatureForm()}
                    ApprovedSigns={this.props?.formData?.ApprovedSigns}
                    Approver={this.props?.defaultValue?.Approver}
                    ApprovedId={this.props?.defaultValue?.Id}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderFileInfo = () => {
    const imageFiles = this.props.formData?.imageFiles || [];
    const imageFilesLength = imageFiles.length;
    if (!imageFiles || !imageFilesLength) return null;
    const isNew = !this.props.defaultValue?.Id;
    return (
      <div className="email-file-attach">
        {imageFiles.map((file, index) => {
          return (
            <div key={index} className="name-file">
              {isNew ? (
                file?.name
              ) : (
                <a
                  onClick={() => this.props.onClickDownloadFile(file)}
                  href="#"
                >
                  {file?.name}
                </a>
              )}

              {isNew ? (
                <span
                  className="button-delete-file"
                  onClick={() => this.props.onClickRemoveFile(index)}
                >
                  <i className="fas fa-trash-alt"></i>
                </span>
              ) : (
                <img
                  className="button-delete-file"
                  src="/assets/img/download-icon.png"
                  alt="tải xuống"
                  style={{ width: 15, height: 15, cursor: "pointer" }}
                  onClick={() => this.props.onClickDownloadFile(file)}
                ></img>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  renderFooterButton() {
    const {
      invalid,
      pristine,
      submitting,
      onCloseModal,
      onHandleSubmit,
      handleSubmit,
      formLoading,
    } = this.props;
    const isDetail = this.props.typeForm === "detail";
    const isNew = !this.props.defaultValue?.Id;
    return (
      <Fragment>
        {/* footer */}
        <div className="float-right">
          {isNew ? this.props.renderFooterButton() : null}
          {!isDetail ? (
            <Button
              className="mt-2"
              color="success"
              // type="submit"
              disabled={invalid || submitting || pristine || formLoading}
              onClick={handleSubmit((values) => onHandleSubmit(values))}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
          ) : (
            <Button
              className="float-right mt-2"
              color="success"
              onClick={this.props.handleViewHistoryFile}
            >
              In đề xuất
            </Button>
          )}
          <Button
            className="mt-2"
            color="secondary"
            onClick={() => onCloseModal()}
          >
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </div>
      </Fragment>
    );
  }

  render() {
    const { onHandleSubmit, handleSubmit, formLoading } = this.props;
    return (
      <div>
        <OverlayWrapper active={formLoading}>
          <CardBody>
            <Form
              id="form-create-driver"
              onSubmit={handleSubmit((values) => onHandleSubmit(values))}
            >
              {this.renderSignatureForm()}
              {this.renderAprrovalInfo()}

              {this.renderFooterButton()}
            </Form>
          </CardBody>
        </OverlayWrapper>
      </div>
    );
  }
  //#endregion
}

AprrovalForm.propTypes = {
  onCloseModal: PropTypes.func,
  onHandleSubmit: PropTypes.func,
  defaultValue: PropTypes.object,
  formLoading: PropTypes.bool,
  handleViewFile: PropTypes.func,
  onChangeStatus: PropTypes.func,
  activeTab: PropTypes.bool,
  handleViewHistoryFile: PropTypes.bool,
};
const getImages = (files) => {
  if (!Array.isArray(files)) return null;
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

function getInitialValues(state, props) {
  const initialValues = {
    ...props.defaultValue,
    RequestDate:
      props?.defaultValue?.RequestDate?.slice(0, 10) ||
      moment().format("YYYY-MM-DD"),
    ApprovedStatusId:
      props.defaultValue?.ApprovedStatusId || NEW_APPROVED_STATUS_ID,
    ApprovedDeadline: props?.defaultValue?.ApprovedDeadline
      ? props.defaultValue.ApprovedDeadline.slice(0, 10)
      : null,
    ApprovedDate: props?.defaultValue?.ApprovedDate
      ? props.defaultValue.ApprovedDate.slice(0, 10)
      : null,
    ObjectType: props.defaultValue?.ObjectType || 2,
    AllowInsertHistory: true,
    AllowInsertSignature: false,
    imageFiles: getImages(props.defaultValue.ApprovedContent),
    // props.defaultValue?.ApprovedContent && props.defaultValue?.ObjectType === OBJECT_TYPE_APPROVAL
    //   ? getImages(props.defaultValue.ApprovedContent)
    //   : null
    // CodeOder : props.defaultValue?.ApprovedContent?.Code
  };
  return initialValues;
}

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, APRROVAL_FORM_NAME);
  return {
    ...state.aprrovalStore,
    initialValues: getInitialValues(state, props),
    formData,
    typeForm: state.aprrovalStore.type,
    authUser: state.authStore.authUser,
    // select options END
  };
}

const mapDispatchToProps = (dispatch) => {
  return {
    approvalGetSparePartOrderById: (id) =>
      dispatch(approvalGetSparePartOrderById(id)),
  };
};

function validate(values) {
  const errors = {};
  validateField(values, "Code", [required()], errors);
  validateField(values, "RequestDate", [required()], errors);
  validateField(values, "RequesterId", [required()], errors);
  validateField(values, "Subject", [required()], errors);
  validateField(values, "ApproverId", [required()], errors);
  validateField(values, "ApprovedStatusId", [required()], errors);
  const statusId = getValue(values.ApprovedStatusId);
  if (statusId >= APPROVED_STATUS_ID) {
    validateField(values, "ApprovedDate", [required()], errors);
    validateField(values, "Description", [required()], errors);
  }

  if (FORWARD_STATUS_IDS.includes(statusId)) {
    validateField(values, "NextApproverId", [required()], errors);
  }

  return errors;
}

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(
  reduxForm({
    form: APRROVAL_FORM_NAME,
    validate,
  })(AprrovalForm),
);
