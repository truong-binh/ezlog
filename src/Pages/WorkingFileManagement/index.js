import React, { Component } from 'react';

import { WorkingFileListContainer } from './containers';

class WorkingFileManagement extends Component {
  render() {
    return <WorkingFileListContainer {...this.props} />;
  }
}

export default WorkingFileManagement;
