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

export const WORKING_HISTORY_DETAIL_FORM_NAME = 'WorkingHistoryDetailForm';

class WorkingHistoryDetailForm extends Component {
  //#region render START
  renderWorkingHistoryDetailInfo() {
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
              <Label for="WorkingHistory">
                WorkingHistory <span className="text-danger"> * </span>
              </Label>
              <Field
                name="WorkingHistoryId"
                component={SearchableSelectInput}
                options={this.props.workingHistories}
                placeholder="Chọn WorkingHistory"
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
              {this.renderWorkingHistoryDetailInfo()}

              {this.renderFooterButton()}
            </Form>
          </CardBody>
        </OverlayWrapper>
      </div>
    );
  }
  //#endregion
}

WorkingHistoryDetailForm.propTypes = {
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
  const formData = retrieveFormValues(state, WORKING_HISTORY_DETAIL_FORM_NAME);
  return {
    initialValues: getInitialValues(state, props),
    formData
    // select options END
  };
}

function validate(values) {
  const errors = {};
  validateField(values, 'Content', [required(), hasMaxLength('', 50)], errors);
  validateField(values, 'WorkingHistory', [required()], errors);
  return errors;
}

export default connect(mapStateToProps)(
  reduxForm({ form: WORKING_HISTORY_DETAIL_FORM_NAME, validate })(WorkingHistoryDetailForm)
);
