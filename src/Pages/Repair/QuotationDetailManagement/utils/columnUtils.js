import { addProperty } from 'commons/columnTreeUtils';
import { formatNumberToReadableString, numberOf } from 'commons/MathUtils';
import { isNull, isNullOrEmpty } from 'commons/utils';
import { OIL_REMAIN_REPORT_TYPE } from 'const/common';
import _ from 'lodash';
import { PaymentMethods } from 'Pages/Repair/ImportAccessoryManagement';
import { MAX_CUSTOMER } from 'Pages/Repair/QuotationDetailManagement/components/SparePartComparisonsGroup';

export const findIndexColumnsInArray = (columns, columnName) => {
  if (columns && columns.length === 0) return 0;
  const indexColumn = columns?.findIndex((item) => {
    return item.ColumnName === columnName;
  });
  return indexColumn;
};

export const countColumns = (index, columns) => {
  if (columns && columns.length === 0) return [];
  const columnsCopied = [...columns];
  columnsCopied.splice(0, index);
  return columnsCopied.length;
};

function findFirstOilExportIndex(columns) {
  if (isNull(columns) || !Array.isArray(columns)) return null;
  const oilExportColumn = columns.find((column) => column.index === 'OilExport');
  const oilExportColumnChildren = oilExportColumn?.SysSettingGrids ?? [];
  if (isNullOrEmpty(oilExportColumnChildren) || !Array.isArray(oilExportColumnChildren)) return null;
  const firstChild = oilExportColumnChildren[0]?.ColumnName?.slice(5) ?? null;
  const firstChildValue = numberOf(firstChild);
  return firstChildValue;
}

export function preprocessingReportsForDetailOilExistReport(reports, pagination, columns) {
  const currentOilRemain = reports?.PrevRemain < 0 ? 0 : reports?.PrevRemain;
  let rowOilRemain = currentOilRemain;
  const firstOilExportIndex = findFirstOilExportIndex(columns);
  //   console.log('columns', columns, firstOilExportIndex);?

  const result =
    reports && reports.FuelRepoDetails
      ? reports.FuelRepoDetails.map((item, i) => {
          const reportTypeIsImport = item.ReportType === OIL_REMAIN_REPORT_TYPE.IMPORT;
          const isOuter = item.IsOuter;
          const isOilOutter = !reportTypeIsImport && isOuter;
          const importExportQuantity = item.ImportExportQuantity ? item.ImportExportQuantity : 0;
          const itemIsFirstChild = item.ProviderId === firstOilExportIndex;
          if (!isOuter && reportTypeIsImport) {
            // Dầu đổ trong và nhập => Cộng dầu tồn
            rowOilRemain += item.ImportExportQuantity;
          } else if (!isOuter && !reportTypeIsImport) {
            // Dầu đổ trong và xuất => Cộng dầu tồn
            rowOilRemain -= item.ImportExportQuantity;
          }
          return {
            ...item,
            STT: i + 1,
            Date: item.ImportExportDate ? item.ImportExportDate : '',
            PrePlateNo: item.PrePlateNo ? item.PrePlateNo : '',
            PlateNo: item.PlateNo ? item.PlateNo : '',
            OliImport: reportTypeIsImport ? importExportQuantity : '',
            Loss: item.WastageRate ? item.WastageRate + ' %' : '',
            OutOilImport: isOilOutter ? importExportQuantity : '',
            OilRemain: rowOilRemain,
            Exist: rowOilRemain,
            OliStationIndex: item.OilPlantNum ? item.OilPlantNum : '',
            TotalWastageRateImport: reports && reports.TotalWastageRateImport ? reports.TotalWastageRateImport : 0,
            TotalFuelOuter: reports && reports.TotalFuelOuter ? reports.TotalFuelOuter : 0
          };
        })
      : [];

  return result;
}

export const getNumber = (value) => {
  if (value) {
    return value;
  } else {
    if (value === 0) {
      return value;
    } else {
      return '';
    }
  }
};

export const COLUMN_NAME_IS_OIL_EXPORT = 'OilExport';
export const COLUMN_NAME_IS_OIL_EXIST = 'Exist';

export const initDefaultItemTreeSettings = (userId, columnName, label, screenName, parentColumn, aggregateFunc) => {
  let item = {
    UserId: userId,
    ScreenName: screenName,
    ColumnName: columnName,
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 9,
    ParentColumn: parentColumn,
    DisplayText: label,
    DisplayStatus: true,
    Size: 100,
    Formula: aggregateFunc,
    AllowFormula: true,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: columnName,
    label: label,
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    aggregateFuncs: [],
    bodyClassName: 'text-right',
    Added: true
  };
  return item;
};
const initDefaultItemChildTreeSettings = (userId, columnName, screenName, parentColumn, aggregateFunc) => {
  let data = [
    {
      UserId: userId,
      ScreenName: screenName,
      ColumnName: columnName + 'UnitPrice',
      ScreenDisplayText: null,
      TableRef: null,
      SortIndex: 9,
      ParentColumn: parentColumn,
      DisplayText: 'Đơn giá',
      DisplayStatus: true,
      Size: 100,
      Formula: aggregateFunc,
      AllowFormula: true,
      DisplayInFormular: false,
      RequirementValue: false,
      DisplayStatusInFormula: false,
      LastIndex: false,
      index: columnName + 'UnitPrice',
      label: 'Đơn giá',
      SysSettingGrids: [],
      bodyStyle: {
        maxWidth: 100,
        minWidth: 100
      },
      headerStyle: {
        maxWidth: 100,
        minWidth: 100
      },
      aggregateFuncs: [],
      bodyClassName: 'text-right'
    },
    {
      UserId: userId,
      ScreenName: screenName,
      ColumnName: columnName + 'QuantityOffer',
      ScreenDisplayText: null,
      TableRef: null,
      SortIndex: 9,
      ParentColumn: parentColumn,
      DisplayText: 'Số lượng phê duyệt',
      DisplayStatus: true,
      Size: 100,
      Formula: aggregateFunc,
      AllowFormula: true,
      DisplayInFormular: false,
      RequirementValue: false,
      DisplayStatusInFormula: false,
      LastIndex: false,
      index: columnName + 'QuantityOffer',
      label: 'Số lượng phê duyệt',
      SysSettingGrids: [],
      bodyStyle: {
        maxWidth: 100,
        minWidth: 100
      },
      headerStyle: {
        maxWidth: 100,
        minWidth: 100
      },
      aggregateFuncs: [],
      bodyClassName: 'text-right'
    },
    {
      UserId: userId,
      ScreenName: screenName,
      ColumnName: columnName + 'TotalMoney',
      ScreenDisplayText: null,
      TableRef: null,
      SortIndex: 9,
      ParentColumn: parentColumn,
      DisplayText: 'Thành tiền',
      DisplayStatus: true,
      Size: 100,
      Formula: aggregateFunc,
      AllowFormula: true,
      DisplayInFormular: false,
      RequirementValue: false,
      DisplayStatusInFormula: false,
      LastIndex: false,
      index: columnName + 'TotalMoney',
      label: 'Thành tiền',
      SysSettingGrids: [],
      bodyStyle: {
        maxWidth: 100,
        minWidth: 100
      },
      headerStyle: {
        maxWidth: 100,
        minWidth: 100
      },
      aggregateFuncs: [],
      bodyClassName: 'text-right'
    },
    {
      UserId: userId,
      ScreenName: screenName,
      ColumnName: columnName + 'PaymentMethod',
      ScreenDisplayText: null,
      TableRef: null,
      SortIndex: 9,
      ParentColumn: parentColumn,
      DisplayText: 'HTTT',
      DisplayStatus: true,
      Size: 100,
      Formula: aggregateFunc,
      AllowFormula: true,
      DisplayInFormular: false,
      RequirementValue: false,
      DisplayStatusInFormula: false,
      LastIndex: false,
      index: columnName + 'PaymentMethod',
      label: 'HTTT',
      SysSettingGrids: [],
      bodyStyle: {
        maxWidth: 100,
        minWidth: 100
      },
      headerStyle: {
        maxWidth: 100,
        minWidth: 100
      },
      aggregateFuncs: [],
      bodyClassName: 'text-left'
    },
    {
      UserId: userId,
      ScreenName: screenName,
      ColumnName: columnName + 'imageFiles',
      ScreenDisplayText: null,
      TableRef: null,
      SortIndex: 9,
      ParentColumn: parentColumn,
      DisplayText: 'Hình ảnh',
      DisplayStatus: true,
      Size: 100,
      Formula: aggregateFunc,
      AllowFormula: true,
      DisplayInFormular: false,
      RequirementValue: false,
      DisplayStatusInFormula: false,
      LastIndex: false,
      index: columnName + 'imageFiles',
      label: 'Hình ảnh',
      SysSettingGrids: [],
      bodyStyle: {
        maxWidth: 100,
        minWidth: 100
      },
      headerStyle: {
        maxWidth: 100,
        minWidth: 100
      },
      aggregateFuncs: [],
      bodyClassName: 'text-right'
    },
    {
      UserId: userId,
      ScreenName: screenName,
      ColumnName: columnName + 'Note',
      ScreenDisplayText: null,
      TableRef: null,
      SortIndex: 9,
      ParentColumn: parentColumn,
      DisplayText: 'Ghi chú',
      DisplayStatus: true,
      Size: 100,
      Formula: aggregateFunc,
      AllowFormula: true,
      DisplayInFormular: false,
      RequirementValue: false,
      DisplayStatusInFormula: false,
      LastIndex: false,
      index: columnName + 'Note',
      label: 'Ghi chú',
      SysSettingGrids: [],
      bodyStyle: {
        maxWidth: 100,
        minWidth: 100
      },
      headerStyle: {
        maxWidth: 100,
        minWidth: 100
      },
      aggregateFuncs: [],
      bodyClassName: 'text-left'
    }
  ];
  return data;
};

export function mapReportAdditionalData(props) {
  const preprocessingReports = props.preprocessingReportsFunc
    ? props.preprocessingReportsFunc(props.reports, props.pagination, props.displayColumns)
    : props.reports;
  const reportsWithAdditionalData = preprocessingReports
    ? preprocessingReports.map((item, i) => {
        const additionalData = props.makeAdditionalDataFunc
          ? props.makeAdditionalDataFunc(item, i, props.pagination)
          : {};
        return {
          ...additionalData,
          ...item
          // stt: (props.pagination.pageNo - 1) * props.pagination.pageSize + i + 1
        };
      })
    : [];
  return reportsWithAdditionalData;
}

export function mapCurrentItemWithCustomMap(mappedItem, item, mapReport) {
  for (let field of Object.keys(item)) {
    if (Object.prototype.hasOwnProperty.call(item, field)) {
      const value = item[field];
      if (mapReport && mapReport[field]) {
        if (Array.isArray(value)) {
          const mappedArrayValue = value.map((element) => {
            if (!element) return element;
            return mapReport[field](element);
          });
          mappedItem[field] = mappedArrayValue;
        } else {
          mappedItem[field] = mapReport[field](value);
        }
      } else {
        mappedItem[field] = value;
      }
    }
  }
}

function addColumns(reportsWithAdditionalData, userId, screenName, type) {
  const columns = reportsWithAdditionalData.map((item, index) => {
    if (index < MAX_CUSTOMER) {
      const columnNameName = item?.SupplierId + '';
      const columnNameAddress = 'Supplier' + item?.SupplierId + 'Address';
      const columnNamePhone = 'Supplier' + item?.SupplierId + 'PhoneNumber';
      const displayNameColumn = 'Đơn vị : ' + item?.Supplier?.CustomerName;
      const displayColumnAddress = 'Địa chỉ: ' + (item?.Supplier?.Address || '');
      const displayColumnPhone = 'SĐT: ' + (item?.Supplier?.PhoneNumber || '');
      let columnsNameSupplier = initDefaultItemTreeSettings(
        userId,
        columnNameName,
        displayNameColumn,
        screenName,
        null,
        null
      );
      let columnsAddress = initDefaultItemTreeSettings(
        userId,
        columnNameAddress,
        displayColumnAddress,
        screenName,
        columnNameName,
        null
      );
      let columnsPhoneNumber = initDefaultItemTreeSettings(
        userId,
        columnNamePhone,
        displayColumnPhone,
        screenName,
        columnNameAddress,
        null
      );
      let ChildColumns = initDefaultItemChildTreeSettings(userId, columnNameName, screenName, columnNamePhone, null);
      ChildColumns =
        type === 'print' ? ChildColumns.filter((item) => !item.ColumnName.includes('imageFiles')) : ChildColumns;
      columnsPhoneNumber.SysSettingGrids = ChildColumns;
      columnsAddress.SysSettingGrids = [columnsPhoneNumber];
      columnsNameSupplier.SysSettingGrids = [columnsAddress];
      return columnsNameSupplier;
    }
  });
  const columnLimit = columns.slice(0, MAX_CUSTOMER);
  return columnLimit;
}

export function updateColumnsFollowDataChange(props, reportsWithAdditionalData, type) {
  if (!props.displayColumns || !props.displayColumns.length) return props.displayColumns;
  if (!reportsWithAdditionalData || !reportsWithAdditionalData.length) return props.displayColumns;
  // const isAdded = props.displayColumns.find((item) => item.Added)
  // if(isAdded) return props.displayColumns
  const displayColumnsOrigin = props.displayColumns.filter((item) => !item.Added);
  const indexColumnsUpdated = findIndexColumnsInArray(displayColumnsOrigin, 'QuantityOffer');
  //TODO: add child columns to displayColumns
  const { UserId, ScreenName } = displayColumnsOrigin[0];
  const columnsUpdated = addColumns(reportsWithAdditionalData, UserId, ScreenName, type);

  let columnAdded = [...displayColumnsOrigin];
  const columns1 = columnAdded.slice(0, indexColumnsUpdated + 1);
  const columns2 = columnAdded.slice(indexColumnsUpdated + 1);
  // const sys = [{
  //     SysSettingGrids: [],
  //     disableBtnCheckbox: true,
  //     disableMoving: true,
  // }]
  columnAdded = columns1.concat(columnsUpdated, columns2);
  columnAdded = _.unionBy(columnAdded, 'index');
  if (type === 'print') {
    columnAdded = columnAdded.filter((item) => {
      const isRender = item.ColumnName !== 'actions' && item.ColumnName !== 'Approval';
      return isRender;
    });
  }
  // TODO: add property custom for displayColumns
  const displayColumnsAfterAddprorerty = props.customSettings
    ? addProperty(columnAdded, props.customSettings)
    : columnAdded;
  return displayColumnsAfterAddprorerty;
}

// TODO: map data value with index columns
export function mapDataResponseWithColumnsIndex(dataResponse) {
  const result = dataResponse
    ? dataResponse.map((item) => {
        const reportTypeIsImport = item.ReportType === OIL_REMAIN_REPORT_TYPE.IMPORT;
        const isOuter = item.IsOuter;
        const isOilInWarehouse = !reportTypeIsImport && !isOuter;
        const importExportQuantity = item.ImportExportQuantity ? item.ImportExportQuantity : 0;
        return {
          ...item,
          [`Child${item.ProviderId}`]: isOilInWarehouse ? importExportQuantity : ''
        };
      })
    : [];
  return result;
}
export const mapDataFollowSupplier = (data, renderButtonImage) => {
  let dataFollowSupplier = {};
  data.map((item) => {
    dataFollowSupplier[item.SupplierId + 'UnitPrice'] = formatNumberToReadableString(item.UnitPrice);
    dataFollowSupplier[item.SupplierId + 'PaymentMethod'] = item.PaymentMethod
      ? PaymentMethods.find((method) => method.Id === item.PaymentMethod)?.label
      : '';
    dataFollowSupplier[item.SupplierId + 'TotalMoney'] = formatNumberToReadableString(item.TotalMoney);
    dataFollowSupplier[item.SupplierId + 'Note'] = item.Note;
    dataFollowSupplier[item.SupplierId + 'QuantityOffer'] = item.Quantity;
    dataFollowSupplier[item.SupplierId + 'imageFiles'] = renderButtonImage(item?.SparePartComparisonResource);
  });
  return dataFollowSupplier;
};
