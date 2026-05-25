// import library
import React, { Component } from 'react';
import { connect } from 'react-redux';
// import actions
import { fetchAllWorkingHistories, fetchAllWorkings } from 'actions';
//import custom utils
import { dispatchFunctionMap } from 'commons/utils';
// import custom components
import { WorkingFileForm } from 'Pages/WorkingFileManagement/components';
import PropTypes from 'prop-types';

class WorkingFileFormContainer extends Component {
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
      <WorkingFileForm
        {...this.props.options}
        defaultValue={defaultValue}
        formLoading={formLoading}
        onCloseModal={this.props.onCloseModal}
        onHandleSubmit={this.props.onHandleSubmit}
      />
    );
  }
}

WorkingFileFormContainer.propTypes = {
  onHandleSubmit: PropTypes.func,
  onCloseModal: PropTypes.func
};

function mapStateToProps(state, props) {
  return {
    ...state.workingFileStore,
    options: {
      workings: state.workingStore.allWorkings,
      workingHistories: state.workingHistoryStore.allWorkingHistories
    }
  };
}

const mapDispatchToProps = (dispatch) => {
  const functionsMap = { fetchAllWorkings, fetchAllWorkingHistories };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(WorkingFileFormContainer);
