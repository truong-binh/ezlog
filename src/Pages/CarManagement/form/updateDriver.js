import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Modal, ModalBody, ModalHeader, Row } from 'reactstrap';
import { maxLength, required } from 'commons/ValidateType';
import { doPhoneNumberHasCorrectFormat, formatPhoneNumber } from 'commons/ValidateUtils';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import renderTagsInput from 'views/FormComponent/renderTagsInput';

const max100 = maxLength(100);

class UpdateDriverForm extends React.PureComponent {
  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit, invalid, iShowModalUpdateDriver } = this.props;

    return (
      <Modal
        backdrop="static"
        isOpen={iShowModalUpdateDriver}
        className={'modal-primary modal-lg ' + this.props.className}
      >
        <ModalHeader>Cập nhật thông tin tài xế</ModalHeader>
        <ModalBody>
          <Form onSubmit={this.props.handleSubmit((values) => onHandleSubmit(values))}>
            <Row>
              <Col>
                <FormGroup>
                  <Label for="FirstName">Họ, tên đệm</Label>
                  <Field name="FirstName" type="text" validate={[max100, required]} component={renderField} />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="LastName">Tên</Label>
                  <Field name="LastName" type="text" validate={[max100, required]} component={renderField} />
                </FormGroup>
              </Col>
            </Row>
            <Row>
              <Col>
                <FormGroup>
                  <Label>Số bằng lái</Label>
                  <Field name="DrivingLicenseNo" type="text" component={renderField} />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label>Số CMND / CCCD</Label>
                  <Field name="CitizenIdNo" type="text" component={renderField} />
                </FormGroup>
              </Col>
            </Row>
            <Col>
              <FormGroup>
                <Label>Số ĐT</Label>
                <Field
                  name="PhoneNumber"
                  className="render-tags-phone-number"
                  type="textarea"
                  rows={3}
                  component={renderTagsInput}
                  isValidFormat={doPhoneNumberHasCorrectFormat}
                  formatValue={formatPhoneNumber}
                  placeholder="Nhập vào số ĐT"
                />
              </FormGroup>
            </Col>
            <FormGroup className="submitSection">
              <Button
                className="submitBtn float-right"
                type="submit"
                disabled={submitting || pristine || invalid}
                color="success"
              >
                <i className="fa fa-save"></i>&nbsp; Lưu
              </Button>
              <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseModal()}>
                <i className="fa fa-times"></i>&nbsp; Đóng
              </Button>
            </FormGroup>
          </Form>
        </ModalBody>
      </Modal>
    );
  }
}

const mapStateToProps = (state, props) => {
  return {
    ...props,
    initialValues: {
      ...props.defaultValues,
      PhoneNumber: props?.defaultValues?.PhoneNumber ? props?.defaultValues?.PhoneNumber.split(',') : []
    }
  };
};

const mapDispatchToProps = (dispatch) => {
  return {};
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'updateDriverInfo'
  })(UpdateDriverForm)
);
