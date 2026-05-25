import React, { Component, Fragment } from 'react';

import { WorkingListContainer } from './containers';

class WorkingManagement extends Component {
  render() {
    return <WorkingListContainer {...this.props} />;
  }
}

export default WorkingManagement;
