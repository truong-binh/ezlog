import React, { Component, Fragment } from 'react';
import {
  SCREEN_NAME
  // DRIVER_PLAN_HIGHLIGHT_COLORS
} from 'const/common';
import { styleWithScrollTable } from 'const/styleConstant';
import PropTypes from 'prop-types';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';
// import { isNull } from '../../../commons/utils';

class AprrovalTable extends Component {
  render() {
    const { aprrovals, pagination, loading, filterBy } = this.props;
    return (
      <Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.APRROVAL_LIST.key}TableData`}
          loading={loading}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={aprrovals}
          pageSize={pagination.pageSize}
          column={this.props.displayColumns}
          className={styleWithScrollTable('max-content-carmanage tableScrollNav')}
          pagination={pagination}
          allowSelection
          filterBy={filterBy}
        />
      </Fragment>
    );
  }
}

AprrovalTable.propTypes = {
  loading: PropTypes.bool,
  aprrovals: PropTypes.arrayOf(PropTypes.object),
  pagination: PropTypes.shape({
    pageNo: PropTypes.number,
    pageSize: PropTypes.number,
    totalPage: PropTypes.number,
    totalRecord: PropTypes.number
  }),
  handleOnChangePage: PropTypes.func
};

export default AprrovalTable;
