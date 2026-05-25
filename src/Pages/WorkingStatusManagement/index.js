import React, { Component, Fragment } from 'react';

import { WorkingStatusListContainer } from './containers';

class WorkingStatusManagement extends Component {
  render() {
    return <WorkingStatusListContainer {...this.props} />;
  }
}

export default WorkingStatusManagement;
