import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import { Button, CardBody, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { createCustomer } from 'actions';
import { actionGetAllTransportCompany } from 'actions/transportCompanyInfo';
import { makeReselectState } from 'commons/selectorUtils';
import { normalizeToOption } from 'commons/SelectUtils';
import { isNullOrEmpty } from 'commons/utils';
import { maxLength, required } from 'commons/ValidateType';
import { CUSTOMER_TYPE, DISPATCH_CAR_SCR } from 'const/common';
import { validateRequired } from 'const/validate';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import CreatableSelectInput from 'views/FormComponent/CreatableSelectInput';

const max100 = maxLength(100);

class AddCar extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      transportCompanies: [],
      isInsertDriver: false
    };
  }

  componentDidMount = () => {
    this.props.getAllTransportCompany();
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    // transport company
    let isTransportCompanyEmpty =
      nextProps.transportCompanyState.transportCompany !== undefined &&
      nextProps.transportCompanyState.transportCompany.data !== undefined
        ? false
        : true;

    let transportCompanies = isTransportCompanyEmpty ? [] : nextProps.transportCompanyState.transportCompany.data;
    transportCompanies.map((e) => {
      e.value = e.Id;
      e.label = e.CustomerName;
      return e;
    });

    // update state
    this.setState({
      transportCompanies:
        this.state.transportCompanies.length === 0 ? transportCompanies : this.state.transportCompanies
    });
  }

  onCreateCustomerOption = (value) => {
    const trimValue = value.trim();
    const customer = {
      CustomerName: trimValue,
      CustomerCategories: [
        {
          CustomerTypeId: CUSTOMER_TYPE.TRANSPORT_COMPANY
        }
      ]
    };
    return this.props.createCustomer(customer).then((res) => {
      // console.log('create new customer successfully', res);
      // this.props.change('CustomerId', res.value.data.data.Id);
      this.props.getAllTransportCompany().then((allCustomersData) => {
        const allCustomers = allCustomersData.value.data.data;
        const customer = allCustomers.find((item) => item.CustomerName === trimValue);
        const customerValue = normalizeToOption(customer, 'CustomerName');
        let transportCompanies = allCustomers ? allCustomers : [];
        transportCompanies.map((e) => {
          e.value = e.Id;
          e.label = e.CustomerName;
          return e;
        });
        // this.props.dispatch(change('EditOrderManagementRetail', 'ConsignmentCode', null));
        this.props.change('TransportCompanyId', customerValue);

        this.setState({ transportCompanies: transportCompanies });
      });
    });
  };

  render = () => {
    const { pristine, submitting, onCloseModal, onSubmitEdit, fromScreen } = this.props;
    const isFromDieu1XeScreen = fromScreen === DISPATCH_CAR_SCR.DIEU_1_XE;
    return (
      <div>
        <CardBody>
          <Form id="form-create-driver" onSubmit={this.props.handleSubmit(onSubmitEdit)}>
            <Row form>
              <Col md={4}>
                <FormGroup>
                  <Label for="no">
                    Tên công ty <span className="text-danger">* </span>
                  </Label>
                  <Field
                    type="select"
                    name="TransportCompanyId"
                    options={this.state.transportCompanies.filter((company) => !company.IsPrimaryCompany)}
                    component={CreatableSelectInput}
                    placeholder="Chọn tên công ty"
                    validate={[validateRequired]}
                    disabled={isFromDieu1XeScreen}
                    onCreateOption={(value) => this.onCreateCustomerOption(value)}
                  />
                </FormGroup>
              </Col>
              <Col md={4}>
                <FormGroup>
                  <Label for="no">
                    Mã vùng <span className="text-danger">* </span>
                  </Label>
                  <Field
                    type="text"
                    name="PrePlateNo"
                    component={renderField}
                    label="Nhập mã vùng"
                    validate={[validateRequired, max100]}
                  />
                </FormGroup>
              </Col>
              <Col md={4}>
                <FormGroup>
                  <Label for="goodtype">
                    Biển số <span className="text-danger">* </span>
                  </Label>
                  <Field
                    type="text"
                    name="PlateNo"
                    component={renderField}
                    label="Nhập biển số"
                    validate={[validateRequired, max100]}
                  />
                </FormGroup>
              </Col>
            </Row>
            <Row form>
              <Col md={12} style={{ marginLeft: '20px' }}>
                <FormGroup>
                  <Field
                    type="checkbox"
                    name="InsertDriver"
                    component={renderField}
                    defaultValue={this.state.isInsertDriver}
                    onClick={() => {
                      this.setState({
                        isInsertDriver: !this.state.isInsertDriver
                      });
                    }}
                  />
                  Thêm lái xe
                </FormGroup>
              </Col>
            </Row>
            {this.state.isInsertDriver && (
              <Fragment>
                <Row form>
                  <Col md={3}>
                    <Label for="no">Lái xe</Label>
                  </Col>
                </Row>
                <CardBody style={{ border: 'solid 1px #c8ced3' }}>
                  <Row form>
                    <Col md={3}>
                      <FormGroup>
                        <Label for="no">Số điện thoại</Label>
                        <Field
                          type="text"
                          name="DriverPhoneNumber"
                          component={renderField}
                          label="Nhập số điện thoại"
                        />
                      </FormGroup>
                    </Col>
                    <Col md={3}>
                      <FormGroup>
                        <Label for="no">Số CMT</Label>
                        <Field type="text" name="DriverCitizenIdNo" component={renderField} label="Nhập số CMT" />
                      </FormGroup>
                    </Col>
                    <Col md={3}>
                      <FormGroup>
                        <Label for="goodtype">
                          Họ <span className="text-danger">* </span>
                        </Label>
                        <Field
                          type="text"
                          name="DriverFirstName"
                          component={renderField}
                          label="Nhập họ"
                          validate={[required]}
                        />
                      </FormGroup>
                    </Col>
                    <Col md={3}>
                      <FormGroup>
                        <Label for="no">
                          Tên <span className="text-danger">* </span>
                        </Label>
                        <Field
                          type="text"
                          name="DriverLastName"
                          component={renderField}
                          label="Nhập tên"
                          validate={[required]}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                </CardBody>

                <Row form>
                  <Col md={3}>
                    <Label for="no">Phụ xe</Label>
                  </Col>
                </Row>
                <CardBody style={{ border: 'solid 1px #c8ced3' }}>
                  <Row form>
                    <Col md={3}>
                      <FormGroup>
                        <Label for="no">Số điện thoại</Label>
                        <Field
                          type="text"
                          name="AssistantDriverPhoneNumber"
                          component={renderField}
                          label="Nhập số điện thoại"
                        />
                      </FormGroup>
                    </Col>
                    <Col md={3}>
                      <FormGroup>
                        <Label for="no">Số CMT</Label>
                        <Field
                          type="text"
                          name="AssistantDriverCitizenIdNo"
                          component={renderField}
                          label="Nhập số CMT"
                        />
                      </FormGroup>
                    </Col>
                    <Col md={3}>
                      <FormGroup>
                        <Label for="goodtype">Họ</Label>
                        <Field type="text" name="AssistantDriverFirstName" component={renderField} label="Nhập họ" />
                      </FormGroup>
                    </Col>
                    <Col md={3}>
                      <FormGroup>
                        <Label for="no">Tên</Label>
                        <Field type="text" name="AssistantDriverLastName" component={renderField} label="Nhập tên" />
                      </FormGroup>
                    </Col>
                  </Row>
                </CardBody>
              </Fragment>
            )}
            {/* footer */}
            <Button className="float-right  mt-2" color="success" type="submit" disabled={submitting || pristine}>
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            <Button className="float-right  mt-2" color="secondary" onClick={() => onCloseModal()}>
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
          </Form>
        </CardBody>
      </div>
    );
  };
}

function getTransportCompanyId(props) {
  if (isNullOrEmpty(props.transportId)) return null;
  let value = props.transportId;
  if (typeof props.transportId === 'object') {
    value = props.transportId.Id;
  }
  return value;
}

const mapStateToProps = (state, props) => {
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      TransportCompanyId: makeReselectState(getTransportCompanyId)(props)
    },
    transportCompanyState: state.transportCompanyStore
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllTransportCompany: () => dispatch(actionGetAllTransportCompany()),
    createCustomer: (payload) => dispatch(createCustomer(payload))
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'AddCar'
  })(AddCar)
);
