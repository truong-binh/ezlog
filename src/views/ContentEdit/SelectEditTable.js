import React, { useEffect, useState } from 'react';

import './style.css';
const SelectEditTable = (props) => {
  // useEffect(() => { }, []);
  const defaultValue = props.value ?? null;
  useEffect(() => {
    setValue(defaultValue);
  }, [defaultValue]);
  // const errorStyle = {
  //   // color: "#FA5858",
  //   color: 'red',
  //   fontSize: 14
  // };

  const [error, setError] = useState(undefined);
  const [valueSelected, setValue] = useState(undefined);

  const handleValidate = (value, fieldName) => {
    switch (fieldName) {
      default:
        return null;
    }
  };
  const handleChange = (e) => {
    const { item, fieldName } = props;
    const value = parseInt(e?.target?.value ?? undefined);
    let error = handleValidate(item, props.fieldName) || undefined;
    setValue(value);
    setError(error);
    if (value !== props.value && !error && props.handleSubmit) {
      let payload = item;
      payload[fieldName] = value;
      props.handleSubmit(payload);
    }
  };
  return (
    <div>
      <div className="field">
        <div className="field">
          <select
            {...props.input}
            name={props.fieldName}
            className="form-control"
            disabled={props.isDisable}
            hidden={props.hidden}
            value={valueSelected}
            onChange={(e) => handleChange(e)}
          >
            {props.placeholder ? (
              <option value="" disabled={false}>
                {props.placeholder}
              </option>
            ) : null}
            {props.options?.length > 0
              ? props.options.map((option, index) => {
                  return (
                    <option key={index} value={option.value}>
                      {option.label}
                    </option>
                  );
                })
              : null}
          </select>
          {error !== undefined && error ? <span className="error">{error}</span> : null}
        </div>
      </div>
    </div>
  );
};

export default React.memo(SelectEditTable);
