import React, { Component, Fragment } from 'react';
import { SCREEN_NAME } from 'const/common';
import PropTypes from 'prop-types';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';

class WorkingHistoryTable extends Component {
  render() {
    const { workingHistories, pagination, loading } = this.props;
    return (
      <Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.WORKING_HISTORY_LIST.key}TableData`}
          loading={loading}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={workingHistories}
          pageSize={pagination.pageSize}
          column={this.props.displayColumns}
          className="max-content-carmanage"
          pagination={pagination}
          allowSelection
        />
      </Fragment>
    );
  }
}

WorkingHistoryTable.propTypes = {
  loading: PropTypes.bool,
  workingHistories: PropTypes.arrayOf(PropTypes.object),
  pagination: PropTypes.shape({
    pageNo: PropTypes.number,
    pageSize: PropTypes.number,
    totalPage: PropTypes.number,
    totalRecord: PropTypes.number
  }),
  handleOnChangePage: PropTypes.func
};

export default WorkingHistoryTable;
