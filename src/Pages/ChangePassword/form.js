import React, { Component } from 'react';
import { Button, Card, CardBody, Col, Form,FormGroup, Label, Row } from 'reactstrap';
import { hasMaxLength,required, validateField } from 'commons/ValidateUtils';
import httpClient from 'HttpClient';
import { Field, reduxForm } from 'redux-form';
import renderInputGroupField from 'views/FormComponent/renderInputGroupField';

class ChangePasswordForm extends Component {
  render() {
    const { onHandleSubmit, handleSubmit } = this.props;
    return (
      <Row>
        <Col lg={6} md={6} sm={12}>
          <Card>
            <CardBody>
              <Form onSubmit={handleSubmit(onHandleSubmit)}>
                <Row form>
                  <Col>
                    <FormGroup>
                      <Label>Mật khẩu hiện tại</Label>
                      <Field
                        type="password"
                        name="currentPassword"
                        inputGroupIcon="fa fa-lock"
                        component={renderInputGroupField}
                        placeholder="Nhập mật khẩu hiện tại"
                      />
                    </FormGroup>
                  </Col>
                </Row>
                <Row form>
                  <Col>
                    <FormGroup>
                      <Label>Mật khẩu mới</Label>
                      <Field
                        type="password"
                        name="newPassword"
                        inputGroupIcon="fa fa-lock"
                        component={renderInputGroupField}
                        placeholder="Nhập mật khẩu mới"
                      />
                    </FormGroup>
                  </Col>
                </Row>
                <Row form>
                  <Col>
                    <FormGroup>
                      <Label>Nhập lại mật khẩu</Label>
                      <Field
                        type="password"
                        name="passwordConfirmation"
                        inputGroupIcon="fa fa-lock"
                        component={renderInputGroupField}
                        placeholder="Nhập lại mật khẩu"
                      />
                    </FormGroup>
                  </Col>
                </Row>
                <Row>
                  <Col>
                    <Button type="submit" size="md" color="primary" onClick={handleSubmit(onHandleSubmit)}>
                      Lưu
                    </Button>
                  </Col>
                </Row>
              </Form>
            </CardBody>
          </Card>
        </Col>
      </Row>
    );
  }
}

function validate(values) {
  const errors = {};
  validateField(
    values,
    'currentPassword',
    [required('Mật khẩu hiện tại'), hasMaxLength('Mật khẩu hiện tại', 50)],
    errors
  );
  validateField(values, 'newPassword', [required('Mật khẩu mới'), hasMaxLength('Mật khẩu mới', 50)], errors);
  validateField(
    values,
    'passwordConfirmation',
    [required('Xác nhận lại mật khẩu'), hasMaxLength('Xác nhận lại mật khẩu', 50)],
    errors
  );
  if (values.newPassword !== values.passwordConfirmation) {
    errors.passwordConfirmation = {
      message: 'Mật khẩu xác nhận không trùng với mật khẩu mới'
    };
  }
  if (values.newPassword === values.currentPassword) {
    errors.newPassword = {
      message: ' Mật khẩu mới phải khác mật khẩu cũ'
    };
  }
  return errors;
}

function asyncValidate(values) {
  const password = values.currentPassword;
  return httpClient
    .post(`/authentication/passwordValidator`, { password })
    .then((res) => {
      const currentPasswordIsMatched = res.data.data;
      if (!currentPasswordIsMatched) {
        throw Object.assign({
          currentPassword: {
            message: 'Mật khẩu hiện tại không đúng'
          }
        });
      }
    })
    .catch((err) => {
      const message = err.response.data.exception;
      throw Object.assign({
        currentPassword: {
          message: message
        }
      });
    });
}

export default reduxForm({ form: 'ChangePasswordForm', validate, asyncValidate })(ChangePasswordForm);
