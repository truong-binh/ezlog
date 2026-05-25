import React, { Component } from 'react';

import { WorkGroupListContainer } from './containers';

class WorkGroupManagement extends Component {
  render() {
    return <WorkGroupListContainer {...this.props} />;
  }
}

export default WorkGroupManagement;
