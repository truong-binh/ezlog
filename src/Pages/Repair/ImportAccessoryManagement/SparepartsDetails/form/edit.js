import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetAllSparePart } from 'actions/repair/sparePartsManagement';
import { getAllSuppier } from 'actions/repair/supplier';
import { formatedNumber } from 'commons/formatedNumber';
import { getValue } from 'commons/SelectUtils';
import { isNull } from 'commons/utils';
import { fommatCurrency } from 'commons/ValidateEditable';
import { checkValueSelect, maxLength, maxValue, required } from 'commons/ValidateType';
import { CUSTOMER_TYPE } from 'const/common';
import httpClient from 'HttpClient';
import { Field, getFormInitialValues, getFormValues, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';
// const max100 = maxLength(100);
const max10 = maxLength(10);
const max50 = maxLength(50);
const maxValue100 = maxValue(100);
const maxValue60 = maxValue(60);
const USAGE_PERSENT_DEFAULT = 100;

const statusData = [
  { value: 1, label: 'Mới' },
  { value: 2, label: 'Đã qua sử dụng' }
];
const EQUIPMENT_CATEGORY_IS_TIRE = 6;
const STATUS_IS_USED = 2;

class MyFormCreateUpdate extends React.Component {
  constructor(props) {
    super(props);
  }

  componentDidMount() {
    this.props.getAllSparepart();
    this.props.getAllSuppier(CUSTOMER_TYPE.SPAREPART_PROVIDER);
  }

  getValueStatusInitial() {
    const { valueInitialForm } = this.props;
    const status = !isNull(valueInitialForm) ? getValue(valueInitialForm.Status) : null;
    return status;
  }

  getValueEquipment() {
    const { defaultValue } = this.props;
    const equipment = defaultValue?.EquipmentCategory?.Id ?? null;
    return equipment;
  }

  getValueSparepart() {
    const { defaultValue } = this.props;
    const sparepart = defaultValue?.SparePartId ?? null;
    return sparepart;
  }

  getValueSerialNo() {
    const { formData } = this.props;
    const serial = !isNull(formData) ? formData.Serial : null;
    return serial;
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

  getValueStatus() {
    const { formData } = this.props;
    const status = !isNull(formData) ? getValue(formData.Status) : null;
    return status;
  }

  checkDisplayKmAndDateUsedField = (equipment, status) => {
    if (equipment === EQUIPMENT_CATEGORY_IS_TIRE && status === STATUS_IS_USED) return true;
    return false;
  };

  handleBlur = (e) => {
    const serial = this.getValueSerialNo();
    const statusValueInitial = this.getValueStatusInitial();
    if (!e.currentTarget.contains(e.relatedTarget)) {
      if (serial && statusValueInitial === STATUS_IS_USED) {
        this.getDefaultValueKmAndDateUsed(serial);
      }
    }
  };

  onKeyUpSerial = (event) => {
    const serial = this.getValueSerialNo();
    const statusValueInitial = this.getValueStatusInitial();

    if (event.key === 'Enter') {
      if (serial && statusValueInitial === STATUS_IS_USED) {
        this.getDefaultValueKmAndDateUsed(serial);
      }
    }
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

  //   onChangeDepreciationDate = (value) => {
  //     let date = moment(this.props.formData.ImportDate);
  //     let newDate = date.add(convertToNumber(value), 'months');
  //     let result = differenceInCalendarMonths(new Date(newDate), new Date());
  //     result = result < 0 ? 0 : result;
  //     this.props.change('DepreciationBackDate', result);
  //     let valueRest =
  //       Math.round(((convertToNumber(this.props.formData.ExportPrice) / parseInt(value)) * result) / 1000) * 1000;
  //     this.props.change('ExportBackPrice', formatedNumber(valueRest));
  //   };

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

  checkDisableUsagePercentField = () => {
    const status = this.getValueStatus();
    if (status === STATUS_IS_USED) {
      return false;
    } else {
      return true;
    }
  };

  render() {
    const {
      pristine,
      submitting,
      handleCloseModal,
      onHandleSubmit,
      listSparepart,
      suppliers,
      modalStatus,
      invalid
    } = this.props;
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
    const statusValueInitial = this.getValueStatusInitial();
    const isDisableStatusField = modalStatus && modalStatus === 'edit';
    const equipmentCategory = this.getValueEquipment();
    const serialValue = this.getValueSerialNo();
    const isDisplayKmAndDateUsed = this.checkDisplayKmAndDateUsedField(equipmentCategory, statusValueInitial);
    const isDisableUsagePercent = this.checkDisableUsagePercentField();

    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Serial">
                Mã số (Serial) <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                name="Serial"
                type="text"
                component={renderField}
                validate={[max50, required]}
                label="Nhập vào mã số"
                onKeyUp={(e) => this.onKeyUpSerial(e)}
                onBlur={(e) => this.handleBlur(e)}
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
              <Label for="Status">
                Trạng thái <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                name="Status"
                options={statusData}
                component={SearchableSelectInput}
                label="Nhập vào trạng thái"
                validate={checkValueSelect}
                disabled={isDisableStatusField}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="LifeSpan">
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
          <Col>
            <FormGroup>
              <Label for="CustomerId">
                Nhập nhà cung cấp <span className="text-danger"> * </span>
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
        <Row>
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
                disabled={isDisableUsagePercent}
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
                disabled={true}
              />
            </FormGroup>
          </Col>
        </Row>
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
                  //   disabled={!isEnableDisplayKmAndDateUsedField}
                  // onChange={(e) => this.onChangeDepreciationDate(e.target.value)}
                />
              </FormGroup>
            </Col>
            <Col>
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
                  //   disabled={!isEnableDisplayKmAndDateUsedField}
                />
              </FormGroup>
            </Col>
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

function initKmUsedValue(data) {
  const equipmentId = data?.EquipmentCategory?.Id ?? null;
  let kmUsed = equipmentId === EQUIPMENT_CATEGORY_IS_TIRE ? 0 : null;
  return kmUsed;
}

function initDateUsedValue(data) {
  const equipmentId = data?.EquipmentCategory?.Id ?? null;
  let dateUsed = equipmentId === EQUIPMENT_CATEGORY_IS_TIRE ? 0 : null;
  return dateUsed;
}

function initUsagePercentValue(data) {
  const status = data.Status === STATUS_IS_USED;
  const value = data.UsagePercent;
  if (status) {
    return value;
  } else {
    return USAGE_PERSENT_DEFAULT;
  }
}

function asyncValidate(values) {
  const sparePartId = values && values.SparePartId ? values.SparePartId : null;
  const serialNoInitial = values.SerialNoInitial;
  const serial = values.Serial;
  const isInputOtherSerial = serialNoInitial !== serial;
  if (!isInputOtherSerial) {
    return Promise.resolve();
  }
  return httpClient
    .get(`/SparePartDetail/existsSerial`, { params: { sparePartId: sparePartId, serial: serial } })
    .then((res) => {
      const serialHasExisted = res?.data?.data ?? false;
      if (serialHasExisted === true) {
        throw Object.assign({
          Serial: {
            message: `Trường serial '${serial}' đã tồn tại !`
          }
        });
      }
    });
}

const mapStateToProps = (state, props) => {
  const { modalStatus, defaultValue } = props;
  return {
    ...props,
    initialValues: {
      ...props.defaultValue,
      Status: modalStatus === 'edit' ? (defaultValue && defaultValue.Status ? defaultValue.Status : 1) : 1,
      SparePartId: modalStatus === 'edit' && defaultValue.SparePartId ? defaultValue.SparePartId : null,
      ImportDate: modalStatus === 'edit' && defaultValue.ImportDate ? parseDateDisplay(defaultValue.ImportDate) : null,
      ExportBackPrice:
        modalStatus === 'edit' && defaultValue.ExportBackPrice ? fommatCurrency(defaultValue.ExportBackPrice) : 0,
      ExportPrice: modalStatus === 'edit' && defaultValue.ExportPrice ? fommatCurrency(defaultValue.ExportPrice) : 0,
      //   ProviderId:
      //     modalStatus === 'edit' && defaultValue.SparePartReceiving && defaultValue.SparePartReceiving.ProviderId
      //       ? defaultValue.SparePartReceiving.ProviderId
      //       : null,
      // ProviderId: defaultValue?.SparePartReceiving?.ProviderId,
      UsedTime: initKmUsedValue(defaultValue),
      MovedOdometerIndex: initDateUsedValue(defaultValue),
      SerialNoInitial:
        modalStatus === 'edit' ? (defaultValue && defaultValue.Serial ? defaultValue.Serial : null) : null,
      UsagePercent: initUsagePercentValue(defaultValue)
    },
    listAllCar: state.vehicleInfoStore.allData.data,
    listSparepart: state.SparePartStore.allData.data.data,
    suppliers: state.supplierStore.suppliers,
    formData: getFormValues('updateSparepartsDetails')(state),
    valueInitialForm: getFormInitialValues('updateSparepartsDetails')(state)
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllSparepart: () => dispatch(actionGetAllSparePart()),
    getAllSuppier: (id) => dispatch(getAllSuppier(id))
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'updateSparepartsDetails',
    asyncValidate
  })(MyFormCreateUpdate)
);
