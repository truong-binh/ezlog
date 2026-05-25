import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetGoodCategory } from 'actions/customerAction';
import { actionCreateGoodsType, actionGetAllGoodsType } from 'actions/goodstype';
import { hasMaxLength, hasMaxValue, required, validateField } from 'commons/ValidateUtils';
import { BTN_SAVE_AND_CONTINUE } from 'const/common';
import { Field, reduxForm } from 'redux-form';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import CreatableSelectInput from 'views/FormComponent/CreatableSelectInput';
import renderCheckboxField from 'views/FormComponent/renderCheckboxField';
import renderField from 'views/FormComponent/renderField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/ProductManagement/style.css';

const typeCategory = [
  {
    label: 'Theo tỉ lệ %',
    value: 1
  },
  {
    label: 'Theo số CONT',
    value: 2
  }
];
class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      goodsType: [],
      isDisplayGoodName: false,
      isDisplayTestName: false,
      isDisplayCont: false,
      isCheckQuarantine: true,
      isCheckQuality: true,
      isCheckQuarantineEdit: props.defaultValue.IsQuarantine,
      isCheckQualityEdit: props.defaultValue.IsCheckQuality,
      GoodsTypeName: ''
    };
  }

  componentDidMount() {
    this.props.getAllGoodsType();
    // this.props.actionGetGoodCategory();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isEmpty = nextProps.pritateState.goodsType !== undefined ? false : true;

    let goodsType = isEmpty ? [] : nextProps.pritateState.goodsType.data;
    goodsType.map((e) => {
      e.value = e.Id;
      e.label = e.Type;
      return e;
    });

    // // update state
    this.setState({
      goodsType: goodsType
    });
  }

  changeGoodCategory = (item) => {
    if (item) {
      this.setState({ isDisplayGoodName: true });
    } else {
      this.setState({ isDisplayGoodName: false });
    }
  };

  changeRatio = (item) => {
    if (item) {
      if (item.value === 1) {
        this.setState({ isDisplayTestName: true, isDisplayCont: false });
        this.props.change('ContQuality', null);
      } else {
        this.setState({ isDisplayTestName: false, isDisplayCont: true });
        this.props.change('Ratio', null);
      }
    } else {
      return;
    }
  };

  changeQuarantine = (e) => {
    this.setState({ isCheckQuarantine: !this.state.isCheckQuarantine });
  };

  changeQuality = (e) => {
    this.setState({ isCheckQuality: !this.state.isCheckQuality });
  };

  changeQuarantineEdit = (e) => {
    this.setState({ isCheckQuarantineEdit: !this.state.isCheckQuarantineEdit });
  };

  changeQualityEdit = (e) => {
    this.setState({ isCheckQualityEdit: !this.state.isCheckQualityEdit });
  };
  setModalVisible = (value) => {
    this.props.actionCreateGoodsType({ GoodsCategoryName: value }).then(() => {
      const id = this.props?.goods?.data?.find((item) => item.GoodsCategoryName === value);
      console.log(id);
      if (id && id.Id !== undefined) this.props.change('GoodsCategoryId', id.Id);
      this.props.getGoodsCategory();
    });
  };

  render() {
    const { pristine, submitting, invalid, handleCloseModal, onHandleSubmit, goods, defaultValue, modalStatus } =
      this.props;
    let goodData =
      goods && goods.data
        ? goods.data.map((el) => ({
            label: el.GoodsCategoryName,
            value: el.Id
          }))
        : [];
    let isRatioQuantityId = modalStatus === 'edit' ? defaultValue.RatioQuantityId : null;
    let isHasGoodNameEdit = modalStatus === 'edit' ? (defaultValue.GoodsName !== null ? true : false) : false;
    let isHasRatioEdit = modalStatus === 'edit' && defaultValue.RatioQuantityId === 1 ? true : false;
    let isHasContQuantityEdit = modalStatus === 'edit' && defaultValue.RatioQuantityId === 2 ? true : false;

    return (
      <OverlayWrapper active={this.props.loading}>
        <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
          <FormGroup>
            <Label for="exampleEmail">
              Loại hàng hóa <span className="text-danger">*</span>
            </Label>
            <Field
              type="select"
              name="GoodsCategoryId"
              defaultValue="city"
              options={goodData}
              component={CreatableSelectInput}
              placeholder="Chọn loại hàng hóa"
              onChange={this.changeGoodCategory}
              onCreateOption={(value) => this.setModalVisible(value)}
            ></Field>
          </FormGroup>
          <Row>
            {this.state.isDisplayGoodName || isHasGoodNameEdit ? (
              <Col>
                <FormGroup>
                  <Label for="GoodsName101">
                    Tên hàng hóa <span style={{ color: 'red' }}>*</span>
                  </Label>
                  <Field name="GoodsName" type="text" component={renderField} label="Nhập tên hàng hóa" />
                </FormGroup>
              </Col>
            ) : null}
          </Row>
          <Row form>
            <Col>
              <FormGroup>
                <Label for="IsQuarantine"></Label>
                <Field
                  idName="test1"
                  name="IsQuarantine"
                  component={renderCheckboxField}
                  className="ml-2"
                  label="Kiểm dịch động thực vật"
                  // value={this.state.isCheckQuarantine}
                  // defaultChecked={this.state.isCheckQuarantine}
                  onChange={(e) => this.changeQuarantine(e)}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="IsCheckQuality"></Label>
                <Field
                  idName="test4"
                  name="IsCheckQuality"
                  component={renderCheckboxField}
                  className="ml-2"
                  label="Kiểm tra chất lượng"
                  checked={this.state.isCheckQuality ? true : false}
                  //   defaultChecked={this.state.isCheckQuality}
                  onChange={(e) => this.changeQuality(e)}
                />
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="exampleEmail">Tỉ lệ kiểm</Label>
            <Field
              type="select"
              name="RatioQuantityId"
              defaultValue=""
              options={typeCategory}
              component={SearchableSelectInput}
              placeholder="Chọn hình thức tỉ lệ kiểm"
              onChange={this.changeRatio}
              isDisable={isRatioQuantityId !== null ? true : false}
            ></Field>
          </FormGroup>
          <Row>
            {this.state.isDisplayTestName || isHasRatioEdit ? (
              <Col>
                <FormGroup>
                  <Label for="GoodsName101">Nhập tỉ lệ kiểm</Label>
                  <Field name="Ratio" type="number" component={renderField} label="Nhập tỉ lệ kiểm" />
                </FormGroup>
              </Col>
            ) : null}
          </Row>
          <Row>
            {this.state.isDisplayCont || isHasContQuantityEdit ? (
              <Col>
                <FormGroup>
                  <Label for="ContQuantity">Nhập số lượng CONT</Label>
                  <Field
                    name="ContQuantity"
                    type="number"
                    component={renderField}
                    label="Nhập số lượng CONT"
                    // validate={[required]}
                  />
                </FormGroup>
              </Col>
            ) : null}
          </Row>
          <FormGroup>
            <Label for="Note">Ghi chú</Label>
            <Field name="Note" type="textarea" component={renderField} label="Nhập ghi chú" />
          </FormGroup>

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
              disabled={submitting || pristine || invalid}
              color="success"
              onClick={this.props.handleSubmit((value) =>
                this.props.onHandleSubmit({ ...value, BTN_SAVE_AND_CONTINUE })
              )}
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
  let { modalStatus } = props;
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      IsQuarantine: modalStatus === 'edit' ? props.defaultValue.IsQuarantine : true,
      IsCheckQuality: modalStatus === 'edit' ? props.defaultValue.IsCheckQuality : true
    },
    pritateState: state.goodsTypeStore,
    goods: state.customerStore.goods,
    loading: state.goodsTypeStore.isLoading
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllGoodsType: () => dispatch(actionGetAllGoodsType()),
    actionGetGoodCategory: () => dispatch(actionGetGoodCategory()),
    actionCreateGoodsType: (params) => dispatch(actionCreateGoodsType(params))
  };
};

function validate(values) {
  const errors = {};
  // check UserName
  validateField(values, 'GoodsName', [required('Tên hàng'), hasMaxLength('Tên hàng', 100)], errors);

  validateField(values, 'Note', [hasMaxLength('Ghi chú', 250)], errors);
  validateField(
    values,
    'Ratio',
    [required('Tỉ lệ kiểm'), hasMaxLength('Tỉ lệ kiểm', 3), hasMaxValue('Tỉ lệ kiểm', 100)],
    errors
  );
  validateField(values, 'ContQuantity', [required('Số lượng CONT')], errors);
  return errors;
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'routerManagement',
    validate
  })(MyForm)
);
