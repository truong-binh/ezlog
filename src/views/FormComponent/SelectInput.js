import React from 'react';

class SelectInput extends React.PureComponent {
  render() {
    const { meta } = this.props;
    return (
      <React.Fragment>
        <select {...this.props} {...this.props.input} className="form-control">
          {this.props.options.map((option, index) => {
            return (
              <option key={index} value={option.value} disabled={!!option.isDisabled || option.IsActived === false}>
                {option.label}
              </option>
            );
          })}
        </select>
        {meta?.touched && meta?.error && <span style={{ color: 'red' }}>{meta?.error?.message}</span>}
      </React.Fragment>
    );
  }
}

export default SelectInput;
