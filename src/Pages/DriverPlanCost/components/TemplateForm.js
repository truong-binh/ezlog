import React from 'react';
import { connect } from 'react-redux';
import { Button, CardBody, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { numberOf, valueOf } from 'commons/MathUtils';
import { getValue } from 'commons/SelectUtils';
import { hasMaxLength, required, validateField, validateFields } from 'commons/ValidateUtils';
import { Field, reduxForm } from 'redux-form';
import { renderField } from 'views/FormComponent/CustomInput';

export const DRIVER_PLAN_TEMPLATE_FORM_NAME = 'DriverPlanTemplateFormName';
export const MAPPING_FIELD_VALUES = {
  TruckingTypeInfoId: { name: 'TruckingTypeId', func: numberOf },
  // FromPlaceId: { name: 'Routes[0].StartingPointId', func: valueOf },
  // ToPlaceId: { name: 'Routes[0].DestinationId', func: valueOf },
  TranporterCompanyId: { name: 'TransportCompanyId', func: getValue },
  DepartmentId: { name: 'GroupCarsId', func: getValue },
  RealPrice: {
    name: ['TruckingFee', 'ContractTransportFeePrice', 'TruckingFeeContract', 'RealTransportFeePrice'],
    func: valueOf
  },
  OutRentPrice: { name: ['RentedTruckingFee', 'RentedBulkUnitPrice'], func: valueOf },
  TravelFee: { name: 'TravelAllowance', func: valueOf },
  OilNorm: { name: 'StandardOil', func: valueOf }
};

class AddCar extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {};
  }

  componentDidMount = () => {};

  render = () => {
    const { invalid, submitting, onCloseModal, onHandleSubmit, fromScreen } = this.props;
    return (
      <div>
        <CardBody>
          <Form id="form-create-driver" onSubmit={this.props.handleSubmit(onHandleSubmit)}>
            <Row form>
              <Col md={3}>
                <FormGroup>
                  <Label for="goodtype">
                    Mã<span className="text-danger">* </span>
                  </Label>
                  <Field type="text" name="Code" component={renderField} placeholder="Nhập mã" />
                </FormGroup>
              </Col>
              <Col md={6}>
                <FormGroup>
                  <Label for="no">
                    Tên mẫu <span className="text-danger">* </span>
                  </Label>
                  <Field type="text" name="Name" component={renderField} placeholder="Nhập tên mẫu" />
                </FormGroup>
              </Col>
              <Col md={3}>
                <FormGroup>
                  <Label for="no">
                    Tên ngắn gọn <span className="text-danger">* </span>
                  </Label>
                  <Field type="text" name="Abbr" component={renderField} placeholder="Nhập tên ngắn gọn" />
                </FormGroup>
              </Col>
            </Row>
            <Row>
              <Col>
                <FormGroup>
                  <Label for="no">
                    Ghi chú <span className="text-danger"></span>
                  </Label>
                  <Field type="textarea" name="Description" component={renderField} placeholder="Nhập ghi chú" />
                </FormGroup>
              </Col>
            </Row>
            <Field type="hidden" name="TruckingTypeInfoId" component={renderField} />
            <Field type="hidden" name="FromPlaceId" component={renderField} />
            <Field type="hidden" name="ToPlaceId" component={renderField} />
            <Field type="hidden" name="TranporterCompanyId" component={renderField} />
            <Field type="hidden" name="DepartmentId" component={renderField} />
            <Field type="hidden" name="RealPrice" component={renderField} />
            <Field type="hidden" name="OutRentPrice" component={renderField} />
            <Field type="hidden" name="TravelFee" component={renderField} />
            <Field type="hidden" name="OilNorm" component={renderField} />
            {/* footer */}
            <Button className="float-right  mt-2" color="success" type="submit" disabled={submitting || invalid}>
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

const mapStateToProps = (state, props) => {
  return {
    initialValues: {
      ...props.defaultValue
    }
  };
};

const mapDispatchToProps = (dispatch) => {
  return {};
};

function validate(values) {
  const errors = {};
  validateFields(values, ['Name', 'Code', 'Abbr'], [required(), hasMaxLength(null, 50)], errors);
  validateField(values, 'Description', [hasMaxLength(null, 200)], errors);
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: DRIVER_PLAN_TEMPLATE_FORM_NAME,
    validate
  })(AddCar)
);
