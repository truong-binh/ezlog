import React, { Component, Fragment } from 'react';
import { OverlayWrapper } from 'views/ConditionalWrapper';

class FileUploaderForm extends React.PureComponent {
  render() {
    return (
      <Fragment>
        <OverlayWrapper active={this.state.loading}>
          <div style={{ height: '300px' }}></div>
        </OverlayWrapper>
      </Fragment>
    );
  }
}

export default FileUploaderForm;
