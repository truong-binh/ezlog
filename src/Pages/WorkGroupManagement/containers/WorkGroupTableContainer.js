// import libarary
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { dispatchFunctionMap } from 'commons/utils';
// import components
import { WorkGroupTable } from 'Pages/WorkGroupManagement/components';
import PropTypes from 'prop-types';
import { change } from 'redux-form';

class WorkGroupTableContainer extends Component {
  mapWorkGroups(workGroups, pagination) {
    const mappedWorkGroups = this.props.mapWorkGroups(workGroups, pagination);
    return mappedWorkGroups;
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
    const { workGroups, pagination, listLoading, deleteLoading, displayColumns } = this.props;
    const mappedWorkGroups = this.mapWorkGroups(workGroups, pagination);
    const mappedPagination = this.mapPagination(pagination);

    return (
      <WorkGroupTable
        displayColumns={displayColumns}
        workGroups={mappedWorkGroups}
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

WorkGroupTableContainer.propTypes = {
  handleOnChangePage: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickDelete: PropTypes.func,
  mapWorkGroups: PropTypes.func
};

function mapStateToProps(state) {
  return {
    ...state.workGroupStore,
    ...state.setupDialogStore
  };
}

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    change
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(WorkGroupTableContainer);
