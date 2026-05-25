import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import { normalizeToOptions } from 'commons/SelectUtils';
import { composeDriverName, dispatchFunctionMap } from 'commons/utils';
import { SCREEN_NAME } from 'const/common';
import { styleWithScrollTableV2 } from 'const/styleConstant';
import PropTypes from 'prop-types';
import { change } from 'redux-form';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';

import { DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME } from '.';
class DailyTransportPlanTable extends Component {
  setValueSearchAndSearch = (data) => {
    this.props.change(DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME, 'CustomerName', data.Customer);
    this.props.change(DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME, 'DispatchPersonnel', data.DispatchPersonnel);
    this.props.change(DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME, 'CustomsDeclarationNo', data.CustomsDeclarationNo);
    this.props.change(DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME, 'BillBookingNo', data.BillBookingNo);
    this.props.change(DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME, 'ConsignmentCode', data.ConsignmentCode);
    this.props.change(DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME, 'ShippingLine', data.VesselName);
    this.props.change(DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME, 'Destination', data.DeliveredPoint);
    this.props.change(DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME, 'StartingPoint', data.ReceivedPoint);
    this.props.change(DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME, 'ContSerialNo', data.ContNo);
    this.props.change(DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME, 'applydate', data.ApplyDate);
    this.props.change(DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME, 'cutOffDate', data.CutOfDate);
    this.props.change(DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME, 'ConsignmentGoodsType', data.ConsignmentGoodsTypeTxt);
    this.props.change(DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME, 'Note', data.Note);
    this.props.onSearch();
  };
  render() {
    const { dailyTransportPlans, pagination, loading, aggregations } = this.props;
    return (
      <Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.key}TableData`}
          loading={loading}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={dailyTransportPlans}
          pageSize={pagination.pageSize}
          column={this.props.displayColumns}
          className={styleWithScrollTableV2('max-content-carmanage')}
          pagination={{
            customizable: loading,
            total: pagination && pagination.totalRecord ? pagination.totalRecord : 0,
            current: pagination && pagination.pageNo ? pagination.pageNo : 1,
            onChange: (e) => this.onChangePage(e),
            onChangePageSize: this.props.allowChangePageSize ? this.handleOnChangePageSize : null
          }}
          allowSelection
          summaryBy={
            this.props.screenName === SCREEN_NAME.DAILY_TRANSPORT_PLAN_SHEDULE.key
              ? {
                  label: 'Tổng',
                  aggregations: aggregations.map((field) => ({
                    ...field,
                    func: 'sum'
                  }))
                }
              : null
          }
          // freezeColumns={this.props.screenName === SCREEN_NAME.DAILY_TRANSPORT_PLAN_SHEDULE.key ? [2, 3, 4, 5] : []}
          filterBy={{
            Customer: 'input',
            ConsignmentCode: 'input',
            BillBookingNo: 'input',
            DispatchPersonnel: { options: this.props.dispatchPersons, isNotMulti: true },
            CustomsDeclarationNo: 'input',
            VesselName: 'input',
            DeliveredPoint: 'input',
            ReceivedPoint: 'input',
            ContNo: 'input',
            ApplyDate: 'datetime',
            CutOfDate: 'datetime',
            ConsignmentGoodsTypeTxt: 'input',
            Note: 'input',
            onSearch: this.setValueSearchAndSearch
          }}
          columnsFixed={4}
        />
      </Fragment>
    );
  }
}

DailyTransportPlanTable.propTypes = {
  loading: PropTypes.bool,
  dailyTransportPlans: PropTypes.arrayOf(PropTypes.object),
  pagination: PropTypes.shape({
    pageNo: PropTypes.number,
    pageSize: PropTypes.number,
    totalPage: PropTypes.number,
    totalRecord: PropTypes.number
  }),
  handleOnChangePage: PropTypes.func
};
const mapStateToProps = (state) => {
  return {
    ...state,
    dispatchPersons: normalizeToOptions(state.employeesReducer.listAll, composeDriverName)
  };
};

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    change
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(DailyTransportPlanTable);
