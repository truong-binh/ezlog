import React from 'react';
import { Card,Col, FormGroup, Label, Row } from 'reactstrap';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { maxLength,required } from 'commons/ValidateType';
import { APPLY_STATUS_SEA_NORM } from 'const/common';
import { Field } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/SeaNormManagement/style.css';
const max20 = maxLength(20);

class SingleInputUnitPrice extends React.Component {
  constructor(props) {
    super(props);
    this.state = { isDisplayCont: false };
  }

  render() {
    const { fields, label, modalStatus } = this.props;

    return (
      <Card>
        <div className="p-2">
          <Row className="pb-2">
            <Col>{label}</Col>
          </Row>
          {fields.map((unitPrice, i) => {
            return (
              <React.Fragment key={i + '' + label}>
                <Row key={i + '' + label}>
                  <Col>
                    <FormGroup>
                      <Label for="RealUnitPrice">Đơn giá thực thu (VNĐ)</Label>
                      <Field
                        name={`${unitPrice}.RealUnitPrice`}
                        type="text"
                        component={renderField}
                        validate={[max20]}
                        label="Nhập vào đơn giá thực thu"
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
                      <Label for="ContractUnitPrice">Đơn giá hợp đồng(VNĐ)</Label>
                      <Field
                        name={`${unitPrice}.ContractUnitPrice`}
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
                <Row>
                  <Col>
                    <FormGroup>
                      <Label for="ActivationDate">
                        Ngày áp dụng <span style={{ color: 'red' }}>*</span>
                      </Label>
                      <Field
                        name={`${unitPrice}.ActivationDate`}
                        type="date"
                        component={renderField}
                        validate={required}
                      />
                    </FormGroup>
                  </Col>
                  <Col>
                    <FormGroup>
                      <Label for="IsActive">Trạng thái áp dụng</Label>
                      <Field
                        type="select"
                        name={`${unitPrice}.IsActive`}
                        options={APPLY_STATUS_SEA_NORM}
                        component={SearchableSelectInput}
                        placeholder="Chọn trạng thái áp dụng"
                        disabled={modalStatus === 'edit'}
                        isClearable={false}
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </React.Fragment>
            );
          })}
        </div>
      </Card>
    );
  }
}

export default SingleInputUnitPrice;
