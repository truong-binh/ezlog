import React, { Component } from 'react';
// import PropTypes from 'prop-types';
import { WorkingListContainer } from 'Pages/WorkingManagement/containers';

class WorkGroupDetail extends Component {
  render() {
    return <WorkingListContainer {...this.props} />
  }
}

WorkGroupDetail.propTypes = {
};

export default WorkGroupDetail;
