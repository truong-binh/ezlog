import React, { Component } from 'react';
import PropTypes from 'prop-types';

import WorkingHistoryItem from './WorkHistoryItem';

class WorkHistoryInfo extends Component {
  render() {
    const { data } = this.props;
    const workingHistories = data?.WorkingHistoryInfos ?? [];
    return (
      <div className="working-history">
        {workingHistories.map((item, index) => (
          <WorkingHistoryItem key={index} data={item} onClickDeleteFile={this.props.onClickDeleteFile} />
        ))}
      </div>
    );
  }
}

WorkHistoryInfo.propTypes = {
  data: PropTypes.object
};

export default WorkHistoryInfo;
