import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetTransportationPlanListByConsignmentID } from 'actions';
import { getFeeType, getUnit } from 'actions/downPaymentOfOrder';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { normalizeToOptions } from 'commons/SelectUtils';
import { isNull } from 'commons/utils';
import { checkValueSelect, maxLength, number, required } from 'commons/ValidateType';
import { BTN_SAVE_AND_CONTINUE } from 'const/common';
import { change, Field, reduxForm } from 'redux-form';
import SelectInput from 'views/CustomInput/SelectInput';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/DownPaymentOfOrderManagement/style.css';
const FeeNameType = [
  {
    value: 16,
    label: 'Phí thu'
  },
  {
    value: 17,
    label: 'Phí chi'
  }
];
const max7 = maxLength(7);
const max14 = maxLength(14);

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
      this.setState({ isEditQuantity: false });
      this.props.change('Quantity', 1);
    } else {
      this.setState({ isEditQuantity: true });
    }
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
          {/* <Col>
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
          </Col> */}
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

          <Col>
            <FormGroup>
              <Label for="UnitId">
                Chọn đơn vị tính<span style={{ color: 'red' }}> *</span>
              </Label>
              <Field
                type="select"
                name="UnitId"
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
              <Label for="Quantity">
                Số lượng<span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                name="Quantity"
                type="text"
                component={renderField}
                validate={[number, max7, required]}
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
        </Row>

        <FormGroup className="submitSection">
          <Button
            onClick={handleSubmit((values) => {
              onHandleSubmit(values).then(() => {
                handleCloseModal();
              });
            })}
            className="submitBtn float-right"
            type="submit"
            disabled={submitting || pristine}
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button
            className="submitBtn float-right"
            color="success"
            disabled={submitting || pristine}
            onClick={handleSubmit((values) => onHandleSubmit(values))}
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
      UnitId: 1,
      Quantity: 1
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
