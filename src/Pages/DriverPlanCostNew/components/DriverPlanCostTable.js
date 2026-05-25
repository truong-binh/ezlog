import React, { Component, Fragment } from 'react';
import { isFieldEqual, isNull } from 'commons/utils';
import { DRIVER_PLAN_HIGHLIGHT_COLORS, SCREEN_NAME } from 'const/common';
import { tableScroll } from 'const/styleConstant';
import PropTypes from 'prop-types';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';

class DriverPlanCostTable extends Component {
  mapPagination(pagination) {
    const { handleOnChangePage } = this.props;
    return {
      // customizable: loading || pagination.totalPage <= 1,
      customizable: true,
      onChange: handleOnChangePage,
      total: pagination.totalRecord,
      current: pagination.pageNo,
      pageSize: pagination.pageSize,
      onChangePageSize: this.props.onChangePageSize
    };
  }

  handleClick = (event, action) => {
    this.props.handleClickContextMenu(event, action);
  };

  shouldComponentUpdate(nextProps) {
    const driverPlanOrPaginationIsChanged = ['pagination', 'loading'].some(
      (field) => !isFieldEqual(this.props[field], nextProps[field])
    );
    if (driverPlanOrPaginationIsChanged) {
      return true;
    }
    return false;
  }

  render() {
    const { driverPlans, pagination, loading } = this.props;
    // const length = driverPlans.reduce((sum, item) => sum + item.TruckingPlanGroups.length, 0);
    // console.log(length);
    return (
      <Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.DRIVER_PLAN_COST_LUONG_GA.key}TableData`}
          loading={loading}
          hover
          bordered
          striped
          responsive
          // isColumnFixed
          columnsFixed={3}
          // fixedColumns = {['licencePlate', 'transportCompanyAbbr']}
          ref={this.table}
          dataSource={driverPlans}
          pageSize={pagination.pageSize}
          column={this.props.displayColumns}
          className={`max-content-carmanage ${tableScroll}`}
          pagination={this.mapPagination(pagination)}
          allowSelection
          keepPositionWhenChangeData
          formatRow={[
            {
              condition: (item) => !isNull(item.JoiningTruckingPlanId),
              style: {
                backgroundColor: DRIVER_PLAN_HIGHLIGHT_COLORS.JOINING_DRIVER_PLAN,
                fontWeight: 500
              }
            }
          ]}
          contextMenuProps={{
            showContextMenu: true,
            contextMenus: [
              {
                icon: 'fa fa-edit',
                color: 'warning',
                text: 'Sửa'
              },
              {
                icon: 'fa fa-trash',
                color: 'danger',
                text: 'Xóa'
              }
              // {
              //   icon: 'fa fa-copy',
              //   color: 'info',
              //   text: 'Nhân bản'
              // }
            ],
            handleClick: this.handleClick
          }}
          filterBy={{
            licencePlate: 'select',
            transportCompanyAbbr: 'select',
            driverTxt: 'select',
            DriverPlanCode: 'input',
            customerTxt: 'select',
            consignmentTxt: 'input',
            truckingTypeTxt: 'select',
            goodsCategoryTxt: 'select',
            DepartureDate: 'select',
            ReturnDate: 'select',
            truckingDateTxt: 'select',
            routeName: 'input',
            contCategory: 'select',
            receiveStatusTxt: 'select',
            contSerialNo: 'select',
            Note: 'input',
            TrunckingStatus: 'select'
          }}
          summaryBy={{
            label: 'Tổng',
            aggregations: this.props.aggregations.map((value) => ({ index: value, func: 'sum' }))
          }}
        />
      </Fragment>
    );
  }
}

DriverPlanCostTable.propTypes = {
  loading: PropTypes.bool,
  driverPlans: PropTypes.arrayOf(PropTypes.object),
  pagination: PropTypes.shape({
    pageNo: PropTypes.number,
    pageSize: PropTypes.number,
    totalPage: PropTypes.number,
    totalRecord: PropTypes.number
  }),
  handleOnChangePage: PropTypes.func,
  onChangePageSize: PropTypes.func
};

export default DriverPlanCostTable;
