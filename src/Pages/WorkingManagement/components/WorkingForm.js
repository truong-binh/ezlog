// import library
import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import { Button, CardBody, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { normalizeInputToReadableString, range } from 'commons/MathUtils';
import { getValue } from 'commons/SelectUtils';
import { isNull, retrieveFormValues } from 'commons/utils';
import { hasMaxLength, hasMaxValue, required, validateField } from 'commons/ValidateUtils';
import moment from 'moment';
import PropTypes from 'prop-types';
import { Field, reduxForm } from 'redux-form';
// import custom components
import { OverlayWrapper } from 'views/ConditionalWrapper';
import FileInput from 'views/FileInput/index';
import { renderField, SearchableSelectInput } from 'views/FormComponent/CustomInput';
export const WORKING_FORM_NAME = 'WorkingForm';
const DONE_OPTIONS = range(0, 90, 10).map((number) => ({
  value: number,
  label: `${number}%`
}));

class WorkingForm extends Component {
  componentDidMount() {
    console.log('WorkingForm componentDidMount');
  }
  //#region render START
  renderWorkingInfo() {
    const { authUser } = this.props;
    const userIsTicketCreatedPerson = authUser === this.props.defaultValue.CreatedBy;
    const isCreate = isNull(this.props.defaultValue.Id);
    const isAllowEditCommonInfo = !isCreate && !userIsTicketCreatedPerson;
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="Subject">
                Tên công việc <span className="text-danger"> * </span>
              </Label>
              <Field
                name="Subject"
                component={renderField}
                type="text"
                placeholder="Nhập tên công việc"
                disabled={isAllowEditCommonInfo}
              />
              <Field type="hidden" name="Id" component={renderField} />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="WorkingType">
                Loại công việc <span className="text-danger"> * </span>
              </Label>
              <Field
                name="WorkingTypeId"
                component={SearchableSelectInput}
                options={this.props.workingTypes}
                placeholder="Chọn loại công việc"
                disabled={isAllowEditCommonInfo}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="WorkingType">
                Nhóm công việc <span className="text-danger"> * </span>
              </Label>
              <Field
                name="WorkGroupId"
                component={SearchableSelectInput}
                options={this.props.workGroups}
                placeholder="Chọn nhóm công việc"
                onChange={this.props.onChangeWorkGroup}
                disabled={isAllowEditCommonInfo}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="WorkingType">Công việc cha</Label>
              <Field
                name="ParentId"
                component={SearchableSelectInput}
                options={this.props.workings.filter(
                  (working) => working.WorkGroupId === getValue(this.props.formData.WorkGroupId)
                )}
                placeholder="Chọn công việc cha"
                disabled={isAllowEditCommonInfo}
              />
            </FormGroup>
          </Col>
        </Row>

        <Row form>
          <Col>
            <FormGroup>
              <Label for="Description">Mô tả</Label>
              <Field
                name="Description"
                component={renderField}
                type="textarea"
                placeholder="Nhập mô tả"
                rows={5}
                // disabled={isAllowEditCommonInfo}
              />
            </FormGroup>
          </Col>
        </Row>

        <Row form>
          <Col>
            <FormGroup>
              <Label for="WorkingStatus">
                Trạng thái công việc <span className="text-danger"> * </span>
              </Label>
              <Field
                name="WorkingStatusId"
                component={SearchableSelectInput}
                options={this.props.workingStatuses}
                placeholder="Chọn trạng thái công việc"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="WorkingPriority">
                Độ ưu tiên <span className="text-danger"> * </span>
              </Label>
              <Field
                name="WorkingPriorityId"
                component={SearchableSelectInput}
                options={this.props.workingPriorities}
                placeholder="Chọn độ ưu tiên"
              />
            </FormGroup>
          </Col>
        </Row>

        <Row form>
          <Col>
            <FormGroup>
              <Label for="StartDate">
                Ngày bắt đầu <span className="text-danger"> * </span>
              </Label>
              <Field
                name="StartDate"
                component={renderField}
                type="date"
                placeholder="Nhập ngày bắt đầu"
                onChange={this.props.onChangeStartDate}
                disabled={isAllowEditCommonInfo}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="DueDate">
                Hạn hoàn thành <span className="text-danger"> * </span>
              </Label>
              <Field
                name="DueDate"
                component={renderField}
                type="date"
                placeholder="Nhập hạn hoàn thành"
                onChange={this.props.onChangeDueDate}
                disabled={isAllowEditCommonInfo}
              />
            </FormGroup>
          </Col>
        </Row>

        <Row form>
          <Col>
            <FormGroup>
              <Label for="EstimatedTime">Số giờ dự kiến</Label>
              <Field
                name="EstimatedTime"
                component={renderField}
                type="text"
                normalize={(value) => normalizeInputToReadableString(value, true, true)}
                placeholder="Nhập số giờ dự kiến"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="Assignee">Người làm</Label>
              <Field
                name="AssigneeId"
                component={SearchableSelectInput}
                options={this.props.assignees}
                placeholder="Chọn người làm"
                // disabled={isAllowEditCommonInfo}
              />
            </FormGroup>
          </Col>
        </Row>

        <Row form>
          <Col>
            <FormGroup>
              <Label for="Done">% hoàn thành</Label>
              <Field
                name="Done"
                component={SearchableSelectInput}
                options={DONE_OPTIONS}
                placeholder="Nhập % hoàn thành"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="CompleteDate">Ngày hoàn thành</Label>
              <Field name="CompleteDate" component={renderField} type="date" placeholder="Nhập ngày hoàn thành" />
            </FormGroup>
          </Col>
        </Row>

        <Row form>
          <Col>
            <FormGroup>
              <Label for="SpentHour">Số giờ thực tế</Label>
              <Field
                name="SpentHour"
                component={renderField}
                type="text"
                normalize={(value) => normalizeInputToReadableString(value, true, false)}
                placeholder="Nhập số giờ thực tế"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="WorkingApprovalStatus">Trạng thái phê duyệt</Label>
              <Field
                name="WorkingApprovalStatusId"
                component={SearchableSelectInput}
                options={this.props.workingApprovalStatuses}
                placeholder="Chọn trạng thái phê duyệt"
              />
            </FormGroup>
          </Col>
        </Row>

        <Row form>
          <Col>
            <FormGroup>
              <Label for="Approver">
                Người phê duyệt <span className="text-danger"> * </span>
              </Label>
              <Field
                name="ApproverId"
                component={SearchableSelectInput}
                options={this.props.approvers}
                placeholder="Chọn người phê duyệt"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ApprovalDate">Ngày phê duyệt</Label>
              <Field name="ApprovalDate" component={renderField} type="date" placeholder="Nhập ngày phê duyệt" />
            </FormGroup>
          </Col>
        </Row>
        <hr />
        <Row form>
          <Col>
            <FormGroup>
              <Label for="files">Nhập file</Label>
              <Field name="files" component={FileInput} />
            </FormGroup>
          </Col>
        </Row>
        {this.props.defaultValue.Id && (
          <Row form>
            <Col>
              <FormGroup>
                <Label for="Comment">Nhận xét</Label>
                <Field name="Comment" component={renderField} type="textarea" placeholder="Nhập nhận xét" rows={'5'} />
              </FormGroup>
            </Col>
          </Row>
        )}
      </Fragment>
    );
  }
  handlCreactInvoice() {
    console.log(this.props);
    alert('Tính năng đang được cập nhật');
  }
  renderFooterButton() {
    const { invalid, pristine, submitting, onCloseModal, onHandleSubmit, handleSubmit, formLoading } = this.props;
    // console.log(this.props.onChangeStartDate)
    return (
      <Fragment>
        {/* footer */}
        <div>
          {this.props.defaultValue.TractorTrailerId ? (
            <Button color="link" className="text-success" onClick={this.props.onOpen}>
              Tạo hóa đơn sửa chữa
            </Button>
          ) : (
            ''
          )}

          <Button
            className="float-right  mt-2"
            color="success"
            // type="submit"
            disabled={invalid || submitting || pristine || formLoading}
            onClick={handleSubmit((values) => onHandleSubmit(values))}
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>

          <Button className="float-right  mt-2" color="secondary" onClick={() => onCloseModal()}>
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </div>
      </Fragment>
    );
  }

  render() {
    const { onHandleSubmit, handleSubmit, formLoading } = this.props;
    // console.log(this.props.workingStatuses);
    return (
      <div>
        <OverlayWrapper active={formLoading}>
          <CardBody>
            <Form id="form-create-driver" onSubmit={handleSubmit((values) => onHandleSubmit(values))}>
              {this.renderWorkingInfo()}

              {this.renderFooterButton()}
            </Form>
          </CardBody>
        </OverlayWrapper>
      </div>
    );
  }
  //#endregion
}

WorkingForm.propTypes = {
  onCloseModal: PropTypes.func,
  onHandleSubmit: PropTypes.func,
  defaultValue: PropTypes.object,
  formLoading: PropTypes.bool,

  onChangeWorkGroup: PropTypes.func,
  onChangeStartDate: PropTypes.func,
  onChangeDueDate: PropTypes.func,
  onOpen: PropTypes.func
};

function getInitialValues(state, props) {
  const now = moment().format('YYYY-MM-DD');
  const initialValues = {
    ...props.defaultValue,
    StartDate: props.defaultValue?.StartDate?.slice(0, 10) ?? now,
    DueDate: props.defaultValue?.DueDate?.slice(0, 10) ?? now,
    EstimatedTime: props.defaultValue?.EstimatedTime ?? 8,
    CompleteDate: props.defaultValue?.CompleteDate
      ? moment(props.defaultValue?.CompleteDate).format('YYYY-MM-DD')
      : now,
    ApprovalDate: now
    // CompleteDate: props.defaultValue?.CompleteDate?.slice(0, 10) ?? now,
  };
  return initialValues;
}

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, WORKING_FORM_NAME);
  return {
    initialValues: getInitialValues(state, props),
    formData
    // select options END
  };
}

function isStartDateLessThanDueDate(value, values) {
  const startDate = values?.StartDate;
  const dueDate = values?.DueDate;
  let result = undefined;
  if (startDate && dueDate && moment(startDate) > moment(dueDate)) {
    result = 'Hạn hoàn thành phải lớn hơn ngày bắt đầu';
  }
  return result;
}

function validate(values) {
  const errors = {};
  validateField(values, 'Subject', [required(), hasMaxLength('', 500)], errors);
  validateField(values, 'WorkingTypeId', [required()], errors);
  validateField(values, 'WorkingStatusId', [required()], errors);
  validateField(values, 'WorkingPriorityId', [required()], errors);
  validateField(values, 'WorkGroupId', [required()], errors);
  validateField(values, 'StartDate', [required()], errors);
  validateField(values, 'ApproverId', [required()], errors);
  validateField(values, 'DueDate', [required(), isStartDateLessThanDueDate], errors);
  validateField(values, 'EstimatedTime', [hasMaxValue('Số giờ dự kiến', 999999999)], errors);
  // validateField(values, 'Assignee', [required()], errors);
  validateField(values, 'Done', [hasMaxValue('% hoàn thành', 100)], errors);
  // validateField(values, 'CompleteDate', [required()], errors);
  validateField(values, 'SpentHour', [hasMaxValue('Số giờ thực tế', 999999999)], errors);
  // validateField(values, 'WorkingApprovalStatus', [required()], errors);
  // validateField(values, 'Approver', [required()], errors);
  // validateField(values, 'ApprovalDate', [required()], errors);
  // validateField(values, 'Description', [hasMaxLength('', 250)], errors);
  return errors;
}

export default connect(mapStateToProps)(reduxForm({ form: WORKING_FORM_NAME, validate })(WorkingForm));
