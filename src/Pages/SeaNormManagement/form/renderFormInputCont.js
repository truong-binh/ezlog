import React from 'react';
import { Card, Col, FormGroup, Label, Row } from 'reactstrap';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { maxLength, required } from 'commons/ValidateType';
import { APPLY_STATUS_SEA_NORM } from 'const/common';
import { Field } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/SeaNormManagement/style.css';

const max20 = maxLength(20);
class FormInputCont extends React.Component {
  constructor(props) {
    super(props);
    this.state = { isDisplayCont: false };
  }

  render() {
    const { fields, label, listContCategory, modalStatus, validateCont } = this.props;
    return (
      <Card>
        <div className="p-2">
          <Row className="pb-2">
            <Col>{label}</Col>
          </Row>
          {fields.map((field, i) => {
            const isRequired = validateCont[i].isRequired;
            return (
              <React.Fragment key={i}>
                <Row>
                  <Col>
                    <FormGroup>
                      <Label for="ContCategoryId">Loại Cont</Label>
                      <Field
                        type="select"
                        name={`${field}.ContCategoryId`}
                        defaultValue="ContCategoryId"
                        options={listContCategory.map((e) => {
                          return {
                            value: e.Id,
                            label: e.Abbr,
                            UnitId: e.UnitId
                          };
                        })}
                        component={SearchableSelectInput}
                        // validate={checkValueSelect}
                        placeholder="Chọn loại Cont"
                      ></Field>
                    </FormGroup>
                  </Col>
                  {/* <Col md={6}>
                    <FormGroup>
                      <Label for="ContCategoryId2">Loại Cont 2</Label>
                      <Field
                        type="select"
                        name={`${field}.ContCategoryId2`}
                        defaultValue="ContCategoryId2"
                        options={listContCategory.map((e) => {
                          return {
                            value: e.Id,
                            label: e.Abbr,
                            UnitId: e.UnitId
                          };
                        })}
                        component={SearchableSelectInput}
                        placeholder="Chọn loại Cont 2"
                        disabled={!isRequired}
                      ></Field>
                    </FormGroup>
                  </Col> */}
                </Row>
                <Row>
                  <Col>
                    <FormGroup>
                      <Label for="RealUnitPrice">
                        Đơn giá thực thu (VNĐ) {isRequired ? <span style={{ color: 'red' }}>*</span> : ''}
                      </Label>
                      <Field
                        name={`${field}.RealUnitPrice`}
                        type="text"
                        component={renderField}
                        validate={[isRequired ? required : max20, max20]}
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
                      <Label for="ContractUnitPrice">
                        Đơn giá hợp đồng(VNĐ) {isRequired ? <span style={{ color: 'red' }}>*</span> : ''}
                      </Label>
                      <Field
                        name={`${field}.ContractUnitPrice`}
                        type="text"
                        component={renderField}
                        validate={[isRequired ? required : max20, max20]}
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
                      <Field name={`${field}.ActivationDate`} type="date" component={renderField} validate={required} />
                    </FormGroup>
                  </Col>
                  <Col>
                    <FormGroup>
                      <Label for="IsActive">Trạng thái áp dụng</Label>
                      <Field
                        type="select"
                        name={`${field}.IsActive`}
                        options={APPLY_STATUS_SEA_NORM}
                        component={SearchableSelectInput}
                        placeholder="Chọn trạng thái áp dụng"
                        disabled={modalStatus === 'edit'}
                        isClearable={false}
                      />
                    </FormGroup>
                  </Col>
                </Row>
                {modalStatus !== 'edit' ? (
                  <Row>
                    <Col>
                      <div className="float-right">
                        <span>
                          {i === 0 ? (
                            <i
                              className="fa fa-plus-circle text-success icon-cont"
                              style={{ fontSize: '16px' }}
                              onClick={() => fields.push()}
                            ></i>
                          ) : (
                            <i
                              className="fa fa-minus text-success icon-cont"
                              style={{ fontSize: '16px' }}
                              onClick={() => fields.remove(i)}
                            ></i>
                          )}
                        </span>
                      </div>
                    </Col>
                  </Row>
                ) : (
                  <Row>
                    <Col>
                      <div className="float-right">
                        <span>
                          <i
                            className="fa fa-minus text-success icon-cont"
                            style={{ fontSize: '16px' }}
                            onClick={() => {
                              this.props.onClickDeleteCont(fields.get(i));
                              fields.remove(i);
                            }}
                          ></i>
                        </span>
                      </div>
                    </Col>
                  </Row>
                )}

                <hr />
              </React.Fragment>
            );
          })}
        </div>
      </Card>
    );
  }
}

export default FormInputCont;
