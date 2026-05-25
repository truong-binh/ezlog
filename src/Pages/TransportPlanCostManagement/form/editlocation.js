import React from 'react';
import { connect } from 'react-redux';
import { Button, CardBody, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { formatedNumber } from 'commons/formatedNumber';
import { required } from 'commons/ValidateType';
import { Field, formValueSelector, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';

import 'Pages/TransportPlanCostManagement/style.css';

class EditLocation extends React.Component {
  constructor(props) {
    super(props);
    this.state = { price: '', priceRelity: '' };
  }

  changePrice = (event) => {
    let { valueCountSend, valueCountRecived, valueCheckCountSend } = this.props;
    let value = event.target.value;
    this.setState({ price: value });
    if (value !== '') {
      if (valueCheckCountSend === undefined || valueCheckCountSend === false) {
        let result = parseInt(valueCountRecived) * parseInt((value + '').replaceAll(',', ''));
        this.props.change('TruckingFeeContract', formatedNumber(result));
      } else {
        let result = parseInt(valueCountSend) * parseInt((value + '').replaceAll(',', ''));
        this.props.change('TruckingFeeContract', formatedNumber(result));
      }
    } else {
      this.props.change('TruckingFeeContract', 0);
    }
  };

  changePriceRelity = (event) => {
    let { valueCountSend, valueCountRecived, valueCheckCountSend } = this.props;
    let value = event.target.value;
    this.setState({ priceRelity: value });
    if (value !== '') {
      if (valueCheckCountSend === undefined || valueCheckCountSend === false) {
        let result = parseInt(valueCountRecived) * parseInt((value + '').replaceAll(',', ''));
        this.props.change('TruckingFee', formatedNumber(result));
      } else {
        let result = parseInt(valueCountSend) * parseInt((value + '').replaceAll(',', ''));
        this.props.change('TruckingFee', formatedNumber(result));
      }
    } else {
      this.props.change('TruckingFee', 0);
    }
  };

  changeCountReceived = (event) => {
    const value = event.target.checked;
    let { valueCountSend, valueCountRecived, valuePrice, valuePriceRelity } = this.props;
    if (value === undefined || value === false) {
      let result =
        parseInt(valueCountRecived) * parseInt((valuePrice !== '' ? valuePrice + '' : '0').replaceAll(',', ''));
      let result1 =
        parseInt(valueCountRecived) *
        parseInt((valuePriceRelity !== '' ? valuePriceRelity + '' : '0').replaceAll(',', ''));
      this.props.change('TruckingFeeContract', formatedNumber(result));
      this.props.change('TruckingFee', formatedNumber(result1));
    } else {
      let result = parseInt(valueCountSend) * parseInt((valuePrice !== '' ? valuePrice + '' : '0').replaceAll(',', ''));
      let result1 =
        parseInt(valueCountSend) *
        parseInt((valuePriceRelity !== '' ? valuePriceRelity + '' : '0').replaceAll(',', ''));
      this.props.change('TruckingFeeContract', formatedNumber(result));
      this.props.change('TruckingFee', formatedNumber(result1));
    }
  };

  componentDidMount() {}

  UNSAFE_componentWillReceiveProps(nextProps) {}

  render = () => {
    const { pristine, submitting, onCloseModal, onHandleSubmit, invalid, defaultValue } = this.props;
    const TruckingTypeId = defaultValue.Consignment.TruckingTypeId;
    const bukCont = defaultValue.Consignment.IsBulkCont;
    return (
      <div>
        <CardBody>
          <Form id="form-create-driver" onSubmit={this.props.handleSubmit(onHandleSubmit)}>
            <Row form>
              <Col md={6}>
                <FormGroup>
                  <Label for="no">Giá cước vận chuyển thực thu </Label>{' '}
                  <Field
                    type="text"
                    name="TruckingFee"
                    component={renderField}
                    label="Giá cước vận chuyển thực thu"
                    format={(value) => formatedNumber(value)}
                    disabled={TruckingTypeId === 2 && !bukCont ? false : true}
                  />{' '}
                </FormGroup>{' '}
              </Col>{' '}
              <Col md={6}>
                <FormGroup>
                  <Label for="goodtype">Giá cước vận chuyển hợp đồng </Label>{' '}
                  <Field
                    type="text"
                    name="TruckingFeeContract"
                    component={renderField}
                    label="Giá cước vận chuyển hợp đồng"
                    format={(value) => formatedNumber(value)}
                    disabled={TruckingTypeId === 2 && !bukCont ? false : true}
                  />{' '}
                </FormGroup>{' '}
              </Col>{' '}
              {/*<Col md={4}>
                <FormGroup>
                  <Label for="no">Cước thuê ngoài </Label>{" "}
                  <Field
                    type="text"
                    name="RentedTruckingFee"
                    component={renderField}
                    label="Cước thuê ngoài"
                    format={(value) => formatedNumber(value)}
                  />{" "}
                </FormGroup>{" "}
    </Col>{" "}*/}
            </Row>
            {(TruckingTypeId === 2 && bukCont === true) || TruckingTypeId === 1 ? (
              <React.Fragment>
                <Row form>
                  <Col md={6}>
                    <FormGroup>
                      <Label for="no">
                        Đơn giá thực thu <span className="text-danger">* </span>
                      </Label>
                      <Field
                        type="text"
                        name="RealBulkUnitPrice"
                        component={renderField}
                        label="Nhập đơn giá thực thu"
                        validate={[required]}
                        format={(value) => formatedNumber(value)}
                        onChange={(e) => this.changePriceRelity(e)}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={6}>
                    <FormGroup>
                      <Label for="no">
                        Đơn giá theo hợp đồng
                        <span className="text-danger">* </span>
                      </Label>
                      <Field
                        type="text"
                        name="ContractBulkUnitPrice"
                        component={renderField}
                        label="Nhập đơn giá hợp đồng"
                        validate={[required]}
                        format={(value) => formatedNumber(value)}
                        onChange={(e) => this.changePrice(e)}
                      />
                    </FormGroup>
                  </Col>
                  {/* <Col>
                      <FormGroup>
                        <Field
                          idName="check1"
                          name="isCheck"
                          component={renderCheckboxField}
                          className="ml-2"
                          label="Tính theo lượng lái xe nhận"
                          onChange={(e) => this.changeCountReceived(e)}
                          isDisable={true}
                        />
                      </FormGroup>
                    </Col> */}
                </Row>
              </React.Fragment>
            ) : null}
            {/* footer */}{' '}
            <Button className="float-right" color="success" type="submit" disabled={invalid || submitting || pristine}>
              <i className="fa fa-save"> </i>&nbsp; Lưu{' '}
            </Button>{' '}
            <Button className="float-right" color="secondary" onClick={() => onCloseModal()}>
              <i className="fa fa-times"> </i>&nbsp; Đóng{' '}
            </Button>{' '}
          </Form>{' '}
        </CardBody>{' '}
      </div>
    );
  };
}

const mapStateToProps = (state, props) => {
  const selector = formValueSelector('EditLocation');
  const valueCountSend = selector(state, 'DeliveryWeight');
  const valueCountRecived = selector(state, 'ReceiveWeight');
  const valueCheckCountSend = selector(state, 'isCheck');
  const valuePrice = selector(state, 'ContractBulkUnitPrice');
  const valuePriceRelity = selector(state, 'RealBulkUnitPrice');
  const deliveryWeight =
    props.defaultValue && props.defaultValue.DeliveryWeight
      ? props.defaultValue.UnitId === 20
        ? props.defaultValue.DeliveryWeight / 1000
        : props.defaultValue.DeliveryWeight
      : 0;
  const receiveWeight =
    props.defaultValue && props.defaultValue.ReceiveWeight
      ? props.defaultValue.UnitId === 20
        ? props.defaultValue.ReceiveWeight / 1000
        : props.defaultValue.ReceiveWeight
      : 0;
  const isCheck =
    props.defaultValue && props.defaultValue.IsDeliveryWeightCalculating
      ? props.defaultValue.IsDeliveryWeightCalculating
      : false;
  const realBulkUnitPrice =
    props.defaultValue && props.defaultValue.RealBulkUnitPrice ? props.defaultValue.RealBulkUnitPrice : 0;
  const contractBulkUnitPrice =
    props.defaultValue && props.defaultValue.ContractBulkUnitPrice ? props.defaultValue.ContractBulkUnitPrice : 0;
  const IsBulkCont =
    props.defaultValue && props.defaultValue.Consignment.IsBulkCont ? props.defaultValue.Consignment.IsBulkCont : false;
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      DeliveryWeight: deliveryWeight,
      ReceiveWeight: receiveWeight,
      ContractBulkUnitPrice: contractBulkUnitPrice,
      RealBulkUnitPrice: realBulkUnitPrice,
      isCheck: isCheck,
      TruckingFee: IsBulkCont
        ? isCheck
          ? Number(parseFloat(deliveryWeight).toFixed(2)) * Number(parseFloat(realBulkUnitPrice).toFixed(2))
          : 0
        : props.defaultValue && props.defaultValue.TruckingFee
        ? props.defaultValue.TruckingFee
        : 0,
      TruckingFeeContract: IsBulkCont
        ? isCheck
          ? Number(parseFloat(deliveryWeight).toFixed(2)) * Number(parseFloat(contractBulkUnitPrice).toFixed(2))
          : 0
        : props.defaultValue && props.defaultValue.TruckingFeeContract
        ? props.defaultValue.TruckingFeeContract
        : 0
    },
    valueCountSend,
    valueCountRecived,
    valueCheckCountSend,
    valuePrice,
    valuePriceRelity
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
    form: 'EditLocation'
  })(EditLocation)
);
