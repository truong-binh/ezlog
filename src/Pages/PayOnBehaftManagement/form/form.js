import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetAllCustomBranch } from 'actions/custombranch';
import { getFeeType } from 'actions/downPaymentOfOrder';
import { actionGetAllConsignmentGoodsType, actionGetConsignmentGoodsTypeById } from 'actions/goodstype';
import { actionGetAllPortCategory } from 'actions/portcategory';
import { actionGetAllPortDepots, actionGetPortDepotsByCustomBranch } from 'actions/portdepot';
import { getAllUnitPayment } from 'actions/unitTypePayment';
import { formatedNumber } from 'commons/formatedNumber';
import { checkValueSelect, maxLength, required } from 'commons/ValidateType';
import { BTN_SAVE_AND_CONTINUE } from 'const/common';
import { UNIT_TYPE_CATEGORY } from 'const/common';
import { Field, reduxForm } from 'redux-form';
import SelectInput from 'views/CustomInput/SelectInput';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/PayOnBehaftManagement/style.css';

const max250 = maxLength(250);

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      valuePort: '',
      unitTypes: [],
      customBranch: [],
      portDepots: [],
      portCategories: [],
      feeBehaft: [],
      PortDepotId: '',
      goodsType: []
    };
  }

  changePortDepots = (e) => {
    let id = e && e.value ? e.value : null;
    if (id) {
      this.props.getPortDepotsByCustomBranch(id);
      this.setState({
        valuePort: id
      });
    }
  };

  componentDidMount() {
    this.props.getUnitTypeByCategory(UNIT_TYPE_CATEGORY.GOODS);
    this.props.getAllCustomBranch();
    this.props.getAllPortCategory();
    this.props.getAllPortDeports();
    this.props.getFeeType(2);
    if (this.props.modalStatus === 'edit') {
      this.props.getPortDepotsByCustomBranch(this.props.defaultValue.PortCategoryId);
      this.setState({
        PortDepotId: this.props.defaultValue.PortDepotId
      });
    }
    // change from allgoodstype to sysconsignmentgoodtype
    // this.props.getAllGoodsType();
    this.props.getAllConsignmentGoodsType();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    // unit type
    let isUnitTypeEmpty =
      nextProps.unitTypeState.unitType !== undefined && nextProps.unitTypeState.unitType.data !== undefined
        ? false
        : true;

    let unitTypes = isUnitTypeEmpty ? [] : nextProps.unitTypeState.unitType.data;
    unitTypes.map((e) => {
      e.value = e.Id;
      e.label = e.UnitName;
      return e;
    });

    // custom branch
    let isCustomBranchEmpty = nextProps.customBranchState.customBranch !== undefined ? false : true;

    let customBranch = isCustomBranchEmpty ? [] : nextProps.customBranchState.customBranch.data;
    customBranch.map((e) => {
      e.value = e.Id;
      e.label = e.CustomsBranch;
      return e;
    });

    // port depot
    let isPortDepotEmpty = nextProps.portDepotState.portDepot !== undefined ? false : true;

    let portDepots = isPortDepotEmpty
      ? []
      : nextProps.portDepotState.portDepot !== undefined && nextProps.portDepotState.portDepot.data !== undefined
      ? nextProps.portDepotState.portDepot.data
      : [];
    portDepots.map((e) => {
      e.value = e.Id;
      e.label = e.PortDepotName;
      return e;
    });

    // port category
    let isPortCategoryEmpty = nextProps.portCategoryState.portCategory !== undefined ? false : true;

    let portCategories = isPortCategoryEmpty ? [] : nextProps.portCategoryState.portCategory.data;
    portCategories.map((e) => {
      e.value = e.Id;
      e.label = e.PortCategoryName;
      return e;
    });

    //fee
    let isFeeTypeEmpty = nextProps.feeTypes.listFeeType !== undefined ? false : true;
    let feeData = isFeeTypeEmpty ? [] : nextProps.feeTypes.listFeeType;
    feeData.map((e) => {
      e.value = e.Id;
      e.label = e.FeeName;
      return e;
    });

    // change from allgoodstype to sysconsignmentgoodtype
    // let isGoodsTypeEmpty = nextProps.goodsTypeState.goodsType !== undefined ? false : true;
    // let goodsType = isGoodsTypeEmpty ? [] : nextProps.goodsTypeState.goodsType.data;
    let goodsType = nextProps.goodsTypeState.consignmentGoodsType;
    goodsType.map((e) => {
      e.value = e.Id;
      e.label = e.ConsignmentGoodsType;
      return e;
    });

    // update state
    this.setState({
      unitTypes: unitTypes,
      customBranch: customBranch,
      portDepots: portDepots,
      portCategories: portCategories,
      feeBehaft: feeData,
      goodsType: goodsType
    });
  }

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit } = this.props;

    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="normName">
                Chọn chi phí trả hộ <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="StandardFeeId"
                defaultValue="StandardFeeId"
                options={this.state.feeBehaft}
                component={SearchableSelectInput}
                placeholder="Chọn chi phí trả hộ"
                validate={checkValueSelect}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="TypeId">
                Loại lô hàng <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="TypeId"
                options={this.state.goodsType}
                component={SelectInput}
                placeholder="Chọn loại lô hàng"
                validate={checkValueSelect}
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="productName">
                Loại cảng <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="PortCategoryId"
                options={this.state.portCategories}
                component={SearchableSelectInput}
                placeholder="Chọn loại cảng"
                validate={checkValueSelect}
                onChange={(e) => this.changePortDepots(e)}
              ></Field>
            </FormGroup>
          </Col>

          <Col>
            <FormGroup>
              <Label for="customsAddress">
                Tên cảng/ depot
                <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="PortDepotId"
                validate={checkValueSelect}
                options={this.state.portDepots}
                component={SearchableSelectInput}
                placeholder={this.state.valuePort === 1 ? 'Chọn tên Cảng' : 'Chọn tên Depot'}
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="cost">
                Đơn giá thanh toán(VNĐ) <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                name="UnitPrice"
                // defaultValue="UnitPrice"
                type="text"
                component={renderField}
                label="Nhập vào đơn giá"
                validate={[required]}
                normalize={(value) => formatedNumber(value)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="unit">
                Đơn vị tính <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="UnitId"
                options={this.state.unitTypes}
                validate={checkValueSelect}
                component={SelectInput}
                placeholder="Chọn đơn vị tính"
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <FormGroup>
          <Label for="cost">
            Đơn giá hợp đồng (VNĐ) <span style={{ color: 'red' }}>*</span>
          </Label>
          <Field
            name="ContractUnitPrice"
            // defaultValue="UnitPrice"
            type="text"
            component={renderField}
            label="Nhập vào đơn giá"
            validate={[required]}
            normalize={(value) => formatedNumber(value)}
          />
        </FormGroup>
        <FormGroup>
          <Label for="note">Ghi chú</Label>
          <Field name="Note" type="textarea" component={renderField} label="Nhập vào ghi chú" validate={[max250]} />
        </FormGroup>

        <FormGroup className="submitSection">
          <Button className="submitBtn float-right" type="submit" disabled={submitting || pristine} color="success">
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button
            className="submitBtn float-right"
            onClick={this.props.handleSubmit((value) => this.props.onHandleSubmit({ ...value, BTN_SAVE_AND_CONTINUE }))}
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
    );
  }
}

const mapStateToProps = (state, props) => {
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue
    },
    unitTypeState: state.unitPaymentStore,
    portDepotState: state.portDepotStore,
    customBranchState: state.customBranchStore,
    portCategoryState: state.portCategoryStore,
    feeTypes: state.downPaymentOrder,
    goodsTypeState: state.goodsTypeStore
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllCustomBranch: () => dispatch(actionGetAllCustomBranch()),
    getAllPortDeports: () => dispatch(actionGetAllPortDepots()),
    getPortDepotsByCustomBranch: (id) => dispatch(actionGetPortDepotsByCustomBranch(id)),
    getUnitTypeByCategory: (id) => dispatch(getAllUnitPayment(id)),
    getAllPortCategory: () => dispatch(actionGetAllPortCategory()),
    getFeeType: (id) => dispatch(getFeeType(id)),
    // change from allgoodstype to sysconsignmentgoodtype
    // getAllGoodsType: () => dispatch(actionGetAllGoodsType()),
    getConsignmentGoodsTypeById: (id) => dispatch(actionGetConsignmentGoodsTypeById(id)),
    getAllConsignmentGoodsType: () => dispatch(actionGetAllConsignmentGoodsType())
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'payBehaftForm'
  })(MyForm)
);
