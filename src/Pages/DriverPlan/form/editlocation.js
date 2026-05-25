import React from 'react';
import { connect } from 'react-redux';
import { Button, CardBody, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetAllTrackingFeeOfAddDriverPlan } from 'actions/adddriverplan';
import { actionGetAllRouters } from 'actions/router';
import { formatCurrency, formatedNumber } from 'commons/formatedNumber';
import { UPDATE_TRACKING_FEE } from 'const/common';
import { calculatorOilByAddLocationForm } from 'Pages/DriverPlan/utils';
import { change, Field, formValueSelector, reduxForm } from 'redux-form';
import Emitter from 'services/emitter';
// import renderCheckboxField from "../../../views/FormComponent/renderCheckboxField";
import renderField from 'views/CustomInput/ValidateField';

import 'Pages/DriverPlan/style.css';

// const required = value => (value ? undefined : "Vui lòng không để trắng ô này");

class EditLocation extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      routers: [],
      OilMoney: '',
      isCheck: false,

      // filters trracking fee
      trackingFeeFilters: {
        Id: null,
        ConsignmentId: null,
        RouteId: null,
        ContSerialNoId1: null,
        ContSerialNoId2: null,
        TractorTrailerId: null,
        IsLoad: false
      }
    };
  }

  updateFieldValue(fieldName, value) {
    this.props.dispatch(change('EditLocation', fieldName, value));
  }

  isNull(val) {
    if (val === undefined || val === null || val === '') {
      return true;
    }
    return false;
  }

  componentDidMount() {
    // console.log("driverPlan================", this.props.driverPlan);
    let trackingFeeFilters = { ...this.state.trackingFeeFilters };
    trackingFeeFilters.Id = this.props.driverPlan.Id;
    trackingFeeFilters.ConsignmentId = this.props.driverPlan.ConsignmentId;
    trackingFeeFilters.ContSerialNoId1 = this.props.driverPlan.ContSerialNoId1;
    trackingFeeFilters.ContSerialNoId2 = this.props.driverPlan.ContSerialNoId2;
    trackingFeeFilters.TractorTrailerId = this.props.driverPlan.TractorTrailerId;
    this.setState({
      trackingFeeFilters: trackingFeeFilters
    });

    // update field data
    this.updateFieldValue('OilPrice', this.props.driverPlan.OilPrice);

    this.props.getAllRouters();
    // listen event update tracking fee
    Emitter.on(UPDATE_TRACKING_FEE, (payload) => {
      let isTrackingFeeNull =
        this.props.addDriverPlanState === null ||
        this.props.addDriverPlanState === undefined ||
        this.props.addDriverPlanState.trackingFee === null ||
        this.props.addDriverPlanState.trackingFee === undefined
          ? true
          : false;

      if (!isTrackingFeeNull) {
        let trackingFee = this.props.addDriverPlanState.trackingFee.data;

        // update form data by routers
        this.updateFieldValue('StandardOil', trackingFee.StandardOil);
        // this.updateFieldValue("OilMoney", trackingFee.OilMoney);
        this.updateFieldValue('Distance', trackingFee.Distance);
        this.updateFieldValue('TruckingFee', trackingFee.TruckingFee);
        this.updateFieldValue('RentedTruckingFee', trackingFee.RentedTruckingFee);
        this.updateFieldValue('OilPrice', trackingFee.OilPrice);
        this.updateFieldValue('LoadStandardOil', trackingFee.LoadStandardOil);
        this.updateFieldValue('NonLoadStandardOil', trackingFee.NonLoadStandardOil);
        this.updateFieldValue('TravelAllowance', trackingFee.TravelAllowance);
        this.updateFieldValue('TicketFee', trackingFee.TicketFee);
        this.updateFieldValue('MealAllowance', trackingFee.MealAllowance);
        this.updateFieldValue('LawFee', trackingFee.LawFee);
        this.updateFieldValue('TyreFee', trackingFee.TyreFee);
        this.updateFieldValue('OtherFee', trackingFee.OtherFee);
      }
    });
  }

  onChangeRouters(e) {
    if (e === null || e === undefined) {
      return;
    }
    let trackingFeePayload = { ...this.state.trackingFeeFilters };
    trackingFeePayload.RouteId = e.Id;
    this.props.getAllTrackingFee(trackingFeePayload, 'update adding trucking fee');
    this.updateFieldValue('AddingRouteName', e.RouteName);
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    // console.log("===========================", nextProps);
    // routers
    let isRoutersEmpty = nextProps.routersState.allRouter !== undefined ? false : true;

    let routers = isRoutersEmpty ? [] : nextProps.routersState.allRouter.data;
    routers = routers.map((e) => {
      e.value = e.Id;
      e.label = e.RouteName;
      return e;
    });

    // update state
    this.setState({
      OilMoney: formatCurrency(nextProps.OilMoney),
      routers: this.state.routers.length === 0 ? routers : this.state.routers,

      isLoad: this.isNull(nextProps.isLoad) ? false : nextProps.isLoad
    });
  }

  render = () => {
    const { pristine, submitting, onCloseModal, onHandleSubmit } = this.props;

    return (
      <div>
        <CardBody>
          <Form id="form-create-driver" onSubmit={this.props.handleSubmit(onHandleSubmit)}>
            <Row form>
              <Col md={12}>
                <FormGroup>
                  <Label for="no"> Ngày trả hàng </Label>{' '}
                  <Field disabled type="date" name="DeliveryDate" component={renderField} />{' '}
                </FormGroup>{' '}
              </Col>{' '}
            </Row>
            {/* <Row form>
              <Col md={12}>
                <FormGroup>
                  <Label for="goodtype"> Tuyến đường phát sinh </Label>{" "}
                  <Field
                    type="text"
                    name="AddingRouteName"
                    component={renderField}
                    label="Nhập tuyến đường phát sinh"
                  />
                </FormGroup>{" "}
              </Col>{" "}
            </Row> */}
            <Row form style={{ marginTop: '23px' }}>
              <Col md={3}>
                <Label for="no">Thông tin khác</Label>
              </Col>
            </Row>
            <CardBody style={{ border: 'solid 1px #c8ced3' }}>
              {/* <Row form>
                <Col md={6}>
                  <FormGroup>
                    <Label for="goodtype">
                      Cước vận chuyển <span className="text-danger"> * </span>{" "}
                    </Label>{" "}
                    <Field
                      type="text"
                      name="TruckingFee"
                      component={renderField}
                      label="Nhập cước vận chuyển"
                      validate={[required]}
                      format={value => formatedNumber(value)}
                    />{" "}
                  </FormGroup>{" "}
                </Col>{" "}
                <Col md={6}>
                  <FormGroup>
                    <Label for="goodtype"> Cước thuê ngoài </Label>{" "}
                    <Field
                      type="text"
                      name="RentedTruckingFee"
                      component={renderField}
                      label="Nhập cước thuê ngoài"
                      format={value => formatedNumber(value)}
                    />{" "}
                  </FormGroup>{" "}
                </Col>{" "}
              </Row> */}
              <Row form>
                <Col md={6}>
                  <FormGroup>
                    <Label for="no"> Tiền đường </Label>{' '}
                    <Field
                      type="text"
                      name="TravelAllowance"
                      component={renderField}
                      label="Nhập tiền đường"
                      format={(value) => formatedNumber(value)}
                    />{' '}
                  </FormGroup>{' '}
                </Col>{' '}
                <Col md={6}>
                  <FormGroup>
                    <Label for="goodtype"> Tiền vé </Label>{' '}
                    <Field
                      type="text"
                      name="TicketFee"
                      component={renderField}
                      label="Nhập tiền vé"
                      format={(value) => formatedNumber(value)}
                    />{' '}
                  </FormGroup>{' '}
                </Col>{' '}
              </Row>
              <Row form>
                <Col md={6}>
                  <FormGroup>
                    <Label for="no"> Tiền ăn </Label>{' '}
                    <Field
                      type="text"
                      name="MealAllowance"
                      component={renderField}
                      label="Nhập tiền ăn"
                      format={(value) => formatedNumber(value)}
                    />{' '}
                  </FormGroup>{' '}
                </Col>{' '}
                <Col md={6}>
                  <FormGroup>
                    <Label for="goodtype"> Tiền làm luật </Label>{' '}
                    <Field
                      type="text"
                      name="LawFee"
                      component={renderField}
                      label="Nhập tiền làm luật"
                      format={(value) => formatedNumber(value)}
                    />{' '}
                  </FormGroup>{' '}
                </Col>{' '}
              </Row>
              <Row form>
                <Col md={6}>
                  <FormGroup>
                    <Label for="no">Chi phí phát sinh(VNĐ) </Label>{' '}
                    <Field
                      type="text"
                      name="TyreFee"
                      component={renderField}
                      label="Nhập chi phí phát sinh"
                      format={(value) => formatedNumber(value)}
                    />{' '}
                  </FormGroup>{' '}
                </Col>{' '}
                <Col md={6}>
                  <FormGroup>
                    <Label for="goodtype"> Chi phí khác </Label>{' '}
                    <Field
                      type="text"
                      name="OtherFee"
                      component={renderField}
                      label="Nhập chi phí khác"
                      format={(value) => formatedNumber(value)}
                    />{' '}
                  </FormGroup>{' '}
                </Col>{' '}
              </Row>
            </CardBody>
            <Row form style={{ marginTop: '23px' }}>
              <Col md={12}>
                <FormGroup>
                  <Label for="bill"> Ghi chú </Label>{' '}
                  <Field type="textarea" name="Note" component={renderField} label="Nhập ghi chú" />
                </FormGroup>{' '}
              </Col>{' '}
            </Row>
            {/* footer */}{' '}
            <Button className="float-right" color="success" type="submit" disabled={submitting || pristine}>
              <i className="fa fa-save"> </i>&nbsp; Lưu{' '}
            </Button>{' '}
            <Button className="float-right" color="secondary" onClick={() => onCloseModal()}>
              <i className="fa fa-times"> </i>&nbsp; Đóng{' '}
            </Button>{' '}
          </Form>{' '}
        </CardBody>{' '}
      </div>
    );
  };
}

const selector = formValueSelector('EditLocation');

const mapStateToProps = (state, props) => {
  let { Distance, LoadStandardOil, NonLoadStandardOil, OilPrice, IsLoad } = selector(
    state,
    'Distance',
    'LoadStandardOil',
    'NonLoadStandardOil',
    'OilPrice',
    'IsLoad'
  );

  let oilPayload = {
    distance: Distance,
    loadStandardOil: LoadStandardOil,
    nonLoadStandardOil: NonLoadStandardOil,
    oilPrice: OilPrice,
    isLoad: IsLoad
  };
  let oilMoney = calculatorOilByAddLocationForm(oilPayload);

  return {
    ...props,
    form: undefined,
    OilMoney: oilMoney,
    isLoad: IsLoad,
    initialValues: {
      ...props.defaultValue,
      DeliveryDate:
        props.defaultValue === undefined ||
        props.defaultValue.DeliveryDate === undefined ||
        props.defaultValue.DeliveryDate === null
          ? null
          : props.defaultValue.DeliveryDate.slice(0, 10)
    },
    routersState: state.routersStore,
    addDriverPlanState: state.addDriverPlanStore
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllRouters: () => dispatch(actionGetAllRouters()),
    getAllTrackingFee: (payload, type) => dispatch(actionGetAllTrackingFeeOfAddDriverPlan(payload, type))
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'EditLocation'
  })(EditLocation)
);
