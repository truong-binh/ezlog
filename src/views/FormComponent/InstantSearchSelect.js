import React from 'react';
import { createFilter } from 'react-select';
import AsyncSelect from 'react-select/async';

const styles = {
  control: (base) => ({
    ...base,
    minHeight: 34.5,
    maxHeight: 'auto'
  })
};

class InstantSearchSelect extends React.PureComponent {
  onChange(values) {
    this.props.input.onChange(values);
  }

  render() {
    const { loadOptions, meta, showOnUnTouch, defaultValue } = this.props;
    return (
      <React.Fragment>
        <AsyncSelect
          styles={styles}
          {...this.props}
          {...this.props.input}
          isClearable
          defaultValue={defaultValue}
          cacheOptions
          onChange={(values) => this.onChange(values)}
          onBlur={(value) => this.props.input.onBlur()}
          loadOptions={loadOptions}
          filterOption={createFilter({ ignoreAccents: false })}
        />
        {(showOnUnTouch || meta?.touched) &&
          ((meta?.error && (
            <p invalid="true" style={{ color: 'red', fontSize: 14 }}>
              {meta?.error?.message || meta?.error}
            </p>
          )) ||
            (meta.warning && <p>{meta.warning}</p>))}
      </React.Fragment>
    );
  }
}

export default InstantSearchSelect;
