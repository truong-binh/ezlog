import { addProperty, extractColumns } from 'commons/columnTreeUtils';
import { numberOf } from 'commons/MathUtils';
import { composePlateNo, isNull, isNullOrEmpty } from 'commons/utils';
import { OIL_REMAIN_REPORT_TYPE } from 'const/common';

export const findIndexColumnsInArray = (columns, columnName) => {
  if (columns && columns.length === 0) return 0;
  const indexColumn = columns.findIndex((item) => {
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
  let listOilExist = reports.GasStationIndex ?? [];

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
          const PlateNo = composePlateNo(item);
          let OliStationIndex = '';
          if (reportTypeIsImport) {
            OliStationIndex = '';
          } else {
            if (item.OilPlantNum && item.OilPlantNum !== 0) {
              OliStationIndex = item.OilPlantNum;
              const found = listOilExist.findIndex((e, i) => e.CustomerId === item.ProviderId);
              if (found >= 0) {
                listOilExist[found].GasStationIndex = item.OilPlantNum;
              } else {
                listOilExist.push({
                  CustomerId: item.ProviderId,
                  GasStationIndex: OliStationIndex
                });
              }
            } else {
              let checkCustomerExist = false;
              const copiedArray = listOilExist.map((el) => {
                if (el.CustomerId === item.ProviderId) {
                  OliStationIndex = el.GasStationIndex ?? 0;
                  OliStationIndex += item.ImportExportQuantity;
                  checkCustomerExist = true;
                  return { ...el, GasStationIndex: OliStationIndex };
                } else {
                  return el;
                }
              });
              listOilExist = copiedArray;
              if (!checkCustomerExist) {
                OliStationIndex = item.ImportExportQuantity;
                listOilExist.push({ CustomerId: item.ProviderId, GasStationIndex: OliStationIndex });
              }
            }
          }
          return {
            ...item,
            STT: i + 1,
            Date: item.ImportExportDate ? item.ImportExportDate : '',
            PrePlateNo: item.PrePlateNo ? item.PrePlateNo : '',
            PlateNo: item.PrePlateNo && item.PlateNo ? `${item.PrePlateNo}-${item.PlateNo}` : '',
            OliImport: reportTypeIsImport ? importExportQuantity : '',
            Loss: item.WastageRate ? item.WastageRate + ' %' : '',
            OutOilImport: isOilOutter ? importExportQuantity : '',
            OilRemain: rowOilRemain,
            Exist: rowOilRemain,
            OliStationIndex: isOuter ? '' : OliStationIndex,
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
    bodyClassName: 'text-right'
  };
  return item;
};

export const addChildColumsOilExportToSettingInfo = (
  displayColumns,
  dataToMapvalue,
  screenName,
  parentColumns,
  aggregateFuncs
) => {
  if (displayColumns && displayColumns.length === 0) return [];
  let objectIsOilExportInArray = displayColumns.find((el) => {
    return el.ColumnName === parentColumns;
  });
  if (undefined === objectIsOilExportInArray) {
    objectIsOilExportInArray = {};
  }
  const dataInsert = dataToMapvalue;
  const userId = displayColumns && displayColumns[0] ? displayColumns[0].UserId : 0;
  const dataInsertAfterMapValueWithItemTrees = dataInsert.map((el, index) => {
    return initDefaultItemTreeSettings(userId, el.indexColumn, el.label, screenName, parentColumns, aggregateFuncs);
  });
  let sysSettingGrids = objectIsOilExportInArray?.SysSettingGrids ?? [];
  let sysSettingGridsUpdated = dataInsertAfterMapValueWithItemTrees.concat(sysSettingGrids);
  const filterDistinctItem = [...sysSettingGridsUpdated]; // Some array I got from async call

  const uniqueItem = Array.from(new Set(filterDistinctItem.map((el) => el.ColumnName))).map((item) => {
    return filterDistinctItem.find((el) => el.ColumnName === item);
  });
  objectIsOilExportInArray.SysSettingGrids = uniqueItem;
  return objectIsOilExportInArray;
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

export function updateColumnsFollowDataChange(props, reportsWithAdditionalData) {
  const aggregateFunc = 'sum';
  const columnsAdding = extractColumns(reportsWithAdditionalData, 'Child', 'ProviderName', 'ProviderId');
  const indexColumnsUpdated = findIndexColumnsInArray(props.displayColumns, COLUMN_NAME_IS_OIL_EXPORT);
  //TODO: add child columns to displayColumns
  const columnsUpdated = addChildColumsOilExportToSettingInfo(
    props.displayColumns,
    columnsAdding,
    props.screenName,
    COLUMN_NAME_IS_OIL_EXPORT,
    aggregateFunc
  );

  let columnAdded = [...props.displayColumns];
  columnAdded.splice(indexColumnsUpdated, 1, columnsUpdated);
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

const OIL_EXPORT = 2;

export const saveGasStationIndex = (reports) => {
  const GasStationIndexById = {};
  const { GasStationIndex, FuelRepoDetails } = reports;
  GasStationIndex.forEach((item) => {
    GasStationIndexById[item.CustomerId] = item.GasStationIndex;
  });
  FuelRepoDetails.forEach((item) => {
    // chỉ cộng dầu xuất : ReportType = OIL_EXPORT
    // khi có chỉ số reset (OilPlantNum) => gán chỉ số cây dầu  = chỉ số reset
    GasStationIndexById[item.ProviderId] = item.OilPlantNum
      ? item.OilPlantNum
      : (GasStationIndexById[item.ProviderId] || 0) + (item.ReportType === OIL_EXPORT ? item.ImportExportQuantity : 0);
  });
  const payload = Object.keys(GasStationIndexById).map((ProviderId) => {
    return {
      ProviderId: numberOf(ProviderId),
      GasStationIndex: GasStationIndexById[ProviderId]
    };
  });
  return payload;
};
