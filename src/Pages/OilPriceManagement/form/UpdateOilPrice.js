import React from 'react';
import { connect } from 'react-redux';
import { Button, Col,Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetAllOilCategory } from 'actions/oilcategory';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { checkValueSelect,maxLength, required } from 'commons/ValidateType';
import { Field, reduxForm } from 'redux-form';
import SelectInput from 'views/CustomInput/SelectInput';
import renderField from 'views/CustomInput/ValidateField';

import 'Pages/OilPriceManagement/style.css';

const max20 = maxLength(20);

class UpdateOilPriceForm extends React.Component {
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
    let isOilCategoryEmpty = nextProps.oilCategoryState?.oilCatefgory !== undefined ? false : true;

    let oilCategories = isOilCategoryEmpty ? [] : nextProps.oilCategoryState?.oilCatefgory?.data;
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
        <FormGroup>
          <Row>
            <Col>
              <FormGroup>
                <Label for="oilCategory">
                  Loại dầu <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  type="select"
                  name="OilCategoryId"
                  options={this.state.oilCategories}
                  component={SelectInput}
                  placeholder="Chọn loại dầu"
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
                  name="OilPrice"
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
          <Row>
            <Col>
              <FormGroup>
                <Label for="StartDate">
                  Ngày áp dụng<span style={{ color: 'red' }}> *</span>
                </Label>
                <Field
                  name="StartDate"
                  type="datetime-local"
                  component={renderField}
                  label="Nhập ngày áp dụng"
                  validate={[required]}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="EndDate">
                  Ngày kết thúc<span style={{ color: 'red' }}> *</span>
                </Label>
                <Field
                  name="EndDate"
                  type="datetime-local"
                  component={renderField}
                  label="Nhập ngày kết thúc"
                  validate={[required]}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="note">
                  Chức năng được sử dụng để cập nhật giá dầu cho các chuyến xe trong khoảng thời gian áp dụng
                </Label>
              </FormGroup>
            </Col>
          </Row>
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={submitting || invalid || pristine}
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Cập nhật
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
    oilCategoryState: state.oilCategoryStore,
    unitTypeState: state.unitTypeStore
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
    form: 'UpdateOilPrice'
  })(UpdateOilPriceForm)
);
