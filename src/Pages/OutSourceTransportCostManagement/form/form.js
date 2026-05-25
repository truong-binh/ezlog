import React from 'react';
import { connect } from 'react-redux';
import { toast } from 'react-toastify';
import { Button, Card, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import {
  actionGetAllCustomersByType,
  actionGetAllVehicleCategory,
  actionGetCalculatingCategory,
  actionGetCars,
  actionGetGoodCategory,
  actionGetTruckingType,
  createCustomer,
  getTypeRomooc
} from 'actions';
import { getTransportFeePhase } from 'actions/transportCost';
import { createTransportFeePhase } from 'actions/transportFeePhase';
import { getAll } from 'actions/warehouseInfo';
import { changeEmptyFormValues } from 'commons/formUtils';
import { checkFieldDisplayForm } from 'commons/normSetting';
import { normalizeToOptions } from 'commons/SelectUtils';
import {
  combinePlateNo,
  getModeSettings,
  isEmptyArray,
  isNull,
  isNullOrEmpty,
  parseFormulasStringToArray
} from 'commons/utils';
import { fommatCurrency } from 'commons/ValidateEditable';
import { checkValueSelect, maxLength, required } from 'commons/ValidateType';
import {
  checkValidContentFormulas,
  required as requireField,
  validateField,
  validateFormulas
} from 'commons/ValidateUtils';
import {
  BTN_SAVE_AND_CONTINUE,
  CUSTOMER_TYPE,
  FIELD_NORM_CALCULATING_MODE,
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
  FIELD_NORM_VEHICLE_CATEGORY,
  FIELD_NORM_WEIGHT,
  FIELD_NORM_WEIGHT_PER_PACKAGE,
  FIELD_NORM_WIDTH,
  GROUP_SETTING_INFOS,
  Phase_Mode,
  TIME_SHOW_ALERT_MESS,
  TRUCKING_TYPE
} from 'const/common';
import moment from 'moment';
import { checkHasValuesContInputs, checkHasValuesSingleInputs } from 'Pages/OutSourceTransportCostManagement/utils';
import { Field, FieldArray, getFormValues, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import CreatableSelectInput from 'views/FormComponent/CreatableSelectInput';
import renderRadioField from 'views/FormComponent/renderRadioField';
import renderTagsInput from 'views/FormComponent/renderTagsInput';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import renderFormInputCont from './renderFormInputCont';
import renderSingleInputUnitPrice from './renderSingleInputUnitPrice';

import 'Pages/OutSourceTransportCostManagement/style.css';
const max250 = maxLength(250);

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
    this.props.actionGetCalculatingCategory();
    this.props.getAllVehicleCategory();
    this.props.getTransportFeePhase({ PhaseCategoryId: this.props.PHASE_CATEGORY_ID_PROPS });
    this.props.actionGetAllCustomersByType(CUSTOMER_TYPE.TRANSPORT_COMPANY);
  }
  changeTransportType = (item) => {
    const fields = ['ContCategoryId', 'ContCategoryId1', 'ContCategoryId2'];
    if (item) {
      if (item.value === 2) {
        this.setState({ isDisplayCont: true });
      } else {
        this.setState({ isDisplayCont: false });
        changeEmptyFormValues(fields, 'outSourceTransportManagement', this.props.change);
      }
    } else {
      this.setState({ isDisplayCont: false });
      changeEmptyFormValues(fields, 'outSourceTransportManagement', this.props.change);
    }
  };

  checkValidateConts = (conts) => {
    // console.log('conts', conts);
    if (isNull(conts) || isEmptyArray(conts)) return [{ isRequired: false }];
    const contCategories = conts.map((el) => el?.ContCategoryId1 ?? {});
    let errs = [];
    contCategories.forEach((item, i) => {
      const id = item?.value;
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
          CustomerTypeId: CUSTOMER_TYPE.TRANSPORT_COMPANY
        }
      ]
    };
    return this.props.createCustomer(customer).then((res) => {
      this.props.actionGetAllCustomersByType(CUSTOMER_TYPE.TRANSPORT_COMPANY).then((allCustomersData) => {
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
            const check =
              (listConts[i]?.ContCategoryId1?.value === listConts[j]?.ContCategoryId1?.value &&
                listConts[i]?.ContCategoryId2?.value === listConts[j]?.ContCategoryId2?.value) ||
              (listConts[i]?.ContCategoryId1?.value === listConts[j]?.ContCategoryId2?.value &&
                listConts[i]?.ContCategoryId2?.value === listConts[j]?.ContCategoryId1.value);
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

  handleCreateTransportFeePhase(PhaseName) {
    const payload = {
      PhaseName: PhaseName,
      StartDate: moment().format('YYYY-MM-DD'),
      PhaseCategoryId: this.props.PHASE_CATEGORY_ID_PROPS
    };
    this.props
      .createTransportFeePhase(payload)
      .then((res) => {
        toast.info('Thêm mới giai đoạn thành công !', {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
        this.props.getTransportFeePhase({ PhaseCategoryId: this.props.PHASE_CATEGORY_ID_PROPS });
      })
      .catch((err) => {
        toast.error('Thêm mới giai đoạn thất bại !', {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  }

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
      vehicleCategories,
      calculatingCategories
    } = this.props;
    const listRouteRender = listRoute ? listRoute : [];
    const listCarRender = normalizeToOptions(listCar, combinePlateNo);
    const goodData = normalizeToOptions(goods?.data ?? [], 'GoodsCategoryName');
    const typeMoocs = normalizeToOptions(typeMooc?.data ?? [], 'SemiTrailerCategoryName');
    const portDeports = normalizeToOptions(listAll?.data ?? [], 'PortDepotName');
    const customerDataRender = normalizeToOptions(listCustomer?.data ?? [], 'CustomerName');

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
    const checkDisplayVehicleCategory = checkFieldDisplayForm(
      FIELD_NORM_VEHICLE_CATEGORY,
      'required',
      columsFomurlasProps
    );
    const checkDisplayCalculatingMode = checkFieldDisplayForm(
      FIELD_NORM_CALCULATING_MODE,
      'required',
      columsFomurlasProps
    );
    const validateCont = this.checkValidateConts(formData?.initConts ?? []);
    const validateBulkGoodType = checkHasValuesSingleInputs(formData?.unitPriceByBulkGoodTypes ?? []);
    const validateRetailGoodType = checkHasValuesSingleInputs(formData?.unitPriceByPackageGoodTypes ?? []);
    const hasChangeContType = checkHasValuesContInputs(validateCont);

    const isSubmit = validateBulkGoodType || validateRetailGoodType || hasChangeContType;
    // console.log('isSubmit', isSubmit, validateBulkGoodType, validateRetailGoodType, hasChangeContType);
    const isDuplicatedConts = this.checkDuplicatedCont(formData?.initConts);
    const screenPhaseMode = getModeSettings(
      this.props.allSettingInfos,
      GROUP_SETTING_INFOS.Phase_Mode.GroupId,
      GROUP_SETTING_INFOS.Phase_Mode.Name
    );
    const screenPhase = screenPhaseMode === Phase_Mode.Enable;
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
            {screenPhase ? (
              <Row>
                <Col>
                  <FormGroup>
                    {' '}
                    <Label for="PhaseId">
                      Giai đoạn <span style={{ color: 'red' }}>*</span>{' '}
                    </Label>
                    <Field
                      type="select"
                      name="PhaseId"
                      defaultValue="PhaseId"
                      options={this.props.TransportFeePhase?.map((item) => {
                        const isDisabled = !item.Status;
                        return {
                          ...item,
                          value: item.Id,
                          label: item.PhaseName
                          // isDisabled
                        };
                      })}
                      component={CreatableSelectInput}
                      placeholder="Chọn giai đoạn"
                      validate={checkValueSelect}
                      onChange={(e) => {
                        const date = moment(e?.StartDate).format('YYYY-MM-DD');
                        this.props.change('applicableDate', date);
                      }}
                      onCreateOption={(value) => this.handleCreateTransportFeePhase(value)}
                    ></Field>
                  </FormGroup>
                </Col>
                <Col>
                  {' '}
                  <FormGroup>
                    <Label for="PhaseId">Ngày áp dụng</Label>
                    <Field
                      type="date"
                      name="applicableDate"
                      defaultValue="PhaseId"
                      component={renderField}
                      placeholder="Chọn giai đoạn"
                      disabled
                      // onCreateOption={(value) => this.onCreateCustomerOption(value)}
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
            {/*checkDisplayTruckingType ? (
              <React.Fragment>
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
                        onChange={this.changeTransportType}
                      ></Field>
                    </FormGroup>
                  </Col>
                </Row>
                <Row>
                  {this.state.isDisplayCont || displayContEdit === 2 ? (
                    <React.Fragment>
                      <Col md={6}>
                        <FormGroup>
                          <Label for="ContCategoryId1">
                            Loại Cont 1 <span style={{ color: 'red' }}>*</span>
                          </Label>
                          <Field
                            type="select"
                            name="ContCategoryId1"
                            defaultValue="ContCategoryId1"
                            options={listContCategory.map((e) => {
                              return {
                                value: e.Id,
                                label: e.Abbr,
                                UnitId: e.UnitId
                              };
                            })}
                            component={SearchableSelectInput}
                            validate={checkValueSelect}
                            placeholder="Chọn loại Cont 1"
                          ></Field>
                        </FormGroup>
                      </Col>
                      <Col md={6}>
                        <FormGroup>
                          <Label for="ContCategoryId2">Loại Cont 2</Label>
                          <Field
                            type="select"
                            name="ContCategoryId2"
                            defaultValue="ContCategoryId2"
                            options={listContCategory.map((e) => {
                              return {
                                value: e.Id,
                                label: e.Abbr,
                                UnitId: e.UnitId
                              };
                            })}
                            component={SearchableSelectInput}
                            placeholder="Chọn loại Cont 2"
                          ></Field>
                        </FormGroup>
                      </Col>
                    </React.Fragment>
                  ) : null}
                </Row>
              </React.Fragment>
                        ) : null*/}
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

            <FormGroup>
              <Label for="Note">Ghi chú</Label>
              <Field name="Note" type="textarea" validate={[max250]} component={renderField} label="Nhập vào ghi chú" />
            </FormGroup>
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
  //   return [{ RealTransportFeePrice: 0, ContractTransportFeePrice: 0 }];
  // }
  return [{}];
}

function convertContType(conts) {
  if (isNullOrEmpty(conts)) return {};
  return {
    value: conts.ContCategoryId,
    label: conts.Abbr,
    UnitId: conts.ContUnitId
  };
}

function initDataCont(values) {
  if (isNullOrEmpty(values)) return [];
  const results = values.map((el) => {
    return {
      ...el,
      ContractTransportFeePrice: fommatCurrency(el.ContractTransportFeePrice ?? 0),
      RealTransportFeePrice: fommatCurrency(el.RealTransportFeePrice ?? 0),
      ContCategoryId1: convertContType(el?.ListTransportFeeContCategory[0] ?? []),
      ContCategoryId2: convertContType(el?.ListTransportFeeContCategory[1] ?? [])
    };
  });
  return results;
}

function initDataBulkAndRetail(values) {
  if (isNullOrEmpty(values)) return [];
  const results = values.map((el) => {
    return {
      ...el,
      ContractTransportFeePrice: fommatCurrency(el.ContractTransportFeePrice ?? 0),
      RealTransportFeePrice: fommatCurrency(el.RealTransportFeePrice ?? 0)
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
  //   console.log('truckingType', truckingType);
  return returnValuesWithType(type, truckingType);
}

const initDataWithTruckingType = (props, modalStatus, type) => {
  if (modalStatus === 'create') {
    return initDataCreateWithTruckingType(type);
  } else {
    const data = props?.defaultValue?.TransportFeeInfos ?? [];
    return initDataUpdateWithType(type, data);
  }
};

const returnValueFomulasWithFieldName = (props, fieldName, modalStatus) => {
  const result = modalStatus === 'edit' ? parseFormulasStringToArray(props?.Formula ?? '', fieldName) : [];
  return result;
};

const mapStateToProps = (state, props) => {
  //   console.log('mapStateToProps', props.defaultValue);
  const transportFeeInfos = props?.defaultValue?.TransportFeeInfos[0] ?? {};
  const modalStatus = props.modalStatus;
  const distance = returnValueFomulasWithFieldName(transportFeeInfos, FIELD_NORM_DISTANCE, modalStatus);
  const weightPerPackage = returnValueFomulasWithFieldName(
    transportFeeInfos,
    FIELD_NORM_WEIGHT_PER_PACKAGE,
    modalStatus
  );
  const heigth = returnValueFomulasWithFieldName(transportFeeInfos, FIELD_NORM_HEIGHT, modalStatus);
  const width = returnValueFomulasWithFieldName(transportFeeInfos, FIELD_NORM_WIDTH, modalStatus);
  const length = returnValueFomulasWithFieldName(transportFeeInfos, FIELD_NORM_LENGTH, modalStatus);
  const weight = returnValueFomulasWithFieldName(transportFeeInfos, FIELD_NORM_WEIGHT, modalStatus);
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props?.defaultValue?.TransportFeeInfos[0],
      ...props.defaultValue,
      //   ContCategoryId1: ContCategoryId1,
      //   ContCategoryId2: ContCategoryId2,
      Distance: distance,
      WeightPerPackage: weightPerPackage,
      Height: heigth,
      Length: length,
      Width: width,
      Weight: weight,
      IsLoad: props.modalStatus === 'edit' ? (transportFeeInfos.IsLoad === true ? 'true' : 'false') : null,
      unitPriceByPackageGoodTypes: initDataWithTruckingType(props, props.modalStatus, TRUCKING_TYPE.RETAIL),
      unitPriceByBulkGoodTypes: initDataWithTruckingType(props, props.modalStatus, TRUCKING_TYPE.BULK),
      initConts: initDataWithTruckingType(props, props.modalStatus, TRUCKING_TYPE.CONT),
      CustomerId: props.modalStatus === 'edit' ? transportFeeInfos?.Customer?.Id ?? null : null,
      applicableDate: transportFeeInfos.Phase?.StartDate
        ? moment(transportFeeInfos?.Phase?.StartDate).format('YYYY-MM-DD')
        : null
    },
    typeMooc: state.moocStore.typeMooc,
    goods: state.customerStore.goods,
    listAll: state.warehouseInfoReducers.listAll,
    truckingTypes: state.oilNormReducers.truckingTypes,
    listCar: state.oilNormReducers.listCar,
    formData: getFormValues('outSourceTransportManagement')(state),
    calculatingCategories: normalizeToOptions(state.commonStore.calculatingCategories, 'Name'),
    vehicleCategories: normalizeToOptions(state.vehicleCategoriesStore?.listAll?.data, 'VehicleName'),
    TransportFeePhase: state.transportCostReducers.TransportFeePhase,
    allSettingInfos: state.settingInfoStore.dataSettings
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
    getTransportFeePhase: (payload) => dispatch(getTransportFeePhase(payload)),
    actionGetCalculatingCategory: () => dispatch(actionGetCalculatingCategory()),
    createTransportFeePhase: (payload) => dispatch(createTransportFeePhase(payload)),
    getAllVehicleCategory: () => dispatch(actionGetAllVehicleCategory())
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
    form: 'outSourceTransportManagement',
    validate
  })(MyForm)
);
