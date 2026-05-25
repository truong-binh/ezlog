import React, { Fragment } from 'react';
import {
    Card,
    CardBody,
    Col /* , FormGroup */,
    FormGroup,
    Label /*InputGroup, InputGroupAddon*/,
    Row
} from 'reactstrap';
import {
    normalizeInputToReadableString, numberOf
} from 'commons/MathUtils';
import { getValue } from 'commons/SelectUtils';
import {
    maxLength, required
} from 'commons/ValidateType';
import { Field, FieldArray } from 'redux-form';
import CircleButton from 'views/CircleButton';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/TransportCostManagementNew/styles/style.css';

const maxLength5 = maxLength(5);
const maxLength14 = maxLength(14);


class StepNorm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      addCount: 0,
      showForm: true
    };
  }

  onRemoveField(fields, index) {
    fields.remove(index);
    this.props.onRemoveField();
    const addCount = this.state.addCount - 1;
    this.setState({ addCount: addCount });
  }
  showCard = () => {
    this.setState({ showForm: !this.state.showForm });
  };

  render() {
    const { fields, formData, fieldName } = this.props;
    const lengthField = fields.length;
    // const alignmentCols = [5, 1, 4, 1, 1];
    // const isEdit = formData?.Id;
    return (
      <>
        <Card className="card-border-style">
          <CardBody className="card-color card-cover">
            <span className="label-card" onClick={this.showCard}>
              <b>
                {this.props?.label || null}{' '}
                {this.state.showForm ? <i className="fas fa-angle-down"></i> : <i className="fas fa-angle-up"></i>}
              </b>
            </span>
            {this.state.showForm ? (
              <>
                {fields?.map((item, index) => {
                  const showRemoveButton = index === lengthField - 1 && index !== 0;
                  const itemNorm = this.props.listData[index];
                  const list = this.props.formData[fieldName];
                  const CalculatingType = getValue(this.props.formData.CalculatingTypeId);
                  const showAddButton =
                    (this.props.showAddButton !== undefined ? showAddButton : true) && index === lengthField - 1;
                  const info = {
                    field: this.props.fieldName,
                    indexParent: index
                  };
                  return (
                    <Fragment key={index}>
                      <Row form>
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
                              onChange={(e) => this.props.changeToDistanceStepNorm(e, fieldName, index)}
                            />
                          </FormGroup>
                        </Col>
                        <Col>
                          <FormGroup>
                            <Label>Giá cước tối thiểu</Label>
                            <Field
                              name={`${item}.MinTransportFee`}
                              type="text"
                              component={renderField}
                              normalize={normalizeInputToReadableString}
                              label={'Nhập giá cước' + (CalculatingType !== 5 ? 'tối thiểu' : null)}
                              validate={[maxLength14]}
                            />
                          </FormGroup>
                        </Col>
                      </Row>

                      <FieldArray
                        name={`${item}.KmsNorm`}
                        component={StepNormKm}
                        // Customer={Suppliers}
                        onRemoveField={this.props.onRemoveFieldKm}
                        listData={list}
                        itemParent={itemNorm}
                        formData={this.props.formData}
                        Kms={this.props.Kms}
                        fieldParent={info}
                        fieldName1={fieldName}
                        fieldName2="KmsNorm"
                        indexParent={index}
                        onAddNewFieldByKm={this.props.onAddNewFieldByKm}
                      ></FieldArray>

                      <Row className="float-right" style={{ display: 'inline-flex' }}>
                        {showRemoveButton && (
                          <CircleButton
                            //   disabled={isApproved}
                            type="button"
                            isRemoveButton
                            onClick={() => this.props.onRemoveFieldByType(index)}
                          />
                        )}
                        {showAddButton && (
                          <CircleButton
                            type="button"
                            onClick={() =>
                              this.props.onAddNewFieldByType(this.props.fieldName, {
                                FromDistance: itemNorm.ToDistance,
                                KmsNorm: [{}]
                              })
                            }
                            // disabled={isApproved}
                            disabled={!itemNorm?.ToDistance}
                          />
                        )}
                      </Row>
                    </Fragment>
                  );
                })}
              </>
            ) : null}
          </CardBody>
        </Card>
      </>
    );
  }
}

export default StepNorm;

class StepNormKm extends React.Component {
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
    const { fields, formData, listData, Kms, indexParent } = this.props;
    const lengthField = fields.length;
    // const alignmentCols = [5, 1, 4, 1, 1];
    // const isEdit = formData?.Id;
    // const listNorms = formData[fieldName1]
    // const itemList = listNorms[index]
    // const itemKm = itemList[fieldName2]
    return (
      <>
        <CardBody className="card-inner">
          {fields?.map((item, index) => {
            const showRemoveButton = index === lengthField - 1 && index !== 0;
            const itemNorm = listData[indexParent] && listData[indexParent] ? listData[indexParent] : {};
            const listChild = itemNorm.KmsNorm ? itemNorm.KmsNorm : {};
            const isLast = index === listChild.length - 1;
            const itemChild = listChild[index] ? listChild[index] : {};
            const Km = itemChild.Km;
            const UnitPrice = itemChild.UnitPrice;
            const showAddButton = index === lengthField - 1;
            const ToDistance = itemNorm && itemNorm.ToDistance ? numberOf(itemNorm.ToDistance) : null;
            const totalKmRemaining =
              listChild && listChild.length && ToDistance !== null && ToDistance !== undefined
                ? listChild.reduce((sub, item) => sub - numberOf(item?.Km?.value), ToDistance)
                : null;
            const KmOptions = Kms.filter((item) => {
              const selected = listChild.find((item2) => item2?.Km?.value === item.value);
              const greaterThanTotalKmRemaining = totalKmRemaining && item.value >= totalKmRemaining;
              return !selected && !greaterThanTotalKmRemaining;
            });
            const isRest = Km?.value === 'Max';
            return (
              <Fragment key={index}>
                <Row form>
                  <Col>
                    <FormGroup>
                      <Label>Km {index === 0 ? 'đầu' : 'tiếp'}</Label>
                      <Field
                        name={`${item}.Km`}
                        type="select"
                        component={SearchableSelectInput}
                        label="Chọn Km"
                        options={KmOptions}
                        disabled={!isLast}
                      />
                    </FormGroup>
                  </Col>
                  <Col>
                    <FormGroup>
                      <Label>Đơn giá</Label>
                      <Field
                        name={`${item}.UnitPrice`}
                        type="text"
                        component={renderField}
                        normalize={normalizeInputToReadableString}
                        label="Nhập đơn giá"
                        validate={[maxLength14]}
                      />
                    </FormGroup>
                  </Col>
                </Row>
                <Row className="float-right" style={{ display: 'inline-flex' }}>
                  {showRemoveButton && (
                    <CircleButton
                      //   disabled={isApproved}
                      type="button"
                      isRemoveButton
                      onClick={() => this.props.onRemoveFieldByKm(index)}
                    />
                  )}
                  {showAddButton && (
                    <CircleButton
                      type="button"
                      onClick={() => this.props.onAddNewFieldByKm(this.props.fieldParent, index, {})}
                      // disabled={isApproved}
                      disabled={!Km || !UnitPrice || isRest}
                    />
                  )}
                </Row>
              </Fragment>
            );
          })}
        </CardBody>
      </>
    );
  }
}
