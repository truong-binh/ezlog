import React, { Component, Fragment } from 'react';
import { SCREEN_NAME } from 'const/common';
import { styleWithScrollTable } from 'const/styleConstant';
import PropTypes from 'prop-types';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';

class WorkingTable extends Component {
  render() {
    const { workings, loading } = this.props;
    return (
      <Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.WORKING_LIST.key}TableData`}
          loading={loading}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          isBulkData
          dataSource={workings}
          column={this.props.displayColumns}
          className={`${styleWithScrollTable('max-content-carmanage')} working-table-custom`}
          allowSelection
          pagination={{ customizable: true }}
          columnsFixed={2}
        />
      </Fragment>
    );
  }
}

WorkingTable.propTypes = {
  loading: PropTypes.bool,
  workings: PropTypes.arrayOf(PropTypes.object),
  pagination: PropTypes.shape({
    pageNo: PropTypes.number,
    pageSize: PropTypes.number,
    totalPage: PropTypes.number,
    totalRecord: PropTypes.number
  }),
  handleOnChangePage: PropTypes.func
};

export default WorkingTable;
