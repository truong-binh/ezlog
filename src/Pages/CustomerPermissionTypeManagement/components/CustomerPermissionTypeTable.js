import React, { Component, Fragment } from 'react';
import { SCREEN_NAME } from 'const/common';
import { tableScroll } from 'const/styleConstant';
import PropTypes from 'prop-types';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';

class CustomerPermissionTypeTable extends Component {
  render() {
    const { customerPermissionTypes, pagination, loading } = this.props;
    return (
      <Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.CUSTOMER_PERMISSION_TYPE_LIST.key}TableData`}
          loading={loading}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={customerPermissionTypes}
          pageSize={pagination.pageSize}
          column={this.props.displayColumns}
          className={`max-content-carmanage ${tableScroll}`}
          pagination={pagination}
          allowSelection
          {...this.props}
        />
      </Fragment>
    );
  }
}

CustomerPermissionTypeTable.propTypes = {
  loading: PropTypes.bool,
  customerPermissionTypes: PropTypes.arrayOf(PropTypes.object),
  pagination: PropTypes.shape({
    pageNo: PropTypes.number,
    pageSize: PropTypes.number,
    totalPage: PropTypes.number,
    totalRecord: PropTypes.number
  }),
  handleOnChangePage: PropTypes.func
};

export default CustomerPermissionTypeTable;
