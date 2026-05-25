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
import { renderField, SearchableSelectInput } from 'views/FormComponent/CustomInput';

export const WORKING_HISTORY_FORM_NAME = 'WorkingHistoryForm';

class WorkingHistoryForm extends Component {
  //#region render START
  renderWorkingHistoryInfo() {
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="Content">
                Content <span className="text-danger"> * </span>
              </Label>
              <Field name="Content" component={renderField} type="text" placeholder="Nhập Content" />
              <Field type="hidden" name="Id" component={renderField} />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="Working">
                Working <span className="text-danger"> * </span>
              </Label>
              <Field
                name="WorkingId"
                component={SearchableSelectInput}
                options={this.props.workings}
                placeholder="Chọn Working"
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
              {this.renderWorkingHistoryInfo()}

              {this.renderFooterButton()}
            </Form>
          </CardBody>
        </OverlayWrapper>
      </div>
    );
  }
  //#endregion
}

WorkingHistoryForm.propTypes = {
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
  const formData = retrieveFormValues(state, WORKING_HISTORY_FORM_NAME);
  return {
    initialValues: getInitialValues(state, props),
    formData
    // select options END
  };
}

function validate(values) {
  const errors = {};
  validateField(values, 'Content', [required(), hasMaxLength('', 50)], errors);
  validateField(values, 'Working', [required()], errors);
  return errors;
}

export default connect(mapStateToProps)(reduxForm({ form: WORKING_HISTORY_FORM_NAME, validate })(WorkingHistoryForm));
