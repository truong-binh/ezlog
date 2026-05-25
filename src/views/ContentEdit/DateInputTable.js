import React, { useEffect, useState } from 'react';
import { Input } from 'reactstrap';

import './style.css';

function DateInputTable(props) {
  // const errorStyle = {
  //   // color: "#FA5858",
  //   color: 'red',
  //   fontSize: 14
  // };
  const defaultValue = props.value ?? '';
  const [error, setError] = useState(null);
  const [valueDate, setValue] = useState(null);
  useEffect(() => {
    setValue(defaultValue);
  }, [defaultValue]);

  const handleValidate = (value, fieldName) => {
    switch (fieldName) {
      default:
        return null;
    }
  };

  const handleSubmit = (value = valueDate) => {
    const { item, fieldName } = props;
    if (value !== props.value && !error && props.handleSubmit) {
      let payload = item;
      payload[fieldName] = value;
      props.handleSubmit(payload);
    }
  };

  const handleChange = (e) => {
    const value = e.target.value || null;
    setValue(value);
    let error = handleValidate(value, props.fieldName) || undefined;
    setError(error);
  };
  return (
    <>
      <Input
        type="date"
        value={valueDate}
        onChange={(e) => handleChange(e)}
        disabled={props.disabled}
        onBlur={() => handleSubmit(valueDate)}
      />
      {error !== undefined && error ? <span className="error">{error}</span> : null}
    </>
  );
}

export default React.memo(DateInputTable);
