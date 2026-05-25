import React from 'react';
import { connect } from 'react-redux';
import { toast } from 'react-toastify';
import { Button, Card, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionCreateGoodsType, actionGetAllCustomersByType, createCustomer, getTransportFeePhase } from 'actions';
import { createTransportFeePhase } from 'actions/transportFeePhase';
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
  CALCULATING_CATEGORY_NORMAL_TYPE_ID,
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
import { checkHasValuesContInputs, checkHasValuesSingleInputs } from 'Pages/TransportCostManagement/utils';
import { Field, FieldArray, getFormValues, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import CreatableSelectInput from 'views/FormComponent/CreatableSelectInput';
import renderRadioField from 'views/FormComponent/renderRadioField';
import renderTagsInput from 'views/FormComponent/renderTagsInput';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import renderFormInputCont from './renderFormInputCont';
import renderSingleInputUnitPrice from './renderSingleInputUnitPrice';

import 'Pages/TransportCostManagement/style.css';
const max250 = maxLength(250);
class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = { isDisplayCont: false, GoodsTypeName: '' };
  }

  componentDidMount() {
    // this.props.getAllPortCategory();
    // this.props.getTypeRomooc();
    // this.props.actionGetGoodCategory();
    // this.props.actionGetTruckingType();
    // this.props.actionGetCars();
    // this.props.actionGetCalculatingCategory();
    // this.props.getAllVehicleCategory();
    this.props.actionGetAllCustomersByType(CUSTOMER_TYPE.CUSTOMER);
    this.props.getTransportFeePhase({ PhaseCategoryId: this.props.PHASE_CATEGORY_ID_PROPS });
  }

  changeTransportType = (item) => {
    if (item) {
      if (item.value === 2) {
        this.setState({ isDisplayCont: true });
      } else {
        this.setState({ isDisplayCont: false });
        this.props.change('ContCategoryId', null);
        this.props.change('ContCategoryId1', null);
        this.props.change('ContCategoryId2', null);
      }
    } else {
      this.setState({ isDisplayCont: false });
      this.props.change('ContCategoryId', null);
      this.props.change('ContCategoryId1', null);
      this.props.change('ContCategoryId2', null);
    }
  };

  onChangeFormValue = (key, value) => {
    this.props.change(key, value);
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
            const check =
              (listConts[i]?.ContCategoryId1?.value === listConts[j]?.ContCategoryId1?.value &&
                listConts[i]?.ContCategoryId2?.value === listConts[j]?.ContCategoryId2?.value) ||
              (listConts[i]?.ContCategoryId1?.value === listConts[j]?.ContCategoryId2?.value &&
                listConts[i]?.ContCategoryId2?.value === listConts[j]?.ContCategoryId1?.value);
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
  setModalVisible = async (value) => {
    try {
      await this.props.actionCreateGoodsType({ GoodsCategoryName: value });
      await this.props.getGoodsCategory();
      this.setState({ GoodsTypeName: value });
    } catch (error) {
      console.error(error);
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
      columnsFormulasProps,
      typeMooc,
      listAll,
      goods,
      listCar,
      calculatingCategories,
      formData,
      vehicleCategories,
      modalStatus
    } = this.props;
    const listRouteRender = listRoute ? listRoute : [];
    const listCarRender = normalizeToOptions(listCar, combinePlateNo);
    const goodData = normalizeToOptions(goods?.data ?? [], 'GoodsCategoryName');
    const typeMoocs = normalizeToOptions(typeMooc?.data ?? [], 'SemiTrailerCategoryName');
    const portDeports = normalizeToOptions(listAll?.data ?? [], 'PortDepotName');
    const customerDataRender = normalizeToOptions(listCustomer?.data ?? [], 'CustomerName');

    const checkDisplayRoute = checkFieldDisplayForm(FIELD_NORM_ROUTE, 'required', columnsFormulasProps);
    const checkDisplayCar = checkFieldDisplayForm(FIELD_NORM_CAR, 'required', columnsFormulasProps);
    const checkDisplayIsNormLoad = checkFieldDisplayForm(FIELD_NORM_IS_LOAD, 'required', columnsFormulasProps);
    const checkDisplayDistance = checkFieldDisplayForm(FIELD_NORM_DISTANCE, 'required', columnsFormulasProps);
    const checkDisplayGoodType = checkFieldDisplayForm(FIELD_NORM_GOOD_TYPE, 'required', columnsFormulasProps);
    const checkDisplayMoock = checkFieldDisplayForm(FIELD_NORM_MOOC_TYPE, 'required', columnsFormulasProps);
    const checkDisplayPort = checkFieldDisplayForm(FIELD_NORM_PORT, 'required', columnsFormulasProps);
    const checkDisplayLength = checkFieldDisplayForm(FIELD_NORM_LENGTH, 'required', columnsFormulasProps);
    const checkDisplayWeightPerPackage = checkFieldDisplayForm(
      FIELD_NORM_WEIGHT_PER_PACKAGE,
      'required',
      columnsFormulasProps
    );
    const checkDisplayWeight = checkFieldDisplayForm(FIELD_NORM_WEIGHT, 'required', columnsFormulasProps);
    // const checkDisplayTruckingType = checkFieldDisplayForm(FIELD_NORM_TRUCKING_TYPE, 'required', columnsFormulasProps);
    const checkDisplayHeight = checkFieldDisplayForm(FIELD_NORM_HEIGHT, 'required', columnsFormulasProps);
    const checkDisplayWidth = checkFieldDisplayForm(FIELD_NORM_WIDTH, 'required', columnsFormulasProps);
    const checkDisplayCustomer = checkFieldDisplayForm(FIELD_NORM_CUSTOMER, 'required', columnsFormulasProps);
    const checkDisplayVehicleCategory = checkFieldDisplayForm(
      FIELD_NORM_VEHICLE_CATEGORY,
      'required',
      columnsFormulasProps
    );
    const checkDisplayCalculatingMode = checkFieldDisplayForm(
      FIELD_NORM_CALCULATING_MODE,
      'required',
      columnsFormulasProps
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
                      component={CreatableSelectInput}
                      validate={checkValueSelect}
                      placeholder="Chọn loại hàng"
                      onCreateOption={(value) => this.setModalVisible(value)}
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
            {checkDisplayCustomer ? (
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="CustomerId">
                      Khách hàng <span style={{ color: 'red' }}>*</span>
                    </Label>
                    <Field
                      type="select"
                      name="CustomerId"
                      defaultValue="CustomerId"
                      options={customerDataRender}
                      component={CreatableSelectInput}
                      validate={checkValueSelect}
                      placeholder="Chọn tên khách hàng"
                      onCreateOption={(value) => this.onCreateCustomerOption(value)}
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
            {screenPhase ? (
              <Row>
                <Col>
                  <FormGroup>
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
                      // component={SearchableSelectInput}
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
            formData={formData}
            onChangeFormValue={this.onChangeFormValue}
          />
        ) : null}
        {formData?.unitPriceByBulkGoodTypes?.length >= 0 ? (
          <FieldArray
            name="unitPriceByBulkGoodTypes"
            component={renderSingleInputUnitPrice}
            label={'Hình thức vận chuyển : Hàng rời'}
          />
        ) : null}
        {formData?.unitPriceByPackageGoodTypes?.length >= 0 ? (
          <FieldArray
            name="unitPriceByPackageGoodTypes"
            component={renderSingleInputUnitPrice}
            label={'Hình thức vận chuyển : Hàng kiện'}
          />
        ) : null}

        {isDuplicatedConts ? (
          <div className="alert alert-danger" role="alert">
            <strong>Các cont đã tồn tại trong danh sách!</strong>
          </div>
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
            onClick={() => {
              onHandleSubmit(formData, true);
              // this.props.reset('TransportCostManagement');
            }}
            disabled={submitting || pristine || invalid || !isSubmit || isDuplicatedConts || modalStatus === 'edit'}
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
  const results = values
    .map((el) => {
      return {
        ...el,
        ContractTransportFeePrice: fommatCurrency(el.ContractTransportFeePrice),
        RealTransportFeePrice: fommatCurrency(el.RealTransportFeePrice),
        ContCategoryId1: convertContType(el?.ListTransportFeeContCategory?.[0] ?? []),
        ContCategoryId2: convertContType(el?.ListTransportFeeContCategory?.[1] ?? [])
      };
    })
    .sort((a, b) => a.Id - b.Id);
  return results;
}

function initDataBulkAndRetail(values) {
  if (isNullOrEmpty(values)) return [];
  const results = values.map((el) => {
    return {
      ...el,
      Id: el?.Id ?? null,
      ContractTransportFeePrice: fommatCurrency(el.ContractTransportFeePrice),
      RealTransportFeePrice: fommatCurrency(el.RealTransportFeePrice)
    };
  });
  return results;
}

function returnValuesWithType(type, values) {
  if (type === TRUCKING_TYPE.CONT) {
    return initDataCont(values[0]);
  } else if (type === TRUCKING_TYPE.BULK) {
    return initDataBulkAndRetail(values[1] ?? []);
  } else {
    return initDataBulkAndRetail(values[2] ?? []);
  }
}

function initDataUpdateWithType(type, props) {
  let truckingType = [];
  const truckingTypeId = [TRUCKING_TYPE.CONT, TRUCKING_TYPE.BULK, TRUCKING_TYPE.RETAIL];
  truckingTypeId.forEach((el, i) => {
    const items = props.filter((item) => {
      return item.TruckingTypeId === el;
    });
    truckingType[i] = isNullOrEmpty(items) ? [{}] : items;
  });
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
  const checkDisplayIsNormLoad = checkFieldDisplayForm(FIELD_NORM_IS_LOAD, 'required', props?.columnsFormulasProps);
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props?.defaultValue?.TransportFeeInfos[0],
      ...props.defaultValue,
      Distance: distance,
      WeightPerPackage: weightPerPackage,
      Height: heigth,
      Length: length,
      Width: width,
      Weight: weight,
      IsLoad:
        props.modalStatus === 'edit'
          ? transportFeeInfos.IsLoad === true
            ? 'true'
            : 'false'
          : checkDisplayIsNormLoad
          ? 'false'
          : 'true',
      deleteIds: [],
      unitPriceByPackageGoodTypes: initDataWithTruckingType(props, props.modalStatus, TRUCKING_TYPE.RETAIL),
      unitPriceByBulkGoodTypes: initDataWithTruckingType(props, props.modalStatus, TRUCKING_TYPE.BULK),
      initConts: initDataWithTruckingType(props, props.modalStatus, TRUCKING_TYPE.CONT),
      CustomerId: props.modalStatus === 'edit' ? props?.defaultValue?.TransportFeeInfos[0]?.Customer?.Id ?? null : null,
      CalculatingCategoryId: props?.defaultValue?.CalculatingCategoryId ?? CALCULATING_CATEGORY_NORMAL_TYPE_ID,
      applicableDate: props?.defaultValue?.Phase?.StartDate
        ? moment(props?.defaultValue?.Phase?.StartDate).format('YYYY-MM-DD')
        : null
    },
    typeMooc: state.moocStore.typeMooc,
    goods: state.customerStore.goods,
    listAll: state.warehouseInfoReducers.listAll,
    truckingTypes: state.oilNormReducers.truckingTypes,
    listCar: state.oilNormReducers.listCar,
    calculatingCategories: normalizeToOptions(state.commonStore.calculatingCategories, 'Name'),
    vehicleCategories: normalizeToOptions(state.vehicleCategoriesStore?.listAll?.data, 'VehicleName'),
    allSettingInfos: state.settingInfoStore.dataSettings,
    formData: getFormValues('transportManagement')(state)
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    // actionGetGoodCategory: () => dispatch(actionGetGoodCategory()),
    // getTypeRomooc: () => dispatch(getTypeRomooc()),
    // // getAllPortCategory: () => dispatch(getAll()),
    // actionGetTruckingType: () => dispatch(actionGetTruckingType()),
    // actionGetCars: () => {
    //   dispatch(actionGetCars());
    // },
    // actionGetCalculatingCategory: () => dispatch(actionGetCalculatingCategory()),
    actionCreateGoodsType: (params) => dispatch(actionCreateGoodsType(params)),
    actionGetAllCustomersByType: (id) => dispatch(actionGetAllCustomersByType(id)),
    createCustomer: (payload) => dispatch(createCustomer(payload)),
    createTransportFeePhase: (payload) => dispatch(createTransportFeePhase(payload)),
    getTransportFeePhase: (payload) => dispatch(getTransportFeePhase(payload))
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
    form: 'transportManagement',
    validate
  })(MyForm)
);
