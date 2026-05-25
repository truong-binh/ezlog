// import library
import React, { Component } from 'react';
import { connect } from 'react-redux';
// import actions
//import custom utils
import { dispatchFunctionMap } from 'commons/utils';
// import custom components
import { WorkGroupForm } from 'Pages/WorkGroupManagement/components';
import PropTypes from 'prop-types';

class WorkGroupFormContainer extends Component {
  //#region life cycle
  constructor(props) {
    super(props);
    this.state = {
      loading: true
    };
  }
  componentDidMount() {
  }
  //#endregion

  //#region  logic START

  //#endregion

  render() {
    const { formLoading, defaultValue } = this.props;
    return (
      <WorkGroupForm
        {...this.props.options}
        defaultValue={defaultValue}
        formLoading={formLoading}
        onCloseModal={this.props.onCloseModal}
        onHandleSubmit={this.props.onHandleSubmit}
      />
    );
  }
}

WorkGroupFormContainer.propTypes = {
  onHandleSubmit: PropTypes.func,
  onCloseModal: PropTypes.func
};

function mapStateToProps(state, props) {
  return {
    ...state.workGroupStore  };
}

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {};
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(WorkGroupFormContainer);
