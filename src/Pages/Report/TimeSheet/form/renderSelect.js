import React from 'react';
import Select, { createFilter } from 'react-select';
import _ from 'lodash';
const styles = {
  control: (base) => ({
    ...base,
    minHeight: 34.5,
    maxHeight: 'auto'
  })
};

class renderSelect extends React.Component {
  onChange(values) {
    this.props.input.onChange(values);
  }
  onInputChange(values) {
    this.props.onInputChange && this.props.onInputChange(values);
  }
  shouldComponentUpdate(nextProps, nextState) {
    const isOpition = _.isEqual(nextProps.options, this.props.options);
    const isStyle = _.isEqual(nextProps.style, this.props.style);
    return !isOpition || !isStyle;
  }
  render() {
    const { options, style, defaulValue } = this.props;

    return (
      <div style={style}>
        <Select
          styles={styles}
          // value={defaulValue}
          placeholder="Chấm công"
          isClearable
          onInputChange={(values) => this.onInputChange(values)}
          {...this.props}
          onChange={(values) => this.onChange(values)}
          options={options}
        />
      </div>
    );
  }
}

export default renderSelect;
