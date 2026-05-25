import React from 'react';
import Select, { createFilter } from 'react-select';
import { getObject } from 'commons/SelectUtils';
import _ from 'lodash';
const styles = (options) => {
  return {
    control: (base) => ({
      ...base,
      minHeight: 34.5,
      maxHeight: 'auto'
    }),
    option: (styles, state) => {
      return {
        ...styles,
        color: state.data.color ?? styles.color,
        backgroundColor: state.data.backgroundColor ?? styles.backgroundColor,
        ':active': {
          ...styles[':active']
        }
      };
    }
  };
  // dropdownIndicator: (base) => ({
  //   ...base,
  //   paddingTop: 0,
  //   paddingBottom: 0,
  // }),
  // clearIndicator: (base) => ({
  //   ...base,
  //   paddingTop: 0,
  //   paddingBottom: 0,
  // }),
};

class SearchableSelectInput extends React.Component {
  onChange(values) {
    this.props.input.onChange(values);
  }
  onInputChange(values) {
    this.props.onInputChange && this.props.onInputChange(values);
  }
  shouldComponentUpdate(nextProps, nextState) {
    const objP = ['input', 'isMulti', 'label', 'multi', 'meta', 'showOnUnTouch', 'isDisable', 'disabled'];

    const isPropsUpdate = objP.some((e) => {
      _.isEqual(this.props[e], nextProps[e]);
    });
    return !isPropsUpdate;
  }
  render() {
    const { input, isMulti, label, multi, meta, showOnUnTouch, isDisable, disabled } = this.props;
    let { options } = this.props;
    const value = getObject(input.value, options);
    options = options?.map((option) => {
      return { ...option, isDisabled: !!option.isDisabled || option.IsActived === false };
    });
    return (
      <React.Fragment>
        <Select
          styles={styles(options)}
          isClearable
          onInputChange={(values) => this.onInputChange(values)}
          {...this.props}
          value={value}
          onChange={(values) => this.onChange(values)}
          onBlur={(value) => this.props.input.onBlur()}
          options={options}
          isDisabled={isDisable || disabled}
          isMulti={multi || isMulti}
          placeholder={this.props?.placeholder || label}
          filterOption={createFilter({ ignoreAccents: false })}
          //   components={{ Option: CustomOption }}
        />
        {(showOnUnTouch || meta?.touched) &&
          ((meta?.error && (
            <p invalid="true" style={{ color: 'red', fontSize: 14 }}>
              {meta?.error?.message || meta?.error}
            </p>
          )) ||
            (meta.warning && <p>{meta.warning}</p>))}
        {/*
        {(showOnUnTouch || meta?.touched) && meta?.error && (
          <span style={{ color: "red" }}>{meta?.error?.message}</span>
        )} */}
      </React.Fragment>
    );
  }
}

export default SearchableSelectInput;
