// import libarary
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { SCREEN_NAME } from 'const/common';
import moment from 'moment';
// import components
import { DailyTransportPlanTable } from 'Pages/DailyTransportPlanManagement/components';
import { mapColumns, preprocessingReportsFuncForDailyDriverSchedule } from 'Pages/DailyTransportPlanManagement/styles/utils';
import PropTypes from 'prop-types';
class DailyTransportPlanTableContainer extends Component {
  shouldComponentUpdate(nextProps, nextStates) {
    const propsChange = ['displayColumns', 'dailyTransportPlans', 'pagination', 'listLoading', 'deleteLoading'].some(
      (field) => this.props[field] !== nextProps[field]
    );
    return propsChange;
  }
  mapDailyTransportPlans(dailyTransportPlans, pagination) {
    const mappedDailyTransportPlans = this.props.mapDailyTransportPlans(dailyTransportPlans, pagination);
    return mappedDailyTransportPlans;
  }

  mapPagination(pagination) {
    const { handleOnChangePage, loading } = this.props;
    return {
      customizable: loading || pagination.totalPage <= 1,
      onChange: handleOnChangePage,
      total: pagination.totalRecord,
      current: pagination.pageNo,
      pageSize: pagination.pageSize
    };
  }

  render() {
    const { dailyTransportPlans, pagination, listLoading, deleteLoading, onClickOpenFormModal } = this.props;
    const displayColumns = mapColumns(
      moment().format('yyyy-MM-DD'),
      this.props.displayColumns,
      this.props.screenName,
      this.props.searchFormData
    );
    const mappedDailyTransportPlans =
      this.props.screenName === SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.key
        ? this.mapDailyTransportPlans(dailyTransportPlans, pagination)
        : preprocessingReportsFuncForDailyDriverSchedule(dailyTransportPlans, displayColumns, onClickOpenFormModal);
    const mappedPagination = this.mapPagination(pagination);
    return (
      <DailyTransportPlanTable
        displayColumns={displayColumns}
        dailyTransportPlans={
          this.props.screenName === SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.key
            ? mappedDailyTransportPlans
            : mappedDailyTransportPlans.data
        }
        pagination={mappedPagination}
        loading={listLoading || deleteLoading}
        handleOnChangePage={this.handleOnChangePage}
        aggregations={mappedDailyTransportPlans.aggregations ?? []}
        screenName={this.props.screenName}
        onSearch={this.props.onClickSearch}
      />
    );
  }
}

DailyTransportPlanTableContainer.propTypes = {
  handleOnChangePage: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickDelete: PropTypes.func,
  mapDailyTransportPlans: PropTypes.func
};

function mapStateToProps(state) {
  return {
    ...state.dailyTransportPlanStore,
    ...state.setupDialogStore
  };
}

export default connect(mapStateToProps)(DailyTransportPlanTableContainer);
