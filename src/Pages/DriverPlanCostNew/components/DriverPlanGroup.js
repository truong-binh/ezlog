import React, { Fragment } from 'react';
import {
  Card,
  CardBody,
  Col /* , FormGroup */,
  FormGroup,
  Input,
  Label /*InputGroup, InputGroupAddon*/,
  Row
} from 'reactstrap';
import {
  formatNumberToReadableString,
  normalizeInputToReadableString,
  normalizeInputToReadableStringRound
} from 'commons/MathUtils';
import { getObject } from 'commons/SelectUtils';
import {
  checkContNo,
  checkValueSelect,
  maxLength,
  maxValue,
  // checkValueSelect,
  // required,
  minValue,
  required
} from 'commons/ValidateType';
import { TRUCKING_TYPE } from 'const/common';
import { Field } from 'redux-form';
import CircleButton from 'views/CircleButton';
import renderField from 'views/CustomInput/ValidateField';
import CreatableSelectInput from 'views/FormComponent/CreatableSelectInput';
import renderCheckboxField from 'views/FormComponent/renderCheckboxField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/DriverPlanCostNew/styles/style.css';
const minValue0 = minValue(0);
const maxValue100 = maxValue(100);
const maxLength3 = maxLength(3);
const maxLength7 = maxLength(7);
const maxLength14 = maxLength(14);
const maxLength6 = maxLength(6);
const normalizeInputToReadableStringRound1 = normalizeInputToReadableStringRound(1);

class DriverPlanGroup extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      addCount: 0
    };
  }

  onChangeDestination(value, index) {
    this.props.onChangeDestination(value, index);
  }

  onChangeStartingPoint(value, index) {
    this.props.onChangeStartingPoint(value, index);
  }

  onChangeIsLoad(value, index) {
    this.props.onChangeIsLoad(value, index);
  }

  onChangeDistance(distance, index) {
    this.props.onChangeDistance(distance, index);
  }
  getDataFormArrayField(index, field) {
    const { formData } = this.props;
    return formData?.TruckingPlanGroup &&
      formData?.TruckingPlanGroup[index] &&
      formData?.TruckingPlanGroup[index][field]
      ? formData.TruckingPlanGroup[index][field]
      : null;
  }

  onAddNewField = (fields) => {
    const length = fields.length;
    if (length < 2) return;
    fields.push({});
    this.props.onAddNewField();
    const addCount = this.state.addCount + 1;
    this.setState({ addCount: addCount });
  };

  onCreateOption = (value, index, field) => {
    return this.props.onCreateOption(value, index, field);
  };

  onRemoveField(fields, index) {
    fields.remove(index);
    this.props.onRemoveField();
    const addCount = this.state.addCount - 1;
    this.setState({ addCount: addCount });
  }
  renderFormByTruckingType = (TruckingTypeId, item, index) => {
    switch (TruckingTypeId) {
      case TRUCKING_TYPE.CONT:
        return this.renderContInfo(item, index);
      case TRUCKING_TYPE.BULK:
        return this.renderBulkInfo(item, index);
      case TRUCKING_TYPE.RETAIL:
        return this.renderPackgeInfo(item, index);
      default:
        break;
    }
  };

  renderContInfo(item, index) {
    const { formData } = this.props;
    const chooseContFromList =
      formData?.TruckingPlanGroup &&
      formData?.TruckingPlanGroup[index] &&
      formData?.TruckingPlanGroup[index].IsContainerList
        ? formData.TruckingPlanGroup[index].IsContainerList
        : false;
    return (
      <Fragment>
        <Row>
          <Col>
            <FormGroup>
              <Field
                component={renderCheckboxField}
                label="Chọn từ list cont"
                name={`${item}.IsContainerList`}
                idName={`${item}.IsContainerList`}
                type="checkbox"
                onChange={(value) => this.props.onChangeIsContainerList(value, item)}
              />
            </FormGroup>
          </Col>
        </Row>
        {this.renderContImfoFollowchooseContFromList(chooseContFromList, item, index)}
      </Fragment>
    );
  }

  renderContImfoFollowchooseContFromList(chooseContFromList, item, index) {
    switch (chooseContFromList) {
      case false:
        return this.renderEnterContFromTyping(item, index);
      case true:
        return this.renderEnterContFromList(item, index);
      default:
        break;
    }
  }

  renderEnterContFromTyping(item, index) {
    const FullContCategoryId1 = this.getDataFormArrayField(index, 'FullContCategoryId1');
    const ConsignmentId = this.getDataFormArrayField(index, 'ConsignmentId');

    const truckingCount = this.props.getTruckingCount(ConsignmentId);
    const maxDispatchedContCount = this.props.getMaxDispatchedContCount(ConsignmentId);
    const isFirstContType20 = checkIsCont20(FullContCategoryId1);
    const isRenderCont2 = isFirstContType20 && truckingCount + 1 < maxDispatchedContCount;
    return (
      <Fragment>
        <Row>
          <Col>
            <FormGroup>
              <Label>
                Số cont 1 <span className="text-danger"> * </span>
              </Label>
              <Field
                component={renderField}
                name={`${item}FullContSerialNo1`}
                type="text"
                label="Nhập vào số cont thứ nhất"
                validate={[checkContNo, required]}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label>
                Loại cont <span className="text-danger"> * </span>
              </Label>
              <Field
                component={SearchableSelectInput}
                name={`${item}FullContCategoryId1`}
                type="select"
                placeholder="Chọn loại cont"
                validate={[checkValueSelect]}
                options={this.props.containers}
              />
            </FormGroup>
          </Col>
        </Row>
        {isRenderCont2 ? (
          <Row>
            <Col>
              <FormGroup>
                <Label>
                  Số cont 2 <span className="text-danger"> * </span>
                </Label>
                <Field
                  component={renderField}
                  name={`${item}FullContSerialNo2`}
                  type="text"
                  label="Nhập vào số cont thứ hai"
                  validate={[checkContNo, required]}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label>
                  Loại cont <span className="text-danger"> * </span>
                </Label>
                <Field
                  component={SearchableSelectInput}
                  name={`${item}FullContCategoryId2`}
                  type="select"
                  placeholder="Chọn loại cont"
                  validate={[checkValueSelect]}
                  options={this.props.containers.filter((cont) => !checkIsCont20(cont))}
                />
              </FormGroup>
            </Col>
          </Row>
        ) : null}
      </Fragment>
    );
  }

  renderEnterContFromList(item, index) {
    const ContSerialNoId1 = this.getDataFormArrayField(index, 'ContSerialNoId1');
    const ContSerialNoId2 = this.getDataFormArrayField(index, 'ContSerialNoId2');
    const ConsignmentId = this.getDataFormArrayField(index, 'ConsignmentId');

    const contSerialNoId1Containers = this.props.getContSerialNo1Options(ContSerialNoId2);
    const contSerialNoId2Containers = this.props.getContSerialNo1Options(ContSerialNoId1);

    const truckingCount = this.props.getTruckingCount(ConsignmentId);
    const maxDispatchedContCount = this.props.getMaxDispatchedContCount(ConsignmentId);
    const isFirstContType20 = checkIsCont20(ContSerialNoId1?.ContCategory);
    const isRenderCont2 = isFirstContType20 && truckingCount + 1 < maxDispatchedContCount;
    return (
      <>
        <Row>
          <Col>
            <FormGroup>
              <Label>
                Số cont 1 <span className="text-danger"> * </span>
              </Label>
              <Field
                component={SearchableSelectInput}
                name={`${item}ContSerialNoId1`}
                type="select"
                placeholder="Chọn số cont thứ nhất"
                validate={[checkValueSelect]}
                options={contSerialNoId1Containers}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="endDate">Loại cont 1</Label>
              <Input type="text" readOnly value={ContSerialNoId1?.ContCategory?.Abbr} />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="startDate">Số seal 1</Label>
              <Input type="text" readOnly value={ContSerialNoId1?.SealNo} />
            </FormGroup>
          </Col>
        </Row>
        {isRenderCont2 ? (
          <Row>
            <Col>
              <FormGroup>
                <Label>
                  Số cont 2 <span className="text-danger"> * </span>
                </Label>
                <Field
                  component={SearchableSelectInput}
                  name={`${item}ContSerialNoId2`}
                  type="select"
                  placeholder="Chọn số cont thứ hai"
                  validate={[checkValueSelect]}
                  options={contSerialNoId2Containers}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="endDate">Loại cont 2</Label>
                <Input type="text" readOnly value={ContSerialNoId2?.ContCategory?.Abbr} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="startDate">Số seal 2</Label>
                <Input type="text" readOnly value={ContSerialNoId2?.SealNo} />
              </FormGroup>
            </Col>
          </Row>
        ) : null}
      </>
    );
  }

  renderBulkInfo(item, index) {
    return (
      <Row form>
        <Col>
          <FormGroup>
            <Label for="startDate">Lượng lái xe nhận (Tấn)</Label>
            <Field
              type="text"
              name={`${item}ReceiveWeight`}
              component={renderField}
              label="Nhập lượng lái xe nhận"
              normalize={(value) => formatNumberToReadableString(value)}
              validate={[minValue0, maxLength7]}
              onChange={(e) => this.props.onChangeReceiveWeight(e, item, index)}
            />
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label for="startDate">Lượng lái xe giao (Tấn)</Label>
            <Field
              type="text"
              name={`${item}DeliveryWeight`}
              component={renderField}
              label="Nhập lượng lái xe giao"
              normalize={(value) => formatNumberToReadableString(value)}
              validate={[minValue0, maxLength7]}
            />
          </FormGroup>
        </Col>
      </Row>
    );
  }

  renderPackgeInfo(item, index) {
    const { onChangeFieldRelateToVolumn } = this.props;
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
                name={`${item}Length`}
                component={renderField}
                label="Nhập chiều dài kiện"
                normalize={(value) => normalizeInputToReadableString(value, false, true)}
                onChange={(event) => onChangeFieldRelateToVolumn(event, 'Length', index, item)}
                validate={[minValue0, maxLength3]}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="no">Rộng (m)</Label>
              <Field
                type="text"
                name={`${item}Width`}
                component={renderField}
                label="Nhập chiều rộng kiện"
                normalize={(value) => normalizeInputToReadableString(value, false, true)}
                onChange={(event) => onChangeFieldRelateToVolumn(event, 'Width', index, item)}
                validate={[minValue0, maxLength3]}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="no">Cao (m)</Label>
              <Field
                type="text"
                name={`${item}Height`}
                component={renderField}
                label="Nhập chiều cao kiện"
                normalize={(value) => normalizeInputToReadableString(value, false, true)}
                onChange={(event) => onChangeFieldRelateToVolumn(event, 'Height', index, item)}
                validate={[minValue0, maxLength3]}
              />
            </FormGroup>
          </Col>
        </Row>

        <Row form>
          <Col>
            <FormGroup>
              <Label for="TotalWeight">Trọng lượng (kg)</Label>
              <Field
                type="text"
                name={`${item}TotalWeight`}
                component={renderField}
                label="Nhập trọng lượng"
                normalize={(value) => normalizeInputToReadableString(value, false, true)}
                validate={[minValue0, maxLength7]}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="no">Số kiện</Label>
              <Field
                type="text"
                name={`${item}PackageQuantity`}
                component={renderField}
                label="Nhập số kiện"
                normalize={(value) => normalizeInputToReadableString(value, false, true)}
                validate={[minValue0, maxLength3]}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="no">Thể tích (m3)</Label>
              <Field type="text" name={`${item}Volume`} component={renderField} label="Nhập thể tích" disabled />
            </FormGroup>
          </Col>
        </Row>
      </Fragment>
    );
  }

  render() {
    const { fields, formData } = this.props;
    const lengthField = fields.length;
    // const alignmentCols = [5, 1, 4, 1, 1];
    const isEdit = formData?.Id;
    return (
      <>
        <Card className="card-border-style">
          <CardBody className="card-color card-cover">
            <span className="label-card">
              <b>Thông tin chuyến hàng</b>
            </span>
            {/* <span
              style={{
                width: 200,
                backgroundColor: '#fff',
                padding: 5,
                borderRadius: 5,
                marginLeft: this.state.showSearch ? -15 : -20,
                cursor: 'pointer'
              }}
              disabled={this.props.loading}
              onClick={this.onShowHideSearch}
            ></span> */}
            {fields?.map((item, index) => {
              const showAddButton = index === lengthField - 1;
              const showRemoveButton = lengthField !== 1;
              const TruckingTypeId = this.getDataFormArrayField(index, 'TruckingTypeId');
              const CustomerId = this.getDataFormArrayField(index, 'CustomerId');
              const FieldFollowConsignmentId = this.getDataFormArrayField(index, 'ConsignmentId');
              return (
                <Fragment key={index}>
                  <CardBody className="card-inner">
                    <Row form>
                      <Col>
                        <FormGroup>
                          <Label>
                            Khách hàng <span className="text-danger"> * </span>
                          </Label>
                          <Field
                            name={`${item}.CustomerId`}
                            type="select"
                            component={SearchableSelectInput}
                            options={this.props?.customers}
                            placeholder="Chọn khách hàng"
                            onChange={(value) => {
                              this.props.onChangeCustomer(value, item, index);
                            }}
                            validate={[checkValueSelect]}
                            disabled={FieldFollowConsignmentId}
                          />
                        </FormGroup>
                      </Col>
                      <Col>
                        <FormGroup>
                          <Label>Mã lô</Label>
                          <Field
                            name={`${item}.ConsignmentId`}
                            type="select"
                            component={SearchableSelectInput}
                            options={this.props?.consignments.filter(
                              (itemConsignment) => itemConsignment.CustomerId === getValue(CustomerId)
                            )}
                            placeholder="Chọn mã lô"
                            // onChange={(value) => {
                            //   this.props.onChangeConsignment(value, item);
                            // }}
                            // onInputChange={(value) => this.props.onInputChange(value)}
                            disabled={isEdit}
                          />
                        </FormGroup>
                      </Col>
                      <Col>
                        <FormGroup>
                          <Label>
                            Hình thức vận chuyển <span className="text-danger"> * </span>
                          </Label>
                          <Field
                            name={`${item}.TruckingTypeId`}
                            type="select"
                            component={SearchableSelectInput}
                            options={this.props?.truckingTypes}
                            placeholder="Chọn hình thức vận chuyển"
                            isClearable={false}
                            validate={[checkValueSelect]}
                            // disabled={FieldFollowConsignmentId}
                            onChange={(value) => this.props.onChangeTruckingType(value, item, index)}
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                    <Row form>
                      <Col>
                        <FormGroup>
                          <Label>
                            Loại hàng <span className="text-danger"> * </span>
                          </Label>
                          <Field
                            name={`${item}.GoodsCategoryId`}
                            type="select"
                            component={SearchableSelectInput}
                            options={this.props?.goodCategories}
                            placeholder="Chọn loại hàng"
                            validate={[checkValueSelect]}
                            // disabled={FieldFollowConsignmentId}
                            onChange={(value) => this.props.onChangeGoodsCategory(value, item, index)}
                          />
                        </FormGroup>
                      </Col>
                      <Col>
                        <FormGroup>
                          <Label>
                            Điểm đến <span className="text-danger"> * </span>
                          </Label>
                          <Field
                            name={`${item}.DestinationId`}
                            type="select"
                            component={CreatableSelectInput}
                            options={this.props?.allAddresses}
                            placeholder="Chọn điểm đến"
                            validate={[checkValueSelect]}
                            onChange={(value) => {
                              this.props.onChangeDestination(value, item, index);
                            }}
                            //onCreateOption={(value) => this.props.onCreateAddressOption(value, item)}
                            onCreateOption={(value) =>
                              this.props.setAddressModalVisible(true, { fieldName: 'DestinationId', index }, value)
                            }
                          />
                        </FormGroup>
                      </Col>
                      <Col>
                        <FormGroup>
                          <Label>Khoảng cách</Label>
                          <Field
                            name={`${item}.Distance`}
                            type="text"
                            component={renderField}
                            label="Nhập khảng cách"
                            normalize={normalizeInputToReadableStringRound1}
                            onChange={(value) => this.props.onChangeDistance(value, item, index)}
                            validate={[minValue0, maxLength6]}
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                    <CardBody className="card-inner truckingType-card">
                      {this.renderFormByTruckingType(getValue(TruckingTypeId), item, index)}
                    </CardBody>
                    <Row>
                      <Col>
                        <FormGroup>
                          <Label>Đơn giá</Label>
                          <Field
                            component={renderField}
                            name={`${item}.TruckingFeePrice`}
                            type="text"
                            label="Nhập đơn giá"
                            normalize={normalizeInputToReadableString}
                            validate={[minValue0, maxLength14]}
                            onChange={(e) => this.props.onChangeTruckingFeePrice(e, item, index)}
                          />
                        </FormGroup>
                      </Col>
                      <Col>
                        <FormGroup>
                          <Label>Cước vận chuyển</Label>
                          <Field
                            component={renderField}
                            name={`${item}.TruckingFee`}
                            type="text"
                            label="Nhập cước vận chuyển"
                            normalize={normalizeInputToReadableString}
                            validate={[minValue0, maxLength14]}
                            disabled
                          />
                        </FormGroup>
                      </Col>
                      <Col>
                        <FormGroup>
                          <Label>Cách tính</Label>
                          <Field
                            component={SearchableSelectInput}
                            name={`${item}.CalculatingTypeId`}
                            type="select"
                            placeholder="Chọn cách tính"
                            options={this.props.calculatingType}
                            onChange={(e) => this.props.onChangeCalculatingType(e, item, index)}
                            // disabled={isEdit}
                          />
                        </FormGroup>
                      </Col>
                      <Col>
                        <FormGroup>
                          <Label>Phát sinh</Label>
                          <Field
                            component={renderField}
                            name={`${item}.OverTimeMoney`}
                            type="text"
                            label="Nhập phí phát sinh"
                            normalize={normalizeInputToReadableString}
                            validate={[minValue0, maxLength14]}
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                    <Row>
                      <Col>
                        <FormGroup>
                          <Label>Cước thuê ngoài</Label>
                          <Field
                            component={renderField}
                            name={`${item}.RentedTruckingFee`}
                            type="text"
                            label="Nhập cước thuê ngoài"
                            normalize={normalizeInputToReadableString}
                            validate={[minValue0, maxLength14]}
                          />
                        </FormGroup>
                      </Col>
                      <Col>
                        <FormGroup>
                          <Label>Hao hụt (%)</Label>
                          <Field
                            component={renderField}
                            name={`${item}.WastageRate`}
                            type="text"
                            label="Nhập hao hụt"
                            // normalize={normalizeInputToReadableString}
                            validate={[minValue0, maxValue100]}
                            // disabled={FieldFollowConsignmentId}
                          />
                        </FormGroup>
                      </Col>
                      <Col>
                        <FormGroup>
                          <Label>Giá đền bù</Label>
                          <Field
                            component={renderField}
                            name={`${item}.Consignment.CompensationPrice`}
                            type="text"
                            label="Nhập giá đền bù"
                            normalize={normalizeInputToReadableString}
                            validate={[minValue0, maxLength14]}
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                    <Row className="float-right" style={{ display: 'inline-flex' }}>
                      {showRemoveButton && (
                        <CircleButton
                          //   disabled={isApproved}
                          type="button"
                          isRemoveButton
                          onClick={() => this.props.onRemoveField(index)}
                        />
                      )}
                      {showAddButton && (
                        <CircleButton
                          type="button"
                          onClick={() => this.props.onAddNewField(index)}
                          // disabled={isApproved}
                        />
                      )}
                    </Row>
                  </CardBody>
                </Fragment>
              );
            })}
          </CardBody>
        </Card>
      </>
    );
  }
}
function getValue(value) {
  if (!value) return null;
  let result = value;
  if (typeof value === 'object') {
    result = value.value;
  }
  return result;
}

// function getContCategory(cont, containers) {
//   const foundCont = getObject(cont, containers);
//   if (!foundCont || !foundCont.ContCategory) return null;
//   // const result = { ...cont.ContCategory, value: cont.ContCategory.Id, label: cont.ContCategory.Abbr};
//   const result = foundCont.ContCategory.Abbr;
//   return result;
// }

export default DriverPlanGroup;

function checkIsCont20(params) {
  return params?.UnitId === 5;
}
