// import library
import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import { Button, CardBody, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { normalizeInputToReadableString } from 'commons/MathUtils';
import { retrieveFormValues } from 'commons/utils';
import { required, validateField } from 'commons/ValidateUtils';
import moment from 'moment';
import PropTypes from 'prop-types';
import { Field, reduxForm } from 'redux-form';
// import custom components
import { OverlayWrapper } from 'views/ConditionalWrapper';
import { renderField } from 'views/FormComponent/CustomInput';

export const GROUP_BY_CONSIGNMENT_FORM = 'GroupByConsignmentForm';

class GroupByConsignmentForm extends Component {
  //#region render START
  renderDailyTransportPlanInfo() {
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="AmountTodayCars">
                Số lượng xe<span className="text-danger"> * </span>
              </Label>
              <Field
                name="AmountTodayCars"
                component={renderField}
                type="number"
                normalize={(value) => normalizeInputToReadableString(value, true, true)}
                placeholder="Nhập số lượng"
              />
            </FormGroup>
          </Col>{' '}
          <Col>
            <FormGroup>
              <Label for="Date">Ngày </Label>
              <Field name="Date" component={renderField} type="date" disabled />
            </FormGroup>
          </Col>
        </Row>
      </Fragment>
    );
  }

  renderFooterButton() {
    const { invalid, pristine, submitting, onCloseModal, onHandleSubmit, handleSubmit } = this.props;
    return (
      <Fragment>
        {/* footer */}
        <div>
          <Button
            className="float-right  mt-2"
            color="success"
            // type="submit"
            disabled={invalid || submitting || pristine}
            onClick={handleSubmit((values) => onHandleSubmit(values))}
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>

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
          <div style={{ padding: 16 }}>
            <Form id="form-create-driver" onSubmit={handleSubmit((values) => onHandleSubmit(values))}>
              {this.renderDailyTransportPlanInfo()}

              {this.renderFooterButton()}
            </Form>
          </div>
        </OverlayWrapper>
      </div>
    );
  }
  //#endregion
}

GroupByConsignmentForm.propTypes = {
  onCloseModal: PropTypes.func,
  onHandleSubmit: PropTypes.func,
  defaultValue: PropTypes.object,
  formLoading: PropTypes.bool
};

function getInitialValues(state, props) {
  const initialValues = {
    ...props.defaultValue,
    AmountTodayCars: props.modalData?.TruckingTripNumber ?? 0,
    ConsignmentId: props.modalData?.ConsignmentId ?? null,
    ApplyDate: props.modalData?.ApplyDate,
    Date: props.modalData?.ApplyDate ? moment(props.modalData.ApplyDate).format('yyyy-MM-DD') : null,
    Id: props.modalData?.Id,
    TransportPlanNumber: props.modalData.TransportPlanNumber ?? 0
  };
  return initialValues;
}

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, GROUP_BY_CONSIGNMENT_FORM);
  const selectedConts = formData.ConsignmentContainer;
  return {
    initialValues: getInitialValues(state, props),
    formData,
    selectedConts: selectedConts
    // select options END
  };
}

const isVehicleQuantityLessthanTotalCont = (values) => (value) => {
  const result = Number(values.AmountTodayCars) > values.TransportPlanNumber;
  return result ? 'Vượt quá tổng số lượng xe trong kế hoạch!' : undefined;
};

function validate(values) {
  const errors = {};
  validateField(values, 'AmountTodayCars', [required(), isVehicleQuantityLessthanTotalCont(values)], errors);
  return errors;
}

export default connect(mapStateToProps)(
  reduxForm({ form: GROUP_BY_CONSIGNMENT_FORM, validate })(GroupByConsignmentForm)
);
