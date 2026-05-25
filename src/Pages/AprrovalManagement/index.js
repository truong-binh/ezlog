import React, { Component } from 'react';

import { AprrovalListContainer } from './containers';

class AprrovalManagement extends Component {
  render() {
    return <AprrovalListContainer {...this.props} />;
  }
}

export default AprrovalManagement;
