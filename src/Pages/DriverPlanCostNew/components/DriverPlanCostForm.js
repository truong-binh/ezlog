import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import { Button, Card, CardBody, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { normalizeInputToReadableString } from 'commons/MathUtils';
import { getObject, getValue } from 'commons/SelectUtils';
import { dispatchFunctionMap, isNull, isNullOrEmpty, retrieveFormValues } from 'commons/utils';
import { checkReturnDate, checkValueSelect, maxLength, maxValue, minValue } from 'commons/ValidateType';
import { required } from 'commons/ValidateUtils';
import { BTN_SAVE_AND_CONTINUE } from 'const/common';
import PropTypes from 'prop-types';
import { Field, FieldArray, reduxForm } from 'redux-form';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import { renderField, SearchableSelectInput } from 'views/FormComponent/CustomInput';

import DriverPlanGroup from './DriverPlanGroup';
import CreateInfosModal from 'views/CreateInfosModal/CreateInfosModal';
import { createRouteAddress, getRouteAddessByPortCategory } from 'actions';

export const DRIVER_PLAN_COST_FORM_NAME = 'DriverPlanCostForm';
const requireInput = required();
const maxValue100 = maxValue(100);
const minValue0 = minValue(0);
const maxLength11 = maxLength(11);
const maxLength5 = maxLength(5);
const maxLength6 = maxLength(6);

class DriverPlanCostForm extends Component {
  constructor(props) {
    super(props);
    this.state = {
      fieldNameCreate: {},
      modalAddressVisible: false,
      defaultValue: ''
    };
  }
  //#region render START
  renderGeneralInformation() {
    const { onChangeDepartureDate, onChangeReturnDate, onChangeStartingPoint } = this.props;
    return (
      <Fragment>
        <Card className="card-border-style">
          <CardBody className="card-color card-cover">
            <span className="label-card">
              <b>Thông tin chung</b>
            </span>
            <Row form>
              <Col>
                <FormGroup>
                  <Label for="no">
                    Ngày giờ đi <span className="text-danger">* </span>
                  </Label>
                  <Field
                    type="datetime-local"
                    name="DepartureDate"
                    component={renderField}
                    onChange={(e) => onChangeDepartureDate(e)}
                    validate={[requireInput]}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="ReturnDate">Ngày giờ về</Label>
                  <Field
                    type="datetime-local"
                    name="ReturnDate"
                    component={renderField}
                    validate={[checkReturnDate]}
                    onChange={(event) => onChangeReturnDate(event)}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="status">
                    Ngày điều xe <span className="text-danger">* </span>
                  </Label>
                  <Field type="datetime-local" name="TruckingDate" component={renderField} disabled />
                </FormGroup>
              </Col>
            </Row>

            <Row form>
              <Col>
                <FormGroup>
                  <Label for="status">
                    Điểm lấy hàng <span className="text-danger">* </span>
                  </Label>
                  <Field
                    type="select"
                    name="StartingPointId"
                    component={SearchableSelectInput}
                    // validate={[IsDeliveryDateAfterDeliveryDate]}
                    options={this.props.allAddresses.map((address) => ({
                      ...address,
                      label: address.Address,
                      value: address.Id
                    }))}
                    placeholder="Chọn điểm lấy hàng"
                    onChange={onChangeStartingPoint}
                    validate={[checkValueSelect]}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label>Khoảng cách</Label>
                  <Field
                    type="text"
                    name="Distance"
                    component={renderField}
                    label="Khoảng cách"
                    disabled
                    validate={[minValue0, maxLength6]}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label>Lợi nhuận (%)</Label>
                  <Field
                    type="text"
                    label="Nhập lợi nhuận"
                    component={renderField}
                    name="ProfitRate"
                    validate={[maxValue100, minValue0]}
                  />
                </FormGroup>
              </Col>
            </Row>
          </CardBody>
        </Card>
      </Fragment>
    );
  }
  renderTruckInfo() {
    const {
      formData: { CustomerId, ConsignmentId, TransportCompanyId, GroupCarsId, VehicleCategoryId },

      consignments,
      dispatchedDriverPlans,
      transportCompanies,
      departments,
      vehicles,
      moocs,

      onChangeTransportCompany,
      onChangeDepartments,
      onChangeTractorTrailer,
      onClickAddCar,
      onChangeJoiningTruckingPlanId,
      typeMooc,
      changeRomooc,
      typeCar,
      onChangeVehicleCategory
    } = this.props;
    const hasTransportCompanyData = !isNullOrEmpty(TransportCompanyId);
    let isInternalCompany = false;

    let isShowVehicle = false;
    if (hasTransportCompanyData) {
      const transportCompany = getObject(TransportCompanyId, transportCompanies);
      isInternalCompany = !isNullOrEmpty(transportCompany) && transportCompany.IsPrimaryCompany;
      const hasDepartmentdata = !isNullOrEmpty(GroupCarsId);
      if (!isInternalCompany || hasDepartmentdata) {
        isShowVehicle = true;
      }
    }
    const selectedConsignment = getObject(ConsignmentId, consignments);
    const CustomerIsPrimaryCompany = selectedConsignment?.Customer?.IsPrimaryCompany ? true : false;
    const customerOrConsignmentIsSelected = [CustomerId, ConsignmentId].some((item) => !isNull(item));
    const SMRMType = 2;

    const isSMRM = getValue(VehicleCategoryId) === SMRMType;

    // const couplingDriverPlanIsSelected = !isNull(JoiningTruckingPlanId);
    // const couplingDriverPlanHasTransportCompany = !isNull(JoiningTruckingPlanId?.TransportCompanyId ?? null);
    // const couplingDriverPlanHasDepartment = !isNull(JoiningTruckingPlanId?.GroupCarsId ?? null);
    // const couplingDriverPlanHasVehicle = !isNull(JoiningTruckingPlanId?.TractorTrailerId ?? null);
    // const couplingDriverPlanHasMooc = !isNull(JoiningTruckingPlanId?.SemiTrailerId ?? null);
    return (
      <Fragment>
        <Card className="card-border-style">
          <CardBody className="card-color card-cover">
            <span className="label-card">
              <b>Chọn xe</b>
            </span>
            <Row form>
              <Col>
                <FormGroup>
                  <Label for="goodtype">
                    Chủ xe <span className="text-danger">* </span>{' '}
                  </Label>
                  <Field
                    type="select"
                    name="TransportCompanyId"
                    // Không cho phép điều xe từ công ty của khách hàng
                    // trừ khi khách hàng là chủ công ty sử dụng phần mềm
                    options={transportCompanies}
                    component={SearchableSelectInput}
                    placeholder="Chọn chủ xe"
                    onChange={(value) => onChangeTransportCompany(value)}
                    disabled={this.props?.formData?.screenName === 'Map'}
                    validate={[checkValueSelect]}
                  ></Field>
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="customer">
                    Số xe <span className="text-danger">* </span>
                  </Label>
                  <Field
                    type="select"
                    name="TractorTrailerId"
                    options={vehicles}
                    component={SearchableSelectInput}
                    placeholder="Chọn xe"
                    onChange={onChangeTractorTrailer}
                    validate={[checkValueSelect]}
                    disabled={this.props?.formData?.screenName === 'Map'}
                  ></Field>
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="customer">Loại xe</Label>
                  <Field
                    type="select"
                    name="VehicleCategoryId"
                    options={typeCar}
                    component={SearchableSelectInput}
                    placeholder="Chọn loại xe"
                    onChange={onChangeVehicleCategory}
                    disabled={this.props?.formData?.screenName === 'Map'}
                  ></Field>
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="customer">Số mooc</Label>
                  <Field
                    type="select"
                    name="SemiTrailerId"
                    options={moocs}
                    component={SearchableSelectInput}
                    placeholder="Chọn số mooc"
                    onChange={changeRomooc}
                    disabled={isSMRM}
                  ></Field>
                </FormGroup>
              </Col>
            </Row>
            {this.renderDriverInfo()}
          </CardBody>
        </Card>
      </Fragment>
    );
  }

  renderDriverInfo() {
    const {
      formData: { TractorTrailerId, JoiningTruckingPlanId },
      employees,
      onChangeDriver,
      onChangeAssistantDriver
    } = this.props;
    const couplingDriverPlanIsSelected = !isNull(JoiningTruckingPlanId);
    const couplingDriverPlanHasDriver = !isNull(JoiningTruckingPlanId?.EmployeeId ?? null);
    const couplingDriverPlanHasAssistantDriver = !isNull(JoiningTruckingPlanId?.AssistantDriverId ?? null);
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="goodtype">Tên lái xe</Label>
              <Field
                type="select"
                name="EmployeeId"
                options={this.props.employees}
                component={SearchableSelectInput}
                placeholder="Chọn lái xe"
                onChange={(e) => onChangeDriver(e)}
                disabled={couplingDriverPlanIsSelected && couplingDriverPlanHasDriver}
              ></Field>
            </FormGroup>
          </Col>

          <Col>
            <FormGroup>
              <Label for="customer">Số điện thoại</Label>
              <Field type="text" name="driverPhone" component={renderField} label="Số điện thoại" readOnly />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="goodtype">Tên phụ xe</Label>
              <Field
                type="select"
                name="AssistantDriverId"
                options={employees}
                component={SearchableSelectInput}
                placeholder="Chọn phụ xe"
                onChange={(e) => onChangeAssistantDriver(e)}
                disabled={couplingDriverPlanIsSelected && couplingDriverPlanHasAssistantDriver}
              ></Field>
            </FormGroup>
          </Col>

          <Col>
            <FormGroup>
              <Label for="customer">Số điện thoại</Label>
              <Field type="text" name="assistantDriverPhone" component={renderField} label="Số điện thoại" readOnly />
            </FormGroup>
          </Col>
        </Row>
      </Fragment>
    );
  }

  renderNormInfo() {
    const {
      onChangeTruckingFee,
      onChangeRentedTruckingFee,
      onChangeTravelAllowance,
      statuses,
      onHandleUpdateTruckingSalary,
      receiveStatuses
    } = this.props;
    return (
      <Fragment>
        <Card className="card-border-style">
          <CardBody className="card-color card-cover">
            <span className="label-card">
              <b>Thông tin tiền đường</b>
            </span>
            <Row form>
              <Col>
                <FormGroup>
                  <Label>Tiền ăn</Label>
                  <Field
                    type="text"
                    name="MealAllowance"
                    component={renderField}
                    normalize={normalizeInputToReadableString}
                    label="Nhập tiền ăn"
                    onChange={(value) => onChangeTravelAllowance(value, 'MealAllowance')}
                    validate={[minValue0, maxLength11]}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label>Tiền luật</Label>
                  <Field
                    type="text"
                    name="LawFee"
                    component={renderField}
                    normalize={normalizeInputToReadableString}
                    label="Nhập tiền luật"
                    onChange={(value) => onChangeTravelAllowance(value, 'LawFee')}
                    validate={[minValue0, maxLength11]}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="no">Tiền vé</Label>
                  <Field
                    type="text"
                    name="TicketFee"
                    component={renderField}
                    normalize={normalizeInputToReadableString}
                    label="Nhập tiền vé"
                    onChange={(value) => onChangeTravelAllowance(value, 'TicketFee')}
                    validate={[minValue0, maxLength11]}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="no">Rửa, sửa xe</Label>
                  <Field
                    type="text"
                    name="WashFee"
                    component={renderField}
                    normalize={normalizeInputToReadableString}
                    label="Nhập tiền rửa xe"
                    validate={[minValue0, maxLength11]}
                  />
                </FormGroup>
              </Col>
            </Row>
            <Row form>
              <Col>
                <FormGroup>
                  <Label>Tiền phát sinh</Label>
                  <Field
                    name="IncurredFee"
                    type="text"
                    component={renderField}
                    normalize={normalizeInputToReadableString}
                    label="Nhập tiền phát sinh"
                    onChange={(value) => onChangeTravelAllowance(value, 'IncurredFee')}
                    validate={[minValue0, maxLength11]}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label
                  // sử dụng lại Chi phí khác thay vì lương chuyến
                  // style={{ color: 'blue', cursor: 'pointer' }}
                  // onClick={() => onHandleUpdateTruckingSalary()}
                  >
                    {/* Lương chuyến */}
                    Chi phí khác
                  </Label>{' '}
                  <Field
                    name="OtherFee"
                    type="text"
                    component={renderField}
                    normalize={normalizeInputToReadableString}
                    label="Nhập chi phí khác"
                    onChange={(value) => onChangeTravelAllowance(value, 'OtherFee')}
                    validate={[minValue0, maxLength11]}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="no">Tiền đường</Label>
                  <Field
                    type="text"
                    name="TravelAllowance"
                    component={renderField}
                    normalize={normalizeInputToReadableString}
                    label="Tổng tiền đường"
                    disabled
                    validate={[minValue0, maxLength11]}
                    // Change = tổng các phí tiền đường - tiền vé
                  />
                </FormGroup>
              </Col>
              {/* <Col>
                <FormGroup>
                  <Label for="no">Sửa xe</Label>
                  <Field
                    type="text"
                    name="RepairFee"
                    component={renderField}
                    normalize={normalizeInputToReadableString}
                    label="Nhập tiền sửa xe"
                    validate={[minValue0, maxLength11]}
                  />
                </FormGroup>
              </Col> */}
            </Row>

            <Row form>
              <Col>
                <FormGroup>
                  <Label for="no">Định mức dầu (l)</Label>
                  <Field
                    type="text"
                    name="StandardOil"
                    component={renderField}
                    normalize={normalizeInputToReadableString}
                    label="Nhập dịnh mức dầu"
                    onChange={(e) => this.props.onChangeOilMoney(e, 'StandardOil')}
                    validate={[minValue0, maxLength5]}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="no">Giá dầu</Label>
                  <Field
                    type="text"
                    name="OilPrice"
                    component={renderField}
                    normalize={normalizeInputToReadableString}
                    label="Nhập giá dầu"
                    onChange={(e) => this.props.onChangeOilMoney(e, 'OilPrice')}
                    validate={[minValue0, maxLength11]}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="no">Thành tiền</Label>
                  <Field
                    type="text"
                    name="OilMoney"
                    component={renderField}
                    normalize={normalizeInputToReadableString}
                    disabled
                    label="Thành tiền"
                    validate={[minValue0, maxLength11]}
                  />
                </FormGroup>
              </Col>
            </Row>
            <Row form>
              <Col>
                <FormGroup>
                  <Label for="no">Trạng thái trả cước</Label>
                  <Field
                    type="text"
                    name="TrunckingStatusId"
                    component={SearchableSelectInput}
                    placeholder="Chọn trạng thái trả cước"
                    options={statuses}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="no">Trả cước</Label>
                  <Field
                    type="text"
                    name="ReceiveStatusId"
                    component={SearchableSelectInput}
                    placeholder="Chọn trả cước"
                    options={receiveStatuses}
                  />
                </FormGroup>
              </Col>
            </Row>
            {/* <FormGroup>
              <Label for="Note">Ghi chú</Label>
              <Field type="textarea" name="Note" component={renderField} placeholder="Nhập ghi chú" />
            </FormGroup> */}
          </CardBody>
        </Card>
      </Fragment>
    );
  }

  renderFooterButton() {
    const {
      invalid,
      pristine,
      submitting,
      onCloseModal,
      onHandleSubmit,
      onOpenTemplateModal,
      handleSubmit,
      loading,
      isAllContSelected,
      formData: {
        CustomerId,
        GoodsCategoryId,
        TruckingTypeId,
        Routes,
        TractorTrailerId,
        TruckingFee,
        RentedTruckingFee,
        StandardOil,
        TravelAllowance
      }
    } = this.props;
    // const hasSelectedAllCont = isAllContSelected();
    const checkingFields = {
      CustomerId,
      GoodsCategoryId,
      TruckingTypeId,
      StartingPointId: getValue(Routes?.[0].StartingPointId ?? null),
      DestinationId: getValue(Routes?.[0].DestinationId ?? null),
      TractorTrailerId,
      TruckingFee,
      RentedTruckingFee,
      StandardOil,
      TravelAllowance
    };
    const templateRequiredFieldsInputed = Object.keys(checkingFields).every((field) => !isNull(checkingFields[field]));
    return (
      <Fragment>
        {/* footer */}
        <div
        //  style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }}
        >
          {/* <div>
            <Button
              className="float-right  mt-2"
              color="success"
              disabled={invalid || submitting || pristine || !templateRequiredFieldsInputed}
              onClick={handleSubmit((values) => onOpenTemplateModal(values))}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu mẫu
            </Button>
          </div> */}
          <div>
            <Button
              className="float-right  mt-2"
              color="success"
              // type="submit"
              disabled={submitting || pristine || loading}
              onClick={handleSubmit((values) => onHandleSubmit(values))}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            <Button
              className="float-right  mt-2"
              style={{ backgroundColor: '#41BE6B', color: 'white' }}
              // type="submit"
              disabled={submitting || pristine || loading}
              onClick={handleSubmit((values) => onHandleSubmit(values, BTN_SAVE_AND_CONTINUE))}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu và tiếp tục
            </Button>

            <Button className="float-right  mt-2" color="secondary" onClick={() => onCloseModal()}>
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
          </div>
        </div>
      </Fragment>
    );
  }

  setAddressModalVisible = (value, fieldName, defaultValue) => {
    this.setState({
      modalAddressVisible: value,
      fieldNameCreate: fieldName,
      defaultValue
    });
  };

  renderDriverPlanGroup() {
    return (
      <FieldArray
        name="TruckingPlanGroup"
        component={DriverPlanGroup}
        // Customer={Suppliers}
        onAddNewField={this.props.onAddNewField}
        onRemoveField={this.props.onRemoveField}
        onChangeUnitPrice={this.props.onChangeUnitPrice}
        formData={this.props.formData}
        customers={this.props.customers}
        consignments={this.props.consignments}
        truckingTypes={this.props.truckingTypes}
        goodCategories={this.props.goodCategories}
        allAddresses={this.props.allAddresses}
        containers={this.props.containers}
        getTruckingCount={this.props.getTruckingCount}
        getMaxDispatchedContCount={this.props.getMaxDispatchedContCount}
        getContSerialNo1Options={this.props.getContSerialNo1Options}
        getContSerialNo2Options={this.props.getContSerialNo2Options}
        onChangeConsignment={this.props.onChangeConsignment}
        onInputChange={this.props.onInputChange}
        onChangeFieldRelateToVolumn={this.props.onChangeFieldRelateToVolumn}
        onChangeCustomer={this.props.onChangeCustomer}
        onChangeDestination={this.props.onChangeDestination}
        onChangeDistance={this.props.onChangeDistance}
        onCreateAddressOption={this.props.onCreateAddressOption}
        onChangeTruckingType={this.props.onChangeTruckingType}
        onChangeIsContainerList={this.props.onChangeIsContainerList}
        onChangeGoodsCategory={this.props.onChangeGoodsCategory}
        onChangeReceiveWeight={this.props.onChangeReceiveWeight}
        onChangeTruckingFeePrice={this.props.onChangeTruckingFeePrice}
        calculatingType={this.props.calculatingType}
        onChangeCalculatingType={this.props.onChangeCalculatingType}
        setAddressModalVisible={this.setAddressModalVisible}
      />
    );
  }

  renderAddressForm = () => {
    const addresses =
      this.props.allAddresses?.map((e) => {
        return {
          value: e.Id,
          label: e.Address
        };
      }) ?? [];
    return (
      <OverlayWrapper>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="a">
                  Địa chỉ <span className="text-danger">*</span>
                </Label>
                <Field name="Address" type="text" component={renderField} placeholder="Nhập địa chỉ" />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="RelatedAddressId">Địa chỉ mở rộng</Label>
                <Field
                  type="select"
                  name="RelatedAddressId"
                  options={addresses}
                  component={SearchableSelectInput}
                  //   validate={checkValueSelect}
                  placeholder="Chọn địa chỉ mở rộng"
                ></Field>
              </FormGroup>
            </Col>
          </Row>
        </Form>
      </OverlayWrapper>
    );
  };

  onCreateAddress = (formValue) => {
    if (!formValue.Address) return;
    const { fieldNameCreate } = this.state;
    const address = {
      Address: formValue.Address,
      RelatedAddressId: formValue?.RelatedAddressId?.value,
      RelatedAddress: formValue?.RelatedAddressId?.label,
      IsActived: true,
      Latitude: null,
      Longitude: null
    };
    this.props.createRouteAddress(address).then((res) => {
      let changedValue = res.action.payload.data.data;
      changedValue = {
        ...changedValue,
        value: changedValue.Id,
        label: changedValue.Address
      };
      this.props.getRouteAddessByPortCategory('').then((res1) => {
        this.props.change(`TruckingPlanGroup[${fieldNameCreate.index}][${fieldNameCreate.fieldName}]`, changedValue);
        this.setAddressModalVisible(false);
      });
    });
  };

  render() {
    const { onHandleSubmit, handleSubmit } = this.props;
    const showLoader = this.props.loading;
    return (
      <div>
        <OverlayWrapper active={showLoader}>
          <CreateInfosModal
            modalVisible={this.state.modalAddressVisible}
            setModalVisible={this.setAddressModalVisible}
            onSubmit={this.onCreateAddress}
            defaultValue={this.state.defaultValue}
            title="Tạo mới địa chỉ"
          >
            {this.renderAddressForm()}
          </CreateInfosModal>
          {/* <CardBody> */}
          <Form id="form-create-driver" onSubmit={handleSubmit((values) => onHandleSubmit(values))}>
            {this.renderTruckInfo()}
            {this.renderGeneralInformation()}
            {this.renderDriverPlanGroup()}
            {this.renderNormInfo()}

            {this.renderFooterButton()}
          </Form>
          {/* </CardBody> */}
        </OverlayWrapper>
      </div>
    );
  }
  //#endregion
}

function getContCategory(cont, containers) {
  const foundCont = getObject(cont, containers);
  if (!foundCont || !foundCont.ContCategory) return null;
  // const result = { ...cont.ContCategory, value: cont.ContCategory.Id, label: cont.ContCategory.Abbr};
  const result = foundCont.ContCategory.Abbr;
  return result;
}

DriverPlanCostForm.propTypes = {
  loading: PropTypes.bool,
  onCloseModal: PropTypes.func,
  onHandleSubmit: PropTypes.func,
  //Route props
  allAddressesLoading: PropTypes.bool,
  allAddresses: PropTypes.arrayOf(PropTypes.object),
  onCreateAddressOption: PropTypes.func,
  onAddNewRouteGroup: PropTypes.func,
  onRemoveRouteGroup: PropTypes.func,
  onChangeStartingPoint: PropTypes.func,
  onChangeDestination: PropTypes.func,
  onChangeDistance: PropTypes.func,
  onChangeIsLoad: PropTypes.func,
  //Consignment Info
  onChangeConsignment: PropTypes.func,
  // Trucking type info
  isAllContSelected: PropTypes.func,
  onChangeIsContainerList: PropTypes.func,
  onChangeContSerialNoId1: PropTypes.func,
  onChangeFullContCategoryId1: PropTypes.func,
  getMaxDispatchedContCount: PropTypes.func,
  getTruckingCount: PropTypes.func,
  //Date time
  onChangeDepartureDate: PropTypes.func,
  onChangeReturnDate: PropTypes.func,
  // transport company + car + driver
  onChangeTransportCompany: PropTypes.func,
  onChangeDepartments: PropTypes.func,
  onChangeTractorTrailer: PropTypes.func,
  onChangeDriver: PropTypes.func,
  onChangeAssistantDriver: PropTypes.func,
  // extra info
  onChangeOverTime: PropTypes.func,
  onChangeOverTimePrice: PropTypes.func,
  changeRomooc: PropTypes.func,
  onChangeOilMoney: PropTypes.func,
  onChangeTravelAllowance: PropTypes.func,
  onHandleUpdateTruckingSalary: PropTypes.func,
  onChangeVehicleCategory: PropTypes.func,
  onChangeTruckingType: PropTypes.func
};

function getInitialValues(state, props) {
  const initialValues = state.driverPlanCostStore.addingDriverPlan;
  return initialValues;
}

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, DRIVER_PLAN_COST_FORM_NAME);
  return {
    ...props,
    initialValues: getInitialValues(state, props),
    formData
    // select options END
  };
}

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    createRouteAddress: createRouteAddress,
    getRouteAddessByPortCategory: getRouteAddessByPortCategory
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

function validate(values) {
  const errors = {};
  if (values.Routes?.length) {
    errors.Routes = [];
    values.Routes.forEach((route, index) => {
      if (route?.Distance && !route.StartingPointId) {
        errors.Routes.push({
          StartingPointId: 'Vui lòng chọn điểm đi'
        });
      }
      if (route?.Distance && !route.DestinationId) {
        errors.Routes.push({
          DestinationId: 'Vui lòng chọn điểm đến'
        });
      }
    });
  }
  return errors;
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(reduxForm({ form: DRIVER_PLAN_COST_FORM_NAME, validate })(DriverPlanCostForm));
