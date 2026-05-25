import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import { Button, CardBody, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetAllContainers } from 'actions/container';
import { fetchSetting } from 'actions/FieldSettingAction';
import {
  actionGetCustomsClearanceCompletedByOrderManagementID,
  actionGetOrderManagementByCustomsClearanceCompleted
} from 'actions/ordermanagement';
import { actionGetStatusInfoOfDriverPlan, getReceiveStatus } from 'actions/statusinfo';
import { actionGetUnitTypeByCategory } from 'actions/unittype';
import { formatedNumber } from 'commons/formatedNumber';
import { numberOf, roundNumber, valueOf } from 'commons/MathUtils';
import { getLabel, getObject, getValue, normalizeToOptions } from 'commons/SelectUtils';
import { dispatchFunctionMap, isNull, retrieveFormValues } from 'commons/utils';
import { checkContNo, checkReceiveTruckingFeeDate, required } from 'commons/ValidateType';
import { DLV_RCV_WEIGHT_CALCULATING_OPTIONS, GOOD_TYPE, TRUCKING_TYPE, UNIT_TYPE_CATEGORY } from 'const/common';
import { Field, formValueSelector, reduxForm } from 'redux-form';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import SelectInput from 'views/CustomInput/SelectInput';
import renderField from 'views/CustomInput/ValidateField';
import renderCheckboxField from 'views/FormComponent/renderCheckboxField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

const units = [
  {
    value: 20,
    label: 'Kilogam'
  },
  {
    value: 21,
    label: 'Tấn'
  }
];
const DRIVER_PLAN_SCREEN_NAME = 'DriverPlan';
const CURRENT_COMPANY_ID = 1;

const changeTrackingfields = [
  'LossWeight',
  // 'StandardOil',
  'OverTimeFee',
  'ContCategory1',
  'ContCategory2',
  'ContSeal1',
  'ContSeal2'
];

class EditDriverPlan extends React.Component {
  constructor(props) {
    super(props);
    this.state = { loading: true };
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

  componentDidMount = () => {
    Promise.all([
      this.props.getStatusInfoOfDriverPlan(),
      this.props.getOrderManagementByCustomsClearanceCompleted(),
      this.props.fetchSetting(DRIVER_PLAN_SCREEN_NAME),
      this.props.getContsByOrderManagementId(this.props.defaultValue.Consignment.Id),
      this.props.getAllContainers(),
      this.props.getUnitTypeByCategory(UNIT_TYPE_CATEGORY.WEIGHT_UNIT),
      this.props.getReceiveStatus()
    ]).then((res) => {
      this.setState({ loading: false });
    });
  };

  trackFieldsChangedEvent(nextProps, changeTrackingfields) {
    changeTrackingfields.forEach((field) => {
      const isFieldValueChanged = this.props[field] !== nextProps[field];
      if (isFieldValueChanged) {
        this.props.change(field, nextProps[field]);
      }
    });
  }

  componentWillReceiveProps(nextProps) {
    this.trackFieldsChangedEvent(nextProps, changeTrackingfields);
  }

  getContSerialNoId1Options() {
    const result = this.props.containers.filter((cont) => {
      const contValue = getValue(cont);
      const ContSerialNoId2 = this.props.ContSerialNoId2;
      const cont2Value = getValue(ContSerialNoId2);
      return contValue !== cont2Value;
    });
    return result;
  }

  isContSerialNoId1Cont20() {
    const ContSerialNoId1CategoryLabel = getLabel(this.props.ContSerialNoId1, this.props.containers);
    let contSerialNoId1Is20 = false;
    if (ContSerialNoId1CategoryLabel && ContSerialNoId1CategoryLabel.startsWith('20')) {
      contSerialNoId1Is20 = true;
    }
    return contSerialNoId1Is20;
  }

  isAllContsSelected() {
    const remainedConts = this.props.containers.filter((cont) => {
      const contValue = getValue(cont);
      const contLabel = cont?.ContCategory?.Abbr || '';
      const cont1Value = getValue(this.props.ContSerialNoId1);
      return contLabel.startsWith('20') && contValue !== cont1Value;
    });

    const allContsHasSelected = remainedConts.length === 0;
    return allContsHasSelected;
  }

  getContSerialNoId2Options() {
    const ContSerialNoId2Options = this.props.containers.filter((cont) => {
      const contValue = getValue(cont);
      const contLabel = cont?.ContCategory?.Abbr || '';
      const ContSerialNoId1 = this.props.ContSerialNoId1;
      const cont1Value = getValue(ContSerialNoId1);
      return contLabel.startsWith('20') && contValue !== cont1Value;
    });
    return ContSerialNoId2Options;
  }

  getMaxDispatchedContCount() {
    const consignmentId = this.props.ConsignmentId;
    const consignment = getObject(consignmentId, this.props.consignments);
    if (isNull(consignment)) return 0;
    const truckingType = consignment.TruckingTypeId;
    let contCount = 0;
    if (truckingType === TRUCKING_TYPE.BULK) {
      contCount = consignment.VehicleQuantity;
    } else {
      contCount = consignment.ContQuantity;
    }
    return contCount;
  }

  getTruckingCount() {
    const consignmentId = this.props.ConsignmentId;
    const consignment = getObject(consignmentId, this.props.consignments);
    if (isNull(consignment)) return 0;
    let contCount = consignment.TruckingCount;
    return contCount;
  }

  isSelectOriginalConsignment() {
    const consignment = this.props.ConsignmentId;
    const isSelectedTheOrigin = getValue(consignment) === this.props.defaultValue.ConsignmentId;
    return isSelectedTheOrigin;
  }

  /**
   * In the edit screen, the server returned trucking count already added current selected cont.
   *
   * @param {*} truckingCount
   * @param {*} fields
   */
  adjustTruckingCount(truckingCount, ...fields) {
    let result = truckingCount;
    const userHasSelectedOriginalConsignment = this.isSelectOriginalConsignment();
    if (userHasSelectedOriginalConsignment) {
      fields.forEach((field) => {
        const hasInputCont1 = !isNull(this.props[field]);
        if (hasInputCont1) result--;
      });
    }
    return result;
  }

  renderSelectableCont() {
    const ContSerialNoId1Options = this.getContSerialNoId1Options();
    let contSerialNoId1IsCont20 = this.isContSerialNoId1Cont20();
    const allContsHasSelected = this.isAllContsSelected();
    const ContSerialNoId2Options = this.getContSerialNoId2Options();

    const maxDispatchedContCount = this.getMaxDispatchedContCount();
    const currentTruckingCount = this.getTruckingCount();
    const truckingCount = this.adjustTruckingCount(currentTruckingCount, 'ContSerialNoId1', 'ContSerialNoId2');

    return (
      <Fragment>
        {truckingCount < maxDispatchedContCount ? (
          <Row form>
            <Col>
              <FormGroup>
                <Label for="startDate">
                  Số cont1 <span className="text-danger">* </span>{' '}
                </Label>
                <Field
                  type="select"
                  name="ContSerialNoId1"
                  options={ContSerialNoId1Options}
                  component={SearchableSelectInput}
                  placeholder={this.state.contPlaceholder}
                  normalize={(value) => getValue(value)}
                  validate={[required]}
                />
              </FormGroup>
            </Col>
            <Col md={4}>
              <FormGroup>
                <Label for="endDate">Loại cont1</Label>
                <Field type="text" name="ContCategory1" component={renderField} placeholder="Loại cont1" disabled />
              </FormGroup>
            </Col>
            <Col md={4}>
              <FormGroup>
                <Label for="startDate">Số seal1</Label>
                <Field type="text" name="ContSeal1" component={renderField} placeholder="Số seal1" disabled />
              </FormGroup>
            </Col>
          </Row>
        ) : null}

        {contSerialNoId1IsCont20 && !allContsHasSelected && truckingCount + 1 < maxDispatchedContCount ? (
          <Row form>
            <Col md={this.isNull(this.state.cont2) ? 12 : 4}>
              <FormGroup>
                <Label for="startDate">Số cont2</Label>
                <Field
                  type="select"
                  name="ContSerialNoId2"
                  options={ContSerialNoId2Options}
                  component={SearchableSelectInput}
                  placeholder={this.state.contPlaceholder}
                />
              </FormGroup>
            </Col>
            <Col md={4}>
              <FormGroup>
                <Label for="endDate">Loại cont2</Label>
                <Field type="text" name="ContCategory2" component={renderField} placeholder="Loại cont2" disabled />
              </FormGroup>
            </Col>
            <Col md={4}>
              <FormGroup>
                <Label for="startDate">Số seal2</Label>
                <Field type="text" name="ContSeal2" component={renderField} placeholder="Số seal2" disabled />
              </FormGroup>
            </Col>
          </Row>
        ) : null}
      </Fragment>
    );
  }

  isFullContCategoryId1Cont20() {
    const FullContCategoryId1Label = getLabel(this.props.FullContCategoryId1, this.props.contCategories);
    let FullContCategoryId1IsCont20 = false;
    if (FullContCategoryId1Label && FullContCategoryId1Label.startsWith('20')) {
      FullContCategoryId1IsCont20 = true;
    }
    return FullContCategoryId1IsCont20;
  }

  getFullContCategoryId2Options() {
    const FullContCategoryId2Options = this.props.contCategories.filter((contCategory) => {
      const contCategoryLabel = getLabel(contCategory, this.props.contCategories);

      return contCategoryLabel && contCategoryLabel.startsWith('20');
    });
    return FullContCategoryId2Options;
  }

  onChangeFullContCategoryId1 = (contCategory1) => {
    const contCategory1Label = getLabel(contCategory1, this.props.contCategories);
    if (contCategory1Label && contCategory1Label.startsWith('40')) {
      this.props.change('FullContSerialNo2', null);
      this.props.change('FullContCategoryId2', null);
    }
  };

  renderTypingInputableCont() {
    const FullContCategoryId1IsCont20 = this.isFullContCategoryId1Cont20();
    const FullContCategoryId2Options = this.getFullContCategoryId2Options();
    const maxDispatchedContCount = this.getMaxDispatchedContCount();
    const currentTruckingCount = this.getTruckingCount();
    const truckingCount = this.adjustTruckingCount(currentTruckingCount, 'FullContSerialNo1', 'FullContSerialNo1');
    return (
      <Fragment>
        {truckingCount < maxDispatchedContCount ? (
          <Row form>
            <Col>
              <FormGroup>
                <Label for="startDate">
                  Số cont1 <span className="text-danger">* </span>{' '}
                </Label>
                <Field
                  type="text"
                  name="FullContSerialNo1"
                  component={renderField}
                  label="Nhập số cont 1"
                  validate={[required, checkContNo]}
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
                  options={this.props.contCategories}
                  component={SearchableSelectInput}
                  placeholder="Nhập loại cont 1"
                  validate={[required]}
                  onChange={this.onChangeFullContCategoryId1}
                />
              </FormGroup>
            </Col>
          </Row>
        ) : null}

        {FullContCategoryId1IsCont20 && truckingCount + 1 < maxDispatchedContCount ? (
          <Row form>
            <Col>
              <FormGroup>
                <Label for="startDate">Số cont2</Label>
                <Field type="text" name="FullContSerialNo2" component={renderField} label="Nhập số cont 2" />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="startDate">Loại cont2</Label>
                <Field
                  type="select"
                  name="FullContCategoryId2"
                  options={FullContCategoryId2Options}
                  component={SearchableSelectInput}
                  placeholder="Nhập loại cont 2"
                />
              </FormGroup>
            </Col>
          </Row>
        ) : null}
      </Fragment>
    );
  }

  renderWeightInput() {
    return (
      <CardBody style={{ border: 'solid 1px #c8ced3' }}>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="no">Lượng lái xe giao (kg)</Label>
              <Field
                type="number"
                name="DeliveryWeight"
                component={renderField}
                label="Nhập lượng lái xe giao"
                normalize={(value) => numberOf(value)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="no">Lượng lái xe nhận (kg)</Label>
              <Field
                type="number"
                name="ReceiveWeight"
                component={renderField}
                label="Nhập lượng lái xe nhận"
                normalize={(value) => numberOf(value)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="no">Lượng hao hụt (kg)</Label>
              <Field type="number" name="LossWeight" component={renderField} label="Lượng hao hụt" disabled />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="no">Tính theo?</Label>
              <Field
                type="select"
                name="IsDeliveryWeightCalculating"
                component={SelectInput}
                options={DLV_RCV_WEIGHT_CALCULATING_OPTIONS}
              />
            </FormGroup>
          </Col>
        </Row>
      </CardBody>
    );
  }

  renderOilInput() {
    return (
      <CardBody style={{ border: 'solid 1px #c8ced3' }}>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="no">Dầu cấp (lít)</Label>
              <Field
                type="number"
                name="StandardOil"
                component={renderField}
                label="Dầu cấp"
                disabled={!this.props.settings['StandardOil']}
              />
            </FormGroup>
          </Col>
        </Row>
      </CardBody>
    );
  }

  onChangeIsContainerList = (event) => {
    const checked = event.target.checked;
    if (checked) {
      this.props.change('FullContSerialNo1', null);
      this.props.change('FullContSerialNo2', null);
      this.props.change('FullContCategoryId1', null);
      this.props.change('FullContCategoryId2', null);
    } else {
      this.props.change('ContSerialNoId1', null);
      this.props.change('ContSerialNoId2', null);
    }
  };

  renderCommonInfo() {
    const consignmentIsFullInfoGoodType = this.props.GoodTypeId === GOOD_TYPE.INPUT_ODR_MNG;
    const consignmentIsShortInfoGoodType = this.props.GoodTypeId === GOOD_TYPE.RETAIL_ODR_MNG;
    const isContainerList = this.props.IsContainerList;
    const isRenderSelectableCont = consignmentIsFullInfoGoodType || (consignmentIsShortInfoGoodType && isContainerList);
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="no">Khách hàng</Label>
              <Field type="text" name="Customer" component={renderField} label="Khách hàng" disabled />
            </FormGroup>
          </Col>
          <Col>
            <Row>
              <Col>
                <FormGroup>
                  <Label for="no">Mã lô</Label>
                  <Field
                    type="text"
                    name="ConsignmentId"
                    component={SearchableSelectInput}
                    options={this.props.consignments}
                    placeholder="Chọn mã lô"
                    isDisable
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="no">Mã điều xe</Label>
                  <Field
                    type="text"
                    name="DriverPlanCode"
                    component={renderField}
                    placeholder="Chọn mã điều xe"
                    disabled
                  />
                </FormGroup>
              </Col>
            </Row>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="no">Số xe</Label>
              <Field type="text" name="TractorTrailerTxt" component={renderField} placeholder="Nhập số xe" disabled />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="no">Trạng thái</Label>
              <Field
                type="select"
                name="TrunckingStatusId"
                component={SearchableSelectInput}
                placeholder="Nhập trạng thái"
                options={this.props.driverPlanStatuses}
              />
            </FormGroup>
          </Col>
        </Row>
        {this.props.TruckingTypeId === TRUCKING_TYPE.CONT &&
        (consignmentIsFullInfoGoodType || consignmentIsShortInfoGoodType) ? (
          <CardBody style={{ border: 'solid 1px #c8ced3' }}>
            {consignmentIsShortInfoGoodType && (
              <Row form>
                <Col>
                  <FormGroup>
                    <Label style={{ display: 'inline-flex' }}>
                      <Field
                        idName="IsContainerList"
                        type="checkbox"
                        name="IsContainerList"
                        component={renderCheckboxField}
                        onChange={this.onChangeIsContainerList}
                      ></Field>
                      Chọn container từ danh sách
                    </Label>
                  </FormGroup>
                </Col>
              </Row>
            )}
            {isRenderSelectableCont ? this.renderSelectableCont() : this.renderTypingInputableCont()}
          </CardBody>
        ) : null}
      </Fragment>
    );
  }

  renderOtherInfo() {
    return (
      <Fragment>
        <Row form style={{ marginTop: '23px' }}>
          <Col md={3}>
            <Label for="no">Thông tin khác</Label>
          </Col>
        </Row>
        <CardBody style={{ border: 'solid 1px #c8ced3' }}>
          <Row form>
            <Col>
              <FormGroup>
                <Label for="no">Lưu ca (ngày)</Label>
                <Field
                  type="number"
                  name="OverTime"
                  component={renderField}
                  label="Nhập lưu ca"
                  normalize={(value) => numberOf(value)}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="no">Giá lưu ca (VNĐ)</Label>
                <Field
                  type="text"
                  name="OverTimePrice"
                  component={renderField}
                  label="Nhập giá lưu ca"
                  format={(value) => formatedNumber(value)}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="no">Lưu ca (thành tiền) (VNĐ)</Label>
                <Field
                  type="text"
                  name="OverTimeFee"
                  component={renderField}
                  label="Lưu ca (thành tiền)"
                  format={(value) => formatedNumber(value)}
                  disabled
                />
              </FormGroup>
            </Col>
          </Row>
          <Row form>
            <Col md={6}>
              <FormGroup>
                <Label for="goodtype">Trả cước</Label>
                <Field
                  type="select"
                  name="ReceiveStatusId"
                  options={this.props.receiveStatuses}
                  component={SearchableSelectInput}
                  placeholder="Chọn trạng thái trả cước"
                ></Field>
              </FormGroup>
            </Col>
            <Col md={6}>
              <FormGroup>
                <Label for="goodtype">Ngày trả cước</Label>
                <Field type="date" name="ReturnTruckingFeeDate" component={renderField} />
              </FormGroup>
            </Col>
          </Row>

          <Row form>
            <Col md={6}>
              <FormGroup>
                <Label for="goodtype">Nộp cước(VNĐ)</Label>
                <Field
                  type="text"
                  name="ReturnTruckingFee"
                  component={renderField}
                  label="Nhập nộp cước"
                  format={(value) => formatedNumber(value)}
                />
              </FormGroup>
            </Col>
            <Col md={6}>
              <FormGroup>
                <Label for="goodtype">Ngày nộp cước</Label>
                <Field
                  type="date"
                  name="RentedTruckingFeeDate"
                  component={renderField}
                  validate={[checkReceiveTruckingFeeDate]}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="Note">Ghi chú</Label>
                <Field name="Note" type="textarea" component={renderField} label="Nhập ghi chú" />
              </FormGroup>
            </Col>
          </Row>
        </CardBody>
      </Fragment>
    );
  }

  render = () => {
    const { invalid, pristine, submitting, onCloseModal, onSubmitEdit, defaultValue } = this.props;
    const showLoader = this.state.loading || this.props.loading;
    return (
      <div>
        <OverlayWrapper active={showLoader}>
          <CardBody>
            <Form
              id="form-create-driver"
              onSubmit={this.props.handleSubmit((values) => onSubmitEdit(values, defaultValue))}
            >
              {this.renderCommonInfo()}
              <br />
              {this.props.TruckingTypeId === TRUCKING_TYPE.BULK ? (
                <Fragment>
                  {this.renderWeightInput()}
                  <br />
                </Fragment>
              ) : null}
              {this.renderOilInput()}
              {this.renderOtherInfo()}
              {/* footer */}
              <Button
                className="float-right  mt-2"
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
        </OverlayWrapper>
      </div>
    );
  };
}

const selector = formValueSelector('EditDriverPlanCost');

function buildUpConsignments(undispatchedConsignments, currentConsignment) {
  const foundConsignment = undispatchedConsignments.find((consignment) => consignment.Id === currentConsignment.Id);
  let consignments = undispatchedConsignments;
  if (!foundConsignment) {
    consignments = [...consignments, currentConsignment];
  }
  consignments = consignments.map((consignment) => ({
    ...consignment,
    value: consignment.Id,
    label: consignment.ConsignmentCode
  }));

  return consignments;
}

function buildUpContainers(undispatchedContainers, ...conts) {
  // console.log('buildUpContainers START', undispatchedContainers, conts);
  let containers = undispatchedContainers;
  conts.forEach((cont) => {
    if (cont) {
      const foundContainer = undispatchedContainers.find((indexCont) => indexCont.Id === cont.Id);
      if (!foundContainer) {
        containers = [...containers, cont];
      }
    }
  });
  containers = containers.map((container) => ({ ...container, value: container.Id, label: container.ContSerialNo }));

  // console.log('buildUpContainers END', containers);
  return containers;
}

function getContCategoryLabel(conts, cont) {
  if (!cont) return null;
  let result = null;
  if (typeof cont === 'object') {
    result = cont.label;
  } else {
    const foundConts = conts.filter((element) => element.Id === cont);
    const lengthOfFoundConts = foundConts.length;
    if (lengthOfFoundConts > 0) {
      result = foundConts[0].label;
    }
  }
  return result;
}

function caculateField(state, field1, field2, operator) {
  const field1Value = selector(state, field1);
  const field2Value = selector(state, field2);
  const valueOfField1 = valueOf(field1Value);
  const valueOfField2 = valueOf(field2Value);
  let result = 0;
  if (operator === '-') {
    result = valueOfField1 - valueOfField2;
  } else if (operator === '+') {
    result = valueOfField1 + valueOfField2;
  } else if (operator === '*') {
    result = valueOfField1 * valueOfField2;
  }
  return result;
}

function getLossWeight(state) {
  const result = caculateField(state, 'DeliveryWeight', 'ReceiveWeight', '-');
  const roundUpResult = roundNumber(result);

  return roundUpResult;
}

function getOverTimeFee(state) {
  const result = caculateField(state, 'OverTime', 'OverTimePrice', '*');
  const roundUpResult = roundNumber(result);

  return roundUpResult;
}

function getTractorTrailerPlate(TractorTrailer) {
  if (!TractorTrailer) return null;
  return `${TractorTrailer.PrePlateNo} ${TractorTrailer.PlateNo}`;
}

function getContCategory(cont, containers) {
  const foundCont = getObject(cont, containers);
  if (!foundCont || !foundCont.ContCategory) return null;
  // const result = { ...cont.ContCategory, value: cont.ContCategory.Id, label: cont.ContCategory.Abbr};
  const result = foundCont.ContCategory.Abbr;
  return result;
}

function getContSeal(cont, containers) {
  const foundCont = getObject(cont, containers);
  if (!foundCont) return null;
  const result = foundCont.SealNo;
  return result;
}

function getContSerialNo(ContSerialNo) {
  if (isNull(ContSerialNo)) return null;
  const result = ContSerialNo.ContSerialNo;
  return result;
}

function getCustomer(Consignment) {
  if (isNull(Consignment) || isNull(Consignment.Customer)) return null;
  const result = Consignment.Customer.CustomerName;
  return result;
}

function getIsDeliveryWeightCalculating(IsDeliveryWeightCalculating) {
  let value = IsDeliveryWeightCalculating;
  if (isNull(value)) {
    value = false;
  }
  const result = value.toString();
  return result;
}

const mapStateToProps = (state, props) => {
  // Create list of consignments used as consignment selected options
  const consignments = buildUpConsignments(state.orderManagementStore.input.data, props.defaultValue.Consignment);
  const containers = buildUpContainers(
    state.orderManagementStore.customsCleanrances.data,
    props.defaultValue.ContSerialNo1,
    props.defaultValue.ContSerialNo2
  );
  const contCategories = normalizeToOptions(state.containerStore.containersData.data, 'Abbr');
  const LossWeight = getLossWeight(state);

  // const StandardOil = getStandardOil(state, props);

  const OverTimeFee = getOverTimeFee(state);

  const ContSerialNoId1 = selector(state, 'ContSerialNoId1');
  const ContSerialNoId2 = selector(state, 'ContSerialNoId2');
  const ContCategory1 = getContCategory(ContSerialNoId1, containers);
  const ContCategory2 = getContCategory(ContSerialNoId2, containers);
  const ContSeal1 = getContSeal(ContSerialNoId1, containers);
  const ContSeal2 = getContSeal(ContSerialNoId2, containers);
  const FullContCategoryId1 = selector(state, 'FullContCategoryId1');
  const FullContCategoryId2 = selector(state, 'FullContCategoryId2');
  const FullContSerialNo2 = selector(state, 'FullContSerialNo2');
  const IsContainerList = selector(state, 'IsContainerList');
  const ConsignmentId = selector(state, 'ConsignmentId');
  const formData = retrieveFormValues(state, 'EditDriverPlanCost');
  return {
    ...props,
    initialValues: {
      ...props.defaultValue,
      IsDeliveryWeightCalculating: getIsDeliveryWeightCalculating(props.defaultValue.IsDeliveryWeightCalculating),
      TractorTrailerTxt: getTractorTrailerPlate(props.defaultValue.TractorTrailer),
      LossWeight: 0,
      OverTimeFee: 0,
      ContCategory1: getContCategory(props.defaultValue.ContSerialNo1),
      ContCategory2: getContCategory(props.defaultValue.ContSerialNo2),
      ContSeal1: getContSeal(props.defaultValue.ContSerialNo1),
      ContSeal2: getContSeal(props.defaultValue.ContSerialNo2),
      Customer: getCustomer(props.defaultValue.Consignment),
      IsContainerList: !!props.defaultValue.IsContainerList,
      ScreenSetting: state.fieldSettingStore.originalSettings
    },
    TruckingTypeId: props.defaultValue.Consignment.TruckingTypeId,
    GoodTypeId: props.defaultValue.Consignment.GoodTypeId,
    driverPlanStatuses: state.statusInfoStore.statusInfoDriverPlan.data.map((status) => ({
      ...status,
      value: status.Id,
      label: status.StatusName
    })),
    settings: state.fieldSettingStore.settings,
    unitTypes: normalizeToOptions(state.unitTypeStore.unitType.data, 'UnitName'),
    consignments,
    containers,
    contCategories,
    LossWeight,
    // StandardOil,
    OverTimeFee,
    ContSerialNoId1,
    ContSerialNoId2,
    ContCategory1,
    ContCategory2,
    ContSeal1,
    ContSeal2,
    FullContCategoryId1,
    FullContCategoryId2,
    FullContSerialNo2,
    IsContainerList,
    ConsignmentId,
    receiveStatuses: normalizeToOptions(state.statusInfoStore.receiveStatuses, 'StatusName'),
    formData
  };
};

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    getStatusInfoOfDriverPlan: actionGetStatusInfoOfDriverPlan,
    getOrderManagementByCustomsClearanceCompleted: actionGetOrderManagementByCustomsClearanceCompleted,
    fetchSetting: fetchSetting,
    getContsByOrderManagementId: actionGetCustomsClearanceCompletedByOrderManagementID,
    getAllContainers: actionGetAllContainers,
    getUnitTypeByCategory: actionGetUnitTypeByCategory,
    getReceiveStatus
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'EditDriverPlanCost'
  })(EditDriverPlan)
);
