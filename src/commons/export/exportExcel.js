import React from 'react';
import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { excelStart } from 'actions/excelActive';
import { getObjectByList, isEmptyArray, isNull, isNullOrEmpty, mapValueToFieldReport } from 'commons/utils';
import { dataImg } from 'file/logo-image';
import { saveAs } from 'file-saver';
import { store } from 'store';

import getBankInfo from './bankInfo';
import getHtmlTable from './getHtmlTable';
import { extractDisplayColumnInfo } from 'commons/columnTreeUtils';
import {
  addLeftRightColumns,
  addRowNull,
  borderStyles,
  createHeader,
  dataSheet,
  footerSheet,
  formatRowByCondition,
  getEmptyRanges,
  getItem,
  headerStyle,
  mapCompanyInfo
} from './utils';
const ExcelJS = require('exceljs');

const FORMULA = {
  sum: 'SUM',
  avg: 'AVERAGE',
  min: 'MIN',
  max: 'MAX',
  count: 'COUNT'
};
const footerI = { bankInfo: false };
export default async function exportExcel({
  sheetName,
  headerFooter = null,
  seachTime,
  data,
  dear = null,
  displayColumnInfos,
  title = '',
  companyInfo,
  formulas = {},
  footerInfo = footerI,
  footerSideTable, //[{title: '',tableId:""}],
  addLeftColumn = 0,
  addRightColumn = 0,
  paperSize = 9,
  orientation = 'portrait',
  formatRow = [],
  rowColor = false,
  sheetWiew = {}
}) {
  console.log(formatRow);
  if (!data || data.length == 0 || !displayColumnInfos || displayColumnInfos.length == 0) {
    store.dispatch(excelStart({ loading: 0, excelLoading: false }));
    return;
  }
  const DATA_ITEMS = mapCompanyInfo(companyInfo);
  DATA_ITEMS.DearName = dear?.name ?? '';
  DATA_ITEMS.DearDisplayName = 'Kính gửi: ';
  DATA_ITEMS.DearAdressName = dear?.name ?? '';
  DATA_ITEMS.DearAdressDisplayName = 'Địa chỉ: ';
  DATA_ITEMS.DearTaxIdNoDisplayName = 'Mã số thuế: ';
  DATA_ITEMS.DearTaxIdNo = dear?.taxIdNo || '';
  DATA_ITEMS.DearSheetTitle = title;
  DATA_ITEMS.DearSeachFromDate = seachTime?.fromDate ?? '';
  DATA_ITEMS.DearSeachFromDateDisplayName = 'Từ ngày : ';
  DATA_ITEMS.DearSeachToDateDisplayName = ' đến ngày : ';
  DATA_ITEMS.DearSeachToDate = seachTime?.toDate ?? '';
  addLeftRightColumns(displayColumnInfos, addLeftColumn, addRightColumn);
  const headerFooterInfo = headerFooter?.reduce((list, item) => {
    list[item.URL] = item;
    return list;
  }, {});
  const { Columnwidths, newDisplayColumnInfos2, mergeRowHeader } = createHeader(displayColumnInfos);
  const { workbook, worksheet, titlePosition } = await initExcel({
    sheetName,
    title,
    companyInfo,
    seachTime,
    dear,
    paperSize,
    orientation,
    headerFooterInfo,
    DATA_ITEMS,
    newDisplayColumnInfos2,
    sheetWiew
  });
  // console.log('khởi tạo excel ');
  const startIndex = worksheet?._rows.length;
  const newDisplayColumnInfos = [];
  // const newDisplayColumnInfos2 = { row1: [], row2: [] };
  // const mergeRowHeader = mergeRow(displayColumnInfos, 'SysSettingGrids');

  const Formula = {}; // cột tính tổng
  displayColumnInfos.forEach((i) => {
    // console.log(isEmptyArray(item.SysSettingGrids));
    const mapColumn = (item) => {
      if (isEmptyArray(item.SysSettingGrids)) {
        // newDisplayColumnInfos2.row2.push(item.label);
        // newDisplayColumnInfos2.row1.push(i.label);
        newDisplayColumnInfos.push(item);
        if (item.Formula && item.Formula !== '') {
          Formula[item.index] = item.Formula?.toLowerCase();
        }
      } else {
        // newDisplayColumnInfos2.row1.push(item.label);
        item.SysSettingGrids.forEach((it) => {
          mapColumn(it);
        });
      }
    };
    mapColumn(i);
  });
  // console.log('lấy header ');
  const formula = { ...Formula, ...formulas };
  const footerRow = {};
  const press = data.map((item, index) => {
    const rowStyle = formatRowByCondition(formatRow, item, index);
    // console.log(rowStyle);
    const pres = {};
    newDisplayColumnInfos.forEach((it, i) => {
      if (it.DisplayStatus) {
        if (i === 0) pres.rowStyle = rowStyle;
        if (item?._highlightTractorTrailer) {
          pres._highlightTractorTrailer = true;
        }
        pres[it.label + ' ' + i] = getItem(item?.[it.index]); // cột bị trùng tên
        // console.log(getItem(item?.[it.index]), item?.[it.index]);
        if (index === addLeftColumn) {
          footerRow[it.label + ' ' + i] =
            i == addLeftColumn
              ? 'Tổng'
              : formula[it.index]
              ? { func: formula[it.index], StartRow: startIndex, cellX: i + 1 }
              : '';
        }
      }
    });
    return pres;
  });
  // console.log(press);
  const convertData = mapData2(press);
  // console.log('map data ');
  titlePosition.endCellX = newDisplayColumnInfos2[0].length;
  const header = newDisplayColumnInfos2;
  exportToExcelPro({
    sheetName,
    data: convertData.data,
    header,
    footerInfo,
    merges: convertData.merges,
    mergeRowHeader: mergeRowHeader,
    initExcel: { workbook, worksheet, startIndex, footerRow, titlePosition, companyInfo },
    footerSideTable,
    addLeftColumn,
    addRightColumn,
    Columnwidths,
    rowColor,
    displayColumnInfos,
    headerFooterInfo,
    DATA_ITEMS
  });
}

async function exportToExcelPro({
  sheetName,
  headerFooterInfo,
  data,
  header,
  merges,
  mergeRowHeader,
  footerInfo,
  initExcel,
  footerSideTable = [],
  addLeftColumn,
  addRightColumn,
  Columnwidths,
  rowColor,
  displayColumnInfos,
  DATA_ITEMS
}) {
  if (isEmptyArray(data)) {
    return;
  }
  const { host, hostname, href, origin, pathname, port, protocol, search } = window.location;

  // const headerFooterInfo = headerFooterStore?.find((i) => i.URL === pathname);
  // console.log(pathname, headerFooterStore, headerFooterInfo);
  const { workbook, worksheet, startIndex, footerRow, titlePosition, companyInfo } = initExcel;

  store.dispatch(excelStart({ loading: 80, excelLoading: true }));
  const headerSheet = {
    border: true,
    money: false,
    height: 30,
    font: { name: 'Times New Roman', size: 12, bold: true, color: { argb: 'FFFFFF' } },
    alignment: { horizontal: 'center', vertical: 'middle', wrapText: true },
    fill: {
      type: 'pattern',
      pattern: 'solid', //darkVertical
      fgColor: {
        argb: '3399ff'
      }
    }
  };

  if (header && header.length > 0) {
    worksheet.columns = header[header.length - 1]?.map((item, index) => ({
      width: Columnwidths[index] / 6 || item?.length + 10
    }));
  }
  //add header
  console.log(header);
  header.forEach((item) => {
    if (!rowColor) {
      headerSheet.fill.fgColor.argb = 'ffffff';
      headerSheet.font.color.argb = '000000';
    }

    const add = addRow({ worksheet, data: item, section: headerSheet, addLeftColumn, addRightColumn });
    // console.log(add);
  });

  //add body
  const startRow = worksheet.rowCount;
  const columnStyle = {};
  const noIndex =
    displayColumnInfos?.findIndex(
      (i) => i.ColumnName === 'no' || i.ColumnName === 'index' || i.ColumnName === 'STT' || i.ColumnName === 'stt'
    ) ?? null;
  const noStyle = {
    index: noIndex >= 0 ? noIndex + 1 : null,
    style: {
      alignment: {
        horizontal: 'center',
        vertical: 'middle'
      }
    }
  };
  const leafColumns = extractDisplayColumnInfo(displayColumnInfos || []).filter(
    (col) => col.DisplayStatus !== false
  );
  const tractorTrailerColNum =
    leafColumns.findIndex((col) => col.index === 'TractorTrailer') + 1 + addLeftColumn;
  const urgentCellFill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFFFD9D9' }
  };
  const urgentCellFont = {
    name: 'Times New Roman',
    size: 12,
    bold: true,
    color: { argb: 'FFC62828' }
  };

  data.forEach((rowData) => {
    const { rowStyle, _highlightTractorTrailer, ...r } = rowData;
    // console.log(rowColor, !isNull(rowStyle?.backgroundColor));
    const bgColor = !rowColor
      ? 'ffffff'
      : isNull(rowStyle?.backgroundColor) || rowStyle?.backgroundColor === ''
      ? 'ffffff'
      : rowStyle?.backgroundColor?.replace('#', '');
    const value = Object.values(r);
    const Row = addRow({
      worksheet,
      data: value,
      section: {
        ...dataSheet,
        fill: {
          type: 'pattern',
          pattern: 'solid', //darkVertical
          fgColor: {
            argb: bgColor.toLocaleLowerCase()
          }
        }
      },
      addLeftColumn,
      addRightColumn,
      customCellStyle: [noStyle]
    });
    if (_highlightTractorTrailer && tractorTrailerColNum > addLeftColumn) {
      const highlightCell = Row.getCell(tractorTrailerColNum);
      highlightCell.fill = urgentCellFill;
      highlightCell.font = urgentCellFont;
    }
    value.forEach((r, index) => {
      const cell = Row.getCell(index + 1);

      if (index > addLeftColumn && index < value.length - addRightColumn) {
        if (!cell.value) return;
        if (typeof cell.value === 'number') {
          columnStyle[index] = 'number';
          if (Number.isInteger(cell.value)) cell.numFmt = '#,##0';
          if (!Number.isInteger(cell.value)) cell.numFmt = '#,##0.??;-#,##0.??';
        } else columnStyle[index] = 'text';
      } else columnStyle[index] = 'text';
    });
    Row.eachCell({ includeEmpty: true }, (cell, colNumber) => {});
  });

  Object.keys(columnStyle).forEach((index) => {
    if (columnStyle[index] === 'text') worksheet.getColumn(+index + 1).numFmt = '';
  });
  // console.log('thêm vào worksheet');
  // add footer Sheet
  const mergeFooter = getEmptyRanges(Object.values(footerRow));

  const ifFooter =
    Object.keys(footerRow).length > 0 &&
    Object.values(footerRow)?.find((f) => typeof f === 'object' && f?.func?.trim() !== '') !== undefined;
  if (ifFooter) {
    // console.log(footerRow);
    if (!rowColor) footerSheet.fill.fgColor.argb = 'ffffff';
    const Row = addRow({
      worksheet,
      data: Object.values(footerRow),
      section: footerSheet,
      addLeftColumn,
      addRightColumn
    });
    const FooterSheet = {};
    const endRow = worksheet.lastRow._number - 1;

    Object.keys(footerRow).forEach((item, index) => {
      FooterSheet[item] = footerRow[item];
      const row = footerRow[item];
      // const column = worksheet.getColumn(index + 1);
      if (typeof footerRow[item] !== 'string' && footerRow[item] !== null && footerRow[item] !== undefined) {
        // console.log(row);
        const cell1 = worksheet.getRow(row.StartRow + 1).getCell(row.cellX)._address;
        const cell2 = worksheet.getRow(endRow).getCell(row.cellX)._address;
        if (footerRow[item].func != 0) {
          worksheet.getRow(endRow + 1).getCell(row.cellX).value = {
            formula: `${FORMULA[row.func]}(${cell1}:${cell2})`
          };
          // console.log(worksheet.getRow(endRow + 1).getCell(row.cellX).value);

          worksheet.getRow(endRow + 1).width = item?.length + 10;
        } else {
          worksheet.getRow(endRow + 1).getCell(row.cellX).value = null;
        }
        worksheet.getRow(endRow + 1).numFmt = '#,##0.??;-#,##0.??'; /// format number
        // worksheet.getRow(endRow + 1).width = item?.length + 10;
      }
    });
    // console.log('tính tổng ');
  }
  // worksheet.getColumn(1 + addLeftColumn).alignment = {
  //   //stt
  //   horizontal: 'center',
  //   vertical: 'middle'
  // };
  // worksheet.getColumn(1).alignment = {
  //   horizontal: 'center',
  //   vertical: 'middle'
  // };
  // merges cell title
  if (titlePosition) {
    // console.log(titlePosition);
    [...titlePosition?.title, ...titlePosition?.Dear].forEach((t, i) => {
      const Row1 = worksheet.getRow(titlePosition.startRow + i);
      worksheet.mergeCells(`${Row1.getCell(1)._address}:${Row1.getCell(titlePosition.endCellX)._address}`);
      if (i >= titlePosition.title.length) {
        Row1.getCell(1).style.alignment = { horizontal: 'left', vertical: 'middle' };
      }
    });
  }
  //merges cell
  const { getMergedList, getMergedHeadColumn } = mergeRowHeader;
  // console.log(getMergedList);
  getMergedList.forEach((row, index) => {
    row.forEach((cell) => {
      const Row1 = worksheet.getRow(index + 1 + startIndex);
      worksheet.mergeCells(`${Row1.getCell(cell.startCellX)._address}:${Row1.getCell(cell.endCellX)._address}`);
    });
  });
  if (ifFooter) {
    mergeFooter.forEach((cell, index) => {
      const rowCount = worksheet.rowCount;
      const Row1 = worksheet.getRow(rowCount);
      if (index === 0) {
        const startCell = Row1.getCell(1);
        // console.log(startCell);
        startCell.alignment.horizontal = 'left';
      }

      // console.log(`${Row1.getCell(cell.startCellX)._address}:${Row1.getCell(cell.endCellX)._address}`);
      worksheet.mergeCells(`${Row1.getCell(cell.startCellX)._address}:${Row1.getCell(cell.endCellX)._address}`);
    });
  }

  const mergeAll = [...getMergedHeadColumn, ...merges];
  getMergedHeadColumn.forEach((index) => {
    const Row1 = worksheet.getRow(index.startRow + startIndex);
    const Row2 = worksheet.getRow(index.endRow + startIndex);
    worksheet.mergeCells(`${Row2.getCell(index.cellX)._address}:${Row1.getCell(index.cellX)._address}`);
  });
  // console.log('getMergedHeadColumn ');
  /////
  merges.forEach((index) => {
    const Row1 = worksheet.getRow(index.startRow + Object.keys(header).length + startIndex);
    const Row2 = worksheet.getRow(index.endRow + Object.keys(header).length + startIndex);
    worksheet.mergeCells(`${Row1.getCell(index.cellX)._address}:${Row2.getCell(index.cellX)._address}`);
  });

  if (footerSideTable) {
    addRowNull(worksheet, 2);
    getHtmlTable({ table: [...footerSideTable], workbook, worksheet });
    addRowNull(worksheet, 2);
  }

  if (headerFooterInfo?.footer) getHtmlTable({ table: [headerFooterInfo?.footer], workbook, worksheet, DATA_ITEMS });

  store.dispatch(excelStart({ loading: 99, excelLoading: true }));
  if (footerInfo.bankInfo) getBankInfo({ workbook, worksheet, companyInfo });

  store.dispatch(excelStart({ loading: 100, excelLoading: true }));
  const buf = await workbook.xlsx.writeBuffer();
  saveAs(new Blob([buf]), `${sheetName}.xlsx`);
  setTimeout(() => store.dispatch(excelStart({ loading: 100, excelLoading: false })), 1000);
}
// init header
async function initExcel({
  sheetName,
  title,
  companyInfo,
  seachTime,
  dear,
  paperSize,
  orientation,
  headerFooterInfo,
  DATA_ITEMS,
  newDisplayColumnInfos2,
  sheetWiew
}) {
  const titleStyle = {
    border: false,
    money: false,
    height: 30,
    font: {
      name: 'Times New Roman',
      size: 16,
      bold: true
      //  color: { argb: 'FFFFFF' }
    }

    // fill: {
    //   type: 'pattern',
    //   pattern: 'solid', //darkVertical
    //   fgColor: {
    //     argb: '0000FF'
    //   }
    // }
  };

  const image = mapValueToFieldReport(companyInfo, 'Report_Company_Url_Logo');
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(sheetName, {
    views: [sheetWiew],
    pageSetup: {
      fitToPage: true,
      fitToHeight: 'auto',
      fitToWidth: 1,
      paperSize,
      orientation,
      margins: {
        left: 0.2,
        right: 0.2,
        top: 0.2,
        bottom: 0.2,
        header: 0.3,
        footer: 0.3
      }
    }
  });
  worksheet.pageSetup.showGridLines = false;
  const { header, Title, Dear } = getHeader(title, companyInfo, seachTime, dear, DATA_ITEMS);
  header.forEach((row) => {
    addRow({ worksheet, data: row, section: headerStyle });
  });

  let dimesions = await getImageSize(image ?? dataImg);

  // console.log(dimesions);
  const imageId = workbook.addImage({
    base64: image ?? dataImg,
    extension: 'jpeg'
  });
  const imgSize = dimesions.width > dimesions.height ? dimesions.width : dimesions.height;
  const size = 150 / imgSize;
  // console.log(size);
  worksheet.addImage(imageId, {
    tl: { col: 1, row: 1 },
    ext: { width: dimesions.width * size, height: dimesions.height * size }
  });
  if (!headerFooterInfo?.header) {
    [...Title, ...Dear].forEach((row, index) => {
      addRow({
        worksheet,
        data: row,
        section: index
          ? {
              ...headerStyle,
              font: {
                name: 'Times New Roman',
                size: 14
                // bold: true
                //  color: { argb: 'FFFFFF' }
              }
            }
          : {
              ...titleStyle,
              alignment: {
                horizontal: 'center',
                vertical: 'middle'
              }
            }
      });
    });
  } else if (headerFooterInfo?.header) {
    const wsTbLength = newDisplayColumnInfos2[newDisplayColumnInfos2.length - 1].length;
    getHtmlTable({
      table: [headerFooterInfo?.header],
      workbook,
      worksheet,
      DATA_ITEMS,
      worksheetTableLength: wsTbLength
    });
  }
  const titlePosition = !headerFooterInfo?.header
    ? {
        startRow: header.length + 1,
        title: Title,
        Dear
      }
    : { startRow: header.length + 1, title: [], Dear: [] };
  return {
    workbook,
    worksheet,
    titlePosition
  };
}
function getImageSize(imageBase64) {
  // Trả về một Promise
  return new Promise(function (resolve, reject) {
    // Lấy đối tượng Image từ hình ảnh Base64
    var image = new Image();
    image.src = imageBase64;
    // Khi hình ảnh được tải xong, trả về một mảng chứa chiều rộng và chiều cao của hình ảnh
    image.onload = function () {
      resolve({ width: image.width, height: image.height });
    };
  });
}

function getHeader(title, companyInfo, seachTime, dear, DATA_ITEMS) {
  let sheetTitle = title.toUpperCase();
  const time = seachTime ? 'Từ ngày : ' + seachTime.fromDate + ' đến ngày : ' + seachTime.toDate : '';
  const companyName = mapValueToFieldReport(companyInfo, 'Report_Company_Name');
  const taxCode = getObjectByList(companyInfo, 'Report_Company_Tax_Code');
  const address = getObjectByList(companyInfo, 'Report_Company_Address');
  const phoneNumber = getObjectByList(companyInfo, 'Report_Company_Phone');
  const h = [
    [], // row by array
    ['', '', '', companyName],
    ['', '', '', `${taxCode?.DisplayName ?? ''} ${taxCode?.CurrentValue ?? ''}`],
    ['', '', '', `${address?.DisplayName ?? ''} ${address?.CurrentValue ?? ''}`],
    ['', '', '', `${phoneNumber?.DisplayName ?? ''} ${phoneNumber?.CurrentValue ?? ''}`],
    []
  ];
  const Dear =
    dear && !DATA_ITEMS?.header
      ? [
          [(dear?.titleName ?? 'Kính gửi : ') + (dear?.name ?? '')],
          ['Địa chỉ: ' + (dear?.address || '')],
          ['Mã số thuế: ' + (dear?.taxIdNo || '')]
        ]
      : [];
  const t = [[sheetTitle], [time]];
  return { header: h, Title: t, Dear };
}
function mapData2(data) {
  const newData = [];
  const mergesList = [];
  let RowIndex = 1;
  const mapData = (d) => {
    if (d.length > 1) {
      const length = d.length / 2;
      const arr1 = d.slice(0, length);
      const arr2 = d.slice(length, d.length);
      mapData(arr1);
      mapData(arr2);
    } else {
      let n = 0;
      const { rowStyle, _highlightTractorTrailer, ...obj } = d[0];
      for (const key in obj) {
        if (Array.isArray(obj[key])) {
          n = obj[key].length > n ? obj[key].length : n;
        }
      }
      // RowIndex += 1;

      if (n > 0) {
        // mergesList
        const cellY = RowIndex;
        let cellLocation = {};
        let row = [];
        for (let i = 0; i < n; i++) {
          let newObj = {};
          row = [];
          let cellIndex = 1;
          for (const key in obj) {
            if (Array.isArray(obj[key])) {
              newObj[key] = '';
              if (obj[key].length > i) {
                if (obj[key][i]?.props) {
                  if (obj[key][i].props?.children) {
                    newObj[key] = obj[key][i].props.children;
                  }
                } else {
                  newObj[key] = obj[key][i];
                }
              }
            } else {
              // cellLocation = { startRow: cellY, endRow: cellY, cellX: cellIndex };
              row.push(cellIndex);
              // mergesList.push(cellLocation);
              newObj[key] = i == 0 ? obj[key] : null;
            }
            cellIndex += 1;
            // newObj[key] = Array.isArray(obj[key]) && obj[key].length > arrIndex ? obj[key][arrIndex] : obj[key];
          }
          newObj.rowStyle = rowStyle;
          if (_highlightTractorTrailer) {
            newObj._highlightTractorTrailer = true;
          }
          newData.push(convertToNumber(newObj));
          RowIndex++;
        }
        row.forEach((item) => {
          if (cellY == cellY + n - 1) {
            return;
          }
          {
            mergesList.push({ startRow: cellY, endRow: cellY + n - 1, cellX: item });
          }
        });
      } else if (n == 0) {
        obj.rowStyle = rowStyle;
        if (_highlightTractorTrailer) {
          obj._highlightTractorTrailer = true;
        }
        newData.push(convertToNumber(obj));
        RowIndex++;
      }
      // newData.rowStyle = rowStyle;
      // console.log(newData);
    }
  };
  mapData(data);
  // console.log(data, newData);
  // console.log(newData, mergesList);
  return { data: newData, merges: mergesList };
}

function convertToNumber(obj) {
  let newObj = obj;
  // console.log(obj);
  Object.keys(obj).forEach((key) => {
    const value = obj[key];

    if (value !== null && value !== undefined && value !== '' && typeof value !== 'number') {
      const removeDot = (value.toString().replaceAll(',', '') + '').replace(/(E-|e-)/g, 'E - ');

      //TODO: define regex number type
      const regexIsNumber = /^([0-9]{1,3},([0-9]{3},)*[0-9]{3}|[0-9]+)$/g;
      const regexIsNumberMinus = /^-([0-9]{1,3},([0-9]{3},)*[0-9]{3}|[0-9]+)$/g;
      const regexIsFloatNumber = /^[+-]?\d+(\.\d+)$/g;
      const regexIsPhoneNumber = /(84|0+([1-9]{1}))+([0-9]{8})\b/g;
      // const regexIsPhoneNumber = /(84|0[2|3|5|7|8|9])+([0-9]{8})\b/g;

      const isNumber = regexIsNumber.test(+removeDot);
      const isNumberMinus = regexIsNumberMinus.test(removeDot);
      const isFloatNumber = regexIsFloatNumber.test(removeDot);
      const isPhoneNumber = regexIsPhoneNumber.test(removeDot);

      // console.log('isPhoneNumber', isPhoneNumber, 'Number', isNumber, value);
      // console.log(
      //   regexIsNumber.test(+removeDot),
      //   regexIsNumberMinus.test(removeDot),
      //   regexIsFloatNumber.test(removeDot),
      //   regexIsPhoneNumber.test(removeDot)
      // );
      // if (value === '') {
      //   newObj[key] = value;
      //   return;
      // }
      if (isPhoneNumber) {
        newObj[key] = value;
      } else {
        if (isFloatNumber) {
          newObj[key] = parseFloat(removeDot);
          // cellStyles.value = parseFloat(removeDot);
          // cellStyles.numFmt = 'General';
        } else if (isNumber || isNumberMinus) {
          newObj[key] = parseInt(removeDot);
          // cellStyles.numFmt = '#,##0';
        } else {
          newObj[key] = value;
        }
      }
    }
  });
  return newObj;
}

function addRow({ worksheet, data, section, addLeftColumn, addRightColumn, rowStyle = {}, customCellStyle = [] }) {
  const row = worksheet.addRow(data);
  // console.log(section);
  row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
    if (section?.border && colNumber > addLeftColumn && colNumber <= data.length - addRightColumn) {
      cell.border = borderStyles;
    }
    if (section?.alignment) {
      cell.alignment = section.alignment;
    } else {
      cell.alignment = { vertical: 'middle' };
    }
    if (section?.font) {
      cell.font = section.font;
    }
    if (section?.fill && colNumber > addLeftColumn && colNumber <= data.length - addRightColumn) {
      cell.fill = section.fill;
    }
    if (customCellStyle.length > 0) {
      customCellStyle.forEach((cellStyle) => {
        if (cellStyle.index !== colNumber) return;
        Object.keys(cellStyle.style).forEach((type) => {
          cell[type] = cellStyle.style[type];
        });
      });
    }
  });
  if (section?.height > 0) {
    row.height = section.height;
  }
  return row;
}

export const ExcelComponent = () => {
  const { exportData } = useSelector((state) => state.excelStore);
  const callExport = async () => {
    try {
      exportExcel(exportData);
    } catch (e) {
      console.log(e);
    }
  };
  useCallback(() => {
    callExport();
  }, [exportData]);
  return <></>;
};
