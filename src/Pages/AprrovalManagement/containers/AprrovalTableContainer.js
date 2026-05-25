// import libarary
import React, { Component } from 'react';
import { connect } from 'react-redux';
import {
  // getValue,
  normalizeToOptions
} from 'commons/SelectUtils';
// import components
import { AprrovalTable } from 'Pages/AprrovalManagement/components';
import PropTypes from 'prop-types';

class AprrovalTableContainer extends Component {
  mapAprrovals(aprrovals, pagination) {
    // console.log('AprrovalTableContainer mapAprrovals START', aprrovals, pagination);
    const mappedAprrovals = this.props.mapAprrovals(aprrovals, pagination);
    // console.log('AprrovalTableContainer mapAprrovals END', mappedAprrovals);
    return mappedAprrovals;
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

  render() {
    const { aprrovals, pagination, listLoading, deleteLoading, displayColumns, onClickSearch } = this.props;
    const mappedAprrovals = this.mapAprrovals(aprrovals, pagination);
    const mappedPagination = this.mapPagination(pagination);
    const approvalStatuses = normalizeToOptions(this.props.allApprovalStatuses, 'Name');

    return (
      <AprrovalTable
        displayColumns={displayColumns}
        aprrovals={mappedAprrovals}
        pagination={mappedPagination}
        loading={listLoading || deleteLoading}
        handleOnChangePage={this.handleOnChangePage}
        filterBy={{
          ApprovalCode: 'input',
          Subject: 'input',
          ApprovedStatus: { options: approvalStatuses, isNotMulti: true },
          onSearch: onClickSearch
        }}
      />
    );
  }
}

AprrovalTableContainer.propTypes = {
  handleOnChangePage: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickDelete: PropTypes.func,
  mapAprrovals: PropTypes.func
};

function mapStateToProps(state) {
  return {
    ...state.aprrovalStore,
    ...state.setupDialogStore
  };
}

export default connect(mapStateToProps)(AprrovalTableContainer);
