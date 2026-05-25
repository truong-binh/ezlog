import { formatNumberToReadableString } from 'commons/MathUtils';
import {
  composePlateNo,
  createTableDocToPdfCustomer,
  formmatDateToDDMMYYYYY,
  renderHeaderReportPrint,
  renderSignPaymentSettlement
} from 'commons/utils';

import { PaymentCategorys } from '.';

const PaymentType = {
  REVENUE: 1,
  EXPENDITURE: 2
};
export const preprocessingReportsPaymentHistory = (reports = [], pagination) => {
  console.log('reports', reports);
  const pageSize = pagination?.pageSize || 10000000;
  const pageNo = pagination?.pageNo || 1;
  return reports.map((item, index) => {
    return {
      ...item,
      index: index + 1 + (pageNo - 1) * pageSize,
      PaymentDate: formmatDateToDDMMYYYYY(item?.PaymentDate),
      Content: item?.PaymentContent,
      Unit: item?.Unit?.UnitName,
      UnitPrice: formatNumberToReadableString(item?.PaymentUnitPrice),
      Revenue: item.PaymentType === PaymentType.REVENUE ? formatNumberToReadableString(item.PaymentTotalAmount) : '',
      Expenditure:
        item.PaymentType === PaymentType.EXPENDITURE ? formatNumberToReadableString(item.PaymentTotalAmount) : '',
      PaymentType: item.PaymentCategory,
      Code: item.PaymentCode,
      Consignment: item?.Consignment?.ConsignmentCode,
      BillDate: formmatDateToDDMMYYYYY(item?.InvoiceDate)
    };
  });
};
export function createDocDefinition(params) {
  const defaultStyle = {
    PageType: { pageSize: 'A3', pageOrientation: 'landscape' },
    table: { fontSize: 14 }
  };
  const table = createTableDocToPdfCustomer(params.tableId, defaultStyle, 'auto', 1);
  const docDefinition = {
    pageSize: 'A3',
    pageOrientation: 'landscape',
    content: [
      renderHeaderReportPrint(params.dataItems, params.dataImg),
      { text: params.reportTitle.toUpperCase(), style: 'header' },
      '',
      { text: params.tableTitle, style: 'subtitle' },
      '',
      ...table,
      // ...table,
      {
        text: '.........., ngày ..... tháng ..... năm 20.....',
        style: 'author'
      },
      // {
      //   text: 'Người lập phiếu\u200B\t\u200B\t\u200B\t\u200B\t\u200B\t',
      //   style: 'author'
      // },
      renderSignPaymentSettlement()
    ],
    styles: {
      title: {
        fontSize: 18,
        bold: true,
        margin: [100, 0, 0, 5],
        alignment: 'left'
      },
      subtitle: {
        fontSize: 14,
        bold: true,
        alignment: 'left'
      },
      header: {
        fontSize: 15,
        bold: true,
        margin: [0, 50, 5, 10],
        alignment: 'center'
      },
      subheader: {
        fontSize: 14,
        bold: true,
        margin: [100, 0, 0, 5],
        alignment: 'left'
      },
      tableExample: {
        margin: [0, 0, 0, 5]
        // fontSize: 9
      },
      author: {
        italics: true,
        alignment: 'right'
      }
    },
    defaultStyle: {
      // alignment: 'justify'
    }
  };
  // console.log('docDefinition', docDefinition);
  return docDefinition;
}

// export const mapDataPaymentHistory = (reports = [], { pageSize = 100, pageNo = 1 } = {}) => {
export const mapDataPaymentHistory = (data, pagination) => {
  return data?.map((item, index) => {
    return {
      ...item,
      // index: index + 1 + (pageNo - 1) * pageSize,
      index: index + 1 + (pagination ? (pagination.pageNo - 1) * pagination.pageSize : 0),
      PaymentDate: formmatDateToDDMMYYYYY(item?.PaymentDate),
      Content: item?.PaymentContent,
      Unit: item?.Unit?.UnitName,
      UnitPrice: formatNumberToReadableString(item?.PaymentUnitPrice),
      Revenue: item.PaymentType === PaymentType.REVENUE ? formatNumberToReadableString(item.PaymentTotalAmount) : '',
      Expenditure:
        item.PaymentType === PaymentType.EXPENDITURE ? formatNumberToReadableString(item.PaymentTotalAmount) : '',
      Difference: formatNumberToReadableString(item.AdditionPaymentTotalAmount),
      //   PaymentType: item.PaymentCategory,
      Code: item.PaymentCode,
      Consignment: item?.Consignment?.ConsignmentCode,
      BillDate: formmatDateToDDMMYYYYY(item?.InvoiceDate),
      PlateNo: composePlateNo(item.TractorTrailerInfo),
      ContNo: item.ConsignmentContainer?.ContSerialNo ?? '',
      BillCode: item.BillNo ?? '',
      Subject: item.Receiver ?? '',
      Note: item.Note ?? '',
      ModifiDate: formmatDateToDDMMYYYYY(item?.ModifiedDate),
      ModifiBy: item.ModifiedBy ?? '',
      // ApprovalDate: item.CreatedBy ?? '',
      PaymentType: (PaymentCategorys[item.PaymentCategory] && PaymentCategorys[item.PaymentCategory]?.label) || '',
      Creater: item.CreatedBy
    };
  });
};
