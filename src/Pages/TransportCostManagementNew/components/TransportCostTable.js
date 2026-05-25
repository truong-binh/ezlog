import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import {
  SCREEN_NAME
  // DRIVER_PLAN_HIGHLIGHT_COLORS
} from 'const/common';
import { styleWithScrollTable } from 'const/styleConstant';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';
// import { isNull } from '../../../commons/utils';

class Index extends Component {
  render() {
    const { aprrovals, pagination, loading } = this.props;
    return (
      <Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.TRANSPORT_COST_NEW_LIST.key}TableData`}
          loading={loading}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={aprrovals}
          pageSize={pagination.pageSize}
          column={this.props.displayColumns}
          className={styleWithScrollTable('max-content-carmanage')}
          pagination={pagination}
          allowSelection
          filterBy={{
            PlateNo: 'select',
            GoodCategory: 'select'
          }}
          columnsFixed={6}
        />
      </Fragment>
    );
  }
}

// TransportCostNewTable.propTypes = {
//   loading: PropTypes.bool,
//   aprrovals: PropTypes.arrayOf(PropTypes.object),
//   pagination: PropTypes.shape({
//     pageNo: PropTypes.number,
//     pageSize: PropTypes.number,
//     totalPage: PropTypes.number,
//     totalRecord: PropTypes.number
//   }),
//   handleOnChangePage: PropTypes.func
// };
const mapStateToProps = (state) => ({
  ...state
});

export const TransportCostNewTable = connect(mapStateToProps)(React.memo(Index, areEqual));
function areEqual(prevProps, nextProps) {
  const isChangeField = ['TransportCostNewStore'].some((field) => prevProps[field] === nextProps[field]);
  if (isChangeField) {
    return true;
  } else {
    return false;
  }
}
