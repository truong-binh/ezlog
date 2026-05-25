import React, { Fragment } from 'react';
import { Button, Card, Col, FormGroup, Input, Label, Row } from 'reactstrap';
import { normalizeInputToReadableString } from 'commons/MathUtils';
import { isNullOrEmpty, isTrue } from 'commons/utils';
import { checkValueSelect, required } from 'commons/ValidateType';
import { CONSIGNMENT_TYPE_INPUT_IDS, CONSIGNMENT_TYPE_OUTPUT_IDS, TRUCKING_TYPE } from 'const/common';
import moment from 'moment';
import { Field } from 'redux-form';
import CircleButton from 'views/CircleButton';
import renderField from 'views/CustomInput/ValidateField';
import CreatableSelectInput from 'views/FormComponent/CreatableSelectInput';
import renderCheckboxField from 'views/FormComponent/renderCheckboxField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';
class PlanInfoGroup extends React.PureComponent {
  getDataFormArrayField(index, field) {
    const { formData } = this.props;
    return formData?.PlanInfoGroup && formData?.PlanInfoGroup[index] && formData?.PlanInfoGroup[index][field]
      ? formData.PlanInfoGroup[index][field]
      : null;
  }

  changeContainers = (item, index) => {
    this.props.changeContainers(item, index);
  };

  onChangeIsImportFromListCont = (value, index) => {
    this.props.onChangeIsImportFromListCont(value, index);
  };

  dispatchChangePersons = (DispatchPersonnelId) => {
    if (DispatchPersonnelId) return DispatchPersonnelId;
    const currentEmployeeId = localStorage.getItem('employeeInfoId');
    const currentEmployeeFullName = localStorage.getItem('employeeFullName');
    const data = {
      Id: +currentEmployeeId,
      PhoneNumber: null,
      CitizenIdNo: null,
      Allowance: null,
      GuaranteeMoney: null,
      MonthlyAmortization: null,
      GuaranteeTotal: null,
      GuaranteeExpried: null,
      GuaranteeMonth: null,
      GuaranteeStartDate: null,
      value: +currentEmployeeId,
      label: currentEmployeeFullName
    };
    return data;
  };

  removeGroup = (index) => {
    this.props.fields.remove(index);
    const { RouteDetails = [] } = this.props.formData;
    const newRoutes = [...RouteDetails];
    newRoutes.splice(index, 1);
    this.props.changeValueForm('RouteDetails', newRoutes);
  };

  onAddPlanGroup = (createObj, index) => {
    const { fields, formData } = this.props;
    fields.push(createObj);
    let { RouteDetails = [] } = formData;
    const thePreviousRoutes = RouteDetails[index];
    const newRouteDetail = !isNullOrEmpty(thePreviousRoutes) ? thePreviousRoutes : [];
    RouteDetails.push(newRouteDetail);
    this.props.changeValueForm('RouteDetails', RouteDetails);
  };

  changeIsReloadRouteDetail = (index, flag = true) => {
    this.props.changeIsReloadRouteDetail(index);
  };

  checkInputAddress = (item) => {
    const fields = ['PortId', 'DestinationId', 'ContainerYard', 'ContainerReturnYard'];
    let isHasInput = false;
    for (let i = 0; i < fields.length; i++) {
      const field = fields[i];
      if (!isNullOrEmpty(item?.[field])) {
        isHasInput = true;
        break;
      }
    }
    return isHasInput;
  };

  render() {
    const {
      fields,
      formData,
      allAddresses,
      listShells,
      contsDetail,
      isExportGoodType,
      contCategories,
      onCreateAddressOption,
      dispatchPersons,
      calculatingCategories,
      onChangeDetailRoutes
    } = this.props;

    const { PlanInfoGroups = [], TruckingTypeId, ConsignmentContainer = [], ConsignmentGoodsTypeId } = formData;

    return (
      <>
        {fields?.map((item, index) => {
          const showRemoveButton = index !== 0;
          const showAddButton = true;
          const theItemUpdating = PlanInfoGroups && PlanInfoGroups[index] ? PlanInfoGroups[index] : {};
          const theItemUpdatingO = PlanInfoGroups ? PlanInfoGroups[0] : {};
          const {
            PortId = null,
            DestinationId = null,
            ContainerYard = null,
            ShellCategoryId = null,
            ContainerReturnYard = null,
            PortExportId = null,
            Note = null,
            RecipientNameDailyTransport = null
          } = theItemUpdating;
          const createObj = {
            PortId,
            DestinationId,
            ContainerYard,
            ShellCategoryId,
            ContainerReturnYard,
            PortExportId,
            Note,
            ApplyDate: moment().add(1, 'days').format('yyyy-MM-DD'),
            DispatchPersonnelId: this.dispatchChangePersons(theItemUpdatingO?.DispatchPersonnelId),
            RecipientNameDailyTransport
          };
          const itemOfIndex = PlanInfoGroups[index];
          const isDisableTruckingNumber =
            isTrue(itemOfIndex?.isImportListCont) && !isNullOrEmpty(itemOfIndex?.DailyContainer);
          const showSealNo = isTrue(itemOfIndex?.isImportListCont);
          const SealNo = (itemOfIndex?.DailyContainer || []).map((item) => item?.SealNo).join(' , ');
          const isInValidateChangeRouteDetail =
            itemOfIndex?.isMultiplePoint && itemOfIndex?.IsNeedReloadRouteDetail && !itemOfIndex?.IsUpdatedRouteDetail;
          const isInputAddress = this.checkInputAddress(itemOfIndex);

          return (
            <Fragment key={index}>
              <Card className="mt-2">
                <div className="p-2">
                  <Row form>
                    <Col>
                      <FormGroup>
                        <Label for="PortId">Điểm lấy hàng/đóng hàng</Label>
                        <Field
                          name={`${item}.PortId`}
                          component={CreatableSelectInput}
                          options={allAddresses}
                          placeholder="Chọn điểm lấy hàng/đóng hàng"
                          // disabled={consignmentIsSelected}

                          onChange={(value) => {
                            if (CONSIGNMENT_TYPE_OUTPUT_IDS.includes(ConsignmentGoodsTypeId)) {
                              this.props.changeValueForm('RecipientNameDailyTransport', value?.Receiver || '');
                            }
                            this.changeIsReloadRouteDetail(index);
                          }}
                          onCreateOption={(value) =>
                            this.props.setAddressModalVisible(true, { fieldName: 'PortId', index }, value)
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col>
                      <FormGroup>
                        <Label for="DestinationId">Điểm giao hàng/hạ hàng</Label>
                        <Field
                          name={`${item}.DestinationId`}
                          component={CreatableSelectInput}
                          options={allAddresses}
                          placeholder="Chọn điểm giao hàng/hạ hàng"
                          //   validate={[checkValueSelect]}

                          onChange={(value) => {
                            if (CONSIGNMENT_TYPE_INPUT_IDS.includes(ConsignmentGoodsTypeId)) {
                              this.props.changeValueForm('RecipientNameDailyTransport', value?.Receiver || '');
                            }
                            this.changeIsReloadRouteDetail(index);
                          }}
                          onCreateOption={(value) =>
                            this.props.setAddressModalVisible(true, { fieldName: 'DestinationId', index }, value)
                          }
                          // disabled={consignmentIsSelected}
                        />
                      </FormGroup>
                    </Col>
                    <Col>
                      <FormGroup>
                        <Label for="ContainerYard">Điểm lấy vỏ</Label>
                        <Field
                          name={`${item}.ContainerYard`}
                          component={SearchableSelectInput}
                          options={allAddresses}
                          placeholder="Chọn điểm lấy vỏ"
                          onChange={() => this.changeIsReloadRouteDetail(index)}
                          // disabled={consignmentIsSelected}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row form>
                    <Col>
                      <FormGroup>
                        <Label for="ContainerReturnYard">Điểm hạ vỏ</Label>
                        <Field
                          name={`${item}.ContainerReturnYard`}
                          component={SearchableSelectInput}
                          options={allAddresses}
                          placeholder="Chọn điểm hạ vỏ"
                          onChange={() => this.changeIsReloadRouteDetail(index)}
                          // disabled={consignmentIsSelected}
                        />
                      </FormGroup>
                    </Col>
                    <Col>
                      <FormGroup>
                        <Label for="PortExportId">Cảng xuất</Label>
                        <Field
                          name={`${item}.PortExportId`}
                          component={SearchableSelectInput}
                          options={allAddresses}
                          placeholder="Chọn cảng xuất"
                          // disabled={consignmentIsSelected}
                        />
                      </FormGroup>
                    </Col>
                    <Col>
                      <FormGroup>
                        <Label for="ApplyDate">Ngày vận chuyển</Label>
                        <Field
                          name={`${item}.ApplyDate`}
                          component={renderField}
                          type="date"
                          placeholder="Nhập ngày vận chuyển"
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row form>
                    <Col>
                      <FormGroup>
                        <Label for="PackingDate">Thời gian đóng rút hàng</Label>
                        <Field name={`${item}.PackingDate`} component={renderField} type="time" />
                      </FormGroup>
                    </Col>
                    <Col>
                      <FormGroup>
                        <Label for="GoodsReturningDate">Thời gian hạ hàng</Label>
                        <Field name={`${item}.GoodsReturningDate`} component={renderField} type="time" />
                      </FormGroup>
                    </Col>
                    <Col>
                      <FormGroup>
                        <Field
                          idName={`${item}.isMultiplePoint`}
                          type="checkbox"
                          name={`${item}.isMultiplePoint`}
                          component={renderCheckboxField}
                          //   onChange={(value) => this.onChangeIsImportFromListCont(value, index)}
                          normalize={(value) => !!value}
                          label="Kế hoạch đóng trả nhiều điểm"
                          isDisable={!isInputAddress}
                        />
                        <Button
                          color="success"
                          onClick={() => onChangeDetailRoutes(index)}
                          className="mt-2"
                          disabled={!itemOfIndex?.isMultiplePoint || !isInputAddress}
                        >
                          <i className="fa fa-road" aria-hidden="true"></i>Kế hoạch chi tiết
                        </Button>
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row form>
                    {TruckingTypeId === TRUCKING_TYPE.CONT ? (
                      <Col>
                        <FormGroup>
                          <Label for="DailyContainer">
                            <Field
                              idName={`${item}.isFromListCont`}
                              type="checkbox"
                              name={`${item}.isImportListCont`}
                              component={renderCheckboxField}
                              onChange={(value) => this.onChangeIsImportFromListCont(value, index)}
                              normalize={(value) => !!value}
                              label="Chọn danh sách cont"
                            />
                          </Label>
                          {isTrue(PlanInfoGroups[index]?.isImportListCont ?? false) ? (
                            <Field
                              type="select"
                              name={`${item}.DailyContainer`}
                              options={contsDetail}
                              component={SearchableSelectInput}
                              placeholder="Chọn số cont *"
                              isMulti
                              closeMenuOnSelect={false}
                              onChange={(e) => this.changeContainers(e, index)}
                              validate={[checkValueSelect]}
                            />
                          ) : (
                            <Field
                              type="select"
                              name={`${item}.ContCategory`}
                              options={contCategories}
                              component={SearchableSelectInput}
                              placeholder="Chọn loại cont *"
                              validate={[checkValueSelect]}
                            />
                          )}
                        </FormGroup>
                      </Col>
                    ) : null}
                    {showSealNo ? (
                      <Col>
                        <FormGroup>
                          <Label for="TruckingTripNumber">Số seal</Label>
                          <Input disabled value={SealNo} />
                        </FormGroup>
                      </Col>
                    ) : null}
                    <Col>
                      <FormGroup>
                        <Label for="TruckingTripNumber">
                          Số lượng xe điều vận <span className="text-danger"> * </span>
                        </Label>
                        <Field
                          name={`${item}.TruckingTripNumber`}
                          component={renderField}
                          type="text"
                          normalize={(value) => normalizeInputToReadableString(value, false, false)}
                          placeholder="Nhập số lượng điều vận"
                          onBlur={() => this.props.changeTruckingNumber()}
                          disabled={isDisableTruckingNumber}
                          validate={[required]}
                        />
                      </FormGroup>
                    </Col>
                    {TruckingTypeId == TRUCKING_TYPE.RETAIL ? (
                      <Col>
                        <FormGroup>
                          <Label for="startDate">Áp dụng cho chuyến ?</Label>
                          <Field
                            type="select"
                            name={`${item}.CalculatingCategoryId`}
                            options={calculatingCategories}
                            component={SearchableSelectInput}
                            placeholder="Chọn"
                            isClearable={false}
                          />
                        </FormGroup>
                      </Col>
                    ) : (
                      <Col>
                        <FormGroup>
                          <Label for="Ton">Tấn</Label>
                          <Field
                            name={`${item}.Ton`}
                            component={renderField}
                            type="text"
                            placeholder="Nhập số tấn"
                            normalize={(value) => normalizeInputToReadableString(value, false, true)}
                          />
                        </FormGroup>
                      </Col>
                    )}
                    <Col>
                      <FormGroup>
                        <Label for="DispatchPersonnelId">Người làm lệnh</Label>
                        <Field
                          name={`${item}.DispatchPersonnelId`}
                          component={SearchableSelectInput}
                          options={dispatchPersons}
                          placeholder="Chọn người làm lệnh"
                          // disabled={consignmentIsSelected}
                        />
                      </FormGroup>
                    </Col>
                  </Row>

                  {/*<Col>
                      <FormGroup>
                        <Label for="ShellCategoryId">Loại vỏ</Label>
                        <Field
                          type="select"
                          name={`${item}.ShellCategoryId`}
                          options={listShells}
                          component={SearchableSelectInput}
                          placeholder="Chọn loại vỏ"
                        />
                      </FormGroup>
                        </Col>*/}
                  <Row form>
                    <Col>
                      <FormGroup>
                        <Label for="RecipientNameDailyTransport">Thông tin người nhận hàng</Label>
                        <Field
                          name={`${item}.RecipientNameDailyTransport`}
                          component={renderField}
                          type="text"
                          placeholder="Nhập khách hàng"
                          // disabled={formData?.ConsignmentId}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row form>
                    <Col>
                      <FormGroup>
                        <Label for="Note">Ghi chú</Label>
                        <Field
                          name={`${item}.Note`}
                          component={renderField}
                          type="textarea"
                          placeholder="Nhập ghi chú"
                          // disabled={formData?.ConsignmentId}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row form>
                    <span className="text-danger font-italic">
                      {isInValidateChangeRouteDetail
                        ? 'Vui lòng vào Kế hoạch chi tiết để cập nhật lại tuyến đường'
                        : ''}
                    </span>
                  </Row>
                  <Row className="float-right mr-2">
                    <div style={{ display: 'inline-flex' }}>
                      {showRemoveButton ? (
                        <CircleButton type="button" isRemoveButton onClick={() => this.removeGroup(index)} />
                      ) : null}
                      {showAddButton ? (
                        <CircleButton type="button" onClick={() => this.onAddPlanGroup(createObj, index)} />
                      ) : null}
                    </div>
                  </Row>
                </div>
              </Card>
            </Fragment>
          );
        })}
      </>
    );
  }
}

export default PlanInfoGroup;
