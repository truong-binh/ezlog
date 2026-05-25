import { TRUCKING_TYPE_ID_IS_CONT } from 'const/common';
export const TYPE_SELECT_DICH_VU = 1;
export const TYPE_SELECT_TRA_HO = 2;
export const TYPE_SELECT_CHUNG_TU = 3;

export const TYPE_IS_PHI_DV = 8;
export const TYPE_IS_CHUNG_TU = 9;
export const TYPE_IS_CUOC_VC = 4;
export const TYPE_IS_OVER_TIME = 5;
export const TYPE_IS_PHI_DV_EXTENDS = 14;
export const TYPE_IS_OTHER_FEE = 7;

export const SUMMARY_TYPE_IS_TRANSPORT_FEE = 1;
export const SUMMARY_TYPE_IS_SERVICE_FEE = 2;
export const SUMMARY_TYPE_IS_REDUCE_FEE = 3;
export const SUMMARY_TYPE_IS_GOOD_FEE = 4;
export const SUMMARY_TYPE_IS_TOTAL_FEE = 5;
export const SUMMARY_TYPE_IS_BILL_CUSTOMERS = 6;

export const COLUMNS_SUMMARY_TRANSPORT_FEE = [
  { label: 'STT', index: 'index' },
  { label: 'Tuyến vận chuyển', index: 'Content' },
  { label: 'Số lượng', index: 'Quantity' },
  { label: 'Trọng lượng', index: 'DeliveryWeight' },
  { label: 'Đơn giá (VNĐ)', index: 'UnitPrice' },
  { label: 'Thành tiền (VNĐ)', index: 'TotalAmount' }
];
export const COLUMNS_SUMMARY_SERVICE_FEE = [
  { label: 'STT', index: 'index' },
  { label: 'Nội dung diễn giải', colSpan: '2', index: 'Content' },
  { label: 'Số lượng', index: 'Quantity' },
  { label: 'Đơn giá (VNĐ)', index: 'UnitPrice' },
  { label: 'Số tiền phát sinh + Dịch vụ (VNĐ)', index: 'TotalAmount' }
];
export const COLUMNS_SUMMARY_REDUCE_FEE = [
  { label: 'STT', index: 'index' },
  { label: 'Nội dung diễn giải', colSpan: '2', index: 'Content' },
  { label: 'Số lượng', index: 'Quantity' },
  { label: 'Đơn giá (VNĐ)', index: 'UnitPrice' },
  { label: 'Số tiền phát sinh + Dịch vụ (VNĐ)', index: 'TotalAmount' }
];
export const COLUMNS_SUMMARY_GOOD_FEE = [
  { label: 'STT', index: 'index' },
  { label: 'Nội dung diễn giải', colSpan: '2', index: 'Content' },
  { label: 'Ngày', index: 'SettlementDate' },
  { label: 'Số chứng từ', index: 'BillNo' },
  { label: 'Số tiền chi hộ (VNĐ)', index: 'TotalAmount' }
];
export const COLUMNS_SUMMARY_BILL_CUSTOMERS = [
  { label: 'STT', index: 'index' },
  { label: 'Nội dung diễn giải', colSpan: '2', index: 'Content' },
  { label: 'Ngày', index: 'SettlementDate' },
  { label: 'Số chứng từ', index: 'BillNo' },
  { label: 'Số tiền (VNĐ)', index: 'TotalAmount' }
];

export const COLUMNS_FOR_CACULATOR_TRANSPORT_FEE = [
  { field: 'Quantity', isDisplay: true },
  { field: 'DeliveryWeight', isDisplay: true },
  { field: 'UnitPrice', isDisplay: false },
  { field: 'TotalAmount', isDisplay: true }
];
export const COLUMNS_FOR_CACULATOR_NORMAL = [{ field: 'TotalAmount', isDisplay: true }];

export const TITLE_GROUP_SUMMARY_TAB = [
  {
    title: 'Cước vận chuyển',
    no: 'I',
    totalTitle: 'Tổng cước vận chuyển',
    colSpanTotalRow: 1,
    columnsForCaculator: COLUMNS_FOR_CACULATOR_TRANSPORT_FEE,
    columns: COLUMNS_SUMMARY_TRANSPORT_FEE
  },
  {
    title: 'Các khoản phát sinh + chi phí dịch vụ',
    no: 'I.1',
    totalTitle: 'Tổng tiền phát sinh + dịch vụ',
    colSpanTotalRow: 4,
    columnsForCaculator: COLUMNS_FOR_CACULATOR_NORMAL,
    columns: COLUMNS_SUMMARY_SERVICE_FEE
  },
  {
    title: 'Cước khoản giảm trừ',
    no: 'I.2',
    totalTitle: 'Tổng các khoản giảm trừ',
    colSpanTotalRow: 4,
    columnsForCaculator: COLUMNS_FOR_CACULATOR_NORMAL,
    columns: COLUMNS_SUMMARY_REDUCE_FEE
  },
  {
    title: 'Chi phí làm hàng',
    no: 'II',
    totalTitle: 'Tổng tiền chi hộ',
    colSpanTotalRow: 4,
    columnsForCaculator: COLUMNS_FOR_CACULATOR_NORMAL,
    columns: COLUMNS_SUMMARY_GOOD_FEE
  },
  {
    title: 'Hóa đơn trả hàng',
    no: 'IV',
    totalTitle: 'Tổng',
    colSpanTotalRow: 4,
    columnsForCaculator: COLUMNS_FOR_CACULATOR_NORMAL,
    columns: COLUMNS_SUMMARY_BILL_CUSTOMERS
  }
];

export function renderColumnsWithColSpan(colSpan, x = false) {
  if (colSpan < 1) return;
  let result = [];
  for (let i = 0; i < colSpan; i++) {
    const columns = {
      text: '',
      width: { wpx: 'auto' }
    };
    result.push(columns);
  }
  return result;
}
export function renderColumnsWithColSpanChilds(colSpan, childs) {
  if (colSpan === 0) return;
  let result = [];
  for (let i = 0; i < colSpan - 1; i++) {
    const columns = {
      text: '',
      width: { wpx: 'auto' },
      index: childs[i].index
    };
    result.push(columns);
  }
  return result;
}

export const styleExportFile = {
  header: {
    fontSize: 13,
    bold: true,
    margin: [0, 50, 5, 10],
    alignment: 'center'
  },
  subheader: {
    fontSize: 12,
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
    alignment: 'right',
    margin: [0, 0, 0, 20]
  },
  title: {
    fontSize: 14,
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
    alignment: 'right'
  },
  total_fee_title: {
    bold: true,
    italics: true
  },
  header_table: {
    bold: true
  },
  fomat_currency: {
    alignment: 'right'
  }
};

export function createPdfColumns(columns) {
  let columnsPdf = [];
  for (let i = 0; i < columns.length; i++) {
    const item = columns[i];
    const column = {
      text: item.label,
      width: { wpx: 'auto' },
      style: 'header_table',
      index: item.index
    };
    if (item.colSpan) {
      if (item.Childs) {
        const columnsWithColSpanHasChild = [
          { ...column, colSpan: item.colSpan },
          ...renderColumnsWithColSpanChilds(item.colSpan, item.Childs)
        ];
        columnsPdf = columnsPdf.concat(columnsWithColSpanHasChild);
      } else {
        const columnsWithColSpan = [
          { ...column, colSpan: item.colSpan },
          ...renderColumnsWithColSpan(item.colSpan - 1)
        ];
        columnsPdf = columnsPdf.concat(columnsWithColSpan);
      }
    } else {
      columnsPdf.push(column);
    }
  }
  return columnsPdf;
}

export const TITLE_TOTAL_COLUMNS_PDF = [
  'Tổng',
  'Tổng II',
  'Tổng cộng tiền thanh toán ( I+II )',
  'Tổng thuế VAT',
  'Tổng tiền dịch vụ sau VAT (I)'
];
export const renderTitleGroupRowSeviceFee = (no, title, colSpan) => {
  let column = [
    {
      text: `${no}`,
      width: { wpx: 'auto' },
      alignment: 'center'
    },
    {
      text: `${title}`,
      width: { wpx: 'auto' },
      colSpan: colSpan,
      bold: true
    },
    ...renderColumnsWithColSpan(colSpan)
  ];
  return column;
};

export const renderTitleGroupRowOtherFee = (no, title, bill, colSpanTitle, colSpanBill, total, des) => {
  let column = [
    {
      text: `${no}`,
      width: { wpx: 'auto' },
      alignment: 'center'
    },
    {
      text: `${title}`,
      width: { wpx: 'auto' },
      colSpan: colSpanTitle,
      bold: true
    },
    ...renderColumnsWithColSpan(colSpanTitle - 1),
    {
      text: `${bill}`,
      width: { wpx: 'auto' },
      bold: true
    },
    {
      text: ``,
      width: { wpx: 'auto' }
    },
    {
      text: `${total}`,
      width: { wpx: 'auto' }
    },
    {
      text: `${des}`,
      width: { wpx: 'auto' }
    }
  ];
  return column;
};

export const renderTotalColumn = (title, total, colSpan) => {
  let column = [
    {
      text: `${title}`,
      width: { wpx: 'auto' },
      colSpan: colSpan,
      style: 'total_fee_title'
    },
    ...renderColumnsWithColSpan(colSpan - 1),
    {
      text: `${total}`,
      width: { wpx: 'auto' },
      style: 'total_fee',
      alignment: 'right'
    },
    {
      text: '',
      width: { wpx: 'auto' }
    }
  ];
  return column;
};

export const dataTest = [
  {
    RouteId: 1563,
    RouteName: null,
    Quantity: 2,
    Content: '24 Ngô Thì Nhậm, Hà Đông - Cảng Cá Hạ Long',
    DeliveryWeight: 0.0,
    ReceiveWeight: 0.0,
    UnitPrice: 270120.0,
    TotalAmount: 75060.0,
    TypeId: 1,
    DriverPlanCode: null,
    SettlementDate: null,
    BillNo: null
  },
  {
    RouteId: null,
    RouteName: null,
    Quantity: 1,
    Content: 'Phí dịch vụ thông quan',
    DeliveryWeight: null,
    ReceiveWeight: null,
    UnitPrice: 1000000.0,
    TotalAmount: 1000000.0,
    TypeId: 2,
    DriverPlanCode: null,
    SettlementDate: null,
    BillNo: null
  },
  {
    RouteId: null,
    RouteName: null,
    Quantity: 1,
    Content: 'Phí dịch vụ thông quan',
    DeliveryWeight: null,
    ReceiveWeight: null,
    UnitPrice: 1200000.0,
    TotalAmount: 1200000.0,
    TypeId: 2,
    DriverPlanCode: null,
    SettlementDate: null,
    BillNo: null
  },
  {
    RouteId: null,
    RouteName: null,
    Quantity: 0,
    Content: 'Đền hao hụt xe 15C30031 (0.0000 - 0.0000 = 0.0000)',
    DeliveryWeight: 0.0,
    ReceiveWeight: 0.0,
    UnitPrice: 0.0,
    TotalAmount: 0.0,
    TypeId: 3,
    DriverPlanCode: 'HPT123-1',
    SettlementDate: null,
    BillNo: null
  },
  {
    RouteId: null,
    RouteName: null,
    Quantity: 0,
    Content: 'Đền hao hụt xe 15C30031 (0.0000 - 0.0000 = 0.0000)',
    DeliveryWeight: 0.0,
    ReceiveWeight: 0.0,
    UnitPrice: 0.0,
    TotalAmount: 0.0,
    TypeId: 3,
    DriverPlanCode: 'HPT123-2',
    SettlementDate: null,
    BillNo: null
  },
  {
    RouteId: null,
    RouteName: null,
    Quantity: 1,
    Content: 'Biên lai KD',
    DeliveryWeight: null,
    ReceiveWeight: null,
    UnitPrice: 500000.0,
    TotalAmount: 500000.0,
    TypeId: 4,
    DriverPlanCode: null,
    SettlementDate: null,
    BillNo: null
  },
  {
    RouteId: null,
    RouteName: null,
    Quantity: 1,
    Content: 'Nâng hạ KD',
    DeliveryWeight: null,
    ReceiveWeight: null,
    UnitPrice: 935000.0,
    TotalAmount: 935000.0,
    TypeId: 4,
    DriverPlanCode: null,
    SettlementDate: null,
    BillNo: null
  },
  {
    RouteId: null,
    RouteName: null,
    Quantity: 1,
    Content: 'Nâng hạ KD',
    DeliveryWeight: null,
    ReceiveWeight: null,
    UnitPrice: 1342000.0,
    TotalAmount: 1342000.0,
    TypeId: 4,
    DriverPlanCode: null,
    SettlementDate: null,
    BillNo: null
  },
  {
    RouteId: null,
    RouteName: null,
    Quantity: 1,
    Content: 'Phí cơ sở hạ tầng',
    DeliveryWeight: null,
    ReceiveWeight: null,
    UnitPrice: 250000.0,
    TotalAmount: 250000.0,
    TypeId: 4,
    DriverPlanCode: null,
    SettlementDate: null,
    BillNo: null
  },
  {
    RouteId: null,
    RouteName: null,
    Quantity: 1,
    Content: 'Phí cơ sở hạ tầng',
    DeliveryWeight: null,
    ReceiveWeight: null,
    UnitPrice: 500000.0,
    TotalAmount: 500000.0,
    TypeId: 4,
    DriverPlanCode: null,
    SettlementDate: null,
    BillNo: null
  },
  {
    RouteId: null,
    RouteName: null,
    Quantity: 1,
    Content: 'Chi hộ nâng hàng',
    DeliveryWeight: null,
    ReceiveWeight: null,
    UnitPrice: 100000.0,
    TotalAmount: 100000.0,
    TypeId: 4,
    DriverPlanCode: null,
    SettlementDate: null,
    BillNo: null
  },
  {
    RouteId: null,
    RouteName: null,
    Quantity: 1,
    Content: 'Chi hộ nâng hàng',
    DeliveryWeight: null,
    ReceiveWeight: null,
    UnitPrice: null,
    TotalAmount: null,
    TypeId: 4,
    DriverPlanCode: null,
    SettlementDate: null,
    BillNo: null
  },
  {
    RouteId: null,
    RouteName: null,
    Quantity: 1,
    Content: 'Chi hộ hạ vỏ',
    DeliveryWeight: null,
    ReceiveWeight: null,
    UnitPrice: null,
    TotalAmount: null,
    TypeId: 4,
    DriverPlanCode: null,
    SettlementDate: null,
    BillNo: null
  },
  {
    RouteId: null,
    RouteName: null,
    Quantity: 1,
    Content: 'Chi hộ hạ vỏ',
    DeliveryWeight: null,
    ReceiveWeight: null,
    UnitPrice: null,
    TotalAmount: null,
    TypeId: 4,
    DriverPlanCode: null,
    SettlementDate: null,
    BillNo: null
  },
  {
    RouteId: null,
    RouteName: null,
    Quantity: 1,
    Content: 'Phí Kiểm tra chất lượng',
    DeliveryWeight: null,
    ReceiveWeight: null,
    UnitPrice: 4000000.0,
    TotalAmount: 4000000.0,
    TypeId: 4,
    DriverPlanCode: null,
    SettlementDate: null,
    BillNo: null
  }
];

function noteItemByIndexForCaculationFees(fees, consignment, contSerialNo1, contSerialNo2, item) {
  const result = fees.map((el, i) => {
    const startingPoint = el?.StartingPoint?.Address ?? '';
    const endPoint = el?.Destination?.Address ?? '';
    // const isHasCont1OrCont2 = contSerialNo1 || contSerialNo2;
    return {
      ...el,
      isItemForCaculatorFee: i === 0 || i === fees.length - 1 ? true : false,
      Address: startingPoint + ' - ' + endPoint,
      Title: i === 0 || i === fees.length - 1 ? 'Cước vận chuyển' : 'Bù cước',
      Consignment: consignment,
      ContSerialNo1: contSerialNo1,
      ContSerialNo2: contSerialNo2,
      ActualTotalAmount: consignment.TruckingTypeId === 2 ? el.TruckingFeeContract : el.TruckingFeeContract,
      ActualUnitPrice: consignment.TruckingTypeId === 2 ? el.ContractTransportFeePrice : el.ContractTransportFeePrice,
      //TODO: map modal for hang roi
      DeliveryWeight: item.DeliveryWeight,
      ReceiveWeight: item.ReceiveWeight,
      Unit: item.Unit,
      DriverPlanTypeId: item.DriverPlanTypeId,
      TruckingTypeId: consignment.TruckingTypeId,
      //check dk meu la hang cont /hang roi ==> init quantity
      ActualQuantity: 1,
      IsDeliveryWeightCalculating: item.IsDeliveryWeightCalculating,
      CustomerInvoiceDate: item.CustomerInvoiceDate,
      SettlementPaymentDate: item.SettlementPaymentDate
    };
  });

  const itemsNotCancel = result.filter((el) => {
    return !el.IsCancel;
  });

  return itemsNotCancel;
}

export function getAddingFee(data) {
  if (data && data.length === 0) return [];
  const fees = data.map((el, i) => {
    return {
      fees: noteItemByIndexForCaculationFees(el.ListAddingFee, el.Consignment, el.ContSerialNo1, el.ContSerialNo2, el)
    };
  });
  return fees;
}

export function mergeListAddingFees(fees) {
  let result = [];
  fees.forEach((el) => {
    result = result.concat(el.fees);
  });
  return result;
}

export function findFeesHasTotalAmount(fees) {
  if (!fees || (fees && fees.length === 0)) return [];
  let result = [];
  const itemsMovePoint = fees.filter((el) => {
    return el.ContractTransportFeePrice && el.ContractTransportFeePrice > 0 && !el.isItemForCaculatorFee;
  });
  const itemsIsStartEndPoint = fees.filter((el) => {
    return el.isItemForCaculatorFee && el.ContractTransportFeePrice > 0;
  });
  // console.log('findFeesHasTotalAmount', itemsMovePoint, itemsIsStartEndPoint, fees);
  result = [...itemsIsStartEndPoint, ...itemsMovePoint];
  return result;
}

function getConsignmentContainer(contSerialNo1, contSerialNo2) {
  if (contSerialNo1) {
    const cont1 = {
      ...contSerialNo1,
      Unit: { UnitName: contSerialNo1?.ContCategory?.Abbr ?? '', Abbr: contSerialNo1?.ContCategory?.Abbr ?? '' }
    };
    if (contSerialNo2) {
      const cont2 = {
        ...contSerialNo2,
        Unit: { UnitName: contSerialNo2?.ContCategory?.Abbr ?? '', Abbr: contSerialNo1?.ContCategory?.Abbr ?? '' }
      };
      return [cont1, cont2];
    } else {
      return [cont1];
    }
  } else {
    return [];
  }
}
export function mapmodalTransportFee(fees, typePrint) {
  const boolean = typePrint?.value === 1 ? true : false;
  if (!Array.isArray(fees)) return [];
  const result = fees.map((el) => {
    const consignmentContainer = getConsignmentContainer(el.ContSerialNo1, el.ContSerialNo2);
    return {
      ...el,
      StandardFeeName: el.Title,
      Route: { RouteName: el.Address },
      ConsignmentContainer: consignmentContainer,
      FeeCategoryId: 4,
      QuantityCont: 1,
      TruckingNumber: 1,
      SelectedInCustomerSettlement: boolean
    };
  });
  return result;
}

export function extractConsignmentContainer(fees, type) {
  let result = [];
  if (!fees || fees & (fees.length === 0)) return [];
  fees.forEach((el) => {
    if (type === TRUCKING_TYPE_ID_IS_CONT) {
      const consignmentContainer = el.ConsignmentContainer;
      if (consignmentContainer.length === 0) return;
      const mapListConsignmentContainerToSingleItem = consignmentContainer.map((item, i) => {
        return {
          ...el,
          ContItem: item
        };
      });
      result = [...result, ...mapListConsignmentContainerToSingleItem];
    } else {
      result = [...result, el];
    }
  });
  return result;
}

export function mergeTransportFeeData(fees) {
  let result = [];
  if (!fees || fees & (fees.length === 0)) return [];
  fees.forEach((el, i) => {
    const item = {
      ...el,
      ConsignmentContainer: [el.ContItem],
      ActualTotalAmount: el.ActualUnitPrice * el.QuantityCont
    };
    if (i === 0) {
      result.push(item);
    } else {
      const indexItemExisted = result.findIndex((item) => {
        const constCategoryItemOfResult = item?.ContItem?.ContCategory?.Id ?? null;
        const contCategoryItem = el?.ContItem?.ContCategory?.Id ?? null;
        return (
          item.Address === el.Address &&
          item.ActualUnitPrice === el.ActualUnitPrice &&
          constCategoryItemOfResult === contCategoryItem
        );
      });

      if (indexItemExisted > -1) {
        let resultCoppied = [...result];
        let itemOfResult = resultCoppied[indexItemExisted];
        const truckingNumber =
          itemOfResult.TruckingPlanId !== el.TruckingPlanId
            ? itemOfResult.TruckingNumber + 1
            : itemOfResult.TruckingNumber;
        const itemOfResultUpdated = {
          ...item,
          QuantityCont: itemOfResult.QuantityCont + 1,
          ActualTotalAmount: el.ActualUnitPrice * truckingNumber,
          TruckingNumber: truckingNumber
        };

        resultCoppied.splice(indexItemExisted, 1, itemOfResultUpdated);
        result = resultCoppied;
      } else {
        result.push(item);
      }
    }
  });
  // console.log("mergeTransportFeeData",result)
  return result;
}
