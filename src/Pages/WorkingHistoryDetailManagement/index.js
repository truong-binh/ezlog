import React, { Component } from 'react';

import { WorkingHistoryDetailListContainer } from './containers';

class WorkingHistoryDetailManagement extends Component {
  render() {
    return <WorkingHistoryDetailListContainer {...this.props} />;
  }
}

export default WorkingHistoryDetailManagement;
