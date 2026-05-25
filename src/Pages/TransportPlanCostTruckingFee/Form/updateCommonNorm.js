import React from 'react';
import { connect } from 'react-redux';
import { Button, Card, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { fetchAllRouteAddresses, getTransportFeePhase } from 'actions';
import { actionGetGoodCategory } from 'actions/customerAction';
import { actionGetAllGoodsType } from 'actions/goodstype';
import { fetchSetupDialogColumnsFormulas } from 'actions/setupDialogFormularAction';
import { formatedNumber } from 'commons/formatedNumber';
import { normalizeToOptions } from 'commons/SelectUtils';
import { getAddressLabelWithRelatedAdd, initDateStringForInput } from 'commons/utils';
import { fommatCurrency } from 'commons/ValidateEditable';
import { checkValueSelect, required } from 'commons/ValidateType';
import {
  IS_PRIMARY_COMPANY,
  OUT_SOURCE_TRANSPORT_FEE_SCREEN,
  PHASE_CATEGORY_ID,
  TRANSPORT_FEE_SCREEN,
  TRAVEL_FEE_SCREEN
} from 'const/common';
import { Field, getFormValues, reduxForm } from 'redux-form';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import renderCheckboxField from 'views/FormComponent/renderCheckboxField';
import renderField from 'views/FormComponent/renderField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import { checkExistFieldValueInFormulaSettings, getColumnsRequiredFomular } from './utils';

import 'Pages/TransportPlanCostTruckingFee/style.css';

const fieldsRoutes = [
  { field: 'StartingPointValue', text: 'Điểm đi' },
  { field: 'DestinationValue', text: 'Điểm đến' }
];

const fieldsTransportFee = [
  { formatFunc: fommatCurrency, field: 'RealTransportFeePrice', text: 'Cước thực thu' },
  { formatFunc: fommatCurrency, field: 'ContractTransportFeePrice', text: 'Cước hợp đồng' }
];

const fieldsTravelFee = [
  { formatFunc: fommatCurrency, field: 'TicketFee', text: 'Tiền vé' },
  { formatFunc: fommatCurrency, field: 'MealAllowance', text: 'Tiền ăn' },
  { formatFunc: fommatCurrency, field: 'LawFee', text: 'Tiền luật' },
  { formatFunc: fommatCurrency, field: 'TyreFee', text: 'Phí phát sinh' },
  { formatFunc: fommatCurrency, field: 'OtherFee', text: 'Phí khác' }
];

const fieldsOutSourceTransportFee = [{ formatFunc: fommatCurrency, field: 'RentedBulkUnitPrice', text: 'Đơn giá' }];
class MyForm extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = { routes: [] };
  }

  componentDidMount() {
    this.props.fetchAllRouteAddresses();
    this.props.fetchSetupDialogColumnsFormulas(TRAVEL_FEE_SCREEN);
    this.props.fetchSetupDialogColumnsFormulas(TRANSPORT_FEE_SCREEN);
    this.props.fetchSetupDialogColumnsFormulas(OUT_SOURCE_TRANSPORT_FEE_SCREEN);
    this.props.getTransportFeePhase({ PhaseCategoryId: PHASE_CATEGORY_ID.TRANSPORT_FEE });
    this.props.getTransportFeePhase({ PhaseCategoryId: PHASE_CATEGORY_ID.OUTSIDE_RENTAL_FEES });
  }

  // shouldComponentUpdate(nextProps) {
  //   const columnsWasChanged = ['normalizeRoutes'].some((field) => this.props[field] !== nextProps[field]);
  //   return columnsWasChanged;
  // }

  UNSAFE_componentWillReceiveProps(nextProps) {
    // if (this.props.defaultValue !== nextProps.defaultValue) {
    //   this.setState({ routes: normalizeRoutes });
    // }
  }

  changeRoute = (item) => {
    if (item) {
      const startingPoint = item?.StartingPoint?.RelatedAddressId ?? item.StartingPointId;
      const destinationPoint = item?.Destination?.RelatedAddressId ?? item.DestinationId;
      //   const startingPoint = item.startingPointRelatedAddressId
      //     ? item.startingPointRelatedAddressId
      //     : item.StartingPointId;
      //   const destinationPoint = item.destinationRelatedAddressId ? item.destinationRelatedAddressId : item.DestinationId;
      const valuesRoutes = [startingPoint, destinationPoint];
      const fieldsFee = [...fieldsTransportFee, ...fieldsTravelFee, ...fieldsOutSourceTransportFee];
      const mapValueFees = fieldsFee.map((fee) => {
        return item[fee.field];
      });
      const changeFields = [...fieldsRoutes, ...fieldsFee];
      const valueChangeFields = [...valuesRoutes, ...mapValueFees];
      changeFields.forEach((field, i) => {
        this.changeFormValue(
          field.field,
          field.formatFunc ? field.formatFunc(valueChangeFields[i]) : valueChangeFields[i]
        );
      });
      this.changeFormValue('indexRouteSelected', item.index);
    } else {
      this.changeFormValue('indexRouteSelected', null);
    }
  };

  changeFormValue(field, value) {
    this.props.change(field, value);
  }

  changeDestinationValue = (item) => {
    const point = item?.value;
    const routes = this.props?.formData?.RouteName ?? {};
    const updateRoutes = { ...routes, DestinationId: point, Destination: item };
    this.changeFormValue('RouteName', updateRoutes);
  };

  changeStartingPointValue = (item) => {
    const point = item?.value;
    const routes = this.props?.formData?.RouteName ?? {};
    const updateRoutes = { ...routes, StartingPointId: point, StartingPoint: item };
    this.changeFormValue('RouteName', updateRoutes);
  };

  checkDisableCheckbox(values) {
    const transportCompanyId = values?.TransportCompany?.Id ?? null;
    const isOuterVehicle = transportCompanyId !== IS_PRIMARY_COMPANY;
    if (isOuterVehicle) {
      return {
        isDisableSelectedTransportFee: false,
        // isDisableSelectedTravelFee: true,
        isDisableSelectedOutSourceTransportFee: false
      };
    } else {
      return {
        isDisableSelectedTransportFee: false,
        // isDisableSelectedTravelFee: false,
        isDisableSelectedOutSourceTransportFee: true
      };
    }
  }

  checkInvalidSettings(mess, isChecked, formData) {
    return mess.length > 0 && formData?.[isChecked];
  }

  render() {
    const {
      pristine,
      submitting,
      invalid,
      handleCloseModal,
      onHandleSubmit,
      defaultValue,
      modalStatus,
      allAddresses,
      normalizeRoutes,
      formData,
      loadingStatus
    } = this.props;
    const hasRouteName = formData?.RouteName ?? null;
    const selectedTransportFee = formData?.SelectedTransportFee ?? false;
    const selectedTravelFee = formData?.SelectedTravelFee ?? false;
    const selectedOutSourceTransportFee = formData?.SelectedOutSourceTransportFee ?? false;
    const isNotSelectUpdateNorm = !selectedTransportFee && !selectedTravelFee && !selectedOutSourceTransportFee;
    const SelectedTransportFee = formData?.SelectedTransportFee ?? false;
    const SelectedOutSourceTransportFee = formData?.SelectedOutSourceTransportFee ?? false;
    //TODO: get setting fields formula
    const settingFieldTransportFee = getColumnsRequiredFomular(
      this.props.settingFields[TRANSPORT_FEE_SCREEN].flattedColumns
    );
    // const settingFieldTravelFee = getColumnsRequiredFomular(this.props.settingFields[TRAVEL_FEE_SCREEN].flattedColumns);
    const settingFieldOutSourceTransportFee = getColumnsRequiredFomular(
      this.props.settingFields[OUT_SOURCE_TRANSPORT_FEE_SCREEN].flattedColumns
    );

    //TODO: render mess valid formula
    const messSettingFieldTransportFee = checkExistFieldValueInFormulaSettings(
      formData ?? {},
      settingFieldTransportFee
    );
    // const messSettingFieldTravelFee = checkExistFieldValueInFormulaSettings(formData ?? {}, settingFieldTravelFee);
    const messSettingFieldOutSourceTransportFee = checkExistFieldValueInFormulaSettings(
      formData ?? {},
      settingFieldOutSourceTransportFee
    );

    //TODO: check invalid setting fields
    // const inValidSettingFieldTravelFee = this.checkInvalidSettings(
    //   messSettingFieldTravelFee,
    //   'SelectedTravelFee',
    //   formData
    // );
    const inValidSettingFieldTransportFee = this.checkInvalidSettings(
      messSettingFieldTransportFee,
      'SelectedTransportFee',
      formData
    );
    const inValidSettingFieldOutSourceTransportFee = this.checkInvalidSettings(
      messSettingFieldOutSourceTransportFee,
      'SelectedOutSourceTransportFee',
      formData
    );

    //TODO: check disable checkbox with case out car
    const { isDisableSelectedTransportFee, isDisableSelectedOutSourceTransportFee } =
      this.checkDisableCheckbox(defaultValue);

    return (
      <OverlayWrapper active={this.props.loading || loadingStatus}>
        <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
          <FormGroup>
            <Label for="exampleEmail">
              Tuyến đường <span className="text-danger">*</span>
            </Label>
            <Field
              type="select"
              name="RouteName"
              options={normalizeRoutes}
              component={SearchableSelectInput}
              placeholder="Chọn tuyến đường"
              onChange={this.changeRoute}
              validate={checkValueSelect}
            ></Field>
          </FormGroup>
          {hasRouteName && (
            <React.Fragment>
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="StartingPoint">
                      Điểm đi <span className="text-danger">*</span>
                    </Label>
                    <Field
                      type="select"
                      name="StartingPointValue"
                      options={allAddresses}
                      component={SearchableSelectInput}
                      placeholder="Chọn điểm đi"
                      onChange={this.changeStartingPointValue}
                      validate={checkValueSelect}
                      disabled
                    ></Field>
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="Destination">
                      Điểm đến <span className="text-danger">*</span>
                    </Label>
                    <Field
                      type="select"
                      name="DestinationValue"
                      options={allAddresses}
                      component={SearchableSelectInput}
                      placeholder="Chọn điểm đến"
                      onChange={this.changeDestinationValue}
                      validate={checkValueSelect}
                      disabled
                    ></Field>
                  </FormGroup>
                </Col>
              </Row>
              <span className="text-danger font-italic mb-2">
                {this.props?.formData?.StoreContraryTruckingFee
                  ? 'Đang áp dụng cập nhật định mức theo địa chỉ MR-MR'
                  : ''}
              </span>

              {/* <Card>
                <div className="p-2">
                  <Row>
                    <Col>
                      <FormGroup>
                        {' '}
                        <Field
                          name="SelectedTravelFee"
                          type="checkbox"
                          component={renderCheckboxField}
                          label="Tiền đường"
                          idName="SelectedTravelFee"
                          isDisable={isDisableSelectedTravelFee}
                        ></Field>
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row>
                    <Col>
                      <FormGroup>
                        <Label for={fieldsTravelFee[0].text}>{fieldsTravelFee[0].text}</Label>
                        <Field
                          name={fieldsTravelFee[0].field}
                          type="text"
                          component={renderField}
                          normalize={(value) => formatedNumber(value)}
                        />
                      </FormGroup>
                    </Col>
                    <Col>
                      <FormGroup>
                        <Label for={fieldsTravelFee[1].text}>{fieldsTravelFee[1].text}</Label>
                        <Field
                          name={fieldsTravelFee[1].field}
                          type="text"
                          component={renderField}
                          normalize={(value) => formatedNumber(value)}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row>
                    <Col>
                      <FormGroup>
                        <Label for={fieldsTravelFee[2].text}>{fieldsTravelFee[2].text}</Label>
                        <Field
                          name={fieldsTravelFee[2].field}
                          type="text"
                          component={renderField}
                          normalize={(value) => formatedNumber(value)}
                        />
                      </FormGroup>
                    </Col>
                    <Col>
                      <FormGroup>
                        <Label for={fieldsTravelFee[3].text}>{fieldsTravelFee[3].text}</Label>
                        <Field
                          name={fieldsTravelFee[3].field}
                          type="text"
                          component={renderField}
                          normalize={(value) => formatedNumber(value)}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row>
                    <Col>
                      <FormGroup>
                        <Label for={fieldsTravelFee[4].text}>{fieldsTravelFee[4].text}</Label>
                        <Field
                          name={fieldsTravelFee[4].field}
                          type="text"
                          component={renderField}
                          normalize={(value) => formatedNumber(value)}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row>
                    <Col>
                      {messSettingFieldTravelFee.length > 0 ? (
                        <React.Fragment>
                          <span className="text-danger font-italic">
                            Cần cập nhật các trường sau để cập nhật định mức :
                          </span>
                          <br />
                          {messSettingFieldTravelFee.map((el, i) => {
                            return (
                              <React.Fragment key={i}>
                                <span key={i} className="text-danger font-italic">
                                  - {el.message}
                                </span>
                                <br />
                              </React.Fragment>
                            );
                          })}
                        </React.Fragment>
                      ) : null}
                    </Col>
                  </Row>
                </div>
              </Card> */}

              <Card>
                <div className="p-2">
                  <Row>
                    <Col>
                      <FormGroup>
                        <Field
                          name="SelectedTransportFee"
                          type="checkbox"
                          component={renderCheckboxField}
                          label="Cước vận chuyển"
                          idName="SelectedTransportFee"
                          isDisable={isDisableSelectedTransportFee}
                        ></Field>
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row>
                    {fieldsTransportFee.map((item, i) => {
                      return (
                        <Col key={i}>
                          <FormGroup>
                            <Label for={item.text}>{item.text}</Label>
                            <Field
                              name={item.field}
                              type="text"
                              component={renderField}
                              // disabled={true}
                              normalize={(value) => formatedNumber(value)}
                            />
                          </FormGroup>
                        </Col>
                      );
                    })}
                    <Col>
                      <FormGroup>
                        <Label for="DepartureDateTransportFee">
                          Giai đoạn {SelectedTransportFee ? <span className="text-danger">*</span> : null}
                        </Label>
                        {/* <Field
                          name="DepartureDateTransportFee"
                          type="date"
                          component={renderField}
                          validate={required}
                        /> */}
                        <Field
                          type="select"
                          name="PhaseIdTransportFee"
                          options={this.props.TransportFeePhaseStore.transportFee}
                          component={SearchableSelectInput}
                          placeholder="Chọn giai đoạn"
                          onChange={(value) => {
                            this.props.change('DepartureDateTransportFee', initDateStringForInput(value?.StartDate));
                          }}
                          validate={SelectedTransportFee ? checkValueSelect : null}
                        ></Field>
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row>
                    <Col>
                      {messSettingFieldTransportFee.length > 0 ? (
                        <React.Fragment>
                          <span>Cần cập nhật các trường sau để cập nhật định mức :</span>
                          <br />
                          {messSettingFieldTransportFee.map((el, i) => {
                            return (
                              <React.Fragment key={i}>
                                <span key={i} className="text-danger font-italic">
                                  - {el.message}
                                </span>
                                <br />
                              </React.Fragment>
                            );
                          })}
                        </React.Fragment>
                      ) : null}
                    </Col>
                  </Row>
                </div>
              </Card>

              <Card>
                <div className="p-2">
                  <Row>
                    <Col>
                      <FormGroup>
                        <Field
                          name="SelectedOutSourceTransportFee"
                          type="checkbox"
                          component={renderCheckboxField}
                          label="Cước thuê ngoài"
                          idName="SelectedOutSourceTransportFee"
                          isDisable={isDisableSelectedOutSourceTransportFee}
                        ></Field>
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row>
                    {fieldsOutSourceTransportFee.map((item, i) => {
                      return (
                        <Col key={i}>
                          <FormGroup>
                            <Label for={item.text}>{item.text}</Label>
                            <Field
                              name={item.field}
                              type="text"
                              component={renderField}
                              // disabled={true}
                              normalize={(value) => formatedNumber(value)}
                            />
                          </FormGroup>
                        </Col>
                      );
                    })}
                    <Col>
                      <FormGroup>
                        <Label for="DepartureDateOutTransportFee">
                          Giai đoạn {SelectedOutSourceTransportFee ? <span className="text-danger">*</span> : null}
                        </Label>
                        {/* <Field
                          name="DepartureDateOutTransportFee"
                          type="date"
                          component={renderField}
                          validate={required}
                        /> */}
                        <Field
                          type="select"
                          name="PhaseIdOutTransportFee"
                          options={this.props.TransportFeePhaseStore.outSideRentalFee}
                          component={SearchableSelectInput}
                          placeholder="Chọn giai đoạn"
                          validate={SelectedOutSourceTransportFee ? checkValueSelect : null}
                          onChange={(value) => {
                            this.props.change('DepartureDateOutTransportFee', initDateStringForInput(value?.StartDate));
                          }}
                        ></Field>
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row>
                    <Col>
                      {messSettingFieldOutSourceTransportFee.length > 0 ? (
                        <React.Fragment>
                          <span>Cần cập nhật các trường sau để cập nhật định mức :</span>
                          <br />
                          {messSettingFieldOutSourceTransportFee.map((el, i) => {
                            return (
                              <React.Fragment key={i}>
                                <span key={i} className="text-danger font-italic">
                                  - {el.message}
                                </span>
                                <br />
                              </React.Fragment>
                            );
                          })}
                        </React.Fragment>
                      ) : null}
                    </Col>
                  </Row>
                </div>
              </Card>
            </React.Fragment>
          )}

          <FormGroup className="submitSection">
            <Button
              className="submitBtn float-right"
              type="submit"
              disabled={
                submitting ||
                pristine ||
                invalid ||
                isNotSelectUpdateNorm ||
                // inValidSettingFieldTravelFee ||
                inValidSettingFieldTransportFee ||
                inValidSettingFieldOutSourceTransportFee
              }
              color="success"
            >
              <i className="fa fa-save"></i>&nbsp; Lưu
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
function initCheckboxValues(values) {
  const transportCompanyId = values?.TransportCompany?.Id ?? null;
  const isOuterVehicle = transportCompanyId !== IS_PRIMARY_COMPANY;
  if (isOuterVehicle) {
    return {
      SelectedTransportFee: true,
      // SelectedTravelFee: false,
      SelectedOutSourceTransportFee: true
    };
  } else {
    return {
      SelectedTransportFee: true,
      // SelectedTravelFee: true,
      SelectedOutSourceTransportFee: false
    };
  }
}
const mapStateToProps = (state, props) => {
  // const initRoutes = getRoutesHasFee(props?.defaultValue?.ListAddingFee ?? []);
  // const normalizeRoutes = normalizeToOptions(initRoutes, 'routeName');
  // console.log('normalizeRoutes', normalizeRoutes);
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      ...initCheckboxValues(props.defaultValue),
      DepartureDateOutTransportFee: initDateStringForInput(props.defaultValue?.DepartureDate),
      DepartureDateTransportFee: initDateStringForInput(props.defaultValue?.DepartureDate),
      StoreContraryTruckingFee: props?.storeContraryTruckingFee
    },
    loading: state.addressStore.loading,
    formulas: state.normSettingStore.formulas,
    allAddresses: normalizeToOptions(state.addressStore.allAddresses, getAddressLabelWithRelatedAdd),
    settingFields: state.setupDialogFormularStore.settingFields,
    TransportFeePhaseStore: state.TransportFeePhaseStore,
    // normalizeRoutes: normalizeRoutes,
    formData: getFormValues('updateCommonsNormInfos')(state)
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllGoodsType: () => dispatch(actionGetAllGoodsType()),
    actionGetGoodCategory: () => dispatch(actionGetGoodCategory()),
    fetchAllRouteAddresses: () => dispatch(fetchAllRouteAddresses()),
    fetchSetupDialogColumnsFormulas: (screen) => dispatch(fetchSetupDialogColumnsFormulas(screen)),
    getTransportFeePhase: (payload) => dispatch(getTransportFeePhase(payload))
  };
};

function validate(values) {
  const errors = {};
  // check UserName
  // validateField(values, 'GoodsName', [required('Tên hàng'), hasMaxLength('Tên hàng', 100)], errors);

  // validateField(values, 'Note', [hasMaxLength('Ghi chú', 250)], errors);
  // validateField(
  //   values,
  //   'Ratio',
  //   [required('Tỉ lệ kiểm'), hasMaxLength('Tỉ lệ kiểm', 3), hasMaxValue('Tỉ lệ kiểm', 100)],
  //   errors
  // );
  // validateField(values, 'ContQuantity', [required('Số lượng CONT')], errors);
  return errors;
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'updateCommonsNormInfos'
    // validate
  })(MyForm)
);
