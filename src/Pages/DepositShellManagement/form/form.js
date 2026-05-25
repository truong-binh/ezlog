import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { checkValueSelect, maxLength, required } from 'commons/ValidateType';
import { BTN_SAVE_AND_CONTINUE } from 'const/common';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/DepositShellManagement/style.css';

const max250 = maxLength(250);
const max20 = maxLength(20);
class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  render() {
    const {
      pristine,
      submitting,
      handleCloseModal,
      onHandleSubmit,
      listContCategory,
      listShippingLine,
      invalid,
      goods
    } = this.props;
    let goodData =
      goods && goods.data
        ? goods.data.map((el) => ({
            label: el.GoodsCategoryName,
            value: el.Id
          }))
        : [];
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="ShippingLineId">
                Hãng tàu <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="ShippingLineId"
                options={listShippingLine.map((e) => {
                  return {
                    value: e.Id,
                    label: e.ShippingLine
                  };
                })}
                validate={checkValueSelect}
                component={SearchableSelectInput}
                placeholder="Chọn hãng tàu"
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ContCategoryId">
                Loại Container <span style={{ color: 'red' }}> *</span>
              </Label>
              <Field
                type="select"
                name="ContCategoryId"
                options={listContCategory.map((e) => {
                  return {
                    value: e.Id,
                    label: e.Abbr
                  };
                })}
                validate={checkValueSelect}
                component={SearchableSelectInput}
                placeholder="Chọn loại container"
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="exampleEmail">
                Loại hàng <span className="text-danger">*</span>
              </Label>
              <Field
                type="select"
                name="GoodsCategoryId"
                defaultValue=""
                options={goodData}
                component={SearchableSelectInput}
                placeholder="Chọn loại hàng"
                validate={checkValueSelect}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="UnitPrice">
                Giá (VNĐ) <span style={{ color: 'red' }}> *</span>
              </Label>
              <Field
                name="UnitPrice"
                type="text"
                component={renderField}
                validate={[required, max20]}
                label="Nhập giá (VNĐ)"
                normalize={(value) => {
                  const valueWithoutComma = value.replaceAll(/(,|\D)/g, '');
                  const number = valueWithoutComma !== '' ? parseInt(valueWithoutComma) : '';
                  const formatedNumber = formatNumberToReadableString(number);
                  return formatedNumber;
                }}
              />
            </FormGroup>
          </Col>
        </Row>
        <FormGroup>
          <Label for="Note">Ghi chú</Label>
          <Field name="Note" type="textarea" validate={[max250]} component={renderField} label="" />
        </FormGroup>

        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={submitting || pristine || invalid}
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button
            className="submitBtn float-right"
            disabled={submitting || pristine || invalid}
            color="success"
            onClick={this.props.handleSubmit((value) => this.props.onHandleSubmit({ ...value, BTN_SAVE_AND_CONTINUE }))}
          >
            <i className="fa fa-save"></i>&nbsp; Lưu và tiếp tục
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
    initialValues: {
      ...props.defaultValue,
      ShippingLineId: props.modalStatus === 'edit' ? props.defaultValue.ShippingLine?.Id : null,
      ContCategoryId: props.modalStatus === 'edit' ? props.defaultValue.ContCategory?.Id : null
    }
  };
};

export default connect(mapStateToProps)(
  reduxForm({
    form: 'depositShellManagement'
  })(MyForm)
);
