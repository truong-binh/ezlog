import React from 'react';
import { connect } from 'react-redux';
import Select from 'react-select';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { getConsignmentInfoById } from 'actions';
import { formatNumberToReadableString, normalizeInputToReadableString } from 'commons/MathUtils';
import { fommatCurrency } from 'commons/ValidateEditable';
import { maxLength, maxValue } from 'commons/ValidateType';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
const max7 = maxLength(7);
const max14 = maxLength(14);
const maxValue100 = maxValue(100);
const maxValue5 = maxValue(5);
export const typePrints = [
  {
    value: 1,
    label: 'In có cước'
  },
  {
    value: 2,
    label: 'In không cước'
  }
];

class FormUpdateConsignment extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  componentWillReceiveProps(nextProps) {
    if (this.props.consignmentInfos !== nextProps.consignmentInfos) {
      const values = {
        ...nextProps.consignmentInfos,
        AcceptableWastageWeight: fommatCurrency(nextProps.consignmentInfos.AcceptableWastageWeight),
        CompensationPrice: fommatCurrency(nextProps.consignmentInfos.CompensationPrice),
        WastageCompensation: fommatCurrency(nextProps.consignmentInfos.WastageCompensation)
      };
      this.props.initialize({
        ...values
      });
    }
  }

  //   componentDidMount() {
  //     this.props
  //       .getConsignmentInfoById(this.props.consignmentId)
  //       .then((res) => {
  //         console.log(res);
  //         this.props.initialize({ ...res.value.data.data });
  //       })
  //       .catch((err) => {
  //         console.log(err);
  //       });
  //   }

  render() {
    const { submitting, handleClose, onHandleSubmitConsignment } = this.props;
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmitConsignment)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="AcceptableWastageWeight">
                {/* Số lượng hao hụt cho phép của từng xe tính theo Cân tổng hàng và xe (kg)
                <br />
                <span style={{ fontStyle: 'italic' }}> */}
                Lớn hơn 5 : tính theo hao hụt tuyệt đối giữa cân tổng hàng và xe(kg), nhỏ hoặc bằng 5: tính theo hao hụt
                (%) hao hụt lượng lái xe giao và nhận(kg)
                {/* </span>{' '}
                <span style={{ color: 'red' }}></span> */}
              </Label>
              <Field
                name="AcceptableWastageWeight"
                type="text"
                component={renderField}
                validate={[max14]}
                label="Nhập vào hao hụt cho phép"
                // normalize={(value) => {
                //   const valueWithoutComma = value.replaceAll(/(,|\D)/g, '');
                //   const number = valueWithoutComma !== '' ? parseInt(valueWithoutComma) : '';
                //   const formatedNumber = formatNumberToReadableString(number);
                //   return formatedNumber;
                // }}
                normalize={normalizeInputToReadableString}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="WastageRate">
                Tỉ lệ hao hụt cho phép tính trên Trọng lượng hàng (%) <span style={{ color: 'red' }}></span>
              </Label>
              <Field
                name="WastageRate"
                type="number"
                component={renderField}
                validate={[maxValue5]}
                label="Nhập vào tỉ lệ hao hụt"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="CompensationWeight">
                Khách hàng đồng ý bù cước (Kg) <span style={{ color: 'red' }}></span>
              </Label>
              <Field
                name="CompensationWeight"
                type="number"
                component={renderField}
                validate={[max7]}
                normalize={normalizeInputToReadableString}
                label="Nhập khối lượng bù cước"
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="ContractUnitPrice">
                Số lượng hao hụt cho phép của cả Lô hàng tính theo Cân tổng hàng và xe (kg){' '}
                <span style={{ color: 'red' }}></span>
              </Label>
              <Field
                name="WastageCompensation"
                type="text"
                component={renderField}
                validate={[max14]}
                label="Nhập hao hụt bù cước"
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
              <Label for="CompensationPrice">
                Giá đền bù rời (VNĐ/kg) <span style={{ color: 'red' }}></span>
              </Label>
              <Field
                name="CompensationPrice"
                type="text"
                component={renderField}
                validate={[max14]}
                label="Nhập vào giá đền bù rời"
                normalize={(value) => {
                  const valueWithoutComma = value.replaceAll(/(,|\D)/g, '');
                  const number = valueWithoutComma !== '' ? parseInt(valueWithoutComma) : '';
                  const formatedNumber = formatNumberToReadableString(number);
                  return formatedNumber;
                }}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ContractUnitPrice">
                VAT (%) <span style={{ color: 'red' }}></span>
              </Label>
              <Field name="Vat" type="number" component={renderField} validate={[maxValue100]} label="Nhập vào VAT %" />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="ContractUnitPrice">Chọn loại in/file pdf</Label>
              <Select
                options={typePrints}
                value={this.props?.typePrint}
                placeholder="Chọn loại in/file pdf"
                onChange={this.props.onChangeTypePrint}
              />
            </FormGroup>
          </Col>
        </Row>

        <FormGroup className="submitSection">
          <Button className="submitBtn float-right" type="submit" disabled={submitting} color="success">
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleClose()}>
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </FormGroup>
      </Form>
    );
  }
}

const mapStateToProps = (state, props) => {
  const values = {
    ...props.consignmentInfos,
    AcceptableWastageWeight: fommatCurrency(props.consignmentInfos.AcceptableWastageWeight),
    CompensationPrice: fommatCurrency(props.consignmentInfos.CompensationPrice),
    WastageCompensation: fommatCurrency(props.consignmentInfos.WastageCompensation),
    CompensationWeight: fommatCurrency(props.consignmentInfos.CompensationWeight)
  };
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...values
    },
    consignmentInfos: state.settlementFollowCustomerReducers.consignmentInfos
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getConsignmentInfoById: (id) => dispatch(getConsignmentInfoById(id))
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'formUpdateConsignment'
  })(FormUpdateConsignment)
);
