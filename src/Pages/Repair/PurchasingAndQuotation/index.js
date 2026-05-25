import React, { Component, PureComponent } from 'react';

import { QuotationListContainer } from './containers';

class QuotationManagement extends PureComponent {
  render() {
    return <QuotationListContainer {...this.props} />;
  }
}

export default QuotationManagement;
