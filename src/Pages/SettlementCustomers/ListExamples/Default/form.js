import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetTransportationPlanListByConsignmentID } from 'actions';
import { getFeeType, getUnit } from 'actions/downPaymentOfOrder';
import { normalizeInputToReadableString } from 'commons/MathUtils';
import { getValue, normalizeToOptions } from 'commons/SelectUtils';
import { isNull, retrieveFormValues } from 'commons/utils';
import { checkValueSelect, maxLength, minMaxNumber, required } from 'commons/ValidateType';
import { Field, reduxForm } from 'redux-form';
import SelectInput from 'views/CustomInput/SelectInput';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';
const FeeNameType = [
  {
    value: 14,
    label: 'Phí dịch vụ'
  },
  {
    value: 1,
    label: 'Phí hải quan',
    isDisabled: true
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
    label: 'Phí dịch vụ hải quan'
  },
  {
    value: 8,
    label: 'Dịch vụ thông quan'
  },
  {
    value: 9,
    label: 'Chứng từ'
  },
  {
    value: 7,
    label: 'Phí khác'
  }
];
const FEE_IDS = { SERVICE_FEE_ID: 6, INDIRECT_PAYMENT_FEES: 2 };
const FEE_IDS_DISABLE_SELECT_FEE_OPTIONS = [14, 7];
const FEE_IDS_REQUIRED_SELECT_FEE_OPTIONS = [2, 8, 9];
const FEE_IDS_DISABLE_FILL_FEE_OPTIONS = [2, 8, 9];

const max14 = maxLength(14);

const MIN = 0.001;
const MAX = 100000;
const validator = minMaxNumber(MIN, MAX, '');
const normalizeNumber = (value) => {
  return Number(value) ? Number(value) : '';
};

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      shipCategory: '',
      isEditFeeName: false
    };
  }

  componentDidMount() {
    this.props.getUnit();
    if (!isNull(this.props.Id)) {
      this.props.getDispatchContainers(this.props.Id);
    }
  }

  changeValueFeeType = (item) => {
    if (!item) {
      this.props.change('FeeCategory', null);
    } else {
      let value = item.value;
      let name = item.label;
      if (name === 'Phí khác' || name === 'Phí dịch vụ' || value === 14) {
        this.setState({ isEditFeeName: true });
        this.props.change('FeeCategory', null);
      } else {
        this.setState({ isEditFeeName: false });
      }
      this.props.change('FeeName', null);
      //Cho phép chọn list phí với nhóm phí dịch vụ HQ (= nhóm phí chi trả hộ)
      if (FEE_IDS.SERVICE_FEE_ID === value) value = FEE_IDS.INDIRECT_PAYMENT_FEES;
      this.props.getFreeType(value);
    }
  };

  changeFeeCategory = (item) => {
    if (item) {
      this.props.change('Vat', item.Vat);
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

  changeContSerialNo = (item) => {
    if (item) {
      const ActualQuantity = item.length;
      this.props.change('ActualQuantity', ActualQuantity);
    } else {
      this.props.change('ActualQuantity', 1);
    }
  };

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit, listUnit, listFeeType, formValues } = this.props;
    const feeTypes =
      listFeeType === undefined || listFeeType === null
        ? []
        : listFeeType.map((el, i) => ({
            ...el,
            label: el.FeeName,
            value: el.Id,
            note: el.Abbr
          }));
    const feeCategoryIdSelected = getValue(formValues?.FeeCategoryId);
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
                  label="Nhập vào tên chi phí"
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
                Số lượng<span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                name="ActualQuantity"
                type="text"
                component={renderField}
                validate={[validator, required]}
                label="Nhập vào số lượng"
                normalize={normalizeInputToReadableString}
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
                normalize={((value) => normalizeInputToReadableString(value), false, false)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ActualUnitPrice">VAT</Label>
              <Field name="Vat" type="text" component={renderField} label="Nhập vào VAT" />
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
    customsCleanrances: normalizeToOptions(state?.transportationPlanStore?.containers ?? [], 'ContSerialNo'),
    formValues: retrieveFormValues(state, 'CustomerAccounting')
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
    form: 'CustomerAccounting'
  })(MyForm)
);
