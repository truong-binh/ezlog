import React from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import { Button, CardBody, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { getDataNormSetting } from 'actions/norm/NormSetting';
import { fetchSetupDialogColumnsFormulas } from 'actions/setupDialogFormularAction';
import { fetchNewestTruckingFee } from 'actions/truckingfee';
import { formatedNumber } from 'commons/formatedNumber';
import {
  formatNumberToReadableString,
  normalizeInputToReadableString,
  numberOf,
  valueOf
} from 'commons/MathUtils';
import { concatenateContCategory, convertMapToList } from 'commons/NormFormulaUtils';
import { isNull, retrieveFormValues } from 'commons/utils';
import {
  NORM_DEBOUNCE_TIME,
  OIL_NORM_KEY,
  OIL_NORM_SCREEN,
  TIME_SHOW_ALERT_MESS,
  TRANSPORT_FEE_KEY,
  TRANSPORT_FEE_SCREEN,
  TRUCKING_TYPE
} from 'const/common';
import httpClient from 'HttpClient';
import { Field, formValueSelector, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';

const TRACKING_CHANGED_FIELDS = [
  'TruckingFee',
  'TruckingFeeContract',
  'RentedTruckingFee',
  'RealBulkUnitPrice',
  'ContractBulkUnitPrice',
  'RentedBulkUnitPrice',
  'TicketFee',
  'MealAllowance',
  'LawFee',
  'TyreFee',
  'OtherFee'
];

const FORMAT_READABLE_FIELDS = [
  'TruckingFee',
  'TruckingFeeContract',
  'RealTransportFeePrice',
  'ContractTransportFeePrice'
];

class EditDetailTransportPlanCostManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = { price: '', priceRelity: '', isDisplayForm: false, loading: false, oilNormLoading: false };
    this.toast = null;
  }

  isObject(val) {
    if (val === null || val === undefined) {
      return false;
    }
    return typeof val === 'object';
  }

  isNull(val) {
    if (val === undefined || val === null || val === '') {
      return true;
    }
    return false;
  }

  toFloat(number) {
    const result = Number(parseFloat(number).toFixed(2));
    return !isNaN(result) ? result : null;
  }

  componentDidMount = () => {
    this.props.getDataNormSetting();
    this.props.fetchSetupDialogColumnsFormulas(OIL_NORM_SCREEN);
  };

  componentWillReceiveProps(nextProps) {
    if (this.props.newestFee !== nextProps.newestFee) {
      if (!isNull(nextProps.newestFee) && window.confirm(nextProps.alertMessage)) {
        TRACKING_CHANGED_FIELDS.forEach((field) => {
          this.props.change(field, nextProps.newestFee[field]);
        });
      }
    }
    this.calculatingNorm(nextProps);
  }

  calculatingNorm(nextProps) {
    const nextOilNorm = nextProps.formData.OilNorm;
    const nextRealTransportFeePrice = nextProps.formData.RealTransportFeePrice;
    const nextContractTransportFeePrice = nextProps.formData.ContractTransportFeePrice;
    const additionalOil = nextProps.formData.AdditionalOil ?? 0;

    const currentOilNorm = this.props.formData.OilNorm;
    const currentRealTransportFeePrice = this.props.formData.RealTransportFeePrice;

    const currentContractTransportFeePrice = this.props.formData.ContractTransportFeePrice;

    const oilNormIsChanged = nextOilNorm !== currentOilNorm;
    const realTransportFeePriceIsChanged = nextRealTransportFeePrice !== currentRealTransportFeePrice;
    const contractTransportFeePriceIsChanged = nextContractTransportFeePrice !== currentContractTransportFeePrice;

    if (oilNormIsChanged || realTransportFeePriceIsChanged || contractTransportFeePriceIsChanged) {
      const route = nextProps.formData;

      const consignment = nextProps.defaultValue.Consignment;
      const truckingTypeId = consignment.TruckingTypeId;
      const goodsCategoryId = consignment.GoodsCategoryId;
      const customerId = consignment.CustomerId;
      const length = consignment.Length;
      const width = consignment.Width;
      const height = consignment.Height;

      const tractorTrailerId = nextProps.truckingFee.TractorTrailerId;
      const packageQuantity = nextProps.truckingFee.PackageQuantity;
      const semiTrailerCategoryId = nextProps.truckingFee.SemiTrailer
        ? nextProps.truckingFee.SemiTrailer.SemiTrailerCategoryId
        : null;
      const isGoodConsolidation = nextProps.truckingFee.TractorFilter;

      const contCategory1 = nextProps.defaultValue.ContCategory1;
      const contCategory2 = nextProps.defaultValue.ContCategory2;
      const contCategory = concatenateContCategory(contCategory1, contCategory2);
      const deliveryWeight = nextProps.defaultValue.DeliveryWeight;
      const receiveWeight = nextProps.defaultValue.ReceiveWeight;
      const isDeliveryWeightCalculating = nextProps.defaultValue.IsDeliveryWeightCalculating;
      const weight = isDeliveryWeightCalculating ? deliveryWeight : receiveWeight;
      const weightPerPackage = packageQuantity === 0 ? 0 : weight / packageQuantity;
      const driverPlanTypeId = nextProps.truckingFee.DriverPlanTypeId;
      const HasRelocatedNewDestination = nextProps.defaultValue.HasRelocatedNewDestination;
      const params = {
        route,

        truckingTypeId,
        goodsCategoryId,
        customerId,
        length,
        width,
        height,

        tractorTrailerId,
        moocId: semiTrailerCategoryId,
        packageQuantity,
        isGoodConsolidation,

        contCategory,
        deliveryWeight,
        receiveWeight,
        isDeliveryWeightCalculating,
        weight,
        weightPerPackage,
        driverPlanTypeId,
        HasRelocatedNewDestination
      };
      // Debounce processing for wait = 300ms START
      clearTimeout(this.timeout);
      this.timeout = setTimeout(() => {
        this.calculatingOilNorm(params, { OilNorm: nextOilNorm, AdditionalOil: additionalOil });
        this.calculatingTruckingFee(params, {
          RealTransportFeePrice: valueOf(nextRealTransportFeePrice),
          ContractTransportFeePrice: valueOf(nextContractTransportFeePrice)
        });
      }, NORM_DEBOUNCE_TIME);
      // Debounce processing for wait = 300ms END
    }
  }

  calculatingTruckingFee(params, truckingFee) {
    this.setState({ oilNormLoading: true });

    const calFunction = this.props.functions[TRANSPORT_FEE_KEY];
    const settingField = this.props.settingFields[TRANSPORT_FEE_SCREEN];

    const { route } = params;
    const startingPointId = route.StartingPointId;
    const destinationId = route.DestinationId;
    const isLoad = route.IsLoad;
    const distance = route.Distance;
    const inputParams = {
      ...params,
      startingPointId,
      destinationId,
      isLoad,
      distance
    };
    return calFunction
      ? calFunction(inputParams, truckingFee)(httpClient, { convertMapToList, settingField, TRUCKING_TYPE })
          .then((res) => {
            Object.keys(res).forEach((field) => {
              let fieldVal = res[field];
              if (FORMAT_READABLE_FIELDS.includes(field)) {
                fieldVal = formatNumberToReadableString(res[field]);
              }
              route[field] = fieldVal;
            });
            return route;
          })
          .finally(() => {
            const FIELDS_CHANGED = [
              'RealTransportFeePrice',
              'ContractTransportFeePrice',
              'TruckingFee',
              'ContractTruckingFee'
            ];
            this.updateFieldValue(route, FIELDS_CHANGED);
            this.setState({ oilNormLoading: false });
          })
      : null;
  }
  updateFieldValue(route, fields) {
    fields.forEach((field) => {
      const fieldVal = route[field];
      this.props.change(field, fieldVal);
    });
  }

  calculatingOilNorm(params, oilNorm) {
    this.setState({ oilNormLoading: true });

    const calFunction = this.props.functions[OIL_NORM_KEY];
    const settingField = this.props.settingFields[OIL_NORM_SCREEN];

    const { route } = params;
    const startingPointId = route.StartingPointId;
    const destinationId = route.DestinationId;
    const isLoad = route.IsLoad;
    const distance = route.Distance;
    const inputParams = {
      ...params,
      startingPointId,
      destinationId,
      isLoad,
      distance
    };
    return calFunction
      ? calFunction(inputParams, oilNorm)(httpClient, { convertMapToList, settingField })
          .then((res) => {
            // console.log('Calculating oil result', route, res);
            Object.keys(res).forEach((field) => {
              let fieldVal = res[field];
              if (FORMAT_READABLE_FIELDS.includes(field)) {
                fieldVal = formatNumberToReadableString(res[field]);
              }
              route[field] = fieldVal;
            });
            return route;
          })
          .finally(() => {
            const FIELDS_CHANGED = ['OilNorm', 'AdditionalOil'];
            this.updateFieldValue(route, FIELDS_CHANGED);
            this.setState({ oilNormLoading: false });
          })
      : null;
  }

  calWeight(IsDeliveryWeightCalculating) {
    let weight = this.props.ReceiveWeight;
    if (IsDeliveryWeightCalculating) {
      weight = this.props.DeliveryWeight;
    }
    return weight;
  }

  // onChangeRealBulkUnitPrice(e) {
  //   let value = e.target.value;
  //   value = this.toFloat((value + '').replaceAll(',', ''));

  //   const weight = this.calWeight(this.props.IsDeliveryWeightCalculating);
  //   this.props.change('TruckingFee', value * weight);
  // }
  // onChangeContractBulkUnitPrice(e) {
  //   let value = e.target.value;
  //   value = this.toFloat((value + '').replaceAll(',', ''));
  //   const weight = this.calWeight(this.props.IsDeliveryWeightCalculating);
  //   this.props.change('TruckingFeeContract', value * weight);
  // }
  onChangeRentedBulkUnitPrice(e) {
    let value = e.target.value;
    value = this.toFloat((value + '').replaceAll(',', ''));
    const weight = this.calWeight(this.props.IsDeliveryWeightCalculating);
    this.props.change('RentedTruckingFee', value * weight);
  }
  updateTravelAllowance(e, fieldName) {
    let newValue = e.target.value;
    newValue = this.toFloat((newValue + '').replaceAll(',', ''));
    const TicketFee = this.toFloat((this.props.TicketFee + '').replaceAll(',', ''));
    const MealAllowance = this.toFloat((this.props.MealAllowance + '').replaceAll(',', ''));
    const TyreFee = this.toFloat((this.props.TyreFee + '').replaceAll(',', ''));
    const OtherFee = this.toFloat((this.props.OtherFee + '').replaceAll(',', ''));
    const LawFee = this.toFloat((this.props.LawFee + '').replaceAll(',', ''));
    const oldValue = this.toFloat((this.props[fieldName] + '').replaceAll(',', ''));
    let TravelAllowanceFee = TicketFee + MealAllowance + TyreFee + LawFee + OtherFee;
    TravelAllowanceFee = TravelAllowanceFee - oldValue + newValue;
    this.props.change('TravelAllowance', TravelAllowanceFee);
  }

  getContCategoryField(field, subField, getField) {
    const contSerialNo = this.props.truckingFee[field];
    const subContSerialNo = this.props.truckingFee[subField];
    let result = null;
    if (!isNull(contSerialNo)) {
      result = contSerialNo.ContCategory[getField];
    } else if (!isNull(subContSerialNo)) {
      result = subContSerialNo.ContCategory[getField];
    }
    return result;
  }

  toastSuccess = () => {
    if (this.toast) {
      toast.dismiss(this.toast);
    }
    this.toast = toast.info(this.props.alertMessage, {
      containerId: 'notificationToast',
      autoClose: TIME_SHOW_ALERT_MESS
    });
  };

  toastError = () => {
    if (this.toast) {
      toast.dismiss(this.toast);
    }
    this.toast = toast.error(this.props.alertMessage, {
      containerId: 'notificationToast',
      autoClose: TIME_SHOW_ALERT_MESS
    });
  };

  render = () => {
    const { invalid, pristine, submitting, onCloseModal, onSubmitEdit, defaultValue } = this.props;
    const truckingTypeId =
      defaultValue && defaultValue.Consignment && !isNull(defaultValue.Consignment.TruckingTypeId)
        ? defaultValue.Consignment.TruckingTypeId
        : null;
    const isBulk = truckingTypeId === TRUCKING_TYPE.BULK;
    return (
      <div>
        <ToastContainer containerId={'notificationToast'} position={toast.POSITION.TOP_CENTER} />
        <CardBody>
          <Form id="form-create-driver" onSubmit={this.props.handleSubmit(onSubmitEdit)}>
            <Row form>
              <Col md={4}>
                <FormGroup>
                  <Label for="TruckingFee">Giá cước vận chuyển thực thu </Label>
                  <Field
                    type="text"
                    name="TruckingFee"
                    component={renderField}
                    label="Nhập giá cước vận chuyển thực thu"
                    format={(value) => formatedNumber(value)}
                    disabled={true}
                  />{' '}
                </FormGroup>{' '}
              </Col>{' '}
              <Col md={4}>
                <FormGroup>
                  <Label for="TruckingFeeContract">Giá cước vận chuyển hợp đồng </Label>
                  <Field
                    type="text"
                    name="TruckingFeeContract"
                    component={renderField}
                    label="Nhập giá cước vận chuyển hợp đồng"
                    format={(value) => formatedNumber(value)}
                    disabled={true}
                  />{' '}
                </FormGroup>{' '}
              </Col>{' '}
              <Col md={4}>
                <FormGroup>
                  <Label for="RentedTruckingFee">Giá cước thuê ngoài </Label>
                  <Field
                    type="text"
                    name="RentedTruckingFee"
                    component={renderField}
                    label="Nhập giá cước thuê ngoài"
                    format={(value) => formatedNumber(value)}
                    disabled={isBulk}
                  />{' '}
                </FormGroup>{' '}
              </Col>{' '}
            </Row>
            <Row form>
              <Col>
                <FormGroup>
                  <Label for="RealBulkUnitPrice">Đơn giá thực thu</Label>
                  <Field
                    type="text"
                    name="RealTransportFeePrice"
                    component={renderField}
                    label="Nhập đơn giá thực thu"
                    normalize={(value) => normalizeInputToReadableString(value)}
                    // format={(value) => formatedNumber(value)}
                    // onChange={(e) => this.onChangeRealBulkUnitPrice(e)}
                  />{' '}
                </FormGroup>{' '}
              </Col>{' '}
              <Col>
                <FormGroup>
                  <Label for="ContractBulkUnitPrice">Đơn giá hợp đồng</Label>
                  <Field
                    type="text"
                    name="ContractTransportFeePrice"
                    component={renderField}
                    label="Nhập đơn giá hợp đồng"
                    normalize={(value) => normalizeInputToReadableString(value)}
                    // format={(value) => formatedNumber(value)}
                    // onChange={(e) => this.onChangeContractBulkUnitPrice(e)}
                  />{' '}
                </FormGroup>{' '}
              </Col>{' '}
              {!this.props.isCont && (
                <Col>
                  <FormGroup>
                    <Label for="RentedBulkUnitPrice">Đơn giá thuê ngoài</Label>
                    <Field
                      type="text"
                      name="RentedBulkUnitPrice"
                      component={renderField}
                      label="Nhập đơn giá thuê ngoài"
                      format={(value) => formatedNumber(value)}
                      onChange={(e) => this.onChangeRentedBulkUnitPrice(e)}
                      disabled={!isBulk}
                    />{' '}
                  </FormGroup>{' '}
                </Col>
              )}
            </Row>
            <Row form>
              <Col>
                <FormGroup>
                  <Label for="OilNorm">Định mức dầu</Label>
                  <Field
                    name="OilNorm"
                    type="number"
                    component={renderField}
                    label="Nhập định mức dầu"
                    normalize={(value) => numberOf(value)}
                  />
                </FormGroup>{' '}
              </Col>
              <Col>
                <FormGroup>
                  <Label for="StandardOil">Định mức dầu (lít)</Label>
                  <Field name="StandardOil" type="number" component={renderField} label="Nhập định mức dầu" disabled />
                </FormGroup>{' '}
              </Col>
            </Row>
            <Row form>
              <Col md={6}>
                <FormGroup>
                  <Label for="TicketFee">Tiền vé</Label>
                  <Field
                    name="TicketFee"
                    type="text"
                    component={renderField}
                    label="Nhập tiền vé"
                    format={(value) => formatedNumber(value)}
                    onChange={(e) => this.updateTravelAllowance(e, 'TicketFee')}
                  />{' '}
                </FormGroup>{' '}
              </Col>{' '}
              <Col md={6}>
                <FormGroup>
                  <Label for="MealAllowance">Tiền ăn</Label>
                  <Field
                    name="MealAllowance"
                    type="text"
                    component={renderField}
                    label="Nhập tiền ăn"
                    format={(value) => formatedNumber(value)}
                    onChange={(e) => this.updateTravelAllowance(e, 'MealAllowance')}
                  />{' '}
                </FormGroup>{' '}
              </Col>{' '}
            </Row>
            <Row form>
              <Col md={6}>
                <FormGroup>
                  <Label for="LawFee">Tiền làm luật</Label>
                  <Field
                    name="LawFee"
                    type="text"
                    component={renderField}
                    label="Nhập tiền làm luật"
                    format={(value) => formatedNumber(value)}
                    onChange={(e) => this.updateTravelAllowance(e, 'LawFee')}
                  />
                </FormGroup>
              </Col>
              <Col md={6}>
                <FormGroup>
                  <Label for="TyreFee">Chi phí phát sinh</Label>
                  <Field
                    name="TyreFee"
                    type="text"
                    component={renderField}
                    label="Nhập chi phí phát sinh"
                    format={(value) => formatedNumber(value)}
                    onChange={(e) => this.updateTravelAllowance(e, 'TyreFee')}
                  />
                </FormGroup>
              </Col>
            </Row>
            <Row form>
              <Col md={6}>
                <FormGroup>
                  <Label for="OtherFee">Chi phí khác</Label>
                  <Field
                    name="OtherFee"
                    type="text"
                    component={renderField}
                    label="Nhập chi phí khác"
                    format={(value) => formatedNumber(value)}
                    onChange={(e) => this.updateTravelAllowance(e, 'OtherFee')}
                  />
                </FormGroup>
              </Col>
              <Col md={6}>
                <FormGroup>
                  <Label for="TravelAllowance">Tiền đường</Label>
                  <Field
                    name="TravelAllowance"
                    type="text"
                    component={renderField}
                    // label="Nhập tiền đường"
                    format={(value) => formatedNumber(value)}
                    disabled={true}
                  />
                </FormGroup>
              </Col>
            </Row>
            {/* <Row form>
							<Col>
								<FormGroup>
									<Label style={{display: 'inline-flex'}}>
										<Field
										idName='IsSaveToCommonInfo'
										type="checkbox"
										name="IsSaveToCommonInfo"
										component={renderCheckboxField}
										></Field>Lưu vào thông tin chung
									</Label>
								</FormGroup>
							</Col>
						</Row> */}
            <Row>
              <Col>
                <FormGroup>
                  <Label for="Note">Ghi chú</Label>
                  <Field name="Note" type="textarea" component={renderField} label="Nhập ghi chú" />
                </FormGroup>
              </Col>
            </Row>
            {/* footer */}
            <Button
              className="float-right mt-2"
              color="success"
              type="submit"
              disabled={invalid || submitting || pristine}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            <Button className="float-right  mt-2" color="secondary" onClick={() => onCloseModal()}>
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
          </Form>
        </CardBody>
      </div>
    );
  };
}

const mapStateToProps = (state, props) => {
  const selector = formValueSelector('EditDetailTransportPlanCostManagement');
  const TicketFee = selector(state, 'TicketFee');
  const MealAllowance = selector(state, 'MealAllowance');
  const LawFee = selector(state, 'LawFee');
  const TyreFee = selector(state, 'TyreFee');
  const OtherFee = selector(state, 'OtherFee');
  let TravelAllowanceFee =
    parseFloat(TicketFee) + parseFloat(MealAllowance) + parseFloat(TyreFee) + parseFloat(LawFee) + parseFloat(OtherFee);
  TravelAllowanceFee = TravelAllowanceFee.toFixed(2);
  const ReceiveWeight =
    props.defaultValue && props.defaultValue.ReceiveWeight ? props.defaultValue.ReceiveWeight : null;
  const DeliveryWeight =
    props.defaultValue && props.defaultValue.DeliveryWeight ? props.defaultValue.DeliveryWeight : null;
  const isCont =
    props.defaultValue &&
    props.defaultValue.Consignment &&
    props.defaultValue.Consignment.TruckingType &&
    props.defaultValue.Consignment.TruckingType.Id === 2
      ? true
      : false;
  const IsDeliveryWeightCalculating =
    props.defaultValue && props.defaultValue.IsDeliveryWeightCalculating
      ? props.defaultValue.IsDeliveryWeightCalculating
      : null;
  const formData = retrieveFormValues(state, 'EditDetailTransportPlanCostManagement');
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue
    },
    isCont: isCont,
    ReceiveWeight: ReceiveWeight,
    DeliveryWeight: DeliveryWeight,
    IsDeliveryWeightCalculating: IsDeliveryWeightCalculating,
    TicketFee,
    MealAllowance,
    LawFee,
    TyreFee,
    OtherFee,
    alertMessage: state.truckingFeeStore.alertMessage,
    newestFee: state.truckingFeeStore.newestFee,
    formData,
    formulas: state.normSettingStore.formulas,
    functions: state.normSettingStore.functions,
    settingFields: state.setupDialogFormularStore.settingFields
  };
};

export default connect(mapStateToProps, {
  fetchNewestTruckingFee,
  getDataNormSetting,
  fetchSetupDialogColumnsFormulas
})(
  reduxForm({
    form: 'EditDetailTransportPlanCostManagement'
  })(EditDetailTransportPlanCostManagement)
);
