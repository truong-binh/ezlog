import { extractDisplayColumnInfo } from 'commons/columnTreeUtils';
import { isNullOrEmpty } from 'commons/utils';

export const dataSheet = {
  border: true,
  money: true,
  height: 30,
  font: { name: 'Times New Roman', size: 12, bold: false, color: { argb: '000000' } },
  alignment: {
    wrapText: true,
    // horizontal: 'center'
    vertical: 'middle'
  },
  fill: null
};
export const footerSheet = {
  border: true,
  money: true,
  height: 50,
  font: { name: 'Times New Roman', size: 15, bold: true },
  alignment: null,
  fill: {
    type: 'pattern',
    pattern: 'solid', //darkVertical
    fgColor: {
      argb: 'f5deb3'
    }
  }
};
export const headerStyle = {
  border: false,
  money: false,
  height: 30,
  font: {
    name: 'Times New Roman',
    size: 14,
    bold: true
    //  color: { argb: 'FFFFFF' }
  },
  alignment: {
    //horizontal: 'center',
    vertical: 'middle'
  }
};
export const borderStyles = {
  top: { style: 'thin' },
  left: { style: 'thin' },
  bottom: { style: 'thin' },
  right: { style: 'thin' }
};
export const footerSignature = ['BÊN THUÊ VẬN TẢI', 'BÊN VẬN TẢI'];
export const addRowNull = (worksheet, number) => {
  for (let i = 0; i < number; i++) {
    worksheet.addRow([]);
  }
};
export const typeOf = (value) => Object.prototype.toString.call(value).slice(8, -1);
export function getItem(item) {
  // console.log(item);
  if (Array.isArray(item)) {
    return item.length > 0 ? item : '';
  }
  if (isNullOrEmpty(item)) return '';
  if (typeOf(item) == 'Object') {
    if (item.props) {
      if (item.props.children) {
        if (item.props.children?.props?.className?.includes('button-action')) return '';
        if (typeOf(item.props.children) == 'String') return item.props.children;
        if (typeOf(item.props.children) == 'Array') return item.props.children[0]?.props?.value || '';
        // if (typeOf(item.props.children) == 'Array') return item.props.children[0]?.props?.children?.props.className;
        if (typeOf(item.props.children) == 'Object') return item.props.children?.props?.children;
        return '';
      }
      if (item.props.value || item.props.value === 0) return item.props.value;
      if (item.props.html) return item.props.html;
      if (item.props.authUser || item.props.value == null) {
        return '';
      }
    }
  }
  return item;
}

export function createHeader(data) {
  if (data.length < 1) return;
  // console.log(data);
  const Columnwidths = getWidthColumn(data);
  const headerRow = [];
  let counts = 1;
  const mapCel = (list, label, arr, count, headerRow, mergeCell = { endCell: 0 }) => {
    count++;

    counts = counts < count ? count : counts;
    list.forEach((item) => {
      if (!item?.SysSettingGrids || item?.SysSettingGrids?.length < 1) {
        arr.push(label);
      } else {
        mapCel(item?.SysSettingGrids, label, arr, count, headerRow);
      }
    });
  };
  const map1 = (data, headerRow, mergeCells = [], getMergedHeadColumn = [], row = {}) => {
    let celIndex2 = 1;
    let rowIndex = [];
    data.forEach((item, index) => {
      const arr = [];

      if (!item?.SysSettingGrids || item?.SysSettingGrids?.length < 1) {
        headerRow.push(item.label);
        getMergedHeadColumn.push({ ...row, cellX: celIndex2 });
        celIndex2++;
      } else {
        let count = 1;
        const mergeCell = {};
        mapCel(item?.SysSettingGrids, item.label, arr, count, headerRow, mergeCell);
        mergeCell.startCellX = celIndex2;

        celIndex2 += arr.length;
        mergeCell.endCellX = celIndex2 - 1;
        rowIndex.push(mergeCell);
        // console.log(rowIndex);
        headerRow.push(...arr);
      }
    });
    mergeCells.push(rowIndex);
  };
  // { startRow: 1, endRow: 2, cellX: cellXIndex + index + 1 }
  map1(data, headerRow, []);
  let newData = data;
  let listRow = [];
  const mergeCells = [];
  const getMergedHeadColumn = [];
  for (let i = 0; i < counts; i++) {
    const headerRow = [];
    if (i == 0) {
      const row = { startRow: 1, endRow: counts };
      map1(newData, headerRow, mergeCells, getMergedHeadColumn, row);
    }
    if (i > 0) map1(newData, headerRow, mergeCells);
    listRow.push(headerRow);

    newData = newData.reduce((newArr, item) => {
      const sysGit = item?.SysSettingGrids.length > 0 ? item?.SysSettingGrids : [item];
      return [...newArr, ...sysGit];
    }, []);
  }
  // console.log({ listRow, getMergedList: mergeCells, getMergedHeadColumn });
  return {
    Columnwidths,
    newDisplayColumnInfos2: listRow,
    mergeRowHeader: { getMergedList: mergeCells, getMergedHeadColumn }
  };
}
export const DEFAULT_COLUMN = {
  UserId: 1,
  ScreenName: '',
  ColumnName: '',
  ScreenDisplayText: null,
  TableRef: null,
  SortIndex: 1,
  ParentColumn: '',
  DisplayText: '',
  DisplayStatus: true,
  Size: 50,
  Formula: '',
  AllowFormula: false,
  DisplayInFormular: false,
  RequirementValue: false,
  DisplayStatusInFormula: false,
  LastIndex: false,
  index: '',
  label: '',
  SysSettingGrids: [],
  bodyStyle: {
    maxWidth: 50,
    minWidth: 50
  },
  headerStyle: {
    maxWidth: 50,
    minWidth: 50
  }
};
export const addLeftRightColumns = (arr, left = 0, right = 0) => {
  if (left) {
    for (let i = 0; i < left; i++) {
      arr.unshift(DEFAULT_COLUMN);
    }
  }
  if (right) {
    for (let i = 0; i < right; i++) {
      arr.push(DEFAULT_COLUMN);
    }
  }
};
export const getWidthColumn = (column) => {
  return extractDisplayColumnInfo(column).map((item) => item.Size);
};

export function formatRowByCondition(formatRow, record, index) {
  let rowStyle = {};
  if (formatRow && Array.isArray(formatRow)) {
    formatRow.forEach((element) => {
      const isMatched = element.condition ? element.condition(record, index) : false;
      // console.log(isMatched);
      if (isMatched) {
        // merge 2 object, obj2 overwrite obj1
        rowStyle = { ...rowStyle, ...element.style };
      }
    });
  }
  return rowStyle;
}
export function getEmptyRanges(objects) {
  // console.log(objects);
  let emptyRanges = [];
  let start = null;
  for (let i = 0; i < objects.length; i++) {
    if (objects[i] === '') {
      if (start === null) {
        start = i;
      }
    } else {
      if (start !== null) {
        emptyRanges.push([start + 1, i]);
        start = null;
      }
    }
  }
  if (start !== null) {
    emptyRanges.push([start + 1, objects.length]);
  }
  // console.log(emptyRanges);
  return emptyRanges.reduce((list, item) => {
    if (item[0] !== item[1]) list.push({ startCellX: item[0], endCellX: item[1] });

    return list;
  }, []);
}
export function mapCompanyInfo(dataItems) {
  // console.log(dataItems);
  const newCompany = dataItems.reduce((acc, company) => {
    const companyInfo = company.Name.replaceAll('_', '');
    const companyDisplayname = companyInfo + 'DisplayName';
    const className = company.Name;
    const fieldValue = company.CurrentValue;
    acc[companyInfo] = fieldValue;
    acc[companyDisplayname] = company.DisplayName;

    return acc;
  }, {});
  return newCompany;
}
