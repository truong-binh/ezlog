import React from 'react';

export default function renderFieldCheckBox2(props) {
    const {item,idName} =props
  return (
    <input
      id={idName}
      name={`checkbox`}
      checked={item.checkbox}
      type="checkbox"
    />
  );
}
