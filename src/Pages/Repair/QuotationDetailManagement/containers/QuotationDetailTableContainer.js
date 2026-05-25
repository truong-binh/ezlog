// import libarary
import React, { Component } from 'react';
import { connect } from 'react-redux';
// import components
import { QuotationDetailTable } from 'Pages/Repair/QuotationDetailManagement/components';
import { APPROVED_STATUS_QUOTATION } from 'Pages/Repair/QuotationDetailManagement/components/QuotationDetailForm';
import PropTypes from 'prop-types';

class QuotationDetailTableContainer extends Component {
  mapQuotationDetails(quotationDetails, pagination) {
    const mappedQuotationDetails = this.props.mapQuotationDetails(quotationDetails, pagination);
    return mappedQuotationDetails;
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
    const {
      quotationDetails,
      pagination,
      listLoading,
      deleteLoading,
      displayColumns,
      displayColumnsPrint
    } = this.props;
    const mappedQuotationDetails = this.mapQuotationDetails(quotationDetails, pagination);
    const mappedPagination = this.mapPagination(pagination);

    return (
      <QuotationDetailTable
        displayColumns={displayColumns}
        quotationDetails={mappedQuotationDetails}
        pagination={mappedPagination}
        loading={listLoading || deleteLoading}
        handleOnChangePage={this.handleOnChangePage}
        formatRow={[
          {
            condition: (item) =>
              item.ListSparePartComparisons &&
              item.ListSparePartComparisons.some(
                (comparison) => comparison?.ApprovalStatusId === APPROVED_STATUS_QUOTATION
              ),
            style: {
              backgroundColor: 'rgb(255, 237, 163)'
            }
          },
          {
            condition: (item) =>
              item.ListSparePartComparisons &&
              item.ListSparePartComparisons.some((comparison) => comparison?.HasDeletedSomewhere),
            style: {
              backgroundColor: 'rgb(238, 153, 102)'
            }
          }
        ]}
        displayColumnsPrint={displayColumnsPrint}
      />
    );
  }
}

QuotationDetailTableContainer.propTypes = {
  handleOnChangePage: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickDelete: PropTypes.func,
  mapQuotationDetails: PropTypes.func
};

function mapStateToProps(state) {
  return {
    ...state.quotationDetailStore,
    ...state.setupDialogStore
  };
}

export default connect(mapStateToProps)(QuotationDetailTableContainer);
