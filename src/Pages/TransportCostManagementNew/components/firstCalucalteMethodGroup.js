import React, { Fragment } from 'react';
import {
  Card,
  CardBody,
  Col /* , FormGroup */,
  FormGroup,
  Label /*InputGroup, InputGroupAddon*/,
  Row
} from 'reactstrap';
import { normalizeInputToReadableString, normalizeInputToReadableStringRound } from 'commons/MathUtils';
import { getValue } from 'commons/SelectUtils';
import {
  checkValueSelect,
  maxLength,
  maxValue,
  // checkValueSelect,
  // required,
  minValue,
  required
} from 'commons/ValidateType';
import { Field } from 'redux-form';
import CircleButton from 'views/CircleButton';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/TransportCostManagementNew/styles/style.css';
const minValue0 = minValue(0);
const requireInput = required();
const maxValue100 = maxValue(100);
const maxLength5 = maxLength(5);
const maxLength7 = maxLength(7);
const maxLength14 = maxLength(14);
const maxLength4 = maxLength(4);
const maxLength6 = maxLength(6);
const normalizeInputToReadableStringRound1 = normalizeInputToReadableStringRound(1);
export const checkToDistance = (values) => (ToDistance) => {
  const form = values;
  const value = ToDistance;
};

class FirstNorm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      addCount: 0
    };
  }

  onRemoveField(fields, index) {
    fields.remove(index);
    this.props.onRemoveField();
    const addCount = this.state.addCount - 1;
    this.setState({ addCount: addCount });
  }

  render() {
    const { fields, selectedRouteValues, formData } = this.props;
    const lengthField = fields.length;
    const alignmentCols = [5, 1, 4, 1, 1];
    const isEdit = formData?.Id;
    return (
      <>
        <Card className="card-border-style">
          <CardBody className="card-color card-cover">
            <span className="label-card">
              <b>Thông tin định mức cước</b>
            </span>
            {fields?.map((item, index) => {
              const showRemoveButton = index === lengthField - 1 && index !== 0;
              const itemNorm = this.props.formData.ListNorm[index];
              const CalculatingType = getValue(this.props.formData.CalculatingTypeId);
              const showAddButton = index === lengthField - 1 && CalculatingType === 1;
              return (
                <Fragment key={index}>
                  <Row form>
                    {CalculatingType === 1 ? (
                      <>
                        <Col>
                          <FormGroup>
                            <Label>
                              Từ km <span className="text-danger"> * </span>
                            </Label>
                            <Field
                              name={`${item}.FromDistance`}
                              type="text"
                              component={renderField}
                              normalize={normalizeInputToReadableString}
                              label="Nhập từ km"
                              validate={[required, maxLength5]}
                            />
                          </FormGroup>
                        </Col>
                        <Col>
                          <FormGroup>
                            <Label>Đến km</Label>
                            <Field
                              name={`${item}.ToDistance`}
                              type="text"
                              component={renderField}
                              normalize={normalizeInputToReadableString}
                              label="Nhập đến km"
                              validate={[maxLength5]}
                              onChange={(e) => this.props.changeDistanceNormal(e, item, index)}
                            />
                          </FormGroup>
                        </Col>
                      </>
                    ) : null}
                    {CalculatingType !== 5 ? (
                      <Col>
                        <FormGroup>
                          <Label>Đơn giá</Label>
                          <Field
                            name={`${item}.Max`}
                            type="text"
                            component={renderField}
                            normalize={normalizeInputToReadableString}
                            label=" Nhập đơn giá"
                            validate={[maxLength14]}
                          />
                        </FormGroup>
                      </Col>
                    ) : null}
                    <Col>
                      <FormGroup>
                        <Label>Giá cước {CalculatingType !== 5 ? 'tối thiểu' : ''}</Label>
                        <Field
                          name={`${item}.MinTransportFee`}
                          type="text"
                          component={renderField}
                          normalize={normalizeInputToReadableString}
                          label={'Nhập giá cước' + (CalculatingType !== 5 ? 'tối thiểu' : '')}
                          validate={[maxLength14]}
                        />
                      </FormGroup>
                    </Col>
                    {CalculatingType === 5 ? (
                      <Col>
                        <FormGroup>
                          <Label>
                            Điểm đến <span className="text-danger"> * </span>
                          </Label>
                          <Field
                            name={`${item}.DestinationId`}
                            type="select"
                            component={SearchableSelectInput}
                            validate={checkValueSelect}
                            options={this.props.allAddresses}
                            placeholder="Chọn điểm đến"
                          />
                        </FormGroup>
                      </Col>
                    ) : null}
                  </Row>
                  <Row className="float-right" style={{ display: 'inline-flex' }}>
                    {showRemoveButton && (
                      <CircleButton
                        //   disabled={isApproved}
                        type="button"
                        isRemoveButton
                        onClick={() => this.props.onRemoveField(index)}
                      />
                    )}
                    {showAddButton && (
                      <CircleButton
                        type="button"
                        onClick={() => this.props.onAddNewField(index, { FromDistance: itemNorm.ToDistance })}
                        // disabled={isApproved}
                        disabled={!itemNorm?.ToDistance}
                      />
                    )}
                  </Row>
                </Fragment>
              );
            })}
          </CardBody>
        </Card>
      </>
    );
  }
}

export default FirstNorm;
