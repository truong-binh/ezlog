import { dataImg } from "file/logo-image";
import { saveAs } from "file-saver";
import XLSX from "xlsx";
import Excel from "exceljs";
const END_HEADER_INDEX = 10;
function fitSizeToSheet(displayColumnInfos) {
  // const displayColumnInfos = extractDisplayColumnInfo(displayColumns);
  return displayColumnInfos.map((column) => {
    return { wpx: column.Size };
  });
}

export async function downloadExcel(
  tableId,
  fileName,
  sheetName,
  displayColumnInfos,
  title = "",
  companyInfo,
  includedSignature = false,
  debitData,
  subTitle,
) {
  // read table from html by sheetjs
  const tableElement = document.getElementById(tableId);
  var ws = XLSX.utils.table_to_sheet(tableElement, { raw: true });
  const cols = fitSizeToSheet(displayColumnInfos);
  ws["!cols"] = cols;
  var wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  // var wbout = XLSX.write(wb, {bookType:'xlsx', bookSST:true, type: 'binary'});
  let downloadFile = fileName ? fileName : "Download.xlsx";
  if (!downloadFile.endsWith(".xlsx") && !downloadFile.endsWith(".xls")) {
    downloadFile += ".xlsx";
  }

  // create new workbook by exceljs
  const workbookFinal = initExcel(sheetName, title, companyInfo, subTitle);
  const workbook = new Excel.Workbook();
  const sheet = workbook.addWorksheet(sheetName);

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
    workbookFinal.worksheets[0].addRows(debitData);
    for (
      let i = END_HEADER_INDEX;
      i < debitData.length + END_HEADER_INDEX;
      i++
    ) {
      workbookFinal.worksheets[0].mergeCells(
        "A" + String(i) + ":B" + String(i),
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

  // write data from workbook(sheetjs) to workbook(exceljs)
  var keys = Object.keys(ws);
  keys.forEach((key) => {
    if (!key.toString().startsWith("!")) {
      let cell = workbook.worksheets[0].getCell(key);
      const cellFormat = getCellFormat(key, debitData);
      let cellStyles = workbookFinal.worksheets[0].getCell(cellFormat);
      const value = ws[key].v;
      const removeDot = value.replace(/,/g, "") + "";
      //   const regexIsNumber = /^[0-9]+$/g;
      //   const regexIsNumberMinus = /^-[0-9]+$/g;
      const regexIsNumber = /^([0-9]{1,3},([0-9]{3},)*[0-9]{3}|[0-9]+)$/g;
      const regexIsNumberMinus = /^-([0-9]{1,3},([0-9]{3},)*[0-9]{3}|[0-9]+)$/g;
      const regexIsFloatNumber = /^[+-]?\d+(\.\d+)?$/g;

      const isNumber = regexIsNumber.test(value);
      const isNumberMinus = regexIsNumberMinus.test(value);
      const isFloatNumber = regexIsFloatNumber.test(value);

      if (isFloatNumber) {
        cellStyles.value = parseFloat(removeDot);
        cellStyles.numFmt = "General";
      } else if (isNumber || isNumberMinus) {
        cellStyles.value = parseInt(removeDot);
        cellStyles.numFmt = "#,##0";
      } else {
        cellStyles.value = ws[key].v;
      }
    }
  });

  // add value
  workbook.eachSheet(function (worksheet, sheetId) {
    worksheet.eachRow(function (row, rowNumber) {
      workbookFinal.worksheets[0].addRow(row.values);
    });
  });

  // set width
  colsWidth.forEach((cw, index) => {
    const col = workbookFinal.worksheets[0].getColumn(index + 1);
    // width unit = pixel
    col.width = cw.wpx / 9;
  });

  // merge cells
  merges.forEach((merge) => {
    if (merge.e.r !== merge.s.r || merge.e.c !== merge.s.c) {
      // +1 cause row and col count from 0 but convert getAlphabetFromNumber(1) = A
      // +9 cause add header in initExcel()
      workbookFinal.worksheets[0].mergeCells(
        `${getAlphabetFromNumber(merge.s.c + 1)}${
          merge.s.r +
          (debitData ? debitData.length + END_HEADER_INDEX : END_HEADER_INDEX)
        }:${getAlphabetFromNumber(
          merge.e.c + 1,
        )}${merge.e.r + (debitData ? debitData.length + END_HEADER_INDEX : END_HEADER_INDEX)}`,
      );
    }
  });

  // set style table header
  // start from 9 to avoid logo and common info initExcel()
  for (
    let irow = debitData
      ? debitData.length + END_HEADER_INDEX
      : END_HEADER_INDEX;
    irow <= workbookFinal.worksheets[0].rowCount;
    irow++
  ) {
    const row = workbookFinal.worksheets[0].getRow(irow);
    // check if 1st row is No.(So thu tu - STT)
    if (parseInt(row.values[1]).toString() !== "NaN") break;
    // Add style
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
  }

  // set border
  for (
    let irow = debitData
      ? debitData.length + END_HEADER_INDEX
      : END_HEADER_INDEX;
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

  // add footer
  //#region
  const rowCount = workbookFinal.worksheets[0].rowCount;
  const colCount = workbookFinal.worksheets[0].columnCount;
  const cellFooter = workbookFinal.worksheets[0].getCell(
    `${getAlphabetFromNumber(colCount - 2)}${rowCount + 2}`,
  );
  cellFooter.value = "Ngày ..... Tháng ..... Năm .....";
  // signature form
  if (includedSignature) {
    const signatureRowValues = new Array(colCount);
    signatureRowValues.fill("");
    const signatureField = [
      "Người lập phiếu",
      "Thương vụ",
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

  if (title !== "") {
    const cellTitle = workbookFinal.worksheets[0].getCell(`A7`);
    const colCount = workbookFinal.worksheets[0].columnCount;
    const cellToMerge = `${getAlphabetFromNumber(colCount)}7`;
    const cellTitleMerged = `A7:${cellToMerge}`;
    workbookFinal.worksheets[0].mergeCells(cellTitleMerged);
    cellTitle.value = title;
    cellTitle.font = {
      ...cellTitle.font,
      size: 16,
      bold: true,
    };
    cellTitle.alignment = { horizontal: "center" };
  }

  if (subTitle !== "") {
    const cellTitle = workbookFinal.worksheets[0].getCell(`A8`);
    const colCount = workbookFinal.worksheets[0].columnCount;
    const cellToMerge = `${getAlphabetFromNumber(colCount)}8`;
    const cellTitleMerged = `A8:${cellToMerge}`;
    workbookFinal.worksheets[0].mergeCells(cellTitleMerged);
    cellTitle.value = subTitle;
    cellTitle.font = {
      ...cellTitle.font,
      size: 12,
      bold: true,
    };
    cellTitle.alignment = { horizontal: "center" };
  }

  // set worksheet font =  time new roman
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

// init header
function initExcel(sheetName, title, companyInfo, subTitle) {
  const image =
    companyInfo && companyInfo[0] && companyInfo[0].CurrentValue
      ? companyInfo[0].CurrentValue
      : null;
  const workbook = new Excel.Workbook();
  const worksheet = workbook.addWorksheet(sheetName);
  const rows = getHeader(title, companyInfo, subTitle);
  worksheet.addRows(rows);
  const imageId = workbook.addImage({
    base64: image ?? getLogoImage(),
    extension: "jpeg",
  });
  worksheet.addImage(imageId, {
    tl: { col: 0, row: 0 },
    ext: { width: 150, height: 100 },
  });
  return workbook;
}
function getHeader(title, companyInfo, subTitle) {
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
    ["", "", "", "", companyName],
    ["", "", "", "", `${taxDisplayName} ${taxCode}`],
    ["", "", "", "", `${addressDisplayName} ${address}`],
    ["", "", "", "", `${phoneNumberDisplayName} ${phoneNumber}`],
    [],
    ["", "", "", sheetTitle],
    ["", "", "", subTitle ? subTitle.toUpperCase() : ""],
    [],
  ];
  return header;
}

function getLogoImage() {
  return dataImg;
}

// convert int to Alphabet : 1-> A, 2->B, .... 27->AA,28->AB,...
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

function getRecordDepth(displayColumnInfos, record) {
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
  const tableRowStart = debitData
    ? debitData.length + END_HEADER_INDEX
    : END_HEADER_INDEX;
  let numberRow = column.match(/\d/g);
  let columnName = column.match(/\D/g);
  numberRow = numberRow.join("");
  columnName = columnName.join("");
  const cellNum = parseInt(numberRow) + tableRowStart - 1;
  const cell = `${columnName}${cellNum}`;
  return cell;
}
