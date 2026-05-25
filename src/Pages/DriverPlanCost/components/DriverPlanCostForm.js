import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import { Button, CardBody, Col, Form, FormGroup, Input, Label, Row } from 'reactstrap';
import { createRouteAddress, getRouteAddessByPortCategory } from 'actions';
import { formatNumberToReadableString, normalizeInputToReadableString } from 'commons/MathUtils';
import { getLabel, getObject, getValue } from 'commons/SelectUtils';
import { dispatchFunctionMap, isNull, isNullOrEmpty, retrieveFormValues } from 'commons/utils';
import { checkContNo, checkReturnDate, IsDeliveryDateAfterDeliveryDate } from 'commons/ValidateType';
import { hasMaxLength, required, validateFields } from 'commons/ValidateUtils';
import {
  BTN_SAVE_AND_CONTINUE,
  DISPATCH_CAR_SCR,
  DRIVER_PLAN_STATUSES,
  GOOD_TYPE,
  ODR_MNG_INPUT_TRUCKING_TYPE_OPTIONS,
  TRUCKING_FEE_BY_WEIGHT_OPTIONS,
  TRUCKING_TYPE
} from 'const/common';
import moment from 'moment';
import PropTypes from 'prop-types';
import { Field, FieldArray, reduxForm } from 'redux-form';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import CreateInfosModal from 'views/CreateInfosModal/CreateInfosModal';
import {
  CreatableSelectInput,
  renderCheckboxField,
  renderField,
  SearchableSelectInput,
  SelectInput
} from 'views/FormComponent/CustomInput';

import RouteGroups from './RouteGroups';
export const DRIVER_PLAN_COST_FORM_NAME = 'DriverPlanCostForm';
const requireInput = required();

class DriverPlanCostForm extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      fieldNameCreate: {},
      modalAddressVisible: false,
      defaultValue: ''
    };
  }
  //#region render START
  renderTemplateConsignmentInfo() {
    const {
      templates,
      consignments,
      customers,
      goodCategories,
      formData,
      onChangeConsignment,
      onChangeDriverPlanTemplate,
      onChangeCustomer,
      setModalVisible,
      onInputChange
    } = this.props;
    const { ConsignmentId } = formData;
    const consignmentIsSelected = !isNull(ConsignmentId);
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="goodtype">Chọn mẫu</Label>
              <Field
                type="select"
                name="TemplateId"
                options={templates}
                component={SearchableSelectInput}
                placeholder="Chọn mẫu"
                onChange={(template) => onChangeDriverPlanTemplate(template)}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="no">Mã lô {ConsignmentId && <span className="text-danger"> * </span>}</Label>
              <Field
                type="select"
                name="ConsignmentId"
                options={consignments}
                component={SearchableSelectInput}
                onChange={(value) => onChangeConsignment(value)}
                onInputChange={(value) => onInputChange(value)}
                placeholder="Chọn mã lô"
              />
              <Field type="hidden" name="GoodTypeId" component={renderField} placeholder="Chọn loại hàng" disabled />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="goodtype">
                Khách hàng <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="CustomerId"
                options={customers}
                component={CreatableSelectInput}
                placeholder="Chọn khách hàng"
                disabled={consignmentIsSelected}
                validate={[requireInput]}
                onChange={onChangeCustomer}
                onCreateOption={(value) => setModalVisible(true, 'CustomerId', value)}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="no">Loại hàng</Label>
              <Field
                type="select"
                name="GoodsCategoryId"
                options={goodCategories}
                component={SearchableSelectInput}
                placeholder="Chọn loại hàng"
                disabled={consignmentIsSelected}
                // validate={[requireInput]}
              />
            </FormGroup>
          </Col>
        </Row>
      </Fragment>
    );
  }

  renderSelectTruckingType() {
    const {
      formData: { ConsignmentId }
    } = this.props;
    const consignmentIsSelected = !isNull(ConsignmentId);
    return (
      <Row form>
        <Col>
          <FormGroup>
            <Label for="numberOfCar">
              Hình thức <span className="text-danger"> * </span>
            </Label>
            <Field
              type="select"
              name="TruckingTypeId"
              options={ODR_MNG_INPUT_TRUCKING_TYPE_OPTIONS}
              component={SelectInput}
              placeholder="Chọn hình thức vận chuyển hàng"
              normalize={(value) => (value ? parseInt(value) : 0)}
              disabled={consignmentIsSelected}
              validate={[requireInput]}
            ></Field>
          </FormGroup>
        </Col>
      </Row>
    );
  }

  renderFirstTypingInputableCont() {
    const { containers, onChangeFullContCategoryId1 } = this.props;
    return (
      <Row form>
        <Col>
          <FormGroup>
            <Label for="startDate">Số cont1</Label>
            <Field
              type="text"
              name="FullContSerialNo1"
              component={renderField}
              label="Nhập số cont 1"
              validate={[checkContNo]}
              normalize={(value) => {
                const cont = value.toUpperCase();
                return cont;
              }}
            />
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label for="startDate">
              Loại cont1 <span className="text-danger">* </span>{' '}
            </Label>
            <Field
              type="select"
              name="FullContCategoryId1"
              options={containers}
              component={SearchableSelectInput}
              placeholder="Nhập loại cont 1"
              validate={[requireInput]}
              onChange={(e) => onChangeFullContCategoryId1(e)}
            />
          </FormGroup>
        </Col>
      </Row>
    );
  }

  renderSecondTypingInputableCont() {
    const {
      formData: { FullContSerialNo2 },
      containers
    } = this.props;
    return (
      <Row form>
        <Col>
          <FormGroup>
            <Label for="startDate">Số cont2</Label>
            <Field
              type="text"
              name="FullContSerialNo2"
              component={renderField}
              label="Nhập số cont 2"
              validate={[checkContNo]}
              normalize={(value) => {
                const cont = value.toUpperCase();
                return cont;
              }}
            />
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label for="startDate">
              Loại cont2
              {!isNullOrEmpty(FullContSerialNo2) && <span className="text-danger"> * </span>}
            </Label>
            <Field
              type="select"
              name="FullContCategoryId2"
              options={containers.filter((container) => {
                const containerLabel = getLabel(container, containers);
                return !containerLabel || containerLabel.startsWith('20');
              })}
              component={SearchableSelectInput}
              placeholder="Nhập loại cont 2"
              validate={!isNullOrEmpty(FullContSerialNo2) ? [requireInput] : []}
            />
          </FormGroup>
        </Col>
      </Row>
    );
  }

  renderSelectableCont() {
    const {
      containers,
      formData: { ContSerialNoId1, ContSerialNoId2 },
      onChangeContSerialNoId1,
      getMaxDispatchedContCount,
      getTruckingCount,
      getContSerialNo1Options,
      getContSerialNo2Options
    } = this.props;
    const maxDispatchedContCount = getMaxDispatchedContCount();
    const truckingCount = getTruckingCount();

    const contSerialNoId1Containers = getContSerialNo1Options();
    const contSerialNoId2Containers = getContSerialNo2Options();

    const ContSerialNoId1IsSelected = !isNull(ContSerialNoId1);
    const ContSerialNoId2IsSelected = !isNull(ContSerialNoId2);

    const Cont1Category = getContCategory(ContSerialNoId1, containers);
    const cont1Is20 = Cont1Category?.startsWith('20') ?? false;

    const contSerialNoId2ContainersLength = contSerialNoId2Containers?.length ?? 0;
    const cont2OptionsIsNotEmpty = contSerialNoId2ContainersLength > 0;

    return (
      <Fragment>
        {truckingCount < maxDispatchedContCount ? (
          <Row form>
            <Col md={ContSerialNoId1IsSelected ? 4 : 12}>
              <FormGroup>
                <Label for="startDate">
                  Số cont1 <span className="text-danger">* </span>{' '}
                </Label>
                <Field
                  type="select"
                  name="ContSerialNoId1"
                  options={contSerialNoId1Containers}
                  component={SearchableSelectInput}
                  placeholder={'Chọn số cont 1'}
                  onChange={(e) => onChangeContSerialNoId1(e)}
                  validate={[requireInput]}
                />
              </FormGroup>
            </Col>

            {ContSerialNoId1IsSelected && (
              <Fragment>
                <Col md={4}>
                  <FormGroup>
                    <Label for="endDate">Loại cont1</Label>
                    <Input type="text" readOnly value={ContSerialNoId1?.ContCategory?.Abbr} />
                  </FormGroup>
                </Col>
                <Col md={4}>
                  <FormGroup>
                    <Label for="startDate">Số seal1</Label>
                    <Input type="text" readOnly value={ContSerialNoId1?.SealNo} />
                  </FormGroup>
                </Col>
              </Fragment>
            )}
          </Row>
        ) : null}

        {cont1Is20 && cont2OptionsIsNotEmpty && truckingCount + 1 < maxDispatchedContCount ? (
          <Row form>
            <Col md={ContSerialNoId2IsSelected ? 4 : 12}>
              <FormGroup>
                <Label for="startDate">Số cont2</Label>
                <Field
                  type="select"
                  name="ContSerialNoId2"
                  options={contSerialNoId2Containers}
                  component={SearchableSelectInput}
                  placeholder="Chọn số cont 2"
                />
              </FormGroup>
            </Col>

            {ContSerialNoId2IsSelected && (
              <Fragment>
                <Col md={4}>
                  <FormGroup>
                    <Label for="endDate">Loại cont2</Label>
                    <Input type="text" readOnly value={ContSerialNoId2?.ContCategory?.Abbr} />
                  </FormGroup>
                </Col>
                <Col md={4}>
                  <FormGroup>
                    <Label for="startDate">Số seal2</Label>
                    <Input type="text" readOnly value={ContSerialNoId2?.SealNo} />
                  </FormGroup>
                </Col>
              </Fragment>
            )}
          </Row>
        ) : null}
      </Fragment>
    );
  }

  renderTypingInputableCont() {
    const {
      formData: { ConsignmentId, FullContCategoryId1 },
      containers,
      getTruckingCount,
      getMaxDispatchedContCount
    } = this.props;
    const consignmentIsSelected = !isNull(ConsignmentId);

    const FullContCategoryId1Label = getLabel(FullContCategoryId1, containers);
    const fullContCategoryId1IsCont20 = FullContCategoryId1Label && FullContCategoryId1Label.startsWith('20');

    const maxDispatchedContCount = getMaxDispatchedContCount();
    const truckingCount = getTruckingCount();
    return (
      <Fragment>
        {(!consignmentIsSelected || truckingCount < maxDispatchedContCount) && this.renderFirstTypingInputableCont()}

        {fullContCategoryId1IsCont20 &&
          (!consignmentIsSelected || truckingCount + 1 < maxDispatchedContCount) &&
          this.renderSecondTypingInputableCont()}
      </Fragment>
    );
  }

  renderBulkInfo() {
    const {
      formData: { ConsignmentId },
      consignments
    } = this.props;
    const consignment = getObject(ConsignmentId, consignments);
    const consignmentIsSelected = !isNull(consignment);
    const wastageRate = consignment?.WastageRate ?? null;
    const consignmentHasWastageRate = !isNull(wastageRate);
    return (
      <Row form>
        <Col>
          <FormGroup>
            <Label for="startDate">Lượng lái xe nhận (kg)</Label>
            <Field
              type="text"
              name="ReceiveWeight"
              component={renderField}
              label="Nhập lượng lái xe nhận"
              normalize={(value) => formatNumberToReadableString(value)}
            />
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label for="startDate">Lượng lái xe giao (kg)</Label>
            <Field
              type="text"
              name="DeliveryWeight"
              component={renderField}
              label="Nhập lượng lái xe giao"
              normalize={(value) => formatNumberToReadableString(value)}
            />
          </FormGroup>
        </Col>
        {/* <Col>
        <FormGroup>
          <Label for="goodtype"> Hao hụt cho phép (kg) </Label>
          <Field
            name="AcceptableWastageWeight"
            type="text"
            component={renderField}
            label="Nhập hao hụt cho phép"
            validate={[max15]}
            normalize={(value) => normalizeInputToReadableString(value, false, true)}
          />
        </FormGroup>
      </Col> */}
        <Col>
          <FormGroup>
            <Label for="goodtype"> Tỷ lệ hao hụt (%) </Label>
            <Field
              name="WastageRate"
              type="text"
              component={renderField}
              label="Nhập tỷ lệ hao hụt"
              normalize={(value) => normalizeInputToReadableString(value, false, true)}
              disabled={consignmentIsSelected && consignmentHasWastageRate}
            />
          </FormGroup>
        </Col>
      </Row>
    );
  }

  renderPackgeInfo() {
    const { onChangeLength, onChangeWidth, onChangeHeight } = this.props;
    // const {
    //   formData: { ConsignmentId }
    // } = this.props;
    // const consignmentIsSelected = !isNull(ConsignmentId);
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="no">Dài (m)</Label>
              <Field
                type="text"
                name="Length"
                component={renderField}
                label="Nhập chiều dài kiện"
                normalize={(value) => normalizeInputToReadableString(value, false, true)}
                onChange={onChangeLength}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="no">Rộng (m)</Label>
              <Field
                type="text"
                name="Width"
                component={renderField}
                label="Nhập chiều rộng kiện"
                normalize={(value) => normalizeInputToReadableString(value, false, true)}
                onChange={onChangeWidth}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="no">Cao (m)</Label>
              <Field
                type="text"
                name="Height"
                component={renderField}
                label="Nhập chiều cao kiện"
                normalize={(value) => normalizeInputToReadableString(value, false, true)}
                onChange={onChangeHeight}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="TotalWeight">
                Trọng lượng (kg)<span className="text-danger"> * </span>
              </Label>
              <Field
                type="text"
                name="TotalWeight"
                component={renderField}
                label="Nhập trọng lượng"
                normalize={(value) => normalizeInputToReadableString(value, false, true)}
                validate={[requireInput]}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="no">
                Số kiện<span className="text-danger"> * </span>
              </Label>
              <Field
                type="text"
                name="PackageQuantity"
                component={renderField}
                label="Nhập số kiện"
                normalize={(value) => normalizeInputToReadableString(value, false, true)}
                validate={[requireInput]}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="no">Thể tích (m3)</Label>
              <Field type="text" name="Volume" component={renderField} label="Nhập thể tích" disabled />
            </FormGroup>
          </Col>
        </Row>
      </Fragment>
    );
  }

  renderTruckingTypeInfo() {
    const {
      formData: { TruckingTypeId, IsContainerList, CustomerId, GoodTypeId },
      onChangeIsContainerList
    } = this.props;
    const truckingTypeIsCont = TruckingTypeId === TRUCKING_TYPE.CONT;
    const truckingTypeIsBulk = TruckingTypeId === TRUCKING_TYPE.BULK;

    const truckingTypeIsPackage = TruckingTypeId === TRUCKING_TYPE.RETAIL;
    const goodTypeIsRetailConsignment = GoodTypeId === GOOD_TYPE.RETAIL_ODR_MNG;
    const goodTypeIsNormalConsignment = GoodTypeId === GOOD_TYPE.INPUT_ODR_MNG;

    return (
      !isNull(CustomerId) && (
        <Fragment>
          <Row form style={{ marginTop: '23px' }}>
            <Col md={12}>
              <Label for="no">Hình thức vận chuyển hàng</Label>
            </Col>
          </Row>
          <CardBody style={{ border: 'solid 1px #c8ced3' }}>
            {this.renderSelectTruckingType()}
            {goodTypeIsRetailConsignment && truckingTypeIsCont && (
              <Row form>
                <Col>
                  <FormGroup>
                    <Label style={{ display: 'inline-flex' }}>
                      <Field
                        idName="IsContainerList"
                        type="checkbox"
                        name="IsContainerList"
                        component={renderCheckboxField}
                        onChange={onChangeIsContainerList}
                      ></Field>
                      Chọn container từ danh sách
                    </Label>
                  </FormGroup>
                </Col>
              </Row>
            )}
            {truckingTypeIsCont && (goodTypeIsNormalConsignment || IsContainerList) && this.renderSelectableCont()}
            {truckingTypeIsCont && goodTypeIsRetailConsignment && !IsContainerList && this.renderTypingInputableCont()}
            {truckingTypeIsBulk && this.renderBulkInfo()}
            {truckingTypeIsPackage && this.renderPackgeInfo()}
          </CardBody>
        </Fragment>
      )
    );
  }

  renderDateTime() {
    const { onChangeDepartureDate, onChangeReturnDate } = this.props;
    return (
      <Fragment>
        <Row form>
          <Col md={6}>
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
          <Col md={6}>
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
        </Row>

        <Row form>
          <Col md={6}>
            <FormGroup>
              <Label for="status">Ngày điều xe</Label>
              <Field type="datetime-local" name="TruckingDate" component={renderField} disabled />
            </FormGroup>
          </Col>

          <Col md={6}>
            <FormGroup>
              <Label for="status">Ngày trả hàng</Label>
              <Field
                type="date"
                name="DeliveryDate"
                component={renderField}
                validate={[IsDeliveryDateAfterDeliveryDate]}
              />
            </FormGroup>
          </Col>
        </Row>
      </Fragment>
    );
  }

  renderShipInfo() {
    // const {
    //   formData: { ConsignmentId }
    // } = this.props;
    // const consignmentIsSelected = !isNull(ConsignmentId);
    return (
      <Row form>
        {/* <Col md={6}>
          <FormGroup>
            <Label for="no">Hãng tàu</Label>
            <Field
              type="select"
              name="ShippingLineId"
              options={shippingLines}
              component={SearchableSelectInput}
              placeholder="Chọn hãng tàu"
            />
          </FormGroup>
        </Col> */}
        <Col>
          <FormGroup>
            <Label for="GoodsType">Loại lô hàng</Label>
            <Field
              name="GoodsType"
              type="select"
              options={this.props.consignmentGoodTypes}
              component={SearchableSelectInput}
              placeholder="Chọn loại lô hàng"
            />
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label for="custom">Tên tàu</Label>
            <Field
              type="text"
              name="VesselNo"
              component={renderField}
              label="Nhập tên tàu"
              // disabled={consignmentIsSelected}
            ></Field>
          </FormGroup>
        </Col>
      </Row>
    );
  }

  setAddressModalVisible = (value, fieldName, defaultValue) => {
    this.setState({
      modalAddressVisible: value,
      fieldNameCreate: fieldName,
      defaultValue
    });
  };

  renderRoute() {
    const {
      formData: { CustomerId, ConsignmentId, Routes },
      allAddressesLoading,
      allAddresses,
      onCreateAddressOption,
      onAddNewRouteGroup,
      onRemoveRouteGroup,
      onChangeStartingPoint,
      onChangeDestination,
      onChangeDistance,
      onChangeIsLoad
    } = this.props;
    const customerOrConsignmentIsSelected = [CustomerId, ConsignmentId].some((item) => !isNull(item));
    return (
      customerOrConsignmentIsSelected && (
        <Fragment>
          <Row form>
            <Col md={3}>
              <Label for="no">Tuyến đường</Label>
            </Col>
          </Row>
          <CardBody style={{ border: 'solid 1px #c8ced3' }}>
            <FieldArray
              name="Routes"
              component={RouteGroups}
              onCreateOption={onCreateAddressOption}
              allAddresses={allAddresses}
              selectedRouteValues={Routes}
              onAddNewField={onAddNewRouteGroup}
              onRemoveField={onRemoveRouteGroup}
              onChangeDestination={onChangeDestination}
              onChangeStartingPoint={onChangeStartingPoint}
              onChangeDistance={onChangeDistance}
              onChangeIsLoad={onChangeIsLoad}
              loading={allAddressesLoading}
              setAddressModalVisible={this.setAddressModalVisible}
            />
          </CardBody>
        </Fragment>
      )
    );
  }

  renderTruckInfo() {
    const {
      formData: { CustomerId, ConsignmentId, TransportCompanyId, GroupCarsId },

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
      changeRomooc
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

    // const couplingDriverPlanIsSelected = !isNull(JoiningTruckingPlanId);
    // const couplingDriverPlanHasTransportCompany = !isNull(JoiningTruckingPlanId?.TransportCompanyId ?? null);
    // const couplingDriverPlanHasDepartment = !isNull(JoiningTruckingPlanId?.GroupCarsId ?? null);
    // const couplingDriverPlanHasVehicle = !isNull(JoiningTruckingPlanId?.TractorTrailerId ?? null);
    // const couplingDriverPlanHasMooc = !isNull(JoiningTruckingPlanId?.SemiTrailerId ?? null);
    return customerOrConsignmentIsSelected ? (
      <Fragment>
        <Row form>
          <Col md={3}>
            <Label for="no">Chọn xe</Label>
          </Col>
        </Row>
        <CardBody style={{ border: 'solid 1px #c8ced3' }}>
          <Row form>
            <Col md={4}>
              <FormGroup>
                <Label for="exampleSelect">Mã chuyến ghép</Label>
                <Field
                  type="select"
                  name="JoiningTruckingPlanId"
                  options={dispatchedDriverPlans}
                  component={SearchableSelectInput}
                  placeholder="Chọn mã chuyến ghép"
                  onChange={(value) => onChangeJoiningTruckingPlanId(value)}
                />
              </FormGroup>
            </Col>
            <Col md={hasTransportCompanyData && isInternalCompany ? 4 : 8}>
              <FormGroup>
                <Label for="goodtype">Chủ xe</Label>
                <Field
                  type="select"
                  name="TransportCompanyId"
                  // Không cho phép điều xe từ công ty của khách hàng
                  // trừ khi khách hàng là chủ công ty sử dụng phần mềm
                  options={transportCompanies.filter((item) => item.Id !== CustomerId || CustomerIsPrimaryCompany)}
                  component={SearchableSelectInput}
                  placeholder="Chọn chủ xe"
                  onChange={(value) => {
                    onChangeTransportCompany(value);
                  }}
                  // disabled={couplingDriverPlanIsSelected && couplingDriverPlanHasTransportCompany}
                ></Field>
              </FormGroup>
            </Col>

            {hasTransportCompanyData && isInternalCompany ? (
              <Fragment>
                <Col md={4}>
                  <FormGroup>
                    <Label for="exampleSelect">Nhóm xe</Label>
                    <Field
                      type="select"
                      name="GroupCarsId"
                      options={departments}
                      component={SearchableSelectInput}
                      placeholder="Chọn nhóm xe"
                      onChange={(department) => onChangeDepartments(department)}
                      // disabled={couplingDriverPlanIsSelected && couplingDriverPlanHasDepartment}
                    />
                  </FormGroup>
                </Col>
              </Fragment>
            ) : null}
          </Row>
          {isShowVehicle && (
            <React.Fragment>
              <Row form>
                <Col md={4}>
                  <FormGroup>
                    <Label for="customer">Xe</Label>
                    <Field
                      type="select"
                      name="TractorTrailerId"
                      options={vehicles}
                      component={SearchableSelectInput}
                      placeholder="Chọn xe"
                      onChange={onChangeTractorTrailer}
                      // disabled={couplingDriverPlanIsSelected && couplingDriverPlanHasVehicle}
                    ></Field>
                  </FormGroup>
                </Col>
                <Col md={4}>
                  <FormGroup>
                    <Label for="customer">Rơ mooc</Label>
                    <Field
                      type="select"
                      name="SemiTrailerId"
                      options={moocs}
                      component={SearchableSelectInput}
                      placeholder="Chọn rơ mooc"
                      onChange={changeRomooc}
                      // disabled={couplingDriverPlanIsSelected && couplingDriverPlanHasMooc}
                    ></Field>
                  </FormGroup>
                </Col>
                <Col md={4}>
                  <FormGroup>
                    <Label for="customer">Chọn loại Rơ mooc</Label>
                    <Field
                      type="select"
                      name="TransformedSemiTrailerCategoryId"
                      options={typeMooc}
                      component={SearchableSelectInput}
                      placeholder="Chọn loại rơ mooc"
                    ></Field>
                  </FormGroup>
                </Col>
              </Row>
              <Row>
                <Col md={4}>
                  <FormGroup>
                    <Button
                      color="success"
                      onClick={() => onClickAddCar(TransportCompanyId, DISPATCH_CAR_SCR.DIEU_1_XE)}
                      className="mr-0"
                      disabled={isInternalCompany}
                    >
                      <i className="fa fa-plus-circle" />
                      <span style={{ fontSize: 14 }}> Thêm xe</span>
                    </Button>
                  </FormGroup>
                </Col>
              </Row>
            </React.Fragment>
          )}
        </CardBody>
      </Fragment>
    ) : null;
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
    return !isNull(TractorTrailerId) ? (
      <Fragment>
        <Row form>
          <Col md={3}>
            <Label for="no">Lái xe</Label>
          </Col>
        </Row>
        <CardBody style={{ border: 'solid 1px #c8ced3' }}>
          <Row form>
            <Col md={6}>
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

            <Col md={6}>
              <FormGroup>
                <Label for="customer">Số điện thoại</Label>
                <Field type="text" name="driverPhone" component={renderField} label="Số điện thoại" readOnly />
              </FormGroup>
            </Col>
          </Row>
        </CardBody>
        <Row form>
          <Col md={3}>
            <Label for="no">Phụ xe</Label>
          </Col>
        </Row>
        <CardBody style={{ border: 'solid 1px #c8ced3' }}>
          <Row form>
            <Col md={6}>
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

            <Col md={6}>
              <FormGroup>
                <Label for="customer">Số điện thoại</Label>
                <Field type="text" name="assistantDriverPhone" component={renderField} label="Số điện thoại" readOnly />
              </FormGroup>
            </Col>
          </Row>
        </CardBody>
      </Fragment>
    ) : null;
  }

  renderExtraPlanInfo() {
    const { statuses, onChangeOverTime, onChangeOverTimePrice } = this.props;
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="startDate">Lưu ca (ngày)</Label>
              <Field
                type="text"
                name="OverTime"
                component={renderField}
                label="Nhập số ngày lưu ca"
                normalize={(value) => formatNumberToReadableString(value)}
                onChange={(event) => onChangeOverTime(event)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="startDate">Giá lưu ca (đ)</Label>
              <Field
                type="text"
                name="OverTimePrice"
                component={renderField}
                label="Nhập giá lưu ca"
                normalize={(value) => formatNumberToReadableString(value)}
                onChange={(event) => onChangeOverTimePrice(event)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="startDate">Thành tiền (đ)</Label>
              <Field type="text" name="OverTimeMoney" component={renderField} label="Nhập thành tiền" disabled />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="startDate">Trạng thái</Label>
              <Field
                type="select"
                name="TrunckingStatusId"
                options={statuses}
                component={SelectInput}
                // placeholder="Chọn trạng thái"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="startDate">Trả cước</Label>
              <Field
                type="select"
                name="ReceiveStatusId"
                options={this.props.receiveStatuses}
                component={SearchableSelectInput}
                placeholder="Chọn trạng thái trả cước"
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="no">
                Cước VC tính theo ?
              </Label>
              <Field
                type="select"
                name="CalculateByWeight"
                component={SearchableSelectInput}
                options={TRUCKING_FEE_BY_WEIGHT_OPTIONS}
                placeholder="Lựa chọn"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="startDate">Áp dụng chuyến</Label>
              <Field
                  type="select"
                  name={`CalculatingCategoryId`}
                  options={this.props.calculatingCategories}
                  component={SearchableSelectInput}
                  placeholder="Lựa chọn"
                  //onChange={(tractorTrailer) => this.onChangeTractorTrailer(tractorTrailer, index)}
                />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="startDate">Ngày giờ lấy vỏ</Label>
              <Field
                name="ShellTakingDate"
                component={renderField}
                type="datetime-local"
                placeholder="Nhập ngày giờ lấy vỏ"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="endDate">Ngày giờ hạ vỏ</Label>
              <Field
                name="ShellReturningDate"
                component={renderField}
                type="datetime-local"
                placeholder="Nhập ngày giờ hạ vỏ"
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="startDate">Ngày giờ đóng hàng</Label>
              <Field
                name="GoodsTakingDate"
                component={renderField}
                type="datetime-local"
                placeholder="Nhập ngày giờ đóng hàng"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="endDate">Ngày giờ hạ hàng</Label>
              <Field
                name="GoodsReturningDate"
                component={renderField}
                type="datetime-local"
                placeholder="Nhập ngày giờ hạ hàng"
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="Note">Ghi chú</Label>
              <Field
                type="textarea"
                name="Note"
                component={renderField}
                // placeholder="Chọn trạng thái"
              />
            </FormGroup>
          </Col>
        </Row>
      </Fragment>
    );
  }

  renderNormInfo() {
    const { onChangeTruckingFee, onChangeRentedTruckingFee } = this.props;
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="no">Giá cước vận chuyển</Label>
              <Field
                type="text"
                name="TruckingFee"
                component={renderField}
                normalize={normalizeInputToReadableString}
                label="Nhập giá cước vận chuyển thực thu"
                onChange={(value) => onChangeTruckingFee(value)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="no">Giá cước thuê ngoài</Label>
              <Field
                type="text"
                name="RentedTruckingFee"
                component={renderField}
                normalize={normalizeInputToReadableString}
                label="Nhập giá cước thuê ngoài"
                onChange={(value) => onChangeRentedTruckingFee(value)}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="no">Tiền đường</Label>
              <Field
                type="text"
                name="TravelAllowance"
                component={renderField}
                normalize={normalizeInputToReadableString}
                label="Nhập tiền đường"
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
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="no">Định mức dầu (l)</Label>
              <Field
                type="text"
                name="StandardOil"
                component={renderField}
                normalize={normalizeInputToReadableString}
                label="Nhập dịnh mức dầu"
              />
            </FormGroup>
          </Col>
        </Row>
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
    const hasSelectedAllCont = isAllContSelected();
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
        <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }}>
          <div>
            <Button
              className="float-right  mt-2"
              color="success"
              disabled={invalid || submitting || pristine || !templateRequiredFieldsInputed}
              onClick={handleSubmit((values) => onOpenTemplateModal(values))}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu mẫu
            </Button>
          </div>
          <div>
            <Button
              className="float-right  mt-2"
              color="success"
              // type="submit"
              disabled={invalid || submitting || pristine || loading}
              onClick={handleSubmit((values) => onHandleSubmit(values))}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            {!hasSelectedAllCont && (
              <Button
                className="float-right  mt-2"
                style={{ backgroundColor: '#41BE6B', color: 'white' }}
                // type="submit"
                disabled={invalid || submitting || pristine || hasSelectedAllCont}
                onClick={handleSubmit((values) => onHandleSubmit(values, BTN_SAVE_AND_CONTINUE))}
              >
                <i className="fa fa-save"></i>&nbsp; Lưu và tiếp tục
              </Button>
            )}

            <Button className="float-right  mt-2" color="secondary" onClick={() => onCloseModal()}>
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
          </div>
        </div>
      </Fragment>
    );
  }

  renderForm = () => {
    return (
      <OverlayWrapper>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="CustomerName">
                  Tên khách hàng <span className="text-danger">*</span>
                </Label>
                <Field name="CustomerName" type="text" component={renderField} placeholder="Nhập tên khách hàng" />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="PreConsignmentCode">Mã khách hàng</Label>
                <Field name="PreConsignmentCode" type="text" component={renderField} placeholder="Nhập mã khách hàng" />
              </FormGroup>
            </Col>
          </Row>
        </Form>
      </OverlayWrapper>
    );
  };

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
        this.props.change(`Routes[${fieldNameCreate.index}][${fieldNameCreate.fieldName}]`, changedValue);
        this.setAddressModalVisible(false);
      });
    });
  };

  render() {
    const { onHandleSubmit, handleSubmit, setModalVisible, onCreateCustomerOption, defaultValue } = this.props;
    const showLoader = this.props.loading;
    return (
      <div>
        <OverlayWrapper active={showLoader}>
          <CreateInfosModal
            modalVisible={this.props.modalVisible}
            setModalVisible={setModalVisible}
            onSubmit={(formValue) => onCreateCustomerOption(formValue, this.props)}
            defaultValue={defaultValue}
          >
            {this.renderForm()}
          </CreateInfosModal>
          <CreateInfosModal
            modalVisible={this.state.modalAddressVisible}
            setModalVisible={this.setAddressModalVisible}
            onSubmit={this.onCreateAddress}
            defaultValue={this.state.defaultValue}
            title="Tạo mới địa chỉ"
          >
            {this.renderAddressForm()}
          </CreateInfosModal>
          <CardBody>
            <Form id="form-create-driver" onSubmit={handleSubmit((values) => onHandleSubmit(values))}>
              {this.renderTemplateConsignmentInfo()}
              {this.renderShipInfo()}
              {this.renderTruckingTypeInfo()}
              {this.renderDateTime()}
              {this.renderRoute()}
              {this.renderTruckInfo()}
              {this.renderDriverInfo()}
              {this.renderNormInfo()}
              {this.renderExtraPlanInfo()}

              {this.renderFooterButton()}
            </Form>
          </CardBody>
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
  updateFieldValue: PropTypes.func
};

function getInitialValues(state, props) {
  const defaultDateTime = moment();
  const defaultDateTimeInString = defaultDateTime.format('YYYY-MM-DDTHH:mm:ss');
  const defaultDateInString = defaultDateTime.format('YYYY-MM-DD');
  const initialValues = {
    GoodTypeId: GOOD_TYPE.RETAIL_ODR_MNG,
    TruckingTypeId: TRUCKING_TYPE.CONT,
    Routes: [{}, {}],
    DepartureDate: moment().format('YYYY-MM-DDTHH:mm:ss.SSS'),
    ReturnDate: defaultDateTimeInString,
    TruckingDate: moment().format('YYYY-MM-DDTHH:mm:ss.SSS'),
    DeliveryDate: defaultDateInString,
    TrunckingStatusId: DRIVER_PLAN_STATUSES.NOT_TRANSPORT,
    //default hàng nội địa
    GoodsType: 3
  };
  return initialValues;
}

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, DRIVER_PLAN_COST_FORM_NAME);
  return {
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
  const VALIDATE_LENGTH_FIELDS = [
    'ReceiveWeight',
    'DeliveryWeight',
    'WastageRate',
    'Length',
    'Height',
    'Width',
    'TotalWeight',
    'PackageQuantity',
    'Volume',
    'TruckingFee',
    'TruckingFeeContract',
    'TravelAllowance',
    'StandardOil',
    'OverTime',
    'OverTimePrice',
    'OverTimeMoney'
  ];
  validateFields(values, VALIDATE_LENGTH_FIELDS, [hasMaxLength('', 12)], errors);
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
