import React, { Component, Fragment } from 'react';
import { SCREEN_NAME } from 'const/common';
import { tableScroll } from 'const/styleConstant';
import PropTypes from 'prop-types';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';

class QuotationDetailTable extends Component {
  render() {
    const { quotationDetails, pagination, loading } = this.props;
    return (
      <Fragment>
        <CustomizeTable
          {...this.props}
          id={`${SCREEN_NAME.QUOTATION_DETAIL_LIST.key}TableData`}
          loading={loading}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={quotationDetails}
          pageSize={pagination.pageSize}
          column={this.props.displayColumns}
          className={`max-content-carmanage ${tableScroll}`}
          pagination={pagination}
          allowSelection
          columnsFixed={2}
        />
        {/* <div style={{ display: 'none' }}>
          <CustomizeTable
            {...this.props}
            id={`${SCREEN_NAME.QUOTATION_DETAIL_LIST.key}TableData`}
            loading={loading}
            hover
            bordered
            striped
            responsive
            ref={this.table}
            dataSource={quotationDetails}
            pageSize={pagination.pageSize}
            // column={this.props.displayColumns}
            className="max-content-carmanage"
            pagination={pagination}
            allowSelection
            isColumnFixed
            column={displayColumnsPrint}
          />
        </div> */}
      </Fragment>
    );
  }
}

QuotationDetailTable.propTypes = {
  loading: PropTypes.bool,
  quotationDetails: PropTypes.arrayOf(PropTypes.object),
  pagination: PropTypes.shape({
    pageNo: PropTypes.number,
    pageSize: PropTypes.number,
    totalPage: PropTypes.number,
    totalRecord: PropTypes.number
  }),
  handleOnChangePage: PropTypes.func
};

export default QuotationDetailTable;
