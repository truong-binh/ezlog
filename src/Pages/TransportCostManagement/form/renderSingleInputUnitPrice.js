import React from 'react';
import { Card, Col, FormGroup, Label, Row } from 'reactstrap';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { maxLength } from 'commons/ValidateType';
import { Field } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';

import 'Pages/TransportCostManagement/style.css';
const max20 = maxLength(20);

class SingleInputUnitPrice extends React.Component {
  constructor(props) {
    super(props);
    this.state = { isDisplayCont: false };
  }

  render() {
    const { fields, label } = this.props;

    return (
      <Card>
        <div className="p-2">
          <Row className="pb-2">
            <Col>{label}</Col>
          </Row>
          {fields.map((unitPrice, i) => {
            return (
              <Row key={i + '' + label}>
                <Col>
                  <FormGroup>
                    <Label for="RealTransportFeePrice">Đơn giá thanh toán (VNĐ)</Label>
                    <Field
                      name={`${unitPrice}.RealTransportFeePrice`}
                      type="text"
                      component={renderField}
                      validate={[max20]}
                      label="Nhập vào đơn giá thanh toán"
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
                    <Label for="ContractTransportFeePrice">Đơn giá hợp đồng(VNĐ)</Label>
                    <Field
                      name={`${unitPrice}.ContractTransportFeePrice`}
                      type="text"
                      component={renderField}
                      validate={[max20]}
                      label="Nhập vào đơn giá hợp đồng"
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
            );
          })}
        </div>
      </Card>
    );
  }
}

export default SingleInputUnitPrice;
