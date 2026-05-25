import React, { Component } from 'react';

import { WorkingHistoryListContainer } from './containers';

class WorkingHistoryManagement extends Component {
  render() {
    return <WorkingHistoryListContainer {...this.props} />;
  }
}

export default WorkingHistoryManagement;
