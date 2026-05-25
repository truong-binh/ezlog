import { addProperty } from 'commons/columnTreeUtils';
import { formmatDateToDDMMYYYYY } from 'commons/utils';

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

export function preprocessingReportsForImportRepairPaymentReport(reports, pagination, search) {
  const { pageNo, pageSize } = pagination;
  if (reports && reports.length === 0) return [];
  const reportsWithTotalAmount = reports.map((item) => ({
    ...item
    // TotalAmount: item.RepairingDetail.reduce((sum, val) => (sum += val.TotalAmount), 0)
  }));
  const resultWithTotalOtherZero = reportsWithTotalAmount.filter((el) => {
    return el.TotalAmount !== 0;
  });
  const result = resultWithTotalOtherZero.map((item, i) => {
    const index = i + 1 + pageSize * (pageNo - 1);
    // const repairingContent = item?.RepairingContent ?? '';
    const repairingDetailContent = item?.RepairingDetailContent ?? '';
    // const repairingDetailContentString = repairingDetailContent?" ( "+repairingDetailContent+" )":""
    return {
      ...item,
      index,
      Type: item.Type === 1 ? 'Sửa chữa' : 'Nhập kho',
      Note: repairingDetailContent,
      Date: formmatDateToDDMMYYYYY(item.Date),
      NameSupplies: item?.SparePartname ?? '',
      Unit: item?.UnitName ?? '',
      Amount: item?.Quantity ?? '',
      UnitPrice: item?.ImportPrice ?? ''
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
