import React, { Component,Fragment } from 'react';
import { SCREEN_NAME } from 'const/common';
import { tableScroll } from 'const/styleConstant';
import PropTypes from 'prop-types';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';

class WorkGroupTable extends Component {
  render() {
    const { workGroups, pagination, loading, filterBy } = this.props;
    return (
      <Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.WORK_GROUP_LIST.key}TableData`}
          loading={loading}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={workGroups}
          pageSize={pagination.pageSize}
          column={this.props.displayColumns}
          className={`max-content-carmanage ${tableScroll} custom-table-v2`}
          pagination={pagination}
          allowSelection
          filterBy = {filterBy}
        />
      </Fragment>
    );
  }
}

WorkGroupTable.propTypes = {
  loading: PropTypes.bool,
  workGroups: PropTypes.arrayOf(PropTypes.object),
  pagination: PropTypes.shape({
    pageNo: PropTypes.number,
    pageSize: PropTypes.number,
    totalPage: PropTypes.number,
    totalRecord: PropTypes.number
  }),
  handleOnChangePage: PropTypes.func
};

export default WorkGroupTable;
