import React, { Component, Fragment } from 'react';
import { SCREEN_NAME } from 'const/common';
import PropTypes from 'prop-types';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';

class WorkingStatusTable extends Component {
  render() {
    const { workingStatuses, pagination, loading } = this.props;
    return (
      <Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.WORKING_STATUS_LIST.key}TableData`}
          loading={loading}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={workingStatuses}
          pageSize={pagination.pageSize}
          column={this.props.displayColumns}
          className="max-content-carmanage tableScroll"
          pagination={pagination}
          allowSelection
        />
      </Fragment>
    );
  }
}

WorkingStatusTable.propTypes = {
  loading: PropTypes.bool,
  workingStatuses: PropTypes.arrayOf(PropTypes.object),
  pagination: PropTypes.shape({
    pageNo: PropTypes.number,
    pageSize: PropTypes.number,
    totalPage: PropTypes.number,
    totalRecord: PropTypes.number
  }),
  handleOnChangePage: PropTypes.func
};

export default WorkingStatusTable;
