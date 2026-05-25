// import libarary
import React, { Component } from 'react';
import { connect } from 'react-redux';
// import components
import { WorkingStatusTable } from 'Pages/WorkingStatusManagement/components';
import PropTypes from 'prop-types';

class WorkingStatusTableContainer extends Component {
  mapWorkingStatuses(workingStatuses, pagination) {
    console.log('WorkingStatusTableContainer mapWorkingStatuses START', workingStatuses, pagination);
    const mappedWorkingStatuses = this.props.mapWorkingStatuses(workingStatuses, pagination);
    console.log('WorkingStatusTableContainer mapWorkingStatuses END', mappedWorkingStatuses);
    return mappedWorkingStatuses;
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
    const { workingStatuses, pagination, listLoading, deleteLoading, displayColumns } = this.props;
    const mappedWorkingStatuses = this.mapWorkingStatuses(workingStatuses, pagination);
    const mappedPagination = this.mapPagination(pagination);

    return (
      <WorkingStatusTable
        displayColumns={displayColumns}
        workingStatuses={mappedWorkingStatuses}
        pagination={mappedPagination}
        loading={listLoading || deleteLoading}
        handleOnChangePage={this.handleOnChangePage}
      />
    );
  }
}

WorkingStatusTableContainer.propTypes = {
  handleOnChangePage: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickDelete: PropTypes.func,
  mapWorkingStatuses: PropTypes.func
};

function mapStateToProps(state) {
  return {
    ...state.workingStatusStore,
    ...state.setupDialogStore
  };
}

export default connect(mapStateToProps)(WorkingStatusTableContainer);
