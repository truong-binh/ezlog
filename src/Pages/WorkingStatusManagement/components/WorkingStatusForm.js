// import library
import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import { Button, CardBody, Col, Form, FormGroup, Input, Label, Row } from 'reactstrap';
import { normalizeInputToReadableString } from 'commons/MathUtils';
import { isNull, isNullOrEmpty, retrieveFormValues } from 'commons/utils';
import { hasMaxLength, hasMaxValue, required, validateField } from 'commons/ValidateUtils';
import moment from 'moment';
import PropTypes from 'prop-types';
import { Field, FieldArray, reduxForm } from 'redux-form';
// import custom components
import { OverlayWrapper } from 'views/ConditionalWrapper';
import { renderCheckboxField, renderField, SearchableSelectInput, SelectInput } from 'views/FormComponent/CustomInput';
export const WORKING_STATUS_FORM_NAME = 'WorkingStatusForm';

class WorkingStatusForm extends Component {
  //#region render START
  renderWorkingStatusInfo() {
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
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="Description">Ghi chú</Label>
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
              {this.renderWorkingStatusInfo()}

              {this.renderFooterButton()}
            </Form>
          </CardBody>
        </OverlayWrapper>
      </div>
    );
  }
  //#endregion
}

WorkingStatusForm.propTypes = {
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
  const formData = retrieveFormValues(state, WORKING_STATUS_FORM_NAME);
  return {
    initialValues: getInitialValues(state, props),
    formData
    // select options END
  };
}

function validate(values) {
  const errors = {};
  validateField(values, 'Name', [required(), hasMaxLength('', 50)], errors);
  validateField(values, 'Description', [hasMaxLength('', 500)], errors);
  return errors;
}

export default connect(mapStateToProps)(reduxForm({ form: WORKING_STATUS_FORM_NAME, validate })(WorkingStatusForm));
