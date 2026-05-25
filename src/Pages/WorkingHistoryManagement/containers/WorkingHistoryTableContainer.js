// import libarary
import React, { Component } from 'react';
import { connect } from 'react-redux';
// import components
import { WorkingHistoryTable } from 'Pages/WorkingHistoryManagement/components';
import PropTypes from 'prop-types';

class WorkingHistoryTableContainer extends Component {
  mapWorkingHistories(workingHistories, pagination) {
    console.log('WorkingHistoryTableContainer mapWorkingHistories START', workingHistories, pagination);
    const mappedWorkingHistories = this.props.mapWorkingHistories(workingHistories, pagination);
    console.log('WorkingHistoryTableContainer mapWorkingHistories END', mappedWorkingHistories);
    return mappedWorkingHistories;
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
    const { workingHistories, pagination, listLoading, deleteLoading, displayColumns } = this.props;
    const mappedWorkingHistories = this.mapWorkingHistories(workingHistories, pagination);
    const mappedPagination = this.mapPagination(pagination);

    return (
      <WorkingHistoryTable
        displayColumns={displayColumns}
        workingHistories={mappedWorkingHistories}
        pagination={mappedPagination}
        loading={listLoading || deleteLoading}
        handleOnChangePage={this.handleOnChangePage}
      />
    );
  }
}

WorkingHistoryTableContainer.propTypes = {
  handleOnChangePage: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickDelete: PropTypes.func,
  mapWorkingHistories: PropTypes.func
};

function mapStateToProps(state) {
  return {
    ...state.workingHistoryStore,
    ...state.setupDialogStore
  };
}

export default connect(mapStateToProps)(WorkingHistoryTableContainer);
