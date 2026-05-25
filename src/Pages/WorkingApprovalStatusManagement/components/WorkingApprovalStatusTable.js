import React, { Component, Fragment } from 'react';
import { SCREEN_NAME } from 'const/common';
import PropTypes from 'prop-types';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';

class WorkingApprovalStatusTable extends Component {
  render() {
    const { workingApprovalStatuses, pagination, loading } = this.props;
    return (
      <Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.WORKING_APPROVAL_STATUS_LIST.key}TableData`}
          loading={loading}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={workingApprovalStatuses}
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

WorkingApprovalStatusTable.propTypes = {
  loading: PropTypes.bool,
  workingApprovalStatuses: PropTypes.arrayOf(PropTypes.object),
  pagination: PropTypes.shape({
    pageNo: PropTypes.number,
    pageSize: PropTypes.number,
    totalPage: PropTypes.number,
    totalRecord: PropTypes.number
  }),
  handleOnChangePage: PropTypes.func
};

export default WorkingApprovalStatusTable;
