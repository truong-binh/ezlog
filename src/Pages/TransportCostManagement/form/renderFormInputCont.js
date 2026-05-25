import React from 'react';
import { Card, Col, FormGroup, Label, Row } from 'reactstrap';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { isNullOrEmpty } from 'commons/utils';
import { maxLength, required } from 'commons/ValidateType';
import { CONT_UNIT_ID } from 'const/common';
import { Field } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/TransportCostManagement/style.css';

const max20 = maxLength(20);

class FormInputCont extends React.Component {
  constructor(props) {
    super(props);
    this.state = { isDisplayCont: false };
  }

  deleteIds = (i) => {
    const { initConts, deleteIds } = this.props.formData;
    deleteIds.push(initConts[i]?.Id);
    this.props.onChangeFormValue(`deleteIds`, deleteIds);
    this.props.fields.remove(i);
  };

  render() {
    const { fields, label, listContCategory, modalStatus, validateCont, formData } = this.props;
    function getUnitId(value) {
      if (isNullOrEmpty(value)) return null;
      let result = value;
      if (typeof value === 'object') {
        result = value.UnitId;
      }
      return result;
    }

    const getListNameCont = (formData) => {
      const listNameCont = [];
      const listNameCont20 = [];

      (formData?.initConts ?? []).forEach((item) => {
        const checkCont = [getUnitId(item?.ContCategoryId1 ?? null), getUnitId(item?.ContCategoryId2 ?? null)];
        listNameCont.push(checkCont[0]);
        listNameCont20.push(checkCont[1]);
      });

      return { listNameCont, listNameCont20 };
    };

    return (
      <Card>
        <div className="p-2">
          <Row className="pb-2">
            <Col>{label}</Col>
          </Row>
          {fields.map((field, i) => {
            const isRequired = validateCont[i].isRequired;
            const { listNameCont, listNameCont20 } = getListNameCont(formData);
            const checkCont40 = [CONT_UNIT_ID.CONT_40].includes(listNameCont[i]);
            const checkCont20 = [CONT_UNIT_ID.CONT_20].includes(listNameCont20[i]);
            return (
              <React.Fragment key={i}>
                <Row>
                  <Col md={6}>
                    <FormGroup>
                      <Label for="ContCategoryId1">Loại Cont 1</Label>
                      <Field
                        type="select"
                        name={`${field}.ContCategoryId1`}
                        defaultValue="ContCategoryId1"
                        options={listContCategory.map((e) => {
                          return {
                            value: e.Id,
                            label: e.Abbr,
                            UnitId: e.UnitId,
                            isDisabled: checkCont20 ? e.UnitId === CONT_UNIT_ID.CONT_40 : false
                          };
                        })}
                        component={SearchableSelectInput}
                        // validate={checkValueSelect}
                        placeholder="Chọn loại Cont 1"
                        onChange={(e) => {
                          //change value of ContCategoryId2 when user clear value of ContCategoryId1
                          this.props.onChangeFormValue(`${field}.ContCategoryId2`, null);
                        }}
                      ></Field>
                    </FormGroup>
                  </Col>
                  <Col md={6}>
                    <FormGroup>
                      <Label for="ContCategoryId2">Loại Cont 2</Label>
                      <Field
                        type="select"
                        name={`${field}.ContCategoryId2`}
                        defaultValue="ContCategoryId2"
                        //options when user select Cont 20 only show UnitIt=6
                        options={listContCategory.map((e) => {
                          return {
                            value: e.Id,
                            label: e.Abbr,
                            UnitId: e.UnitId,
                            isDisabled: e.UnitId === CONT_UNIT_ID.CONT_40
                          };
                        })}
                        component={SearchableSelectInput}
                        placeholder="Chọn loại Cont 2"
                        //check every time user select Cont 20
                        disabled={!isRequired || checkCont40}
                      ></Field>
                    </FormGroup>
                  </Col>
                </Row>
                <Row>
                  <Col>
                    <FormGroup>
                      <Label for="RealTransportFeePrice">
                        Đơn giá thanh toán (VNĐ) {isRequired ? <span style={{ color: 'red' }}>*</span> : ''}
                      </Label>
                      <Field
                        name={`${field}.RealTransportFeePrice`}
                        type="text"
                        component={renderField}
                        validate={[isRequired ? required : max20, max20]}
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
                      <Label for="ContractTransportFeePrice">
                        Đơn giá hợp đồng(VNĐ) {isRequired ? <span style={{ color: 'red' }}>*</span> : ''}
                      </Label>
                      <Field
                        name={`${field}.ContractTransportFeePrice`}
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
                {modalStatus ? (
                  <Row>
                    <Col>
                      <div className="float-right">
                        <span>
                          {i === 0 ? (
                            <i
                              className="fa fa-plus-circle text-success icon-cont"
                              style={{ fontSize: '16px' }}
                              onClick={() => fields.push(modalStatus === 'edit' ? { Id: null } : {})}
                            ></i>
                          ) : (
                            <i
                              className="fa fa-minus text-success icon-cont"
                              style={{ fontSize: '16px' }}
                              onClick={() => this.deleteIds(i)}
                            ></i>
                          )}
                        </span>
                      </div>
                    </Col>
                  </Row>
                ) : null}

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
