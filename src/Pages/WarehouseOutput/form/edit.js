import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { getAll } from 'actions/employees';
import { actionGetAllSparePart } from 'actions/repair/sparePartsManagement';
import { actionGetAllUnitType } from 'actions/unittype';
import { actionGetAllVehicles } from 'actions/vehicleInfoManagementActions';
import { actionGetAllWarehouseStore } from 'actions/warehouseExport';
import { convertPriceNumber, formatedNumber } from 'commons/formatedNumber';
import { checkValueSelect, maxLength, required } from 'commons/ValidateType';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

const max100 = maxLength(100);
class MyFormCreateUpdate extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      searchValue: '',
      sparePartCode: '',
      Quantity: 0,
      UnitPrice: 0,
      TotalAmount: 0
    };
  }

  componentDidMount() {
    this.props.getAllSparepart();
    this.props.getAllEmployee();
    this.props.getAllUnitType();
    this.props.getAllWarehouseStore();
    this.props.getAllVehicles();
    this.setState({
      Quantity: this.props.initialValues.Quantity
    });
    // this.props.getByOrderId(this.props.initialValues.OrderId, this.props.initialValues.SparePartId)
  }

  onChangeQuantity = (value) => {
    const newQuantity = value.replaceAll(/,/g, '');
    this.setState(
      {
        Quantity: parseInt(newQuantity)
      },
      () => {
        const totalAmount = formatedNumber(this.state.Quantity * this.state.UnitPrice);
        this.props.change('TotalAmount', formatedNumber(totalAmount));
      }
    );
  };

  handleChangeSparePartName(value) {
    if (value) {
      const unitPrice = convertPriceNumber(value.Price);
      this.props.change('UnitPrice', formatedNumber(unitPrice));
      this.setState(
        {
          UnitPrice: unitPrice
        },
        () => {
          this.onChangeQuantity(this.state.Quantity + '');
        }
      );
    }
  }

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit, listSparepartRender1 } = this.props;
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="WarehouseExportOrderCode">
                Mã phiếu xuất <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                name="WarehouseExportOrderCode"
                type="text"
                component={renderField}
                validate={[max100]}
                label="Điền mã phiếu xuất"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="WarehouseExportOrderName">
                Tên phiếu xuất <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                name="WarehouseExportOrderName"
                type="text"
                component={renderField}
                validate={[max100]}
                label="Điền tên phiếu xuất"
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="SparePartId">
                Tên vật tư <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="SparePartId"
                options={this.props.listSparepart.map((item) => {
                  return {
                    ...item,
                    label: item.SparePartName,
                    value: item.Id
                  };
                })}
                component={SearchableSelectInput}
                validate={checkValueSelect}
                placeholder="Nhập vào tên vật tư"
                onChange={(value) => this.handleChangeSparePartName(value)}
              ></Field>
            </FormGroup>
          </Col>
          {/* <Col>
            <FormGroup>
              <Label for="SparePartCode">Mã vật tư <span style={{ color: "red" }}>*</span></Label>
              <Select
                type="select"
                name="SparePartCode"
                placeholder={'Chọn mã vật tư'}
                // value={this.state.sparePartCode}
                component={SearchableSelectInput}
                options={this.props.listSparepart.map(item => {
                  return {
                    ...item,
                    label: item.SparePartCode,
                    value: item.Id
                  }
                })}
              // isDisabled={true}
              />
            </FormGroup>
          </Col> */}
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="ExporterId">
                Người xuất <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="ExporterId"
                options={this.props.listAllEmployee.map((item) => {
                  return {
                    ...item,
                    label: `${item.FirstName} ${item.LastName}`,
                    value: item.Id
                  };
                })}
                component={SearchableSelectInput}
                validate={checkValueSelect}
                placeholder="Chọn người xuất"
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ReceiverId">
                Người nhận <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="ReceiverId"
                options={this.props.listAllEmployee.map((item) => {
                  return {
                    ...item,
                    label: `${item.FirstName} ${item.LastName}`,
                    value: item.Id
                  };
                })}
                component={SearchableSelectInput}
                validate={checkValueSelect}
                placeholder="Chọn người nhận"
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Storage">
                Nơi lưu giữ <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="Storage"
                options={this.props.listAllWarehouseStore.map((item) => {
                  return {
                    ...item,
                    label: item.Name,
                    value: item.Id
                  };
                })}
                component={SearchableSelectInput}
                // validate={checkValueSelect}
                placeholder="Chọn nơi lưu giữ"
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ExportDate">
                Ngày xuất <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                name="ExportDate"
                type="date"
                // defaultValue={this.props.initialValues.ExportDate}
                // defaultValue='2020-10-30'
                component={renderField}
                validate={required}
                placeholder="Ngày xuất"
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Reason">
                Nội dung xuất <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                name="Reason"
                type="textarea"
                component={renderField}
                validate={[max100]}
                label="Điền nội dung xuất"
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="PlateNo">
                Số xe <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="PlateNo"
                options={this.props.listAllCar.map((item) => {
                  return {
                    ...item,
                    label: `${item.PrePlateNo} - ${item.PlateNo}`,
                    value: item.Id
                  };
                })}
                component={SearchableSelectInput}
                validate={checkValueSelect}
                placeholder="Chọn xe"
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="Unit">
                ĐVT <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="Unit"
                options={this.props.unitTypes.map((item) => {
                  return {
                    ...item,
                    label: item.Abbr,
                    value: item.Id
                  };
                })}
                component={SearchableSelectInput}
                validate={checkValueSelect}
                placeholder="Chọn đơn vị"
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Quantity">
                Số lượng <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                name="Quantity"
                type="number"
                component={renderField}
                label="Nhập vào số lượng"
                onChange={(e) => this.onChangeQuantity(e.target.value)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="UnitPrice">
                Đơn giá (VNĐ) <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                name="UnitPrice"
                type="text"
                component={renderField}
                validate={[max100]}
                label="Nhập vào đơn giá"
                disabled
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="TotalAmount">Thành tiền (VNĐ)</Label>
              <Field component={renderField} name="TotalAmount" type="text" validate={[max100]} disabled />
            </FormGroup>
          </Col>
        </Row>
        <FormGroup className="submitSection">
          <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseModal()}>
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>{' '}
          <Button className="submitBtn float-right" type="submit" disabled={submitting || pristine} color="success">
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
        </FormGroup>
      </Form>
    );
  }
}

const mapStateToProps = (state, props) => {
  return {
    ...props,
    listSparepart: state.SparePartStore.allData.data.data,
    listAllEmployee: state.employeesReducer.listAll,
    unitTypes: state.unitTypeStore.unitType.data,
    listAllWarehouseStore: state.warehouseExportStore.listAllStore,
    listAllCar: state.vehicleInfoStore.allData.data,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      SparePartId: props.defaultValue && props.defaultValue.SparePartId ? props.defaultValue.SparePartId : '',
      SparePartCode: props.defaultValue && props.defaultValue.SparePartId ? props.defaultValue.SparePartId : '',
      ExportDate: props.defaultValue && props.defaultValue.ExportDate ? props.defaultValue.ExportDate.slice(0, 10) : '',
      PlateNo: props.defaultValue && props.defaultValue.CarId ? props.defaultValue.CarId : '',
      Quantity: props.defaultValue && props.defaultValue.RealNumberExport ? props.defaultValue.RealNumberExport : '',
      UnitPrice:
        props.defaultValue && props.defaultValue.SparePartInfo && props.defaultValue.SparePartInfo.Price
          ? formatedNumber(props.defaultValue.SparePartInfo.Price)
          : '',
      TotalAmount: props.defaultValue && props.defaultValue.Cost ? formatedNumber(props.defaultValue.Cost) : '',
      Storage: props.defaultValue && props.defaultValue.WarehouseId ? props.defaultValue.WarehouseId : '',
      ExporterId:
        props.defaultValue &&
        props.defaultValue.WarehouseExportOrder &&
        props.defaultValue.WarehouseExportOrder.ExporterId
          ? props.defaultValue.WarehouseExportOrder.ExporterId
          : '',
      ReceiverId:
        props.defaultValue &&
        props.defaultValue.WarehouseExportOrder &&
        props.defaultValue.WarehouseExportOrder.ReceiverId
          ? props.defaultValue.WarehouseExportOrder.ReceiverId
          : '',
      Reason:
        props.defaultValue && props.defaultValue.WarehouseExportOrder && props.defaultValue.WarehouseExportOrder.Reason
          ? props.defaultValue.WarehouseExportOrder.Reason
          : '',
      WarehouseExportOrderCode:
        props.defaultValue && props.defaultValue.WarehouseExportOrder && props.defaultValue.WarehouseExportOrder.Code
          ? props.defaultValue.WarehouseExportOrder.Code
          : '',
      WarehouseExportOrderName:
        props.defaultValue && props.defaultValue.WarehouseExportOrder && props.defaultValue.WarehouseExportOrder.Name
          ? props.defaultValue.WarehouseExportOrder.Name
          : '',
      Unit:
        props.defaultValue && props.defaultValue.SparePartInfo && props.defaultValue.SparePartInfo.Unit
          ? props.defaultValue.SparePartInfo.Unit
          : ''
      // OrderId: props.defaultValue && props.defaultValue.WarehouseExportOrderId
      //   ? props.defaultValue.WarehouseExportOrderId
      //   : '',
      // SparePartId: props.defaultValue && props.defaultValue.SparePartId
      //     ? props.defaultValue.SparePartId
      //     : '',
    }
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllSparepart: () => dispatch(actionGetAllSparePart()),
    getAllEmployee: () => dispatch(getAll()),
    getAllUnitType: () => dispatch(actionGetAllUnitType()),
    getAllWarehouseStore: () => dispatch(actionGetAllWarehouseStore()),
    getAllVehicles: () => dispatch(actionGetAllVehicles())
    // getByOrderId: (orderId, sparePartId) => dispatch(actionGetByOrderId(orderId, sparePartId)),
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'updateDataWarehouseReport'
  })(MyFormCreateUpdate)
);
