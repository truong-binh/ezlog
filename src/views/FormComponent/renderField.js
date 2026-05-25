import React from 'react';
import { InputAdapter, TextMask } from 'react-text-mask-hoc';
import { Input } from 'reactstrap';
import { DatePicker, Space } from 'antd';

class renderField extends React.PureComponent {
  render() {
    const { input, type, meta, showErrOnUnTouch, ...rest } = this.props;
    return (
      <div>
        <div>
          {this.props.mask ? (
            <TextMask {...input} {...rest} Component={InputAdapter} className="form-control" />
          ) : (
            <Input
              {...input}
              {...rest}
              placeholder={this.props.placeholder ? this.props.placeholder : this.props.label}
              type={type}
            />
            //<Space
            //   direction="vertical"
            //   size={12}
            // >
            //   <DatePicker
            //     showTime={{
            //       format: 'HH:mm'
            //     }}
            //     format="YYYY-MM-DD HH:mm"
            //     placeholder={this.props.placeholder ? this.props.placeholder : this.props.label}
            //   />
            // </Space>
          )}

          {(showErrOnUnTouch || meta?.touched) && meta?.error ? (
            <span style={{ color: 'red' }}>{(meta?.error?.message ?? null) || (meta?.error ?? null)}</span>
          ) : null}
        </div>
      </div>
    );
  }
}
export default renderField;
