import { saveAs } from 'file-saver';

import { isEmptyArray, isNullOrEmpty } from './utils';
const ExcelJS = require('exceljs');

export default async function exportExcel({ sheetName, data, displayColumnInfos }) {
  const header = getHeader(displayColumnInfos);
  const { splitDatas, mergeCell } = mapData(data, header);
  exportToExcelPro({ sheetName, data: splitDatas, header, mergeCell });

  //  const wb = new ExcelJS.Workbook();
  //  const ws = wb.addWorksheet(sheetName);
  //   ws.addRow(header);
  //   data.forEach((rowData) => {
  //     const row = ws.addRow(Object.values(rowData));
  //   });
  //   const buf = await wb.xlsx.writeBuffer();
  //   saveAs(new Blob([buf]), `${sheetName}.xlsx`);
}

async function exportToExcelPro({ sheetName, data, header, mergeCell }) {
  console.log({ sheetName, data, header, mergeCell });

  if (isEmptyArray(data)) {
    return;
  }

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(sheetName);
  const columns = header?.length;

  const title = {
    border: true,
    money: false,
    height: 100,
    font: { size: 30, bold: false, color: { argb: 'FFFFFF' } },
    alignment: { horizontal: 'center', vertical: 'middle' },
    fill: {
      type: 'pattern',
      pattern: 'solid', //darkVertical
      fgColor: {
        argb: '0000FF'
      }
    }
  };
  const headerSheet = {
    border: true,
    money: false,
    height: 70,
    font: { size: 15, bold: false, color: { argb: 'FFFFFF' } },
    alignment: { horizontal: 'center', vertical: 'middle' },
    fill: {
      type: 'pattern',
      pattern: 'solid', //darkVertical
      fgColor: {
        argb: 'FF0000'
      }
    }
  };

  const dataSheet = {
    border: true,
    money: true,
    height: 50,
    font: { size: 12, bold: false, color: { argb: '000000' } },
    alignment: null,
    fill: null
  };

  const footerSheet = {
    border: true,
    money: true,
    height: 70,
    font: { size: 15, bold: true, color: { argb: 'FFFFFF' } },
    alignment: null,
    fill: {
      type: 'pattern',
      pattern: 'solid', //darkVertical
      fgColor: {
        argb: '0000FF'
      }
    }
  };

  if (header) {
    ws.columns = header.map((item) => ({ width: item.Size / 10 }));
  }
  //add header
  addRow(
    ws,
    header.map((item) => item.label),
    dataSheet
  );
  //add body
  data.forEach((row) => {
    const Row = addRow(ws, Object.values(row), dataSheet);
  });
  mergeCell.forEach((item) => {
    const Row1 = ws.getRow(item.start + 1);
    const Row2 = ws.getRow(item.end + 1);
    item.arrIndexKey.forEach((i) => {
      ws.mergeCells(`${Row1.getCell(i + 1)._address}:${Row2.getCell(i + 1)._address}`);
    });
  });
  // const Row2 = ws.addRow(Object.values(myData[3]));

  const buf = await wb.xlsx.writeBuffer();
  saveAs(new Blob([buf]), `${sheetName}.xlsx`);
}

function addRow(ws, data, section) {
  const borderStyles = {
    top: { style: 'thin' },
    left: { style: 'thin' },
    bottom: { style: 'thin' },
    right: { style: 'thin' }
  };
  const row = ws.addRow(data);
  row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
    if (section?.border) {
      cell.border = borderStyles;
    }
    // if (section?.money && typeof cell.value === 'number') {
    //   cell.alignment = { horizontal: 'right', vertical: 'middle' };
    //   cell.numFmt = '$#,##0.00;[Red]-$#,##0.00';
    // }
    if (section?.alignment) {
      cell.alignment = section.alignment;
    } else {
      cell.alignment = { vertical: 'middle' };
    }
    if (section?.font) {
      cell.font = section.font;
    }
    if (section?.fill) {
      cell.fill = section.fill;
    }
  });
  if (section?.height > 0) {
    row.height = section.height;
  }
  return row;
}

function getHeader(displayColumnInfos) {
  const newDisplayColumnInfos = [];
  displayColumnInfos.forEach((item) => {
    if (isEmptyArray(item.SysSettingGrids)) {
      newDisplayColumnInfos.push(item);
    } else {
      item.SysSettingGrids.forEach((it) => {
        newDisplayColumnInfos.push(it);
      });
    }
  });
  return newDisplayColumnInfos;
}

function getItem(item) {
  if (Array.isArray(item)) {
    return item;
  }
  if (isNullOrEmpty(item)) return '';
  if (typeof item === 'object') return '';
  return item;
}

function mapData(data, header) {
  const results = data.map((item) => {
    const result = {};
    header.forEach((it, i) => {
      if (it.DisplayStatus) {
        result[it.index] = getItem(item?.[it.index]);
      }
    });
    return result;
  });

  const splitDatas = [];
  const mergeCell = [];
  let start = 0;
  let end = 0;
  let n = 0;

  results.forEach((item, index) => {
    const splitData = [];
    const keyArrItem = [];
    const keyNoArrItem = [];
    let arrIndexKey = [];

    Object.keys(item).forEach((it) => {
      if (Array.isArray(item[it])) {
        keyArrItem.push(it);
      } else {
        keyNoArrItem.push(it);
      }
    });

    keyNoArrItem.forEach((it) => {
      const index = Object.keys(item).findIndex((item) => item === it);
      if (index !== -1) {
        arrIndexKey.push(index);
      }
    });
    if (!isEmptyArray(item[keyArrItem[0]])) {
      start = end + 1 + n;
      n = 0;
      item[keyArrItem[0]]?.forEach((it, i) => {
        const dataKeyObjItem = {};
        keyArrItem.forEach((key) => {
          dataKeyObjItem[key] = item[key][i];
        });
        splitData.push({ ...item, ...dataKeyObjItem });
        end = start + i;
      });
    } else {
      n += 1;
      const ObjItem = {};
      Object.keys(item).forEach((key) => {
        if (isEmptyArray(item[key])) {
          ObjItem[key] = item[key].join('');
        } else {
          ObjItem[key] = item[key];
        }
      });

      splitData.push(ObjItem);
    }
    if (item[keyArrItem[0]].length > 1) {
      mergeCell.push({ start, end, arrIndexKey });
    }
    arrIndexKey = [];
    splitDatas.push(splitData);
  });
  return {
    splitDatas: splitDatas.flat(),
    mergeCell
  };
}
