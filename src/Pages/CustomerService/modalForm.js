import React from 'react';
import { connect } from 'react-redux';
import { Button, CardBody, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { normalizeToOptions } from 'commons/SelectUtils';
import { getCustomerOptionsLabel, retrieveFormValues } from 'commons/utils';
import { BTN_SAVE_AND_CONTINUE } from 'const/common';
import { Field, FieldArray, reduxForm } from 'redux-form';
import renderField from 'views/FormComponent/renderField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import FiledArrayDeclarationLine from './filedArrayDeclarationLine';

function ModalForm(props) {
  const {
    handleOpenModal,
    handleSubmitModal,
    formData,
    customerInfor,
    routerInfor,
    truckingTypeInfo,
    consimentGoodsType,
    unit,
    standardFee,
    validate,
    invalid,
    FeeNameType,
    optionDeclarationFlow,
    typeShowModal,
    change
  } = props;
  const customerOptions = normalizeToOptions(customerInfor, getCustomerOptionsLabel);
  const handleSubmit = (e) => {
    e.preventDefault();
    handleSubmitModal(formData);
  };
  const handleChangeFeeName = (e) => {
    change('sysStandardFeeCategory', e?.FeeCategoryId);
  };

  return (
    <form onSubmit={handleSubmit}>
      <Row>
        <Col>
          <FormGroup>
            <Label>
              Khách hàng <span style={{ color: 'red' }}>*</span>
            </Label>
            <Field
              type="input"
              name="customerInfo"
              placeholder="Nhập tên khách hàng"
              options={customerOptions}
              component={SearchableSelectInput}
            ></Field>
          </FormGroup>
        </Col>

        <Col>
          <FormGroup>
            <Label>Tuyến đường</Label>
            <Field
              type="input"
              name="routeInfo"
              placeholder="Nhập tuyến đường"
              options={routerInfor.map((item) => {
                return { ...item, label: item.RouteName, value: item.Id };
              })}
              component={SearchableSelectInput}
            ></Field>
          </FormGroup>
        </Col>
      </Row>

      <Row>
        <Col>
          <FormGroup>
            <Label>
              Tên phí <span style={{ color: 'red' }}>*</span>
            </Label>
            <Field
              type="input"
              name="feeName"
              placeholder="Nhập tên phí"
              options={standardFee.map((item) => {
                return { ...item, label: item.FeeName, value: item.Id };
              })}
              onChange={handleChangeFeeName}
              component={SearchableSelectInput}
            ></Field>
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label>
              Loại phí <span style={{ color: 'red' }}>*</span>
            </Label>
            <Field
              type="input"
              name="sysStandardFeeCategory"
              placeholder="Nhập loại phí"
              options={FeeNameType}
              component={SearchableSelectInput}
            ></Field>
          </FormGroup>
        </Col>
      </Row>
      <Row>
        {typeShowModal === 'create' ? (
          <Col>
            {/* <Label>
              Phí thực thu <span style={{ color: 'red' }}>*</span>
            </Label> */}
            <CardBody style={{ border: 'solid 1px #c8ced3' }}>
              <FormGroup>
                <FieldArray
                  optionDeclarationFlow={optionDeclarationFlow}
                  name="DeclarationLine"
                  component={FiledArrayDeclarationLine}
                />
              </FormGroup>
            </CardBody>
          </Col>
        ) : (
          <Col>
            <Row>
              <Col>
                <Label>
                  Luồng tờ khai <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  type="input"
                  name={`DeclarationFlow`}
                  placeholder="Chọn luồng tờ khai"
                  options={optionDeclarationFlow}
                  component={SearchableSelectInput}
                ></Field>
              </Col>
            </Row>
            <Row className="mt-2">
              <Col>
                <FormGroup>
                  <Label>
                    Đơn giá <span style={{ color: 'red' }}>*</span>
                  </Label>
                  <Field type="number" name={`price`} placeholder="Nhập đơn giá" component={renderField}></Field>
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label>
                    Đơn giá hợp đồng <span style={{ color: 'red' }}>*</span>
                  </Label>
                  <Field
                    type="number"
                    name={`contractPrice`}
                    placeholder="Nhập đơn giá hợp đồng"
                    component={renderField}
                  ></Field>
                </FormGroup>
              </Col>
            </Row>
          </Col>
        )}
      </Row>
      <Row>
        <Col>
          <FormGroup>
            <Label>
              Loại lô hàng <span style={{ color: 'red' }}>*</span>
            </Label>
            <Field
              type="input"
              name="sysConsignmentGoodsType"
              placeholder="Nhập tên loại hàng"
              options={consimentGoodsType.map((item) => {
                return { ...item, label: item.ConsignmentGoodsType, value: item.Id };
              })}
              component={SearchableSelectInput}
            ></Field>
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label>
              Đơn vị tính <span style={{ color: 'red' }}>*</span>
            </Label>
            <Field
              type="input"
              name="unit"
              placeholder="Nhập đơn vị tính"
              options={unit.map((item) => {
                return { ...item, label: item.UnitName, value: item.Id };
              })}
              component={SearchableSelectInput}
            ></Field>
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label>
              Hình thức vận chuyển <span style={{ color: 'red' }}>*</span>
            </Label>
            <Field
              type="input"
              name="truckingTypeInfo"
              placeholder="Nhập hình thức vận chuyển"
              options={truckingTypeInfo.map((item) => {
                return { ...item, label: item.TruckingType, value: item.Id };
              })}
              component={SearchableSelectInput}
            ></Field>
          </FormGroup>
        </Col>
      </Row>

      <Row>
        <Col>
          <FormGroup>
            <Label>Ghi chú</Label>
            <Field type="textarea" name="description" placeholder="Ghi chú" component={renderField}></Field>
          </FormGroup>
        </Col>
      </Row>
      <Row>
        <Col>
          <FormGroup className="submitSection">
            <Button disabled={invalid || !validate} className="submitBtn float-right" type="submit" color="success">
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            <Button
              disabled={invalid || !validate}
              className="submitBtn float-right"
              onClick={props.handleSubmit((value) => props.handleSubmitModal({ ...value, BTN_SAVE_AND_CONTINUE }))}
              color="success"
            >
              <i className="fa fa-save"></i>&nbsp; Lưu và tiếp tục
            </Button>
            <Button className="submitBtn float-right ml-2" color="secondary" onClick={handleOpenModal}>
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
          </FormGroup>
        </Col>
      </Row>
    </form>
  );
}

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, 'CustomerServiceForm');
  return {
    initialValues: {
      ...props.defaultValue,
      DeclarationFlow: props?.defaultValue?.FlowOfDeclaration?.Id,
      customerInfo: props.defaultValue?.CustomerInfo?.Id,
      DeclarationLine: [{}],
      routeInfo: props.defaultValue?.RouteInfo?.Id,
      truckingTypeInfo: props.defaultValue?.TruckingTypeInfo?.Id,
      sysConsignmentGoodsType: props.defaultValue?.SysConsignmentGoodsType?.Id,
      unit: props.defaultValue?.Unit?.Id,
      sysStandardFeeCategory: props.defaultValue?.SysStandardFeeCategory?.Id,
      feeName: props.defaultValue?.SysStandardFee?.Id,
      price: props?.defaultValue?.Price,
      contractPrice: props?.defaultValue?.ContractPrice,
      description: props?.defaultValue?.Description
    },
    formData
  };
}

const validate = (formValue) => {
  const errors = {};
  if (!formValue.customerInfo) {
    errors.customerInfo = 'Vui lòng chọn trường này';
  }
  if (!formValue.truckingTypeInfo) {
    errors.truckingTypeInfo = 'Vui lòng chọn trường này';
  }
  if (!formValue.feeName) {
    errors.feeName = 'Vui lòng nhập trường này';
  }
  if (!formValue.sysStandardFeeCategory) {
    errors.sysStandardFeeCategory = 'Vui lòng chọn trường này';
  }
  if (!formValue.price) {
    errors.price = 'Vui lòng nhập trường này';
  }
  if (!formValue.contractPrice) {
    errors.contractPrice = 'Vui lòng nhập trường này';
  }
  return errors;
};
export default connect(mapStateToProps)(
  reduxForm({
    form: 'CustomerServiceForm',
    validate
  })(ModalForm)
);
