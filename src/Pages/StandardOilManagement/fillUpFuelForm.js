import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetAllCustomersByType } from 'actions/customerAction';
import { actionGetAllVehicles } from 'actions/vehicleInfoManagementActions';
import { convertToNumber, formatedNumber } from 'commons/formatedNumber';
import { normalizeInputToReadableString } from 'commons/MathUtils';
import { normalizeToOptions } from 'commons/SelectUtils';
import { combinePlateNo, isNullOrEmpty, retrieveFormValues } from 'commons/utils';
import { checkValueSelect, greaterValue, maxLength, required } from 'commons/ValidateType';
import { CUSTOMER_TYPE } from 'const/common';
import moment from 'moment';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

const greaterValue0 = greaterValue(0);
const max12 = maxLength(12);
class FillUpFuelForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      cars: [],
      customers: [],
      contCategories: [],
      routers: []
    };
  }

  componentDidMount() {
    this.props.getAllVehicles();
    this.props.getAllCustomers(CUSTOMER_TYPE.FUEL_PROVIDER);
  }

  onChangeProvider(value) {
    const valueIsOuter = value?.IsFuelInCompany === false ? true : false;
    this.props.change('IsOuter', valueIsOuter);
  }

  changeValueUnitPrice = (event) => {
    const { formData } = this.props;
    const fuelAmount = formData?.FuelAmount ?? 0;
    const value = event.target.value;
    if (value) {
      this.props.change('OilMoney', formatedNumber(parseInt(convertToNumber(value) * convertToNumber(fuelAmount))));
    } else {
      this.props.change('OilMoney', 0);
    }
  };

  changeValueFuelAmount = (event) => {
    const { formData } = this.props;
    const unitPrice = formData?.OilPrice ?? 0;
    const value = event.target.value;
    if (value) {
      this.props.change('OilMoney', formatedNumber(parseInt(convertToNumber(value) * convertToNumber(unitPrice))));
    } else {
      this.props.change('OilMoney', 0);
    }
  };

  render() {
    const { invalid, pristine, submitting, handleCloseModal, onHandleSubmit } = this.props;
    console.log(invalid, submitting, pristine);
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="TractorTrailerId">
                Biển số xe <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="TractorTrailerId"
                component={SearchableSelectInput}
                placeholder="Chọn biển số xe"
                validate={[checkValueSelect]}
                options={this.props?.vehicleInfoState ?? []}
                disabled
              ></Field>
            </FormGroup>
          </Col>

          <Col>
            <FormGroup>
              <Label for="no">
                Nơi cung cấp <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="ProviderId"
                validate={[required]}
                options={this.props.customerState}
                component={SearchableSelectInput}
                placeholder="Chọn nơi cấp"
                onChange={(value) => this.onChangeProvider(value)}
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="allocatedDate">
                Số dầu cấp (lít)<span style={{ color: 'red' }}> *</span>
              </Label>
              <Field
                name="FuelAmount"
                type="number"
                component={renderField}
                label="Nhập số dầu cấp"
                validate={[required, max12, greaterValue0]}
                onChange={(e) => this.changeValueFuelAmount(e)}
                disabled
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="OilPrice">Đơn giá (VNĐ)</Label>
              <Field
                name="OilPrice"
                type="text"
                component={renderField}
                label="Nhập vào đơn giá (VNĐ)"
                validate={[max12]}
                normalize={(value) => normalizeInputToReadableString(value)}
                onChange={(e) => this.changeValueUnitPrice(e)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="allocatedDate">Thành tiền (VNĐ)</Label>
              <Field
                name="OilMoney"
                type="text"
                component={renderField}
                label=""
                disabled
                // normalize={(value) => formatedNumber(value)}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="BillCode">Số phiếu xuất</Label>
              <Field name="BillCode" type="text" component={renderField} label="Nhập số phiếu xuất" readOnly />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="allocatedDate">
                Ngày giờ cấp phát<span style={{ color: 'red' }}> *</span>
              </Label>
              <Field
                name="FuelingDate"
                type="datetime-local"
                component={renderField}
                label="Nhập ngày giờ cấp"
                validate={[required]}
              />
            </FormGroup>
          </Col>
        </Row>
        <FormGroup>
          <Label for="Description">Ghi chú</Label>
          <Field name="Description" type="textarea" component={renderField} label="Nhập ghi chú" />
        </FormGroup>

        <FormGroup className="submitSection">
          <Button className="submitBtn float-right" type="submit" disabled={invalid || submitting} color="success">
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

const getOilPrice = (props) => {
  const { Routes: routes } = props;
  if (isNullOrEmpty(routes)) return 0;
  const price = routes[0]?.OilPrice ?? 0;
  return price;
};

const mapStateToProps = (state, props) => {
  const { index = -1, oilValues = {}, defaultValues = {} } = props;
  const oilPrice = getOilPrice(defaultValues);
  const fieldOilSelected = `OilAmount${index}`;
  const oilNorm = oilValues[fieldOilSelected] ?? 0;
  const oilMoney = oilNorm * oilPrice;
  const { Id: id, TractorTrailerId: tractorTrailerId } = defaultValues;
  const exportCode = `${id}`;
  const ProviderId = 1;
  // const exportCode = `${id}-${index}`;
  return {
    ...props,
    initialValues: {
      FuelingDate: moment().format('YYYY-MM-DDTHH:mm'),
      OilPrice: formatedNumber(oilPrice),
      OilMoney: formatedNumber(oilMoney),
      IsOuterCar: false,
      IsOuter: false,
      FuelAmount: oilNorm,
      BillCode: exportCode,
      TractorTrailerId: tractorTrailerId,
      ProviderId: ProviderId
    },
    vehicleInfoState: normalizeToOptions(state.vehicleInfoStore?.allData?.data, combinePlateNo),
    customerState: normalizeToOptions(state.customerStore?.allCustomersByType?.data, 'CustomerName'),
    formData: retrieveFormValues(state, 'fillUpFuelFormExtends')
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllVehicles: () => dispatch(actionGetAllVehicles()),
    getAllCustomers: (type) => dispatch(actionGetAllCustomersByType(type))
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'fillUpFuelFormExtends'
  })(FillUpFuelForm)
);
