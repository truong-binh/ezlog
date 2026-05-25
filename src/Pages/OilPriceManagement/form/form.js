import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetAllOilCategory } from 'actions/oilcategory';
import { normalizeInputToReadableString } from 'commons/MathUtils';
import { checkValueSelect, maxLength, required } from 'commons/ValidateType';
import { BTN_SAVE_AND_CONTINUE } from 'const/common';
import { Field, reduxForm } from 'redux-form';
import SelectInput from 'views/CustomInput/SelectInput';
import renderField from 'views/CustomInput/ValidateField';

import 'Pages/OilPriceManagement/style.css';

const max20 = maxLength(20);
const max250 = maxLength(250);
const STATUS_TYPE = [
  {
    value: '1',
    label: 'Áp dụng'
  },
  {
    value: '2',
    label: 'Hết hạn'
  }
];

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      oilCategories: []
    };
  }

  componentDidMount() {
    this.props.getAllOilCategory();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isOilCategoryEmpty = nextProps.oilCategoryState.oilCatefgory !== undefined ? false : true;

    let oilCategories = isOilCategoryEmpty ? [] : nextProps.oilCategoryState.oilCatefgory.data;
    oilCategories.map((e) => {
      e.value = e.Id;
      e.label = e.OilCategoryName;
      return e;
    });

    // update state
    this.setState({
      oilCategories: oilCategories
    });
  }

  render() {
    const { submitting, handleCloseModal, onHandleSubmit, pristine, invalid } = this.props;
    // let unitType = this.props.unitType.data;
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="oilCategory">
                Loại dầu <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="OilCategoryId"
                defaultValue="OilCategoryId"
                options={this.state.oilCategories}
                component={SelectInput}
                placeholder="Chọn đơn loại dầu"
                validate={[checkValueSelect]}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="price">
                Đơn giá (VNĐ/Lít) <span style={{ color: 'red' }}> *</span>
              </Label>
              <Field
                name="UnitPrice"
                defaultValue="UnitPrice"
                type="text"
                component={renderField}
                label="Nhập đơn giá"
                validate={[required, max20]}
                normalize={(value) => normalizeInputToReadableString(value)}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="status">
                Trạng thái<span style={{ color: 'red' }}> *</span>
              </Label>
              <Field
                type="select"
                name="StatusId"
                defaultValue="StatusId"
                options={STATUS_TYPE}
                component={SelectInput}
                placeholder="Chọn trạng thái"
                validate={[checkValueSelect]}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="applyDate">
                Ngày áp dụng<span style={{ color: 'red' }}> *</span>
              </Label>
              <Field
                name="EffectiveDate"
                // value="2020-10-11"
                // value={this.props.activeDate === undefined ? "" : this.props.activeDate.slice(0,10)}
                type="datetime-local"
                component={renderField}
                label="Nhập ngày áp dụng"
                validate={[required]}
              />
            </FormGroup>
          </Col>
        </Row>

        <Row>
          <Col>
            <FormGroup>
              <Label for="Note">Ghi chú</Label>
              <Field name="Note" type="textarea" component={renderField} label="Nhập ghi chú" validate={[max250]} />
            </FormGroup>
          </Col>
        </Row>

        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={submitting || invalid || pristine}
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button
            className="submitBtn float-right"
            disabled={submitting || invalid || pristine}
            color="success"
            onClick={this.props.handleSubmit((value) => this.props.onHandleSubmit({ ...value, BTN_SAVE_AND_CONTINUE }))}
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
      ...props.defaultValue,
      EffectiveDate:
        props.defaultValue === undefined || props.defaultValue.EffectiveDate === undefined
          ? ''
          : props.defaultValue.EffectiveDate
    },
    oilCategoryState: state.oilCategoryStore,
    unitTypeState: state.unitTypeStore,
    allSettingInfos: state.settingInfoStore.dataSettings
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllOilCategory: () => dispatch(actionGetAllOilCategory())
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'depositShellManagement'
  })(MyForm)
);
