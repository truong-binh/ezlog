// import libarary
import React, { Component } from 'react';
import { connect } from 'react-redux';
// import components
import { WorkingHistoryDetailTable } from 'Pages/WorkingHistoryDetailManagement/components';
import PropTypes from 'prop-types';

class WorkingHistoryDetailTableContainer extends Component {
  mapWorkingHistoryDetails(workingHistoryDetails, pagination) {
    console.log('WorkingHistoryDetailTableContainer mapWorkingHistoryDetails START', workingHistoryDetails, pagination);
    const mappedWorkingHistoryDetails = this.props.mapWorkingHistoryDetails(workingHistoryDetails, pagination);
    console.log('WorkingHistoryDetailTableContainer mapWorkingHistoryDetails END', mappedWorkingHistoryDetails);
    return mappedWorkingHistoryDetails;
  }

  mapPagination(pagination) {
    const { handleOnChangePage, loading } = this.props;
    return {
      customizable: loading || pagination.totalPage <= 1,
      onChange: handleOnChangePage,
      total: pagination.totalRecord,
      current: pagination.pageNo,
      pageSize: pagination.pageSize
    };
  }

  render() {
    const { workingHistoryDetails, pagination, listLoading, deleteLoading, displayColumns } = this.props;
    const mappedWorkingHistoryDetails = this.mapWorkingHistoryDetails(workingHistoryDetails, pagination);
    const mappedPagination = this.mapPagination(pagination);

    return (
      <WorkingHistoryDetailTable
        displayColumns={displayColumns}
        workingHistoryDetails={mappedWorkingHistoryDetails}
        pagination={mappedPagination}
        loading={listLoading || deleteLoading}
        handleOnChangePage={this.handleOnChangePage}
      />
    );
  }
}

WorkingHistoryDetailTableContainer.propTypes = {
  handleOnChangePage: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickDelete: PropTypes.func,
  mapWorkingHistoryDetails: PropTypes.func
};

function mapStateToProps(state) {
  return {
    ...state.workingHistoryDetailStore,
    ...state.setupDialogStore
  };
}

export default connect(mapStateToProps)(WorkingHistoryDetailTableContainer);
