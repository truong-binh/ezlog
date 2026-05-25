import React, { Component } from 'react';

import { QuotationDetailListContainer } from './containers';

class QuotationDetailManagement extends Component {
  render() {
    return <QuotationDetailListContainer {...this.props} />;
  }
}

export default QuotationDetailManagement;
