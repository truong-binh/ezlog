import React from 'react';
import { CustomInput } from 'reactstrap';

export default function renderFieldCheckBox(props) {
  const { input, label, isDisable, checked, idName, defaultChecked, type, color, divClassName, ...rest } = props;
  return (
    // <div className={classNames(divClassName)}>
    <CustomInput
      {...input}
      {...rest}
      type="checkbox"
      id={idName}
      label={label}
      checked={checked}
      disabled={isDisable}
    />
    // </div>
  );
}
