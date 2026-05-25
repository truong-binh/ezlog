// import library
import React, { Component } from 'react';
import { connect } from 'react-redux';
// import actions
import {
  fetchAllWorkGroups,
  fetchAllWorkingStatuses
  // fetchAllWorkingPriorities,
  // actionGetAllUsers,
  // fetchAllWorkingApprovalStatuses
} from 'actions';
import { normalizeToOptions } from 'commons/SelectUtils';
//import custom utils
import { dispatchFunctionMap } from 'commons/utils';
// import custom components
import { WorkingSearchForm } from 'Pages/WorkingManagement/components';
import PropTypes from 'prop-types';
import { change } from 'redux-form';

const SearchMode = [
  {
    value: 1,
    label: 'Người phê duyệt'
  },
  {
    value: 2,
    label: 'Người thực hiện'
  }
];
export const SEARCH_BY_APPROVER = 1;
export const SEARCH_BY_ASSIGNEE = 2;
export const SearchModeFields = ['ApproverId', 'AssigneeId'];

class WorkingSearchFormContainer extends Component {
  //#region life cycle
  constructor(props) {
    super(props);
    this.state = {
      loading: true
    };
  }
  componentDidMount() {
    this.props.fetchAllWorkingStatuses();
    this.props.fetchAllWorkGroups();
  }
  //#endregion

  //#region  logic START

  //#endregion

  render() {
    return (
      <WorkingSearchForm
        {...this.props.options}
        onClickSearch={this.props.onClickSearch}
        onClickOpenFormModal={this.props.onClickOpenFormModal}
        onChangeSearchMode={this.props.onChangeSearchMode}
        SearchMode={SearchMode}
      />
    );
  }
}

WorkingSearchFormContainer.propTypes = {
  onHandleSubmit: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onChangeSearchMode: PropTypes.func
};

function mapStateToProps(state, props) {
  // const userOptions = normalizeToOptions(state.userStore.users, 'UserName');
  return {
    ...state.workingStore,
    ...state.workGroup,
    options: {
      workGroups: normalizeToOptions(state.workGroupStore.allWorkGroups, 'Name'),
      workingStatuses: normalizeToOptions(state.workingStatusStore.allWorkingStatuses, 'Name'),
      listApproverFilter: normalizeToOptions(props.listApproverFilter, 'UserName'),
      listAssigneeFilter: normalizeToOptions(props.listAssigneeFilter, 'UserName')
      // workingPriorities: normalizeToOptions(state.workingPriorityStore.allWorkingPriorities, 'Name'),
      // assignees: userOptions,
      // workingApprovalStatuses: normalizeToOptions(state.workingApprovalStatusStore.allWorkingApprovalStatuses, 'Name'),
      // approvers: userOptions
    }
  };
}

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    change,

    fetchAllWorkGroups,
    fetchAllWorkingStatuses
    // fetchAllWorkingPriorities,
    // actionGetAllUsers,
    // fetchAllWorkingApprovalStatuses
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(WorkingSearchFormContainer);
