import React, { Fragment } from 'react';
import { Col /* , FormGroup */, Label /*InputGroup, InputGroupAddon*/, Row } from 'reactstrap';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { isNullOrEmpty } from 'commons/utils';
import {
  // checkValueSelect,
  // required,
  minValue
} from 'commons/ValidateType';
import { Field } from 'redux-form';
import CircleButton from 'views/CircleButton';
import renderField from 'views/CustomInput/ValidateField';
import CreatableSelectInput from 'views/FormComponent/CreatableSelectInput';
import renderCheckboxField from 'views/FormComponent/renderCheckboxField';
const minValue0 = minValue(0);

class RouteGroups extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      addCount: 0
    };
  }

  onChangeDestination(value, index) {
    this.props.onChangeDestination(value, index);
  }

  onChangeStartingPoint(value, index) {
    this.props.onChangeStartingPoint(value, index);
  }

  onChangeIsLoad(value, index) {
    this.props.onChangeIsLoad(value, index);
  }

  onChangeDistance(distance, index) {
    this.props.onChangeDistance(distance, index);
  }

  onAddNewField = (fields) => {
    const length = fields.length;
    if (length < 2) return;
    fields.push({});
    this.props.onAddNewField();
    const addCount = this.state.addCount + 1;
    this.setState({ addCount: addCount });
  };

  onCreateOption = (value, index, field) => {
    // console.log('RouteGroups onCreateOption');
    return this.props.onCreateOption(value, index, field);
  };

  onRemoveField(fields, index) {
    fields.remove(index);
    this.props.onRemoveField();
    const addCount = this.state.addCount - 1;
    this.setState({ addCount: addCount });
  }
  render() {
    const { fields } = this.props;
    const alignmentCols = [5, 1, 4, 1, 1];
    const isDisplayBtnAction = true;
    return (
      <Row>
        <Col>
          <Row form>
            <Col md={alignmentCols[0] - 1}>
              <Label for="goodtype">Điểm đi</Label>
            </Col>
            <Col md={alignmentCols[1] + 1}>
              <Label className="float-right" for="goodtype">
                Khoảng cách
              </Label>
            </Col>
            <Col md={isDisplayBtnAction ? alignmentCols[2] - 1 : alignmentCols[2]}>
              <Label>Điểm đến</Label>
            </Col>
            <Col md={alignmentCols[3] + 1} className="float-right">
              <Label className="float-right">Có hàng?</Label>
            </Col>
            {isDisplayBtnAction && (
              <Col md={alignmentCols[4]} className="float-right">
                <Label className="float-right">CN</Label>
              </Col>
            )}
          </Row>
          {fields.map((routeGroup, index) => {
            const length = fields.length;
            const showAddButton =
              //   this.state.addCount < 1 &&
              index === length - 2 && !!this.props.selectedRouteValues?.[index]?.DestinationId && length < 15;
            const showRemoveButton = index === length - 2 && index !== 0;
            const isDisableStartingPoint = index !== 0;
            const routes = this.props.selectedRouteValues;
            const allowSelectedAddresses = getSelectedRoutesExceptCurrent(routes, index);
            return (
              <Fragment key={index}>
                <Row form className="mb-2">
                  <Col md={alignmentCols[0]}>
                    <Field
                      type="select"
                      name={`${routeGroup}.StartingPointId`}
                      options={this.props.allAddresses.map((address) => ({
                        ...address,
                        label: address.Address,
                        value: address.Id
                      }))}
                      component={CreatableSelectInput}
                      onChange={(value) => this.onChangeStartingPoint(value, index)}
                      placeholder="Chọn điểm đi"
                      style={{ width: '100%' }}
                      isDisable={isDisableStartingPoint}
                      //onCreateOption={(value) => this.onCreateOption(value, index, 'StartingPointId')}
                      onCreateOption={(value) =>
                        this.props.setAddressModalVisible(true, { fieldName: 'StartingPointId', index }, value)
                      }
                    />
                  </Col>
                  <Col md={alignmentCols[1]}>
                    <Field
                      type="text"
                      name={`${routeGroup}.Distance`}
                      component={renderField}
                      label="Nhập khoảng cách (km)"
                      validate={[minValue0]}
                      style={{ textAlign: 'right', paddingLeft: '0.275rem', paddingRight: '0.275rem' }}
                      onBlur={(event) => this.onChangeDistance(event, index)}
                      normalize={(value) => {
                        return !!value ? formatNumberToReadableString(value) : 0;
                      }}
                    />
                  </Col>
                  <Col md={isDisplayBtnAction ? alignmentCols[2] : alignmentCols[2] + 1}>
                    <Field
                      type="select"
                      name={`${routeGroup}.DestinationId`}
                      options={this.props.allAddresses
                        .filter((address) => {
                          const result = !allowSelectedAddresses.includes(address.Id);
                          return result;
                        })
                        .map((address) => ({ ...address, label: address.Address, value: address.Id }))}
                      component={CreatableSelectInput}
                      onChange={(value) => this.onChangeDestination(value, index)}
                      placeholder="Chọn điểm đến"
                      style={{ width: '100%' }}
                      onCreateOption={(value) =>
                        this.props.setAddressModalVisible(true, { fieldName: 'DestinationId', index }, value)
                      }
                    />
                  </Col>
                  <Col md={alignmentCols[3]} className="text-center" style={{ verticalAlign: 'middle' }}>
                    <Field
                      idName={`${routeGroup}.IsLoad`}
                      type="checkbox"
                      name={`${routeGroup}.IsLoad`}
                      component={renderCheckboxField}
                      onChange={(value) => this.onChangeIsLoad(value, index)}
                      className="mt-2"
                      normalize={(value) => !!value}
                    />
                  </Col>
                  {isDisplayBtnAction && (
                    <Col md={alignmentCols[4]} className="float-right" style={{ display: 'inline-flex' }}>
                      {showRemoveButton && (
                        <CircleButton
                          disabled={!showRemoveButton}
                          type="button"
                          isRemoveButton
                          onClick={() => this.onRemoveField(fields, index)}
                        />
                      )}
                      {showAddButton && (
                        <CircleButton
                          type="button"
                          onClick={() => this.onAddNewField(fields)}
                          disabled={!showAddButton}
                        />
                      )}
                    </Col>
                  )}
                </Row>
              </Fragment>
            );
          })}
        </Col>
      </Row>
    );
  }
}
function getValue(value) {
  if (!value) return null;
  let result = value;
  if (typeof value === 'object') {
    result = value.value;
  }
  return result;
}

// function getSelectedRoutesExceptCurrent(routes, index) {
//   if (isNullOrEmpty(routes)) return [{}];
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
function getSelectedRoutesExceptCurrent(routes, index) {
  if (isNullOrEmpty(routes)) return [{}];
  const isLastDestination = index === routes.length - 1;
  const fields = ['StartingPointId'];
  const allowSelectedAddresses = [];
  const routeCurrent = [routes[index]];
  routeCurrent.forEach((route, routeIndex) => {
    fields.forEach((field, fieldIndex) => {
      const isFirstStartPoint = fieldIndex === 0 && routeIndex === 0;
      const isDestination = fieldIndex === 1;
      const isDestinationButNotCurrent = isDestination && routeIndex !== index;

      if (
        (isLastDestination && isDestinationButNotCurrent) ||
        (!isLastDestination && (isFirstStartPoint || isDestinationButNotCurrent))
      ) {
        if (route) {
          const valueFieldInRoute = route[field] ?? null;
          if (valueFieldInRoute) {
            const value = getValue(valueFieldInRoute);
            if (value && !allowSelectedAddresses.includes(value)) {
              allowSelectedAddresses.push(value);
            }
          }
        }
      }
    });
  });
  return allowSelectedAddresses;
}
export default RouteGroups;
