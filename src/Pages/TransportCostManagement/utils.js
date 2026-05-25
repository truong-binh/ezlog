import { addProperty } from 'commons/columnTreeUtils';
import { convertToNumber } from 'commons/formatedNumber';
import { getValue } from 'commons/SelectUtils';
import {
  checkObjectSubmit,
  isEmptyArray,
  isNull,
  isNullOrEmpty,
  parseConditionToString,
  parseStringFormulas
} from 'commons/utils';
import { fommatCurrency } from 'commons/ValidateEditable';
import {
  FIELD_NORM_DISTANCE,
  FIELD_NORM_HEIGHT,
  FIELD_NORM_LENGTH,
  FIELD_NORM_WEIGHT,
  FIELD_NORM_WEIGHT_PER_PACKAGE,
  FIELD_NORM_WIDTH,
  TRUCKING_TYPE
} from 'const/common';

const settings = {
  TruckingType: {
    bodyClassName: 'text-right',
    disableBtnCheckbox: true
  },
  UnitContType: {
    bodyClassName: 'text-right',
    disableBtnCheckbox: true
  },
  UnitPrice: {
    bodyClassName: 'text-right',
    disableBtnCheckbox: true
  },
  ContractUnitPrice: {
    bodyClassName: 'text-right',
    disableBtnCheckbox: true
  }
};
export function convertDataSubmit(payload) {
  const dataCommons = convertDataSubmitCommons(payload);
  const dataWithContType = convertContType(payload?.initConts ?? []);
  const dataWithBulkType = convertSingleDataInput(payload?.unitPriceByBulkGoodTypes[0], TRUCKING_TYPE.BULK);
  const dataWithPackageType = convertSingleDataInput(payload?.unitPriceByPackageGoodTypes[0], TRUCKING_TYPE.RETAIL);
  const dataBulkTypeSubmit = checkHasValuesSingleInputs([dataWithBulkType]) ? dataWithBulkType : {};
  const dataRetailTypeSubmit = checkHasValuesSingleInputs([dataWithPackageType]) ? dataWithPackageType : {};

  const dataArrs = [...dataWithContType, dataBulkTypeSubmit, dataRetailTypeSubmit];
  const results = dataArrs
    .filter((data) => data.TruckingTypeId)
    .map((el) => {
      return {
        ...dataCommons,
        ...el,
        PhaseId: getValue(dataCommons.PhaseId),
        StartingPointId: dataCommons?.StartingPointId,
        DestinationId: dataCommons?.DestinationId,
        CustomerId: dataCommons?.CustomerId,
        RouteId: dataCommons?.RouteId,
        TractorTrailerId: dataCommons?.TractorTrailerId,
        MoocId: dataCommons?.MoocId,
        GoodsCategoryId: dataCommons?.GoodsCategoryId,
        RealTransportFeePrice:
          el.RealTransportFeePrice !== null && el.RealTransportFeePrice !== undefined
            ? convertToNumber(el.RealTransportFeePrice)
            : 0,
        ContractTransportFeePrice:
          el.ContractTransportFeePrice !== null && el.ContractTransportFeePrice !== undefined
            ? convertToNumber(el.ContractTransportFeePrice)
            : 0,
        Formula: dataCommons.Formula,
        CalculatingCategoryId: dataCommons?.calculatingCategoryId,
        VehicleCategoryId: dataCommons?.vehicleCategoryId,
        IsLoad: dataCommons?.IsLoad
      };
    });
  return results;
}

function convertContType(conts) {
  if (isNullOrEmpty(conts)) return [];
  // console.log('conts', conts);
  const filterCont = conts.filter((el) => {
    return el?.ContCategoryId1;
  });
  if (filterCont.length > 0) {
    const results = filterCont.map((el) => {
      const listConts = convertContData(el);
      const prices = convertSingleDataInput(el, TRUCKING_TYPE.CONT);
      return {
        ...el,
        ...prices,
        ListTransportFeeContCategory: listConts
      };
    });
    return results;
  } else {
    return [];
  }
}
function convertSingleDataInput(datas, type) {
  if (!datas) return {};
  const fieldsNumber = ['RealTransportFeePrice', 'ContractTransportFeePrice'];
  datas.TruckingTypeId = type;
  fieldsNumber.forEach((el) => {
    datas[el] = datas[el] !== null && datas[el] !== undefined ? convertToNumber(datas[el]) : 0;
  });
  return datas;
}

function convertContData(payload) {
  let listTransportFeeContCategory = [];
  const transportFeeContCategory1 = getValue(payload.ContCategoryId1);
  const transportFeeContCategory2 = getValue(payload.ContCategoryId2);

  const contUnitId1 = payload.ContCategoryId1
    ? typeof payload.ContCategoryId1 === 'object'
      ? payload.ContCategoryId1.UnitId
        ? payload.ContCategoryId1.UnitId
        : null
      : payload.ContUnitId1
    : null;
  const contUnitId2 = payload.ContCategoryId2
    ? typeof payload.ContCategoryId2 === 'object'
      ? payload.ContCategoryId2.UnitId
        ? payload.ContCategoryId2.UnitId
        : null
      : payload.ContUnitId2
    : null;

  if (transportFeeContCategory1) {
    listTransportFeeContCategory.push({
      ContCategoryId: transportFeeContCategory1,
      ContUnitId: contUnitId1
    });
  }

  if (transportFeeContCategory2) {
    listTransportFeeContCategory.push({
      ContCategoryId: transportFeeContCategory2,
      ContUnitId: contUnitId2
    });
  }
  return listTransportFeeContCategory;
}

function convertDataSubmitCommons(payload) {
  const isloadStandardOil = payload.IsLoad;
  const isLoadStandardOilSubmit = payload.IsLoad ? (isloadStandardOil === 'true' ? true : false) : null;
  const distance = parseConditionToString(payload.Distance, FIELD_NORM_DISTANCE);
  const weightPerPackage = parseConditionToString(payload.WeightPerPackage, FIELD_NORM_WEIGHT_PER_PACKAGE);
  const length = parseConditionToString(payload.Length, FIELD_NORM_LENGTH);
  const width = parseConditionToString(payload.Width, FIELD_NORM_WIDTH);
  const height = parseConditionToString(payload.Height, FIELD_NORM_HEIGHT);
  const weight = parseConditionToString(payload.Weight, FIELD_NORM_WEIGHT);
  const Fomulas = parseStringFormulas(distance + weight + weightPerPackage + length + width + height + '');
  const ContCategoryId = getValue(payload.ContCategoryId);
  const CustomerId = getValue(payload.CustomerId);
  const vehicleCategoryId = getValue(payload.VehicleCategoryId);
  const calculatingCategoryId = getValue(payload.CalculatingCategoryId);

  const data = {
    ...payload,
    TractorTrailerId: checkObjectSubmit(payload.TractorTrailerId),
    RouteId: checkObjectSubmit(payload.RouteId),
    // DestinationId: payload.RouteId
    //   ? typeof payload.RouteId === 'object'
    //     ? payload.RouteId.DestinationId
    //     : payload.DestinationId
    //   : null,
    // StartingPointId: payload.RouteId
    //   ? typeof payload.RouteId === 'object'
    //     ? payload.RouteId.StartingPointId
    //     : payload.StartingPointId
    //   : null,
    DestinationId:
      typeof payload.RouteId === 'object' ? payload?.RouteId?.DestinationId : payload?.RouteInfo?.DestinationId,
    StartingPointId:
      typeof payload.RouteId === 'object' ? payload?.RouteId?.StartingPointId : payload?.RouteInfo?.StartingPointId,
    IsLoad: isLoadStandardOilSubmit,
    MoocId: checkObjectSubmit(payload.MoocId),
    PortId: checkObjectSubmit(payload.PortId),
    GoodsCategoryId: checkObjectSubmit(payload.GoodsCategoryId),
    TruckingTypeId: checkObjectSubmit(payload.TruckingTypeId),
    Formula: Fomulas,
    Note: payload.Note,
    ContCategoryId: ContCategoryId,
    CustomerId: CustomerId,
    UnitPrice: 0,
    IsUseCondition: Fomulas !== null ? true : false,
    Height: null,
    Width: null,
    Length: null,
    WeightPerPackage: null,
    Weight: null,
    Distance: null,
    ListTransportFeeContCategory: [],
    vehicleCategoryId,
    calculatingCategoryId
  };

  return data;
}

function fillFieldArray(truckingTypeId, contType) {
  let field = contType;
  if (truckingTypeId === TRUCKING_TYPE.BULK) {
    field = 'bulk';
  }

  if (truckingTypeId === TRUCKING_TYPE.RETAIL) {
    field = 'package';
  }
  return field;
}

function mapUnitPriceFieldWithType(datas) {
  if (isNullOrEmpty(datas)) return [];
  const results = datas.map((el) => {
    const truckingTypeId = el.TruckingTypeId;
    const contType = truckingTypeId === TRUCKING_TYPE.CONT ? (getContType(el) !== '' ? getContType(el) : 'Other') : '';
    const field = fillFieldArray(truckingTypeId, contType);
    return {
      ...el,
      [`${field}RealTransportFeePrice`]: el.RealTransportFeePrice,
      [`${field}ContractTransportFeePrice`]: el.ContractTransportFeePrice
    };
  });
  return results;
}

function groupData(datas) {
  if (isNullOrEmpty(datas)) return [];
  const datasCopied = [...datas];
  let results = [];
  const arrs = datasCopied.map((el) => el.TransportFeeInfos);
  arrs.forEach((el) => {
    results.push(...el);
  });
  return mapUnitPriceFieldWithType(results);
}

function getDatasContType(datas) {
  if (isNullOrEmpty(datas)) return [];
  const results = datas.filter((el) => {
    return el.TruckingTypeId === TRUCKING_TYPE.CONT;
  });
  return getContTypesArr(results);
}

function getContType(cont) {
  if (isNull(cont)) return [];
  const contName1 = cont?.ListTransportFeeContCategory[0]?.Abbr ?? '';
  const contName2 = cont?.ListTransportFeeContCategory[1]?.Abbr ?? '';
  const contNameString2 = contName2 ? ',' + contName2 : '';
  const contName = contName1 + '' + contNameString2;
  return contName;
}

function getContTypesArr(conts) {
  if (isNullOrEmpty(conts)) return [];
  const results = conts.map((el) => {
    const contName1 = el?.ListTransportFeeContCategory[0]?.Abbr ?? '';
    const contName2 = el?.ListTransportFeeContCategory[1]?.Abbr ?? '';
    const contNameString2 = contName2 ? ',' + contName2 : '';
    const contName = contName1 + '' + contNameString2;
    return {
      ...el,
      ContName: contName.trim()
    };
  });
  return results;
}

function checkExistedContName(name, arr) {
  const item = arr.find((el) => {
    return el === name;
  });
  const isExist = item ? true : false;
  return isExist;
}

function findColumnsContType(conts) {
  if (isNullOrEmpty(conts)) return [];
  let results = [];
  conts.forEach((el, i) => {
    const contName = el.ContName;
    const isExist = checkExistedContName(contName, results);
    if (!isExist) {
      results.push(contName);
    }
  });
  return results;
}

export function filterDataArrayEmpty(res) {
  if (isNull(res) || isEmptyArray(res)) return [];
  const datas = res
    ? res.filter((el) => {
        return el?.TransportFeeInfos?.length > 0;
      })
    : [];
  const results = datas.map((el, i) => {
    return {
      ...el,
      TransportFeeInfos: el?.TransportFeeInfos?.map((fee) => {
        return { ...fee, index: i };
      })
    };
  });
  return results;
}

export function getColumnsNameContType(conts) {
  if (isNullOrEmpty(conts)) return [];
  const prices = groupData(conts);
  const dataConst = getDatasContType(prices);
  const columns = findColumnsContType(dataConst);
  //   console.log(prices, dataConst, columns);
  return columns;
}

function findUnitPriceFieldsInArray(data) {
  if (isNullOrEmpty(data)) return [];
  const dataCopied = [...data];
  const groupDatas = groupData(dataCopied);
  let results = [];
  groupDatas.forEach((el) => {
    const indexItem = el.index;
    // results[indexItem] = {};
    Object.keys(el).forEach((key) => {
      const isUnitPriceField = key.includes('TransportFeePrice');
      if (isUnitPriceField) {
        results[indexItem] = { ...results[indexItem], [`${key}`]: fommatCurrency(el[key]), index: indexItem };
      }
    });
  });
  //   console.log('findUnitPriceFieldsInArray', results);
  return results;
}

export function mapDataWithUnitPriceValue(responses, columnsInfo, columnsRenderSettingDialog) {
  if (isNullOrEmpty(responses)) return [];
  const values = findUnitPriceFieldsInArray(responses);
  const columns = extractColumnsInfo(columnsInfo, responses, columnsRenderSettingDialog);
  const results = responses.map((item, i) => {
    return {
      ...item,
      ...values[i]
    };
  });
  //   console.log('mapData', results);
  return results;
}

export function extractColumnsInfo(columns, responses, columnsRenderSettingDialog) {
  //   console.log('extractColumnsInfo', columns);
  const columnsName = getColumnsNameContType(responses);
  columnsRenderSettingDialog = addProperty(columnsRenderSettingDialog, settings);
  const results = addColumnsInfo(columns, columnsName);
  return results;
}

function mapColumnsIndexColumnsInfo(columnAdds, type) {
  const item = {
    AllowFormula: false,
    ColumnName: '',
    DisplayInFormular: false,
    DisplayStatus: true,
    DisplayStatusInFormula: false,
    DisplayText: 'Rời',
    Formula: '',
    LastIndex: false,
    ParentColumn: 'Real',
    RequirementValue: false,
    ScreenDisplayText: null,
    ScreenName: 'TransportCost',
    Size: 100,
    SortIndex: 21,
    SysSettingGrids: [],
    TableRef: null,
    UserId: 2,
    bodyStyle: { maxWidth: 120, minWidth: 120 },
    headerStyle: { maxWidth: 120, minWidth: 120 },
    index: 'bulkRealTransportFeePrice',
    label: 'Rời'
  };
  let columns = [];
  columnAdds.forEach((el) => {
    const name = el !== '' ? el : 'Other';
    const columnName = `${name}${type}TransportFeePrice`;
    const itemUpdated = {
      ...item,
      index: columnName,
      ColumnName: columnName,
      label: el ? el : 'Loại khác',
      ParentColumn: type
    };
    columns.push(itemUpdated);
  });
  return columns;
}

function removeSameItem(columns) {
  const uniqueItems = Array.from(new Set(columns.map((el) => el.index))).map((item) => {
    return columns.find((el) => el.index === item);
  });

  return uniqueItems;
}

function addColumnsInfo(columns, columnAdds) {
  if (isNull(columns) || isEmptyArray(columns)) return [];
  const parentColumn = ['Real', 'Contract'];
  let results = [];
  parentColumn.forEach((column) => {
    const columnIndexShouldAdd = columns.findIndex((el) => el.ColumnName === column);
    if (columnIndexShouldAdd) {
      let itemShouldAdd = columns[columnIndexShouldAdd];
      if (itemShouldAdd) {
        const columnsAdded = mapColumnsIndexColumnsInfo(columnAdds, column);
        const sysSettingGrids = itemShouldAdd?.SysSettingGrids ?? [];
        const sysSettingGridsUpdated = [...columnsAdded, ...sysSettingGrids];
        itemShouldAdd.SysSettingGrids = removeSameItem(sysSettingGridsUpdated);
        const columnsCopied = [...columns];
        columnsCopied.splice(columnIndexShouldAdd, 1, itemShouldAdd);
        results = columnsCopied;
      }
    }
  });
  return results;
}

export function checkStatusPromise(res) {
  const status = res.map((el) => {
    return el.status;
  });
  let statusMess = true;
  let errors = [];
  const isHasErr = status.includes('rejected');
  if (isHasErr) {
    statusMess = false;
    status.forEach((status, i) => {
      if (status === 'rejected') {
        errors.push(res[i].reason);
      }
    });
  }
  const results = { status: statusMess, errors: errors };
  return results;
}

export function checkHasValuesSingleInputs(values) {
  if (isNull(values) || isEmptyArray(values)) return false;
  const fees = [
    convertToNumber(values[0]?.RealTransportFeePrice ?? 0),
    convertToNumber(values[0]?.ContractTransportFeePrice ?? 0)
  ];
  const result = fees.every((el) => el && el !== 0);
  return result;
}

export function checkHasValuesContInputs(values) {
  if (isNull(values) || isEmptyArray(values)) return false;
  const isHasCont = values.map((el) => el.isRequired).includes(true);
  return isHasCont;
}

export const arrColor = ['#8884d8', '#82ca9d', '#ff8042', '#FFB84C', '#A459D1', '#F16767', '#1F8A70', '#1F8A70'];
