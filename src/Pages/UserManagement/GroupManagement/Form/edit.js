import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
//import renderField from "../../../commons/Validate";
import { hasMaxLength, required, validateField } from 'commons/ValidateUtils';
import { Field, reduxForm } from 'redux-form';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import renderField from 'views/FormComponent/renderField';

class EditGroupInfoManagement extends Component {
  constructor(props) {
    super(props);

    this.state = {};
  }

  render() {
    const { handleSubmit, pristine, submitting, invalid, onHandleSubmit, handleCloseModal } = this.props;
    const isEditModal = this.props.defaultValue && this.props.defaultValue.Id;

    return (
      <OverlayWrapper active={this.props.loading}>
        <Form
          onSubmit={(event) => {
            event.preventDefault();
            handleSubmit(onHandleSubmit);
          }}
        >
          {isEditModal ? <Field type="hidden" name="Id" component={renderField} /> : null}
          <Row>
            <Col>
              <FormGroup>
                <Label for="carLicense">
                  Tên nhóm <span style={{ color: 'red' }}> * </span>
                </Label>
                <Field
                  type="text"
                  name="GroupName"
                  component={renderField}
                  label="Nhập tên nhóm"
                  // validate={[required]}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="carLicense">
                  Tên ngắn gọn <span style={{ color: 'red' }}> * </span>
                </Label>
                <Field
                  type="text"
                  name="Abbr"
                  component={renderField}
                  label="Nhập tên ngắn gọn"
                  normalize={(value) => value.toUpperCase().replaceAll(/\s+/g, '')}
                  // validate={[required]}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="carLicense">Miêu tả</Label>
                <Field
                  type="textarea"
                  name="Description"
                  component={renderField}
                  label="Nhập miêu tả ..."
                  //validate={[required, checkCarLience]}
                />
              </FormGroup>
            </Col>
          </Row>

          <FormGroup className="submitSection">
            <Button
              className="submitBtn float-right"
              type="submit"
              disabled={submitting || pristine || invalid}
              color="success"
              onClick={handleSubmit(onHandleSubmit)}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            <Button
              style={{ marginRight: '20px' }}
              className="submitBtn float-right ml-2"
              color="secondary"
              onClick={() => handleCloseModal()}
            >
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
          </FormGroup>
        </Form>
      </OverlayWrapper>
    );
  }
}

const mapStateToProps = (state, props) => {
  //console.log("this.props: , props", props.defaultValue);
  return {
    ...state.groupStore,
    initialValues: props.defaultValue
  };
};

function validate(values) {
  const errors = {};

  validateField(values, 'GroupName', [required('Tên nhóm'), hasMaxLength('Tên nhóm', 50)], errors);
  validateField(values, 'Abbr', [required('Tên ngắn gọn'), hasMaxLength('Tên ngắn gọn', 50)], errors);
  validateField(values, 'Description', [hasMaxLength('Mô tả', 50)], errors);
  return errors;
}

export default connect(mapStateToProps)(
  reduxForm({
    form: 'GroupForm', // a unique identifier for this form
    validate
  })(EditGroupInfoManagement)
);
