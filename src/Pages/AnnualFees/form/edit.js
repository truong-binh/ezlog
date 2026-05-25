import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetAllMoocs } from 'actions';
import { actionGetAllFees } from 'actions/feeCategoriesActions';
import { getAllProvider } from 'actions/report/annualFees';
import { getInteralVehicles } from 'actions/vehicleInfoManagementActions';
import { convertToNumber, formatedNumber } from 'commons/formatedNumber';
import { formatNumberToReadableString, normalizeInputToReadableString, numberOf } from 'commons/MathUtils';
import { getValue, normalizeToOptions } from 'commons/SelectUtils';
import {
  addMonthToDate,
  getFirstAndLastDateOnMonth,
  isNull,
  monthDiff,
  parseDateToStringSearch,
  removeDateFromDate,
  retrieveFormValues,
  sliceDate
} from 'commons/utils';
import { fommatCurrency } from 'commons/ValidateEditable';
import { checkValueSelect, maxLength, maxValue, minValue, required } from 'commons/ValidateType';
import { validateField } from 'commons/ValidateUtils';
import {
  ANNUAL_COMMON_FEE_IDS,
  ANNUAL_FEE_TYPE,
  BTN_SAVE_AND_CONTINUE,
  CUSTOMER_TYPE,
  STATUS_TYPE_ANNUAL_FEE
} from 'const/common';
import moment from 'moment';
import { Field, formValueSelector, reduxForm } from 'redux-form';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import SelectInput from 'views/CustomInput/SelectInput';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

const max100 = maxLength(100);
const max18 = maxLength(18);

const percentCheck = (value) => {
  return numberOf(value) > 100 ? `Số nhập vào không được lớn hơn 100` : undefined;
};
const maxValue150 = maxValue(150);
const minValue0 = minValue(1);
class MyFormCreateUpdate extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      isRequiredCar: true
    };
  }

  componentDidMount() {
    Promise.allSettled([
      this.props.getInteralVehicles(),
      this.props.getAllFees(),
      this.props.getAllProvider(CUSTOMER_TYPE.CHARGE_PROVIDER),
      this.props.getAllMoocs()
    ]).finally(() => {
      this.setState({ loading: false });
    });

    if (this.props.modalStatus === 'edit') {
      const { EffectiveDate, FeeCategoryId = 0 } = this.props.defaultValue;
      const isSelectedCommonFee = ANNUAL_COMMON_FEE_IDS.includes(FeeCategoryId);
      // const isChangeActive = IsActive && moment(ExpireDate) < moment();
      clearTimeout(this.timeout);
      this.timeout = setTimeout(() => {
        this.calculateTotalDiff(EffectiveDate, 'effectiveDate');
      }, 1000);
      // if (isChangeActive) {
      //   this.props.change('IsActive', false);
      // }
      this.setState({ isRequiredCar: isSelectedCommonFee ? false : true });
    }
  }

  onChangeFeeCategory = (item) => {
    if (item) {
      const isCommonFee = ANNUAL_COMMON_FEE_IDS.includes(getValue(item));
      const { label } = item;
      this.props.change('FeeName', label);
      if (isCommonFee) {
        this.setState({ isRequiredCar: false });
        this.props.change('TractorTrailerId', null);
        this.props.change('SemiTrailerId', null);
      } else {
        this.setState({ isRequiredCar: true });
      }
    } else {
      this.setState({ isRequiredCar: true });
    }
  };

  onChangeExpireDate(value) {
    const { IsActive } = this.props.formData;
    const ExpireDate = value.target.value;
    const isActive = IsActive && moment(ExpireDate) >= moment();
    this.props.change('IsActive', isActive);
  }

  calculateExpireDate = (value) => {
    const { IsActive } = this.props.formData;
    //update ExpireDate
    const date = new Date();
    const ExpireDate = new Date(date.setMonth(date.getMonth() + convertToNumber(value)));
    const momentExpiredDate = moment(ExpireDate);
    const isActive = IsActive && momentExpiredDate >= moment();
    this.props.change('ExpireDate', momentExpiredDate.format('yyyy-MM-DD'));
    //update IsActive
    this.props.change('IsActive', isActive);
  };

  async updateMoney(field, value) {
    // update state redux form
    await this.props.change(field, value);

    //destructing and format string to number
    const { CarInsuranceValue, ChargeLevel, Quantity, InsuranceValue } = this.props.formData;
    // const RateNumber = numberOf(ParticipationRate);
    const levelNumber = numberOf(ChargeLevel);
    const CarInsuranceValueNumber = convertToNumber(CarInsuranceValue);
    const InsuranceValueNumber = convertToNumber(InsuranceValue);

    //calculate ParticipationRate
    const ParticipationRate = Math.round((InsuranceValueNumber / CarInsuranceValueNumber) * 10000) / 100;
    const ParticipationRateUpdate = CarInsuranceValueNumber ? ParticipationRate + '%' : '';
    await this.props.change('ParticipationRate', ParticipationRateUpdate);

    //unitprice calculation and update to state
    const calUnitPrice = InsuranceValueNumber * (levelNumber / 100);
    const formatPrice = Math.round(calUnitPrice / 1000) * 1000;
    await this.props.change('UnitPrice', formatedNumber(formatPrice));

    // totalamount calculation and update so state
    const calTotalAmount = formatPrice * Quantity;
    const formatTotalAmount = Math.round(calTotalAmount / 1000) * 1000;
    await this.props.change('TotalAmount', formatTotalAmount);

    //update Depreciation
    const { TotalAmount, Expire } = this.props.formData;
    if (Expire) {
      const Depreciation1 = TotalAmount / Expire;
      const formatDepreciation = Math.round(Depreciation1 / 1000) * 1000;
      this.props.change('Depreciation', formatDepreciation);
    }
  }

  async updateTotalAmount(field, value) {
    //update state redux form
    await this.props.change(field, value);

    //detructing
    const { UnitPrice, Quantity, Expire } = this.props.formData;

    //update date
    if (field === 'Expire') {
      this.calculateExpireDate(Expire);
    }

    //update totalamount
    const calTotalAmount = convertToNumber(UnitPrice) * Quantity;
    await this.props.change('TotalAmount', calTotalAmount);

    //update depreciation
    if (Expire) {
      const Depreciation1 = calTotalAmount / Expire;
      const formatDep = Math.round(Depreciation1);
      this.props.change('Depreciation', formatDep);
    }
  }

  changeValuesForm(field, values) {
    this.props.change(field, values);
  }

  getDataForm(value, fieldName) {
    const { EffectiveDate, UnitPrice, Expire, Depreciation, FirstMonthDepreciation } = this.props?.formData;
    let values = {
      effectiveDate: EffectiveDate,
      unitPrice: convertToNumber(UnitPrice),
      expire: parseInt(Expire),
      depreciation: convertToNumber(Depreciation),
      firstMonthDepreciation: convertToNumber(FirstMonthDepreciation)
    };
    Object.keys(values).forEach((field) => {
      if (field === fieldName) {
        values[field] = value;
      }
    });
    return values;
  }

  calculateTotalDiff(value, fieldName) {
    let diffValues = null;
    const values = this.getDataForm(value, fieldName);
    const { effectiveDate, unitPrice, depreciation, firstMonthDepreciation } = values;
    const initDate = new Date();
    const initEffectiveDate = new Date(effectiveDate);

    // TODO: check effectiveDate
    if (initDate.getTime() < initEffectiveDate.getTime()) {
      diffValues = convertToNumber(unitPrice);
    } else {
      const monthDiffNum = monthDiff(initEffectiveDate, initDate);
      
      if (monthDiffNum === 1) {
        diffValues = parseInt(convertToNumber(unitPrice) - convertToNumber(firstMonthDepreciation));
      } else {
        const totalDepreciationFromSecondMonth1 = parseInt(convertToNumber(depreciation) * (monthDiffNum - 1));
        const totalDepreciationFromSecondMonth = 0
        this.changeValuesForm('totalDepreciationFromSecondMonth', fommatCurrency(totalDepreciationFromSecondMonth1 <= 0 ? 0 : totalDepreciationFromSecondMonth1));
        diffValues = parseInt(
          convertToNumber(unitPrice) - convertToNumber(firstMonthDepreciation) - totalDepreciationFromSecondMonth
        );
        //console.log('monthDiffNum1',diffValues,totalDepreciationFromSecondMonth);
      }
      console.log('monthDiffNum',diffValues);
    }
    this.changeValuesForm('Diff', fommatCurrency(diffValues <= 0 ? 0 : diffValues));
    // if (diffValues <= 0 && unitPrice) {
    //   this.changeValuesForm('IsActive', false);
    // }
  }

  calculateDepreciationFirstMonth(effectiveDate, total, expireNumber, depreciation) {
    const initDate = new Date(effectiveDate);
    const dayOfEffectiveDate = initDate.getDate();
    const lastDateOfMonthEffectiveDate = getFirstAndLastDateOnMonth(effectiveDate).lastDay;
    const dayOfLastDate = new Date(lastDateOfMonthEffectiveDate).getDate();
    const dateFromEffectiveDateToLastDate = dayOfLastDate - dayOfEffectiveDate;
    const percent = dateFromEffectiveDateToLastDate / dayOfLastDate;
    const depreciationPerMonth = depreciation ? depreciation : parseInt(total / expireNumber);
    const depreciationFirstMonth =
      dayOfEffectiveDate === 1 ? depreciationPerMonth : parseInt(depreciationPerMonth * percent);
    this.changeValuesForm('FirstMonthDepreciation', fommatCurrency(depreciationFirstMonth));
  }

  calculateDepreciationPerMonth(expire, total) {
    const values = total / expire;
    const result = parseInt(values);
    this.changeValuesForm('Depreciation', fommatCurrency(result));
  }

  findExpireDate(date, month) {
    const toDate = addMonthToDate(date, month);
    const expireDate = removeDateFromDate(toDate, 1);
    this.changeValuesForm('ExpireDate', parseDateToStringSearch(expireDate));
  }

  onChangeEffectiveDate(item) {
    const expire = this?.props?.formData?.Expire ?? 0;
    const value = item.target.value;
    const unitPrice = this?.props?.formData?.UnitPrice ?? 0;

    this.findExpireDate(value, parseInt(expire));
    this.calculateDepreciationFirstMonth(value, convertToNumber(unitPrice), parseInt(expire));
    clearTimeout(this.timeout);
    this.timeout = setTimeout(() => {
      this.calculateTotalDiff(value, 'effectiveDate');
    }, 1000);
  }

  changeExpireValues(item) {
    const purchaseDate = this?.props?.formData?.EffectiveDate ?? 0;
    const unitPrice = this?.props?.formData?.UnitPrice ?? 0;
    const value = item.target.value;
    this.findExpireDate(purchaseDate, parseInt(value));
    this.calculateDepreciationPerMonth(parseInt(value) ?? 0, convertToNumber(unitPrice));
    this.calculateDepreciationFirstMonth(purchaseDate, convertToNumber(unitPrice), parseInt(value));
    clearTimeout(this.timeout);
    this.timeout = setTimeout(() => {
      this.calculateTotalDiff(value, 'expire');
    }, 1000);
  }

  changeUnitPrice(item) {
    const value = item.target.value ?? 0;
    const expire = this?.props?.formData?.Expire ?? 0;
    const purchaseDate = this?.props?.formData?.EffectiveDate ?? 0;
    this.calculateDepreciationPerMonth(parseInt(expire), convertToNumber(value));
    this.calculateDepreciationFirstMonth(purchaseDate, convertToNumber(value), parseInt(expire));
    clearTimeout(this.timeout);
    this.timeout = setTimeout(() => {
      this.calculateTotalDiff(value, 'unitPrice');
    }, 1000);
  }

  changeDepreciation(item) {
    const value = item.target.value ?? 0;
    const purchaseDate = this?.props?.formData?.EffectiveDate ?? 0;
    const expire = this?.props?.formData?.Expire ?? 0;
    const unitPrice = this?.props?.formData?.UnitPrice ?? 0;

    this.calculateDepreciationFirstMonth(
      purchaseDate,
      convertToNumber(unitPrice),
      parseInt(expire),
      convertToNumber(value)
    );
    clearTimeout(this.timeout);
    this.timeout = setTimeout(() => {
      this.calculateTotalDiff(value, 'depreciation');
    }, 1000);
  }

  changeFirstMonthDepreciation(item) {
    const value = item.target.value ?? 0;
    this.calculateTotalDiff(value, 'firstMonthDepreciation');
  }

  onHandleSubmit = (values, saveAndContinue) => {
    this.setState({ loading: true });
    this.props.onHandleSubmit(values, saveAndContinue).finally(() => {
      this.setState({ loading: false });
    });
  };
  render() {
    const { pristine, submitting, handleCloseModal, formData, invalid } = this.props;
    const typeIsBaoHiemVatChat =
      formData?.FeeCategoryId?.Id === ANNUAL_FEE_TYPE.BAO_HIEM_VAT_CHAT ||
      formData.FeeCategoryId === ANNUAL_FEE_TYPE.BAO_HIEM_VAT_CHAT;
    const { isRequiredCar } = this.state;
    const { FeeCategoryId = 0 } = formData;
    const isSelectedCommonFee = ANNUAL_COMMON_FEE_IDS.includes(FeeCategoryId);
    return (
      <OverlayWrapper active={this.state.loading || this.props.loading}>
        <Form onSubmit={this.props.handleSubmit((values) => this.onHandleSubmit(values))}>
          <Row>
            <Col>
              <FormGroup>
                <Label for="FeeCategoryId">
                  Nhóm phí <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  type="select"
                  name="FeeCategoryId"
                  options={this.props.listFee.map((item) => {
                    return {
                      ...item,
                      label: item.Name,
                      value: item.Id
                    };
                  })}
                  component={SearchableSelectInput}
                  validate={checkValueSelect}
                  placeholder="Chọn loại phí"
                  onChange={this.onChangeFeeCategory}
                ></Field>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="FeeName">
                  Tên phí <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  type="text"
                  name="FeeName"
                  component={renderField}
                  validate={required}
                  label="Nhập tên phí"
                ></Field>
              </FormGroup>
            </Col>
            {'  '}
            <Col>
              <FormGroup>
                <Label for="CustomerId">Nhà cung cấp</Label>

                <Field
                  type="select"
                  name="CustomerId"
                  options={(this.props.listProvider || []).map((item) => {
                    return {
                      ...item,
                      label: item.CustomerName,
                      value: item.Id
                    };
                  })}
                  component={SearchableSelectInput}
                  placeholder="Chọn nhà cung cấp"
                ></Field>
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="TractorTrailerId">
                  Số xe {!isSelectedCommonFee && isRequiredCar && <span style={{ color: 'red' }}>*</span>}
                </Label>
                <Field
                  type="select"
                  name="TractorTrailerId"
                  options={this.props.listAllCar.map((item) => {
                    return {
                      ...item,
                      label: `${item.PrePlateNo} - ${item.PlateNo}`,
                      value: item.Id
                    };
                  })}
                  component={SearchableSelectInput}
                  validate={isRequiredCar ? checkValueSelect : null}
                  placeholder="Chọn xe"
                  disabled={isSelectedCommonFee || !isRequiredCar}
                ></Field>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="SemiTrailerId ">Số mooc</Label>
                <Field
                  type="select"
                  name="SemiTrailerId"
                  options={this.props.moocs}
                  component={SearchableSelectInput}
                  // validate={checkValueSelect}
                  placeholder="Chọn số mooc"
                  disabled={!isRequiredCar}
                ></Field>
              </FormGroup>
            </Col>
          </Row>
          <Row>
            {typeIsBaoHiemVatChat ? (
              <>
                <Col>
                  <FormGroup>
                    <Label for="CarInsuranceValue">
                      Bảo hiểm định giá xe (VNĐ) <span style={{ color: 'red' }}>*</span>
                    </Label>
                    <Field
                      name="CarInsuranceValue"
                      type="text"
                      component={renderField}
                      validate={[max18, required]}
                      label="Nhập vào giá trị xe mua bảo hiểm"
                      onChange={(e) => this.updateMoney('CarInsuranceValue', e.target.value)}
                      normalize={(value) => formatedNumber(value)}
                      // format={formatedNumber}
                      // parse={convertToNumber}
                    />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="InsuranceValue">
                      Giá trị mua bảo hiểm (VNĐ) <span style={{ color: 'red' }}>*</span>
                    </Label>
                    <Field
                      name="InsuranceValue"
                      type="text"
                      component={renderField}
                      validate={[max18, required]}
                      label="Nhập vào giá trị mua bảo hiểm"
                      onChange={(e) => this.updateMoney('InsuranceValue', e.target.value)}
                      normalize={(value) => formatedNumber(value)}
                      // format={formatedNumber}
                      // parse={convertToNumber}
                    />
                  </FormGroup>
                </Col>
              </>
            ) : null}
          </Row>
          {typeIsBaoHiemVatChat ? (
            <Row>
              <Col>
                <FormGroup>
                  <Label for="ParticipationRate">
                    Tỉ lệ tham gia bảo hiểm (%) <span style={{ color: 'red' }}>*</span>
                  </Label>
                  <Field
                    name="ParticipationRate"
                    type="text"
                    component={renderField}
                    // validate={[percentCheck, required]}
                    label="Nhập vào tỉ lệ tham gia"
                    // onChange={(e) => this.updateMoney('ParticipationRate', e.target.value)}
                    // normalize={normalizeInputToReadableString}
                    disabled={true}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="ChargeLevel">
                    Mức phí (%) <span style={{ color: 'red' }}>*</span>
                  </Label>
                  <Field
                    name="ChargeLevel"
                    type="text"
                    component={renderField}
                    validate={[percentCheck, required]}
                    label="Nhập vào mức phí"
                    onChange={(e) => this.updateMoney('ChargeLevel', e.target.value)}
                    normalize={normalizeInputToReadableString}
                  />
                </FormGroup>
              </Col>
            </Row>
          ) : null}

          <Row>
            <Col>
              <FormGroup>
                <Label for="EffectiveDate">
                  Ngày mua <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  type="date"
                  name="EffectiveDate"
                  component={renderField}
                  placeholder="Ngày mua"
                  validate={[required]}
                  onChange={(value) => this.onChangeEffectiveDate(value)}
                ></Field>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="Expire">
                  Thời hạn khấu hao (Tháng) <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  name="Expire"
                  type="number"
                  component={renderField}
                  validate={[required, maxValue150, minValue0]}
                  label="Nhập vào thời hạn"
                  onChange={(e) => this.changeExpireValues(e)}
                  // format={numberOf}
                  // parse={numberOf}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="ExpireDate">
                  Ngày hết hạn <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  type="date"
                  name="ExpireDate"
                  options={this.state.routers}
                  component={renderField}
                  placeholder="Ngày hết hạn"
                  validate={[required]}
                  // onChange={(value) => this.onChangeExpireDate(value)}
                ></Field>
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="UnitPrice">
                  Giá trị (VNĐ) <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  name="UnitPrice"
                  type="text"
                  component={renderField}
                  validate={[max18, required]}
                  label="Nhập vào giá trị"
                  normalize={(value) => convertToNumber(value)}
                  onChange={(e) => this.changeUnitPrice(e)}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="Depreciation">
                  Khấu hao hàng tháng (VNĐ) <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  name="Depreciation"
                  type="text"
                  component={renderField}
                  validate={[max18, required]}
                  label="Nhập vào đơn giá"
                  onChange={(e) => this.changeDepreciation(e)}
                  normalize={(value) => convertToNumber(value)}
                  // format={formatedNumber}
                  // parse={convertToNumber}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="FirstMonthDepreciation">
                  Khấu hao tháng đầu (VNĐ) <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  name="FirstMonthDepreciation"
                  type="text"
                  component={renderField}
                  validate={[max18, required]}
                  label="Nhập vào đơn giá"
                  onChange={(e) => this.changeFirstMonthDepreciation(e)}
                  normalize={(value) => convertToNumber(value)}
                  // format={formatedNumber}
                  // parse={convertToNumber}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="Diff">Còn lại (VNĐ)</Label>
                <Field
                  name="Diff"
                  type="text"
                  component={renderField}
                  validate={[max18]}
                  label=""
                  normalize={(value) => convertToNumber(value)}
                  disabled
                />
              </FormGroup>
            </Col>
            <Col className="col-6">
              <FormGroup>
                <Label for="IsActive">
                  Trạng thái <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  type="select"
                  name="IsActive"
                  options={STATUS_TYPE_ANNUAL_FEE}
                  component={SelectInput}
                  validate={checkValueSelect}
                  placeholder="Chọn trạng thái"
                  // isDisable={true}
                ></Field>
              </FormGroup>
            </Col>
          </Row>

          <Row>
            <Col>
              <FormGroup>
                <Label for="Note">Ghi chú</Label>
                <Field
                  name="Note"
                  type="textarea"
                  component={renderField}
                  validate={[max100]}
                  label="Nhập vào ghi chú"
                />
              </FormGroup>
            </Col>
          </Row>

          <Button
            className="float-right mt-2 ml-3"
            color="success"
            type="submit"
            disabled={submitting || pristine || invalid}
          >
            <i className="fa fa-save"> </i>&nbsp; Lưu
          </Button>
          <Button
            className="float-right mt-2 ml-3"
            color="success"
            disabled={submitting || pristine || invalid}
            onClick={this.props.handleSubmit((values) => this.onHandleSubmit(values, BTN_SAVE_AND_CONTINUE))}
          >
            <i className="fa fa-save"> </i>&nbsp; Lưu và tiếp tục
          </Button>
          <Button className="float-right mt-2" color="secondary" onClick={() => handleCloseModal()}>
            <i className="fa fa-times"> </i>&nbsp; Đóng
          </Button>
        </Form>
      </OverlayWrapper>
    );
  }
}
const selector = formValueSelector('updateAnnualFees');

function getExpire(props) {
  const defaultValue = props.defaultValue;
  const isEdit = !isNull(defaultValue?.Id);
  const Expire = defaultValue?.Expire ?? 1;
  let result = null;
  if (isEdit) {
    result = Expire;
  } else {
    result = 1;
  }
  return result;
}

function initExpireDate() {
  const newDate = new Date();
  const dateAdded = addMonthToDate(newDate, 1);
  const result = removeDateFromDate(dateAdded, 1);
  return parseDateToStringSearch(result);
}

const mapStateToProps = (state, props) => {
  return {
    ...props,
    initialValues: {
      ...props.defaultValue,
      CarInsuranceValue: formatNumberToReadableString(props.defaultValue.CarInsuranceValue),
      UnitPrice: formatNumberToReadableString(props.defaultValue.UnitPrice),
      Expire: getExpire(props),
      InsuranceValue: formatNumberToReadableString(props.defaultValue.InsuranceValue),
      ParticipationRate: props.defaultValue.ParticipationRate ? props.defaultValue.ParticipationRate + '%' : '',
      EffectiveDate:
        props.modalStatus === 'edit' ? sliceDate(props.defaultValue.EffectiveDate) : moment().format('YYYY-MM-DD'),
      Quantity: props.modalStatus === 'edit' ? props.defaultValue.Quantity : 1,
      ExpireDate: props.modalStatus === 'edit' ? sliceDate(props.defaultValue.ExpireDate) : initExpireDate(),
      IsActive: props.modalStatus === 'edit' ? props.defaultValue.IsActive : true,
      Depreciation: props.defaultValue?.Depreciation
        ? formatNumberToReadableString(props.defaultValue.Depreciation)
        : '',
      FirstMonthDepreciation: props.defaultValue?.FirstMonthDepreciation
        ? formatNumberToReadableString(props.defaultValue.FirstMonthDepreciation)
        : ''
    },
    listAllCar: state.vehicleInfoStore.allData.data,
    TotalAmount: props.defaultValue && props.defaultValue.Cost ? formatedNumber(props.defaultValue.Cost) : '',
    listFee: state.feeCategoriesStore.allData.data,
    listProvider: state.annualFeesStore.listProvider,
    ActiveFee: selector(state, 'IsActive'),
    formData: retrieveFormValues(state, 'updateAnnualFees'),
    moocs: normalizeToOptions(state.moocStore.moocData.data, 'SemiTrailerNo'),
    loading: state.moocStore.isLoading
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getInteralVehicles: () => dispatch(getInteralVehicles()),
    getAllFees: () => dispatch(actionGetAllFees()),
    getAllProvider: (id) => dispatch(getAllProvider(id)),
    getAllMoocs: () => dispatch(actionGetAllMoocs())
  };
};
const LimitValue = 2;
const InsuranceValueIsTooMuch = (values) => (value) => {
  const CarInsuranceValue = convertToNumber(values.CarInsuranceValue) * LimitValue;
  return convertToNumber(value) > CarInsuranceValue
    ? `Đang giới hạn giá mua bảo hiểm nhỏ hơn ${LimitValue} lần bảo hiểm định giá xe`
    : undefined;
};

const checkFillEffectiveDate = (values) => (value) => {
  let effectiveDate = value;
  let initDate = new Date();
  const initEffectiveDate = new Date(effectiveDate);
  let msg = undefined;
  if (initEffectiveDate.getTime() - initDate.getTime() > 0) {
    msg = 'Ngày mua phải nhỏ hơn ngày hiện tại';
  }
  return msg;
};

function validate(values) {
  const errors = {};
  validateField(values, 'InsuranceValue', [InsuranceValueIsTooMuch(values), max18, required], errors);
  validateField(values, 'EffectiveDate', [checkFillEffectiveDate(values), required], errors);
  return errors;
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'updateAnnualFees',
    validate
  })(MyFormCreateUpdate)
);
