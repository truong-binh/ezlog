import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { fetchAllPermissionGroupByCustomers, fetchAllRouteAddresses } from 'actions';
import { actionGetGoodCategory } from 'actions/customerAction';
import { getDistrict, getSubDistrictByDistrict, resetDistrict, resetSubDistrict } from 'actions/employees';
import { actionGetAllConsignmentGoodsType } from 'actions/goodstype';
import { actionGetAllTruckType } from 'actions/truckingType';
import { formatNumberToReadableString, normalizeInputToReadableString, numberOf } from 'commons/MathUtils';
import { getValue, normalizeToOptions } from 'commons/SelectUtils';
import { retrieveFormValues } from 'commons/utils';
import { checkValueSelect, maxLength } from 'commons/ValidateType';
import {
  doEmailHasCorrectFormat,
  doPhoneNumberHasCorrectFormat,
  formatPhoneNumber,
  hasMaxLength,
  required,
  validateEmails,
  validateField,
  validatePhoneNumbers
} from 'commons/ValidateUtils';
import { BTN_SAVE_AND_CONTINUE, CUSTOMER_TYPE } from 'const/common';
import { Field, formValueSelector, reduxForm } from 'redux-form';
// import "react-select/dist/react-select.min.css";
import { OverlayWrapper } from 'views/ConditionalWrapper';
import SelectInput from 'views/CustomInput/SelectInput';
import renderCheckboxField from 'views/FormComponent/renderCheckboxField';
// import SelectInput from "../../../views/FormComponent/SelectInput";
import renderField from 'views/FormComponent/renderField';
import renderTagsInput from 'views/FormComponent/renderTagsInput';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/CustomerManagement/style.css';
export const WEIGHT_CALCULATING_OPTIONS = [
  {
    value: true,
    label: 'Lượng lái xe giao'
  },
  {
    value: false,
    label: 'Lượng lái xe nhận'
  }
];

const maxLength15 = maxLength(15);

class MyForm extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      showOnUnTouch: false,
      isDisableCheckbox: false
    };
  }

  componentDidMount() {
    // console.log('componentDidMount START', this.props);
    this.props.fetchAllPermissionGroupByCustomers();
    this.props.fetchAllRouteAddresses();
    this.props.GetAllConsignmentGoodsType();
    this.props.actionGetAllTruckType();
    if (this.props.defaultValue && this.props.defaultValue.CityId) {
      const resultPromise = [];
      if (this.props.defaultValue.CityId) {
        resultPromise[resultPromise.length] = this.props.getDistrict(this.props.defaultValue.CityId);
      }
      if (this.props.defaultValue.DistrictId) {
        resultPromise[resultPromise.length] = this.props.getSubDistrictByDistrict(this.props.defaultValue.DistrictId);
      }
      if (resultPromise.length > 0) {
        Promise.all(resultPromise)
          .then((res) => {})
          .catch((err) => {
            this.props.toastError();
          });
      }
    }
    this.props.actionGetGoodCategory();
    if (this.props.initialValues.CustomerCategories) {
      let listCustomerType = this.props.initialValues.CustomerCategories.map((item) => {
        return {
          value: item.CustomerTypeId,
          label: this.getName(item.CustomerTypeId)
        };
      });
      this.props.change('CustomerType', listCustomerType);
    }
  }

  getName(id) {
    const { customerType } = this.props;
    let name;
    customerType.forEach((item) => {
      if (item.Id === id) {
        name = item.Name;
      }
    });
    return name;
  }

  handleOnCityChange = (city) => {
    // console.log('handleOnCityChange', city);
    if (city) {
      this.props
        .getDistrict(city.value)
        .then((res) => {
          this.props.change('DistrictId', null);
          this.props.change('SubDistrictId', null);
        })
        .catch((err) => {
          this.props.toastError();
        });
    } else {
      this.props.change('DistrictId', null);
      this.props.change('SubDistrictId', null);
      this.props.resetDistrict();
      this.props.resetSubDistrict();
    }
    const showOnUnTouch = city ? true : false;
    this.setState({ showOnUnTouch: showOnUnTouch });
  };

  handleOnDistrictChange = (district) => {
    // console.log('handleOnDistrictChange', district);
    if (district) {
      this.props
        .getSubDistrictByDistrict(district.value)
        .then((res) => {
          this.props.change('SubDistrictId', null);
        })
        .catch((err) => {
          this.props.toastError();
        });
    } else {
      this.props.change('SubDistrictId', null);
      this.props.resetSubDistrict();
    }
  };

  checkDisplayFieldInputDeliveryAddress(data) {
    const length = data.length;
    if (length === 0) {
      return false;
    } else {
      const values = data.map((el) => el.Name || el.label);
      const isCustomerChanged = values.includes('Khách Hàng');
      return isCustomerChanged;
    }
  }

  changeValuesStartDestinationPoint(start, end) {
    this.props.change('StartingPointId', start);
    this.props.change('DestinationPointId', end);
  }

  changeCustomersType = (item) => {
    if (item) {
      const isCustomerChanged = item.map((el) => el.Name).includes('Khách Hàng');
      const isTransportCompanyChanged = item.map((el) => el.Name).includes('Đơn Vị Vận Tải');
      if (!isCustomerChanged) {
        this.changeValuesStartDestinationPoint(null, null);
      }
      if (isTransportCompanyChanged) {
        this.props.change('IsDeliveryWeightCalculating', false);
      } else {
        this.props.change('IsDeliveryWeightCalculating', null);
      }
    } else {
      this.changeValuesStartDestinationPoint(null, null);
      this.props.change('IsDeliveryWeightCalculating', null);
    }
  };

  render() {
    const {
      pristine,
      submitting,
      invalid,
      handleCloseModal,
      goods,
      customerType,
      formData,
      modalStatus,
      PermissionGroupByCustomers,
      allAddresses
    } = this.props;
    // const { isDisableCheckbox, isShowCalculateMode } = this.state;
    const checkDisplayFieldAddress = this.checkDisplayFieldInputDeliveryAddress(formData?.CustomerType ?? []);
    const address =
      allAddresses?.map((e) => {
        return {
          value: e.Id,
          label: e.Address
        };
      }) ?? [];
    let goodData =
      goods && goods.data
        ? goods.data.map((el) => ({
            label: el.GoodsCategoryName,
            value: el.Id
          }))
        : [];
    const IndexFuel = formData.CustomerType?.length
      ? formData.CustomerType.findIndex((item) => item.value === CUSTOMER_TYPE.FUEL_PROVIDER)
      : -1;
    const IsFuel = IndexFuel !== -1;
    const isDisableEdit = modalStatus === 'edit' && this.props.initialValues?.IsPrimaryCompany;
    const isIncludeCustomer = formData.CustomerType?.find((item) => {
      return getValue(item) == CUSTOMER_TYPE.CUSTOMER;
    });
    const truckingTypes = this.props.truckingTypes.map((e) => {
      e.value = e.Id;
      e.label = e.TruckingType;
      return e;
    });
    const consignmentGoodTypes = this.props.consignmentGoodTypes.map((item) => {
      return {
        value: item.Id,
        label: item.ConsignmentGoodsType
      };
    });
    return (
      <OverlayWrapper active={this.props.loading}>
        <Form onSubmit={this.props.handleSubmit(this.props.onHandleSubmit)}>
          {/* <Row>
            <Col>
              <FormGroup>
                <Field
                  name="IsCustomer"
                  type="checkbox"
                  component={renderCheckboxField}
                  label="Khách hàng"
                  idName="IsCustomer"
                  // checked={this.props.onChecked()}
                  isDisable={isDisableCheckbox}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Field
                  name="IsTransport"
                  type="checkbox"
                  component={renderCheckboxField}
                  label="Đơn vị vận tải"
                  idName="IsTransport"
                // checked={this.props.onChecked()}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Field
                  name="IsProvider"
                  type="checkbox"
                  component={renderCheckboxField}
                  label="Nhà cung cấp"
                  idName="IsProvider"
                // checked={this.props.onChecked()}
                />
              </FormGroup>
            </Col>
          </Row>
          */}
          <Row>
            <Col>
              <FormGroup>
                <Label>
                  Loại đối tác <span className="text-danger">*</span>
                </Label>
                <Field
                  name="CustomerType"
                  type="select"
                  component={SearchableSelectInput}
                  options={(customerType || []).map((item) => {
                    return {
                      ...item,
                      label: item?.Name,
                      value: item?.Id
                    };
                  })}
                  placeholder="Chọn loại đối tác"
                  multi
                  validate={checkValueSelect}
                  disabled={isDisableEdit}
                  onChange={this.changeCustomersType}
                  closeMenuOnSelect={false}
                />
              </FormGroup>
            </Col>
            {IsFuel ? (
              <Col>
                <Label style={{ opacity: 0 }}>Loại nhà cung cấp nhiên liệu</Label>
                <FormGroup>
                  <Field
                    name="IsFuelInCompany"
                    type="checkbox"
                    component={renderCheckboxField}
                    label="Nhà cung cấp nhiên liệu của công ty"
                    idName="IsFuelInCompany"
                  ></Field>
                </FormGroup>
              </Col>
            ) : null}
          </Row>

          <Row>
            <Col>
              <FormGroup>
                <Label for="a">Mã đối tác</Label>
                <Field
                  name="PreConsignmentCode"
                  type="text"
                  component={renderField}
                  onInput={(e) => (e.target.value = ('' + e.target.value).toUpperCase())}
                  placeholder="Nhập mã đối tác"
                />
              </FormGroup>
            </Col>

            <Col>
              <FormGroup>
                <Label for="Name">
                  Tên đối tác <span style={{ color: 'red' }}>*</span>
                </Label>
                {this.props.defaultValue.Id ? <Field name="Id" type="hidden" component={renderField} /> : null}
                <Field
                  name="CustomerName"
                  type="text"
                  component={renderField}
                  onInput={(e) => (e.target.value = ('' + e.target.value).toUpperCase())}
                  label="Nhập vào tên đối tác"
                />
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="ContractNumber"> Số hợp đồng </Label>
            <Field type="text" name="ContractNumber" component={renderField} placeholder="Nhập vào số hợp đồng"></Field>
          </FormGroup>
          <Row>
            <Col>
              <FormGroup>
                <Label for="no">Loại lô hàng</Label>
                <Field
                  name="GoodTypeId"
                  type="select"
                  options={consignmentGoodTypes}
                  component={SelectInput}
                  placeholder="Chọn loại lô hàng"
                  //onChange={(value) => this.onSelectConsType(value)}
                  normalize={(value) => numberOf(value)}
                />
              </FormGroup>
            </Col>

            <Col>
              <FormGroup>
                <Label for="numberOfCar">Hình thức</Label>
                <Field
                  type="select"
                  name="TruckingTypeId"
                  options={truckingTypes}
                  component={SelectInput}
                  placeholder="Chọn hình thức vận chuyển hàng"
                  //onChange={(e) => this.onChangeSelectBox(e, SELECT_TYPE.GOODS_TYPES)}
                  normalize={(value) => numberOf(value)}
                ></Field>
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Loại hàng</Label>
                <Field
                  type="select"
                  name="GoodsCategoryId"
                  defaultValue="city"
                  options={goodData}
                  component={SearchableSelectInput}
                  placeholder="Chọn loại hàng"
                  showOnUnTouch={this.state.showOnUnTouch}
                ></Field>
              </FormGroup>
            </Col>
            {isIncludeCustomer ? (
              <Col>
                <FormGroup>
                  <Label for="exampleEmail">Nhóm khách hàng</Label>
                  <Field
                    type="select"
                    name="CustomerGroupInfoId"
                    // defaultValue="city"
                    options={PermissionGroupByCustomers}
                    component={SearchableSelectInput}
                    placeholder="Chọn nhóm quyền theo khách hàng"
                    showOnUnTouch={this.state.showOnUnTouch}
                  ></Field>
                </FormGroup>
              </Col>
            ) : null}
          </Row>
          {isIncludeCustomer ? (
            <Row>
              <Col>
                <FormGroup>
                  <Label for="startDate">Chiết khấu hàng rời (đ)</Label>
                  <Field
                    type="text"
                    name="BulkDiscountMoney"
                    component={renderField}
                    label="Nhập giá tiền"
                    normalize={(value) => formatNumberToReadableString(value)}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="startDate">Chiết khấu hàng kiện (đ)</Label>
                  <Field
                    type="text"
                    name="RetailDiscountMoney"
                    component={renderField}
                    label="Nhập giá tiền"
                    normalize={(value) => formatNumberToReadableString(value)}
                  />
                </FormGroup>
              </Col>
            </Row>
          ) : null}
          <Row>
            <Col>
              <FormGroup>
                <Label>Người đại diện</Label>
                <Field name="Spokesman" type="text" component={renderField} placeholder="Nhập người đại diện" />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label>Chức vụ</Label>
                <Field name="Position" type="text" component={renderField} placeholder="Nhập chức vụ" />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="city">
                  Tỉnh / Thành phố
                  {/* <span style={{ color: "red" }}>*</span> */}
                </Label>
                <Field
                  type="select"
                  name="CityId"
                  // defaultValue="city"
                  options={this.props.cities.map((city) => ({
                    label: city.CityName,
                    value: city.Id
                  }))}
                  component={SearchableSelectInput}
                  placeholder="Chọn tỉnh / thành phố"
                  onChange={this.handleOnCityChange}
                ></Field>
              </FormGroup>
            </Col>

            <Col>
              <FormGroup>
                <Label for="district">Quận / huyện /thị xã &nbsp;</Label>
                <Field
                  type="select"
                  name="DistrictId"
                  // defaultValue="district"
                  options={this.props.districts.map((district) => ({
                    label: district.DistrictName,
                    value: district.Id
                  }))}
                  component={SearchableSelectInput}
                  placeholder="Chọn quận / huyện /thị xã"
                  onChange={this.handleOnDistrictChange}
                  showOnUnTouch={this.state.showOnUnTouch}
                ></Field>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Xã / phường &nbsp;</Label>
                <Field
                  type="select"
                  name="SubDistrictId"
                  // defaultValue="city"
                  options={this.props.subdistricts.map((subdistrict) => ({
                    label: subdistrict.SubDistrictName,
                    value: subdistrict.Id
                  }))}
                  component={SearchableSelectInput}
                  placeholder="Chọn xã / phường"
                  showOnUnTouch={this.state.showOnUnTouch}
                ></Field>
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="a">Địa chỉ chi tiết</Label>
            <Field
              name="Address"
              type="text"
              component={renderField}
              // required={max250}
              placeholder="Nhập vào địa chỉ chi tiết"
            />
          </FormGroup>
          {checkDisplayFieldAddress ? (
            <Row>
              <Col>
                <FormGroup>
                  <Label for="StartingPointId">Điểm nhận hàng</Label>
                  <Field
                    type="select"
                    name="StartingPointId"
                    options={address}
                    component={SearchableSelectInput}
                    //   validate={checkValueSelect}
                    placeholder="Chọn địa chỉ mở rộng"
                  ></Field>
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="DestinationPointId">Điểm giao hàng</Label>
                  <Field
                    type="select"
                    name="DestinationPointId"
                    options={address}
                    component={SearchableSelectInput}
                    //   validate={checkValueSelect}
                    placeholder="Chọn địa chỉ mở rộng"
                  ></Field>
                </FormGroup>
              </Col>
            </Row>
          ) : null}

          <Row>
            <Col>
              <FormGroup>
                <Label for="Email">Email</Label>
                <Field
                  type="email"
                  name="Email"
                  component={renderTagsInput}
                  placeholder="Nhập địa chỉ email"
                  isValidFormat={doEmailHasCorrectFormat}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="Phone">Số điện thoại</Label>
                <Field
                  type="text"
                  name="PhoneNumber"
                  component={renderTagsInput}
                  placeholder="Nhập số điện thoại"
                  isValidFormat={doPhoneNumberHasCorrectFormat}
                  formatValue={formatPhoneNumber}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="Phone">VAT</Label>
                <Field type="number" name="Vat" component={renderField} placeholder="Nhập VAT" />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="Phone">Chiết khấu</Label>
                <Field
                  type="text"
                  name="DiscountMoney"
                  component={renderField}
                  placeholder="Nhập chiết khấu"
                  validate={[maxLength15]}
                  normalize={normalizeInputToReadableString}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="Tax">Mã số thuế</Label>
                <Field
                  name="TaxIdNo"
                  type="text"
                  component={renderField}
                  placeholder="Nhập vào mã số thuế"
                  mask={[/\d/, /\d/, '-', /\d/, /\d/, /\d/, /\d/, /\d/, /\d/, /\d/, ' ', /\d/, ' ', /\d/, /\d/, /\d/]}
                  normalize={(value) => value.replace(/[ _]+$/, '')}
                />
              </FormGroup>
            </Col>

            <Col>
              <FormGroup>
                <Label for="IsDeliveryWeightCalculating"> Tính theo ? </Label>
                <Field
                  type="select"
                  name="IsDeliveryWeightCalculating"
                  options={WEIGHT_CALCULATING_OPTIONS}
                  component={SearchableSelectInput}
                  placeholder="Chọn cách tính"
                  isClearable={false}
                ></Field>
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="a">Ghi chú</Label>
            <Field name="Note" type="textarea" component={renderField} label="Nhập vào ghi chú" />
          </FormGroup>
          <FormGroup className="submitSection">
            <Button
              className="submitBtn float-right"
              type="submit"
              disabled={submitting || pristine || invalid}
              color="success"
              onClick={this.props.handleSubmit(this.props.onHandleSubmit)}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            <Button
              className="submitBtn float-right"
              type="submit"
              disabled={submitting || pristine || invalid}
              color="success"
              onClick={this.props.handleSubmit((value) =>
                this.props.onHandleSubmit({ ...value, BTN_SAVE_AND_CONTINUE })
              )}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu và tiếp tục
            </Button>
            <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseModal()}>
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
          </FormGroup>
        </Form>
      </OverlayWrapper>
    );
  }
}

function validate(values) {
  // console.log('validate START', values);
  const errors = {};
  if (values.Vat > 100 || values.Vat < 0) {
    errors.Vat = 'VAT phải lớn hơn hoặc bằng 0 và bé hơn hoặc bằng 100';
  }
  // check CustomerName
  validateField(values, 'CustomerName', [required('Tên đối tác'), hasMaxLength('Tên đối tác', 100)], errors);
  // Check DisplayName
  validateField(values, 'Address', [hasMaxLength('Địa chỉ', 250)], errors);
  // if (values.City) {
  //   validateField(values, 'District', [required('này')], errors);
  //   validateField(values, 'SubDistrict', [required('này')], errors);
  // }
  // Check Email
  validateField(values, 'Email', [hasMaxLength('Email', 100), validateEmails('Email', 50)], errors);
  // Check PhoneNumber
  validateField(
    values,
    'PhoneNumber',
    [hasMaxLength('Số điện thoại', 100), validatePhoneNumbers('Số điện thoại', 50)],
    errors
  );
  validateField(values, 'TaxIdNo', [hasMaxLength('Mã số thuế', 100)], errors);
  validateField(values, 'Note', [hasMaxLength('Ghi chú', 250)], errors);
  validateField(values, 'PreConsignmentCode', [hasMaxLength('Mã lô', 100)], errors);
  // Check actived

  return errors;
}

const mapStateToProps = (state, props) => {
  return {
    ...state.customerStore,
    districts: state.employeesReducer.listDistrict,
    subdistricts: state.employeesReducer.listSubDistrict,
    goods: state.customerStore.goods,
    loading: state.customerStore.loading || state.employeesReducer.loadingSelect,
    initialValues: {
      ...props.defaultValue,
      GoodsCategoryId: props.defaultValue.GoodsCategoryId ?? 16,
      IsFuelInCompany: props.defaultValue.IsFuelInCompany ?? true,
      IsDeliveryWeightCalculating: props.defaultValue?.IsDeliveryWeightCalculating ?? false,
      DiscountMoney: normalizeInputToReadableString(props.defaultValue.DiscountMoney)
    },
    customerType: state.customerStore.customerType?.data,
    formValue: {
      CityId: selector(state, 'CityId'),
      DistrictId: selector(state, 'DistrictId'),
      SubDistrictId: selector(state, 'SubDistrictId'),
      CustomerType: selector(state, 'CustomerType')
    },
    formData: retrieveFormValues(state, 'customerManagement'),
    PermissionGroupByCustomers: normalizeToOptions(
      state.PermissionGroupByCustomerStore.allPermissionGroupByCustomers,
      'Name'
    ),
    allAddresses: state.addressStore.allAddresses,
    truckingTypes: state.truckingTypeStore.truckingTypes,
    consignmentGoodTypes: state.goodsTypeStore.consignmentGoodsType
  };
};

export default connect(mapStateToProps, {
  getDistrict,
  getSubDistrictByDistrict,
  actionGetGoodCategory,
  resetDistrict,
  resetSubDistrict,
  fetchAllPermissionGroupByCustomers,
  fetchAllRouteAddresses: fetchAllRouteAddresses,
  GetAllConsignmentGoodsType: actionGetAllConsignmentGoodsType,
  actionGetAllTruckType
})(
  reduxForm({
    form: 'customerManagement',
    validate
  })(MyForm)
);

const selector = formValueSelector('customerManagement');
