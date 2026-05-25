// import libarary
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { dispatchFunctionMap } from 'commons/utils';
// import components
import { WorkingPriorityTable } from 'Pages/WorkingPriorityManagement/components';
import PropTypes from 'prop-types';
import { change } from 'redux-form';

class WorkingPriorityTableContainer extends Component {
  mapWorkingPriorities(workingPriorities, pagination) {
    const mappedWorkingPriorities = this.props.mapWorkingPriorities(workingPriorities, pagination);
    return mappedWorkingPriorities;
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

  handleFilter = (data) => {
    this.props.change('WORK_SETTING_SEARCH_FORM_NAME', 'SearchValue', data.Name);
    this.props.onClickSearch();
  };

  render() {
    const { workingPriorities, pagination, listLoading, deleteLoading, displayColumns } = this.props;
    const mappedWorkingPriorities = this.mapWorkingPriorities(workingPriorities, pagination);
    const mappedPagination = this.mapPagination(pagination);

    return (
      <WorkingPriorityTable
        displayColumns={displayColumns}
        workingPriorities={mappedWorkingPriorities}
        pagination={mappedPagination}
        loading={listLoading || deleteLoading}
        handleOnChangePage={this.handleOnChangePage}
        filterBy={{
          Name: 'input',
          onSearch: this.handleFilter
        }}
      />
    );
  }
}

WorkingPriorityTableContainer.propTypes = {
  handleOnChangePage: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickDelete: PropTypes.func,
  mapWorkingPriorities: PropTypes.func
};

function mapStateToProps(state) {
  return {
    ...state.workingPriorityStore,
    ...state.setupDialogStore
  };
}

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    change
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(WorkingPriorityTableContainer);
