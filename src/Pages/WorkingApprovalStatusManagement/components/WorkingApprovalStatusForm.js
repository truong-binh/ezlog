// import library
import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import { Button, CardBody, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { retrieveFormValues } from 'commons/utils';
import { hasMaxLength, required, validateField } from 'commons/ValidateUtils';
import PropTypes from 'prop-types';
import { Field, reduxForm } from 'redux-form';
// import custom components
import { OverlayWrapper } from 'views/ConditionalWrapper';
import { renderField } from 'views/FormComponent/CustomInput';

export const WORKING_APPROVAL_STATUS_FORM_NAME = 'WorkingApprovalStatusForm';

class WorkingApprovalStatusForm extends Component {
  //#region render START
  renderWorkingApprovalStatusInfo() {
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="Name">
                Tên <span className="text-danger"> * </span>
              </Label>
              <Field name="Name" component={renderField} type="text" placeholder="Nhập tên" />
              <Field type="hidden" name="Id" component={renderField} />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="Code">
                Code <span className="text-danger"> * </span>
              </Label>
              <Field name="Code" component={renderField} type="text" placeholder="Nhập Code" />
            </FormGroup>
          </Col>
        </Row>

        <Row form>
          <Col>
            <FormGroup>
              <Label for="Description">
                Ghi chú <span className="text-danger"> * </span>
              </Label>
              <Field name="Description" component={renderField} type="textarea" placeholder="Nhập nội dung ghi chú" />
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
              {this.renderWorkingApprovalStatusInfo()}

              {this.renderFooterButton()}
            </Form>
          </CardBody>
        </OverlayWrapper>
      </div>
    );
  }
  //#endregion
}

WorkingApprovalStatusForm.propTypes = {
  onCloseModal: PropTypes.func,
  onHandleSubmit: PropTypes.func,
  defaultValue: PropTypes.object,
  formLoading: PropTypes.bool
};

function getInitialValues(state, props) {
  const initialValues = { ...props.defaultValue };
  return initialValues;
}

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, WORKING_APPROVAL_STATUS_FORM_NAME);
  return {
    initialValues: getInitialValues(state, props),
    formData
    // select options END
  };
}

function validate(values) {
  const errors = {};
  validateField(values, 'Name', [required(), hasMaxLength('', 50)], errors);
  validateField(values, 'Code', [required(), hasMaxLength('', 50)], errors);
  validateField(values, 'Description', [required(), hasMaxLength('', 50)], errors);
  return errors;
}

export default connect(mapStateToProps)(
  reduxForm({ form: WORKING_APPROVAL_STATUS_FORM_NAME, validate })(WorkingApprovalStatusForm)
);
