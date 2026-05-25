// import library
import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import { Button, CardBody, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { normalizeToOptions } from 'commons/SelectUtils';
import { retrieveFormValues } from 'commons/utils';
import { hasMaxLength, required, validateField } from 'commons/ValidateUtils';
import { BTN_SAVE_AND_CONTINUE } from 'const/common';
import PropTypes from 'prop-types';
import { Field, reduxForm } from 'redux-form';
// import custom components
import { OverlayWrapper } from 'views/ConditionalWrapper';
import { renderField, SearchableSelectInput } from 'views/FormComponent/CustomInput';
export const CUSTOMER_PERMISSION_TYPE_FORM_NAME = 'CustomerPermissionTypeForm';

class CustomerPermissionTypeForm extends Component {
  //#region render START
  renderCustomerPermissionTypeInfo() {
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="code">
                Tên nhóm khách hàng <span className="text-danger"> * </span>
              </Label>
              <Field name="Name" component={renderField} type="text" placeholder="Nhập tên nhóm khách hàng" />
              <Field type="hidden" name="Id" component={renderField} />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="SysGroups">Nhóm người dùng</Label>
              <Field
                name="SysGroups"
                component={SearchableSelectInput}
                type="text"
                placeholder="Chọn nhóm người dùng"
                options={this.props.groups}
                isMulti
                closeMenuOnSelect={false}
              />
            </FormGroup>
          </Col>
        </Row>

        <Row form>
          <Col>
            <FormGroup>
              <Label for="Description">Ghi chú</Label>
              <Field name="Description" component={renderField} type="textarea" placeholder="Nhập ghi chú" />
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
          <Button
            className="float-right  mt-2"
            color="success"
            // type="submit"
            disabled={invalid || submitting || pristine || formLoading}
            onClick={handleSubmit((values) => onHandleSubmit({ ...values, BTN_SAVE_AND_CONTINUE }))}
          >
            <i className="fa fa-save"></i>&nbsp; Lưu và tiếp tục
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
              {this.renderCustomerPermissionTypeInfo()}

              {this.renderFooterButton()}
            </Form>
          </CardBody>
        </OverlayWrapper>
      </div>
    );
  }
  //#endregion
}

CustomerPermissionTypeForm.propTypes = {
  onCloseModal: PropTypes.func,
  onHandleSubmit: PropTypes.func,
  defaultValue: PropTypes.object,
  formLoading: PropTypes.bool
};

function getInitialValues(state, props) {
  const initialValues = {
    ...props.defaultValue,
    SysGroups: props?.defaultValue?.SysGroups ? normalizeToOptions(props.defaultValue.SysGroups, 'GroupName') : []
  };
  return initialValues;
}

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, CUSTOMER_PERMISSION_TYPE_FORM_NAME);
  return {
    initialValues: getInitialValues(state, props),
    formData
    // select options END
  };
}

function validate(values) {
  const errors = {};
  validateField(values, 'Name', [required(), hasMaxLength('', 50)], errors);
  validateField(values, 'Description', [hasMaxLength('', 250)], errors);
  return errors;
}

export default connect(mapStateToProps)(
  reduxForm({ form: CUSTOMER_PERMISSION_TYPE_FORM_NAME, validate })(CustomerPermissionTypeForm)
);
