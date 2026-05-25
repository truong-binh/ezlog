import React from 'react';
import { connect } from 'react-redux';
import { Button, Card, Col, Form, FormGroup, Input, Label, Row } from 'reactstrap';
import {
  actionGetAllVehicleCategory,
  actionGetCalculatingCategory,
  actionGetCars,
  actionGetContCategory,
  actionGetTruckingType,
  getTypeRomooc
} from 'actions';
import { actionGetGoodCategory } from 'actions/customerAction';
import { actionGetAllProductCategory } from 'actions/productcategory';
import { actionGetAllRouters } from 'actions/router';
import { getAll } from 'actions/warehouseInfo';
import { convertToNumber, formatedNumber } from 'commons/formatedNumber';
import { checkFieldDisplayForm } from 'commons/normSetting';
import { normalizeToOptions } from 'commons/SelectUtils';
import { parseFormulasStringToArray } from 'commons/utils';
import { checkValueSelect, maxLength, required } from 'commons/ValidateType';
import {
  checkValidContentFormulas,
  required as requireField,
  validateField,
  validateFormulas
} from 'commons/ValidateUtils';
import {
  BTN_SAVE_AND_CONTINUE,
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
import { Field, formValueSelector, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import renderRadioField from 'views/FormComponent/renderRadioField';
import renderTagsInput from 'views/FormComponent/renderTagsInput';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/RouteCostManagement/style.css';

const max250 = maxLength(250);
const max20 = maxLength(20);

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      valuePort: '',
      allRouter: [],
      isExist: false,
      TravelAllowance: 0,
      RouteId: '',
      isRequiredField: false,
      products: [],
      goodType: 0,
      isChangeGoodType: false,
      isDisplayContTypes: false,
      isChangeEdit: false
    };
  }

  componentDidMount = () => {
    this.props.getAllRouters();
    this.props.actionGetGoodCategory();
    this.props.actionGetAllProductCategory();
    this.props.getAllPortCategory();
    this.props.getTypeRomooc();
    this.props.actionGetTruckingType();
    this.props.actionGetCars();
    this.props.actionGetContCategory();
    this.props.actionGetCalculatingCategory();
    this.props.getAllVehicleCategory();
  };

  renderDataProduct = (id) => {
    const { productCategory } = this.props;
    if (productCategory !== undefined) {
      const results = productCategory.data.filter(function (el) {
        if (el.GoodsCategory) {
          return el.GoodsCategory.Id === id;
        } else {
          return [];
        }
      });
      this.setState({ products: results });
      return results;
    } else {
      this.setState({ products: [] });
      return [];
    }
  };

  changeGoodType = (item) => {
    if (item !== null) {
      this.setState({
        isRequiredField: true,
        goodType: item.value,
        isChangeGoodType: true
      });
      this.props.change('GoodsId', null);
      this.renderDataProduct(item.value);
      //todo
    } else {
      this.props.change('GoodsId', null);
      this.setState({ isRequiredField: false });
    }
  };

  changeTransportType = (item) => {
    if (item) {
      if (item.value === 2) {
        this.setState({ isDisplayContTypes: true });
      } else {
        this.setState({ isDisplayContTypes: false });
        this.props.change('UnitId', null);
      }
    } else {
      this.setState({ isDisplayContTypes: false });
      this.props.change('UnitId', null);
    }
    this.setState({ isChangeEdit: true });
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    const { defaultValue } = this.props;
    // let isRouteOption = nextProps.allRouter !== undefined ? false : true;
    // let allRouter = isRouteOption ? [] : nextProps.allRouter;
    // if edit then push current routers to router options

    if (this.props.modalStatus === 'edit') {
      if (!this.state.isChangeGoodType) {
        this.renderDataProduct(defaultValue.GoodsCategoryId);
      } else {
        this.renderDataProduct(this.state.goodType);
      }
      // let route = this.props.initialValues.Route;
      // route.value = route.Id;
      // route.label = route.RouteName;
      // allRouter.push(route);
    }
    this.setState({
      TravelAllowance: formatedNumber(nextProps.TravelAllowance)
      // allRouter: allRouter,
    });
  }

  render() {
    const {
      pristine,
      submitting,
      handleCloseModal,
      onHandleSubmit,
      goods,
      modalStatus,
      defaultValue,
      columsFomurlasProps,
      typeMooc,
      listAll,
      listCar,
      truckingTypes,
      listContCategory,
      calculatingCategories,
      invalid,
      vehicleCategories
    } = this.props;
    const goodRender =
      goods && goods.data
        ? goods.data.map((el) => ({
            label: el.GoodsCategoryName,
            value: el.Id
          }))
        : [];

    const listCarRender = listCar
      ? listCar.map((e) => {
          return {
            value: e.Id,
            label: e.PrePlateNo + '-' + e.PlateNo
          };
        })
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
    const truckingTypeRender = truckingTypes
      ? truckingTypes.map((el) => {
          return {
            value: el.Id,
            label: el.TruckingType
          };
        })
      : [];

    const listContCategoryRender = listContCategory
      ? listContCategory.map((e) => {
          return {
            value: e.Id,
            label: e.Abbr,
            UnitId: e.UnitId
          };
        })
      : [];

    // const productRender = this.state.products
    //   ? this.state.products.map((el) => ({
    //       label: el.GoodsName,
    //       value: el.Id,
    //     }))
    //   : [];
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
    const checkDisplayVehicleCategory = checkFieldDisplayForm(
      FIELD_NORM_VEHICLE_CATEGORY,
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

    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Card>
          <div className="p-2">
            {checkDisplayRoute ? (
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="dataRoute">
                      Tuyến đường <span style={{ color: 'red' }}>*</span>
                    </Label>
                    <Field
                      type="select"
                      name="RouteId"
                      options={this.props.allRouter.data.map((e) => {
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
              <div>
                <Row>
                  <Col>
                    <FormGroup>
                      <Label for="TruckingTypeId">
                        Hình thức vận chuyển <span className="text-danger">*</span>
                      </Label>
                      <Field
                        type="select"
                        name="TruckingTypeId"
                        options={truckingTypeRender}
                        component={SearchableSelectInput}
                        // validate={this.state.isRequiredField ? checkValueSelect : null}
                        validate={checkValueSelect}
                        placeholder="Chọn hình thức vận chuyển hàng"
                        onChange={this.changeTransportType}
                      ></Field>
                    </FormGroup>
                  </Col>
                </Row>

                <Row>
                  {this.state.isDisplayContTypes ||
                  (modalStatus === 'edit' && defaultValue.TruckingTypeId === 2 && !this.state.isChangeEdit) ? (
                    <React.Fragment>
                      <Col md={6}>
                        <FormGroup>
                          <Label for="UnitId1">
                            Chọn hàng cont 1 <span style={{ color: 'red' }}>*</span>
                          </Label>
                          <Field
                            type="select"
                            name="UnitId1"
                            options={listContCategoryRender}
                            component={SearchableSelectInput}
                            validate={checkValueSelect}
                            placeholder="Chọn hàng cont 1"
                          ></Field>
                        </FormGroup>
                      </Col>
                      <Col md={6}>
                        <FormGroup>
                          <Label for="UnitId2">Chọn hàng cont 2</Label>
                          <Field
                            type="select"
                            name="UnitId2"
                            options={listContCategoryRender}
                            component={SearchableSelectInput}
                            //   validate={checkValueSelect}
                            placeholder="Chọn hàng cont 2"
                          ></Field>
                        </FormGroup>
                      </Col>
                    </React.Fragment>
                  ) : null}
                </Row>
              </div>
            ) : null}
            {checkDisplayGoodType ? (
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="GoodsCategoryId">
                      Loại hàng <span style={{ color: 'red' }}>*</span>
                    </Label>
                    <Field
                      type="select"
                      name="GoodsCategoryId"
                      options={goodRender}
                      component={SearchableSelectInput}
                      validate={checkValueSelect}
                      // validate={this.state.isRequiredField ? checkValueSelect : null}
                      placeholder="Chọn loại hàng"
                      onChange={this.changeGoodType}
                    ></Field>
                  </FormGroup>
                </Col>
                {/* <Col>
            <FormGroup>
              <Label for="GoodsId">Tên hàng</Label>
              <Field
                type="select"
                name="GoodsId"
                options={productRender}
                component={SearchableSelectInput}
                // validate={this.state.isRequiredField ? checkValueSelect : null}
                placeholder="Chọn tên hàng"
              ></Field>
            </FormGroup>
         </Col>*/}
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
                      <Label for="IsloadStandardOil">Định mức không tải ?</Label>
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
              <Label for="note">Ghi chú</Label>
              <Field name="Note" type="textarea" component={renderField} validate={max250} label="Nhập vào ghi chú" />
            </FormGroup>
          </div>
        </Card>

        <Row>
          <Col>
            <FormGroup>
              <Label for="TicketFee">Tiền vé</Label>
              <Field
                name="TicketFee"
                type="text"
                component={renderField}
                validate={[max20]}
                label="Nhập vào tiền vé"
                normalize={(value) => formatedNumber(value)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="MealAllowance">Tiền ăn</Label>
              <Field
                name="MealAllowance"
                type="text"
                component={renderField}
                validate={[max20]}
                label="Nhập vào tiền ăn"
                normalize={(value) => formatedNumber(value)}
              />
            </FormGroup>
          </Col>
        </Row>

        <Row>
          <Col>
            <FormGroup>
              <Label for="LawFee">Tiền làm luật</Label>
              <Field
                name="LawFee"
                type="text"
                component={renderField}
                validate={[max20]}
                label="Nhập vào tiền làm luật"
                normalize={(value) => formatedNumber(value)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="TyreFee">Chi phí phát sinh</Label>
              <Field
                name="TyreFee"
                type="text"
                component={renderField}
                validate={[max20]}
                label="Nhập vào chi phí phát sinh"
                normalize={(value) => formatedNumber(value)}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="OtherFee">Chi phí khác</Label>
              <Field
                name="OtherFee"
                type="text"
                component={renderField}
                validate={[max20]}
                label="Nhập vào tiền chi phí khác"
                normalize={(value) => formatedNumber(value)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="TravelAllowance">Tiền đường</Label>
              {/* <Field
                name="TravelAllowance"
                type="text"
                component={renderField}
                validate={max20}
                label="Nhập vào tiền đường"
                normalize={(value) => formatedNumber(value)}
				/> */}
              <Input
                type="text"
                name="TravelAllowance"
                label="Tổng tiền đường"
                value={this.state.TravelAllowance}
                readOnly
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
            disabled={submitting || pristine || invalid}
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

const selector = formValueSelector('routerCostManagement');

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
  const { TicketFee, MealAllowance, LawFee, TyreFee, OtherFee } = selector(
    state,
    'TicketFee',
    'MealAllowance',
    'LawFee',
    'TyreFee',
    'OtherFee'
  );

  let ticketFee = convertToNumber(TicketFee);
  let mealAllowance = convertToNumber(MealAllowance);
  let lawFee = convertToNumber(LawFee);
  let tyreFee = convertToNumber(TyreFee);
  let otherFee = convertToNumber(OtherFee);

  ticketFee = ticketFee === null ? 0 : ticketFee;
  mealAllowance = mealAllowance === null ? 0 : mealAllowance;
  lawFee = lawFee === null ? 0 : lawFee;
  tyreFee = tyreFee === null ? 0 : tyreFee;
  otherFee = otherFee === null ? 0 : otherFee;

  let travelAllowance =
    parseInt(ticketFee) + parseInt(mealAllowance) + parseInt(lawFee) + parseInt(tyreFee) + parseInt(otherFee);
  const RouteId = props.modalStatus === 'edit' ? props.defaultValue.RouteId : null;

  const distance = returnValueFomulasWithFieldName(props, FIELD_NORM_DISTANCE);
  const weightPerPackage = returnValueFomulasWithFieldName(props, FIELD_NORM_WEIGHT_PER_PACKAGE);
  const heigth = returnValueFomulasWithFieldName(props, FIELD_NORM_HEIGHT);
  const width = returnValueFomulasWithFieldName(props, FIELD_NORM_WIDTH);
  const length = returnValueFomulasWithFieldName(props, FIELD_NORM_LENGTH);
  const weight = returnValueFomulasWithFieldName(props, FIELD_NORM_WEIGHT);
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      CalculatingCategoryId: props?.defaultValue?.CalculatingCategory?.Id ?? CALCULATING_CATEGORY_NORMAL_TYPE_ID,
      VehicleCategoryId: props?.defaultValue?.VehicleCategory?.Id,
      UnitId1:
        props.defaultValue &&
        props.defaultValue.ListTravelFeeContUnit &&
        props.defaultValue.ListTravelFeeContUnit[0] &&
        props.defaultValue.ListTravelFeeContUnit[0].ContCategoryId
          ? props.defaultValue.ListTravelFeeContUnit[0].ContCategoryId
          : null,
      UnitId2:
        props.defaultValue &&
        props.defaultValue.ListTravelFeeContUnit &&
        props.defaultValue.ListTravelFeeContUnit[1] &&
        props.defaultValue.ListTravelFeeContUnit[1].ContCategoryId
          ? props.defaultValue.ListTravelFeeContUnit[1].ContCategoryId
          : null,
      RouteId: RouteId,
      TicketFee: props.defaultValue && props.defaultValue.TicketFee ? formatedNumber(props.defaultValue.TicketFee) : 0,
      MealAllowance:
        props.defaultValue && props.defaultValue.MealAllowance ? formatedNumber(props.defaultValue.MealAllowance) : 0,
      LawFee: props.defaultValue && props.defaultValue.LawFee ? formatedNumber(props.defaultValue.LawFee) : 0,
      TyreFee: props.defaultValue && props.defaultValue.TyreFee ? formatedNumber(props.defaultValue.TyreFee) : 0,
      OtherFee: props.defaultValue && props.defaultValue.OtherFee ? formatedNumber(props.defaultValue.OtherFee) : 0,
      Distance: distance,
      WeightPerPackage: weightPerPackage,
      Height: heigth,
      Length: length,
      Width: width,
      Weight: weight,

      IsLoad: props.modalStatus === 'edit' ? (props.defaultValue.IsLoad === true ? 'true' : 'false') : null
    },
    allRouter: state.routersStore.allRouter,
    TravelAllowance: formatedNumber(travelAllowance),
    goods: state.customerStore.goods,
    productCategory: state.productCategoryStore.productCategory,
    typeMooc: state.moocStore.typeMooc,
    listAll: state.warehouseInfoReducers.listAll,
    truckingTypes: state.oilNormReducers.truckingTypes,
    listCar: state.oilNormReducers.listCar,
    listContCategory: state.transportCostReducers.listContCategory,
    calculatingCategories: normalizeToOptions(state.commonStore.calculatingCategories, 'Name'),
    vehicleCategories: normalizeToOptions(state.vehicleCategoriesStore?.listAll?.data, 'VehicleName')
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    //route list not exist
    getAllRouters: () => dispatch(actionGetAllRouters()),
    actionGetGoodCategory: () => dispatch(actionGetGoodCategory()),
    actionGetAllProductCategory: () => dispatch(actionGetAllProductCategory()),
    getTypeRomooc: () => dispatch(getTypeRomooc()),
    getAllPortCategory: () => dispatch(getAll()),
    actionGetTruckingType: () => dispatch(actionGetTruckingType()),
    actionGetCars: () => {
      dispatch(actionGetCars());
    },
    actionGetContCategory: () => {
      dispatch(actionGetContCategory());
    },
    actionGetCalculatingCategory: () => dispatch(actionGetCalculatingCategory()),
    getAllVehicleCategory: () => dispatch(actionGetAllVehicleCategory())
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
    form: 'routerCostManagement',
    validate
  })(MyForm)
);
