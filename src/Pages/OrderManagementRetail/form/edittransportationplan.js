import React from 'react';
import { connect } from 'react-redux';
import { Button, CardBody, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetAllContainers } from 'actions/container';
import { actionGetStatusInfoOfCont } from 'actions/statusinfo';
import { actionGetUnitTypeByCategory } from 'actions/unittype';
import { getValidateFuncs } from 'commons/formUtils';
import { retrieveFormValues } from 'commons/utils';
import { checkContNo, checkExistContNo, required } from 'commons/ValidateType';
import { trimSpaceAndSpecialCharacter } from 'commons/ValidateUtils';
import { BTN_SAVE_AND_CONTINUE, UNIT_TYPE_CATEGORY } from 'const/common';
import { Field, reduxForm } from 'redux-form';
import SelectInput from 'views/CustomInput/SelectInput.js';
import renderField from 'views/CustomInput/ValidateField';
import renderCheckboxField from 'views/FormComponent/renderCheckboxField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/OrderManagementRetail/style.css';

class EditTransportationPlanInput extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      contStatus: [],
      unitTypes: [],
      contTypes: [],
      isDisableContNo: false
    };
  }

  componentDidMount = () => {
    this.setState({
      isDisableContNo: this.props.editType === 'create' ? false : true
    });
    // get status info of cont
    this.props.getStatusInfoOfCont();

    // get unit type category
    this.props.getUnitTypeByCategory(UNIT_TYPE_CATEGORY.GOODS);

    // get containers
    this.props.getAllContainers();
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    // console.log("statusinfo: ", nextProps);
    // cont
    let isStatusContEmpty =
      nextProps.statusInfoState !== undefined && nextProps.statusInfoState.statusInfoCont !== undefined ? false : true;
    let contStatus = isStatusContEmpty ? [] : nextProps.statusInfoState.statusInfoCont.data;
    contStatus.map((e) => {
      e.value = e.Id;
      e.label = e.StatusName;
      return e;
    });

    // unit type
    let isUnitTypeEmpty =
      nextProps.unitTypeState !== undefined && nextProps.unitTypeState.unitType !== undefined ? false : true;
    let unitTypes = isUnitTypeEmpty ? [] : nextProps.unitTypeState.unitType.data;
    unitTypes.map((e) => {
      e.value = e.Id;
      e.label = e.UnitName;
      return e;
    });

    // cont type
    let isContTypeEmpty =
      nextProps.containerState !== undefined && nextProps.containerState.containersData !== undefined ? false : true;
    let contTypes = isContTypeEmpty ? [] : nextProps.containerState.containersData.data;
    contTypes.map((e) => {
      e.value = e.Id;
      e.label = e.Abbr;
      return e;
    });

    this.setState({
      contStatus: contStatus ?? [],
      unitTypes: unitTypes,
      contTypes: contTypes ?? []
    });
  }

  onClickClose = () => {
    this.props.onCloseModal();
  };

  onClickSubmit = () => {
    this.props.onSubmitEdit(this.state.formData);
  };

  render = () => {
    const { invalid, pristine, submitting, onCloseModal, onHandleSubmit, handleSubmit, editType, formData } =
      this.props;
    const isFormEdit = editType === 'update';
    return (
      <div>
        <CardBody>
          <Form id="form-create-driver">
            <Row form>
              <Col md={6}>
                <FormGroup>
                  <Label for="no" className="d-flex flex-row justify-content-between">
                    <span>
                      Số CONT <span style={{ color: 'red' }}> * </span>
                    </span>
                    <Field
                      idName="IsCheckValidateContNo"
                      type="checkbox"
                      name="IsCheckValidateContNo"
                      component={renderCheckboxField}
                      normalize={(value) => !!value}
                      label="Check số cont"
                      className="mr-3"
                    />
                  </Label>{' '}
                  <Field
                    name="ContSerialNo"
                    type="text"
                    component={renderField}
                    label="Nhập số CONT"
                    validate={getValidateFuncs(
                      formData?.IsCheckValidateContNo,
                      [required, checkExistContNo],
                      [checkContNo]
                    )}
                    normalize={(value) => trimSpaceAndSpecialCharacter(value)}
                  />{' '}
                </FormGroup>{' '}
              </Col>{' '}
              <Col md={6}>
                <FormGroup>
                  <Label for="no"> Loại CONT </Label>{' '}
                  <Field
                    type="select"
                    name="ContCategoryId"
                    options={this.state.contTypes}
                    component={SelectInput}
                    placeholder="Chọn loại CONT"
                  ></Field>{' '}
                </FormGroup>{' '}
              </Col>{' '}
            </Row>{' '}
            <Row form>
              <Col md={6}>
                <FormGroup>
                  <Label for="goodtype"> Số seal </Label>{' '}
                  <Field name="SealNo" type="text" component={renderField} label="Nhập số seal" />
                </FormGroup>{' '}
              </Col>{' '}
              <Col md={6}>
                <FormGroup>
                  <Label for="goodtype"> Số vận đơn </Label>{' '}
                  <Field name="BillBookingNo" type="text" component={renderField} label="Nhập số vận đơn" />
                </FormGroup>{' '}
              </Col>{' '}
            </Row>{' '}
            <Row form>
              <Col>
                <FormGroup>
                  <Label for="goodtype"> Khối lượng (kg) </Label>{' '}
                  <Field name="Weight" type="number" component={renderField} label="Nhập khối lượng" />
                </FormGroup>{' '}
              </Col>
            </Row>{' '}
            <Row form>
              <Col>
                <FormGroup>
                  <Label for="no">Số tờ khai </Label>{' '}
                  <Field
                    type="select"
                    name="CustomsDeclarationNo"
                    options={this.props.customsDeclarationNo}
                    component={SearchableSelectInput}
                    placeholder="Chọn số tờ khai"
                    multi
                    closeMenuOnSelect={false}
                    disabled={!this.props.customsDeclarationNo || this.props.customsDeclarationNo.length === 0}
                  ></Field>{' '}
                </FormGroup>{' '}
              </Col>{' '}
              <Col>
                <FormGroup>
                  <Label for="no"> Trạng thái </Label>{' '}
                  <Field
                    type="select"
                    name="ContStatusId"
                    options={this.state.contStatus}
                    component={SelectInput}
                    placeholder="Chọn trạng thái"
                  ></Field>{' '}
                </FormGroup>{' '}
              </Col>{' '}
            </Row>{' '}
            <Row form>
              <Col md={12}>
                <FormGroup>
                  <Label for="no"> Ghi chú </Label>{' '}
                  <Field type="textarea" name="Note" component={renderField} label="Nhập ghi chú" />
                </FormGroup>{' '}
              </Col>{' '}
            </Row>{' '}
            {/* footer */}{' '}
            <FormGroup className="submitSection">
              <Button
                className="submitBtn float-right"
                // type="submit"
                onClick={handleSubmit((values) => onHandleSubmit(values))}
                disabled={invalid || submitting || pristine}
                color="success"
              >
                <i className="fa fa-save"> </i>&nbsp; Lưu{' '}
              </Button>{' '}
              <Button
                className="submitBtn float-right"
                type="submit"
                disabled={invalid || submitting || pristine || isFormEdit}
                color="success"
                onClick={handleSubmit((values) => onHandleSubmit(values, BTN_SAVE_AND_CONTINUE))}
              >
                <i className="fa fa-save"> </i>&nbsp; Lưu và tiếp tục{' '}
              </Button>{' '}
              <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => onCloseModal()}>
                <i className="fa fa-times"> </i>&nbsp; Đóng{' '}
              </Button>{' '}
            </FormGroup>{' '}
          </Form>{' '}
        </CardBody>{' '}
      </div>
    );
  };
}
const getCustomsDeclarationNo = (CustomsDeclarationNo) => {
  if (!CustomsDeclarationNo) {
    return null;
  } else {
    return CustomsDeclarationNo.split(',').map((value) => ({ label: value, value: value }));
  }
};

const mapStateToProps = (state, props) => {
  const contList =
    state?.transportationPlanStore?.contsDetail?.data?.filter(
      (item) => item.ContSerialNo !== props.defaultValue.ContSerialNo
    ) ?? [];
  const formData = retrieveFormValues(state, 'EditTransportationPlanInput');

  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      CustomsDeclarationNo: getCustomsDeclarationNo(props.defaultValue.CustomsDeclarationNo),
      BillBookingNo: props?.consignmentDetail?.BillBookingNo ?? null,
      IsCheckValidateContNo: true
    },
    editType: props.editType,
    statusInfoState: state.statusInfoStore,
    unitTypeState: state.unitTypeStore,
    containerState: state.containerStore,
    contsDetail: contList,
    formData
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getStatusInfoOfCont: () => dispatch(actionGetStatusInfoOfCont()),
    getAllContainers: () => dispatch(actionGetAllContainers()),
    getUnitTypeByCategory: (categoryID) => dispatch(actionGetUnitTypeByCategory(categoryID))
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'EditTransportationPlanInput'
  })(EditTransportationPlanInput)
);
