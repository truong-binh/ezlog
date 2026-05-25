import React, { Component, Fragment, PureComponent } from 'react';
import { SCREEN_NAME } from 'const/common';
import { tableScroll } from 'const/styleConstant';
import PropTypes from 'prop-types';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';

class QuotationTable extends PureComponent {
  render() {
    const { quotations, pagination, loading, filterBy } = this.props;
    const defaultSearch = JSON.parse(localStorage.getItem('defaultSearchQuotaion'));
    return (
      <Fragment>
        <CustomizeTable
          {...this.props}
          id={`${SCREEN_NAME.QUOTATION_LIST.key}TableData`}
          loading={loading}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={quotations}
          pageSize={pagination.pageSize}
          column={this.props.displayColumns}
          className={`max-content-carmanage ${tableScroll}`}
          pagination={pagination}
          allowSelection
          filterBy={filterBy}
          defaultSearch={defaultSearch}
          columnsFixed={2}
          formatRow={[
            {
              condition: (item) => true,
              style: {
                backgroundColor: '#ffffff'
              }
            }
          ]}
        />
      </Fragment>
    );
  }
}

QuotationTable.propTypes = {
  loading: PropTypes.bool,
  quotations: PropTypes.arrayOf(PropTypes.object),
  pagination: PropTypes.shape({
    pageNo: PropTypes.number,
    pageSize: PropTypes.number,
    totalPage: PropTypes.number,
    totalRecord: PropTypes.number
  }),
  handleOnChangePage: PropTypes.func,
  onFilterSearch: PropTypes.func
};

export default QuotationTable;
