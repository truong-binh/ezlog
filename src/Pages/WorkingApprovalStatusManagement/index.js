import React, { Component } from 'react';

import { WorkingApprovalStatusListContainer } from './containers';

class WorkingApprovalStatusManagement extends Component {
  render() {
    return <WorkingApprovalStatusListContainer {...this.props} />;
  }
}

export default WorkingApprovalStatusManagement;
