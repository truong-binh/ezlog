import { caculatorTotalColumns, formmatDateToDDMMYYYYY, totalFunc } from 'commons/utils';
import { fommatCurrency } from 'commons/ValidateEditable';

import { fieldToCaculatorTotal } from '.';
export const GOOD_TYPE_IS_CONT = 2;
export const GOOD_TYPE_IS_NOT_CONT = 1;

export const mapTruckingPlan = (
  truckingPlans,
  address,
  consignmentCode,
  goodsCategoryName,
  truckingTypeId,
  totalWeight,
  contQuantity,
  truckingConsignmentInfo
) => {
  if (truckingPlans && truckingPlans.length === 0) return [];
  const mapTruckingPlan = truckingPlans.map((el, i) => {
    const receiveWeight = el.ReceiveWeight ? el.ReceiveWeight : 0;
    const deliveryWeight = el.DeliveryWeight ? el.DeliveryWeight : 0;
    const scaledOverallReceiveWeight = el.ScaledOverallReceiveWeight ? el.ScaledOverallReceiveWeight : 0;
    const scaledOverallDeliveryWeight = el.ScaledOverallDeliveryWeight ? el.ScaledOverallDeliveryWeight : 0;
    const totalDiff = parseFloat(scaledOverallReceiveWeight) - parseFloat(scaledOverallDeliveryWeight);
    const netWeight = el.NetWeight ? el.NetWeight : 0;
    const totalWeightNum = totalWeight ? totalWeight : 0;
    const contQuantityNum = contQuantity ? contQuantity : 0;
    const acceptableWastageWeight = truckingConsignmentInfo?.AcceptableWastageWeight ?? 0;

    const diff = parseFloat(receiveWeight) - parseFloat(deliveryWeight);
    const ReduceLimit =
      acceptableWastageWeight < 0
        ? 0
        : acceptableWastageWeight > 5
        ? acceptableWastageWeight
        : (acceptableWastageWeight * receiveWeight) / 100;
    const reduceOutLimitValue =
      acceptableWastageWeight > 5 ? Math.round(totalDiff - ReduceLimit) : Math.round(diff - ReduceLimit);
    return {
      ...el,
      Address: address,
      Quantity: truckingTypeId === GOOD_TYPE_IS_CONT ? 1 : deliveryWeight,
      ConsignmentCode: consignmentCode,
      Diff: diff === 0 ? 0 : -diff,
      NetWeight: netWeight,
      TotalDiff: totalDiff === 0 ? 0 : -totalDiff,
      ScaledOverallReceiveWeight: scaledOverallReceiveWeight,
      ScaledOverallDeliveryWeight: scaledOverallDeliveryWeight,
      GoodsCategoryName: goodsCategoryName,
      QuantityNeedDelivery: truckingTypeId === GOOD_TYPE_IS_CONT ? contQuantityNum : totalWeightNum,
      TruckingTypeId: truckingTypeId,
      ReduceLimit,
      ReduceOutLimit: reduceOutLimitValue <= 5 ? 0 : reduceOutLimitValue
    };
  });
  return mapTruckingPlan;
};

export const convertDataDelivery = (details, truckingConsignmentInfo) => {
  if (details && details.length === 0) return [];
  const mapAddressTotruckingPlan = details.map((el, i) => {
    return {
      ...el,
      TruckingPlans: mapTruckingPlan(
        el.TruckingPlans,
        el.Address,
        el.ConsignmentCode,
        el.GoodsCategoryName,
        el.TruckingTypeId,
        el.TotalWeight,
        el.ContQuantity,
        truckingConsignmentInfo
      )
    };
  });

  const mapTruckingplanToArray = mapAddressTotruckingPlan.map((el, i) => {
    return {
      field: el.TruckingPlans
    };
  });

  return mapTruckingplanToArray;
};

export const totalDelivery = (array, fieldName) => {
  if (array && array.length === 0) return 0;
  let totalArray = [];
  array.forEach((item) => {
    const total = caculatorTotalColumns(item.field, fieldName);
    totalArray.push(total);
  });
  const totalResult = totalArray.reduce(totalFunc);
  return totalResult;
};

export const extractContNo = (contNo) => {
  if (!contNo) return { preNo: '', no: '' };
  const preContNo = contNo.match(/[^0-9]/g);
  let no = contNo.match(/\d/g);
  no = no.join('');
  return { preNo: preContNo, no: no };
};

export function createTableDataDataSet(arr, columns, index, dataTheFirst) {
  const fieldFomatCurrency = fieldToCaculatorTotal;
  return arr.map((data, i) => {
    return columns.map((column) => {
      return {
        text: mapValueDisplayDocumentDelivery(data[column.index], column.index, i, data),
        style: fieldFomatCurrency.includes(column.index) ? 'fomat_currency' : '',
        fontSize: 10
      };
    });
  });
}

export function createTableDataDataSetSummaryTab(arr, columns, index, indexForeach) {
  const fieldFomatCurrency = ['Quantity', 'Diff', 'DeliveryWeight', 'UnitPrice', 'TotalAmount'];
  return arr.map((data, i) => {
    return columns.map((column) => {
      return {
        text: mapValueDisplayDocumentSummaryTabs(data[column.index], column.index, i, data, index),
        style: fieldFomatCurrency.includes(column.index) ? 'fomat_currency' : '',
        fontSize: 10
      };
    });
  });
}

const mapValueDisplayDocumentDelivery = (value, indexValue, i, data) => {
  switch (indexValue) {
    case 'index':
      return i + 1;
    case 'ReceiveTruckingFeeDate':
      const returnTruckingFeeDate = formmatDateToDDMMYYYYY(data?.DeliveryDate ?? null);
      return returnTruckingFeeDate;
    case 'DeliveryDate':
      const deliveryDate = formmatDateToDDMMYYYYY(data?.DepartureDate ?? null);
      return deliveryDate;
    case 'Address':
      return data?.Address ?? '';
    case 'ContNo':
      return data?.ConsignmentContainers[0]?.ContSerialNo ?? '';
    case 'CustomerName':
      return data?.TractorTrailer?.TransportCompany?.CustomerName ?? '';
    case 'TractorTrailer':
      const prePlateNo = data?.TractorTrailer?.PrePlateNo ?? '';
      const platNo = data?.TractorTrailer?.PlateNo ?? '';
      return prePlateNo + '-' + platNo;
    case 'GoodsCategoryName':
      return data?.GoodsCategoryName ?? '';
    case 'ScaledOverallReceiveWeight':
      return data?.ScaledOverallDeliveryWeight ?? '0';
    case 'ReceiveWeight':
      return data?.DeliveryWeight ?? '0';
    case 'ScaledOverallDeliveryWeight':
      return data?.ScaledOverallReceiveWeight ?? '0';
    case 'DeliveryWeight':
      return data?.ReceiveWeight ?? '0';
    case 'NetWeight':
      return data?.NetWeight ?? '0';
    case 'Diff':
      return data?.Diff ?? '0';
    case 'TotalDiff':
      return data?.TotalDiff ?? '0';
    case 'Note':
      return data?.Note ?? '';
    default:
      return '';
  }
};

const mapValueDisplayDocumentSummaryTabs = (value, indexValue, i, data, index) => {
  switch (indexValue) {
    case 'index':
      return index + 1;
    case 'SettlementDate':
      const settlementDate = formmatDateToDDMMYYYYY(data?.SettlementDate ?? null);
      return settlementDate;
    case 'Quantity':
      return data?.Quantity ?? 0;
    case 'Content':
      return data?.Content ?? '';
    case 'DeliveryWeight':
      return data?.DeliveryWeight ?? 0;
    case 'UnitPrice':
      return data.UnitPrice ? fommatCurrency(data.UnitPrice) : 0;
    case 'TotalAmount':
      return data.TotalAmount ? fommatCurrency(data.TotalAmount) : 0;
    case 'TractorTrailer':
      const prePlateNo = data?.TractorTrailer?.PrePlateNo ?? '';
      const platNo = data?.TractorTrailer?.PlateNo ?? '';
      return prePlateNo + '-' + platNo;
    case 'BillNo':
      return data?.BillNo ?? '';
    default:
      return '';
  }
};

function renderColumnsWithColSpan(colSpan) {
  if (colSpan === 0) return;
  let result = [];
  for (let i = 0; i < colSpan - 1; i++) {
    const columns = {
      text: '',
      width: { wpx: 'auto' }
    };
    result.push(columns);
  }
  return result;
}

function mapTotalResultToColumns(totals) {
  if (totals && totals.length === 0) return;
  let result = [];
  for (let i = 0; i < totals.length; i++) {
    const total = totals[i];
    const columns = {
      text: total,
      width: { wpx: 'auto' },
      style: 'total_fee'
    };
    result.push(columns);
  }
  return result;
}

export const feeRowGroup = (titleTotal, colSpanTotal, route, routeColSpan, arrayTotalResult) => {
  let column = [
    {
      text: `${titleTotal}`,
      width: { wpx: 'auto' },
      colSpan: colSpanTotal,
      style: 'total_fee_title'
    },
    ...renderColumnsWithColSpan(colSpanTotal),
    {
      text: `${route}`,
      width: { wpx: 'auto' },
      colSpan: routeColSpan,
      style: 'total_fee_title'
    },
    ...renderColumnsWithColSpan(routeColSpan),
    ...mapTotalResultToColumns(arrayTotalResult),
    {
      text: '',
      width: { wpx: 'auto' }
    }
  ];
  return column;
};

export const totalResultRow = (titleTotal, colSpanTotal, arrayTotalResult) => {
  let column = [
    {
      text: `${titleTotal}`,
      width: { wpx: 'auto' },
      colSpan: colSpanTotal,
      style: 'total_fee_title'
    },
    ...renderColumnsWithColSpan(colSpanTotal),
    ...mapTotalResultToColumns(arrayTotalResult),
    {
      text: '',
      width: { wpx: 'auto' }
    }
  ];
  return column;
};

export const titleSummaryGroupData = (no, title, colSpan, total) => {
  let column = [
    {
      text: `${no}`,
      width: { wpx: 'auto' },
      style: 'total_fee_title'
    },
    {
      text: `${title}`,
      width: { wpx: 'auto' },
      colSpan: colSpan,
      style: 'total_fee_title'
    },
    ...renderColumnsWithColSpan(colSpan)
    // titleSummaryGroupDataHasTotalMoney(total)
  ];
  return column;
};

const titleSummaryGroupDataHasTotalMoney = (total) => {
  if (total) {
    return {
      text: `${total}`,
      width: { wpx: 'auto' },
      style: 'total_fee'
    };
  }
};

export const totalRowGroupSummaryFee = (
  no,
  titleTotal,
  colSpanTotal,
  arrayTotalResult,
  totalValue,
  fieldsForCaculatorTotal
) => {
  let column = [
    {
      text: `${no}`,
      width: { wpx: 'auto' },
      style: 'total_fee_title'
    },
    {
      text: `${titleTotal}`,
      width: { wpx: 'auto' },
      colSpan: colSpanTotal,
      style: 'total_fee_title'
    },
    ...renderColumnsWithColSpan(colSpanTotal),
    ...mapTotalResultToColumnsSummaryFee(arrayTotalResult, totalValue, fieldsForCaculatorTotal)
  ];
  //   console.log('column', column);
  return column;
};

function mapTotalResultToColumnsSummaryFee(totalArr, totalValue, fieldsForCaculatorTotal) {
  //   console.log('test', totalArr, totalValue, fieldsForCaculatorTotal);
  if ((totalValue || totalValue === 0) && fieldsForCaculatorTotal.length <= 1) {
    return [
      {
        text: fommatCurrency(totalValue),
        width: { wpx: 'auto' },
        style: 'total_fee'
      }
    ];
  } else {
    if (totalArr && totalArr.length > 0) {
      let result = [];
      for (let i = 0; i < totalArr.length; i++) {
        const fieldCurrent = fieldsForCaculatorTotal[i];
        const total = fieldCurrent.isDisplay ? totalArr[i] : '';
        const columns = {
          text: total,
          width: { wpx: 'auto' },
          style: 'total_fee'
        };
        result.push(columns);
      }
      return result;
    }
  }
}

export const styleExportFile = {
  header: {
    fontSize: 15,
    bold: true,
    margin: [0, 20, 5, 10],
    alignment: 'center'
  },
  header_payment: {
    fontSize: 15,
    bold: true,
    margin: [0, 50, 5, 10],
    alignment: 'center'
  },
  subheader: {
    fontSize: 11,
    bold: true,
    margin: [100, 0, 0, 5],
    alignment: 'left'
  },
  tableExample: {
    margin: [0, 5, 0, 15]
  },
  tableOpacityExample: {
    margin: [0, 5, 0, 15],
    fillColor: 'blue',
    fillOpacity: 0.3
  },
  tableHeader: {
    bold: true,
    fontSize: 12,
    color: 'black'
  },
  author: {
    italics: true,
    alignment: 'right'
  },
  title: {
    fontSize: 16,
    bold: true,
    margin: [100, 0, 0, 5],
    alignment: 'left'
  },
  fee: {
    bold: true
  },
  total_fee: {
    bold: true,
    italics: true,
    fontSize: 10
  },
  header_table: {
    bold: true,
    alignment: 'center'
  },
  header_sub_table: {
    bold: true
  },
  sendto: {
    bold: true,
    italics: true
  },
  sign: {
    bold: true
  },
  header_table: {
    bold: true,
    fillColor: '#F2F2F2'
  },
  fomat_currency: {
    alignment: 'right'
  }
};

export function processingTransportFeeRender(fees) {
  if (!fees || (fees && fees.length === 0)) return [];
  let result = [];
  const mapQuantityNumItem = fees.map((el) => {
    return { ...el, Num: 1 };
  });
  mapQuantityNumItem.forEach((fee, i) => {
    if (i === 0) {
      result.push(fee);
    } else {
      const indexItemExisted = result.findIndex((el) => {
        return fee.Content === el.Content && fee.UnitPrice === el.UnitPrice;
      });
      if (indexItemExisted > -1) {
        const resultCoppied = [...result];
        const itemExisted = resultCoppied[indexItemExisted];
        const itemUpdated = {
          ...itemExisted,
          Quantity: itemExisted.Num + 1,
          Num: itemExisted.Num + 1,
          // sử dụng cộng phí thay vì nhân vs đơn giá + số lượng
          TotalAmount: itemExisted.TotalAmount + fee.TotalAmount,
          DeliveryWeight: itemExisted.DeliveryWeight + fee.DeliveryWeight
        };
        resultCoppied.splice(indexItemExisted, 1, itemUpdated);
        result = resultCoppied;
      } else {
        result.push(fee);
      }
    }
  });
  return result;
}
