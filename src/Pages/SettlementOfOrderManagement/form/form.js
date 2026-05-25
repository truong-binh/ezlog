import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetTransportationPlanListByConsignmentID } from 'actions';
import { getFeeType, getUnit } from 'actions/downPaymentOfOrder';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { getValue, normalizeToOptions } from 'commons/SelectUtils';
import { isNull, retrieveFormValues } from 'commons/utils';
import { checkValueSelect, maxLength, maxValue, minMaxNumber, minValue, number, required } from 'commons/ValidateType';
import { BTN_SAVE_AND_CONTINUE } from 'const/common';
import { Field, reduxForm } from 'redux-form';
import SelectInput from 'views/CustomInput/SelectInput';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/SettlementOfOrderManagement/style.css';
const FeeNameType = [
  {
    value: 1,
    label: 'Phí hải quan'
  },
  {
    value: 2,
    label: 'Phí chi hộ trả hộ'
  },
  {
    value: 3,
    label: 'Phí cược vỏ',
    isDisabled: true
  },
  {
    value: 6,
    label: 'Phí dịch vụ'
  },
  {
    value: 7,
    label: 'Phí khác'
  }
];
const FEE_IDS = { SERVICE_FEE_ID: 6, INDIRECT_PAYMENT_FEES: 2 };
const FEE_IDS_DISABLE_SELECT_FEE_OPTIONS = [7];
const FEE_IDS_REQUIRED_SELECT_FEE_OPTIONS = [1, 2];
const FEE_IDS_DISABLE_FILL_FEE_OPTIONS = [1, 2];
const max14 = maxLength(14);
const max100 = maxValue(100);
const min0 = minValue(0);
const MIN = 0.001;
const MAX = 100000;
const validator = minMaxNumber(MIN, MAX, '');
class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      shipCategory: '',
      isEditQuantity: true
    };
  }

  componentDidMount() {
    this.props.getUnit();
    if (!isNull(this.props.consignmentId)) {
      this.props.getDispatchContainers(this.props.consignmentId);
    }
  }

  changeValueFeeType = (item) => {
    if (!item) {
      this.props.change('FeeCategory', null);
    } else {
      let value = item.value;
      let name = item.label;
      if (name === 'Phí khác') {
        this.props.change('FeeCategory', null);
      }
      this.props.change('FeeName', null);
      //Cho phép chọn list phí với nhóm phí dịch vụ (= nhóm phí chi trả hộ)
      if (FEE_IDS.SERVICE_FEE_ID === value) value = FEE_IDS.INDIRECT_PAYMENT_FEES;
      this.props.getFreeType(value);
    }
  };

  changeContSerialNo = (item) => {
    if (item) {
      const ActualQuantity = item.length;
      this.setState({ isEditQuantity: ActualQuantity ? false : true });
      this.props.change('ActualQuantity', ActualQuantity);
    } else {
      this.setState({ isEditQuantity: true });
    }
  };

  changeFeeCategory = (item) => {
    if (item) {
      this.props.change('Vat', item?.Vat);
      if (getValue(this.props.formValues?.FeeCategoryId) === FEE_IDS.SERVICE_FEE_ID) {
        this.props.change('FeeName', item?.label);
      }
    }
    // let name = item.label;
    // if (name === "Phí khác") {
    //   this.setState({ isEditFeeName: true });
    // } else {
    //   this.setState({ isEditFeeName: false });
    // }
  };

  renderPlaceHolderFee(feeCategory) {
    let holder = 'Nhập nội dung phí';
    if (feeCategory === FeeNameType[3].value) {
      holder = 'Nhập nội dung phí - Hiển thị ở dịch vụ hải quan';
    }
    if (feeCategory === FeeNameType[4].value) {
      holder = 'Nhập nội dung phí - Hiển thị ở chi trả hộ';
    }
    return holder;
  }

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit, listUnit, listFeeType, formValues } = this.props;
    const feeCategoryIdSelected = getValue(formValues?.FeeCategoryId);
    const feeTypes =
      listFeeType === undefined || listFeeType === null
        ? []
        : listFeeType.map((el, i) => ({
            ...el,
            label: el.FeeName,
            value: el.Id,
            note: el.Abbr
          }));
    const placeHolderFee = this.renderPlaceHolderFee(getValue(formValues?.FeeCategoryId));

    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="FeeCategoryId">
                Chọn loại phí <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="FeeCategoryId"
                defaultValue="FeeCategoryId"
                options={FeeNameType}
                component={SearchableSelectInput}
                validate={checkValueSelect}
                placeholder="Chọn loại phí"
                onChange={this.changeValueFeeType}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="FeeCategory">
                Chọn nội dung tạm ứng <span style={{ color: 'red' }}>*</span>
              </Label>
              {!FEE_IDS_DISABLE_SELECT_FEE_OPTIONS.includes(feeCategoryIdSelected) ? (
                <Field
                  type="select"
                  name="FeeCategory"
                  defaultValue="FeeCategory"
                  options={feeTypes}
                  component={SearchableSelectInput}
                  validate={FEE_IDS_REQUIRED_SELECT_FEE_OPTIONS.includes(feeCategoryIdSelected) ? checkValueSelect : []}
                  placeholder="Chọn nội dung tạm ứng"
                  onChange={this.changeFeeCategory}
                ></Field>
              ) : (
                <Field
                  type="select"
                  name="FeeCategory"
                  defaultValue="FeeCategory"
                  options={feeTypes}
                  component={SearchableSelectInput}
                  placeholder="Chọn nội dung tạm ứng"
                  isDisable={true}
                  // onChange={this.changeFeeCategory}
                ></Field>
              )}
            </FormGroup>
          </Col>
        </Row>

        <Row>
          {!FEE_IDS_DISABLE_FILL_FEE_OPTIONS.includes(feeCategoryIdSelected) ? (
            <Col>
              <FormGroup>
                <Label for="FeeName">
                  Tên chi phí <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  type="text"
                  name="FeeName"
                  component={renderField}
                  validate={[required]}
                  label={placeHolderFee}
                ></Field>
              </FormGroup>
            </Col>
          ) : (
            <Col>
              <FormGroup>
                <Label for="FeeName">Tên chi phí</Label>
                <Field
                  type="text"
                  name="FeeName"
                  component={renderField}
                  label="Nhập vào tên chi phí"
                  props={{ disabled: true }}
                ></Field>
              </FormGroup>
            </Col>
          )}

          <Col>
            <FormGroup>
              <Label for="UnitId">
                Chọn đơn vị tính<span style={{ color: 'red' }}> *</span>
              </Label>
              <Field
                type="select"
                name="UnitId"
                defaultValue="UnitId"
                options={
                  listUnit.length > 0
                    ? listUnit.map((e) => {
                        return {
                          value: e.Id,
                          label: e.UnitName
                        };
                      })
                    : []
                }
                validate={checkValueSelect}
                component={SelectInput}
                placeholder="Chọn đơn vị tính"
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="ConsignmentContainerId">Số Cont</Label>
              <Field
                type="select"
                name="ConsignmentContainerId"
                defaultValue="ConsignmentContainerId"
                options={this.props.customsCleanrances}
                isMulti
                component={SearchableSelectInput}
                placeholder="Chọn số cont"
                onChange={this.changeContSerialNo}
                closeMenuOnSelect={false}
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="ActualQuantity">
                Số lượng<span style={{ color: 'red' }}> </span>
              </Label>
              <Field
                name="ActualQuantity"
                type="text"
                component={renderField}
                validate={[number, validator]}
                label="Nhập vào số lượng"
                disabled={!this.state.isEditQuantity}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ActualUnitPrice">
                Đơn giá <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                name="ActualUnitPrice"
                type="text"
                component={renderField}
                validate={[max14, required]}
                label="Nhập vào đơn giá"
                normalize={(value) => {
                  const valueWithoutComma = value.replaceAll(/(,|\D)/g, '');
                  const number = valueWithoutComma !== '' ? parseInt(valueWithoutComma) : '';
                  const formatedNumber = formatNumberToReadableString(number);
                  return formatedNumber;
                }}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ActualUnitPrice">
                VAT <span style={{ color: 'red' }}></span>
              </Label>
              <Field
                name="Vat"
                validate={[number, min0, max100]}
                type="text"
                component={renderField}
                label="Nhập vào VAT"
              />
            </FormGroup>
          </Col>
          {/*<Col>
            <FormGroup>
              <Label for="TotalAmount">
                Thành tiền<span style={{ color: "red" }}> </span>
              </Label>
              <Field
                name="TotalAmount"
                type="text"
                component={renderField}
                validate={[number, max12]}
                label="Nhập vào thành tiền"
              />
            </FormGroup>
          </Col>*/}
        </Row>
        <FormGroup>
          <Label for="Note">Ghi chú</Label>
          <Field name="Note" type="textarea" component={renderField} label="Nhập vào ghi chú" />
        </FormGroup>

        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={submitting || pristine}
            color="success"
            onClick={this.props.handleSubmit((values) => onHandleSubmit(values, BTN_SAVE_AND_CONTINUE))}
          >
            <i className="fa fa-save"></i>&nbsp; Lưu và tiếp tục
          </Button>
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
    initialValues: {
      ...props.defaultValue
    },
    listUnit: state.downPaymentOrder.listUnit,
    listFeeType: state.downPaymentOrder.listFeeType,
    formValues: retrieveFormValues(state, 'addSettlementOrder'),
    customsCleanrances: normalizeToOptions(state?.transportationPlanStore?.containers ?? [], 'ContSerialNo')
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getUnit: () => dispatch(getUnit()),
    getFreeType: (id) => dispatch(getFeeType(id)),
    getDispatchContainers: (id) => dispatch(actionGetTransportationPlanListByConsignmentID(id))
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'addSettlementOrder'
  })(MyForm)
);
