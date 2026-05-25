// import library
import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import { Button, CardBody, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { formatNumberToReadableString, normalizeInputToReadableString } from 'commons/MathUtils';
import { retrieveFormValues } from 'commons/utils';
import { hasMaxLength, hasMaxValue, required, validateField } from 'commons/ValidateUtils';
import moment from 'moment';
import PropTypes from 'prop-types';
import { Field, reduxForm } from 'redux-form';
// import custom components
import { OverlayWrapper } from 'views/ConditionalWrapper';
import { renderField, SearchableSelectInput } from 'views/FormComponent/CustomInput';

import { APPROVED_STATUS_QUOTATION } from './QuotationDetailForm';

export const QUOTATION_DETAIL_APPROVAL_FORM_NAME = 'QuotationDetailApprovalForm';
export const WAITING_APPROVAL_STATUS = 42;
class QuotationDetailForm extends Component {
  //#region render START
  renderQuotationDetailInfo() {
    const isApproved = this.props.defaultValue?.ApprovalStatusId === APPROVED_STATUS_QUOTATION;
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="ApprovalQuantity">
                Số lượng phê duyệt <span className="text-danger"> * </span>
              </Label>
              <Field
                name="ApprovalQuantity"
                component={renderField}
                type="text"
                normalize={(value) => normalizeInputToReadableString(value, true, false)}
                placeholder="Nhập số lượng phê duyệt"
                disabled={isApproved}
              />
              <Field type="hidden" name="Id" component={renderField} />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ApprovalUnitPrice">
                Đơn giá <span className="text-danger"> * </span>
              </Label>
              <Field
                name="ApprovalUnitPrice"
                component={renderField}
                type="text"
                normalize={(value) => normalizeInputToReadableString(value, true, false)}
                placeholder="Nhập đơn giá"
                disabled={isApproved}
              />
            </FormGroup>
          </Col>
        </Row>

        <Row form>
          <Col>
            <FormGroup>
              <Label for="approvalStatus">
                Trạng thái <span className="text-danger"> * </span>
              </Label>
              <Field
                name="ApprovalStatusId"
                component={SearchableSelectInput}
                options={this.props.statuses}
                placeholder="Chọn trạng thái"
                disabled={isApproved}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="approvalDate">
                Ngày duyệt <span className="text-danger"> * </span>
              </Label>
              <Field
                name="ApprovalDate"
                component={renderField}
                type="date"
                placeholder="Nhập ngày duyệt"
                disabled={isApproved}
              />
            </FormGroup>
          </Col>
        </Row>

        <Row form>
          <Col>
            <FormGroup>
              <Label for="approvalNote">Ghi chú</Label>
              <Field
                name="ApprovalNote"
                component={renderField}
                type="textarea"
                placeholder="Nhập ghi chú"
                disabled={isApproved}
              />
            </FormGroup>
          </Col>
        </Row>
      </Fragment>
    );
  }

  renderFooterButton() {
    const { invalid, pristine, submitting, onCloseModal, onHandleSubmit, handleSubmit, formLoading } = this.props;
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

          <Button className="float-right  mt-2" color="secondary" onClick={() => onCloseModal()}>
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
            <Form id="form-create-driver" onSubmit={handleSubmit((values) => onHandleSubmit(values))}>
              {this.renderQuotationDetailInfo()}

              {this.renderFooterButton()}
            </Form>
          </CardBody>
        </OverlayWrapper>
      </div>
    );
  }
  //#endregion
}

QuotationDetailForm.propTypes = {
  onCloseModal: PropTypes.func,
  onHandleSubmit: PropTypes.func,
  defaultValue: PropTypes.object,
  formLoading: PropTypes.bool
};

function getInitialValues(state, props) {
  const initialValues = {
    ...props.defaultValue,
    ApprovalDate: props.defaultValue?.ApprovalDate
      ? moment(props.defaultValue.ApprovalDate).format('YYYY-MM-DD')
      : moment().format('YYYY-MM-DD'),
    ApprovalStatusId: props.defaultValue?.ApprovalStatusId
      ? props.defaultValue.ApprovalStatusId
      : WAITING_APPROVAL_STATUS,
    ApprovalUnitPrice: formatNumberToReadableString(props.defaultValue?.ApprovalUnitPrice)
  };
  return initialValues;
}

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, QUOTATION_DETAIL_APPROVAL_FORM_NAME);
  return {
    initialValues: getInitialValues(state, props),
    formData
    // select options END
  };
}

function validate(values) {
  const errors = {};
  validateField(values, 'ApprovalQuantity', [required(), hasMaxValue('', 999999999)], errors);
  validateField(values, 'ApprovalUnitPrice', [required(), hasMaxValue('', 999999999)], errors);
  validateField(values, 'ApprovalStatusId', [required()], errors);
  validateField(values, 'ApprovalDate', [required()], errors);
  validateField(values, 'Description', [hasMaxLength('', 250)], errors);
  return errors;
}

export default connect(mapStateToProps)(
  reduxForm({ form: QUOTATION_DETAIL_APPROVAL_FORM_NAME, validate })(QuotationDetailForm)
);
