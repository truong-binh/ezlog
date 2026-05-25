import React from 'react';
import { connect } from 'react-redux';
import { Button, Card, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetCalculatingCategory, actionGetGoodCategory, actionGetTruckingType, getTypeRomooc } from 'actions';
import { getAll } from 'actions/warehouseInfo';
import { checkFieldDisplayForm } from 'commons/normSetting';
import { normalizeToOptions } from 'commons/SelectUtils';
import { parseFormulasStringToArray } from 'commons/utils';
import { checkValueSelect, maxLength, number, required } from 'commons/ValidateType';
import { checkValidContentFormulas, validateField, validateFormulas } from 'commons/ValidateUtils';
import { required as requireField } from 'commons/ValidateUtils';
import {
  CALCULATING_CATEGORY_NORMAL_TYPE_ID,
  FIELD_NORM_CALCULATING_MODE,
  FIELD_NORM_CAR,
  FIELD_NORM_DISTANCE,
  FIELD_NORM_GOOD_TYPE,
  FIELD_NORM_HEIGHT,
  FIELD_NORM_IS_LOAD,
  FIELD_NORM_LENGTH,
  FIELD_NORM_MOOC_TYPE,
  FIELD_NORM_PORT,
  FIELD_NORM_ROUTE,
  FIELD_NORM_TRUCKING_TYPE,
  FIELD_NORM_VEHICLE_CATEGORY,
  FIELD_NORM_WEIGHT,
  FIELD_NORM_WEIGHT_PER_PACKAGE,
  FIELD_NORM_WIDTH
} from 'const/common';
import { Field, getFormValues, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import renderRadioField from 'views/FormComponent/renderRadioField';
import renderTagsInput from 'views/FormComponent/renderTagsInput';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/OilNormManagement/style.css';

const max250 = maxLength(250);
const max5 = maxLength(5);

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  componentDidMount() {
    this.props.getAllPortCategory();
    this.props.getTypeRomooc();
    this.props.actionGetGoodCategory();
    this.props.actionGetTruckingType();
    this.props.actionGetCalculatingCategory();
  }

  render() {
    const {
      pristine,
      submitting,
      handleCloseModal,
      onHandleSubmit,
      listCar,
      listRoute,
      invalid,
      columsFomurlasProps,
      typeMooc,
      listAll,
      goods,
      truckingTypes,
      calculatingCategories,
      vehicleCategories,
      formData
    } = this.props;

    const listRouteRender = listRoute ? listRoute : [];
    const listCarRender = listCar ? listCar : [];
    let goodData = goods && goods.data ? normalizeToOptions(goods.data, 'GoodsCategoryName') : [];
    const typeMoocs = typeMooc && typeMooc.data ? normalizeToOptions(typeMooc.data, 'SemiTrailerCategoryName') : [];
    const portDeports = listAll ? normalizeToOptions(listAll, 'PortDepotName') : [];
    const truckingTypeRender = truckingTypes ? normalizeToOptions(truckingTypes, 'TruckingType') : [];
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
    const checkDisplayTruckingType = checkFieldDisplayForm(FIELD_NORM_TRUCKING_TYPE, 'required', columsFomurlasProps);
    const checkDisplayHeight = checkFieldDisplayForm(FIELD_NORM_HEIGHT, 'required', columsFomurlasProps);
    const checkDisplayWidth = checkFieldDisplayForm(FIELD_NORM_WIDTH, 'required', columsFomurlasProps);
    const checkDisplayCalculatingMode = checkFieldDisplayForm(
      FIELD_NORM_CALCULATING_MODE,
      'required',
      columsFomurlasProps
    );
    const checkDisplayVehicleCategory = checkFieldDisplayForm(
      FIELD_NORM_VEHICLE_CATEGORY,
      'required',
      columsFomurlasProps
    );
    return (
      <Form onSubmit={this.props.handleSubmit((payload) => onHandleSubmit(payload, false))}>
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
                      options={listCarRender.map((e) => {
                        return {
                          value: e.Id,
                          label: e.PrePlateNo + '-' + e.PlateNo
                        };
                      })}
                      component={SearchableSelectInput}
                      validate={checkValueSelect}
                      placeholder="Chọn số xe"
                    ></Field>
                  </FormGroup>
                </Col>
              </Row>
            ) : null}
            {checkDisplayVehicleCategory ? (
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="VehicleCategoryId">
                      Loại xe <span style={{ color: 'red' }}>*</span>{' '}
                    </Label>
                    <Field
                      type="select"
                      name="VehicleCategoryId"
                      defaultValue="MoocId"
                      options={vehicleCategories}
                      component={SearchableSelectInput}
                      validate={checkValueSelect}
                      placeholder="Chọn loại xe"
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
                    <Label for="RouteId">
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
            {checkDisplayTruckingType ? (
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="TruckingTypeId">
                      Hình thức vận chuyển <span style={{ color: 'red' }}>*</span>{' '}
                    </Label>
                    <Field
                      type="select"
                      name="TruckingTypeId"
                      defaultValue="TruckingTypeId"
                      options={truckingTypeRender}
                      component={SearchableSelectInput}
                      validate={checkValueSelect}
                      placeholder="Chọn hình thức vận chuyển"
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
            {checkDisplayCalculatingMode ? (
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="CalculatingCategoryId">
                      Áp dụng cho chuyến ? <span style={{ color: 'red' }}>*</span>{' '}
                    </Label>
                    <Field
                      type="select"
                      name="CalculatingCategoryId"
                      options={calculatingCategories}
                      component={SearchableSelectInput}
                      validate={checkValueSelect}
                      placeholder="Chọn"
                    ></Field>
                  </FormGroup>
                </Col>
              </Row>
            ) : null}

            <FormGroup>
              <Label for="Note">Ghi chú</Label>
              <Field name="Note" type="textarea" component={renderField} validate={[max250]} label="Nhập vào ghi chú" />
            </FormGroup>
          </div>
        </Card>

        <Row>
          <Col>
            <FormGroup>
              <Label for="OilNorm">
                Định mức dầu<span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                name="OilNorm"
                type="text"
                component={renderField}
                validate={[required, number, max5]}
                label="Nhập vào định mức dầu"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="AdditionalOil">Dầu bổ sung</Label>
              <Field
                name="AdditionalOil"
                type="text"
                component={renderField}
                validate={[number, max5]}
                label="Nhập vào dầu bổ sung"
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="TaxOil">Dầu thuế</Label>
              <Field
                name="TaxOil"
                type="text"
                component={renderField}
                validate={[number, max5]}
                label="Nhập vào định mức dầu"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="AllocationOil">Dầu phân bổ</Label>
              <Field
                name="AllocationOil"
                type="text"
                component={renderField}
                validate={[number, max5]}
                label="Nhập vào dầu bổ sung"
              />
            </FormGroup>
          </Col>
        </Row>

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
            onClick={() => {
              onHandleSubmit(formData, true);
              this.props.change('TractorTrailerId', null);
            }}
            disabled={submitting || pristine || invalid}
            color="success"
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

const mapDispatchToProps = (dispatch) => {
  return {
    actionGetGoodCategory: () => dispatch(actionGetGoodCategory()),
    getTypeRomooc: () => dispatch(getTypeRomooc()),
    getAllPortCategory: () => dispatch(getAll()),
    actionGetTruckingType: () => dispatch(actionGetTruckingType()),
    actionGetCalculatingCategory: () => dispatch(actionGetCalculatingCategory())
  };
};

const returnValueFomulasWithFieldName = (props, fieldName) => {
  const result =
    props.modalStatus === 'edit'
      ? parseFormulasStringToArray(
          props.defaultValue && props.defaultValue.Formula ? props.defaultValue.Formula : '',
          fieldName
        )
      : [];
  return result;
};
const mapStateToProps = (state, props) => {
  const distance = returnValueFomulasWithFieldName(props, FIELD_NORM_DISTANCE);
  const weight = returnValueFomulasWithFieldName(props, FIELD_NORM_WEIGHT);
  const weightPerPackage = returnValueFomulasWithFieldName(props, FIELD_NORM_WEIGHT_PER_PACKAGE);
  const heigth = returnValueFomulasWithFieldName(props, FIELD_NORM_HEIGHT);
  const width = returnValueFomulasWithFieldName(props, FIELD_NORM_WIDTH);
  const length = returnValueFomulasWithFieldName(props, FIELD_NORM_LENGTH);
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      CalculatingCategoryId: props?.defaultValue?.CalculatingCategory?.Id ?? CALCULATING_CATEGORY_NORMAL_TYPE_ID,
      Distance: distance,
      WeightPerPackage: weightPerPackage,
      Weight: weight,
      Height: heigth,
      Length: length,
      Width: width,
      IsLoad: props.modalStatus === 'edit' ? (props.defaultValue.IsLoad === true ? 'true' : 'false') : null,
      AdditionalOil: props?.defaultValue?.AdditionalOil || 0
    },
    typeMooc: state.moocStore.typeMooc,
    goods: state.customerStore.goods,
    listAll: state.warehouseInfoReducers.listAll,
    truckingTypes: state.oilNormReducers.truckingTypes,
    calculatingCategories: normalizeToOptions(state.commonStore.calculatingCategories, 'Name'),
    formData: getFormValues('oilNormForm')(state),
    vehicleCategories: normalizeToOptions(state.vehicleCategoriesStore?.listAll?.data, 'VehicleName')
  };
};

function validate(values) {
  const errors = {};
  validateField(values, 'Length', [requireField(''), validateFormulas('chiều dài hàng', 50)], errors);
  validateField(values, 'Distance', [requireField(''), validateFormulas('khoảng cách', 50)], errors);
  validateField(values, 'WeightPerPackage', [requireField(''), validateFormulas('trọng lượng', 50)], errors);
  validateField(values, 'Height', [requireField(''), validateFormulas('chiều cao hàng', 50)], errors);
  validateField(values, 'Width', [requireField(''), validateFormulas('chiều rộng hàng', 50)], errors);
  validateField(values, 'Weight', [requireField(''), validateFormulas('trọng lượng', 50)], errors);

  return errors;
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'oilNormForm',
    validate
  })(MyForm)
);
