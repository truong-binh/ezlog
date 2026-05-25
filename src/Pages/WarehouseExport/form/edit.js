import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { getAll } from 'actions/employees';
import { actionGetAllEquipmentCategory } from 'actions/repair/equipmentCategory';
import { getDefaultValueSparepart } from 'actions/repair/sparepartDetail';
import { actionGetAllSparePart } from 'actions/repair/sparePartsManagement';
import { getAllSuppier, getSuppierBySparepart } from 'actions/repair/supplier';
import { actionGetAllUnitType } from 'actions/unittype';
import { actionGetAllVehicles } from 'actions/vehicleInfoManagementActions';
import { actionGetAllWarehouseStore, getAllSparePartDetail } from 'actions/warehouseExport';
import { convertPriceNumber, formatedNumber } from 'commons/formatedNumber';
import { getValue, normalizeToOptions } from 'commons/SelectUtils';
import { retrieveFormValues } from 'commons/utils';
import { checkValueSelect, maxLength, required } from 'commons/ValidateType';
import moment from 'moment';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

// import { de } from 'date-fns/esm/locale';

const max100 = maxLength(100);

class MyFormCreateUpdate extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      searchValue: '',
      sparePartCode: '',
      Quantity: 0,
      UnitPrice: 0,
      TotalAmount: 0,
      serials: [],
      allSparePart: [],
      isDisplaySerial: this.props.initialValues?.SparePartInfo
        ? this.props.initialValues?.SparePartInfo?.HasChild
        : false,
      listProvider: []
    };
  }

  componentDidMount() {
    this.props.getAllSparepart();
    Promise.allSettled([
      // this.props.getAllEmployee(),
      this.props.getAllUnitType(),
      this.props.getAllWarehouseStore(),
      // this.props.getAllProvider(),
      this.props.getAllEquipmentCategory()
      // this.props.getAllSparePartDetail()
    ])
      .then((res) => {
        // update initial data
        if (!this.props.initialValues.Storage) {
          const listAllWarehouseStore = this.props.listAllWarehouseStore;
          // if mode = edit (SparePartId is exist) storage is nullable
          const storage =
            !this.props.initialValues.SparePartId &&
            listAllWarehouseStore &&
            listAllWarehouseStore[0] &&
            listAllWarehouseStore[0].Id
              ? listAllWarehouseStore[0].Id
              : '';
          this.props.change('Storage', storage);
        }
        if (!this.props.initialValues.ExporterId) {
          const listAllEmployee = this.props.listAllEmployee;
          const exporter = listAllEmployee && listAllEmployee[0] && listAllEmployee[0].Id ? listAllEmployee[0].Id : '';
          this.props.change('ExporterId', exporter);
        }
      })
      .catch((err) => {
        // do nothing
      });
    if (this.props.initialValues.SparePartId) {
      this.props.getSuppierBySparepart(this.props.initialValues.SparePartId);
    }
    if (this.props.initialValues.CustomerId && this.props.initialValues.SparePartId) {
      this.props.getAllSparePartDetail({
        CustomerId: this.props.initialValues.CustomerId,
        SparePartId: this.props.initialValues.SparePartId
      });
    }
    this.setState({
      Quantity: this.props.initialValues.Quantity,
      UnitPrice: convertPriceNumber(this.props.initialValues.UnitPrice)
    });
    if (this.props.modalStatus === 'edit') {
      const listProviderProps = this.props.initialValues?.CustomerInfo;
      this.setState({
        listProvider: [listProviderProps]
      });
      const Serial = (this.props?.initialValues?.SparePartDetails || []).map((item) => {
        return {
          ...item,
          label: item.Serial,
          value: item.Id
        };
      });
      this.props.change('Serial', Serial);
    }
    // this.props.getByOrderId(this.props.initialValues.OrderId, this.props.initialValues.SparePartId)
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isSparePartEmpty = nextProps !== undefined && nextProps.dataSparePart !== undefined ? false : true;
    let allSparePart = isSparePartEmpty ? [] : nextProps.dataSparePart.data.data;

    allSparePart.map((e) => {
      e.value = e.Id;
      e.label = e.SparePartName;
      return e;
    });
    this.setState({
      allSparePart: allSparePart
    });
    if (this.props.modalStatus === 'create') {
      this.setState({
        listProvider: nextProps.listProvider
      });
    }
  }

  onChangeQuantity = (value) => {
    const newQuantity = value.replaceAll(/,/g, '');
    const UnitPrice = this.props.formValues.UnitPrice;
    const QuantityNumber = parseInt(newQuantity);
    const UnitPriceNumber = convertPriceNumber(UnitPrice);
    const totalAmount = QuantityNumber * UnitPriceNumber;
    this.props.change('TotalMoney', formatedNumber(totalAmount));
  };

  onChangePrice = (value) => {
    const UnitPriceNumber = value.replaceAll(/,/g, '');
    const Quantity = this.props.formValues.Quantity;
    const QuantityNumber = parseInt(Quantity);
    const totalAmount = QuantityNumber * UnitPriceNumber;
    this.props.change('TotalMoney', formatedNumber(totalAmount));
  };

  onChangeSerial = (item) => {
    if (!item) this.setState({ serials: [] });
    this.setState({ serials: item });
  };

  async handleChangeSparePartName(value) {
    if (value) {
      const isHasChild = value.HasChild;
      // update unit
      this.props.change('Unit', value.Unit);
      // update price
      const unitPrice = convertPriceNumber(value.Price);
      this.props.change('UnitPrice', formatedNumber(unitPrice));
      this.setState(
        {
          UnitPrice: unitPrice,
          isDisplaySerial: isHasChild ? true : false
        },
        () => {
          this.onChangeQuantity(this.state.Quantity + '');
        }
      );
    } else {
      // clear unit and unit price
      this.props.change('Unit', null);
      this.props.change('UnitPrice', null);
      this.props.change('TotalMoney', null);
      this.setState({ isDisplaySerial: false });
    }
    this.props.change('CustomerId', null);
    this.props.change('Serial', null);
    this.props.getSuppierBySparepart(value.Id);
  }

  async onChangeProvider(value) {
    const SparePartId = this.props.formValues?.SparePartId?.Id;
    let price = null;
    this.props.change('Serial', null);
    if (value && SparePartId) {
      await this.props.getAllSparePartDetail({ CustomerId: value.Id, SparePartId });
      await this.props.getDefaultValueSparepart(SparePartId, value.Id);
      price = this.props?.sparepartInfoDefault?.Price;
      this.props.change('UnitPrice', formatedNumber(price));
    } else {
      this.props.change('UnitPrice', null);
      this.props.change('TotalMoney', null);
    }
    if (this.props.formValues.Quantity) {
      const QuantityNumber = parseInt(this.props.formValues.Quantity);
      const totalAmount = QuantityNumber * price;
      this.props.change('TotalMoney', formatedNumber(totalAmount));
    }
  }
  changeEquipmentCategoryId(value) {
    this.props.change('SparePartId', null);
    this.props.change('Unit', null);
    this.props.change('Serial', []);
    this.props.change('UnitPrice', null);
    this.props.change('TotalMoney', null);
    this.setState({
      isDisplaySerial: false
    });
  }

  checkQuantity = (value) => {
    const { Serial } = this.props.formValues || [];
    let check = Serial?.length > parseInt(value) ? 'Số lượng phải lớn hơn số Serial No' : undefined;
    return check;
  };

  render() {
    const {
      pristine,
      submitting,
      handleCloseModal,
      onHandleSubmit,
      modalStatus,
      invalid,
      initialValues,
      EquipmentCategory,
      formValues
    } = this.props;
    const { isDisplaySerial } = this.state;
    const quantitySeleted = this.props.formValues ? this.props.formValues.Quantity : '0';
    // disable if edit
    const disableEdit = modalStatus === 'edit';
    const isProvider = formValues?.CustomerId ? true : false;

    const isDisableSerialNoFieldWithQuantity = !quantitySeleted || quantitySeleted === 0 || quantitySeleted === '0';
    const disableSerial = isDisableSerialNoFieldWithQuantity || disableEdit || !isProvider;

    const lenghtSerialsSelected = formValues?.Serial ? formValues.Serial.length : 0;
    const quantitySelectdToInt = quantitySeleted && quantitySeleted !== '' ? parseInt(quantitySeleted) : 0;
    const isLimitOptionSerial = lenghtSerialsSelected === quantitySelectdToInt;
    const SparepartsDetailsAll =
      modalStatus === 'edit' ? initialValues?.SparePartDetails : this.props.listSparepartDetail;
    const { allSparePart } = this.state;
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        {/* Do not delete commented code below */}
        {/* <Row>
          <Col>
            <FormGroup>
              <Label for="WarehouseExportOrderCode">Mã phiếu xuất <span style={{ color: "red" }}>*</span></Label>
              <Field
                name="WarehouseExportOrderCode"
                type="text"
                component={renderField}
                validate={[max100]}
                label="Điền mã phiếu xuất"
                // disable when edit
                disabled={this.props.initialValues.WarehouseExportOrderCode ? true : false}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="WarehouseExportOrderName">Tên phiếu xuất <span style={{ color: "red" }}>*</span></Label>
              <Field name="WarehouseExportOrderName" type="text" component={renderField} validate={[max100]} label="Điền tên phiếu xuất" />
            </FormGroup>
          </Col>
        </Row> */}
        <Row>
          <Col>
            <FormGroup>
              <Label for="accessoryName">Loại phụ tùng</Label>
              <Field
                type="select"
                name="EquipmentCategoryId"
                options={
                  EquipmentCategory
                    ? EquipmentCategory.map((e) => {
                        return {
                          value: e.Id,
                          label: e.Name
                        };
                      })
                    : []
                }
                component={SearchableSelectInput}
                placeholder="Chọn loại phụ tùng"
                disabled={disableEdit}
                onChange={(value) => this.changeEquipmentCategoryId(value)}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="SparePartId">
                Tên phụ tùng <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="SparePartId"
                options={allSparePart.filter(
                  (equipment) => equipment.EquipmentCategoryId === getValue(this.props.formValues?.EquipmentCategoryId)
                )}
                // options={allSparePart}
                component={SearchableSelectInput}
                validate={checkValueSelect}
                placeholder="Nhập vào tên phụ tùng"
                onChange={(value) => this.handleChangeSparePartName(value)}
                disabled={disableEdit}
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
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
                disabled={true}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ProposalNo">Số đề xuất</Label>
              <Field
                name="ProposalNo"
                type="text"
                component={renderField}
                label="Nhập số đề xuất"
                onChange={(e) => this.onChangeQuantity(e.target.value)}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="PlateNo">Số xe</Label>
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
                placeholder="Chọn xe"
              ></Field>
            </FormGroup>
          </Col>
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
                disabled={disableEdit}
                validate={[required, this.checkQuantity]}
              />
            </FormGroup>
          </Col>
        </Row>

        <Row>
          <Col>
            <FormGroup>
              <Label for="CustomerId">
                Nhà cung cấp <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                name="CustomerId"
                type="select"
                component={SearchableSelectInput}
                options={normalizeToOptions(this.state.listProvider, 'CustomerName')}
                placeholder="Chọn nhà cung cấp"
                onChange={(value) => this.onChangeProvider(value)}
                disabled={disableEdit}
                validate={checkValueSelect}
              />
            </FormGroup>
          </Col>
          {isDisplaySerial ? (
            <Col>
              <FormGroup>
                <Label for="Serial">
                  Serial No <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  name="Serial"
                  type="select"
                  component={SearchableSelectInput}
                  options={
                    !isLimitOptionSerial
                      ? (SparepartsDetailsAll || []).map((item) => {
                          return {
                            ...item,
                            label: item?.Serial,
                            value: item?.Id
                          };
                        })
                      : []
                  }
                  placeholder="Chọn Serial"
                  multi
                  disabled={disableSerial}
                  onChange={this.onChangeSerial}
                  validate={checkValueSelect}
                />
              </FormGroup>
            </Col>
          ) : null}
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
              <Label for="ReceiverId">Người nhận</Label>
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
                placeholder="Chọn người nhận"
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="UnitPrice">Đơn giá (VNĐ)</Label>
              <Field
                name="UnitPrice"
                type="text"
                component={renderField}
                label="Nhập vào đơn giá"
                normalize={formatedNumber}
                onChange={(e) => this.onChangePrice(e.target.value)}
                // disabled
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="TotalMoney">Thành tiền (VNĐ)</Label>
              <Field component={renderField} name="TotalMoney" type="text" validate={[max100]} disabled />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Storage">Nơi lưu giữ</Label>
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
              <Label for="Reason">Nội dung xuất</Label>
              <Field name="Reason" type="textarea" component={renderField} label="Điền nội dung xuất" />
            </FormGroup>
          </Col>
        </Row>
        <FormGroup className="submitSection">
          {modalStatus !== 'edit' &&
          formValues?.CustomerId?.SparePartWarehouses &&
          formValues.CustomerId.SparePartWarehouses[0] &&
          formValues.CustomerId.SparePartWarehouses[0].ResidualAmount < formValues.Quantity ? (
            <p className="text-danger">Cảnh báo: Số lượng trong kho không đủ</p>
          ) : null}
          <Button
            className="submitBtn float-right ml-2"
            type="submit"
            disabled={submitting || pristine || invalid}
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>{' '}
          <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseModal()}>
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </FormGroup>
      </Form>
    );
  }
}

const mapStateToProps = (state, props) => {
  const listAllWarehouseStore = state.warehouseExportStore.listAllStore;
  const listAllEmployee = state.employeesReducer.listAll;
  return {
    ...props,
    form: undefined,
    formValues: retrieveFormValues(state, 'updateDataWarehouseExport'),
    dataSparePart: state.SparePartStore.allData,
    listSparepartDetail: state.warehouseExportStore.listSparepartDetail,
    listAllEmployee: listAllEmployee,
    unitTypes: state.unitTypeStore.unitType.data,
    listAllWarehouseStore: listAllWarehouseStore,
    listAllCar: state.vehicleInfoStore.allData.data,
    // listProvider: state.supplierStore.suppliers,
    listProvider: state.supplierStore.suppliersBySparepart,
    EquipmentCategory: state.EquipmentCategoryStore.EquipmentCategory,
    sparepartInfoDefault: state.sparepartDetailStore.sparepartInfoDefault,
    initialValues: {
      ...props.defaultValue,
      SparePartId: props.defaultValue && props.defaultValue.SparePartId ? props.defaultValue.SparePartId : '',
      SparePartCode: props.defaultValue && props.defaultValue.SparePartId ? props.defaultValue.SparePartId : '',
      PlateNo: props.defaultValue && props.defaultValue.CarId ? props.defaultValue.CarId : '',
      Quantity: props.defaultValue && props.defaultValue.RealNumberExport ? props.defaultValue.RealNumberExport : '',
      UnitPrice: formatedNumber(props.defaultValue?.Cost) || 0,
      TotalMoney:
        props.defaultValue && props.defaultValue.TotalMoney ? formatedNumber(props.defaultValue.TotalMoney) : '',
      // get exist value or 1st value of list warehouse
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
          : '',
      EquipmentCategoryId: props.defaultValue?.SparePartInfo?.EquipmentCategoryId,
      ExportDate: props.defaultValue?.ExportDate
        ? props.defaultValue?.ExportDate.slice(0, 10)
        : moment().format('YYYY-MM-DD'),
      ProposalNo: props.defaultValue?.WarehouseExportOrder?.ProposalNo ?? ''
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
    getAllSparePartDetail: (id) => dispatch(getAllSparePartDetail(id)),
    getAllEmployee: () => dispatch(getAll()),
    getAllUnitType: () => dispatch(actionGetAllUnitType()),
    getAllWarehouseStore: () => dispatch(actionGetAllWarehouseStore()),
    getAllVehicles: () => dispatch(actionGetAllVehicles()),
    getAllProvider: (id) => dispatch(getAllSuppier(id)),
    getAllEquipmentCategory: () => dispatch(actionGetAllEquipmentCategory()),
    getDefaultValueSparepart: (sparepartId, providerId) => dispatch(getDefaultValueSparepart(sparepartId, providerId)),
    getSuppierBySparepart: (id) => dispatch(getSuppierBySparepart(id))
    // getByOrderId: (orderId, sparePartId) => dispatch(actionGetByOrderId(orderId, sparePartId)),
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'updateDataWarehouseExport'
  })(MyFormCreateUpdate)
);
