import React, { Component } from 'react';

import { WorkingPriorityListContainer } from './containers';

class WorkingPriorityManagement extends Component {
  render() {
    return <WorkingPriorityListContainer {...this.props} />;
  }
}

export default WorkingPriorityManagement;
