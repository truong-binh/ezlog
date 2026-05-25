import { caculatorTotalColumns, formmatDateToDDMMYYYYY, totalFunc } from 'commons/utils';
import { fommatCurrency } from 'commons/ValidateEditable';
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
  totalDeliveredWeight,
  deliverdContQuantity
) => {
  if (truckingPlans && truckingPlans.length === 0) return [];
  const mapTruckingPlan = truckingPlans.map((el, i) => {
    const receiveWeight = el.ReceiveWeight ? el.ReceiveWeight : 0;
    const deliveryWeight = el.DeliveryWeight ? el.DeliveryWeight : 0;
    const scaledOverallReceiveWeight = el.ScaledOverallReceiveWeight ? el.ScaledOverallReceiveWeight : 0;
    const scaledOverallDeliveryWeight = el.ScaledOverallDeliveryWeight ? el.ScaledOverallDeliveryWeight : 0;
    const netWeight = el.NetWeight ? el.NetWeight : 0;
    const totalWeightNum = totalWeight ? totalWeight : 0;
    const contQuantityNum = contQuantity ? contQuantity : 0;
    const totalDeliveredWeighttNum = totalDeliveredWeight ? totalDeliveredWeight : 0;
    const deliverdContQuantityNum = deliverdContQuantity ? deliverdContQuantity : 0;
    const quantityCont = el.ConsignmentContainers ? el.ConsignmentContainers.length : 1;

    return {
      ...el,
      Address: address,
      Quantity: truckingTypeId === GOOD_TYPE_IS_CONT ? quantityCont : receiveWeight,
      ConsignmentCode: consignmentCode,
      Diff: parseFloat(receiveWeight) - parseFloat(deliveryWeight),
      NetWeight: netWeight,
      TotalDiff: parseFloat(scaledOverallReceiveWeight) - parseFloat(scaledOverallDeliveryWeight),
      ScaledOverallReceiveWeight: scaledOverallReceiveWeight,
      ScaledOverallDeliveryWeight: scaledOverallDeliveryWeight,
      GoodsCategoryName: goodsCategoryName,
      QuantityNeedDelivery: truckingTypeId === GOOD_TYPE_IS_CONT ? contQuantityNum : totalWeightNum,
      TotalQuantityDelivery: truckingTypeId === GOOD_TYPE_IS_CONT ? deliverdContQuantityNum : totalDeliveredWeighttNum
    };
  });
  return mapTruckingPlan;
};

export const convertDataDeliveryIsCont = (details) => {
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
        el.TotalDeliveredWeight,
        el.DeliveredContQuantity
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

export function createTableDataDataSet(arr, columns, type, index, dataTheFirst) {
  const fieldFomatCurrency = ['Quantity', 'Diff', 'DeliveryWeight', 'ReceiveWeight'];
  return arr.map((data, i) => {
    return columns.map((column) => {
      if (type === GOOD_TYPE_IS_CONT) {
        return {
          text: mapValueDisplayDocumentDeliveryIsCont(data[column.index], column.index, i, data),
          style: fieldFomatCurrency.includes(column.index) ? 'fomat_currency' : '',
          fontSize: 10
        };
      } else {
        return {
          text: mapValueDisplayDocumentDeliveryIsNotCont(
            data[column.index],
            column.index,
            i,
            data,
            index,
            dataTheFirst
          ),
          style: fieldFomatCurrency.includes(column.index) ? 'fomat_currency' : '',
          fontSize: 10
        };
      }
    });
  });
}

const mapValueDisplayDocumentDeliveryIsCont = (value, indexValue, i, data) => {
  switch (indexValue) {
    case 'index':
      return i + 1;
    case 'returnTruckingFeeDate': {
      const returnTruckingFeeDate = formmatDateToDDMMYYYYY(data?.ReturnTruckingFeeDate ?? null);
      return returnTruckingFeeDate;
    }
    case 'ConsignmentCode':
      return data?.ConsignmentCode ?? '';
    case 'Address':
      return data?.Address ?? '';
    case 'ContNo': {
      const contNums = data.ConsignmentContainers.length;
      const contNoTheFirst = data?.ConsignmentContainers[0]?.ContSerialNo;
      const contNoTheSecond = data?.ConsignmentContainers[1]?.ContSerialNo;
      const contNo = contNums > 1 ? `${contNoTheFirst}, \n\ ${contNoTheSecond}` : contNoTheFirst;
      return contNo;
    }
    case 'contCategory': {
      const contNumber = data.ConsignmentContainers.length;
      const contCategoryTheFirst = data?.ConsignmentContainers[0]?.ContCategory?.Abbr ?? '';
      const contCategoryTheSecond = data?.ConsignmentContainers[1]?.ContCategory?.Abbr ?? '';
      const contType = contNumber > 1 ? `${contCategoryTheFirst}, \n\ ${contCategoryTheSecond}` : contCategoryTheFirst;

      return contType;
    }
    case 'CustomerName':
      return data?.TractorTrailer?.TransportCompany?.PreConsignmentCode ?? '';
    case 'TractorTrailer': {
      const prePlateNo = data?.TractorTrailer?.PrePlateNo ?? '';
      const platNo = data?.TractorTrailer?.PlateNo ?? '';
      return prePlateNo + '-' + platNo;
    }
    case 'Quantity':
      return data?.Quantity ?? '';
    case 'Note':
      return data?.Note ?? '';
    case 'DeliveryDate': {
      const deliveryDate = formmatDateToDDMMYYYYY(data.DeliveryDate);
      return deliveryDate;
    }
    default:
      return '';
  }
};

const mapValueDisplayDocumentDeliveryIsNotCont = (value, indexValue, i, data, index, dataTheFirst) => {
  switch (indexValue) {
    case 'index': {
      const indexNo = index === 0 ? i + 1 : dataTheFirst.length + i + 1;
      return indexNo;
    }
    case 'receiveTruckingFeeDate': {
      const receiveTruckingFeeDate = formmatDateToDDMMYYYYY(data.ReturnTruckingFeeDate);
      return receiveTruckingFeeDate;
    }
    case 'DeliveryDate': {
      const deliveryDate = formmatDateToDDMMYYYYY(data.DeliveryDate);
      return deliveryDate;
    }
    case 'ConsignmentCode':
      return data?.ConsignmentCode ?? '';
    case 'Address':
      return data?.Address ?? '';
    case 'GoodsCategoryName':
      return data?.GoodsCategoryName ?? '';
    case 'ScaledOverallReceiveWeight':
      return data.ScaledOverallReceiveWeight ? fommatCurrency(data.ScaledOverallReceiveWeight) : 0;
    case 'ReceiveWeight':
      return data.ReceiveWeight ? fommatCurrency(data.ReceiveWeight) : 0;
    case 'ScaledOverallDeliveryWeight':
      return data.ScaledOverallDeliveryWeight ? fommatCurrency(data.ScaledOverallDeliveryWeight) : 0;
    case 'DeliveryWeight':
      return data.DeliveryWeight ? fommatCurrency(data.DeliveryWeight) : 0;
    case 'NetWeight':
      return data.NetWeight ? fommatCurrency(data.NetWeight) : 0;
    case 'Diff':
      return data.Diff ? fommatCurrency(data.Diff) : 0;
    case 'TotalDiff':
      return data.TotalDiff ? fommatCurrency(data.TotalDiff) : 0;
    case 'Note':
      return data?.Note ?? '';
    case 'TractorTrailer': {
      const prePlateNo = data?.TractorTrailer?.PrePlateNo ?? '';
      const platNo = data?.TractorTrailer?.PlateNo ?? '';
      return prePlateNo + '-' + platNo;
    }
    case 'CustomerName':
      return data?.TractorTrailer?.TransportCompany?.PreConsignmentCode ?? '';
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
      style: 'total_result'
    };
    result.push(columns);
  }
  return result;
}

export const feeRowGroup = (title, colSpan, arrayTotalResult) => {
  let column = [
    {
      text: `${title}`,
      width: { wpx: 'auto' },
      colSpan: colSpan,
      style: 'total_fee'
    },
    ...renderColumnsWithColSpan(colSpan),
    ...mapTotalResultToColumns(arrayTotalResult),
    {
      text: '',
      width: { wpx: 'auto' }
    }
  ];
  return column;
};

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
  total_result: {
    bold: true,
    italics: true,
    fontSize: 10,
    alignment: 'right'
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
    fillColor: '#F2F2F2',
    alignment: 'center'
  },
  fomat_currency: {
    alignment: 'right'
  },
  subtitle: {
    fontSize: 13,
    bold: true,
    margin: [0, 0, 0, 5],
    alignment: 'center'
  }
};

export function getDebitNote(debitData) {
  const demurrageDeadline = debitData?.DemurrageDeadline ?? '';
  const storageDeadline = debitData?.StorageDeadline ?? '';
  const debit = [['Hạn lưu cont : ', '', `${demurrageDeadline}`], ['Hạn lưu bãi: ', '', `${storageDeadline}`], [], []];
  return debit;
}
