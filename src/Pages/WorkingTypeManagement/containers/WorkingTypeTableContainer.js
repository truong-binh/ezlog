// import libarary
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { dispatchFunctionMap } from 'commons/utils';
// import components
import { WorkingTypeTable } from 'Pages/WorkingTypeManagement/components';
import PropTypes from 'prop-types';
import { change } from 'redux-form';

class WorkingTypeTableContainer extends Component {
  mapWorkingTypes(workingTypes, pagination) {
    const mappedWorkingTypes = this.props.mapWorkingTypes(workingTypes, pagination);
    return mappedWorkingTypes;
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
    const { workingTypes, pagination, listLoading, deleteLoading, displayColumns } = this.props;
    const mappedWorkingTypes = this.mapWorkingTypes(workingTypes, pagination);
    const mappedPagination = this.mapPagination(pagination);

    return (
      <WorkingTypeTable
        displayColumns={displayColumns}
        workingTypes={mappedWorkingTypes}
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

WorkingTypeTableContainer.propTypes = {
  handleOnChangePage: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickDelete: PropTypes.func,
  mapWorkingTypes: PropTypes.func
};

function mapStateToProps(state) {
  return {
    ...state.workingTypeStore,
    ...state.setupDialogStore
  };
}

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    change
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(WorkingTypeTableContainer);
