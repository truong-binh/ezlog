import React, { PureComponent } from 'react';
import { createFilter } from 'react-select';
import CreatableSelect from 'react-select/creatable';
import { Button } from 'antd';
import { getObject } from 'commons/SelectUtils';

export default class CreatableSelectInput extends PureComponent {
  handleCreate = (inputValue) => {
    this.props.onCreateOption(inputValue);
    // .then(res => {
    // })
  };

  render() {
    const { input, multi, isMulti, isDisable, disabled, loading, meta, showOnUnTouch, ...rest } = this.props;
    let { options } = this.props;
    const value = getObject(input.value, options);
    options = options.map((option) => {
      return { ...option, isDisabled: !!option.isDisabled || option.IsActived === false };
    });
    return (
      <>
        <CreatableSelect
          {...input}
          {...rest}
          isClearable
          blurInputOnSelect={true}
          isDisabled={loading || isDisable || disabled}
          isLoading={loading}
          onCreateOption={this.handleCreate}
          options={options}
          value={value}
          onBlur={(value) => input.onBlur()}
          formatCreateLabel={(userInput) => <Button type="dashed"> Tạo mới : {userInput}</Button>}
          isMulti={multi || isMulti}
          filterOption={createFilter({ ignoreAccents: false })}
        />
        {(showOnUnTouch || meta?.touched) &&
          ((meta?.error && (
            <p invalid="true" style={{ color: 'red', fontSize: 14 }}>
              {meta?.error?.message || meta?.error}
            </p>
          )) ||
            (meta.warning && <p>{meta.warning}</p>))}
      </>
    );
  }
}
