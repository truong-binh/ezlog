import React from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetAllVehicles } from 'actions';
import { getUserCus } from 'actions/accounting/downPaymentOfOrder';
import { getListPaymentOrder } from 'actions/downPaymentOfOrderList';
import { getAll } from 'actions/employees';
import { actionGetAllUnitType } from 'actions/unittype';
import { convertToNumber, formatedNumber } from 'commons/formatedNumber';
import { normalizeInputToReadableString } from 'commons/MathUtils';
import { isNullOrEmpty, normalizeToPositiveNumber, retrieveFormValues } from 'commons/utils';
import { required } from 'commons/ValidateType';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

const feeTypes = [
  {
    value: 1,
    label: 'Phí thu'
  },
  {
    value: 2,
    label: 'Phí chi'
  }
];
class AdvancePaymentForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      formData: {},
      value: '',
      defaultConsignment: {
        id: this.props.defaultValue?.ConsignmentId ? this.props.defaultValue.ConsignmentId : null,
        label: this.props.defaultValue?.Consignment?.ConsignmentCode
          ? this.props.defaultValue.Consignment.ConsignmentCode
          : null
      }
    };
  }

  componentDidMount = () => {
    this.props.getUserCus();
    this.props.getAllUnitType();
    this.props.getAllEmployees();
    this.props.GetAllVehicles();
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.totalMoney !== nextProps.totalMoney) {
      this.props.change('TotalMoney', formatedNumber(nextProps.totalMoney));
    }
  }

  changeFeeType = (e) => {
    const id = e?.value ?? null;
    this.props.change('CategoryFeeId', id);
  };

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit, handleSubmit } = this.props;
    const unitTypes = this.props.unitTypes?.map((item) => {
      return {
        ...item,
        value: item.Id,
        label: item.UnitName
      };
    });
    // const listEmployees = this.props.listEmployees?.map((item) => {
    //   return {
    //     ...item,
    //     value: item.Id,
    //     label: `${item?.FirstName ?? ''} ${item?.LastName ?? ''}`
    //   };
    // });
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <ToastContainer position={toast.POSITION.TOP_CENTER} />
        <Row>
          <Col>
            <FormGroup>
              <Label for="ReceiverId">Số xe</Label>
              <Field
                type="select"
                name="TractorTrailerId"
                options={this.props.allCars.map((item) => {
                  return {
                    value: item.Id,
                    label: item.PrePlateNo + '-' + item.PlateNo
                  };
                })}
                component={SearchableSelectInput}
                placeholder="Chọn Số xe"
              ></Field>
            </FormGroup>
          </Col>
          {/* <Col>
            <FormGroup>
              <Label for="PrePlateNo">Mã vùng</Label>
              <Field name="PrePlateNo" type="text" component={renderField} label="Nhập mã vùng" />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="PlateNo">Biển số xe</Label>
              <Field
                // options={}
                name="PlateNo"
                type="text"
                component={renderField}
                label="Nhập biển số xe"
              />
            </FormGroup>
          </Col> */}
          {/* <Col>
            <FormGroup>
              <Label for="ReceiverId">
                Nhân viên<span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="ReceiverId"
                options={listEmployees}
                component={SearchableSelectInput}
                placeholder="Chọn nhân viên"
                validate={checkValueSelect}
              ></Field>
            </FormGroup>
          </Col> */}
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Content">
                Nội dung phí<span className="text-danger"> * </span>
              </Label>
              <Field
                type="text"
                name="Content"
                component={renderField}
                validate={required}
                label="Nhập nội dung phí"
              ></Field>{' '}
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="UnitId">Đơn vị tính</Label>
              <Field
                type="select"
                name="UnitId"
                options={unitTypes}
                component={SearchableSelectInput}
                placeholder="Chọn đơn vị tính"
              ></Field>
            </FormGroup>
          </Col>{' '}
          <Col>
            <FormGroup>
              <Label for="TravelType">Loại phí</Label>
              <Field
                type="select"
                name="TravelType"
                isClearable={false}
                options={feeTypes}
                component={SearchableSelectInput}
                placeholder="Chọn loại phí"
                onChange={(e) => this.changeFeeType(e)}
                value={this.state.feeType}
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Amount">Số lượng</Label>
              <Field
                name="Amount"
                type="number"
                component={renderField}
                label="Nhập số lượng"
                normalize={(value) => normalizeToPositiveNumber(value)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="Price">Đơn giá (VNĐ)</Label>
              <Field
                name="Price"
                type="text"
                normalize={(value) => normalizeInputToReadableString(value, true)}
                component={renderField}
                label="Nhập đơn giá"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="TotalMoney">Thành tiền (VNĐ)</Label>
              <Field
                name="TotalMoney"
                normalize={(value) => formatedNumber(value)}
                type="text"
                component={renderField}
                disabled
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="OrderDate">Ngày giao chứng từ</Label>
              <Field name="OrderDate" type="date" component={renderField} />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="AdvanceDate">Ngày thanh toán</Label>
              <Field name="AdvanceDate" type="date" component={renderField} />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="OrderNum">Số hóa đơn</Label>
              <Field type="text" name="OrderNum" component={renderField} label="Nhập số hóa đơn"></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Description">Ghi chú</Label>
              <Field name="Description" type="text" component={renderField} label="Nhập ghi chú" />
            </FormGroup>
          </Col>
        </Row>
        {/* footer */}
        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={submitting || pristine}
            color="success"
            onClick={handleSubmit((values) =>
              onHandleSubmit({
                ...values,
                isContinue: false
              })
            )}
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseModal()}>
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
          <Button
            className="float-right"
            style={{ backgroundColor: '#41BE6B', color: 'white' }}
            disabled={submitting || pristine}
            type="submit"
            onClick={handleSubmit((values) =>
              onHandleSubmit({
                ...values,
                isContinue: true
              })
            )}
          >
            <i className="fa fa-save"></i>&nbsp; Lưu và tiếp tục
          </Button>
        </FormGroup>
      </Form>
    );
  }
}

function calculateTotalMoney(quantity, unitPrice) {
  const Quantity = isNullOrEmpty(quantity) ? 0 : parseFloat(quantity);
  const UnitPrice = isNullOrEmpty(unitPrice) ? 0 : parseFloat(unitPrice);
  let totalMoney = UnitPrice * Quantity;
  return totalMoney;
}

const mapStateToProps = (state, props) => {
  let formValues = retrieveFormValues(state, 'AdvancePaymentForm');
  let quantity = formValues.Amount ? formValues.Amount : 0;
  let unitPrice = formValues.Price ? convertToNumber(formValues.Price) : 0;
  const totalMoney = calculateTotalMoney(quantity, unitPrice);
  return {
    ...props,
    totalMoney: totalMoney,
    form: undefined,
    allCars: state.vehicleInfoStore.allData.data,
    initialValues: {
      ...props.defaultValue,
      TravelType: props.defaultValue?.TravelType ?? 1,
      Amount: props.defaultValue?.Amount ?? 1
    },
    unitTypes: state.unitTypeStore.unitType.data,
    listData: state.listPaymentOrderStore.listData,
    listEmployees: state.employeesReducer.listAll
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllUnitType: () => dispatch(actionGetAllUnitType()),
    getUserCus: () => dispatch(getUserCus()),
    getListPaymentOrder: (id) => dispatch(getListPaymentOrder(id)),
    getAllEmployees: () => dispatch(getAll()),
    GetAllVehicles: (params, pageNo, pageSize) => dispatch(actionGetAllVehicles(params, pageNo, pageSize))
  };
};
export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'AdvancePaymentForm'
  })(AdvancePaymentForm)
);
