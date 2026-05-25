// import libarary
import React, { Component } from 'react';
import { connect } from 'react-redux';
// import components
import { WorkingApprovalStatusTable } from 'Pages/WorkingApprovalStatusManagement/components';
import PropTypes from 'prop-types';

class WorkingApprovalStatusTableContainer extends Component {
  mapWorkingApprovalStatuses(workingApprovalStatuses, pagination) {
    console.log(
      'WorkingApprovalStatusTableContainer mapWorkingApprovalStatuses START',
      workingApprovalStatuses,
      pagination
    );
    const mappedWorkingApprovalStatuses = this.props.mapWorkingApprovalStatuses(workingApprovalStatuses, pagination);
    console.log('WorkingApprovalStatusTableContainer mapWorkingApprovalStatuses END', mappedWorkingApprovalStatuses);
    return mappedWorkingApprovalStatuses;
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
    const { workingApprovalStatuses, pagination, listLoading, deleteLoading, displayColumns } = this.props;
    const mappedWorkingApprovalStatuses = this.mapWorkingApprovalStatuses(workingApprovalStatuses, pagination);
    const mappedPagination = this.mapPagination(pagination);

    return (
      <WorkingApprovalStatusTable
        displayColumns={displayColumns}
        workingApprovalStatuses={mappedWorkingApprovalStatuses}
        pagination={mappedPagination}
        loading={listLoading || deleteLoading}
        handleOnChangePage={this.handleOnChangePage}
      />
    );
  }
}

WorkingApprovalStatusTableContainer.propTypes = {
  handleOnChangePage: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickDelete: PropTypes.func,
  mapWorkingApprovalStatuses: PropTypes.func
};

function mapStateToProps(state) {
  return {
    ...state.workingApprovalStatusStore,
    ...state.setupDialogStore
  };
}

export default connect(mapStateToProps)(WorkingApprovalStatusTableContainer);
