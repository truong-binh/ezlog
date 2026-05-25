import React from 'react';
import { InputAdapter, TextMask } from 'react-text-mask-hoc';
import { Button } from 'reactstrap';

class renderImage extends React.PureComponent {
  render() {
    const {
      src,
      onClearImageFile,
      id,
      onClick,
      isClear = false,
      input,
      type,
      meta,
      showErrOnUnTouch,
      ...rest
    } = this.props;
    return (
      <div>
        <div>
          {this.props.mask ? (
            <TextMask {...input} {...rest} Component={InputAdapter} className="form-control" />
          ) : (
            <img
              onClick={(e) => onClick(e)}
              id={id}
              style={{ cursor: 'pointer', objectFit: 'fill' }}
              width="125"
              height="125"
              alt="Image Not Found"
              src={src}
            />
          )}
          {isClear ? (
            <Button
              id={id}
              color="danger"
              className="button-action"
              style={{ position: 'absolute', right: 2, zIndex: 3 }}
              onClick={(e) => onClearImageFile(e)}
            >
              <i id={id} className="fa fa-times" aria-hidden="true"></i>
            </Button>
          ) : null}
          {(showErrOnUnTouch || meta?.touched) && meta?.error ? (
            <span style={{ color: 'red' }}>{(meta?.error?.message ?? null) || (meta?.error ?? null)}</span>
          ) : null}
        </div>
      </div>
    );
  }
}
export default renderImage;
