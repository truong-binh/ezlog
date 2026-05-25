import React from 'react';
import { Col, FormGroup, InputGroupAddon, Label, Row } from 'reactstrap';
import { required } from 'commons/ValidateType';
import { Field } from 'redux-form';
import CircleButton from 'views/CircleButton';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';
import { formatedNumber } from 'commons/formatedNumber';

export default function FiledArrayDeclarationLine({ fields, optionDeclarationFlow }) {
  const showRemoveButton = fields.length !== 1;
  const showPushButton = fields.length < 3;
  return (
    <div>
      {fields.map((item, index) => {
        return (
          <Row key={index}>
            <Col>
              <FormGroup>
                <Label>
                  Luồng tờ khai {index + 1}
                  <span style={{ color: 'red' }}> *</span>
                </Label>
                <Row>
                  <Col className="d-flex justify-content-center align-items-center" md={1}>
                    <InputGroupAddon addonType="prepend">
                      <CircleButton
                        disabled={!showRemoveButton}
                        type="button"
                        isRemoveButton
                        onClick={() => fields.remove(index)}
                      />
                    </InputGroupAddon>
                  </Col>
                  <Col>
                    <Row>
                      <Col>
                        <Field
                          type="input"
                          name={`${item}.DeclarationFlow`}
                          placeholder="Chọn luồng tờ khai"
                          options={optionDeclarationFlow}
                          component={SearchableSelectInput}
                          validate={[required]}
                        ></Field>
                      </Col>
                    </Row>
                    <Row className="mt-2">
                      <Col>
                        <FormGroup>
                          <Label>
                            Đơn giá thực thu<span style={{ color: 'red' }}>*</span>
                          </Label>
                          <Field
                            type="text"
                            name={`${item}.price`}
                            placeholder="Nhập đơn giá thực thu"
                            component={renderField}
                            normalize={(value) => formatedNumber(value)}
                            validate={[required]}
                          ></Field>
                        </FormGroup>
                      </Col>
                      <Col>
                        <FormGroup>
                          <Label>
                            Đơn giá hợp đồng <span style={{ color: 'red' }}>*</span>
                          </Label>
                          <Field
                            type="text"
                            normalize={(value) => formatedNumber(value)}
                            name={`${item}.contractPrice`}
                            placeholder="Nhập đơn giá hợp đồng"
                            component={renderField}
                            validate={[required]}
                          ></Field>
                        </FormGroup>
                      </Col>
                    </Row>
                  </Col>
                  <Col className="d-flex justify-content-center align-items-center" md={1}>
                    <InputGroupAddon addonType="prepend">
                      <CircleButton disabled={!showPushButton} type="button" onClick={() => fields.push({})} />
                    </InputGroupAddon>
                  </Col>
                </Row>
              </FormGroup>
            </Col>
          </Row>
        );
      })}
    </div>
  );
}
