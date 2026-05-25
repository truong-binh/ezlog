import React from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { getCity, getDepartures, getDestinations } from 'actions/addressActions';
import { fetchAllCustomers } from 'actions/customerAction';
import { fetchAllRouteAddresses } from 'actions/RouteAddressAction';
import { actionGetDestination, actionGetStartPoint } from 'actions/router';
import { checkValueSelect } from 'commons/ValidateType';
import { hasMaxLength, required, validateField } from 'commons/ValidateUtils';
import { BTN_SAVE_AND_CONTINUE, TIME_SHOW_ALERT_MESS } from 'const/common';
import { Field, formValueSelector, reduxForm } from 'redux-form';
import { OverlayWrapper } from 'views/ConditionalWrapper';

import 'react-toastify/dist/ReactToastify.css';
import 'Pages/RouteManagement/style.css';

const renderField = React.lazy(() => import('views/FormComponent/renderField'));
const SearchableSelectInput = React.lazy(() => import('views/FormComponent/SearchableSelectInput'));
class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      startPointValue: '',
      cityValue: ''
    };
  }

  componentDidMount() {
    Promise.all([this.props.fetchAllRouteAddresses()])
      .then((res) => {})
      .catch((err) => {
        toast.error(this.props.alertMessage, {
          containerId: 'formRouteNotificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  }

  componentWillReceiveProps(nextProps) {
    if (nextProps.formValue.routeName && nextProps.formValue.routeName !== this.props.formValue.routeName) {
      nextProps.change('RouteName', nextProps.formValue.routeName);
    }
  }

  render() {
    const { pristine, submitting, invalid, handleCloseModal, onHandleSubmit, handleSubmit, defaultValue } = this.props;
    return (
      <OverlayWrapper active={this.props.loading}>
        <ToastContainer
          enableMultiContainer={false}
          containerId={'formRouteNotificationToast'}
          position={toast.POSITION.TOP_CENTER}
        />
        <Form onSubmit={handleSubmit(onHandleSubmit)}>
          <Row>
            <Col>
              <Col>
                <FormGroup tag="fieldset" row>
                  <legend className="col-form-label col-sm-2 route-border">
                    Điểm đi <span style={{ color: 'red' }}>*</span>
                  </legend>
                  <Col sm={12}>
                    <Row>
                      <Col>
                        <Field
                          type="select"
                          name="StartingPointId"
                          defaultValue="StartingPointId"
                          options={this.props.allAddresses
                            .filter((address) => address.Id !== this.props.DestinationId)
                            .map((address) => ({ ...address, label: address.Address, value: address.Id }))}
                          component={SearchableSelectInput}
                          placeholder="Chọn điểm đi"
                          validate={checkValueSelect}
                          //   onChange={(e) => this.changeStartPoint(e)}
                        ></Field>
                      </Col>
                    </Row>
                  </Col>
                </FormGroup>
              </Col>
            </Col>
          </Row>
          <Row>
            <Col>
              <Col>
                <FormGroup tag="fieldset" row>
                  <legend className="col-form-label col-sm-2 route-border">
                    Điểm đến <span style={{ color: 'red' }}>*</span>
                  </legend>
                  <Col sm={12}>
                    <Row>
                      <Col>
                        <Field
                          type="select"
                          name="DestinationId"
                          defaultValue="DestinationId"
                          options={this.props.allAddresses
                            .filter((address) => address.Id !== this.props.StartingPointId)
                            .map((address) => ({ ...address, label: address.Address, value: address.Id }))}
                          component={SearchableSelectInput}
                          placeholder="Chọn điểm đến"
                          validate={checkValueSelect}
                        ></Field>
                      </Col>
                    </Row>
                  </Col>
                </FormGroup>
              </Col>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="routeName">
                  Tên tuyến đường <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  name="RouteName"
                  type="text"
                  component={renderField}
                  label="Nhập điểm đi và điểm đến bên dưới."
                  showErrOnUnTouch
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="Distance">
                  Khoảng cách (km)
                </Label>
                <Field name="Distance" type="number" component={renderField} label="Nhập khảng cách " />
              </FormGroup>
            </Col>
          </Row>
          {/*<Row>
            <Col>
              <FormGroup>
                <Label for="TripSalary">
                  Lương theo chuyến (VNĐ)<span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  name="TripSalary"
                  type="text"
                  component={renderField}
                  label="Nhập lương theo chuyến "
                  normalize={(value) => {
                    const valueWithoutComma = value.replaceAll(/(,|\D)/g, '');
                    const number = valueWithoutComma !== '' ? parseInt(valueWithoutComma) : '';
                    const formatedNumber = formatNumberToReadableString(number);
                    return formatedNumber;
                  }}
                  format={formatedNumber}
                />
              </FormGroup>
            </Col>
                </Row>*/}
          {/*<Row>
            <Col>
              <FormGroup>
                <Label for="Distance" style={{display: 'inline-flex'}}>
                  <Field
                    idName='IsReferenceRoute'
                    name="IsReferenceRoute"
                    type="checkbox"
                    component={renderCheckboxField}
                  />
                  Là tuyến đường tham khảo
                </Label>
              </FormGroup>
            </Col>
          </Row>*/}
          {/* <Row>
            <Col>
              <FormGroup>
                <Label for="city">
                  Chọn khách hàng
                  <span style={{ color: "red" }}>*</span>
                </Label>
                <Field
                  type="select"
                  name="CustomerId"
                  defaultValue="customer"
                  options={customerRender}
                  component={SearchableSelectInput}
                  placeholder="Chọn khách hàng"
                ></Field>
              </FormGroup>
            </Col>
          </Row> */}
          <Row>
            <Col>
              <FormGroup>
                <Label for="Note">Ghi chú</Label>
                <Field name="Note" type="textarea" component={renderField} label="Nhập vào ghi chú" />
              </FormGroup>
            </Col>
          </Row>
          <FormGroup className="submitSection">
            <Button
              className="submitBtn float-right"
              type="submit"
              disabled={submitting || pristine || invalid}
              color="success"
            >
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            <Button
              className="submitBtn float-right"
              type="submit"
              disabled={submitting || pristine || invalid || defaultValue?.Id}
              color="success"
              onClick={handleSubmit((values) => onHandleSubmit(values, BTN_SAVE_AND_CONTINUE, 'routerManagement'))}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu và tiếp tục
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

function mapAddress(address) {
  if (!address) return null;
  const result = {
    value: address.Id,
    label: address.Address
  };
  return result;
}

function getAddressName(address, allAddresses) {
  if (!address) return '';
  let name = '';
  if (typeof address === 'object') {
    name = address.label;
  } else {
    const foundAddress = allAddresses.filter((element) => element.Id === address);
    if (foundAddress.length !== 0) {
      name = foundAddress[0].Id;
    }
  }
  return name;
}

function getAddressValue(address) {
  if (!address) return null;
  let value = address;
  if (typeof address === 'object') {
    value = address.value;
  }
  return value;
}

const mapStateToProps = (state, props) => {
  //   let isEdit = modalStatus === "edit";
  const allAddresses = state.addressStore.allAddresses;
  const StartingPoint = selector(state, 'StartingPointId');
  const startPoint = getAddressName(StartingPoint, allAddresses);
  const Destination = selector(state, 'DestinationId');
  const destination = getAddressName(Destination, allAddresses);
  const hasInputData = startPoint !== '' || destination !== '';

  const routeName = hasInputData ? `${startPoint} - ${destination}` : '-';

  return {
    ...props,
    initialValues: {
      ...props.defaultValue,
      DestinationId: mapAddress(props.defaultValue.Destination),
      StartingPointId: mapAddress(props.defaultValue.StartingPoint),
      RouteName: props.defaultValue.RouteName ? props.defaultValue.RouteName : '-'
      //   IsReferenceRoute: props.defaultValue.IsReferenceRoute === true ? true : false
    },
    StartingPointId: getAddressValue(StartingPoint),
    DestinationId: getAddressValue(Destination),
    loading: state.routersStore.isLoading || state.addressStore.loading,
    allAddresses: state.addressStore.allAddresses,
    allCustomers: state.customerStore.allCustomers,
    formValue: {
      startingPoint: StartingPoint,
      destination: Destination,
      routeName: routeName
    }
  };
};

function validate(values) {
  const errors = {};
  // check UserName
  validateField(values, 'RouteName', [required('này'), hasMaxLength('này', 400)], errors);
  validateField(values, 'StartingPointId.value', [required('Điểm đi')], errors);
  validateField(values, 'DestinationId.value', [required('Điểm đến')], errors);
  // validateField(values, 'Distance', [required('Khoảng cách'), hasMaxLength('Khoảng cách', 18)], errors);
  validateField(values, 'Note', [hasMaxLength('Ghi chú', 250)], errors);
  validateField(values, 'TripSalary', [required('này'), hasMaxLength('này', 14)], errors);

  return errors;
}

const selector = formValueSelector('routerManagement');

export default connect(mapStateToProps, {
  getCity,
  getDepartures,
  getDestinations,
  fetchAllCustomers,
  actionGetStartPoint,
  actionGetDestination,
  fetchAllRouteAddresses
})(
  reduxForm({
    form: 'routerManagement',
    validate
  })(MyForm)
);
