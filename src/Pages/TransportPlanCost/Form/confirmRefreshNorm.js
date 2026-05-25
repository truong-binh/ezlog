import React from 'react';
import { connect } from 'react-redux';
import { Button, Card, CardBody, Col, Form, FormGroup, Row } from 'reactstrap';
import { IS_PRIMARY_COMPANY } from 'const/common';
import { Field, getFormValues, reduxForm } from 'redux-form';
import renderCheckboxField from 'views/FormComponent/renderCheckboxField';

import 'Pages/TransportPlanCost/style.css';

export const fieldFormRefreshNorm = {
  singleForm: {
    SelectedTransportFee: 'SelectedTransportFee',
    SelectedTravelFee: 'SelectedTravelFee',
    SelectedOutSourceTransportFee: 'SelectedOutSourceTransportFee',
    SelectedOilNorm: 'SelectedOilNorm'
  },
  multiInternalCarForm: {
    SelectedTransportFee: 'SelectedTransportFeeInternalCar',
    SelectedTravelFee: 'SelectedTravelFeeInternalCar',
    SelectedOutSourceTransportFee: 'SelectedOutSourceTransportFeeInternalCar',
    SelectedOilNorm: 'SelectedOilNormInternalCar'
  },
  multiOuterCarForm: {
    SelectedTransportFee: 'SelectedTransportFeeOuterCar',
    SelectedTravelFee: 'SelectedTravelFeeOuterCar',
    SelectedOutSourceTransportFee: 'SelectedOutSourceTransportFeeOuterCar',
    SelectedOilNorm: 'SelectedOilNormOuterCar'
  }
};

class ConfirmRefreshNormForm extends React.Component {
  constructor(props) {
    super(props);
  }

  checkDisableCheckbox(values, isOuterCar) {
    const transportCompanyId = values?.TransportCompany?.Id ?? null;
    const isOuterVehicle =
      isOuterCar !== null && isOuterCar !== undefined ? isOuterCar : transportCompanyId !== IS_PRIMARY_COMPANY;
    if (isOuterVehicle) {
      return {
        isDisableSelectedTransportFee: false,
        isDisableSelectedTravelFee: true,
        isDisableSelectedOutSourceTransportFee: false,
        isDisableSelectedOilNorm: true
      };
    } else {
      return {
        isDisableSelectedTransportFee: false,
        isDisableSelectedTravelFee: false,
        isDisableSelectedOutSourceTransportFee: true,
        isDisableSelectedOilNorm: false
      };
    }
  }

  renderSingleForm(label, fields = fieldFormRefreshNorm.singleForm, isOuterCar) {
    // const { pristine, submitting, invalid, handleCloseModal, defaultValues, formData, confirmRefreshNorm } = this.props;
    const { defaultValues } = this.props;
    const {
      isDisableSelectedTransportFee,
      isDisableSelectedTravelFee,
      isDisableSelectedOutSourceTransportFee,
      isDisableSelectedOilNorm
    } = this.checkDisableCheckbox(defaultValues, isOuterCar);

    // const selectedTransportFee = formData?.SelectedTransportFee ?? false;
    // const selectedTravelFee = formData?.SelectedTravelFee ?? false;
    // const selectedOutSourceTransportFee = formData?.SelectedOutSourceTransportFee ?? false;
    // const selectedOilNorm = formData?.SelectedOilNorm ?? false;
    // const isNotSelectUpdateNorm = !Object.keys(formData).some((field) => formData[field]);

    return (
      <React.Fragment>
        <Card>
          {label ? (
            <CardBody className="card-label-form-refresh">
              <span className="label-form-refresh">{label}</span>
            </CardBody>
          ) : null}
          <div className="p-2">
            <Row>
              <Col>
                <FormGroup>
                  <Field
                    name={fields.SelectedTransportFee}
                    type="checkbox"
                    component={renderCheckboxField}
                    label="Cước vận chuyển"
                    idName={fields.SelectedTransportFee}
                    isDisable={isDisableSelectedTransportFee}
                  ></Field>
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Field
                    name={fields.SelectedOutSourceTransportFee}
                    type="checkbox"
                    component={renderCheckboxField}
                    label="Cước thuê ngoài"
                    idName={fields.SelectedOutSourceTransportFee}
                    isDisable={isDisableSelectedOutSourceTransportFee}
                  ></Field>
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Field
                    name={fields.SelectedTravelFee}
                    type="checkbox"
                    component={renderCheckboxField}
                    label="Tiền đường"
                    idName={fields.SelectedTravelFee}
                    isDisable={isDisableSelectedTravelFee}
                  ></Field>
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Field
                    name={fields.SelectedOilNorm}
                    type="checkbox"
                    component={renderCheckboxField}
                    label="Định mức dầu"
                    idName={fields.SelectedOilNorm}
                    isDisable={isDisableSelectedOilNorm}
                  ></Field>
                </FormGroup>
              </Col>
            </Row>
          </div>
        </Card>
      </React.Fragment>
    );
  }

  render() {
    const {
      pristine,
      submitting,
      invalid,
      handleCloseModal,
      defaultValues,
      formData,
      confirmRefreshNorm,
      isMultiRefresh
    } = this.props;
    const isNotSelectUpdateNorm = formData && !Object.keys(formData).some((field) => formData[field]);
    return (
      <Form onSubmit={this.props.handleSubmit(confirmRefreshNorm)}>
        {!isMultiRefresh ? (
          this.renderSingleForm(null, fieldFormRefreshNorm.singleForm)
        ) : (
          <>
            {this.renderSingleForm('Xe trong', fieldFormRefreshNorm.multiInternalCarForm, false)}
            {this.renderSingleForm('Xe ngoài', fieldFormRefreshNorm.multiOuterCarForm, true)}
          </>
        )}
        <FormGroup className="submitSection">
          <Button className="submitBtn float-right" type="submit" disabled={isNotSelectUpdateNorm} color="success">
            <i className="fa fa-save"></i>&nbsp; Xác nhận
          </Button>
          <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseModal()}>
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </FormGroup>
      </Form>
    );
  }
}
function initCheckboxValues(values) {
  const isMultiRefresh = values ? false : true;
  const transportCompanyId = values?.TransportCompany?.Id ?? null;
  const isOuterVehicle = transportCompanyId !== IS_PRIMARY_COMPANY;
  if (isMultiRefresh) {
    return {
      SelectedTransportFeeInternalCar: true,
      SelectedTravelFeeInternalCar: true,
      SelectedOutSourceTransportFeeInternalCar: false,
      SelectedOilNormInternalCar: true,
      SelectedTransportFeeOuterCar: true,
      SelectedTravelFeeOuterCar: false,
      SelectedOutSourceTransportFeeOuterCar: true,
      SelectedOilNormOuterCar: false
    };
  } else {
    return {
      SelectedTransportFee: true,
      SelectedTravelFee: isOuterVehicle ? false : true,
      SelectedOutSourceTransportFee: isOuterVehicle ? true : false,
      SelectedOilNorm: isOuterVehicle ? false : true
    };
  }
}
const mapStateToProps = (state, props) => {
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...initCheckboxValues(props.defaultValues)
    },
    formData: getFormValues('confirmRefreshNormForm')(state),
    isMultiRefresh: props.defaultValues ? false : true
  };
};

const mapDispatchToProps = (dispatch) => {
  return {};
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'confirmRefreshNormForm'
    // validate
  })(ConfirmRefreshNormForm)
);
