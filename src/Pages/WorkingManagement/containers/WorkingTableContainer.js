// import libarary
import React, { Component } from 'react';
import { connect } from 'react-redux';
// import components
import { WorkingTable } from 'Pages/WorkingManagement/components';
import PropTypes from 'prop-types';

class WorkingTableContainer extends Component {
  mapWorkings(workings, pagination) {
    const mappedWorkings = this.props.mapWorkings(workings, pagination);
    return mappedWorkings;
  }

  render() {
    const { Workings, pagination, listLoading, deleteLoading, displayColumns } = this.props;
    const mappedWorkings = this.mapWorkings(Workings, pagination);

    return (
      <WorkingTable
        displayColumns={displayColumns}
        workings={mappedWorkings}
        loading={listLoading || deleteLoading}
        handleOnChangePage={this.handleOnChangePage}
      />
    );
  }
}

WorkingTableContainer.propTypes = {
  handleOnChangePage: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickDelete: PropTypes.func,
  mapWorkings: PropTypes.func,
  Workings: PropTypes.arrayOf(PropTypes.object)
};

function mapStateToProps(state) {
  return {
    ...state.workingStore,
    ...state.setupDialogStore
  };
}

export default connect(mapStateToProps)(WorkingTableContainer);
