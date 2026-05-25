import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Col, FormGroup, Label, Row } from 'reactstrap';
import { actionGetVehiclesByID } from 'actions';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { retrieveFormValues } from 'commons/utils';
import { Field, Form, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';

class MyForm extends Component {
  render() {
    const { pristine, submitting, invalid, handleCloseModal, onHandleSubmit } = this.props;
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup style={{ display: 'flex' }}>
              <Label style={{ width: 200 }}>Trọng lượng vỏ cont : </Label>
              <div style={{ width: '-webkit-fill-available' }}>
                <Field
                  component={renderField}
                  name="ContWeight"
                  label="Nhập trọng lượng vỏ cont"
                  normalize={formatNumberToReadableString}
                  type="text"
                />
              </div>
            </FormGroup>
          </Col>
        </Row>
        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={submitting || pristine || invalid}
            color="success"
            onClick={this.props.handleSubmit(this.props.onHandleSubmit)}
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseModal()}>
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </FormGroup>
      </Form>
    );
  }
}

const mapStateToProps = (state, props) => ({
  formData: retrieveFormValues(state, 'SafeLoadEditForm'),
  initialValues: {
    Id: props.defaultValue.Id,
    ContWeight: props.defaultValue.ContWeight ? formatNumberToReadableString(props.defaultValue.ContWeight) : ''
  }
});

const mapDispatchToProps = {
  actionGetVehiclesByID
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'SafeLoadEditForm'
  })(MyForm)
);
