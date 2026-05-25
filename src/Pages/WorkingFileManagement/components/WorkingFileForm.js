// import library
import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import { Button, CardBody, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { normalizeInputToReadableString } from 'commons/MathUtils';
import { retrieveFormValues } from 'commons/utils';
import { hasMaxLength, hasMaxValue, required, validateField } from 'commons/ValidateUtils';
import PropTypes from 'prop-types';
import { Field, reduxForm } from 'redux-form';
// import custom components
import { OverlayWrapper } from 'views/ConditionalWrapper';
import { renderField, SearchableSelectInput } from 'views/FormComponent/CustomInput';

export const WORKING_FILE_FORM_NAME = 'WorkingFileForm';

class WorkingFileForm extends Component {
  //#region render START
  renderWorkingFileInfo() {
    return (
      <Fragment>
        <Row form>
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
              <Field type="hidden" name="Id" component={renderField} />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="FileName">
                FileName <span className="text-danger"> * </span>
              </Label>
              <Field name="FileName" component={renderField} type="text" placeholder="Nhập FileName" />
            </FormGroup>
          </Col>
        </Row>

        <Row form>
          <Col>
            <FormGroup>
              <Label for="Size">
                Size <span className="text-danger"> * </span>
              </Label>
              <Field
                name="Size"
                component={renderField}
                type="text"
                normalize={(value) => normalizeInputToReadableString(value, true, true)}
                placeholder="Nhập Size"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="FileType">
                FileType <span className="text-danger"> * </span>
              </Label>
              <Field name="FileType" component={renderField} type="text" placeholder="Nhập FileType" />
            </FormGroup>
          </Col>
        </Row>

        <Row form>
          <Col>
            <FormGroup>
              <Label for="FolderStored">
                FolderStored <span className="text-danger"> * </span>
              </Label>
              <Field name="FolderStored" component={renderField} type="text" placeholder="Nhập FolderStored" />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="Description">
                Description <span className="text-danger"> * </span>
              </Label>
              <Field name="Description" component={renderField} type="textarea" placeholder="Nhập Description" />
            </FormGroup>
          </Col>
        </Row>

        <Row form>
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
              {this.renderWorkingFileInfo()}

              {this.renderFooterButton()}
            </Form>
          </CardBody>
        </OverlayWrapper>
      </div>
    );
  }
  //#endregion
}

WorkingFileForm.propTypes = {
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
  const formData = retrieveFormValues(state, WORKING_FILE_FORM_NAME);
  return {
    initialValues: getInitialValues(state, props),
    formData
    // select options END
  };
}

function validate(values) {
  const errors = {};
  validateField(values, 'Working', [required()], errors);
  validateField(values, 'FileName', [required(), hasMaxLength('', 50)], errors);
  validateField(values, 'Size', [required(), hasMaxValue('', 999999999)], errors);
  validateField(values, 'FileType', [required(), hasMaxLength('', 50)], errors);
  validateField(values, 'FolderStored', [required(), hasMaxLength('', 50)], errors);
  validateField(values, 'Description', [required(), hasMaxLength('', 50)], errors);
  validateField(values, 'WorkingHistory', [required()], errors);
  return errors;
}

export default connect(mapStateToProps)(reduxForm({ form: WORKING_FILE_FORM_NAME, validate })(WorkingFileForm));
