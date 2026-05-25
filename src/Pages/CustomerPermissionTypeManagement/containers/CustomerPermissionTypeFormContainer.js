// import library
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { fetchGroupsAll } from 'actions';
import { normalizeToOptions } from 'commons/SelectUtils';
// import actions
//import custom utils
import { dispatchFunctionMap } from 'commons/utils';
// import custom components
import { CustomerPermissionTypeForm } from 'Pages/CustomerPermissionTypeManagement/components';
import PropTypes from 'prop-types';

class CustomerPermissionTypeFormContainer extends Component {
  //#region life cycle
  constructor(props) {
    super(props);
    this.state = {
      loading: true
    };
  }
  componentDidMount() {
    this.props.fetchGroupsAll();
  }
  //#endregion

  //#region  logic START

  //#endregion

  render() {
    const { formLoading, defaultValue } = this.props;
    return (
      <CustomerPermissionTypeForm
        {...this.props.options}
        defaultValue={defaultValue}
        formLoading={formLoading}
        onCloseModal={this.props.onCloseModal}
        onHandleSubmit={this.props.onHandleSubmit}
      />
    );
  }
}

CustomerPermissionTypeFormContainer.propTypes = {
  onHandleSubmit: PropTypes.func,
  onCloseModal: PropTypes.func
};

function mapStateToProps(state, props) {
  return {
    ...state.customerPermissionTypeStore,
    options: {
      groups: normalizeToOptions(state.groupStore.groups, 'GroupName')
    }
  };
}

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    fetchGroupsAll
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(CustomerPermissionTypeFormContainer);
