import React, { Component, Fragment } from 'react';
import { isFieldEqual, isNull } from 'commons/utils';
import { DRIVER_PLAN_HIGHLIGHT_COLORS, SCREEN_NAME } from 'const/common';
import { styleWithScrollTableV2 } from 'const/styleConstant';
import PropTypes from 'prop-types';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';

const TRUCKING_TYPE_ID = [
  { value: 1, label: 'Hàng rời' },
  { value: 2, label: 'Hàng cont' },
  { value: 3, label: 'Hàng kiện' }
];

class DriverPlanCostTable extends React.PureComponent {
  mapPagination(pagination) {
    const { handleOnChangePage, loading } = this.props;
    return {
      customizable: this.state.isLoading,
      total: pagination && pagination.totalRecord ? pagination.totalRecord : 0,
      current: pagination && pagination.pageNo ? pagination.pageNo : 1,
      onChange: (e) => this.onChangePage(e),
      onChangePageSize: this.props.allowChangePageSize ? this.handleOnChangePageSize : null
    };
  }

  handleOnChangePageSize = (pageSize) => {
    if (this.props.searchUrl) {
      let searchParams = {};
      if (this.props.customSearch && this.props.customSearch.render) {
        searchParams = this.props.customSearch.extractSearchParams(this.props.search);
      } else {
        searchParams = {
          value: this.props.search.textSearch,
          fromdate: this.props.search.startDate.format('YYYY-MM-DD'),
          todate: this.props.search.endDate.format('YYYY-MM-DD')
        };
      }
      this.fetchReports(this.props.searchUrl, this.props.pagination.page, pageSize, searchParams);
    }
  };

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

  setValueSearchAndSearch = (data) => {
    this.props.setValueSearchAndSearch(data);
  };

  render() {
    const { driverPlans, pagination, loading, statusList } = this.props;
    return (
      <Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.DRIVER_PLAN_COST.key}TableData`}
          loading={loading}
          hover
          bordered
          striped
          responsive
          columnsFixed={3}
          ref={this.table}
          dataSource={driverPlans}
          pageSize={pagination.pageSize}
          column={this.props.displayColumns}
          className={styleWithScrollTableV2('max-content-carmanage')}
          pagination={{
            // customizable:{loading},
            customizable: true,
            total: pagination && pagination.totalRecord ? pagination.totalRecord : 0,
            current: pagination && pagination.pageNo ? pagination.pageNo : 1,
            onChange: (e) => this.onChangePage(e),
            onChangePageSize: this.props.allowChangePageSize ? this.handleOnChangePageSize : null
          }}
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
              },
              {
                icon: 'fa fa-copy',
                color: 'info',
                text: 'Nhân bản'
              }
            ],
            handleClick: this.handleClick
          }}
          filterBy={{
            consignmentTxt: 'input',
            customerTxt: 'input',
            licencePlate: 'input',
            driverTxt: 'input',
            transportCompanyAbbr: 'input',
            trunkingStatusTxt: { options: this.props.statusList, isNotMulti: true },
            truckingTypeTxt: { options: TRUCKING_TYPE_ID, isNotMulti: true },
            onSearch: this.setValueSearchAndSearch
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
  handleOnChangePage: PropTypes.func
};

export default DriverPlanCostTable;
