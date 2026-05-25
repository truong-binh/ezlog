import React from 'react';
import { InputAdapter, TextMask } from 'react-text-mask-hoc';
import { Input, InputGroup, InputGroupAddon, InputGroupText } from 'reactstrap';

import './stylesFieldGroup.css';

class renderFieldGroupAddon extends React.PureComponent {
  onClickAddon() {
    const { addonprops } = this.props;
    if (!addonprops.enableaddon) return;
    addonprops.changeaddon();
  }

  render() {
    const { input, label, type, meta, style, className, disabled, iconaddon, coloricon, addonprops, enableaddon } =
      this.props;
    return (
      <div>
        {this.props.mask ? (
          <TextMask {...input} {...this.props} Component={InputAdapter} className="form-control" />
        ) : (
          <InputGroup>
            <Input
              {...input}
              {...this.props}
              placeholder={label}
              type={type}
              style={style}
              className={className}
              disabled={disabled}
            />
            <InputGroupAddon addonType="prepend" className="field-group">
              <InputGroupText>
                <i className={`field-group ${iconaddon} ${coloricon}`} onClick={() => this.onClickAddon()}></i>
              </InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        )}
        {/*<Input
            {...input}
            // invalid={meta?.error !== undefined ? true : false}
            placeholder={label}
            type={type}
          />*/}
        {meta?.touched &&
          ((meta?.error && (
            <p invalid="true" style={{ color: 'red', fontSize: 14 }}>
              {meta?.error}
            </p>
          )) ||
            (meta.warning && <p>{meta.warning}</p>))}
      </div>
    );
  }
}
export default renderFieldGroupAddon;
