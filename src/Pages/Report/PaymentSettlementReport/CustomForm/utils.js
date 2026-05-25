import { addProperty } from 'commons/columnTreeUtils';

export const findIndexColumnsInArray = (columns, columnName) => {
  if (columns && columns.length === 0) return 0;
  const indexColumn = columns.findIndex((item) => {
    return item.ColumnName === columnName;
  });
  return indexColumn;
};

export const countColumns = (index, columns) => {
  if (columns && columns.length === 0) return [];
  const columnsCopied = [...columns];
  columnsCopied.splice(0, index);
  return columnsCopied.length;
};

export function preprocessingReportsForPaymentSettlementReport(reports, pagination, search) {
  if (reports && reports.length === 0) return [];
  const result = reports.map((item, i) => {
    const cont20 = item.Cont20 ? item.Cont20 : 0;
    const cont40 = item.Cont40 ? item.Cont40 : 0;
    const cont = cont20 + cont40;
    const paymentTotal = item.PaymentOnBehalfAmount ?? 0;
    const behaftTotal = item.InternalSettlementAmount ?? 0;
    const custom = item.UsingInfrastructureAndStorageSupervision ?? 0;
    const returnTotal = paymentTotal - behaftTotal;

    return {
      ...item,
      index: (pagination.pageNo - 1) * pagination.pageSize + i + 1,
      BookingNo: item?.BillBookingNo ?? '',
      ContNumberByBookingNo: item.ContQuantity ? item.ContQuantity : 0,
      ContNumberCurrent: cont,
      PaymentTotal: paymentTotal,
      BehaftTotal: behaftTotal,
      Custom: custom,
      ReturnTotal: returnTotal,
      Note: item.Note ?? ''
    };
  });

  return result;
}

export const getNumber = (value) => {
  if (value) {
    return value;
  } else {
    if (value === 0) {
      return value;
    } else {
      return '';
    }
  }
};

export function checkAddPropertiesColumns(columns, customSetting) {
  const result = customSetting ? addProperty(columns, customSetting) : columns;
  return result;
}
