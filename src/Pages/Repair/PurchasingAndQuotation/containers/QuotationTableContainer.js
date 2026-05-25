// import libarary
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { normalizeToOptions } from 'commons/SelectUtils';
import differenceInCalendarDays from 'date-fns/differenceInCalendarDays';
// import components
import { QuotationTable } from 'Pages/Repair/PurchasingAndQuotation/components';
import PropTypes from 'prop-types';

import { QUOTATION_TAB } from './QuotationListContainer';

class QuotationTableContainer extends Component {
  mapRecords(quotations, pagination) {
    const mappedQuotations = this.props.mapRecords(quotations, pagination);
    return mappedQuotations;
  }

  mapPagination(pagination = { pageNo: 1, pageSize: 20, totalPage: 1, totalRecord: 1 }) {
    const { handleOnChangePage, loading } = this.props;
    return {
      // customizable: loading || pagination?.totalPage <= 1,
      customizable: true,
      onChange: handleOnChangePage,
      total: pagination?.totalRecord,
      current: pagination?.pageNo,
      pageSize: pagination?.pageSize
    };
  }

  render() {
    const {
      quotations,
      pagination,
      listLoading,
      deleteLoading,
      displayColumns,
      purchasing,
      paginationPurchasing,
      loadingPurchasing,
      onFilterSearch,
      suppliers
    } = this.props;
    const records = this.props.activeTab === QUOTATION_TAB ? quotations : purchasing;
    const paginationRecord = this.props.activeTab === QUOTATION_TAB ? pagination : paginationPurchasing;
    const mappedQuotations = this.mapRecords(records, paginationRecord);
    const mappedPagination = this.mapPagination(paginationRecord);
    const isQuotation = this.props.activeTab === QUOTATION_TAB;
    const filterBy =
      this.props.activeTab === QUOTATION_TAB
        ? {
            Content: 'input',
            SparePart: 'input',
            Status: { options: this.props.quotationStatus, isNotMulti: false },
            Requester: 'select',
            Approver: 'select',
            Excutor: 'select',
            QuotationDetailApprover: 'select',
            OrderCode: 'input',
            RequestDate: 'select',
            ApproverDate: 'select',
            QuotationDetailApprovedDate: 'select',
            actions: 'buttonDelete',
            onSearch: onFilterSearch
          }
        : {
            Code: 'input',
            SparePartName: 'input',
            Provider: suppliers,
            Origination: 'input',
            onSearch: onFilterSearch
          };

    return (
      <QuotationTable
        displayColumns={displayColumns}
        quotations={mappedQuotations}
        pagination={mappedPagination}
        loading={listLoading || deleteLoading || loadingPurchasing}
        handleOnChangePage={this.handleOnChangePage}
        onFilterSearch={onFilterSearch}
        filterBy={filterBy}
        formatRow={[
          {
            condition: (item) =>
              item?.ApprovedDeadlineOrigin &&
              differenceInCalendarDays(new Date(), new Date(item?.ApprovedDeadlineOrigin)) > 0,
            style: {
              backgroundColor: 'rgb(255, 237, 163)'
            }
          },
          {
            condition: (item) => item?.HasDeletedSomewhere,
            style: {
              // backgroundColor: '#FF6666',
              backgroundColor: 'rgb(238, 153, 102)'
            }
          }
        ]}
        // filterBy={
        //   isQuotation
        //     ? {
        //         Status: 'select',
        //         OrderCode: 'input',
        //         Requester: 'select',
        //         Excutor: 'select',
        //         RequestDate: 'select',
        //         Approver: 'select',
        //         ApproverDate: 'select',
        //         QuotationDetailApprovedDate: 'select'
        //       }
        //     : undefined
        // }
      />
    );
  }
}

QuotationTableContainer.propTypes = {
  handleOnChangePage: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickDelete: PropTypes.func,
  mapRecords: PropTypes.func,
  activeTab: PropTypes.number
};

function mapStateToProps(state) {
  const quotationStatus = state.statusInfoStore.allStatus
    .filter((status) => status.StatusCategoryId === 11 || status.StatusCategoryId === 10)
    .map((item) => ({ value: item.Id, label: item.StatusName }));
  return {
    ...state.quotationStore,
    ...state.setupDialogStore,
    quotationStatus: quotationStatus,
    purchasing: state.ImportSparePartStore?.dataPerPage?.data?.data,
    paginationPurchasing: state.ImportSparePartStore?.dataPerPage?.data?.pagination,
    loadingPurchasing: state.ImportSparePartStore.isLoading,
    suppliers: normalizeToOptions(state.supplierStore.suppliers, 'CustomerName')
  };
}

export default connect(mapStateToProps)(QuotationTableContainer);
