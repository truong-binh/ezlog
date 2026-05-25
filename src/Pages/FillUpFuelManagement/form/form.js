import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetAllContainers } from 'actions/container';
import { actionGetAllCustomersByType } from 'actions/customerAction';
import { actionGetAllRouters } from 'actions/router';
import { actionGetAllVehicles } from 'actions/vehicleInfoManagementActions';
import { convertToNumber, formatedNumber } from 'commons/formatedNumber';
import { normalizeInputToReadableString } from 'commons/MathUtils';
import { retrieveFormValues } from 'commons/utils';
import { checkValueSelect, greaterValue, maxLength, required } from 'commons/ValidateType';
import { CUSTOMER_TYPE } from 'const/common';
import moment from 'moment';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import renderCheckboxField from 'views/FormComponent/renderCheckboxField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';
import { OilPriceInputWithSelect } from 'Pages/TransportPlanCostTravelFee/Form/ContentEdit';

import 'Pages/FillUpFuelManagement/style.css';

const greaterValue0 = greaterValue(0);
const max12 = maxLength(12);
// const TARGET_FILL_UP_FUEL_MANAGEMENT = [
//   {
//     label: 'Xe ngoài công ty',
//     value: true
//   },
//   {
//     label: 'Xe trong công ty',
//     value: false
//   }
// ];
class MyForm extends React.Component {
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
    this.props.getAllRouters();
    this.props.getAllContainers();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    // cars
    let isVerhiclesEmpty = nextProps.vehicleInfoState.allData !== undefined ? false : true;

    let cars = isVerhiclesEmpty ? [] : nextProps.vehicleInfoState.allData.data;
    cars = cars.map((e) => {
      e.value = e.Id;
      e.label = e.PrePlateNo + '-' + e.PlateNo;
      return e;
    });

    // cont category
    // let isContCategoryEmpty = nextProps.containerState.containersData !== undefined ? false : true;

    // let contCategories = isContCategoryEmpty ? [] : nextProps.containerState.containersData.data;
    // contCategories = contCategories.map((e) => {
    //   e.value = e.Id;
    //   e.label = e.Abbr;
    //   return e;
    // });

    // routers
    // let isRoutersEmpty = nextProps.routersState.allRouter !== undefined ? false : true;

    // let routers = isRoutersEmpty ? [] : nextProps.routersState.allRouter.data;
    // routers = routers.map((e) => {
    //   e.value = e.Id;
    //   e.label = e.RouteName;
    //   return e;
    // });

    // customers
    let isCustomersEmpty =
      nextProps.customerState.allCustomersByType !== undefined &&
      nextProps.customerState.allCustomersByType.data !== undefined
        ? false
        : true;

    let customers = isCustomersEmpty ? [] : nextProps.customerState.allCustomersByType.data;
    customers = customers.map((e, index) => {
      // let check = index === 0 && customers.length && !customers.CustomerId
      // if(check){
      //   this.props.change("CustomerId", e.Id)
      // }
      e.value = e.Id;
      e.label = e.CustomerName;
      return e;
    });

    // update state
    this.setState({
      cars: this.state.cars.length === 0 ? cars : this.state.cars,
      customers: this.state.customers.length === 0 ? customers : this.state.customers
      // contCategories: this.state.contCategories.length === 0 ? contCategories : this.state.contCategories,
      // routers: this.state.routers.length === 0 ? routers : this.state.routers
    });

    //default customer

    // let customersId = this.state.customers.length === 0 ? customers[0]?.value: this.state.customers[0]?.value
    // this.props.change("CustomerId", customersId)
  }

  onChangeIsOuterCar() {
    this.props.change('TractorTrailerId', null);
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
    const { invalid, pristine, submitting, handleCloseModal, onHandleSubmit, formData } = this.props;
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Field
                name="IsOuterCar"
                type="checkbox"
                component={renderCheckboxField}
                label="Xe ngoài"
                idName="IsOuterCar"
                isDisable={this.props.modalStatus === 'create' ? false : true}
                onChange={() => this.onChangeIsOuterCar()}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Field
                name="IsOuter"
                type="checkbox"
                component={renderCheckboxField}
                label="Sử dụng dầu ngoài"
                idName="IsOuter"
                isDisable={true}
              ></Field>
            </FormGroup>
          </Col>
        </Row>

        <Row>
          {formData.IsOuterCar ? (
            <Col>
              <FormGroup>
                <Label for="TractorTrailerId">Biển số xe</Label>
                <Field
                  type="select"
                  name="TractorTrailerId"
                  // options={this.state.cars}
                  component={SearchableSelectInput}
                  placeholder="Chọn biển số xe"
                  options={this.state.cars.filter((car) => car?.TransportCompany?.IsPrimaryCompany === false)}
                ></Field>
              </FormGroup>
            </Col>
          ) : (
            <Col>
              <FormGroup>
                <Label for="TractorTrailerId">
                  Biển số xe <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  type="select"
                  name="TractorTrailerId"
                  // options={this.state.cars}
                  component={SearchableSelectInput}
                  placeholder="Chọn biển số xe"
                  validate={[checkValueSelect]}
                  options={this.state.cars.filter((car) => car?.TransportCompany?.IsPrimaryCompany === true)}
                ></Field>
              </FormGroup>
            </Col>
          )}

          <Col>
            <FormGroup>
              <Label for="no">
                Nơi cung cấp <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="ProviderId"
                validate={[required]}
                options={this.state.customers}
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
              <Label for="OilPlantNum ">Chỉ số cây dầu</Label>
              <Field
                name="OilPlantNum"
                type="text"
                component={renderField}
                label="Nhập chỉ số cây dầu"
                validate={[max12]}
                normalize={(value) => formatedNumber(value)}
              />
            </FormGroup>
          </Col>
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
                component={OilPriceInputWithSelect}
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
              <Field name="BillCode" type="text" component={renderField} label="Nhập số phiếu xuất" />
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
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={invalid || submitting || pristine}
            color="success"
          >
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
  //   const ProviderId =
  //     props.modalStatus === 'edit'
  //       ? props.defaultValue.ProviderId
  //       : state.customerStore.allCustomersByType?.data?.length
  //       ? state.customerStore.allCustomersByType.data[0].Id
  //       : null;
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      FuelingDate:
        props.defaultValue === undefined || props.defaultValue.FuelingDate === undefined
          ? moment().format('YYYY-MM-DDTHH:mm')
          : props.defaultValue.FuelingDate,
      // ProviderId: ProviderId,
      OilPlantNum: props.defaultValue?.OilPlantNum ? formatedNumber(props.defaultValue.OilPlantNum) : '',
      OilPrice: props.defaultValue?.OilPrice ? formatedNumber(props.defaultValue.OilPrice) : null,
      OilMoney: props.defaultValue?.OilMoney ? formatedNumber(props.defaultValue.OilMoney) : null
    },
    vehicleInfoState: state.vehicleInfoStore,
    customerState: state.customerStore,
    containerState: state.containerStore,
    routersState: state.routersStore,
    formData: retrieveFormValues(state, 'routerManagement')
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllVehicles: () => dispatch(actionGetAllVehicles()),
    getAllCustomers: (type) => dispatch(actionGetAllCustomersByType(type)),
    getAllContainers: () => dispatch(actionGetAllContainers()),
    getAllRouters: () => dispatch(actionGetAllRouters())
  };
};

function validate(values) {
  const errors = {};
  // if (!values.IsOuterCar) {
  //   validateField(values, "TractorTrailerId", [checkValueSelect], errors);
  // }
  return errors;
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'routerManagement',
    validate
  })(MyForm)
);
