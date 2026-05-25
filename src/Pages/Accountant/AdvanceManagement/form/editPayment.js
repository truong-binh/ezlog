import React from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actiongetConsignmentByConsignmentId, getEmployeesByPosition, getFeeType } from 'actions';
import { getUserCus } from 'actions/accounting/downPaymentOfOrder';
import { getListPaymentOrder } from 'actions/downPaymentOfOrderList';
import { actionGetAllUnitType } from 'actions/unittype';
import { convertToNumber, formatedNumber } from 'commons/formatedNumber';
import { getValue, normalizeToOptions } from 'commons/SelectUtils';
import { composeDriverName, isNullOrEmpty, retrieveFormValues } from 'commons/utils';
import { checkValueSelect, required } from 'commons/ValidateType';
import {
  All_POSTITIONS_NO_DRIVER,
  BTN_SAVE_AND_CONTINUE,
  PAYMENT_FEE_PIN_WITH_FEE_ID_OPTIONS,
  TIME_SHOW_ALERT_MESS
} from 'const/common';
import httpClient from 'HttpClient';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import InstantSearchSelect from 'views/FormComponent/InstantSearchSelect';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

const FeeNameType = [
  {
    value: 1,
    label: 'Phí hải quan'
  },
  {
    value: 2,
    label: 'Phí chi hộ trả hộ'
  },
  {
    value: 6,
    label: 'Phí dịch vụ'
  },
  {
    value: 7,
    label: 'Phí khác'
  }
];

const onChangeConsignment = (value) =>
  new Promise((resolve) => {
    let consignments = [];
    const code = value ? value : '';
    setTimeout(() => {
      httpClient.get(`/Consignment/getByConsignmentCode?code=${code}`).then((res) => {
        consignments = res?.data?.data
          ? res.data.data.map((item) => {
              return {
                ...item,
                id: item.Id,
                value: item.Id,
                label: item.ConsignmentCode
              };
            })
          : [];
        resolve(consignments);
      });
    }, 500);
  });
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
      },
      isInstalment: this.props.defaultValue?.InstalmentId ? false : true,
      isEditQuantity: true,
      isEditFeeContent: true
    };
  }

  componentDidMount = () => {
    this.props.getUserCus();
    this.props.getAllUnitType();
    this.props.getEmployeesByPosition(All_POSTITIONS_NO_DRIVER.join(','));
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.totalMoney !== nextProps.totalMoney) {
      this.props.change('TotalMoney', formatedNumber(nextProps.totalMoney));
    }
  }

  changeContSerialNo = (item) => {
    if (item) {
      this.setState({ isEditQuantity: false });
      this.props.change('Amount', 1);
    } else {
      this.setState({ isEditQuantity: true });
    }
  };

  onSelectConsignment = (e) => {
    const consigmentId = e?.Id;
    let instalmentId = '';
    this.props.getListPaymentOrder(consigmentId).then((res) => {
      const listData = this.props.listData;
      if (listData.length > 0) {
        for (let index in listData) {
          if (listData[index].Status) {
            instalmentId = listData[index].Id;
            this.props.change('InstalmentId', instalmentId);
          }
          this.setState({ isInstalment: false });
        }
      } else {
        toast.error('Lô chưa có tạm ứng!', {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
        this.setState({ isInstalment: true });
      }
    });
    if (consigmentId) {
      this.props.getDispatchContainers(consigmentId);
    }
  };

  renderPlaceHolderFee(feeCategory) {
    let holder = 'Nhập nội dung phí';
    if (feeCategory === FeeNameType[2].value) {
      holder = 'Nhập nội dung phí - Hiển thị ở dịch vụ hải quan';
    }
    if (feeCategory === FeeNameType[3].value) {
      holder = 'Nhập nội dung phí - Hiển thị ở chi trả hộ';
    }
    return holder;
  }

  changeFeeCategory = (item) => {
    if (item) {
      this.props.getFreeType(item?.value);
      this.props.change('StandardFeeId', null);
      this.props.change('Content', null);
    }
  };

  changeStandartFee = (item) => {
    this.props.change('Content', item?.label ?? null);
    if (item?.label) this.setState({ isEditFeeContent: false });
  };

  checkDisableFeeOptionsSelection = () => {
    const { formValues } = this.props;
    const feeCategoryId = formValues?.FeeCategoryId;
    const isDisplay = PAYMENT_FEE_PIN_WITH_FEE_ID_OPTIONS.includes(getValue(feeCategoryId));
    return isDisplay;
  };

  onclickOpenNewTabOderManagement() {
    const {
      formValues: { ConsignmentId }
    } = this.props;
    const { GoodTypeId, ConsignmentCode, Id } = ConsignmentId;
    if (ConsignmentId) {
      if (GoodTypeId === 1) {
        window.open(`/management/order-management-input/detail/${Id}/${ConsignmentCode}`);
      } else if (GoodTypeId === 2) {
        window.open(`/management/order-management-retail/detail/${Id}/${ConsignmentCode}`);
      }
    }
  }

  onClickRefreshConsignmentContainer() {
    const {
      formValues: { ConsignmentId }
    } = this.props;
    if (ConsignmentId?.Id) {
      this.props.getDispatchContainers(ConsignmentId?.Id);
    }
  }

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit, formValues, modalStatus, listFeeType } = this.props;
    const unitTypes = this.props.unitTypes.map((item) => {
      return {
        ...item,
        value: item.Id,
        label: item.UnitName
      };
    });
    const isInstalment = this.state.isInstalment;
    const placeHolderFee = this.renderPlaceHolderFee(getValue(formValues?.FeeCategoryId));
    const isDisplayFeeOptions = this.checkDisableFeeOptionsSelection();
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <ToastContainer position={toast.POSITION.TOP_CENTER} />
        <Row>
          <Col>
            <FormGroup>
              <Label for="ConsignmentId">
                Mã lô<span className="text-danger"> * </span>
              </Label>
              <Field
                defaultValue={this.state.defaultConsignment.id ? this.state.defaultConsignment : null}
                validate={checkValueSelect}
                name="ConsignmentId"
                type="select"
                component={InstantSearchSelect}
                loadOptions={onChangeConsignment}
                placeholder="Nhập mã lô"
                onChange={(e) => this.onSelectConsignment(e)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="FeeCategoryId">
                Chọn loại phí <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="FeeCategoryId"
                options={FeeNameType}
                validate={checkValueSelect}
                placeholder="Nhập nội dung phí"
                component={SearchableSelectInput}
                onChange={this.changeFeeCategory}
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        {isDisplayFeeOptions && (
          <Row>
            <Col>
              <FormGroup>
                <Label for="StandardFeeId">
                  Chọn phí<span className="text-danger"> * </span>
                </Label>
                <Field
                  type="select"
                  name="StandardFeeId"
                  options={listFeeType}
                  component={SearchableSelectInput}
                  placeholder="Chọn nội dung phí"
                  onChange={this.changeStandartFee}
                ></Field>
              </FormGroup>
            </Col>
          </Row>
        )}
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
                label={placeHolderFee}
                disabled={!this.state.isEditFeeContent}
              ></Field>{' '}
              <Field type="hidden" name="InstalmentId" component={renderField}></Field>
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
          </Col>
        </Row>

        <Row>
          <Col>
            <FormGroup>
              <Label for="AccountantId">Người giao</Label>
              <Field
                type="select"
                name="AccountantId"
                defaultValue="AccountantId"
                options={this.props.listAll}
                component={SearchableSelectInput}
                placeholder="Chọn người giao"
                // isMulti
                // onChange={this.changeContSerialNo}
              ></Field>
            </FormGroup>
          </Col>

          <Col>
            <Row>
              <Col xs="10">
                <FormGroup>
                  <Label for="ConsignmentContainerId">Số Cont</Label>
                  <Field
                    type="select"
                    name="ConsignmentContainerId"
                    defaultValue="ConsignmentContainerId"
                    options={this.props.customsCleanrances}
                    component={SearchableSelectInput}
                    placeholder="Chọn số cont"
                    isMulti
                    onChange={this.changeContSerialNo}
                    closeMenuOnSelect={false}
                  ></Field>
                </FormGroup>
              </Col>

              <Col style={{ display: 'flex', alignItems: 'flex-end' }}>
                <div
                  className="btn-refresh-consiment-container"
                  onClick={() => {
                    this.onClickRefreshConsignmentContainer();
                  }}
                  color="warning"
                  size={'sm'}
                >
                  <span className="fa fa-refresh" aria-hidden="true"></span>
                </div>
              </Col>
            </Row>
          </Col>
        </Row>

        <Row>
          <Col>
            <FormGroup>
              {/*Field name = BillNo or OrderNum */}
              <Label for="BillNo">Số hóa đơn</Label>
              <Field type="text" name="BillNo" component={renderField} label="Nhập số hóa đơn"></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="SettlementDate">Ngày hóa đơn</Label>
              <Field name="SettlementDate" type="date" component={renderField} />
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
                disabled={!this.state.isEditQuantity}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="Price">Đơn giá (VNĐ)</Label>
              <Field
                name="Price"
                type="text"
                normalize={(value) => formatedNumber(value)}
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
              <Label for="Description">Ghi chú</Label>
              <Field name="Description" type="text" component={renderField} label="Nhập ghi chú" />
            </FormGroup>
          </Col>
        </Row>
        {/* footer */}
        <FormGroup className="submitSection">
          {formValues.ConsignmentId && formValues.ConsignmentId.ConsignmentStatusId !== 4 ? (
            <p
              className=" float-left text-info "
              style={{ fontSize: 17, textDecoration: 'underline', margin: 5, cursor: 'pointer' }}
              onClick={() => {
                this.onclickOpenNewTabOderManagement();
              }}
              color="success"
            >
              DS Cont
            </p>
          ) : null}
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={submitting || pristine || isInstalment}
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button
            className="submitBtn float-right"
            disabled={submitting || pristine || isInstalment || modalStatus !== 'create'}
            color="success"
            onClick={this.props.handleSubmit((values) => onHandleSubmit(values, BTN_SAVE_AND_CONTINUE))}
          >
            <i className="fa fa-save"></i>&nbsp; Lưu và tiếp tục
          </Button>
          <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseModal()}>
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </FormGroup>
      </Form>
    );
  }
}

function calculateTotalMoney(quantity, unitPrice) {
  // console.log('getVehicleQuantity START', formValues, totalWeight, vehicleWeight);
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
    initialValues: {
      ...props.defaultValue,
      Amount: props.defaultValue?.Amount ?? 1
    },
    unitTypes: normalizeToOptions(state.unitTypeStore.unitType.data, 'UnitName'),
    listData: state.listPaymentOrderStore.listData,
    formValues: formValues,
    customsCleanrances: normalizeToOptions(state.orderManagementStore.customsCleanrances.data, 'ContSerialNo'),
    listFeeType: normalizeToOptions(state.downPaymentOrder.listFeeType, 'FeeName'),
    listAll: normalizeToOptions(state.employeesReducer.listAll, composeDriverName)
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllUnitType: () => dispatch(actionGetAllUnitType()),
    getUserCus: () => dispatch(getUserCus()),
    getListPaymentOrder: (id) => dispatch(getListPaymentOrder(id)),
    getDispatchContainers: (id) => dispatch(actiongetConsignmentByConsignmentId(id)),
    getFreeType: (id) => dispatch(getFeeType(id)),
    getEmployeesByPosition: (id) => dispatch(getEmployeesByPosition(id))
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
