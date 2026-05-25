import React from 'react';
import { Col, FormGroup, InputGroup, InputGroupAddon, Label, Row } from 'reactstrap';
import { checkValueSelect, minValue, required } from 'commons/ValidateType';
import { Field } from 'redux-form';
import CircleButton from 'views/CircleButton';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';
const minValue1 = minValue(1);

class ContCategoryQuantityGroups extends React.PureComponent {
  render() {
    const { fields } = this.props;
    const containers = this.props.containers ?? [];
    const selectedConts = this.props.selectedConts ?? [];
    return fields.map((ContCategoryQuantityGroup, index) => {
      const length = fields.length;
      // const contLabel = getLabel(containers, selectedConts[index].ContCategoryId);
      const showAddButton =
        index === length - 1 &&
        !!(selectedConts[index]?.ContCategoryId && selectedConts[index]?.ContQuantity);
      const showRemoveButton = length !== 1;
      // console.log('show/hide remove, add', showRemoveButton, showAddButton, contLabel);
      return (
        <Row form key={index}>
          <Col md={6}>
            <FormGroup>
              <Label for="goodtype">
                Loại cont ({index + 1})<span className="text-danger"> * </span>
              </Label>
              <InputGroup>
                <Col md={1}>
                  <InputGroupAddon addonType="prepend">
                    <CircleButton
                      disabled={!showRemoveButton}
                      type="button"
                      isRemoveButton
                      onClick={() => fields.remove(index)}
                    />
                  </InputGroupAddon>
                </Col>
                <Col md={10}>
                  <Field
                    type="select"
                    name={`${ContCategoryQuantityGroup}.ContCategoryId`}
                    options={containers
                      .filter((cont, contIndex) => {
                        const allowSelectConts = getSelectedContsExceptCurrent(
                          containers,
                          selectedConts,
                          index
                        );
                        const result = !allowSelectConts.includes(cont.Id);
                        return result;
                      })
                      .map((cont) => ({ ...cont, label: cont.Abbr, value: cont.Id }))}
                    component={SearchableSelectInput}
                    placeholder="Chọn loại cont"
                    style={{ width: '100%' }}
                    validate={[checkValueSelect]}
                  />
                </Col>
              </InputGroup>
            </FormGroup>
          </Col>
          <Col md={6}>
            <FormGroup>
              <Label for="countNote">
                Số lượng cont ({index + 1})<span className="text-danger"> * </span>
              </Label>
              <InputGroup>
                <Col md={10}>
                  <Field
                    type="number"
                    name={`${ContCategoryQuantityGroup}.ContQuantity`}
                    component={renderField}
                    label="Nhập số lượng cont"
                    validate={[required, minValue1]}
                  ></Field>
                </Col>
                <Col md={1}>
                  <InputGroupAddon addonType="prepend">
                    <CircleButton type="button" onClick={() => fields.push({})} disabled={!showAddButton} />
                  </InputGroupAddon>
                </Col>
              </InputGroup>
            </FormGroup>
          </Col>
        </Row>
      );
    });
  }
}

function getValue(cont) {
  if (!cont) return null;
  let result = cont;
  if (typeof cont === 'object') {
    result = cont.value;
  }
  return result;
}

// function getLabel(conts, cont) {
//   if (!cont) return null;
//   let result = cont;
//   if (typeof(cont) === 'object') {
//     result = cont.label;
//   }
//   else {
//     const foundConts = conts.filter(element => element.Id === cont);
//     const lengthOfFoundConts = foundConts.length;
//     if (lengthOfFoundConts > 0) {
//       result = foundConts[0].Abbr;
//     }
//   }
//   return result;
// }

function getSelectedContsExceptCurrent(conts, selectedConts, index) {
  // console.log('getSelectedContsExceptCurrent',const conts, selectedConts, index);
  if (!selectedConts) return [];
  let allowSelectedConts = [];

  selectedConts.forEach((cont, contIndex) => {
    if (contIndex !== index && cont.ContCategoryId) {
      const value = getValue(cont.ContCategoryId);
      if (value && !allowSelectedConts.includes(value)) {
        allowSelectedConts.push(value);
      }
    }
  });

  return allowSelectedConts;
}

export default ContCategoryQuantityGroups;
