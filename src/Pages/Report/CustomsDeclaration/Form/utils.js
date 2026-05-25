import { addProperty } from 'commons/columnTreeUtils';
import { romanize } from 'commons/MathUtils';

export function preprocessingReportsForCustomsDeclaration(reports, pagination) {
  if (reports && reports.length === 0) return [];
  let allresult = [];
  reports.forEach((item, i) => {
    const TurnoverOfCustomClearanceServiceReport = item.TurnoverOfCustomClearanceServiceReport || [];
    const element = TurnoverOfCustomClearanceServiceReport.map((item2, index2) => {
      const Diff = item2.SalesOfService - item2.ExpenseOfService;
      return {
        ...item2,
        no: index2 + 1,
        Diff
      };
    });
    const index = (pagination.pageNo - 1) * pagination.pageSize + i + 1;
    const indexRoman = romanize(index);
    const SalesOfServiceSum = element.reduce((total, item) => total + item.SalesOfService, 0);
    const ExpenseOfServiceSum = element.reduce((total, item) => total + item.ExpenseOfService, 0);
    const DiffSum = element.reduce((total, item) => total + item.Diff, 0);
    const ContQuantitySum = element.reduce((total, item) => total + item.ContQuantity, 0);
    const TotalWeightSum = element.reduce((total, item) => total + item.TotalWeight, 0);
    const synthesis = {
      ...item,
      no: indexRoman,
      ConsignmentCode: item.CustomerName,
      SalesOfService: SalesOfServiceSum,
      ExpenseOfService: ExpenseOfServiceSum,
      Diff: DiffSum,
      Sum: true,
      ContQuantity: ContQuantitySum,
      TotalWeight: TotalWeightSum
    };
    allresult = [...allresult, synthesis, ...element];
  });
  return allresult;
}

export const getValueKm = (value) => {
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
export const findIndexColumnsInArray = (columns, columnName) => {
  if (columns && columns.length === 0) return 0;
  const indexColumn = columns.findIndex((item) => {
    return item.ColumnName === columnName;
  });
  return indexColumn;
};
export function checkAddPropertiesColumns(columns, customSetting) {
  const result = customSetting ? addProperty(columns, customSetting) : columns;
  return result;
}
