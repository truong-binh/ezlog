// import library
import React, { Component } from 'react';
import { connect } from 'react-redux';
// import actions
import { fetchAllWorkingHistories } from 'actions';
//import custom utils
import { dispatchFunctionMap } from 'commons/utils';
// import custom components
import { WorkingHistoryDetailForm } from 'Pages/WorkingHistoryDetailManagement/components';
import PropTypes from 'prop-types';

class WorkingHistoryDetailFormContainer extends Component {
  //#region life cycle
  constructor(props) {
    super(props);
    this.state = {
      loading: true
    };
  }
  componentDidMount() {}
  //#endregion

  //#region  logic START

  //#endregion

  render() {
    const { formLoading, defaultValue } = this.props;
    return (
      <WorkingHistoryDetailForm
        {...this.props.options}
        defaultValue={defaultValue}
        formLoading={formLoading}
        onCloseModal={this.props.onCloseModal}
        onHandleSubmit={this.props.onHandleSubmit}
      />
    );
  }
}

WorkingHistoryDetailFormContainer.propTypes = {
  onHandleSubmit: PropTypes.func,
  onCloseModal: PropTypes.func
};

function mapStateToProps(state, props) {
  return {
    ...state.workingHistoryDetailStore,
    options: {
      workingHistories: state.workingHistoryStore.allWorkingHistories
    }
  };
}

const mapDispatchToProps = (dispatch) => {
  const functionsMap = { fetchAllWorkingHistories };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(WorkingHistoryDetailFormContainer);
