import React from 'react';
import { FormGroup, Input, Label } from 'reactstrap';

class renderRadioField extends React.PureComponent {
  render() {
    const { input, label, isDisable, checked, idName, defaultChecked, type, color, divClassName, ...rest } = this.props;
    return (
      <FormGroup>
        <Label check>
          <Input {...input} {...rest} type="radio" id={idName} disabled={isDisable} />
          {label}
        </Label>
      </FormGroup>
    );
  }
}
export default renderRadioField;
