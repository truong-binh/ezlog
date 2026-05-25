import React, { Fragment } from 'react';
import { Col, FormGroup, Label, Row } from 'reactstrap';
import { checkContNo } from 'commons/ValidateType';
import { Field } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

class ContainerGroup extends React.PureComponent {
  render() {
    const { fields, formData, contCategories } = this.props;

    return (
      <>
        {fields?.map((item, index) => {
          return (
            <Fragment key={index}>
              <Row form>
                <Col>
                  <FormGroup>
                    <Label for="ContCategoryId">Loại cont</Label>
                    <Field
                      name={`${item}.ContCategoryId`}
                      component={SearchableSelectInput}
                      options={contCategories}
                      placeholder="Chọn loại cont"
                    />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="ContSerialNo">Số Cont</Label>
                    <Field
                      name={`${item}.ContSerialNo`}
                      component={renderField}
                      type="text"
                      placeholder="Nhập số Cont"
                      validate={[checkContNo]}
                    />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="SealNo">SealNo</Label>
                    <Field name={`${item}.SealNo`} component={renderField} type="text" placeholder="Nhập SealNo" />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="BillBookingNo">Số BillBookingNo</Label>
                    <Field
                      name={`${item}.BillBookingNo`}
                      component={renderField}
                      type="text"
                      placeholder="Nhập BillBookingNo"
                    />
                  </FormGroup>
                </Col>
              </Row>
            </Fragment>
          );
        })}
      </>
    );
  }
}

export default ContainerGroup;
