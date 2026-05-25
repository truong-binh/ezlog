import {
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  USERNAME,
} from "const/common";
import { saveAs } from "file-saver";
import _ from "lodash";
import moment from "moment";
import XLSX from "xlsx";

import { dataImg } from "./../../file/logo-image";
import Excel from "exceljs";
const emptyText = [EMPTY_PAGING_RESULT_MSG, EMPTY_SEARCH_RESULT_MSG];

function fitSizeToSheet(displayColumnInfos) {
  return displayColumnInfos.map((column) => {
    return { wpx: column.Size };
  });
}
const indexHaveDebit = 16;
const indexNotDebit = 9;
export async function downloadExcel(
  tableId,
  fileName,
  sheetName,
  displayColumnInfos,
  title = "",
  companyInfo,
  includedSignature = false,
  debitData,
  screenName,
  rowAmountBetweenFilterRowAndFirstRecord = 0,
  customerReport = false,
) {
  //TODO: read table from html by sheetjs
  const tableElement = document.getElementById(tableId);
  var ws = XLSX.utils.table_to_sheet(tableElement, { raw: true });
  const cols = fitSizeToSheet(displayColumnInfos);
  ws["!cols"] = cols;
  var wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  let downloadFile = fileName ? fileName : "Download.xlsx";
  if (!downloadFile.endsWith(".xlsx") && !downloadFile.endsWith(".xls")) {
    downloadFile += ".xlsx";
  }

  //TODO: create new workbook by exceljs
  const workbookFinal = initExcel(sheetName, title, companyInfo);
  const workbook = new Excel.Workbook();
  const sheet = workbook.addWorksheet(sheetName, {
    pageSetup: {
      fitToPage: true,
      fitToHeight: 5,
      fitToWidth: 1,
      orientation: "landscape",
    },
  });

  const merges = [...ws["!merges"]];
  const colsWidth = [...ws["!cols"]];

  delete ws["!autofilter"];
  delete ws["!cols"];
  delete ws["!margins"];
  delete ws["!merges"];
  delete ws["!protect"];
  delete ws["!ref"];
  delete ws["!rows"];
  delete ws["!type"];
  delete ws["!fullref"];

  if (debitData) {
    // const cellDebit = workbookFinal.worksheets[0].getCell(`${getAlphabetFromNumber(colCount - 2)}${rowCount + 2}`);
    workbookFinal.worksheets[0].addRows(getDebitNote(debitData, screenName));
    for (let i = indexNotDebit; i < indexHaveDebit; i++) {
      workbookFinal.worksheets[0].mergeCells(
        "A" + String(i) + (i < indexHaveDebit - 2 ? ":B" : ":N") + String(i),
      );
      // workbookFinal.worksheets[0].mergeCells('C' + String(i) + ':D' + String(i));
      const row = workbookFinal.worksheets[0].getRow(i);
      // Add style
      row.eachCell((cell) => {
        cell.font = {
          ...cell.font,
          bold: true,
        };
      });
    }
  }
  //TODO: write data from workbook(sheetjs) to workbook(exceljs)
  var keys = Object.keys(ws);
  keys.forEach((key) => {
    if (!key.toString().startsWith("!")) {
      //TODO: check init value and fomat value cell
      let cell = workbook.worksheets[0].getCell(key);
      const cellFormat = getCellFormat(key, debitData);
      let cellStyles = workbookFinal.worksheets[0].getCell(cellFormat);
      const value = ws[key].v;
      const removeDot = value.replaceAll(",", "") + "";
      let regexIsNumber = /^([0-9]{1,3},([0-9]{3},)*[0-9]{3}|[0-9]+)$/g;
      let regexIsNumberMinus = /^-([0-9]{1,3},([0-9]{3},)*[0-9]{3}|[0-9]+)$/g;
      let regexIsFloatNumber = /^[+-]?\d+(\.\d+)$/g;

      const isNumber = regexIsNumber.test(removeDot);
      const isNumberMinus = regexIsNumberMinus.test(removeDot);
      const isFloatNumber = regexIsFloatNumber.test(removeDot);

      if (isFloatNumber) {
        cellStyles.value = parseFloat(removeDot);
        cellStyles.numFmt = "General";
      } else if (isNumber || isNumberMinus) {
        cellStyles.value = parseInt(removeDot);
        cellStyles.numFmt = "#,##0";
      } else {
        cellStyles.value = ws[key].v;
      }
      regexIsNumber.lastIndex = 0;
      regexIsNumberMinus.lastIndex = 0;
      regexIsFloatNumber.lastIndex = 0;
    }
  });

  //TODO: add value
  workbook.eachSheet(function (worksheet, sheetId) {
    worksheet.eachRow(function (row, rowNumber) {
      workbookFinal.worksheets[0].addRow(row.values);
    });
  });

  //TODO: set width
  colsWidth.forEach((cw, index) => {
    const col = workbookFinal.worksheets[0].getColumn(index + 1);
    col.width = cw.wpx / 9;
  });

  //TODO: merge cells
  merges.forEach((merge) => {
    if (merge.e.r !== merge.s.r || merge.e.c !== merge.s.c) {
      // +1 cause row and col count from 0 but convert getAlphabetFromNumber(1) = A
      // +9 cause add header in initExcel()

      workbookFinal.worksheets[0].mergeCells(
        `${getAlphabetFromNumber(merge.s.c + 1)}${
          merge.s.r + (debitData ? indexHaveDebit : indexNotDebit)
        }:${getAlphabetFromNumber(merge.e.c + 1)}${merge.e.r + (debitData ? indexHaveDebit : indexNotDebit)}`,
      );
    }
  });

  let indexFirstRecord = rowAmountBetweenFilterRowAndFirstRecord + 1;
  let isFoundFilter = false;
  const headerText = displayColumnInfos.map((item) => item.DisplayText);
  //TODO: set style table header and process filter row
  // start from 9 to avoid logo and common info initExcel()
  for (
    let irow = debitData ? indexHaveDebit : indexNotDebit;
    irow <= workbookFinal.worksheets[0].rowCount;
    irow++
  ) {
    const row = workbookFinal.worksheets[0].getRow(irow);
    // console.log(row.values);
    //TODO: check if 1st row is No.(So thu tu - STT)
    if (
      parseInt(row.values[1]).toString() !== "NaN" ||
      (parseInt(row.values[1]).toString() === "NaN" &&
        parseInt(row.values[2]).toString() !== "NaN")
    )
      break;
    //TODO: Add style
    row.eachCell((cell, index) => {
      cell.alignment = {
        ...cell.alignment,
        horizontal: "center",
      };
      cell.font = {
        ...cell.font,
        bold: true,
      };
    });
    if (irow < workbookFinal.worksheets[0].rowCount && !isFoundFilter) {
      //check empty table
      const nextRow = workbookFinal.worksheets[0].getRow(irow + 1);
      // remove first undefined cell value
      const nextRowValue = nextRow.values.slice(1);
      const uniqNextRowValue = _.uniq(nextRowValue);
      const isEmptyTable =
        uniqNextRowValue.length === 1 &&
        emptyText.includes(uniqNextRowValue[0]);
      // check first record
      const nextRecordRow = workbookFinal.worksheets[0].getRow(
        irow + indexFirstRecord,
      );
      const nextRecordRowValue = nextRecordRow.values;
      const firstRecord = parseInt(nextRecordRowValue[1]).toString() !== "NaN";
      // start tabble is not record
      if (isEmptyTable || firstRecord) {
        //when table empty or have row between filter row and first record hidden filter row
        // shouldnt delete filter row in this case
        const isFilterRow = row.values.some(
          (value) => !headerText.includes(value),
        );
        row.hidden = isFilterRow;
        // stop find the filter row when found first record or empty table
        isFoundFilter = isFilterRow;
      }
    }
  }

  //TODO: set border
  for (
    let irow = debitData ? indexHaveDebit : indexNotDebit;
    irow <= workbookFinal.worksheets[0].rowCount;
    irow++
  ) {
    const row = workbookFinal.worksheets[0].getRow(irow);
    row.eachCell((cell, index) => {
      cell.border = {
        ...cell.border,
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
      cell.alignment = {
        ...cell.alignment,
        wrapText: true,
        vertical: "middle",
      };
    });
  }

  //TODO: add footer
  //#region
  const rowCount = workbookFinal.worksheets[0].rowCount;
  const colCount = workbookFinal.worksheets[0].columnCount;

  // set bold for total row
  const totalCell = workbookFinal.worksheets[0].getRow(rowCount);
  if (
    workbookFinal.worksheets[0].getCell(
      `${getAlphabetFromNumber(1)}${rowCount}`,
    )?.value === "Tổng"
  ) {
    totalCell.font = { bold: true };
  }
  //báo cáo khách hàng
  const cellFooter = workbookFinal.worksheets[0].getCell(
    `${getAlphabetFromNumber(colCount - 2)}${rowCount + 2}`,
  );
  const date = moment().format("DD");
  const month = moment().format("MM");
  const year = moment().format("YYYY");
  cellFooter.value = `Ngày ${date} Tháng ${month} Năm ${year}`;

  const cellFooter2 = workbookFinal.worksheets[0].getCell(
    `${getAlphabetFromNumber(2)}${rowCount + 3}`,
  );
  cellFooter2.value = customerReport ? "BÊN THUÊ VẬN TẢI" : "NGƯỜI DUYỆT";
  cellFooter2.font = { bold: true };

  const cellFooter3 = workbookFinal.worksheets[0].getCell(
    `${getAlphabetFromNumber(colCount - 2)}${rowCount + 3}`,
  );
  // cellFooter.value = 'Ngày ..... Tháng ..... Năm .....';
  cellFooter3.value = customerReport ? "BÊN VẬN TẢI" : "NGƯỜI LẬP BÁO CÁO";
  cellFooter3.font = { bold: true };

  // signature form
  if (includedSignature) {
    const signatureRowValues = new Array(colCount);
    signatureRowValues.fill("");
    const signatureField = [
      "Người lập phiếu",
      "Phòng vận tải",
      "Kế toán",
      "Giám đốc",
    ];
    const signatureFieldPosition = [
      0,
      Math.floor((colCount - 1) / (signatureField.length - 1)),
      Math.floor((2 * (colCount - 1)) / (signatureField.length - 1)),
      colCount - 2,
    ];
    signatureFieldPosition.forEach((element, index) => {
      signatureRowValues[element] = signatureField[index];
    });
    const signatureRow = workbookFinal.worksheets[0].getRow(`${rowCount + 4}`);
    signatureRow.values = signatureRowValues;
  }
  //#endregion

  // set title style: bold + size 16 + in middle col of sheet
  //   if (title !== '') {
  //     const cellTitle = workbookFinal.worksheets[0].getCell(`D7`);
  //     const colCount = workbookFinal.worksheets[0].columnCount;
  //     const middleCellPosition = Math.floor(colCount / 2);

  //     const middleCell = workbookFinal.worksheets[0].getCell(`${getAlphabetFromNumber(middleCellPosition)}7`);
  //     const temp = cellTitle.value;
  //     cellTitle.value = '';
  //     middleCell.value = temp;
  //     middleCell.font = {
  //       ...middleCell.font,
  //       size: 16,
  //       bold: true
  //     };
  //   }
  if (title !== "") {
    const cellTitle = workbookFinal.worksheets[0].getCell(`A7`);
    const colCount = workbookFinal.worksheets[0].columnCount;
    const cellToMerge = `${getAlphabetFromNumber(colCount)}7`;
    const cellTitleMerged = `A7:${cellToMerge}`;
    workbookFinal.worksheets[0].mergeCells(cellTitleMerged);
    cellTitle.value = title.toUpperCase();
    cellTitle.font = {
      ...cellTitle.font,
      size: 16,
      bold: true,
    };
    cellTitle.alignment = { horizontal: "center" };
  }
  const cellSubTitle = workbookFinal.worksheets[0].getCell(`A8`);
  //  const colCount = workbookFinal.worksheets[0].columnCount;
  const cellToMerge = `${getAlphabetFromNumber(colCount)}8`;
  const cellTitleMerged = `A8:${cellToMerge}`;
  workbookFinal.worksheets[0].mergeCells(cellTitleMerged);
  cellSubTitle.value = "Số ................ Ngày ................";
  cellSubTitle.font = {
    ...cellSubTitle.font,
    size: 14,
  };
  cellSubTitle.alignment = { horizontal: "center" };

  //TODO: set worksheet font =  time new roman
  workbookFinal.eachSheet((worksheet, sheetId) => {
    worksheet.eachRow((row, rowNumber) => {
      row.eachCell((cell, cellNumber) => {
        const font = {
          ...cell.font,
          name: "Times New Roman",
        };
        cell.font = font;
      });
    });
  });

  const buffer = await workbookFinal.xlsx.writeBuffer();

  saveAs(new Blob([buffer]), downloadFile);
}

//TODO: init header
function initExcel(sheetName, title, companyInfo) {
  const image =
    companyInfo && companyInfo[0] && companyInfo[0].CurrentValue
      ? companyInfo[0].CurrentValue
      : null;
  const workbook = new Excel.Workbook();
  const worksheet = workbook.addWorksheet(sheetName, {
    // fittoHeight: is maximum possible number of pages, not number of page
    pageSetup: {
      fitToPage: true,
      fitToHeight: 1000,
      fitToWidth: 1,
      orientation: "landscape",
    },
  });
  worksheet.pageSetup.margins = {
    left: 0.1,
    right: 0.1,
    top: 0.1,
    bottom: 0.1,
    header: 0.1,
    footer: 0.1,
  };
  const rows = getHeader(title, companyInfo);
  worksheet.addRows(rows);
  worksheet.eachRow((row) => {
    row.eachCell((cell) => {
      cell.font = {
        ...cell.font,
        bold: true,
      };
    });
  });
  const imageId = workbook.addImage({
    base64: image ?? getLogoImage(),
    extension: "jpeg",
  });
  worksheet.addImage(imageId, {
    tl: { col: 0, row: 0 },
    br: { col: 2, row: 5 },
  });
  return workbook;
}

function getHeader(title, companyInfo) {
  let sheetTitle = title.toUpperCase();
  const companyName =
    companyInfo && companyInfo[1] && companyInfo[1].CurrentValue
      ? companyInfo[1].CurrentValue
      : "";
  const taxCode =
    companyInfo && companyInfo[2] && companyInfo[2].CurrentValue
      ? companyInfo[2].CurrentValue
      : "";
  const taxDisplayName =
    companyInfo && companyInfo[2] && companyInfo[2].DisplayName
      ? companyInfo[2].DisplayName
      : "";
  const address =
    companyInfo && companyInfo[3] && companyInfo[3].CurrentValue
      ? companyInfo[3].CurrentValue
      : "";
  const addressDisplayName =
    companyInfo && companyInfo[3] && companyInfo[3].DisplayName
      ? companyInfo[3].DisplayName
      : "";
  const phoneNumber =
    companyInfo && companyInfo[4] && companyInfo[4].CurrentValue
      ? companyInfo[4].CurrentValue
      : "";
  const phoneNumberDisplayName =
    companyInfo && companyInfo[4] && companyInfo[4].DisplayName
      ? companyInfo[4].DisplayName
      : "";
  const header = [
    [], // row by array
    ["", "", companyName],
    ["", "", `${taxDisplayName} ${taxCode}`],
    ["", "", `${addressDisplayName} ${address}`],
    ["", "", `${phoneNumberDisplayName} ${phoneNumber}`],
    [],
    ["", "", "", sheetTitle],
    ["", "", "", "Số ................ Ngày ................"],
    [],
  ];
  return header;
}

function getDebitNote(debitData, screenName) {
  const mess = debitData.mess;
  const ConsignmentCode = debitData.ConsignmentCode
    ? debitData.ConsignmentCode
    : "";
  const BillBookingNo = debitData.BillBookingNo ? debitData.BillBookingNo : "";
  let title = "";
  let value = "";
  switch (debitData.TruckingTypeId ? debitData.TruckingTypeId : "") {
    case 1:
      title = "Trọng lượng: ";
      value = debitData.TotalWeight ? debitData.TotalWeight : 0;
      break;
    case 2:
      title = "Số lượng cont: ";
      value = debitData.ContQuantity ? debitData.ContQuantity : 0;
      break;
    case 3:
      title = "Số kiện: ";
      value = debitData.PackageQuantity ? debitData.PackageQuantity : 0;
      break;

    default:
      break;
  }
  const debit = [
    ["Kính gửi: ", "", `${mess}`],
    ["Mã lô: ", "", `${ConsignmentCode}`],
    ["Số bill/Vận đơn: ", "", `${BillBookingNo}`],
    ["Người lập phiếu: ", "", `${localStorage.getItem(USERNAME) ?? ""}`],
    [`${title}`, "", `${value}`],
  ];
  return debit;
}

function getLogoImage() {
  return dataImg;
}

//TODO: convert int to Alphabet : 1-> A, 2->B, .... 27->AA,28->AB,...
function getAlphabetFromNumber(number) {
  var numeric = (number - 1) % 26;
  var letter = chr(65 + numeric);
  var number2 = parseInt((number - 1) / 26);
  if (number2 > 0) {
    return getAlphabetFromNumber(number2) + letter;
  } else {
    return letter;
  }
}

function chr(codePt) {
  if (codePt > 0xffff) {
    codePt -= 0x10000;
    return String.fromCharCode(
      0xd800 + (codePt >> 10),
      0xdc00 + (codePt & 0x3ff),
    );
  }
  return String.fromCharCode(codePt);
}

export function getRecordDepth(displayColumnInfos, record) {
  let depth = 1;
  displayColumnInfos.forEach((column) => {
    const columnIndex = column.index;
    const recordData = record[columnIndex];
    if (Array.isArray(recordData)) {
      const recordDataLength = recordData.length;
      if (depth < recordDataLength) {
        depth = recordDataLength;
      }
    }
  });
  return depth;
}

function createPdfTableDataByRecord(displayColumnInfos, record, mapReport) {
  const recordDepth = getRecordDepth(displayColumnInfos, record);
  const filledUpRecord = fillUpRecord(record, recordDepth, displayColumnInfos);
  let records = [];
  for (let i = 0; i < recordDepth; i++) {
    const recordText = displayColumnInfos.map((column) => {
      const columnIndex = column.index;
      const recordData = filledUpRecord[columnIndex];
      const columnText = {};
      let recordIndexData = "";
      let currentRecordDepth = 1;
      let rowSpan = 1;
      const hasColumnMapRecord = mapReport && mapReport[columnIndex];
      if (Array.isArray(recordData)) {
        currentRecordDepth = recordData.length;
        if (i < currentRecordDepth) {
          recordIndexData = hasColumnMapRecord
            ? mapReport[columnIndex](recordData[i])
            : recordData[i];
        }
        if (i === currentRecordDepth && currentRecordDepth < recordDepth) {
          rowSpan = recordDepth - i;
        }
      } else {
        if (i === 0) {
          recordIndexData = hasColumnMapRecord
            ? mapReport[columnIndex](recordData)
            : recordData;
        }
        rowSpan = recordDepth;
      }
      columnText.text = recordIndexData;
      columnText.rowSpan = rowSpan;

      return columnText;
    });
    records.push(recordText);
  }
  return records;
}

export function createPdfTableData(
  displayColumnInfos,
  exportReports,
  mapReport,
) {
  let records = [];
  exportReports.forEach((record) => {
    const reportRecords = createPdfTableDataByRecord(
      displayColumnInfos,
      record,
      mapReport,
    );
    records = [...records, ...reportRecords];
  });
  return records;
}

export function fillUpRecord(record, recordDepth, columnDataInfos) {
  const filledUpRecord = { ...record };
  columnDataInfos.forEach((column) => {
    const columnIndex = column.index;
    const columnValue = record[columnIndex];
    if (Array.isArray(columnValue)) {
      const columnDepth = columnValue.length;
      for (let i = columnDepth; i < recordDepth; i++) {
        columnValue.push(null);
      }
    } else {
      filledUpRecord[columnIndex] = columnValue;
    }
  });
  return filledUpRecord;
}

function getCellFormat(column, debitData) {
  const tableRowStart = !debitData ? indexNotDebit : indexHaveDebit;
  let numberRow = column.match(/\d/g);
  let columnName = column.match(/\D/g);
  numberRow = numberRow.join("");
  columnName = columnName.join("");
  const cellNum = parseInt(numberRow) + tableRowStart - 1;
  const cell = `${columnName}${cellNum}`;
  return cell;
}
