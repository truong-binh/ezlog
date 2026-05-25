import React from 'react';
import Select, { createFilter } from 'react-select';
import { Button, InputGroup, InputGroupAddon, InputGroupText } from 'reactstrap';
import { getObject } from 'commons/SelectUtils';
import { isNull } from 'commons/utils';

const styles = {
  control: (base) => ({
    ...base,
    minHeight: 34.5,
    maxHeight: 34.5
  })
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

class InputGroupSearchableSelectInput extends React.PureComponent {
  onChange(values) {
    this.props.input.onChange(values);
  }

  render() {
    const {
      input,
      isMulti,
      multi,
      options,
      inputGroupIcon,
      addonType,
      meta,
      showOnUnTouch,
      isDisable,
      disabled
    } = this.props;
    const value = getObject(input.value, options);
    return (
      <React.Fragment>
        <InputGroup>
          {addonType === 'prepend' || isNull(addonType) ? (
            <InputGroupAddon addonType="prepend">
              <InputGroupText>
                {/* <CIcon name='cil-user' size={'lg'} /> */}
                {inputGroupIcon ? <i className={inputGroupIcon}></i> : <Button>...</Button>}
              </InputGroupText>
            </InputGroupAddon>
          ) : null}
          <Select
            styles={styles}
            {...this.props}
            isClearable
            value={value}
            onChange={(values) => this.onChange(values)}
            onBlur={(value) => this.props.input.onBlur()}
            options={options}
            isDisabled={isDisable || disabled}
            isMulti={multi || isMulti}
            filterOption={createFilter({ ignoreAccents: false })}
          />
          {addonType === 'append' ? (
            <InputGroupAddon addonType="append">
              <InputGroupText>
                {/* <CIcon name='cil-user' size={'lg'} /> */}
                <i className={inputGroupIcon}></i>
              </InputGroupText>
            </InputGroupAddon>
          ) : null}
        </InputGroup>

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

export default InputGroupSearchableSelectInput;
