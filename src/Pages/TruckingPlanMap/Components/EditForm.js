import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import {
  Button,
  Card,
  CardBody,
  Col,
  FormGroup,
  InputGroupAddon,
  Label,
  Modal,
  ModalBody,
  ModalHeader,
  Row
} from 'reactstrap';
import { normalizeInputToReadableString } from 'commons/MathUtils';
import { retrieveFormValues } from 'commons/utils';
import { checkValueSelect } from 'commons/ValidateType';
import EditDriverPlan from 'Pages/DriverPlan/form/edit';
import DriverPlanCostFormContainer from 'Pages/DriverPlanCostNew/containers/DriverPlanCostFormContainer';
import { Field, FieldArray, reduxForm } from 'redux-form';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import { SearchableSelectInput } from 'views/FormComponent/CustomInput';

const EDIT_FORM_NAME = 'EditDriverPlanForm';

class EditDriverPlanForm extends Component {
  constructor(props) {
    super(props);
    this.state = { isOpenNormalDriverPlan: false };
  }
  renderDriverPlanAddingModal() {
    const {
      isOpenAddDriverCostModal,
      addingDriverPlan,
      onClickCloseDriverPlanCostAddingModal,
      onHandleSubmitAddDriverPlanCost,
      onClickOpenTemplateModal,
      onChangeDriverPlanCodes
    } = this.props;
    return (
      <Row className="align-items-center mb-3">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop='static'
                isOpen={isOpenAddDriverCostModal}
                toggle={() => onClickCloseDriverPlanCostAddingModal()}
                className={'modal-primary modal-lg driver-plan-modal'}
              >
                <ModalHeader toggle={() => onClickCloseDriverPlanCostAddingModal()}>
                  {addingDriverPlan?.Id ? 'Cập nhật điều xe ghép' : 'Thêm điều xe ghép'}
                </ModalHeader>
                <ModalBody>
                  <DriverPlanCostFormContainer
                    onCloseModal={onClickCloseDriverPlanCostAddingModal}
                    onHandleSubmit={onHandleSubmitAddDriverPlanCost}
                    onOpenTemplateModal={onClickOpenTemplateModal}
                    consignmentGoodTypes={this.props.consignmentGoodTypes}
                    onChangeDriverPlanCodes={onChangeDriverPlanCodes}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderNormalEditDriverPlan() {
    const {
      onClickCloseNormalDirverPlan,
      isOpenAddDriverNormalModal,
      defaultValueNormalForm,
      onSubmitEditNormalForm
    } = this.props;
    return (
      <Row className="align-items-center mb-3">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop='static'
                isOpen={isOpenAddDriverNormalModal}
                toggle={() => onClickCloseNormalDirverPlan()}
                className={'modal-primary modal-lg driver-plan-modal'}
              >
                <ModalHeader toggle={() => onClickCloseNormalDirverPlan()}>Cập nhật điều xe thường</ModalHeader>
                <ModalBody>
                  <EditDriverPlan
                    onCloseModal={() => onClickCloseNormalDirverPlan()}
                    defaultValue={defaultValueNormalForm}
                    onSubmitEdit={onSubmitEditNormalForm}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderFooter() {
    const { createNewDriverPlan } = this.props;
    return (
      <Fragment>
        <div>
          <div>
            <Button
              className="float-right  mt-2"
              color="success"
              onClick={(values) => createNewDriverPlan(this.props.carInfo)}
            >
              Điều xe
            </Button>
          </div>
        </div>
      </Fragment>
    );
  }

  render() {
    const { onClickOpenDriverPlanCostAddingModal } = this.props;
    const TruckingPlans = this.props.TruckingPlans
      ? this.props.TruckingPlans.map((item) => {
          return {
            ...item,
            value: item.Id,
            label: item.DriverPlanCode
          };
        })
      : [];
    return (
      <Fragment>
        <OverlayWrapper active={this.props.loading}>
          <Card className="card-border-style">
            <CardBody className="card-color card-cover">
              <span className="label-card">
                <b>Chọn mã chuyến xe</b>
              </span>
              <Row form>
                <Col>
                  <FormGroup>
                    <Label for="TruckingPlan">
                      Mã chuyến xe <span className="text-danger">* </span>{' '}
                    </Label>
                    <Field
                      type="select"
                      name="TruckingPlan"
                      options={TruckingPlans}
                      component={SearchableSelectInput}
                      placeholder="Chọn mã chuyến xe"
                      onChange={(value) => onClickOpenDriverPlanCostAddingModal(value)}
                      validate={[checkValueSelect]}
                    ></Field>
                  </FormGroup>
                </Col>
              </Row>
              {this.renderFooter()}
              {this.renderDriverPlanAddingModal()}
              {this.renderNormalEditDriverPlan()}
            </CardBody>
          </Card>
        </OverlayWrapper>
      </Fragment>
    );
  }
}

function getInitialValues(state, props) {
  const initialValues = state.driverPlanCostStore.addingDriverPlan;
  return initialValues;
}

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, EDIT_FORM_NAME);
  const initialValues = { ...getInitialValues(state, props) };
  return {
    ...props,
    initialValues: {
      TruckingPlan: Array.isArray(props.modalData.TruckingPlans) ? null : props.modalData.TruckingPlans
    },
    carInfo: props?.modalData?.carInfo,
    TruckingPlans: props?.modalData?.TruckingPlans,
    formData
  };
}

export default connect(mapStateToProps)(reduxForm({ form: EDIT_FORM_NAME })(EditDriverPlanForm));
