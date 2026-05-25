import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { getMiningChilds, getMiningParents } from 'actions';
import { formatedNumber } from 'commons/formatedNumber';
import { maxLength, required } from 'commons/ValidateType';
import { MINING_YARD_REPORT_PARENTID } from 'const/common';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/Report/BussinessResultReport/style.css';

const TITLEHEADER = [
  {
    value: '1',
    label: 'Doanh thu'
  },
  {
    value: '2',
    label: 'Chi phí'
  }
];

const INDEX_TITLE = [
  {
    value: 'B1',
    label: 'B1'
  },
  {
    value: 'B2',
    label: 'B2'
  },
  {
    value: 'C',
    label: 'C'
  },
  {
    value: 'D',
    label: 'D'
  },
  {
    value: 'E',
    label: 'E'
  },
  {
    value: 'F',
    label: 'F'
  }
];

const max100 = maxLength(100);
const max250 = maxLength(250);
class FormAddMinningYardReport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  componentDidMount() {
    this.props.getMiningParents(MINING_YARD_REPORT_PARENTID);
  }

  render() {
    const { pristine, invalid, submitting, handleCloseModal, onClickBtnSaveMinningYarData } = this.props;
    return (
      <Form onSubmit={this.props.handleSubmit(onClickBtnSaveMinningYarData)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="CityId1">
                Tiêu đề <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="CityId"
                defaultValue="CityId"
                options={TITLEHEADER}
                component={SearchableSelectInput}
                placeholder="Chọn tiêu đề"
                onChange={this.changeParents}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="CityId1">
                Chỉ mục <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="CityId1"
                defaultValue="CityId"
                options={INDEX_TITLE}
                component={SearchableSelectInput}
                validate={[max100, required]}
                placeholder="Chọn tiêu đề"
                // onChange={this.changeCity}
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="FirstName">
                Tên phí {''}
                <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                name="FeeName"
                type="text"
                validate={[max100, required]}
                component={renderField}
                label="Nhập vào tên phí"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="FirstName">Sản lượng</Label>
              <Field
                name="Quantity"
                type="number"
                // validate={[max100, required]}
                component={renderField}
                label="Nhập vào sản lượng"
                normalize={(value) => formatedNumber(value)}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="FirstName">Đơn giá (VNĐ)</Label>
              <Field
                name="UnitPrice"
                type="text"
                // validate={[max100, required]}
                component={renderField}
                label="Nhập vào đơn giá"
                normalize={(value) => formatedNumber(value)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="FirstName">
                Thành tiền (VNĐ){''}
                <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                name="TotalAmount"
                type="text"
                validate={[max100, required]}
                component={renderField}
                label="Nhập vào thành tiền"
                normalize={(value) => formatedNumber(value)}
              />
            </FormGroup>
          </Col>
        </Row>

        <FormGroup>
          <Label for="Note">Ghi chú</Label>
          <Field name="Note" type="textarea" validate={max250} component={renderField} label="Nhập vào ghi chú" />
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
    ...state,
    form: undefined,
    initialValues: {
      ...props.defaultValue
    },
    miningParentItems: state.businessResultReportStore.miningParentItems,
    miningChildItems: state.businessResultReportStore.miningChildItems,
    loading: state.businessResultReportStore.loading
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getMiningParents: () => {
      dispatch(getMiningParents());
    },
    getMiningChilds: () => {
      dispatch(getMiningChilds());
    }
    // getDistrict: (id) => {
    //   dispatch(getDistrict(id));
    // },
    // getSubDistrictByDistrict: (id) => {
    //   dispatch(getSubDistrictByDistrict(id));
    // }
  };
};

function validate(values) {
  // console.log('validate START', values);
  const errors = {};
  // Check PhoneNumber
  //   validateField(
  //     values,
  //     'PhoneNumber',
  //     [hasMaxLength('Số điện thoại', 50), validatePhoneNumbers('Số điện thoại', 50)],
  //     errors
  //   );

  return errors;
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'formAddMinningYardReportData',
    validate
  })(FormAddMinningYardReport)
);
