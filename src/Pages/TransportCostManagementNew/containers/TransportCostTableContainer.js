// import libarary
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { TransportCostNewTable } from 'Pages/TransportCostManagementNew/components';
import PropTypes from 'prop-types';
// import components

class TransportCostNewTableContainer extends Component {
  mapTransportCostNews(transportCostNews, pagination) {
    // console.log('TransportCostNewTableContainer mapTransportCostNews START', aprrovals, pagination);
    const mappedTransportCostNews = this.props.mapTransportCostNews(transportCostNews, pagination);
    // console.log('TransportCostNewTableContainer mapTransportCostNews END', mappedTransportCostNews);
    return mappedTransportCostNews;
  }

  mapPagination(pagination) {
    const { handleOnChangePage, loading } = this.props;
    return {
      // customizable: loading || pagination.totalPage <= 1,
      customizable: true,
      onChange: handleOnChangePage,
      total: pagination.totalRecord,
      current: pagination.pageNo,
      pageSize: pagination.pageSize
    };
  }

  render() {
    const { transportCostNews, pagination, listLoading, deleteLoading, displayColumns } = this.props;
    const mappedTransportCostNews = this.mapTransportCostNews(transportCostNews, pagination);
    const mappedPagination = this.mapPagination(pagination);

    return (
      <TransportCostNewTable
        displayColumns={displayColumns}
        aprrovals={mappedTransportCostNews}
        pagination={mappedPagination}
        loading={listLoading || deleteLoading}
        handleOnChangePage={this.handleOnChangePage}
      />
    );
  }
}

TransportCostNewTableContainer.propTypes = {
  handleOnChangePage: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickDelete: PropTypes.func,
  mapTransportCostNews: PropTypes.func
};

function mapStateToProps(state) {
  return {
    ...state.TransportCostNewStore,
    ...state.setupDialogStore
  };
}

export default connect(mapStateToProps)(TransportCostNewTableContainer);
