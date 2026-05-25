import React, { Component, Fragment } from 'react';
import { SCREEN_NAME } from 'const/common';
import { tableScroll } from 'const/styleConstant';
import PropTypes from 'prop-types';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';

class WorkingPriorityTable extends Component {
  render() {
    const { workingPriorities, pagination, loading, filterBy } = this.props;
    return (
      <Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.WORKING_PRIORITY_LIST.key}TableData`}
          loading={loading}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={workingPriorities}
          pageSize={pagination.pageSize}
          column={this.props.displayColumns}
          className={`max-content-carmanage ${tableScroll}`}
          pagination={pagination}
          allowSelection
          filterBy={filterBy}
        />
      </Fragment>
    );
  }
}

WorkingPriorityTable.propTypes = {
  loading: PropTypes.bool,
  workingPriorities: PropTypes.arrayOf(PropTypes.object),
  pagination: PropTypes.shape({
    pageNo: PropTypes.number,
    pageSize: PropTypes.number,
    totalPage: PropTypes.number,
    totalRecord: PropTypes.number
  }),
  handleOnChangePage: PropTypes.func
};

export default WorkingPriorityTable;
