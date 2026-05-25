import React from 'react';
import { connect } from 'react-redux';
import { Button, Col,Form, FormGroup, Label, Row } from 'reactstrap';
import { maxLength } from 'commons/ValidateType';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';

const max10 = maxLength(10);
const max100 = maxLength(100);

class MyFormAddRouteCostFee extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit } = this.props;
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Status">Mã lô</Label>
              <Field
                name="Status"
                type="text"
                component={renderField}
                validate={[max100]}
                label="Nhập vào tiền sửa chữa"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ActualQuantityInventory">Tiền quá hạn</Label>
              <Field
                name="ActualQuantityInventory"
                component={renderField}
                validate={[max10]}
                label="Nhập vào tiền quá hạn"
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Status">Tiền cân</Label>
              <Field name="Status" type="text" component={renderField} validate={[max100]} label="Nhập vào tiền cân" />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ActualQuantityInventory">Tiền vệ sinh</Label>
              <Field
                name="ActualQuantityInventory"
                component={renderField}
                validate={[max10]}
                label="Nhập vào tiền vệ sinh"
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Status">Tiền nâng</Label>
              <Field name="Status" type="text" component={renderField} validate={[max100]} label="Nhập vào tiền nâng" />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ActualQuantityInventory">Tiền hạ</Label>
              <Field
                name="ActualQuantityInventory"
                component={renderField}
                validate={[max10]}
                label="Nhập vào tiền hạ"
              />
            </FormGroup>
          </Col>
        </Row>

        <FormGroup className="submitSection">
          <Button className="submitBtn float-right" type="submit" disabled={submitting || pristine} color="success">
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

const mapStateToProps = (state, props) => {
  return {
    ...props,
    form: undefined,
    initialValues: props.defaultValue
  };
};

export default connect(mapStateToProps)(
  reduxForm({
    form: 'addRouteCostFee'
  })(MyFormAddRouteCostFee)
);
