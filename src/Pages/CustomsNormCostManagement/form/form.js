import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { getAreas } from 'actions';
import { actionGetAllCustomBranch } from 'actions/custombranch';
import { getFeeType } from 'actions/downPaymentOfOrder';
import { actionGetAllConsignmentGoodsType, actionGetConsignmentGoodsTypeById } from 'actions/goodstype';
import { actionGetPortDepotIfoOfCustombrach } from 'actions/portdepot';
import { actionGetAllProductCategory } from 'actions/productcategory';
import { actionGetAllTruckType } from 'actions/truckingType';
import { getAllUnitPayment } from 'actions/unitTypePayment';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { retrieveFormValues } from 'commons/utils';
import { checkValueSelect, maxLength, required } from 'commons/ValidateType';
import { BTN_SAVE_AND_CONTINUE } from 'const/common';
import { Field, reduxForm } from 'redux-form';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/CustomsNormCostManagement/style.css';

// import { normalizeInputToReadableString } from "../../../commons/MathUtils";

const max20 = maxLength(20);
const max250 = maxLength(250);

// const transportType = [
//   { value: 1, label: 'Hàng rời' },
//   { value: 2, label: 'Hàng cont' }
// ];

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      goodsType: [],
      // productCategories: [],
      unitType: [],
      customBranch: [],
      feeCustoms: [],
      portDepotId: '',
      CustomBranchId: '',
      goodCategory: [],
      isSelectedAll: false
    };
  }

  componentDidMount() {
    this.props.getAllCustomBranch();
    // change from allgoodstype to sysconsignmentgoodtype
    // this.props.getAllGoodsType();
    this.props.getAllConsignmentGoodsType();
    this.props.getAllUnitType();
    this.props.getAllProductCategory();
    this.props.getFeeType(1);
    this.props.getAreas();
    this.props.actionGetAllTruckType();

    let { defaultValue, modalStatus } = this.props;

    if (modalStatus === 'edit') {
      //  console.log("defaultValue.CustomBranchId", defaultValue);

      let customBranchId = defaultValue.CustomBranchId;
      let portId = defaultValue.PortId;
      let standardFeeId = defaultValue.StandardFeeId;
      // console.log("customsBranchId ==",typeof customBranchId);
      if (customBranchId) {
        this.props.getPortDepotIfoOfCustombrach(customBranchId);
      }

      this.setState({
        CustomBranchId: customBranchId,
        PortId: portId,
        StandardFeeId: standardFeeId
      });
    }
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    // console.log("nextProps.goodCategory ===", nextProps.goodCategory);

    // change from allgoodstype to sysconsignmentgoodtype
    // let isGoodsTypeEmpty = nextProps.goodsTypeState.goodsType !== undefined ? false : true;

    // let isProductCategoryEmpty =
    //   nextProps.productCategoryState.productCategory !== undefined
    //     ? false
    //     : true;
    let isUnitTypeEmpty =
      nextProps.unitTypeState.unitType !== undefined && nextProps.unitTypeState.unitType.data !== undefined
        ? false
        : true;
    let isCustomBranchEmpty = nextProps.customBranchState.customBranch !== undefined ? false : true;
    let isFeeTypeEmpty = nextProps.feeTypes.listFeeType !== undefined ? false : true;

    // change from allgoodstype to sysconsignmentgoodtype
    // let goodsType = isGoodsTypeEmpty ? [] : nextProps.goodsTypeState.goodsType.data;
    let goodsType = nextProps.goodsTypeState.consignmentGoodsType;
    goodsType.map((e) => {
      e.value = e.Id;
      e.label = e.ConsignmentGoodsType;
      return e;
    });

    let unitType = isUnitTypeEmpty ? [] : nextProps.unitTypeState.unitType.data;
    unitType.map((e) => {
      e.value = e.Id;
      e.label = e.UnitName;
      return e;
    });

    // let productCategories = isProductCategoryEmpty
    //   ? []
    //   : nextProps.productCategoryState.productCategory.data;
    // productCategories.map((e) => {
    //   e.value = e.Id;
    //   e.label = e.GoodsName;
    //   return e;
    // });

    let goodCategory = nextProps.goodCategory ? nextProps.goodCategory.data : [];

    goodCategory.map((e) => {
      e.value = e.Id;
      e.label = e.GoodsCategoryName;
      return e;
    });

    let customBranch = isCustomBranchEmpty ? [] : nextProps.customBranchState.customBranch.data;
    customBranch.map((e) => {
      e.value = e.Id;
      e.label = e.CustomsBranch;
      return e;
    });

    let feeData = isFeeTypeEmpty ? [] : nextProps.feeTypes.listFeeType;
    feeData.map((e) => {
      e.value = e.Id;
      e.label = e.FeeName;
      return e;
    });

    // // update state
    this.setState({
      goodsType: goodsType,
      unitType: unitType,
      customBranch: customBranch,
      // productCategories: productCategories,
      feeCustoms: feeData,
      goodCategory: goodCategory
    });
  }

  handleChangeCustomBranch = (item) => {
    if (item) {
      this.props.getPortDepotIfoOfCustombrach(item.value);
    } else {
      this.props.change('PortId', null);
      this.props.change('CustomBranchId', null);
      return;
    }
  };

  changeportDeport = (item) => {
    if (item) {
      return;
    } else {
      this.props.change('portId', null);
    }
  };

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit, portDepot, modalStatus, areaList } = this.props;
    const areaListRender = areaList
      ? areaList.map((el) => {
          return {
            value: el.Id,
            label: el.Name
          };
        })
      : [];

    let { goodCategory } = this.state;
    const isFormEdit = modalStatus === 'edit';
    return (
      <OverlayWrapper active={this.props.loading}>
        <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
          <Row>
            <Col>
              <FormGroup>
                <Label for="StandardFeeId">
                  Chi phí định mức <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  type="select"
                  name="StandardFeeId"
                  options={this.state.feeCustoms}
                  component={SearchableSelectInput}
                  placeholder="Chọn chi phí định mức"
                  validate={checkValueSelect}
                ></Field>
              </FormGroup>
            </Col>
            {isFormEdit && (
              <Col>
                <FormGroup>
                  <Label for="GoodCategoryId">Loại hàng</Label>
                  <Field
                    type="select"
                    name="GoodCategoryId"
                    options={goodCategory}
                    component={SearchableSelectInput}
                    placeholder="Chọn loại hàng"
                    // validate={checkValueSelect}
                  ></Field>
                </FormGroup>
              </Col>
            )}
          </Row>
          <Row>
            {!isFormEdit && (
              <Col>
                <FormGroup>
                  <Label for="GoodCategoryId">Loại hàng</Label>
                  <Field
                    type="select"
                    name="GoodCategoryId"
                    options={goodCategory}
                    component={SearchableSelectInput}
                    placeholder="Chọn loại hàng"
                    // validate={checkValueSelect}
                    isMulti
                    closeMenuOnSelect={false}
                  ></Field>
                </FormGroup>
              </Col>
            )}
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="TypeId">
                  Hình thức hàng <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  type="select"
                  name="TypeId"
                  options={this.state.goodsType}
                  component={SearchableSelectInput}
                  placeholder="Chọn hình thức hàng hóa"
                  validate={checkValueSelect}
                ></Field>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="TruckingTypeId">
                  Hình thức vận chuyển hàng {/* <span style={{ color: "red" }}>*</span> */}
                </Label>
                <Field
                  type="select"
                  name="TruckingTypeId"
                  defaultValue="TruckingTypeId"
                  options={this.props.truckingTypes.map((e) => {
                    e.value = e.Id;
                    e.label = e.TruckingType;
                    return e;
                  })}
                  component={SearchableSelectInput}
                  placeholder="Chọn hình thức vận chuyển hàng hóa"
                  // validate={checkValueSelect}
                ></Field>
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="CustomBranchId101">
                  Chi cục hải quan <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  type="select"
                  name="CustomBranchId"
                  options={this.state.customBranch}
                  component={SearchableSelectInput}
                  placeholder="Chọn chi cục hải quan"
                  validate={checkValueSelect}
                  onChange={this.handleChangeCustomBranch}
                ></Field>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="portId">Tên cảng</Label>
                <Field
                  type="select"
                  name="PortId"
                  options={
                    portDepot && portDepot.length > 0
                      ? portDepot.map((e) => {
                          return {
                            ...e,
                            label: e.PortDepotName,
                            value: e.Id
                          };
                        })
                      : []
                  }
                  component={SearchableSelectInput}
                  placeholder="Chọn cảng"
                  onChange={this.changeportDeport}
                  // validate={checkValueSelect}
                ></Field>
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="UnitId">
                  Đơn vị tính <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  type="select"
                  name="UnitId"
                  defaultValue="UnitId"
                  options={this.state.unitType}
                  component={SearchableSelectInput}
                  placeholder="Chọn đơn vị tính"
                  validate={checkValueSelect}
                ></Field>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="UnitPrice">
                  Đơn giá thanh toán (VNĐ) <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  name="UnitPrice"
                  type="text"
                  component={renderField}
                  label="Nhập đơn giá"
                  validate={[required, max20]}
                  normalize={(value) => {
                    const valueWithoutComma = value.replaceAll(/(,|\D)/g, '');
                    const number = valueWithoutComma !== '' ? parseInt(valueWithoutComma) : '';
                    const formatedNumber = formatNumberToReadableString(number);
                    return formatedNumber;
                  }}
                />
              </FormGroup>
            </Col>
          </Row>
          {/* <Row>
            <Col md={12}>
              <FormGroup>
                <Label for="no"> Khu vực</Label>{' '}
                <Field
                  name="AreaId"
                  type="select"
                  options={areaListRender}
                  component={SearchableSelectInput}
                  placeholder="Chọn khu vực"
                />
              </FormGroup>{' '}
            </Col>{' '}
          </Row> */}
          <Row>
            <Col md={12}>
              <FormGroup>
                <Label for="ContractUnitPrice">
                  Đơn giá hợp đồng (VNĐ) <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  name="ContractUnitPrice"
                  type="text"
                  component={renderField}
                  label="Nhập đơn giá"
                  validate={[required, max20]}
                  normalize={(value) => {
                    const valueWithoutComma = value.replaceAll(/(,|\D)/g, '');
                    const number = valueWithoutComma !== '' ? parseInt(valueWithoutComma) : '';
                    const formatedNumber = formatNumberToReadableString(number);
                    return formatedNumber;
                  }}
                />
              </FormGroup>{' '}
            </Col>{' '}
          </Row>

          <FormGroup>
            <Label for="Note">Ghi chú</Label>
            <Field name="Note" type="textarea" component={renderField} label="Nhập vào ghi chú" validate={[max250]} />
          </FormGroup>

          <FormGroup className="submitSection">
            <Button className="submitBtn float-right" type="submit" disabled={submitting || pristine} color="success">
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            <Button
              className="submitBtn float-right"
              onClick={this.props.handleSubmit((value) =>
                this.props.onHandleSubmit({ ...value, BTN_SAVE_AND_CONTINUE })
              )}
              disabled={submitting || pristine}
              color="success"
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

const mapStateToProps = (state, props) => {
  const formData = retrieveFormValues(state, 'customNormCost');
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      AreaId: props.defaultValue && props.defaultValue.AreaId ? props.defaultValue.AreaId : 1,
      CustomBranchId: props?.defaultValue?.CustomBranchId ?? 1,
      isSelectAllGoodType: false
    },
    productCategoryState: state.productCategoryStore,
    unitTypeState: state.unitPaymentStore,
    goodsTypeState: state.goodsTypeStore,
    customBranchState: state.customBranchStore,
    feeTypes: state.downPaymentOrder,
    loading: state.customFeeStore.isLoading,

    portDepot: state.portDepotStore.portDepot,
    areaList: state.orderManagementStore.areaList.data,
    truckingTypes: state.truckingTypeStore.truckingTypes,
    formData
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    // change from allgoodstype to sysconsignmentgoodtype
    // getAllGoodsType: () => dispatch(actionGetAllGoodsType()),
    getConsignmentGoodsTypeById: (id) => dispatch(actionGetConsignmentGoodsTypeById(id)),
    getAllConsignmentGoodsType: () => dispatch(actionGetAllConsignmentGoodsType()),
    getAllUnitType: () => dispatch(getAllUnitPayment()),
    getAllCustomBranch: () => dispatch(actionGetAllCustomBranch()),
    getAllProductCategory: () => dispatch(actionGetAllProductCategory()),
    getFeeType: (id) => dispatch(getFeeType(id)),
    getPortDepotIfoOfCustombrach: (id) => dispatch(actionGetPortDepotIfoOfCustombrach(id)),
    getAreas: () => dispatch(getAreas()),
    actionGetAllTruckType: () => dispatch(actionGetAllTruckType())
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'customNormCost'
  })(MyForm)
);
