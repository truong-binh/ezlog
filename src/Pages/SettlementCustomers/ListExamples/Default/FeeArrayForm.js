import React from 'react';
import { Col, FormGroup, Label, Row } from 'reactstrap';
import { required } from 'commons/ValidateType';
import { Field } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

export default function FeeArrayForm({ fields, options }) {
  return (
    <div>
      {fields.map((item, index) => {
        return (
          <Row key={index}>
            <Col>
              <FormGroup>
                {index === 0 ? <Label>Loại phí</Label> : null}
                <Field type="text" name={`${item}.FeeName`} component={renderField} readOnly></Field>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                {index === 0 ? <Label>Nhóm phí</Label> : null}
                <Field
                  type="select"
                  name={`${item}.FeeCategoryId`}
                  component={SearchableSelectInput}
                  validate={[required]}
                  options={options}
                ></Field>
              </FormGroup>
            </Col>
          </Row>
        );
      })}
    </div>
  );
}
