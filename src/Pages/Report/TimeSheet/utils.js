import React from 'react';
// import './style.css';
import { normalizeInputToReadableString } from 'commons/MathUtils';
import moment from 'moment';

import { EXMAPLE_DATA } from './data';

const itemSample = {
  AllowFormula: false,
  DisplayInFormular: false,
  DisplayStatus: true,
  DisplayStatusInFormula: false,
  Formula: '',
  LastIndex: false,
  RequirementValue: false,
  ScreenDisplayText: null,
  ScreenName: 'DailyTransportPlanSchedule',
  Size: 65,
  TableRef: null,
  UserId: 2,
  bodyStyle: { maxWidth: 65, minWidth: 65 },
  headerStyle: { maxWidth: 65, minWidth: 65 },
  SysSettingGrids: [],
  IsAdditionColumns: true
};



export function mapColumns(columns, searchFormData) {
  searchFormData = { monthYear: moment(searchFormData).format('yyyy-MM') };

  const newObj ={
    Fr:'T6',
    Sa:'T7',
    Su:"Cn",
    Mo:'T2',
    Tu:'T3',
    We:'T4',
    Th:'T5'
    }
  if (columns.length > 1) {
    let col = [];
    let totalDays = searchFormData?.monthYear ? moment(searchFormData.monthYear).daysInMonth() : moment().daysInMonth();
    for (let j = 1; j <= totalDays; j++) {
      let currentYear = searchFormData?.monthYear
        ? moment(searchFormData.monthYear).format('yyyy')
        : moment().format('yyyy');
      let currentMonth = searchFormData?.monthYear
        ? moment(searchFormData.monthYear).format('MM')
        : moment().format('MM');
      let SysSettingGrids = [];
      let itemParent = {
        index: currentMonth + '',
        label: newObj[moment(`${currentYear}/${currentMonth}/${j}`).format('dd')],
        ColumnName: currentMonth + '',
        DisplayText: `${currentMonth}/${currentYear}`,
        ...itemSample
      };
      SysSettingGrids.push({
        index: `${currentMonth}${j}`,
        label: `${j}`,
        ParentColumn: itemParent.index,
        ColumnName: `${currentMonth}${j}`,
        DisplayText: `${j}/${currentMonth}`,
        ...itemSample
      });
      itemParent.SysSettingGrids = SysSettingGrids;
      col.push(itemParent);
    }

    let columnsDisplay = [...columns, ...col];
    return columnsDisplay;
  }
  return columns;
}

export function addAggregations(displayColumns) {
  const a = displayColumns[displayColumns?.length - 1].SysSettingGrids?.map((el) => {
    return { index: el.index, maskIndex: `${el.index}forSum` };
  });
  return a;
}

export function preprocessingReportsFuncForDailyDriverSchedule(reports, displayColumns, onClickOpenFormModal) {
  const result = reports?.map((item, index) => {
    item.DailyTransportPlanInfos.map((trip, i) => {
      trip.TransportPlanNumber = item.TransportPlanNumber ?? 0;
      const TruckingTripNumber = trip.TruckingTripNumber ?? 0;
      const TotalTripPlan = trip.TotalTripPlan ?? 0;
      // const a = displayColumns[displayColumns?.length - 1].SysSettingGrids?.map((el, j) => {
      if (i <= displayColumns[displayColumns?.length - 1]?.SysSettingGrids?.length) {
        item[displayColumns[displayColumns?.length - 1]?.SysSettingGrids[i]?.index] = (
          <div
            className={
              moment(trip.ApplyDate).diff(moment().format('yyyy-MM-DD'), 'days') === 0
                ? 'payment_color'
                : 'fomat_currency'
            }
            style={{ cursor: 'pointer', textAlign: 'right' }}
            onClick={() => onClickOpenFormModal(trip)}
          >{`${TotalTripPlan}/${TruckingTripNumber}`}</div>
        );
        item[`${displayColumns[displayColumns?.length - 1]?.SysSettingGrids[i]?.index}forSum`] = TruckingTripNumber;
      }
      if (moment(trip.ApplyDate).diff(moment().format('yyyy-MM-DD'), 'days') === 0) {
        item.TodayTrip = trip.TruckingTripNumber;
      }
      return;
      // });
    });
    return {
      ...item,
      STT: index + 1,
      Customer: item.Customer?.CustomerName ?? '',
      TotalWeight: item.TotalWeight ? normalizeInputToReadableString(item.TotalWeight) : 0
    };
  });
  const aggregations = addAggregations(displayColumns, result);
  return { data: result, aggregations: aggregations };
}

export function preprocessingReportsForProductSalary() {
  const result = Array.isArray(EXMAPLE_DATA)
    ? EXMAPLE_DATA.map((item) => {
        return { ...item };
      })
    : [];

  return result;
}
