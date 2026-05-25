import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import Card from 'reactstrap/lib/Card';
import { getExistValueSparepart } from 'actions/repair/sparepartDetail';
import { actionGetAllSparePart } from 'actions/repair/sparePartsManagement';
import { getAllSuppier } from 'actions/repair/supplier';
import { convertToNumber, formatedNumber } from 'commons/formatedNumber';
import { getValue } from 'commons/SelectUtils';
import { isNull } from 'commons/utils';
import { fommatCurrency } from 'commons/ValidateEditable';
import { checkValueSelect, maxLength, required } from 'commons/ValidateType';
import {
  hasMaxLengthPerTag,
  hasMaxLengthTagInput,
  required as requireField,
  validateField
} from 'commons/ValidateUtils';
import { CUSTOMER_TYPE } from 'const/common';
import differenceInCalendarMonths from 'date-fns/differenceInCalendarMonths';
import httpClient from 'HttpClient';
import moment from 'moment';
import { Field, getFormValues, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import { renderTagsInput } from 'views/FormComponent/CustomInput';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

const max100 = maxLength(100);
const max10 = maxLength(10);
const maxValue = (max) => (value) => (value && value > max ? `Số nhập vào phải nhỏ hơn ${max}` : undefined);
const maxValue60 = maxValue(60);
const maxValue100 = maxValue(100);
const USAGE_PERSENT_DEFAULT = 100;
const LIFE_SPAN_DEFAULT = 24;

const maxLengthSerial = (max) => (value) => {
  return value.length > max ? false : true;
};
const maxLengthSerial50 = maxLengthSerial(50);

const statusData = [
  { value: 1, label: 'Mới' },
  { value: 2, label: 'Đã qua sử dụng' }
];
const EQUIPMENT_CATEGORY_IS_TIRE = 6;
const STATUS_IS_USED = 2;
class MyFormCreateData extends React.Component {
  constructor(props) {
    super(props);
    this.state = { isDisableUsagePercent: true };
  }

  componentDidMount() {
    this.props.getAllSparepart();
    this.props.getAllSuppier(CUSTOMER_TYPE.SPAREPART_PROVIDER);
  }

  onChangeDepreciationDate = (value) => {
    let date = moment(this.props.formData.ImportDate);
    let newDate = date.add(convertToNumber(value), 'months');
    let result = differenceInCalendarMonths(new Date(newDate), new Date());
    result = result < 0 ? 0 : result;
    this.props.change('DepreciationBackDate', result);
    let valueRest = Math.round((convertToNumber(this.props.formData.ExportPrice) / parseInt(value)) * result);
    this.props.change('ExportBackPrice', formatedNumber(valueRest));
  };

  changeSerialNo = async (items) => {
    const statusValue = this.getValueStatus();
    const statusIsUsed = statusValue === STATUS_IS_USED;
    if (items) {
      const serialNo = this.getValueSerialNoTheFirstInArray(items);
      if (serialNo && statusIsUsed && items.length <= 1) {
        this.getDefaultValueKmAndDateUsed(serialNo);
      }
    } else {
      this.setDefaultValueForKmAndDateUsed(null, null);
    }
  };

  changeStatus = (item) => {
    const serials = this.getValueSerialNo();
    const serialsValueLength = serials && serials.length;
    const serialNoValueSendToServer = this.getValueSerialNoTheFirstInArray(serials);
    this.props.change('Serial', []);
    if (item) {
      const statusId = item.value;
      if (statusId === STATUS_IS_USED) {
        if (serialNoValueSendToServer && serialsValueLength <= 1) {
          this.getDefaultValueKmAndDateUsed(serialNoValueSendToServer);
        }
        this.setState({ isDisableUsagePercent: false });
      } else {
        this.setDefaultValueForKmAndDateUsed(0, 0);
        const valueLifeSpan = this.getValueLifeSpan();
        this.props.change('UsagePercent', USAGE_PERSENT_DEFAULT);
        this.props.change('DepreciationBackDate', valueLifeSpan);
        this.setState({ isDisableUsagePercent: true });
      }
    }
    this.setDefaultValueForKmAndDateUsed(0, 0);
  };

  setDefaultValueForKmAndDateUsed = (km, date) => {
    this.props.change('MovedOdometerIndex', km);
    this.props.change('UsedTime', date);
  };

  getDefaultValueKmAndDateUsed = async (serialNo) => {
    // TODO: fetch data get km and date used
    let defaultValue = { MovedOdometerIndex: '', UsedTime: '' };
    const dataResponses = await httpClient.get(`/SparePartDetail/getSparepartDetailRepairedBySerial/${serialNo}`);
    defaultValue = {
      MovedOdometerIndex: dataResponses?.data?.data?.MovedOdometerIndex ?? 0,
      UsedTime: dataResponses?.data?.data?.UsedTime ?? 0
    };
    this.setDefaultValueForKmAndDateUsed(defaultValue.MovedOdometerIndex, defaultValue.UsedTime);
  };

  getValueSerialNoTheFirstInArray = (arr) => {
    if (arr && arr.length === 0) {
      return '';
    } else {
      const serialValueSendServer = arr && arr[0] ? arr[0] : '';
      return serialValueSendServer;
    }
  };

  getValueStatus() {
    const { formData } = this.props;
    const status = !isNull(formData) ? getValue(formData.Status) : null;
    return status;
  }

  getValueSerialNo() {
    const { formData } = this.props;
    const serial = !isNull(formData) && formData.Serial && formData.Serial.length > 0 ? formData.Serial : null;
    return serial;
  }

  getValueEquipment() {
    const { defaultValue } = this.props;
    const equipment = defaultValue?.data?.data?.SparePart?.EquipmentCategoryId ?? null;
    return equipment;
  }

  getValueSparepart() {
    const { defaultValue } = this.props;
    const sparepart = defaultValue?.data?.data?.SparePartId ?? null;
    return sparepart;
  }

  getValueLifeSpan() {
    const { formData } = this.props;
    const longevity = !isNull(formData) ? formData.LifeSpan : null;
    return longevity;
  }

  getValueUsagePercent() {
    const { formData } = this.props;
    const usedPercent = !isNull(formData) ? formData.UsagePercent : null;
    return usedPercent;
  }

  checkDisplayKmAndDateUsedField = (equipment, status) => {
    if (equipment === EQUIPMENT_CATEGORY_IS_TIRE && status === STATUS_IS_USED) return true;
    return false;
  };

  checkEnableKmAndDateUsedField = (data, serialNo) => {
    if (data || serialNo) return true;
    return false;
  };

  checkDisplayUsagePercent() {
    const valueLifeSpan = this.getValueLifeSpan();
    if (valueLifeSpan) {
      return true;
    } else {
      return false;
    }
  }

  onChangeLifeSpan = (value) => {
    const status = this.getValueStatus();
    if (!value) {
      this.props.change('DepreciationBackDate', 0);
    } else {
      const usedPercent = this.getValueUsagePercent();
      if (status === STATUS_IS_USED) {
        const depreciationBackDate = (value * usedPercent) / 100;
        this.props.change('DepreciationBackDate', depreciationBackDate);
      } else {
        this.props.change('UsagePercent', USAGE_PERSENT_DEFAULT);
        this.props.change('DepreciationBackDate', value);
      }
    }
  };

  onChangeUsagePercent = (value) => {
    const valueLifeSpan = this.getValueLifeSpan();
    if (!value) {
      this.props.change('DepreciationBackDate', null);
    }
    const depreciationBackDate = (value * valueLifeSpan) / 100;
    this.props.change('DepreciationBackDate', depreciationBackDate);
  };

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit, listSparepart, suppliers, invalid } = this.props;
    const sparepartRender = listSparepart
      ? listSparepart.map((item) => {
          return {
            ...item,
            label: item.SparePartName,
            value: item.Id
          };
        })
      : [];
    const dataSuppliers = suppliers
      ? suppliers.map((el) => {
          return { value: el.Id, label: el.CustomerName };
        })
      : [];
    const statusValue = this.getValueStatus();
    const serialValue = this.getValueSerialNo();
    const equipmentCategory = this.getValueEquipment();
    const isDisplayKmAndDateUsed = this.checkDisplayKmAndDateUsedField(equipmentCategory, statusValue);
    const isEnableDisplayKmAndDateUsedField = this.checkEnableKmAndDateUsedField('', serialValue);
    const isDisplayUsagePercentField = this.checkDisplayUsagePercent();
    // const isLimitSerialNoInput = this.checkLimitSerialNoInput(equipmentCategory, statusValue);
    // const limitSerialCont = this.limitSerialNoInput(isLimitSerialNoInput);

    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Card>
          <div className="p-2">
            <Row>
              <Col>
                <FormGroup>
                  <Label for="SparePartId">Tên vật tư</Label>
                  <Field
                    type="select"
                    name="SparePartId"
                    options={sparepartRender}
                    component={SearchableSelectInput}
                    placeholder="Nhập vào tên vật tư"
                    isDisable={true}
                  ></Field>
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="CustomerId">
                    Nhà cung cấp <span className="text-danger"> * </span>
                  </Label>
                  <Field
                    type="select"
                    name="CustomerId"
                    options={dataSuppliers}
                    component={SearchableSelectInput}
                    placeholder="Nhà cung cấp"
                    validate={checkValueSelect}
                    isDisable={true}
                  ></Field>
                </FormGroup>
              </Col>
            </Row>
            {/* <Row>
              <Col>
                <FormGroup>
                  <Label for="Origination">
                    Xuất xứ
                  </Label>
                  <Field
                    name="Origination"
                    type="text"
                    component={renderField}
                    validate={[max100, required]}
                    label="Nhập vào xuất xứ"
                  />
                </FormGroup>
              </Col>
            </Row> */}
            <Row>
              <Col>
                <FormGroup>
                  <Label for="Status">
                    Trạng thái <span style={{ color: 'red' }}>*</span>
                  </Label>
                  <Field
                    name="Status"
                    options={statusData}
                    component={SearchableSelectInput}
                    label="Nhập vào trạng thái"
                    validate={checkValueSelect}
                    onChange={this.changeStatus}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="ImportDate">Ngày nhập</Label>
                  <Field name="ImportDate" type="date" component={renderField} disabled={true} />
                </FormGroup>
              </Col>
            </Row>
            <Row>
              <Col>
                <FormGroup>
                  <Label for="DepreciationDate">
                    Tuổi thọ (Tháng) <span style={{ color: 'red' }}>*</span>
                  </Label>
                  <Field
                    name="LifeSpan"
                    type="number"
                    component={renderField}
                    label="Nhập vào tuổi thọ"
                    validate={[required, maxValue60]}
                    onChange={(e) => this.onChangeLifeSpan(e.target.value)}
                  />
                </FormGroup>
              </Col>
            </Row>
            {isDisplayUsagePercentField ? (
              <Row>
                {/*<Col>
                <FormGroup>
                  <Label for="DepreciationDate">
                    Thời gian khấu hao (Tháng) <span style={{ color: 'red' }}>*</span>
                  </Label>
                  <Field
                    name="DepreciationDate"
                    type="number"
                    component={renderField}
                    label="Nhập vào thời gian khấu hao"
                    validate={[required, maxValue60]}
                    onChange={(e) => this.onChangeDepreciationDate(e.target.value)}
                  />
                </FormGroup>
              </Col>*/}
                <Col>
                  <FormGroup>
                    <Label for="UsagePercent">
                      Phần trăm sử dụng (%) <span style={{ color: 'red' }}>*</span>
                    </Label>
                    <Field
                      name="UsagePercent"
                      type="number"
                      component={renderField}
                      label="Nhập vào % sử dụng"
                      validate={[required, maxValue100]}
                      onChange={(e) => this.onChangeUsagePercent(e.target.value)}
                      disabled={this.state.isDisableUsagePercent}
                    />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="DepreciationBackDate">
                      Thời gian còn lại (Tháng) <span style={{ color: 'red' }}>*</span>
                    </Label>
                    <Field
                      name="DepreciationBackDate"
                      type="number"
                      component={renderField}
                      label="Nhập vào thời gian còn lại"
                      validate={required}
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
            ) : null}

            <Row>
              <Col>
                <FormGroup>
                  <Label for="ExportPrice">
                    Giá xuất <span style={{ color: 'red' }}>*</span>
                  </Label>
                  <Field
                    name="ExportPrice"
                    component={renderField}
                    label="Nhập vào giá xuất"
                    validate={required}
                    normalize={(value) => formatedNumber(value)}
                    disabled={true}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="ExportBackPrice">Giá còn lại</Label>
                  <Field
                    name="ExportBackPrice"
                    component={renderField}
                    label="Nhập vào giá còn lại"
                    normalize={(value) => formatedNumber(value)}
                  />
                </FormGroup>
              </Col>
            </Row>
          </div>
        </Card>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Serial">
                Mã số (Serial) <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                name="Serial"
                type="text"
                component={renderTagsInput}
                styleTagInput={{ height: '50px' }}
                validate={[max100, required]}
                isValidFormat={maxLengthSerial50}
                label="Nhập vào mã số"
                onChange={this.changeSerialNo}
              />
            </FormGroup>
          </Col>
        </Row>
        {isDisplayKmAndDateUsed ? (
          <Row>
            <Col>
              <FormGroup>
                <Label for="DepreciationDate">
                  Số Km đã chạy (Km) <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  name="MovedOdometerIndex"
                  type="number"
                  component={renderField}
                  label="Nhập vào số Km đã chạy"
                  validate={[required, max10]}
                  disabled={!isEnableDisplayKmAndDateUsedField}
                  // onChange={(e) => this.onChangeDepreciationDate(e.target.value)}
                />
              </FormGroup>
            </Col>
            {/*<Col>
              <FormGroup>
                <Label for="DepreciationBackDate">
                  Số ngày đã dùng <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  name="UsedTime"
                  type="number"
                  component={renderField}
                  label="Nhập vào số ngày đã dùng"
                  validate={[required, max10]}
                  disabled={!isEnableDisplayKmAndDateUsedField}
                />
              </FormGroup>
            </Col>*/}
          </Row>
        ) : null}

        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right  ml-2"
            type="submit"
            disabled={submitting || pristine || invalid}
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button className="submitBtn float-right" color="secondary" onClick={() => handleCloseModal()}>
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>{' '}
        </FormGroup>
      </Form>
    );
  }
}

const parseDateDisplay = (value) => {
  let date = new Date();
  if (value === undefined || value === null) {
    return;
  } else {
    date = value.slice(0, 10);
    return date;
  }
};

function validate(values) {
  const equipmentId = values?.SparePart?.EquipmentCategoryId ?? null;
  const status = getValue(values.Status);
  const equipmentIsTire = equipmentId === EQUIPMENT_CATEGORY_IS_TIRE;
  const statusIsUsed = status === STATUS_IS_USED;
  const limitTags = values && values.limitTagInput ? values.limitTagInput : 0;
  const limitSerialNo = equipmentId && status && equipmentIsTire && statusIsUsed ? 1 : null;
  const numberLimit = limitSerialNo && limitSerialNo <= limitTags ? limitSerialNo : limitTags;
  const errors = {};

  validateField(
    values,
    'Serial',
    [
      requireField('trường Serial'),
      hasMaxLengthTagInput('trường Serial', numberLimit),
      hasMaxLengthPerTag('Serial No', 50)
    ],
    errors
  );
  return errors;
}

function asyncValidate(values) {
  const sparePartId = values && values.SparePartId ? values.SparePartId : null;
  const serials = values.Serial;
  if (!serials) return Promise.resolve();
  const serialsFunc = serials.map((item) => {
    return httpClient
      .get(`/SparePartDetail/existsSerial`, { params: { sparePartId: sparePartId, serial: item } })
      .then((res) => {
        const serialHasExisted = res?.data?.data ?? false;
        return serialHasExisted;
      });
  });
  const results = Promise.all(serialsFunc);
  return results.then((responses) => {
    responses.forEach((serialHasExisted, index) => {
      if (serialHasExisted === true) {
        throw Object.assign({
          Serial: {
            message: `Trường serial '${serials[index]}' đã tồn tại !`
          }
        });
      }
    });
    return responses;
  });
}

function initKmUsedValue(data) {
  const equipmentId = data.SparePart.EquipmentCategoryId;
  let kmUsed = equipmentId === EQUIPMENT_CATEGORY_IS_TIRE ? 0 : null;
  return kmUsed;
}

function initDateUsedValue(data) {
  const equipmentId = data.SparePart.EquipmentCategoryId;
  let dateUsed = equipmentId === EQUIPMENT_CATEGORY_IS_TIRE ? 0 : null;
  return dateUsed;
}

const mapStateToProps = (state, props) => {
  const { defaultValue, quantity, quantityCreated } = props;
  const defaultValueData = defaultValue && defaultValue.data && defaultValue.data.data ? defaultValue.data.data : null;
  return {
    ...props,
    initialValues: {
      ...defaultValueData,
      Status: 1,
      SparePartId: defaultValueData && defaultValueData.SparePartId ? defaultValueData.SparePartId : null,
      ImportDate:
        defaultValueData && defaultValueData.SupplementDate ? parseDateDisplay(defaultValueData.SupplementDate) : null,
      ExportPrice: state.ImportSparePartStore.sparepartReceiving
        ? fommatCurrency(state.ImportSparePartStore.sparepartReceiving?.data?.data?.ExportPrice)
        : 0,
      limitTagInput: parseInt(quantity - quantityCreated),
      UsedTime: initKmUsedValue(defaultValueData),
      MovedOdometerIndex: initDateUsedValue(defaultValueData),
      LifeSpan: LIFE_SPAN_DEFAULT,
      UsagePercent: USAGE_PERSENT_DEFAULT,
      DepreciationBackDate: LIFE_SPAN_DEFAULT
    },
    listSparepart: state.SparePartStore.allData.data.data,
    suppliers: state.supplierStore.suppliers,
    formData: getFormValues('createSparepartsDetails')(state),
    listProvider: state.supplierStore.suppliers,
    sparepartReceiving: state.ImportSparePartStore.sparepartReceiving
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllSparepart: () => dispatch(actionGetAllSparePart()),
    getAllSuppier: (id) => dispatch(getAllSuppier(id)),
    getAllProvider: () => dispatch(getAllSuppier()),
    getExistValueSparepart: (sparepartId, serialNo) => dispatch(getExistValueSparepart(sparepartId, serialNo))
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'createSparepartsDetails',
    asyncValidate,
    validate
  })(MyFormCreateData)
);
