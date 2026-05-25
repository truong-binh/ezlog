import React, { Component } from 'react';

import { WorkingTypeListContainer } from './containers';

class WorkingTypeManagement extends Component {
  render() {
    return <WorkingTypeListContainer {...this.props} />;
  }
}

export default WorkingTypeManagement;
