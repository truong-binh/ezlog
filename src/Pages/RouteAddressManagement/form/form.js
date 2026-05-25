import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { fetchAllRouteAddresses } from 'actions/RouteAddressAction';
import { hasMaxLength, required, validateField } from 'commons/ValidateUtils';
import { Field, reduxForm } from 'redux-form';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import renderCheckboxField from 'views/FormComponent/renderCheckboxField';
// import SelectInput from "../../../views/FormComponent/SelectInput";
import renderField from 'views/FormComponent/renderField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/RouteAddressManagement/style.css';

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  componentDidMount() {
    // console.log('componentDidMount START', this.props);
    this.props.fetchAllRouteAddresses();
  }
  changeActive = (value) => {
    console.log(value);
  };
  render() {
    const { pristine, submitting, invalid, handleCloseModal, allAddresses } = this.props;
    const address =
      allAddresses?.map((e) => {
        return {
          value: e.Id,
          label: e.Address
        };
      }) ?? [];
    return (
      <OverlayWrapper active={this.props.loading}>
        <Form onSubmit={this.props.handleSubmit(this.props.onHandleSubmit)}>
          <Row form>
            <Col>
              <FormGroup>
                <Field
                  component={renderCheckboxField}
                  label="Áp dụng địa chỉ"
                  type="checkbox"
                  idName="IsActived"
                  name="IsActived"
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="a">
                  Địa chỉ <span className="text-danger">*</span>
                </Label>
                {this.props.defaultValue.Id ? <Field name="Id" type="hidden" component={renderField} /> : null}
                <Field name="Address" type="text" component={renderField} placeholder="Nhập địa chỉ" />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="RelatedAddressId">Địa chỉ mở rộng</Label>
                <Field
                  type="select"
                  name="RelatedAddressId"
                  options={address}
                  component={SearchableSelectInput}
                  //   validate={checkValueSelect}
                  placeholder="Chọn địa chỉ mở rộng"
                ></Field>
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="RelatedAddressId">Tọa độ GPS - Kinh độ</Label>
                <Field type="number" name="Longitude" component={renderField} label="Nhập vào kinh độ"></Field>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="RelatedAddressId">Tọa độ GPS - Vĩ độ</Label>
                <Field type="number" name="Latitude" component={renderField} label="Nhập vào vĩ độ"></Field>
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="">Tên khách hàng theo địa chỉ</Label>
                <Field type="text" name="Receiver" component={renderField} label="Tên khách hàng"></Field>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="">Số điện thoại người nhận</Label>
                <Field type="text" name="ReceiverPhone" component={renderField} label="Số điện thoại"></Field>
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="Note">Ghi chú</Label>
                <Field name="Note" type="textarea" component={renderField} label="Nhập vào ghi chú" rows="5" />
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
            <Button
              className="submitBtn float-right"
              disabled={submitting || pristine || invalid}
              color="success"
              onClick={this.props.handleSubmit((value) => this.props.onHandleSubmit(value, false))}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu và tiếp tục
            </Button>
            <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseModal()}>
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
          </FormGroup>
        </Form>
      </OverlayWrapper>
    );
  }
}

function validate(values) {
  // console.log('validate START', values);
  const errors = {};
  // check CustomerName
  validateField(values, 'Address', [required('Địa chỉ'), hasMaxLength('Địa chỉ', 5000)], errors);

  return errors;
}

const mapStateToProps = (state, props) => {
  return {
    initialValues: { ...props.defaultValue, IsActived: props.defaultValue?.IsActived === false ? false : true },
    loading: state.addressStore.loading,
    allAddresses: state.addressStore.allAddresses
  };
};

export default connect(mapStateToProps, {
  fetchAllRouteAddresses
})(
  reduxForm({
    form: 'addressForm',
    validate
  })(MyForm)
);
