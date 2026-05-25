import React from 'react';
import { InputAdapter, TextMask } from 'react-text-mask-hoc';
import { Input, InputGroup, InputGroupAddon, InputGroupText } from 'reactstrap';
import { isNull } from 'commons/utils';

class renderInputGroupField extends React.PureComponent {
  render() {
    const { input, type, meta, addonType, showErrOnUnTouch, inputGroupIcon, ...rest } = this.props;
    return (
      <div>
        <div>
          <InputGroup>
            {addonType === 'prepend' || isNull(addonType) ? (
              <InputGroupAddon addonType="prepend">
                <InputGroupText>
                  {/* <CIcon name='cil-user' size={'lg'} /> */}
                  <i className={inputGroupIcon}></i>
                </InputGroupText>
              </InputGroupAddon>
            ) : null}
            {this.props.mask ? (
              <TextMask {...input} {...rest} Component={InputAdapter} className="form-control" />
            ) : (
              <Input
                {...input}
                {...rest}
                placeholder={this.props.placeholder ? this.props.placeholder : this.props.label}
                type={type}
              />
            )}
            {addonType === 'append' ? (
              <InputGroupAddon addonType="append">
                <InputGroupText>
                  {/* <CIcon name='cil-user' size={'lg'} /> */}
                  <i className={inputGroupIcon}></i>
                </InputGroupText>
              </InputGroupAddon>
            ) : null}
          </InputGroup>
          {(showErrOnUnTouch || meta?.touched) && meta?.error && (
            <span style={{ color: 'red' }}>{meta?.error?.message}</span>
          )}
        </div>
      </div>
    );
  }
}
export default renderInputGroupField;
