// import libarary
import React, { Component } from 'react';
import { connect } from 'react-redux';
// import components
import { WorkingFileTable } from 'Pages/WorkingFileManagement/components';
import PropTypes from 'prop-types';

class WorkingFileTableContainer extends Component {
  mapWorkingFiles(workingFiles, pagination) {
    console.log('WorkingFileTableContainer mapWorkingFiles START', workingFiles, pagination);
    const mappedWorkingFiles = this.props.mapWorkingFiles(workingFiles, pagination);
    console.log('WorkingFileTableContainer mapWorkingFiles END', mappedWorkingFiles);
    return mappedWorkingFiles;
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
    const { workingFiles, pagination, listLoading, deleteLoading, displayColumns } = this.props;
    const mappedWorkingFiles = this.mapWorkingFiles(workingFiles, pagination);
    const mappedPagination = this.mapPagination(pagination);

    return (
      <WorkingFileTable
        displayColumns={displayColumns}
        workingFiles={mappedWorkingFiles}
        pagination={mappedPagination}
        loading={listLoading || deleteLoading}
        handleOnChangePage={this.handleOnChangePage}
      />
    );
  }
}

WorkingFileTableContainer.propTypes = {
  handleOnChangePage: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickDelete: PropTypes.func,
  mapWorkingFiles: PropTypes.func
};

function mapStateToProps(state) {
  return {
    ...state.workingFileStore,
    ...state.setupDialogStore
  };
}

export default connect(mapStateToProps)(WorkingFileTableContainer);
