import React, { useEffect } from "react";
import PropTypes from "prop-types";

const SelectInput = ({
  input,
  name,
  placeholder,
  options,
  isDisable,
  hidden,
  meta: { touched, error, warning }
}) => {
  useEffect(() => {}, []);
  const errorStyle = {
    // color: "#FA5858",
    color: "red",
    fontSize: 14
  };

  return (
    <div className="form-group">
      <div className="field">
        <div className="field">
          <select
            {...input}
            name={name}
            className="form-control"
            disabled={isDisable}
            hidden={hidden}
          >
            {placeholder 
              ? <option value="" disabled={false}>
                {placeholder}
                </option> 
              : null 
            }
            {options?.length > 0
              ? options.map((option, index) => {
                  return (
                    <option key={index} value={option.value}>
                      {option.label}
                    </option>
                  );
                })
              : null}
          </select>

          {/* {touched &&
            ((error && (
              <p invalid="true" style={{ color: "red", fontSize: 14 }}>
                {error}
              </p>
            )) ||
              (warning && <p>{warning}</p>))} */}

          {touched && error && <span style={errorStyle}>{error.message}</span>}
        </div>
      </div>
    </div>
  );
};

SelectInput.propTypes = {
  input: PropTypes.object.isRequired,
  name: PropTypes.string,
  defaultOption: PropTypes.string,
  options: PropTypes.arrayOf(PropTypes.object),
  meta: PropTypes.object.isRequired
};

export default SelectInput;
