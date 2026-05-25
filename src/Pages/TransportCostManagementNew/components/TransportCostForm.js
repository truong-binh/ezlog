// import library
import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import { Button, Card, CardBody, CardFooter, Col, Form, FormGroup, Input, Label, Row } from 'reactstrap';
import { convertToNumber } from 'commons/formatedNumber';
import { normalizeInputToReadableString } from 'commons/MathUtils';
import { getValue } from 'commons/SelectUtils';
import { retrieveFormValues } from 'commons/utils';
import { checkValueSelect } from 'commons/ValidateType';
import { TRANSPORT_COST_NEW_NUMBER_FIELDS } from 'Pages/TransportCostManagementNew/containers/TransportCostListContainer';
import PropTypes from 'prop-types';
import {
  Field,
  FieldArray,
  // FieldArray,
  // getFormValues
  reduxForm
} from 'redux-form';
// import custom components
import { OverlayWrapper } from 'views/ConditionalWrapper';
import { SearchableSelectInput } from 'views/FormComponent/CustomInput';

import FirstNorm from './firstCalucalteMethodGroup';
import StepNorm from './stepNormCalculateMethodGroup';

import 'Pages/TransportCostManagementNew/styles/style.css';

export const TRANSPORT_COST_NEW_FORM_NAME = 'TransportCostNewForm';

class TransportCostNewForm extends Component {
  formFollowCalculatingTypeId = (type) => {
    switch (getValue(type)) {
      case 1:
      case 2:
      case 5:
        return this.fisrtCalculationMethod();
      case 3:
        return this.thirdCalculationMethod();
      case 4:
        return this.fourthCalculationMethod();
      // case 5:
      //   return this.fifthCalculationMethod();
      default:
        return;
    }
  };

  fourthCalculationMethod() {
    return (
      // <Card className="card-border-style">
      //   <CardBody className="card-color card-cover">
      //     <span className="label-card">
      //       <b>Thông tin định mức cước</b>
      //     </span>
      <FieldArray
        name="ListNorm100"
        component={StepNorm}
        // Customer={Suppliers}
        onRemoveFieldByType={this.props.onRemoveFieldByType}
        onAddNewFieldByType={this.props.onAddNewFieldByType}
        listData={this.props.formData?.ListNorm100 || []}
        formData={this.props.formData}
        Kms={this.props.Kms}
        label="Thông tin định mức cước"
        onRemoveFieldByKm={this.props.onRemoveFieldByKm}
        onAddNewFieldByKm={this.props.onAddNewFieldByKm}
        fieldName="ListNorm100"
        changeToDistanceStepNorm={this.props.changeToDistanceStepNorm}
        showAddButton={false}
      ></FieldArray>
      //   </CardBody>
      // </Card>
    );
  }

  thirdCalculationMethod() {
    return (
      <Card className="card-border-style">
        <CardBody className="card-color card-cover">
          <span className="label-card">
            <b>Thông tin định mức cước</b>
          </span>
          <FieldArray
            name="ListNorm30"
            component={StepNorm}
            // Customer={Suppliers}
            onRemoveFieldByType={this.props.onRemoveFieldByType}
            onAddNewFieldByType={this.props.onAddNewFieldByType}
            listData={this.props.formData?.ListNorm30 || []}
            formData={this.props.formData}
            Kms={this.props.Kms}
            label="Tỉ lệ 30%"
            onRemoveFieldByKm={this.props.onRemoveFieldByKm}
            onAddNewFieldByKm={this.props.onAddNewFieldByKm}
            fieldName="ListNorm30"
            changeToDistanceStepNorm={this.props.changeToDistanceStepNorm}
          ></FieldArray>
          <FieldArray
            name="ListNorm70"
            component={StepNorm}
            // Customer={Suppliers}
            onRemoveFieldByType={this.props.onRemoveFieldByType}
            onAddNewFieldByType={this.props.onAddNewFieldByType}
            listData={this.props.formData?.ListNorm70 || []}
            Kms={this.props.Kms}
            formData={this.props.formData}
            label="Tỉ lệ 70%"
            onRemoveFieldByKm={this.props.onRemoveFieldByKm}
            onAddNewFieldByKm={this.props.onAddNewFieldByKm}
            fieldName="ListNorm70"
            changeToDistanceStepNorm={this.props.changeToDistanceStepNorm}
          ></FieldArray>
        </CardBody>
      </Card>
    );
  }
  fisrtCalculationMethod() {
    return (
      <FieldArray
        name="ListNorm"
        component={FirstNorm}
        // Customer={Suppliers}
        onAddNewField={this.props.onAddNewField}
        onRemoveField={this.props.onRemoveField}
        formData={this.props.formData}
        allAddresses={this.props.allAddresses}
        changeDistanceNormal={this.props.changeDistanceNormal}
      ></FieldArray>
    );
  }

  //#region render START
  renderTransportCostNewInfo() {
    const isEdit = this.props.typeForm === 'edit';
    const isDetail = this.props.typeForm === 'detail';
    const TruckLoad =
      this.props.formData?.TractorTrailer?.TruckLoad || this.props.formData?.TractorTrailerId?.TruckLoad;
    return (
      <Fragment>
        <Row>
          <Col>
            <FormGroup>
              <Label for="TractorTrailer">
                Số xe <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="TractorTrailerId"
                component={SearchableSelectInput}
                options={this.props.tractorTrailers}
                placeholder="Chọn xe"
                disabled={isDetail || isEdit}
                validate={[checkValueSelect]}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="TractorTrailer">Trọng tải</Label>
              <Input readOnly value={normalizeInputToReadableString(TruckLoad)} />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="TractorTrailer">
                Loại hàng <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="GoodsCategoryId"
                component={SearchableSelectInput}
                options={this.props.goodCategories}
                placeholder="Chọn loại hàng"
                disabled={isDetail || isEdit}
                validate={[checkValueSelect]}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="TractorTrailer">
                Cách tính <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="CalculatingTypeId"
                component={SearchableSelectInput}
                options={this.props.CalculatingType}
                placeholder="Chọn cách tính"
                disabled={isDetail}
                isClearable={false}
                onChange={this.props.onChangeCalculatingType}
                validate={[checkValueSelect]}
              />
            </FormGroup>
          </Col>
        </Row>

        {this.formFollowCalculatingTypeId(this.props.formData.CalculatingTypeId)}
      </Fragment>
    );
  }

  renderFooterButton() {
    const { invalid, pristine, submitting, onCloseModal, onHandleSubmit, handleSubmit, formLoading } = this.props;
    const isDetail = this.props.typeForm === 'detail';
    return (
      <Fragment>
        {/* footer */}
        <div>
          {!isDetail ? (
            <Button
              className="float-right  mt-2"
              color="success"
              // type="submit"
              disabled={invalid || submitting || pristine || formLoading}
              onClick={handleSubmit((values) => onHandleSubmit(values))}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
          ) : null}
          <Button className="float-right  mt-2" color="secondary" onClick={() => onCloseModal()}>
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </div>
      </Fragment>
    );
  }

  render() {
    const { onHandleSubmit, handleSubmit, formLoading } = this.props;
    return (
      <div>
        <OverlayWrapper active={formLoading}>
          <CardBody className="body-form">
            <Form id="form-create-driver" onSubmit={handleSubmit((values) => onHandleSubmit(values))}>
              {this.renderTransportCostNewInfo()}
            </Form>
          </CardBody>
          <CardFooter>{this.renderFooterButton()}</CardFooter>
        </OverlayWrapper>
      </div>
    );
  }
  //#endregion
}

TransportCostNewForm.propTypes = {
  onCloseModal: PropTypes.func,
  onHandleSubmit: PropTypes.func,
  defaultValue: PropTypes.object,
  formLoading: PropTypes.bool
};

function getInitialValues(state, props) {
  let dataRaw = props.defaultValue;
  TRANSPORT_COST_NEW_NUMBER_FIELDS.forEach(
    (field) => (dataRaw[field] = normalizeInputToReadableString(dataRaw[field]))
  );
  const initialValues = {
    ...dataRaw,
    GoodsCategoryId: props.defaultValue?.GoodsCategoryInfo?.Id
  };
  return initialValues;
}

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, TRANSPORT_COST_NEW_FORM_NAME);
  return {
    ...state.TransportCostNewStore,
    initialValues: getInitialValues(state, props),
    formData,
    typeForm: state.TransportCostNewStore.type,
    authUser: state.authStore.authUser
    // select options END
  };
}

const mapDispatchToProps = (dispatch) => {
  return {};
};

function validate(values) {
  const errors = {};
  if (values.ListNorm30) {
    const Error30 = values.ListNorm30.map((item, index) => {
      const errorIndex = errors?.ListNorm30 && errors.ListNorm30[index] ? errors.ListNorm30[index] : {};
      if (item.ToDistance && convertToNumber(item.ToDistance) <= convertToNumber(item.FromDistance)) {
        errorIndex.ToDistance = 'Số nhập vào phải lớn hơn từ km';
      }
      return errorIndex;
    });
    errors.ListNorm30 = Error30;
  }
  if (values.ListNorm70) {
    const Error70 = values.ListNorm70.map((item, index) => {
      const errorIndex = errors?.ListNorm70 && errors.ListNorm70[index] ? errors.ListNorm70[index] : {};
      if (item.ToDistance && convertToNumber(item.ToDistance) <= convertToNumber(item.FromDistance)) {
        errorIndex.ToDistance = 'Số nhập vào phải lớn hơn từ km';
      }
      return errorIndex;
    });
    errors.ListNorm70 = Error70;
  }
  if (values.ListNorm100) {
    const Error100 = values.ListNorm100.map((item, index) => {
      const errorIndex = errors?.ListNorm100 && errors.ListNorm100[index] ? errors.ListNorm100[index] : {};
      if (item.ToDistance && convertToNumber(item.ToDistance) <= convertToNumber(item.FromDistance)) {
        errorIndex.ToDistance = 'Số nhập vào phải lớn hơn từ km';
      }
      return errorIndex;
    });
    errors.ListNorm100 = Error100;
  }

  return errors;
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: TRANSPORT_COST_NEW_FORM_NAME,
    validate
  })(TransportCostNewForm)
);
