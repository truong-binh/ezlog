import { processingDomOfSignatureByExcel } from "commons/processingDom";
import XLSX from "xlsx";

import { getAlphabetFromNumber } from "./bankInfo";
import { borderStyles, dataSheet, headerStyle } from "./utils";
import Excel from "exceljs";

const getHtmlTable = ({
  table,
  workbook,
  worksheet,
  DATA_ITEMS,
  worksheetTableLength,
}) => {
  if (table.length === 0) return;
  table.forEach((t) => {
    const title = worksheet.addRow([t?.title]);
    addCell(title, {
      ...headerStyle,
      font: {
        name: "Times New Roman",
        size: 14,
        // bold: true
        //  color: { argb: 'FFFFFF' }
      },
    });
    const start = worksheet.rowCount;

    let tableElement;
    if (t?.tableId) {
      tableElement = document.getElementById(t.tableId);
      if (!tableElement) return;
      addHtmlToShest({ tableElement, worksheet });
    }
    if (t?.HTML) {
      const worksheetLength =
        worksheet.columnCount % 2 === 0
          ? worksheet.columnCount
          : worksheet.columnCount + 1;
      const tableElement = parserHtml(
        t.HTML,
        worksheetTableLength ?? worksheetLength,
        DATA_ITEMS,
      );
      if (!tableElement) return;
      const styleTabel = {
        ...dataSheet,
        alignment: {
          wrapText: true,
          horizontal: "center",
          vertical: "middle",
        },
        border: false,
      };
      addHtmlToShest({ tableElement, worksheet, styleTabel });
    }

    // var wsAdd = XLSX.utils.table_to_sheet(tableElement, { raw: true });
    // const merges = wsAdd['!merges'];
    // delete wsAdd['!autofilter'];
    // delete wsAdd['!cols'];
    // delete wsAdd['!margins'];
    // delete wsAdd['!merges'];
    // delete wsAdd['!protect'];
    // delete wsAdd['!ref'];
    // delete wsAdd['!rows'];
    // delete wsAdd['!type'];
    // delete wsAdd['!fullref'];
    // const wsKey = Object.keys(wsAdd);
    // wsKey.forEach((k) => {
    //   const split_string = k.split(/(\d+)/);
    //   const column = split_string[0];
    //   const row = +start + +split_string[1];
    //   const value = wsAdd[k].v;
    //   const cell = worksheet.getCell(column + row);
    //   cell.value = value;
    //   addCell(cell, dataSheet);
    // });
    // mergeCell(merges, start, worksheet);
  });
};
const parserHtml = (string, columnCount, DATA_ITEMS, worksheetTableLength) => {
  if (!string) return;
  const doc = processingDomOfSignatureByExcel(DATA_ITEMS, string);
  doc
    .getElementsByTagName("table")[0]
    .children[0].children.forEach((tr, index) => {
      if (index > 2) return;
      const colNumber = parseInt(columnCount / tr.children.length);
      tr.children.forEach((td, index) => {
        td.colSpan += colNumber;
      });
    });

  // doc?.children[0]?.rows?.forEach((cells) => {
  //   cells?.forEach((td) => {
  //     if (!td) return;
  //     console.log(td);
  //     td.colspan = '5';
  //   });
  // });
  return doc;
};
const addHtmlToShest = ({ tableElement, worksheet, styleTabel }) => {
  const start = worksheet.rowCount;
  var wsAdd = XLSX.utils.table_to_sheet(tableElement, { raw: true });
  // console.log(
  //   wsAdd['!autofilter'],
  //   wsAdd['!cols'],
  //   wsAdd['!margins'],
  //   wsAdd['!merges'],
  //   wsAdd['!protect'],
  //   wsAdd['!ref'],
  //   wsAdd['!rows'],
  //   wsAdd['!type'],
  //   wsAdd['!fullref']
  // );
  const merges = wsAdd["!merges"];
  delete wsAdd["!autofilter"];
  delete wsAdd["!cols"];
  delete wsAdd["!margins"];
  delete wsAdd["!merges"];
  delete wsAdd["!protect"];
  delete wsAdd["!ref"];
  delete wsAdd["!rows"];
  delete wsAdd["!type"];
  delete wsAdd["!fullref"];
  const wsKey = Object.keys(wsAdd);
  wsKey.forEach((k, index) => {
    const split_string = k.split(/(\d+)/);
    const column = split_string[0];
    const row = +start + +split_string[1];
    const value = wsAdd[k].v;
    const cell = worksheet.getCell(column + row);
    cell.value = value;
    addCell(cell, styleTabel ?? dataSheet);
  });
  mergeCell(merges, start, worksheet);
};

// merge cells
const mergeCell = (merges = [], start, worksheet) => {
  if (!merges?.length) return;
  merges.forEach((merge) => {
    if (merge.e.r !== merge.s.r || merge.e.c !== merge.s.c) {
      worksheet.mergeCells(
        `${getAlphabetFromNumber(merge.s.c + 1)}${merge.s.r + 1 + start}:${getAlphabetFromNumber(merge.e.c + 1)}${
          merge.e.r + 1 + start
        }`,
      );
    }
  });
};
export const addCell = (cell, style) => {
  if (style?.border) {
    cell.border = borderStyles;
  }
  if (style?.alignment) {
    cell.alignment = style.alignment;
  } else {
    cell.alignment = { vertical: "middle" };
  }
  if (style?.font) {
    cell.font = style.font;
  }
  if (style?.fill) {
    cell.fill = style.fill;
  }
};
export default getHtmlTable;
