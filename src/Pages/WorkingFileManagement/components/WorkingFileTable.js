import React, { Component, Fragment } from 'react';
import { SCREEN_NAME } from 'const/common';
import PropTypes from 'prop-types';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';

class WorkingFileTable extends Component {
  render() {
    const { workingFiles, pagination, loading } = this.props;
    return (
      <Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.WORKING_FILE_LIST.key}TableData`}
          loading={loading}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={workingFiles}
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

WorkingFileTable.propTypes = {
  loading: PropTypes.bool,
  workingFiles: PropTypes.arrayOf(PropTypes.object),
  pagination: PropTypes.shape({
    pageNo: PropTypes.number,
    pageSize: PropTypes.number,
    totalPage: PropTypes.number,
    totalRecord: PropTypes.number
  }),
  handleOnChangePage: PropTypes.func
};

export default WorkingFileTable;
