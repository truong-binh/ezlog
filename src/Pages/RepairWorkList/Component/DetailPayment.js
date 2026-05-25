import React from 'react';
import { Col, FormGroup, InputGroupAddon, Label, Row } from 'reactstrap';
import { formatedNumber } from 'commons/formatedNumber';
import { required } from 'commons/ValidateType';
import { Field } from 'redux-form';
import CircleButton from 'views/CircleButton';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

export default function DetailPayment({ fields, repairPlaces = [] }) {
  const showRemoveButton = fields.length !== 1;

  return (
    <div>
      {fields.map((item, index) => {
        const showPushButton = fields.length - 1 === index;
        return (
          <Row key={index}>
            <Col>
              <FormGroup>
                <Label>
                  Nơi sửa chữa{index + 1}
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
                          name={`${item}.RepairPlaceId`}
                          placeholder="Nơi sửa chữa"
                          options={repairPlaces}
                          component={SearchableSelectInput}
                          validate={[required]}
                        ></Field>
                      </Col>
                    </Row>
                    <Row className="mt-2">
                      <Col>
                        <FormGroup>
                          <Label>Nội dung sửa</Label>
                          <Field
                            type="textarea"
                            name={`${item}.RepairingContent`}
                            component={renderField}
                            rows={3}
                          ></Field>
                        </FormGroup>
                      </Col>
                      <Col>
                        <FormGroup>
                          <Label>Ghi chú</Label>
                          <Field type="textarea" name={`${item}.Note`} component={renderField} rows={3}></Field>
                        </FormGroup>
                      </Col>
                    </Row>
                  </Col>
                  <Col className="d-flex justify-content-center align-items-center" md={1}>
                    {showPushButton ? (
                      <InputGroupAddon addonType="prepend">
                        <CircleButton type="button" onClick={() => fields.push({})} />
                      </InputGroupAddon>
                    ) : null}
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
