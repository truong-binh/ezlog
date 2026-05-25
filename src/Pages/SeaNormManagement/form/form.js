import React from 'react';
import { connect } from 'react-redux';
import { Button, Card, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import {
  actionGetAllCustomersByType,
  actionGetCars,
  actionGetGoodCategory,
  actionGetTruckingType,
  createCustomer,
  getTypeRomooc
} from 'actions';
import { getAll as getAllShippingLine } from 'actions/shippingLine';
import { getAll } from 'actions/warehouseInfo';
import { checkFieldDisplayForm } from 'commons/normSetting';
import { normalizeToOptions } from 'commons/SelectUtils';
import { isEmptyArray, isNull, isNullOrEmpty, parseFormulasStringToArray } from 'commons/utils';
import { fommatCurrency } from 'commons/ValidateEditable';
import { checkValueSelect, required } from 'commons/ValidateType';
import {
  checkValidContentFormulas,
  required as requireField,
  validateField,
  validateFormulas
} from 'commons/ValidateUtils';
import {
  BTN_SAVE_AND_CONTINUE,
  CUSTOMER_TYPE,
  FIELD_NORM_CAR,
  FIELD_NORM_CUSTOMER,
  FIELD_NORM_DISTANCE,
  FIELD_NORM_GOOD_TYPE,
  FIELD_NORM_HEIGHT,
  FIELD_NORM_IS_LOAD,
  FIELD_NORM_LENGTH,
  FIELD_NORM_MOOC_TYPE,
  FIELD_NORM_PORT,
  FIELD_NORM_ROUTE,
  FIELD_NORM_SHIPPING_LINE,
  FIELD_NORM_WEIGHT,
  FIELD_NORM_WEIGHT_PER_PACKAGE,
  FIELD_NORM_WIDTH,
  TRUCKING_TYPE
} from 'const/common';
import moment from 'moment';
import { checkHasValuesContInputs, checkHasValuesSingleInputs } from 'Pages/SeaNormManagement/utils';
import { Field, FieldArray, getFormValues, reduxForm } from 'redux-form';
import CreatableSelectInput from 'views/FormComponent/CreatableSelectInput';
import renderRadioField from 'views/FormComponent/renderRadioField';
import renderTagsInput from 'views/FormComponent/renderTagsInput';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import renderFormInputCont from './renderFormInputCont';
import renderSingleInputUnitPrice from './renderSingleInputUnitPrice';

import 'Pages/SeaNormManagement/style.css';

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = { isDisplayCont: false };
  }

  componentDidMount() {
    this.props.getAllPortCategory();
    this.props.getTypeRomooc();
    this.props.actionGetGoodCategory();
    this.props.actionGetTruckingType();
    this.props.actionGetCars();
    this.props.getAllShippingLine();
  }
  changeTransportType = (item) => {
    if (item) {
      if (item.value === 2) {
        this.setState({ isDisplayCont: true });
      } else {
        this.setState({ isDisplayCont: false });
        this.props.change('ContCategoryId', null);
      }
    } else {
      this.setState({ isDisplayCont: false });
      this.props.change('ContCategoryId', null);
    }
  };

  checkValidateConts = (conts) => {
    if (isNull(conts) || isEmptyArray(conts)) return [{ isRequired: false }];
    const contCategories = conts.map((el) => el?.ContainerInfo ?? el?.ContCategoryId ?? {});
    let errs = [];
    contCategories.forEach((item, i) => {
      const id = item?.value || item.Id;
      let isRequired = false;
      if (id) {
        isRequired = true;
      }
      errs[i] = { isRequired: isRequired };
    });
    return errs;
  };
  onCreateCustomerOption = (value) => {
    const trimValue = value.trim();
    const customer = {
      CustomerName: trimValue,
      CustomerCategories: [
        {
          CustomerTypeId: CUSTOMER_TYPE.CUSTOMER
        }
      ]
    };
    return this.props.createCustomer(customer).then((res) => {
      this.props.actionGetAllCustomersByType(CUSTOMER_TYPE.CUSTOMER).then((allCustomersData) => {
        const allCustomers = allCustomersData.value.data.data;
        let customer = allCustomers.find((item) => item.CustomerName === trimValue);
        customer.value = customer.Id;
        customer.label = customer.CustomerName;
        // const customerValue = { ...customer, value: customer.Id, label: customer.CustomerName };
        this.props.change('CustomerId', customer);
      });
    });
  };

  checkDuplicatedCont = (listConts = []) => {
    if (listConts?.length > 1) {
      for (let i = 0; i < listConts.length; i++) {
        for (let j = 0; j < listConts.length; j++) {
          if (i !== j) {
            const check = listConts[i]?.ContCategoryId?.value === listConts[j]?.ContCategoryId?.value;
            if (check) {
              return true;
            }
          }
        }
      }
      return false;
    } else {
      return false;
    }
  };

  render() {
    const {
      pristine,
      submitting,
      handleCloseModal,
      onHandleSubmit,
      listContCategory,
      listCustomer,
      listRoute,
      invalid,
      columsFomurlasProps,
      typeMooc,
      listAll,
      goods,
      listCar,
      formData,
      shippingLines
    } = this.props;
    const listRouteRender = listRoute ? listRoute : [];
    const listCarRender = listCar
      ? listCar.map((e) => {
          return {
            value: e.Id,
            label: e.PrePlateNo + '-' + e.PlateNo
          };
        })
      : [];
    let goodData =
      goods && goods.data
        ? goods.data.map((el) => ({
            label: el.GoodsCategoryName,
            value: el.Id
          }))
        : [];
    const typeMoocs =
      typeMooc && typeMooc.data
        ? typeMooc.data.map((item) => {
            return {
              value: item.Id,
              label: item.SemiTrailerCategoryName
            };
          })
        : [];
    const portDeports = listAll
      ? listAll.map((el) => {
          return {
            value: el.Id,
            label: el.PortDepotName
          };
        })
      : [];

    const customerDataRender =
      listCustomer && listCustomer.data
        ? listCustomer.data.map((e) => {
            return {
              value: e.Id,
              label: e.CustomerName
            };
          })
        : [];

    const checkDisplayRoute = checkFieldDisplayForm(FIELD_NORM_ROUTE, 'required', columsFomurlasProps);
    const checkDisplayCar = checkFieldDisplayForm(FIELD_NORM_CAR, 'required', columsFomurlasProps);
    const checkDisplayIsNormLoad = checkFieldDisplayForm(FIELD_NORM_IS_LOAD, 'required', columsFomurlasProps);
    const checkDisplayDistance = checkFieldDisplayForm(FIELD_NORM_DISTANCE, 'required', columsFomurlasProps);
    const checkDisplayGoodType = checkFieldDisplayForm(FIELD_NORM_GOOD_TYPE, 'required', columsFomurlasProps);
    const checkDisplayMoock = checkFieldDisplayForm(FIELD_NORM_MOOC_TYPE, 'required', columsFomurlasProps);
    const checkDisplayPort = checkFieldDisplayForm(FIELD_NORM_PORT, 'required', columsFomurlasProps);
    const checkDisplayLength = checkFieldDisplayForm(FIELD_NORM_LENGTH, 'required', columsFomurlasProps);
    const checkDisplayWeightPerPackage = checkFieldDisplayForm(
      FIELD_NORM_WEIGHT_PER_PACKAGE,
      'required',
      columsFomurlasProps
    );
    const checkDisplayWeight = checkFieldDisplayForm(FIELD_NORM_WEIGHT, 'required', columsFomurlasProps);
    // const checkDisplayTruckingType = checkFieldDisplayForm(FIELD_NORM_TRUCKING_TYPE, 'required', columsFomurlasProps);
    const checkDisplayHeight = checkFieldDisplayForm(FIELD_NORM_HEIGHT, 'required', columsFomurlasProps);
    const checkDisplayWidth = checkFieldDisplayForm(FIELD_NORM_WIDTH, 'required', columsFomurlasProps);
    const checkDisplayCustomer = checkFieldDisplayForm(FIELD_NORM_CUSTOMER, 'required', columsFomurlasProps);
    const checkDisplayShippingLine = checkFieldDisplayForm(FIELD_NORM_SHIPPING_LINE, 'required', columsFomurlasProps);
    const validateCont = this.checkValidateConts(formData?.initConts ?? []);
    const validateBulkGoodType = checkHasValuesSingleInputs(formData?.unitPriceByBulkGoodTypes ?? []);
    const validateRetailGoodType = checkHasValuesSingleInputs(formData?.unitPriceByPackageGoodTypes ?? []);
    const hasChangeContType = checkHasValuesContInputs(validateCont);

    const isSubmit = validateBulkGoodType || validateRetailGoodType || hasChangeContType;
    const isDuplicatedConts = this.checkDuplicatedCont(formData?.initConts);
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Card>
          <div className="p-2">
            {checkDisplayCar ? (
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="TractorTrailerId">
                      Số xe <span style={{ color: 'red' }}>*</span>{' '}
                    </Label>
                    <Field
                      type="select"
                      name="TractorTrailerId"
                      defaultValue="TractorTrailerId"
                      options={listCarRender}
                      component={SearchableSelectInput}
                      validate={checkValueSelect}
                      placeholder="Chọn số xe"
                    ></Field>
                  </FormGroup>
                </Col>
              </Row>
            ) : null}
            {checkDisplayRoute ? (
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="RouteId">
                      Tuyến đường <span style={{ color: 'red' }}>*</span>{' '}
                    </Label>
                    <Field
                      type="select"
                      name="RouteId"
                      defaultValue="RouteId"
                      options={listRouteRender.map((e) => {
                        return {
                          value: e.Id,
                          label: e.RouteName,
                          DestinationId: e.DestinationId,
                          StartingPointId: e.StartingPointId
                        };
                      })}
                      component={SearchableSelectInput}
                      validate={checkValueSelect}
                      placeholder="Chọn tuyến đường"
                    ></Field>
                  </FormGroup>
                </Col>
              </Row>
            ) : null}
            {checkDisplayGoodType ? (
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="GoodsCategoryId">
                      Loại hàng <span style={{ color: 'red' }}>*</span>{' '}
                    </Label>
                    <Field
                      type="select"
                      name="GoodsCategoryId"
                      defaultValue="GoodsCategoryId"
                      options={goodData}
                      component={SearchableSelectInput}
                      validate={checkValueSelect}
                      placeholder="Chọn loại hàng"
                    ></Field>
                  </FormGroup>
                </Col>
              </Row>
            ) : null}
            {checkDisplayShippingLine ? (
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="ShippingLineId">
                      Hãng tàu <span style={{ color: 'red' }}>*</span>{' '}
                    </Label>
                    <Field
                      type="select"
                      name="ShippingLineId"
                      defaultValue="ShippingLineId"
                      options={shippingLines}
                      component={SearchableSelectInput}
                      validate={checkValueSelect}
                      placeholder="Chọn hãng tàu"
                    ></Field>
                  </FormGroup>
                </Col>
              </Row>
            ) : null}
            {checkDisplayPort ? (
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="RouteId">
                      Cảng <span style={{ color: 'red' }}>*</span>{' '}
                    </Label>
                    <Field
                      type="select"
                      name="PortId"
                      defaultValue="PortId"
                      options={portDeports}
                      component={SearchableSelectInput}
                      validate={checkValueSelect}
                      placeholder="Chọn cảng"
                    ></Field>
                  </FormGroup>
                </Col>
              </Row>
            ) : null}
            {checkDisplayMoock ? (
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="RouteId">
                      Loại Mooc <span style={{ color: 'red' }}>*</span>{' '}
                    </Label>
                    <Field
                      type="select"
                      name="MoocId"
                      defaultValue="MoocId"
                      options={typeMoocs}
                      component={SearchableSelectInput}
                      validate={checkValueSelect}
                      placeholder="Chọn mooc"
                    ></Field>
                  </FormGroup>
                </Col>
              </Row>
            ) : null}
            {checkDisplayIsNormLoad ? (
              <React.Fragment>
                <Row className="">
                  <Col>
                    <Label for="IsloadStandardOil">
                      Trạng thái xe <span style={{ color: 'red' }}>*</span>
                    </Label>
                  </Col>
                </Row>
                <Row className="">
                  <Col>
                    <FormGroup check className="radio">
                      <Field
                        idName="status"
                        name="IsLoad"
                        component={renderRadioField}
                        // className="ml-2"
                        type="radio"
                        label="Định mức không tải ?"
                        value="false"
                      />
                      <Label for="IsLoad">Định mức không tải ?</Label>
                    </FormGroup>
                  </Col>
                  <Col>
                    <FormGroup check className="radio">
                      <Field
                        idName="status1"
                        name="IsLoad"
                        component={renderRadioField}
                        type="radio"
                        // className="ml-2"
                        label="Định mức có tải ?"
                        value="true"
                      />
                      <Label for="IsloadStandardOil">Định mức có tải ?</Label>
                    </FormGroup>
                  </Col>
                </Row>
              </React.Fragment>
            ) : null}
            {checkDisplayDistance ? (
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="RouteId">
                      Khoảng cách <span style={{ color: 'red' }}>*</span>{' '}
                    </Label>
                    <Field
                      name="Distance"
                      type="textarea"
                      component={renderTagsInput}
                      isValidFormat={checkValidContentFormulas}
                      // formatValue={formatPhoneNumber}
                      label="Nhập vào công thức khoảng cách"
                      validate={[required]}
                    />
                  </FormGroup>
                </Col>
              </Row>
            ) : null}
            {checkDisplayWeight ? (
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="Weight">
                      Trọng lượng <span style={{ color: 'red' }}>*</span>{' '}
                    </Label>
                    <Field
                      name="Weight"
                      type="textarea"
                      component={renderTagsInput}
                      isValidFormat={checkValidContentFormulas}
                      // formatValue={formatPhoneNumber}
                      label="Nhập vào công thức trọng lượng"
                      validate={[required]}
                    />
                  </FormGroup>
                </Col>
              </Row>
            ) : null}
            {checkDisplayWeightPerPackage ? (
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="WeightPerPackage">
                      Trọng lượng theo kiện <span style={{ color: 'red' }}>*</span>{' '}
                    </Label>
                    <Field
                      name="WeightPerPackage"
                      type="textarea"
                      component={renderTagsInput}
                      isValidFormat={checkValidContentFormulas}
                      // formatValue={formatPhoneNumber}
                      label="Nhập vào công thức trọng lượng theo kiện"
                      validate={[required]}
                    />
                  </FormGroup>
                </Col>
              </Row>
            ) : null}
            {checkDisplayLength ? (
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="Length">
                      Chiều dài hàng <span style={{ color: 'red' }}>*</span>{' '}
                    </Label>
                    <Field
                      name="Length"
                      type="textarea"
                      component={renderTagsInput}
                      isValidFormat={checkValidContentFormulas}
                      // formatValue={formatPhoneNumber}
                      label="Nhập vào công thức chiều dài hàng"
                      validate={[required]}
                    />
                  </FormGroup>
                </Col>
              </Row>
            ) : null}
            {checkDisplayWidth ? (
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="Width">
                      Chiều rộng hàng <span style={{ color: 'red' }}>*</span>{' '}
                    </Label>
                    <Field
                      name="Width"
                      type="textarea"
                      component={renderTagsInput}
                      isValidFormat={checkValidContentFormulas}
                      // formatValue={formatPhoneNumber}
                      label="Nhập vào công thức chiều rộng hàng"
                      validate={[required]}
                    />
                  </FormGroup>
                </Col>
              </Row>
            ) : null}
            {checkDisplayHeight ? (
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="Height">
                      Chiều cao hàng <span style={{ color: 'red' }}>*</span>{' '}
                    </Label>
                    <Field
                      name="Height"
                      type="textarea"
                      component={renderTagsInput}
                      isValidFormat={checkValidContentFormulas}
                      // formatValue={formatPhoneNumber}
                      label="Nhập vào công thức chiều cao hàng"
                      validate={[required]}
                    />
                  </FormGroup>
                </Col>
              </Row>
            ) : null}
            {checkDisplayCustomer ? (
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="CustomerId">
                      Đơn vị vận chuyển <span style={{ color: 'red' }}>*</span>
                    </Label>
                    <Field
                      type="select"
                      name="CustomerId"
                      defaultValue="CustomerId"
                      options={customerDataRender}
                      component={CreatableSelectInput}
                      validate={checkValueSelect}
                      placeholder="Chọn đơn vị vận chuyển"
                      onCreateOption={(value) => this.onCreateCustomerOption(value)}
                    ></Field>
                  </FormGroup>
                </Col>
              </Row>
            ) : null}

            {/* <FormGroup>
              <Label for="Note">Ghi chú</Label>
              <Field name="Note" type="textarea" validate={[max250]} component={renderField} label="Nhập vào ghi chú" />
            </FormGroup> */}
          </div>
        </Card>

        {formData?.initConts?.length > 0 ? (
          <FieldArray
            name="initConts"
            component={renderFormInputCont}
            label={'Hình thức vận chuyển : Hàng cont'}
            listContCategory={listContCategory}
            modalStatus={this.props.modalStatus}
            validateCont={validateCont}
            onClickDeleteCont={this.props.onClickDeleteCont}
          />
        ) : null}
        {formData?.unitPriceByBulkGoodTypes?.length > 0 ? (
          <FieldArray
            name="unitPriceByBulkGoodTypes"
            component={renderSingleInputUnitPrice}
            label={'Hình thức vận chuyển : Hàng rời'}
          />
        ) : null}
        {formData?.unitPriceByPackageGoodTypes?.length > 0 ? (
          <FieldArray
            name="unitPriceByPackageGoodTypes"
            component={renderSingleInputUnitPrice}
            label={'Hình thức vận chuyển : Hàng kiện'}
          />
        ) : null}

        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={submitting || pristine || invalid || !isSubmit || isDuplicatedConts}
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button
            className="submitBtn float-right"
            disabled={submitting || pristine || invalid || !isSubmit || isDuplicatedConts}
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

function initDataCreateWithTruckingType(type) {
  // if (type === TRUCKING_TYPE.CONT) {
  //   return [{}];
  // } else {
  //   return [{ UnitPrice: 0, ContractUnitPrice: 0 }];
  // }
  return [{ ActivationDate: moment().format('YYYY-MM-DD'), IsActive: true }];
}

function convertContType(conts) {
  if (isNullOrEmpty(conts)) return {};
  return {
    value: conts.Id,
    label: conts.Abbr,
    UnitId: conts.ContUnitId
  };
}

function initDataCont(values) {
  if (isNullOrEmpty(values)) return [];
  const results = values.map((el) => {
    return {
      ...el,
      ContractUnitPrice: fommatCurrency(el.ContractUnitPrice ?? 0),
      RealUnitPrice: fommatCurrency(el.RealUnitPrice ?? 0),
      ContCategoryId: convertContType(el?.ContainerInfo ?? {}),
      ActivationDate: moment(el.ActivationDate).format('YYYY-MM-DD')
    };
  });
  return results;
}

function initDataBulkAndRetail(values) {
  if (isNullOrEmpty(values)) return [];
  const results = values.map((el) => {
    return {
      ...el,
      ContractUnitPrice: fommatCurrency(el.ContractUnitPrice ?? 0),
      RealUnitPrice: fommatCurrency(el.RealUnitPrice ?? 0),
      ActivationDate: moment(el.ActivationDate).format('YYYY-MM-DD')
    };
  });
  return results;
}

function returnValuesWithType(type, values) {
  if (type === TRUCKING_TYPE.CONT) {
    return initDataCont(values[0]);
  } else if (type === TRUCKING_TYPE.BULK) {
    return initDataBulkAndRetail(values[1]);
  } else {
    return initDataBulkAndRetail(values[2]);
  }
}

function initDataUpdateWithType(type, props) {
  let truckingType = [];
  const truckingTypeId = [TRUCKING_TYPE.CONT, TRUCKING_TYPE.BULK, TRUCKING_TYPE.RETAIL];
  truckingTypeId.forEach((el, i) => {
    const items = props.filter((item) => {
      return item.TruckingTypeId === el;
    });
    truckingType[i] = items;
  });
  return returnValuesWithType(type, truckingType);
}

const initDataWithTruckingType = (props, modalStatus, type) => {
  if (modalStatus === 'create') {
    return initDataCreateWithTruckingType(type);
  } else {
    const data = props?.defaultValue?.OceanFreights ?? [];
    return initDataUpdateWithType(type, data);
  }
};

const returnValueFomulasWithFieldName = (props, fieldName, modalStatus) => {
  const result = modalStatus === 'edit' ? parseFormulasStringToArray(props?.Formula ?? '', fieldName) : [];
  return result;
};

const mapStateToProps = (state, props) => {
  const OceanFreights = props?.defaultValue?.OceanFreights[0] ?? {};
  const modalStatus = props.modalStatus;
  const distance = returnValueFomulasWithFieldName(OceanFreights, FIELD_NORM_DISTANCE, modalStatus);
  const weightPerPackage = returnValueFomulasWithFieldName(OceanFreights, FIELD_NORM_WEIGHT_PER_PACKAGE, modalStatus);
  const heigth = returnValueFomulasWithFieldName(OceanFreights, FIELD_NORM_HEIGHT, modalStatus);
  const width = returnValueFomulasWithFieldName(OceanFreights, FIELD_NORM_WIDTH, modalStatus);
  const length = returnValueFomulasWithFieldName(OceanFreights, FIELD_NORM_LENGTH, modalStatus);
  const weight = returnValueFomulasWithFieldName(OceanFreights, FIELD_NORM_WEIGHT, modalStatus);
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props?.defaultValue?.OceanFreights[0],
      ...props.defaultValue,
      Distance: distance,
      WeightPerPackage: weightPerPackage,
      Height: heigth,
      Length: length,
      Width: width,
      Weight: weight,
      IsLoad: props.modalStatus === 'edit' ? (OceanFreights.IsLoad === true ? 'true' : 'false') : null,
      unitPriceByPackageGoodTypes: initDataWithTruckingType(props, props.modalStatus, TRUCKING_TYPE.RETAIL),
      unitPriceByBulkGoodTypes: initDataWithTruckingType(props, props.modalStatus, TRUCKING_TYPE.BULK),
      initConts: initDataWithTruckingType(props, props.modalStatus, TRUCKING_TYPE.CONT),
      CustomerId: props.modalStatus === 'edit' ? props?.defaultValue?.OceanFreights[0]?.Customer?.Id ?? null : null
    },
    typeMooc: state.moocStore.typeMooc,
    goods: state.customerStore.goods,
    listAll: state.warehouseInfoReducers.listAll,
    truckingTypes: state.oilNormReducers.truckingTypes,
    listCar: state.oilNormReducers.listCar,
    formData: getFormValues('seaNormForm')(state),
    shippingLines: normalizeToOptions(state.shippingLineReducers.listAll, 'ShippingLine')
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    actionGetGoodCategory: () => dispatch(actionGetGoodCategory()),
    getTypeRomooc: () => dispatch(getTypeRomooc()),
    getAllPortCategory: () => dispatch(getAll()),
    actionGetTruckingType: () => dispatch(actionGetTruckingType()),
    actionGetCars: () => {
      dispatch(actionGetCars());
    },
    actionGetAllCustomersByType: (id) => dispatch(actionGetAllCustomersByType(id)),
    createCustomer: (payload) => dispatch(createCustomer(payload)),
    getAllShippingLine: () => dispatch(getAllShippingLine())
  };
};

function validate(values) {
  const errors = {};
  validateField(values, 'Length', [requireField(''), validateFormulas('chiều dài hàng', 50)], errors);
  validateField(values, 'Distance', [requireField(''), validateFormulas('khoảng cách', 50)], errors);
  validateField(values, 'WeightPerPackage', [requireField(''), validateFormulas('trọng lượng', 50)], errors);
  validateField(values, 'Weight', [requireField(''), validateFormulas('trọng lượng', 50)], errors);
  validateField(values, 'Height', [requireField(''), validateFormulas('chiều cao hàng', 50)], errors);
  validateField(values, 'Width', [requireField(''), validateFormulas('chiều rộng hàng', 50)], errors);

  return errors;
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'seaNormForm',
    validate
  })(MyForm)
);
