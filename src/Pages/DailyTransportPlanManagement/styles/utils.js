import React from 'react';
import { normalizeInputToReadableString, numberOf } from 'commons/MathUtils';
import { getObject, getValue } from 'commons/SelectUtils';
import { GOOD_TYPE } from 'const/common';
import moment from 'moment';

import './style.css';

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

export function mapColumns(fromDate, columns, screenName, searchFormData) {
  const ScreenName = ['DailyTransportPlanSchedule'];
  if (ScreenName.includes(screenName) && columns.length > 1) {
    let col = [];
    let currentYear = searchFormData?.monthYear
      ? moment(searchFormData.monthYear).format('yyyy')
      : moment().format('yyyy');
    let totalDays = searchFormData?.monthYear ? moment(searchFormData.monthYear).daysInMonth() : moment().daysInMonth();
    let currentMonth = searchFormData?.monthYear
      ? moment(searchFormData.monthYear).format('MM')
      : moment().format('MM');
    let SysSettingGrids = [];
    let itemParent = {
      index: currentMonth + '',
      label: `${currentMonth}/${currentYear}`,
      ColumnName: currentMonth + '',
      DisplayText: `${currentMonth}/${currentYear}`,
      ...itemSample
    };
    for (let j = 1; j <= totalDays; j++) {
      SysSettingGrids.push({
        index: `${currentMonth}${j}`,
        label: `${j}`,
        ParentColumn: itemParent.index,
        ColumnName: `${currentMonth}${j}`,
        DisplayText: `${j}/${currentMonth}`,
        ...itemSample
      });
    }

    itemParent.SysSettingGrids = SysSettingGrids;
    col.push(itemParent);

    let columnsDisplay = [...columns, ...col];
    return columnsDisplay;
  }
  return columns;
}

export function addAggregations(displayColumns, reports) {
  const a = displayColumns[displayColumns?.length - 1].SysSettingGrids?.map((el, j) => {
    return { index: el.index, maskIndex: `${el.index}forSum` };
  });
  return a;
}

export function preprocessingReportsFuncForDailyDriverSchedule(reports, displayColumns, onClickOpenFormModal) {
  const result = reports?.map((item, index) => {
    if (item.DailyTransportPlanInfos && Array.isArray(item.DailyTransportPlanInfos)) {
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
        if (
          moment(trip.ApplyDate).diff(
            moment()
              .add(1, 'days')
              .format('yyyy-MM-DD'),
            'days'
          ) === 0
        ) {
          item.TodayTrip = trip.TruckingTripNumber;
        }
        return;
        // });
      });
    }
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

export const commonPayloadCreateDriverPlan = {
  AssistantDriverId: null,
  EmployeeId: null,
  SemiTrailerId: null,
  VehicleCategoryId: null,
  TractorTrailerId: null,
  TransportCompanyId: null,
  TrunckingStatusId: 9,
  IsMerge: false,
  IsCombine: false,
  Id: 0,
  StandardOil: 0,
  PieceWage: 0,
  Distance: 0,
  TicketFee: null,
  MealAllowance: null,
  LawFee: null,
  TyreFee: 0,
  OtherFee: null,
  TravelAllowance: 0
};

export function renderTruckingDatePayload(date) {
  return {
    TruckingDate: moment().format('YYYY-MM-DD'),
    ReturnDate: date,
    DepartureDate: date
  };
}

function getContainerListPayload(params, isEmpty) {
  const { consignmentId, contCategory, contSerialNo, weight } = params;
  if (isEmpty) return [];
  return [
    {
      ConsignmentContainerId: consignmentId,
      ContCategoryId: contCategory,
      FullContSerialNo: contSerialNo,
      Weight: numberOf(weight ?? 0),
      RealTransportFeePrice: 0,
      ContractTransportFeePrice: 0,
      ItemNormId: 0,
      TruckingFee: 0,
      ContractTruckingFee: 0,
      TransportFeePrice: 0
    }
  ];
}

function renderTruckingPlanCustomer(route) {
  const {
    ConsignmentId,
    IsLoad,
    CustomerId,
    GoodTypeId,
    GoodsCategoryId,
    PlaceOfLiftingId,
    PlaceOfDroppingId,
    ConsignmentGoodsTypeId,
    Distance,
    DestinationId,
    StartingPointId,
    DepartureId,
    paramsGetContainerList,
    DeliveryDate,
    isEmpty
  } = route;
  return {
    TruckingTypeId: 2,
    DeliveryDate: checkReturnNullValue(isEmpty, DeliveryDate),
    PackingWeight: 0,
    TransportWeight: numberOf(paramsGetContainerList?.weight ?? 0),
    IsLoad,
    ReturnEmptyContainer: false,
    TakeMultiplePoint: false,
    CustomerId: checkReturnNullValue(isEmpty, getValue(CustomerId)),
    ConsignmentId: checkReturnNullValue(isEmpty, getValue(ConsignmentId)),
    GoodTypeId: checkReturnNullValue(isEmpty, getValue(GoodTypeId)),
    GoodsCategoryId: checkReturnNullValue(isEmpty, getValue(GoodsCategoryId)),
    PlaceOfLiftingId: checkReturnNullValue(isEmpty, PlaceOfLiftingId),
    PlaceOfDroppingId: checkReturnNullValue(isEmpty, PlaceOfDroppingId),
    ConsignmentGoodsTypeId: checkReturnNullValue(isEmpty, getValue(ConsignmentGoodsTypeId)),
    DestinationId,
    Distance,
    StartingPointId,
    ContainerList: getContainerListPayload(paramsGetContainerList, isEmpty),
    DepartureId,
    TicketFee: null,
    MealAllowance: null,
    LawFee: null,
    TyreFee: 0,
    OtherFee: null,
    TravelAllowance: 0,
    OilNorm: 0,
    AdditionalOil: 0,
    StandardOil: 0,
    Salary: null,
    PieceWage: 0,
    TrunckingStatusId: 9
  };
}

function checkReturnNullValue(isEmpty, value) {
  if (isEmpty) return null;
  return value;
}

export function renderPayloadCreateDriverPlan(routes, truckingDate) {
  let truckingPlanCustomer = [];
  routes.forEach((el, i) => {
    const plan = renderTruckingPlanCustomer(el);
    truckingPlanCustomer.push(plan);
  });
  const payload = {
    ...commonPayloadCreateDriverPlan,
    ...renderTruckingDatePayload(truckingDate),
    TruckingPlanCustomer: truckingPlanCustomer,
    Distance: truckingPlanCustomer.reduce((pre, next) => pre + numberOf(next.Distance ?? 0), 0)
  };
  return payload;
}
export function mapDropLiftOfPlaceWithRoutes(routes, address, isExportConsignmentType) {
  const mapIndex = isExportConsignmentType ? 1 : 0;
  let routesUpdate = [...routes];
  routesUpdate[mapIndex] = { ...routes[mapIndex], ...address, IsLoad: true, isEmpty: false };

  return routesUpdate;
}

export function createFormPayload(values, props) {
  const { consignments, customers } = props;
  const consignment = getObject(values.ConsignmentId, consignments);
  const customer = getObject(values.CustomerId, customers);
  const payload = {
    ...values,
    TruckingTripNumber: values.TruckingTripNumber ? numberOf(values.TruckingTripNumber) : 0,
    GoodTypeId: GOOD_TYPE.RETAIL_ODR_MNG,
    ConsignmentCode: consignment?.ConsignmentCode ?? null,
    PreConsignmentCode: customer?.PreConsignmentCode ?? null,
    Description: values.Note ?? '',
    PackingDate: values.PackingDate ? `${moment().format('YYYY-MM-DD')}T${values.PackingDate}` : null
  };
  const NUMBER_FIELDS = ['TotalWeight', 'VehicleWeight', 'PackageQuantity', 'VehicleQuantity', 'TruckingTypeId', 'Ton'];
  NUMBER_FIELDS.forEach((field) => (payload[field] = numberOf(values[field])));
  const SELECT_FIELDS = [
    'CustomerId',
    'GoodsCategoryId',
    'ConsignmentId',
    'PortId',
    'DestinationId',
    'ContainerYard',
    'ShellCategoryId',
    'ConsignmentGoodsTypeId',
    'ContainerReturnYard'
  ];
  SELECT_FIELDS.forEach((field) => (payload[field] = getValue(values[field])));
  payload.ConsignmentContainer = payload?.ConsignmentContainer?.map((item) => {
    return {
      ContCategoryId: getValue(item.ContCategoryId),
      ContQuantity: item.ContQuantity ? numberOf(item.ContQuantity) : null
    };
  });
  payload.DailyContainer = payload?.DailyContainer
    ? payload.DailyContainer.map((e) => {
        return { id: getValue(e) };
      })
    : [];
  return payload;
}
