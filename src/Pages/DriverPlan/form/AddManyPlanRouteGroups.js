import React, { Fragment } from 'react';
import { Col /* , FormGroup */, Label /*InputGroup, InputGroupAddon*/, Row } from 'reactstrap';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { minValue } from 'commons/ValidateType';
import { Field } from 'redux-form';
import CircleButton from 'views/CircleButton';
import renderField from 'views/CustomInput/ValidateField';
import CreatableSelectInput from 'views/FormComponent/CreatableSelectInput';
import renderCheckboxField from 'views/FormComponent/renderCheckboxField';
const minValue0 = minValue(0);

class AddManyPlanRouteGroups extends React.PureComponent {
  onChangeDestination(value, index) {
    this.props.onChangeDestination(value, index);
  }

  onChangeIsLoad(value, index) {
    this.props.onChangeIsLoad(value, index);
  }

  onChangeDistance(distance, index) {
    this.props.onChangeDistance(distance, index);
  }

  onChangeStartingPoint(value, index) {
    this.props.onChangeStartingPoint(value, index);
  }

  onCreateAddress = (value, fieldName, index) => {
    const trimValue = value.trim();
    const address = {
      Address: trimValue
    };
    this.props.createRouteAddress(address).then((res) => {
      const value = res.value.data.data;
      const changedValue = { ...value, value: value.Id, label: value.Address };
      // const changedValue = {value: value.Id};
      this.props.fetchAllRouteAddresses().then((res1) => {
        // this.props.change(fieldName, changedValue);
        fieldName === 'StartingPointId'
          ? this.onChangeStartingPoint(changedValue, index)
          : this.onChangeDestination(changedValue, index);
      });
    });
  };

  onCreateDestinationId = (value, fieldName, index) => {
    this.onCreateAddress(value, fieldName, index);
  };

  render() {
    const { fields } = this.props;
    const alignmentCols = [4, 2, 4, 2];
    const routeAmount = fields.length;
    return (
      <Row>
        <Col>
          <Row>
            <Col md={alignmentCols[0]}>
              <Label for="goodtype">Điểm đi</Label>
            </Col>
            <Col md={alignmentCols[1]}>
              <Label for="goodtype">Khoảng cách</Label>
            </Col>
            <Col md={alignmentCols[2]}>
              <Label>Điểm đến</Label>
            </Col>
            <Col md={alignmentCols[3]}>
              <Label>Có hàng?</Label>
            </Col>
          </Row>
          {fields.map((routeGroup, index) => {
            const isDisableStartingPoint = index !== 0;
            return (
              <Fragment key={index}>
                <Row className="mb-2">
                  <Col md={alignmentCols[0]}>
                    {/* <Field
                      type="select"
                      name={`${routeGroup}.StartingPointId`}
                      options={this.props.allAddresses.map((address) => ({
                        ...address,
                        label: address.Address,
                        value: address.Id,
                      }))}
                      onChange={(value) =>
                        this.onChangeStartingPoint(value, index)
                      }
                      component={SearchableSelectInput}
                      placeholder="Chọn điểm đi"
                      style={{ width: "100%" }}
                      isDisable={isDisableStartingPoint}
                    /> */}
                    <Field
                      type="select"
                      name={`${routeGroup}.StartingPointId`}
                      options={this.props.allAddresses.map((address) => ({
                        ...address,
                        label: address.Address,
                        value: address.Id
                      }))}
                      onChange={(value) => this.onChangeStartingPoint(value, index)}
                      component={CreatableSelectInput}
                      placeholder="Chọn điểm đi"
                      style={{ width: '100%' }}
                      isDisable={isDisableStartingPoint}
                      onCreateOption={(value) =>
                        this.props.setAddressModalVisible(true, { fieldName: 'StartingPointId', index }, value)
                      }
                    ></Field>
                  </Col>
                  <Col md={alignmentCols[1]}>
                    <Field
                      type="text"
                      name={`${routeGroup}.Distance`}
                      component={renderField}
                      label="Nhập khoảng cách (km)"
                      validate={[minValue0]}
                      style={{ textAlign: 'right' }}
                      onBlur={(event) => this.onChangeDistance(event, index)}
                      normalize={(value) => {
                        return !!value ? formatNumberToReadableString(value) : 0;
                      }}
                    />
                  </Col>
                  <Col md={alignmentCols[2]}>
                    <Field
                      type="select"
                      name={`${routeGroup}.DestinationId`}
                      options={this.props.allAddresses.map((address) => ({
                        ...address,
                        label: address.Address,
                        value: address.Id
                      }))}
                      onChange={(value) => this.onChangeDestination(value, index)}
                      placeholder="Chọn điểm đến"
                      style={{ width: '100%' }}
                      component={CreatableSelectInput}
                      onCreateOption={(value) =>
                        this.props.setAddressModalVisible(true, { fieldName: 'DestinationId', index }, value)
                      }
                    />
                  </Col>
                  <Col
                    md={alignmentCols[3]}
                    className="text-center"
                    style={{ verticalAlign: 'middle', display: 'flex' }}
                  >
                    <Field
                      idName={`${routeGroup}.IsLoad`}
                      type="checkbox"
                      name={`${routeGroup}.IsLoad`}
                      component={renderCheckboxField}
                      onChange={(value) => this.onChangeIsLoad(value, index)}
                      className="mt-2"
                      normalize={(value) => !!value}
                    />
                    {index === routeAmount - 1 ? (
                      <>
                        {index > 1 ? (
                          <CircleButton
                            // disabled={!showRemoveButton}
                            type="button"
                            isRemoveButton
                            onClick={() => this.props.onRemoveField(index)}
                          />
                        ) : null}
                        <CircleButton
                          type="button"
                          onClick={() => this.props.onAddNewField()}
                          // disabled={!showAddButton}
                        />
                      </>
                    ) : null}
                  </Col>
                </Row>
              </Fragment>
            );
          })}
        </Col>
      </Row>
    );
  }
}
// function getValue(value) {
//   if (!value) return null;
//   let result = value;
//   if (typeof value === 'object') {
//     result = value.value;
//   }
//   return result;
// }

// function getSelectedRoutesExceptCurrent(routes, index) {
//   const isLastDestination = index === routes.length - 1;
//   const fields = ['StartingPointId', 'DestinationId'];
//   const allowSelectedAddresses = [];
//   routes.forEach((route, routeIndex) => {
//     fields.forEach((field, fieldIndex) => {
//       const isFirstStartPoint = fieldIndex === 0 && routeIndex === 0;
//       const isDestination = fieldIndex === 1;
//       const isDestinationButNotCurrent = isDestination && routeIndex !== index;

//       if (
//         (isLastDestination && isDestinationButNotCurrent) ||
//         (!isLastDestination && (isFirstStartPoint || isDestinationButNotCurrent))
//       ) {
//         const value = getValue(route[field]);
//         if (value && !allowSelectedAddresses.includes(value)) {
//           allowSelectedAddresses.push(value);
//         }
//       }
//     });
//   });
//   return allowSelectedAddresses;
// }
export default AddManyPlanRouteGroups;
