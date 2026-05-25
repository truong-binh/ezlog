import { formatNumberToReadableString } from "commons/MathUtils.js";
import { renderHeaderReportPrint } from "commons/utils.js";
import { dataImg } from "file/logo-image";
import moment from "moment";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";

import {
  columnHeaderViewFile,
  columnViewFile,
  styleExportFile,
} from "./columRenderFile.js";
import { contentViewFile } from "./commonsPrintBoby.js";
pdfMake.vfs = pdfFonts;
export default async function viewFile(data, dataItems) {
  const docDefinitionPaymentBehaft = await createDocDefinitionPaymentBehaft(
    data,
    dataItems,
  );
  return pdfMake.createPdf(docDefinitionPaymentBehaft).open();
}

const getUnit = (Id, dataUnit = []) => {
  const unit = dataUnit.find((item) => item.Id === Id);
  return unit?.UnitName || "";
};
//print pdf for import
const mapValueDisplayDocumentPayment = (indexValue, i, item, dataUnit) => {
  switch (indexValue) {
    case "STT":
      return i + 1;
    case "SparePartName":
      return item.SparePart && item.SparePart.SparePartName
        ? item.SparePart.SparePartName
        : "";
    case "SparePartCode":
      return item.SparePart && item.SparePart.SparePartCode
        ? item.SparePart.SparePartCode
        : "";
    case "Provider":
      return item.CustomerInfo && item.CustomerInfo.CustomerName
        ? item.CustomerInfo.CustomerName
        : null;
    case "ImportDate":
      return moment(item.SupplementDate).format("DD/MM/YYYY");
    case "QuantityOffer":
      return item.QuantityOffer;
    case "ImportPrice":
      return formatNumberToReadableString(item.ImportPrice);
    case "TotalAmount":
      return formatNumberToReadableString(item.TotalAmount);
    case "Unit":
      return getUnit(item.SparePart.Unit, dataUnit);
    case "Origination":
      return item.Origination;
    case "TotalAmountOffer":
      return formatNumberToReadableString(item.TotalAmountOffer);
    default:
      return "";
  }
};

// const createTableDataPayment = (data, dataUnit) => {
//   const isStyleCurrency = ['TotalAmountOffer', 'ImportPrice', 'QuantityOffer'];
//   const styleCenter = ['STT'];
//   const result = [];
//   data.forEach((item, i) => {
//     let itemResult = [];
//     columnViewFile.map((column) => {
//       itemResult.push({
//         text: mapValueDisplayDocumentPayment(column.index, i, item, dataUnit),
//         fontSize: 10,
//         alignment: isStyleCurrency.includes(column.index + '')
//           ? 'right'
//           : styleCenter.includes(column.index + '')
//           ? 'center'
//           : ''
//       });
//     });
//     result.push(itemResult);
//   });

//   return result;
// };

const createDocDefinitionPaymentBehaft = async (data, dataItems) => {
  // const arr = createTableDataPayment(data?.SparePartReceivings ? data.SparePartReceivings : [], dataUnit);
  // let companyName = mapValueToFieldReport(dataItems, 'Report_Company_Name');
  // const aggregateColumns = extractDataForAggregateColumns(
  //   AGGREGATE_COLUMNS,
  //   data?.SparePartReceivings ? data.SparePartReceivings : []
  // );
  // const dataTotalResult = addRowTotalChildrenDocument(aggregateColumns);

  const contentSettlementObj = contentViewFile;
  // const Requester = Approved?.Requester?.DisplayName || data?.Approved?.Requester?.DisplayName || '';
  // const Subject = Approved?.Subject || data?.Approved?.Subject || '';
  // const ApprovedDeadline = Approved?.ApprovedDeadline || data?.Approved?.ApprovedDeadline || null;
  console.log(columnHeaderViewFile);
  const docDefinitionPaymentBehaft = {
    pageSize: "A4",
    pageOrientation: "landscape",
    content: [
      renderHeaderReportPrint(dataItems, dataImg),
      { text: contentSettlementObj.title, style: "header_payment" },
      {
        style: "tableExample",
        table: {
          headerRows: 4,
          fontSize: 10,
          widths: [20, 100, 50, 70, 150, 150, 125],
          body: [
            ...columnHeaderViewFile,
            // ...arr,
            // dataTotalResult
          ],
        },
      },
    ],
    styles: styleExportFile,
    defaultStyle: {
      // alignment: 'justify'
    },
  };
  return docDefinitionPaymentBehaft;
};
// const addRowTotalChildrenDocument = (aggregateColumns) => {
//   let dataRowTotal = [];
//   const indexInArrayWithColumnsNameIsQuantityOffer = findIndexColumnsInArray(columnViewFile, 'QuantityOffer');
//   const columnsArrayTotalTheFirst = renderColumnsAfterColumnsHasColspan(
//     indexInArrayWithColumnsNameIsQuantityOffer,
//     'Tổng',
//     'total'
//   );
//   const arrayColumnsWithTotalResult = renderColumnsHasTotalResult(aggregateColumns);
//   dataRowTotal = columnsArrayTotalTheFirst.concat(arrayColumnsWithTotalResult);
//   return dataRowTotal;
// };

// const findIndexColumnsInArray = (columns, columnName) => {
//   if (columns && columns.length === 0) return 0;
//   const indexColumn = columns.findIndex((item) => {
//     return item.index === columnName;
//   });
//   return indexColumn;
// };
// const renderColumnsAfterColumnsHasColspan = (colSpanNumber, content, styleName) => {
//   let columns = [{ text: `${content}`, colSpan: `${colSpanNumber}`, style: { fontSize: 10, alignment: 'center' } }];
//   for (let i = 0; i < colSpanNumber - 1; i++) {
//     columns.push({ text: '' });
//   }
//   return columns;
// };
// const renderColumnsHasTotalResult = (aggregateColumns) => {
//   let columns = [];
//   if (aggregateColumns.length > 0) {
//     const mapValueaggregateColumns = aggregateColumns.map((aggregateColumn, index) => {
//       const aggregateResults = aggregateColumn.aggregateResults;
//       return {
//         text: `${formatNumberToReadableString(aggregateResults[0])}`,
//         alignment: 'right',
//         fontSize: 10
//       };
//     });
//     columns = columns.concat(mapValueaggregateColumns);
//   }
//   return columns;
// };
