import { formatNumberToReadableString } from 'commons/MathUtils';
import { fommatCurrency } from 'commons/ValidateEditable';

import './style.css';

export const footerPrintPdfInlandRevunue = {
  columns: [
    [
      {
        text: 'Người lập biểu',
        style: '',
        bold: true,
        fontSize: 12,
        alignment: 'center'
      },
      {
        text: `(Ký và ghi họ tên)`,
        fontSize: 10,
        italics: true,
        alignment: 'center'
      }
    ],
    [
      {
        text: 'Kế toán trưởng',
        style: '',
        bold: true,
        fontSize: 12,
        alignment: 'center'
      },
      {
        text: `(Ký và đóng dấu)`,
        fontSize: 10,
        italics: true,
        alignment: 'center'
      }
    ],
    [
      {
        text: 'Giám Đốc',
        style: '',
        bold: true,
        fontSize: 12,
        alignment: 'center'
      },
      {
        text: `(Ký và đóng dấu)`,
        fontSize: 10,
        italics: true,
        alignment: 'center'
      }
    ]
  ],
  // optional space between columns
  columnGap: 10
};

function getValueDateInput(param, field) {
  return param[field]?.props?.children[0]?.props?.value ?? '';
}

function getValueContentEditable(param, field) {
  return param[field]?.props?.children?.props?.children[0]?.props?.html ?? '';
}

export function getValueInlandRevunueExportFile(param) {
  return {
    ...param,
    DateImport: getValueDateInput(param, 'DateImport'),
    CustomerName: getValueContentEditable(param, 'CustomerName'),
    Content: getValueContentEditable(param, 'Content'),
    TotalMoney: getValueContentEditable(param, 'TotalMoney'),
    TruckingHp: getValueContentEditable(param, 'TruckingHp'),
    LiftOnLiftOff: getValueContentEditable(param, 'LiftOnLiftOff'),
    DoAndCont: getValueContentEditable(param, 'DoAndCont'),
    Loading: getValueContentEditable(param, 'Loading'),
    OceanFreight: getValueContentEditable(param, 'OceanFreight'),
    TruckingHcm: getValueContentEditable(param, 'TruckingHcm'),
    LiftOnLiftOffHcm: getValueContentEditable(param, 'LiftOnLiftOffHcm'),
    CostMerge: getValueContentEditable(param, 'CostMerge'),
    CostScCont: getValueContentEditable(param, 'CostScCont'),
    CostOther: getValueContentEditable(param, 'CostOther'),
    CostBenefit: getValueContentEditable(param, 'CostBenefit'),
    Description: getValueContentEditable(param, 'Description')
  };
}

export function getValueMiningYardReportExportFile(param, index) {
  return {
    ...param,
    index: param.index,
    Content: param.Name,
    Quantity: fommatCurrency(param.Amount),
    UnitPrice: fommatCurrency(param.Price),
    TotalPrice: param.level === 2 ? '' : param.TotalPrice,
    Note: getValueContentEditable(param, 'Note')
  };
}

//TODO: cut columns actions when export pdf file
export function convertColumnsDisplayPdf(columnsInfo) {
  const indexColumnsIsActions = columnsInfo.findIndex((el) => {
    return el.index === 'actions';
  });
  const columns = [...columnsInfo];
  if (indexColumnsIsActions > -1) {
    columns.splice(indexColumnsIsActions, 1);
  }
  return columns;
}

export function getValueBusineesRevunueExportFile(param) {
  return {
    ...param,
    Revenus: formatNumberToReadableString(param.Revenus),
    Salary: formatNumberToReadableString(param.Salary),
    WayCharge: formatNumberToReadableString(param.WayCharge),
    SparePart: formatNumberToReadableString(param.SparePart),
    RentOutService: formatNumberToReadableString(param.RentOutService),
    Insurance: formatNumberToReadableString(param.Insurance),
    OtherFees: formatNumberToReadableString(param.OtherFees),
    DepreciationOfBank: formatNumberToReadableString(param.DepreciationOfBank),
    TotalFee: formatNumberToReadableString(param.TotalFee),
    TotalRevenus: formatNumberToReadableString(param.TotalRevenus),
    Registry: formatNumberToReadableString(param.Registry)
  };
}
