import React, { Component,Fragment } from 'react';
import { isNull } from 'commons/utils';
import { DRIVER_PLAN_HIGHLIGHT_COLORS,SCREEN_NAME } from 'const/common';
import { styleWithScrollTable } from 'const/styleConstant.js';
import PropTypes from 'prop-types';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';

class WorkingTypeTable extends Component {
  render() {
    const { workingTypes, pagination, loading, filterBy } = this.props;
    return (
      <Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.WORKING_TYPE_LIST.key}TableData`}
          loading={loading}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={workingTypes}
          pageSize={pagination.pageSize}
          column={this.props.displayColumns}
          className={styleWithScrollTable('max-content-carmanage')} 
          pagination={pagination}
          allowSelection
          filterBy = {filterBy}
        />
      </Fragment>
    );
  }
}

WorkingTypeTable.propTypes = {
  loading: PropTypes.bool,
  workingTypes: PropTypes.arrayOf(PropTypes.object),
  pagination: PropTypes.shape({
    pageNo: PropTypes.number,
    pageSize: PropTypes.number,
    totalPage: PropTypes.number,
    totalRecord: PropTypes.number
  }),
  handleOnChangePage: PropTypes.func
};

export default WorkingTypeTable;
