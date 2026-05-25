// import library
import React, { Component } from 'react';
import { connect } from 'react-redux';
// import actions
import { fetchAllWorkings } from 'actions';
//import custom utils
import { dispatchFunctionMap } from 'commons/utils';
// import custom components
import { WorkingHistoryForm } from 'Pages/WorkingHistoryManagement/components';
import PropTypes from 'prop-types';

class WorkingHistoryFormContainer extends Component {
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
      <WorkingHistoryForm
        {...this.props.options}
        defaultValue={defaultValue}
        formLoading={formLoading}
        onCloseModal={this.props.onCloseModal}
        onHandleSubmit={this.props.onHandleSubmit}
      />
    );
  }
}

WorkingHistoryFormContainer.propTypes = {
  onHandleSubmit: PropTypes.func,
  onCloseModal: PropTypes.func
};

function mapStateToProps(state, props) {
  return {
    ...state.workingHistoryStore,
    options: {
      workings: state.workingStore.allWorkings
    }
  };
}

const mapDispatchToProps = (dispatch) => {
  const functionsMap = { fetchAllWorkings };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(WorkingHistoryFormContainer);
