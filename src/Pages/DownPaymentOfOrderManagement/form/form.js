import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetTransportationPlanListByConsignmentID } from 'actions';
import { getFeeType, getUnit } from 'actions/downPaymentOfOrder';
import { newDayjs } from 'commons/dateUtils';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { normalizeToOptions } from 'commons/SelectUtils';
import { isNull } from 'commons/utils';
import { checkValueSelect, maxLength, maxValue, minMaxNumber, minValue, number, required } from 'commons/ValidateType';
import { BTN_SAVE_AND_CONTINUE } from 'const/common';
import { change, Field, reduxForm } from 'redux-form';
import DateTimeField from 'views/CustomInput/DateTimeField';
import SelectInput from 'views/CustomInput/SelectInput';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/DownPaymentOfOrderManagement/style.css';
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
    label: 'Phí cược vỏ'
  },
  {
    value: 6,
    label: 'Phí dịch vụ'
  },
  {
    value: 16,
    label: 'Phí thu'
  },
  {
    value: 17,
    label: 'Phí chi'
  },
  {
    value: 7,
    label: 'Phí khác'
  }
];
const max7 = maxLength(7);
const max14 = maxLength(14);
const minFloat = minValue(0.001);
const maxFloat = maxValue(100000);
const minMax = minMaxNumber(0.001, 100000, 'tấn');
class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      shipCategory: '',
      isEditFeeName: false,
      valueFeeCategory: {},
      feeName: '',
      isEditQuantity: true
    };
  }

  componentDidMount() {
    this.props.getUnit();
    if (!isNull(this.props.instalmentId)) {
      this.props.getDispatchContainers(this.props.instalmentId);
    }
  }

  changeValueFeeType = (item) => {
    if (item === undefined || item === null) {
      this.props.changeFieldValue('FeeCategory', null);
      this.setState({ feeName: '' });
    } else {
      let value = item.value;
      let name = item.label;
      if (name === 'Phí khác' || name === 'Phí dịch vụ') {
        this.setState({ isEditFeeName: true });
        this.props.changeFieldValue('FeeCategory', null);
        this.setState({ feeName: name });
      } else {
        this.setState({ isEditFeeName: false, feeName: '' });
      }
      this.props.getFreeType(value);
    }
  };

  changeContSerialNo = (item) => {
    if (item) {
      const Quantity = item.length;
      this.setState({ isEditQuantity: Quantity ? false : true });
      this.props.change('Quantity', Quantity);
    } else {
      this.setState({ isEditQuantity: true });
    }
  };
  changeFeeCategory = (e) => {
    this.props.change('Vat', +e.Vat);
  };
  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit, listUnit, listFeeType, handleSubmit, modalStatus } =
      this.props;
    const { feeName } = this.state;
    const feeTypes =
      listFeeType === undefined || listFeeType === null
        ? []
        : listFeeType.map((el, i) => ({
            ...el,
            label: el.FeeName,
            value: el.Id,
            note: el.Abbr
          }));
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
              {!this.state.isEditFeeName ? (
                <Label for="FeeCategory">
                  Chọn nội dung tạm ứng <span style={{ color: 'red' }}>*</span>
                </Label>
              ) : (
                <Label for="FeeCategory">Chọn nội dung tạm ứng</Label>
              )}

              {!this.state.isEditFeeName ? (
                <Field
                  type="select"
                  name="FeeCategory"
                  defaultValue="FeeCategory"
                  options={feeTypes}
                  component={SearchableSelectInput}
                  validate={checkValueSelect}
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
                  onChange={this.changeFeeCategory}
                ></Field>
              )}
            </FormGroup>
          </Col>
        </Row>

        <Row>
          {this.state.isEditFeeName ? (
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
                  label={
                    feeName === 'Phí dịch vụ'
                      ? 'Nhập vào tên chi phí - Hiển thị ở định mức HQ'
                      : 'Nhập vào tên chi phí - Hiển thị ở chi hộ, trả hộ'
                  }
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
            {!this.state.isEditFeeName ? (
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
            ) : (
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
                  // isDisable={true}
                  validate={checkValueSelect}
                  component={SelectInput}
                  placeholder="Chọn đơn vị tính"
                ></Field>
              </FormGroup>
            )}
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Quantity">
                Số lượng<span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                name="Quantity"
                type="text"
                component={renderField}
                validate={[number, minMax, required]}
                label="Nhập vào số lượng"
                disabled={!this.state.isEditQuantity}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="UnitPrice">
                Đơn giá <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                name="UnitPrice"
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
        <Row>
          <Col>
            <FormGroup>
              <Label for="ConsignmentContainerId">Số Cont</Label>
              <Field
                type="select"
                name="ConsignmentContainerId"
                defaultValue="ConsignmentContainerId"
                options={this.props.customsCleanrances}
                component={SearchableSelectInput}
                placeholder="Chọn số cont"
                isMulti
                onChange={this.changeContSerialNo}
                closeMenuOnSelect={false}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ConsignmentContainerId">VAT</Label>
              <Field name="Vat" type="number" component={renderField} label="Nhập vào VAT" />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="AccountantId">Người tạm ứng</Label>
              <Field
                type="select"
                name="AccountantId"
                options={this.props.assigneeOptions}
                component={SearchableSelectInput}
                placeholder="Chọn người tạm ứng"
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="AdvanceDate">Ngày tạm ứng</Label>
              <Field
                type="datetime-local"
                name="AdvanceDate"
                options={this.props.assigneeOptions}
                component={DateTimeField}
                placeholder="Chọn ngày tạm ứng"
              ></Field>
            </FormGroup>
          </Col>
        </Row>

        <FormGroup>
          <Label for="Note">Ghi chú</Label>
          <Field name="Note" type="textarea" component={renderField} label="Nhập vào ghi chú" />
        </FormGroup>

        <FormGroup className="submitSection">
          <Button className="submitBtn float-right" type="submit" disabled={submitting || pristine} color="success">
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button
            className="submitBtn float-right"
            disabled={submitting || pristine || modalStatus !== 'create'}
            color="success"
            onClick={handleSubmit((values) => onHandleSubmit(values, BTN_SAVE_AND_CONTINUE))}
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
      AdvanceDate: newDayjs
    },
    listUnit: state.downPaymentOrder.listUnit,
    listFeeType: state.downPaymentOrder.listFeeType,
    customsCleanrances: normalizeToOptions(state?.transportationPlanStore?.containers ?? [], 'ContSerialNo')
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getUnit: () => dispatch(getUnit()),
    getFreeType: (id) => dispatch(getFeeType(id)),
    changeFieldValue: function (field, value) {
      dispatch(change('downPaymentOrder', field, value));
    },
    getDispatchContainers: (id) => dispatch(actionGetTransportationPlanListByConsignmentID(id))
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'downPaymentOrder'
  })(MyForm)
);
