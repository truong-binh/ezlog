// import library
import React, { Component } from 'react';
import { connect } from 'react-redux';
// import actions
import {
  actionGetStatusQuotationDetail,
  fetchAllApprovalStatuses
} from 'actions';
import { normalizeToOptions } from 'commons/SelectUtils';
//import custom utils
import { dispatchFunctionMap } from 'commons/utils';
// import custom components
import { QuotationDetailApprovalForm } from 'Pages/Repair/QuotationDetailManagement/components';
import PropTypes from 'prop-types';

class QuotationDetailApprovalFormContainer extends Component {
  //#region life cycle
  constructor(props) {
    super(props);
    this.state = {
      loading: true
    };
  }
  componentDidMount() {
    this.props.actionGetStatusQuotationDetail()
  }
  //#endregion

  //#region  logic START

  //#endregion

  render() {
    const { formLoading, defaultValue } = this.props;

    return (
      <QuotationDetailApprovalForm
        {...this.props.options}
        defaultValue={defaultValue}
        formLoading={formLoading}
        onCloseModal={this.props.onCloseModal}
        onHandleSubmit={this.props.onHandleSubmit}
      />
    );
  }
}

QuotationDetailApprovalFormContainer.propTypes = {
  onHandleSubmit: PropTypes.func,
  onCloseModal: PropTypes.func,
};

function mapStateToProps(state, props) {
  return {
    ...state.quotationDetailStore,
    options: {
      statuses: normalizeToOptions(state.statusInfoStore.quotationDetailStatuses, 'StatusName'),
    }
  };
}

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    fetchAllApprovalStatuses,
    actionGetStatusQuotationDetail
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(QuotationDetailApprovalFormContainer);
