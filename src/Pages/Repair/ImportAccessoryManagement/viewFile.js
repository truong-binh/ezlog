import { extractDataForAggregateColumns } from "commons/columnTreeUtils.js";
import { formatNumberToReadableString } from "commons/MathUtils.js";
import {
  formmatDateToDDMMYYYYY,
  renderHeaderReportPrint,
} from "commons/utils.js";
import { dataImg } from "file/logo-image";
import moment from "moment";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";

import {
  AGGREGATE_COLUMNS,
  columnHeaderViewFile,
  columnViewFile,
  styleExportFile,
} from "./columRenderFile.js";
import {
  contentViewFile,
  renderSignature,
  renderSignatureName,
  // renderSignTypeBill
  renderSignViewFile,
} from "./commonsPrintBoby.js";

pdfMake.vfs = pdfFonts;
export default async function viewFile(
  data,
  dataItems,
  dataUnit,
  Approved,
  approvedSigns = [],
) {
  const docDefinitionPaymentBehaft = await createDocDefinitionPaymentBehaft(
    data,
    dataItems,
    dataUnit,
    Approved,
    approvedSigns,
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

const createTableDataPayment = (data, dataUnit) => {
  const isStyleCurrency = ["TotalAmountOffer", "ImportPrice", "QuantityOffer"];
  const styleCenter = ["STT"];
  const result = [];
  data.forEach((item, i) => {
    let itemResult = [];
    columnViewFile.map((column) => {
      itemResult.push({
        text: mapValueDisplayDocumentPayment(column.index, i, item, dataUnit),
        fontSize: 10,
        alignment: isStyleCurrency.includes(column.index + "")
          ? "right"
          : styleCenter.includes(column.index + "")
            ? "center"
            : "",
      });
    });
    result.push(itemResult);
  });

  return result;
};

const createDocDefinitionPaymentBehaft = async (
  data,
  dataItems,
  dataUnit,
  Approved,
  approvedSigns,
) => {
  const arr = createTableDataPayment(
    data?.SparePartReceivings ? data.SparePartReceivings : [],
    dataUnit,
  );
  // let companyName = mapValueToFieldReport(dataItems, 'Report_Company_Name');
  const aggregateColumns = extractDataForAggregateColumns(
    AGGREGATE_COLUMNS,
    data?.SparePartReceivings ? data.SparePartReceivings : [],
  );
  const dataTotalResult = addRowTotalChildrenDocument(aggregateColumns);

  const contentSettlementObj = contentViewFile;
  const Requester =
    Approved?.Requester?.DisplayName ||
    data?.Approved?.Requester?.DisplayName ||
    "";
  const Subject = Approved?.Subject || data?.Approved?.Subject || "";
  const ApprovedDeadline =
    Approved?.ApprovedDeadline || data?.Approved?.ApprovedDeadline || null;
  const ApprovedDeadlineFormat = ApprovedDeadline
    ? formmatDateToDDMMYYYYY(ApprovedDeadline)
    : "";

  const docDefinitionPaymentBehaft = {
    pageSize: "A4",
    pageOrientation: "portrait",
    content: [
      renderHeaderReportPrint(dataItems, dataImg),
      { text: contentSettlementObj.title, style: "header_payment" },
      {
        text: `Số: ${data.Code}`,
        alignment: "center",
        margin: [0, 0, 0, 10],
        fontSize: "10",
        italics: true,
      },
      {
        text: contentSettlementObj.date,
        alignment: "center",
        margin: [0, 0, 0, 10],
        fontSize: "10",
        italics: true,
      },
      {
        text: `Người đề xuất : ${Requester}`,
        alignment: "left",
        margin: [0, 0, 0, 5],
        style: "sendto",
      },
      {
        text: `Bộ phận : Thu mua`,
        alignment: "left",
        margin: [0, 0, 0, 5],
        style: "sendto",
      },
      {
        text: `Mục đích sử dụng: ${Subject}`,
        alignment: "left",
        margin: [0, 0, 0, 5],
        style: "sendto",
      },
      {
        text: `Định mức ngày có : ${ApprovedDeadlineFormat}`,
        alignment: "left",
        margin: [0, 0, 0, 5],
        style: "sendto",
      },
      {
        style: "tableExample",
        table: {
          headerRows: 2,
          fontSize: 10,
          widths: [20, 100, 100, 50, 50, 70, 70],
          body: [columnHeaderViewFile, ...arr, dataTotalResult],
        },
      },
      renderSignViewFile(approvedSigns),
      renderSignature(approvedSigns),
      renderSignatureName(approvedSigns),
    ],
    styles: styleExportFile,
    defaultStyle: {
      // alignment: 'justify'
    },
  };
  return docDefinitionPaymentBehaft;
};
const addRowTotalChildrenDocument = (aggregateColumns) => {
  let dataRowTotal = [];
  const indexInArrayWithColumnsNameIsQuantityOffer = findIndexColumnsInArray(
    columnViewFile,
    "QuantityOffer",
  );
  const columnsArrayTotalTheFirst = renderColumnsAfterColumnsHasColspan(
    indexInArrayWithColumnsNameIsQuantityOffer,
    "Tổng",
    "total",
  );
  const indexInArrayWithColumnsNameIsImportPrice = findIndexColumnsInArray(
    columnViewFile,
    "QuantityOffer",
  );

  const arrayColumnsWithTotalResult =
    renderColumnsHasTotalResult(aggregateColumns);
  dataRowTotal = columnsArrayTotalTheFirst.concat(arrayColumnsWithTotalResult);
  const dataRowTotalEnd = dataRowTotal.slice(
    indexInArrayWithColumnsNameIsImportPrice + 1,
  );
  const TotalImportPrice = {
    text: "",
  };
  dataRowTotal = dataRowTotal
    .slice(0, indexInArrayWithColumnsNameIsImportPrice + 1)
    .concat(TotalImportPrice, dataRowTotalEnd);
  return dataRowTotal;
};
const findIndexColumnsInArray = (columns, columnName) => {
  if (columns && columns.length === 0) return 0;
  const indexColumn = columns.findIndex((item) => {
    return item.index === columnName;
  });
  return indexColumn;
};
const renderColumnsAfterColumnsHasColspan = (
  colSpanNumber,
  content,
  styleName,
) => {
  let columns = [
    {
      text: `${content}`,
      colSpan: `${colSpanNumber}`,
      style: { fontSize: 10, alignment: "center" },
    },
  ];
  for (let i = 0; i < colSpanNumber - 1; i++) {
    columns.push({ text: "" });
  }
  return columns;
};
const renderColumnsHasTotalResult = (aggregateColumns) => {
  let columns = [];
  if (aggregateColumns.length > 0) {
    const mapValueaggregateColumns = aggregateColumns.map(
      (aggregateColumn, index) => {
        const aggregateResults = aggregateColumn.aggregateResults;
        return {
          text: `${formatNumberToReadableString(aggregateResults[0])}`,
          alignment: "right",
          fontSize: 10,
        };
      },
    );
    columns = columns.concat(mapValueaggregateColumns);
  }
  return columns;
};
