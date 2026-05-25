import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { getAllFuelManager } from 'actions/employees';
import { actionGetAllOilCategory, actionGetAllOilCustomer, getLastestOilPrice } from 'actions/oilcategory';
import { convertToNumber, formatedNumber } from 'commons/formatedNumber';
import { normalizeToOptions } from 'commons/SelectUtils';
import { retrieveFormValues } from 'commons/utils';
import { checkValueSelect, maxValue, required } from 'commons/ValidateType';
import moment from 'moment';
import { change, Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/InputFuelManagement/style.css';

const maxValue100 = maxValue(100);

class InputFuelEditForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      Price: convertToNumber(props.initialValues.Price),
      Quantity: props.initialValues.Quantity ?? null
    };
  }

  componentDidMount() {
    this.props.getAllOilCategory();
    this.props.getAllFuelManager();
    this.props.getAllOilCustomer();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {}

  handleChangePrice(e) {
    const value = e.target.value;
    this.setState(
      {
        Price: convertToNumber(value)
      },
      () => {
        this.props.dispatch(
          change('InputFuelEditForm', 'TotalAmount', formatedNumber(this.state.Quantity * this.state.Price))
        );
      }
    );
  }

  handleChangeQuantity(e) {
    const value = e.target.value;
    this.setState(
      {
        Quantity: value
      },
      () => {
        this.props.dispatch(
          change('InputFuelEditForm', 'TotalAmount', formatedNumber(this.state.Quantity * this.state.Price))
        );
      }
    );
  }

  async updatePrice(field, e) {
    if (!e?.value) {
      this.props.change('Price', null);
      return;
    }
    let ProviderId =
      field === 'ProviderId' ? e.value : this.props.formData?.ProviderId ? this.props.formData.ProviderId.Id : null;
    let OilCategoryId =
      field === 'OilCategoryId'
        ? e.value
        : this.props.formData?.OilCategoryId
        ? this.props.formData.OilCategoryId.Id
        : null;
    if (OilCategoryId && ProviderId) {
      await this.props.getLastestOilPrice(OilCategoryId, ProviderId);
      this.props.change('Price', formatedNumber(this.props.lastestPrice?.Price ?? null));
    }
  }

  render() {
    const { invalid, pristine, submitting, handleCloseModal, onHandleSubmit, customers } = this.props;

    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="OilCategoryId">
                Loại dầu <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="OilCategoryId"
                options={this.props.OilCategory.map((item, i) => {
                  return {
                    ...item,
                    label: item.OilCategoryName,
                    value: item.Id
                  };
                })}
                component={SearchableSelectInput}
                placeholder="Chọn loại dầu"
                validate={[checkValueSelect]}
                onChange={(e) => this.updatePrice('OilCategoryId', e)}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ProviderId">
                Đơn vị cung cấp <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="ProviderId"
                options={normalizeToOptions(customers, 'CustomerName')}
                component={SearchableSelectInput}
                placeholder="Nhập đơn vị cung cấp"
                validate={[required]}
                onChange={(e) => this.updatePrice('ProviderId', e)}
              ></Field>
            </FormGroup>
          </Col>
        </Row>

        <Row>
          <Col>
            <FormGroup>
              <Label for="Quantity">
                Lượng nhập (lít) <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="number"
                name="Quantity"
                onChange={(e) => this.handleChangeQuantity(e)}
                component={renderField}
                label="Nhập lượng dầu nhập"
                validate={[required]}
              />
            </FormGroup>
          </Col>

          <Col>
            <FormGroup>
              <Label for="ReceivingDate">
                Ngày nhập <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="date"
                name="ReceivingDate"
                options={this.state.routers}
                component={renderField}
                placeholder="Ngày nhập"
                validate={[required]}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="WastageRate">Tỉ lệ hao hụt (%)</Label>
              <Field
                type="number"
                name="WastageRate"
                component={renderField}
                label="Tỉ lệ hao hụt"
                validate={[maxValue100]}
              />
            </FormGroup>
          </Col>
        </Row>

        <Row>
          <Col>
            <FormGroup>
              <Label for="Price">
                Đơn giá (VNĐ) <span style={{ color: 'red' }}> *</span>
              </Label>
              <Field
                name="Price"
                type="text"
                component={renderField}
                label="Nhập đơn giá"
                validate={[required]}
                onChange={(e) => this.handleChangePrice(e)}
                normalize={(value) => formatedNumber(value)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="TotalAmount">Thành tiền (VNĐ)</Label>
              <Field
                name="TotalAmount"
                type="text"
                component={renderField}
                disabled
                validate={[required]}
                normalize={(value) => formatedNumber(value)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="Employee">
                Người phụ trách<span style={{ color: 'red' }}> *</span>
              </Label>
              <Field
                type="select"
                name="Employee"
                options={this.props.Employees.map((item, i) => {
                  return {
                    ...item,
                    value: item.Id,
                    label: `${item.FirstName} ${item.LastName}`
                  };
                })}
                component={SearchableSelectInput}
                placeholder="Chọn người phụ trách"
                validate={[required]}
              />
            </FormGroup>
          </Col>
        </Row>
        <FormGroup>
          <Label for="note">Ghi chú</Label>
          <Field name="Description" type="textarea" component={renderField} label="Nhập ghi chú" />
        </FormGroup>

        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={invalid || submitting || pristine}
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseModal()}>
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </FormGroup>
      </Form>
    );
  }
}

const mapStateToProps = (state, props) => {
  const ReceivingDate =
    props.defaultValue && props.defaultValue.ReceivingDate
      ? props.defaultValue.ReceivingDate.slice(0, 10)
      : props.modalStatus === 'create'
      ? moment().format('YYYY-MM-DD')
      : '';
  const Price = props.defaultValue && props.defaultValue.Price ? formatedNumber(props.defaultValue.Price) : '';
  const TotalAmount =
    props.defaultValue && props.defaultValue.TotalAmount ? formatedNumber(props.defaultValue.TotalAmount) : '';
  return {
    ...props,
    initialValues: {
      ...props.defaultValue,
      ReceivingDate: ReceivingDate,
      Price: Price,
      TotalAmount: TotalAmount,
      Employee: props.defaultValue && props.defaultValue.EmployeeId ? props.defaultValue.EmployeeId : ''
    },
    OilCategory:
      state.oilCategoryStore.oilCatefgory && state.oilCategoryStore.oilCatefgory.data
        ? state.oilCategoryStore.oilCatefgory.data
        : [],
    Employees: state.employeesReducer.listFuelManager,
    customers: state.oilCategoryStore.oilCustomer?.data,
    formData: retrieveFormValues(state, 'InputFuelEditForm'),
    lastestPrice: state.oilCategoryStore.lastestPrice
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllOilCategory: () => dispatch(actionGetAllOilCategory()),
    getAllFuelManager: () => dispatch(getAllFuelManager()),
    getAllOilCustomer: () => dispatch(actionGetAllOilCustomer()),
    getLastestOilPrice: (OilCategoryId, ProviderId) => dispatch(getLastestOilPrice(OilCategoryId, ProviderId))
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'InputFuelEditForm'
  })(InputFuelEditForm)
);
