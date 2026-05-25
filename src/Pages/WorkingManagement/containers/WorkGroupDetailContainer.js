// import libarary
import React, { Component } from 'react';
import { connect } from 'react-redux';
// import components
import { WorkGroupDetail } from 'Pages/WorkingManagement/components';

// import actions
import { deleteWorkingFile } from '../../../../actions';

class WorkGroupDetailContainer extends Component {
  render() {
    return <WorkGroupDetail {...this.props} />;
  }
}

WorkGroupDetailContainer.propTypes = {};

function mapStateToProps(state) {
  return {};
}

export default connect(mapStateToProps, { deleteWorkingFile })(WorkGroupDetailContainer);
