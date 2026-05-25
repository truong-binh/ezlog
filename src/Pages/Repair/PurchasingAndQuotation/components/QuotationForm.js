// import library
import React, { Component, Fragment, PureComponent } from "react";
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
  ModalHeader,
  Row,
} from "reactstrap";
import { getValue } from "commons/SelectUtils";
import { retrieveFormValues } from "commons/utils";
import { maxLength, required } from "commons/ValidateType";
import {
  BTN_SAVE_DRAFT,
  BTN_WAIT_QUOTATION_APPROVAL,
  WORK_GROUP,
} from "const/common";
import _ from "lodash";
import moment from "moment";
// import { WAITING_APPROVAL_STATUS } from '../../QuotationDetailManagement/components/QuotationDetailApprovalForm';
import { APPROVED_STATUS_QUOTATION } from "Pages/Repair/QuotationDetailManagement/components/QuotationDetailForm";
import PropTypes from "prop-types";
import { Field, FieldArray, reduxForm } from "redux-form";
// import custom components
import { OverlayWrapper } from "views/ConditionalWrapper";
import {
  renderField,
  SearchableSelectInput,
} from "views/FormComponent/CustomInput";
import ImageGallerySelect from "views/ImageGallerySelect/ImageGallerySelect";

import { PROCESSING_STATUS_IDS } from "./QuotationTableRowButton";
import SparepartGroup from "./SparepartGroup";

export const QUOTATION_FORM_NAME = "QuotationForm";
const WAITING_APPROVAL_STATUS = 39;
const DRAFT_QUOTE = [61, 62];
const maxLength250 = maxLength(250);
const maxLength2000 = maxLength(2000);

const ARRAY_ENABLE = [
  { Id: 39, status: "Chờ duyệt đề xuất" },
  { Id: 40, status: "Đã duyệt đề xuất" },
  { Id: 41, status: "Từ chối đề xuất" },
  { Id: 61, status: " Đề nghị nháp" },
];

class QuotationForm extends PureComponent {
  //#region render START
  renderSelectImageServer() {
    const preUrl = import.meta.env.REACT_APP_HOST_URL;
    const image = this.props.images;
    const QuotationSpareParts = this.props.formData?.QuotationSpareParts;
    const Files =
      this.props.indexEditImage !== null
        ? QuotationSpareParts[this.props.indexEditImage].Files
        : [];
    const imageFormSparePart =
      Files?.filter((item) => item.SparePartInfoId) || [];
    const imageSelected = _.intersectionBy(image, imageFormSparePart, "Id");
    const isApprovalForm = this.props.typeForm === "approval";
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.props.isOpenSelectImageFormModal}
                toggle={() => this.props.toggleModalImage()}
                className={"modal-primary modal-lg"}
                style={{ minWidth: 802 }}
              >
                <ModalHeader toggle={() => this.props.toggleModalImage()}>
                  Chọn ảnh
                </ModalHeader>
                <ModalBody>
                  {image && image.length ? (
                    <ImageGallerySelect
                      images={image}
                      imageSelected={imageSelected}
                      onChangeImageSelectList={
                        this.props.onChangeImageSelectList
                      }
                      className="email-image-select"
                      fieldId="Id"
                    />
                  ) : (
                    <p className="text-danger text-center">Không có ảnh nào!</p>
                  )}
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  getStatus() {
    let status = [];
    const { workGroups, statuses } = this.props;
    const isBrowseProposals = workGroups
      .map((item) => item.Id)
      .includes(WORK_GROUP.BROWSE_PROPOSALS);
    const isGeneralDirector =
      workGroups.map((item) => item.Id).includes(WORK_GROUP.DIRECTOR) ||
      workGroups.map((item) => item.Id).includes(WORK_GROUP.QUOTATION_APPROVAL);
    if (isBrowseProposals && !isGeneralDirector) {
      status = statuses.map((item) => {
        const isDisabled = ARRAY_ENABLE.map((it) => it.Id).includes(item.Id);
        return { ...item, isDisabled: !isDisabled };
      });
    } else {
      status = statuses;
    }
    return status;
  }

  renderQuotationInfo() {
    const { formData, initialValues, UserPosition, workGroups } = this.props;
    const statusAfterApproved = PROCESSING_STATUS_IDS;
    const isApprovalForm = this.props.typeForm === "approval";
    const approved =
      initialValues?.QuotationStatus === APPROVED_STATUS_QUOTATION;
    const onlyDirectorCanEditAfterApproved =
      !UserPosition?.isGeneralDirector &&
      statusAfterApproved.includes(initialValues?.QuotationStatus);
    const authDirector = UserPosition?.isGeneralDirector;
    const status = this.getStatus();
    return (
      <Fragment>
        {this.renderSelectImageServer()}
        <OverlayWrapper active={this.props.loading}>
          {this.props.initialValues.Id ? (
            <Row>
              <Col>
                <FormGroup>
                  <Label for="requestDate">
                    Số đề xuất <span className="text-danger"> * </span>
                  </Label>
                  <Field
                    name="OrderCode"
                    component={renderField}
                    type="text"
                    placeholder="Nhập số đề xuất"
                    disabled
                    validate={[required]}
                  />
                  <Field type="hidden" name="Id" component={renderField} />
                </FormGroup>
              </Col>
            </Row>
          ) : null}
          <FieldArray
            component={SparepartGroup}
            name="QuotationSpareParts"
            allSparePart={this.props.allSparePart}
            onlyDirectorCanEditAfterApproved={onlyDirectorCanEditAfterApproved}
            toggleModalImage={this.props.toggleModalImage}
            onChangeSparepartIds={this.props.onChangeSparepartIds}
            formData={formData}
          />
          <Row form>
            <Col>
              <FormGroup>
                <Label for="Content">
                  Nội dung <span className="text-danger"> * </span>
                </Label>
                <Field
                  name="Content"
                  component={renderField}
                  type="textarea"
                  placeholder="Nhập nội dung"
                  validate={[required, maxLength2000]}
                  disabled={onlyDirectorCanEditAfterApproved}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="Content">Mục đích</Label>
                <Field
                  name="Note"
                  component={renderField}
                  type="textarea"
                  placeholder="Nhập mục đích"
                  validate={[maxLength250]}
                  disabled={onlyDirectorCanEditAfterApproved}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row form>
            <Col>
              <FormGroup>
                <Label for="status">Hạn có</Label>
                <FormGroup className="mb-0 float-select">
                  <Field
                    name="ExpiredDate"
                    component={renderField}
                    type="date"
                    label="Chọn hạn có"
                    disabled={onlyDirectorCanEditAfterApproved}
                  />
                </FormGroup>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="requestDate">
                  Ngày yêu cầu <span className="text-danger"> * </span>
                </Label>
                <Field
                  name="RequestDate"
                  component={renderField}
                  type="date"
                  placeholder="Nhập ngày yêu cầu"
                  disabled={onlyDirectorCanEditAfterApproved}
                  validate={[required]}
                />
                <Field type="hidden" name="Id" component={renderField} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="requester">
                  Người yêu cầu <span className="text-danger"> * </span>
                </Label>
                <Field
                  name="AssignerId"
                  component={SearchableSelectInput}
                  options={this.props.requesters}
                  placeholder="Chọn người yêu cầu"
                  disabled={!authDirector}
                  validate={[required]}
                />
              </FormGroup>
            </Col>
          </Row>

          <Row form>
            <Col>
              <FormGroup className="float-select">
                <Label for="status">
                  Trạng thái <span className="text-danger"> * </span>
                </Label>
                <Field
                  name="QuotationStatus"
                  component={SearchableSelectInput}
                  options={status}
                  placeholder="Chọn trạng thái"
                  validate={[required]}
                  disabled={!isApprovalForm && !authDirector}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup className="float-select">
                <Label for="pic">Người làm báo giá</Label>
                <Field
                  name="AssigneeId"
                  component={SearchableSelectInput}
                  options={this.props.assigneeOptions}
                  placeholder="Chọn người thực hiện"
                  // theo yêu cầu của ChinhHT : disable khi thêm mới, enable khi edit
                  // disabled={isApprovalForm && !authDirector}
                  disabled={!formData?.Id}
                />
              </FormGroup>
            </Col>
          </Row>
        </OverlayWrapper>
      </Fragment>
    );
  }

  renderFooterButton() {
    const {
      invalid,
      pristine,
      submitting,
      onCloseModal,
      onHandleSubmit,
      handleSubmit,
      formLoading,
      UserPosition,
      formData,
    } = this.props;
    // const isCompleted =
    //   this.props.initialValues?.QuotationStatus === COMPLETE_STATUS_ID && !UserPosition?.isGeneralDirector;
    const draftQuote = DRAFT_QUOTE.includes(getValue(formData.QuotationStatus));
    return (
      <Fragment>
        {/* footer */}
        <div>
          <Button
            className="float-right  mt-2"
            color="success"
            // type="submit"
            disabled={invalid || submitting || pristine || formLoading}
            onClick={handleSubmit((values) => onHandleSubmit(values))}
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          {draftQuote ? (
            <Button
              className="float-right  mt-2"
              color="success"
              // type="submit"
              disabled={invalid || submitting || pristine || formLoading}
              onClick={handleSubmit((values) =>
                onHandleSubmit({ ...values, BTN_WAIT_QUOTATION_APPROVAL }),
              )}
            >
              <i className="fa fa-save"></i>&nbsp;Chờ duyệt báo giá
            </Button>
          ) : (
            <Button
              className="float-right  mt-2"
              color="success"
              // type="submit"
              disabled={invalid || submitting || pristine || formLoading}
              onClick={handleSubmit((values) =>
                onHandleSubmit({ ...values, BTN_SAVE_DRAFT }),
              )}
            >
              <i className="fa fa-save"></i>&nbsp; Đề nghị nháp
            </Button>
          )}
          <Button
            className="float-right  mt-2"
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
              {this.renderQuotationInfo()}

              {this.renderFooterButton()}
            </Form>
          </CardBody>
        </OverlayWrapper>
      </div>
    );
  }
  //#endregion
}

QuotationForm.propTypes = {
  onCloseModal: PropTypes.func,
  onHandleSubmit: PropTypes.func,
  defaultValue: PropTypes.object,
  formLoading: PropTypes.bool,
};

function getInitialValues(state, props) {
  const QuotationSpareParts = props.defaultValue?.QuotationTemporatorySparePart
    ? props.defaultValue?.QuotationTemporatorySparePart.map((item) => {
        const Files =
          props.defaultValue?.QuotationResources?.filter(
            (itemFile) => item.SparePartId === itemFile.SparePartId,
          ) || [];
        return {
          ...item,
          SparePartId:
            item.SparePartId && props.allSparePartById
              ? props.allSparePartById[item.SparePartId]
              : item.SparePartId,
          Files: getImages(Files),
        };
      })
    : [{}];
  const initialValues = {
    ...props.defaultValue,
    // Files: props.defaultValue?.QuotationResources ? getImages(props.defaultValue.QuotationResources) : [],
    RequestDate: props.defaultValue?.RequestDate
      ? moment(props.defaultValue.RequestDate).format("YYYY-MM-DD")
      : moment().format("YYYY-MM-DD"),
    ExpiredDate: props.defaultValue?.ExpiredDate
      ? moment(props.defaultValue.ExpiredDate).format("YYYY-MM-DD")
      : moment().format("YYYY-MM-DD"),
    QuotationStatus: props.defaultValue?.StatusInfo
      ? props.defaultValue.StatusInfo.Id
      : WAITING_APPROVAL_STATUS,
    SparePartIds: props.defaultValue?.QuotationTemporatorySparePart?.map(
      (item) => ({
        Id: item.SparePartId,
        value: item.SparePartId,
        label: item.SparePartName,
      }),
    ),
    QuotationSpareParts: QuotationSpareParts?.length
      ? QuotationSpareParts
      : [{}],
  };
  return initialValues;
}

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, QUOTATION_FORM_NAME);

  return {
    initialValues: getInitialValues(state, props),
    formData,
    authUser: state.authStore.authUser,
    loading: state.userStore.loading,
    images: state.EmailStore.images,
    workGroups: state.workGroupStore.workGroups,
    typeForm: state.quotationStore.typeForm, // select options END
  };
}

function validate(values, props) {
  const errors = {};

  // validateField(values, 'RequestDate', [required], errors);
  // validateField(values, 'AssignerId', [required], errors);
  // validateField(values, 'Content', [required], errors);
  // validateField(values, 'AssigneeId', [required], errors);

  // validateField(values, 'StatusId', [required], errors);
  return errors;
}

export default connect(mapStateToProps)(
  reduxForm({ form: QUOTATION_FORM_NAME, validate })(QuotationForm),
);

const getImages = (files) => {
  return files.map((item) => {
    return {
      ...item,
      name: item.FileName,
      preview: `${import.meta.env.REACT_APP_HOST_URL}/${item.FileUrl}`,
      // size: item.Size,
      type: item.FileType,
    };
  });
};
