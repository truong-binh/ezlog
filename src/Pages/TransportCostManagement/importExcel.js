import { isNullOrEmpty, parseConditionToString, parseStringFormulas } from 'commons/utils';
import {
  FIELD_NORM_DISTANCE,
  FIELD_NORM_HEIGHT,
  FIELD_NORM_LENGTH,
  FIELD_NORM_WEIGHT,
  FIELD_NORM_WEIGHT_PER_PACKAGE,
  FIELD_NORM_WIDTH
} from 'const/common';
export const TRANSPORT_COST_NOTIFICATION_TOAST = 'DriverPlanCostNotificationToast';
export const TRANSPORT_EXCEL_FIELD_DEF_INDEX = 8;
export const FIELD_DEFINITIONS = [
  'Index',
  'RouteName',
  'CustomerName',
  'TractorTrailer',
  'GoodsCategory',
  'Length',
  'Width',
  'Height',
  'Distance',
  'Formula',
  'Weight',
  'Mooc',
  'Port',
  'IsLoad',
  'Note'
];
export const TRANSPORT_EXCEL_REQUIRED_SETTINGS = [{}];

export const TRANSPORT_EXCEL_SELECT_FIELDS = {
  CustomerName: { options: 'customers', optionField: 'CustomerName' },
  TractorTrailer: {
    options: 'vehicles',
    optionField: 'label'
  },
  RouteName: {
    options: 'routes',
    optionField: 'RouteName'
  },
  CalculatingCategory: {
    options: 'calculatingCategory',
    optionField: 'CalculatingCategory'
  },
  VehicleCategory: {
    options: 'vehicleCategories',
    optionField: 'VehicleCategory'
  }
};

export const TRANSPORT_EXCEL_SELECT_FIELDS_MAPPING = {
  CustomerId: 'CustomerName',
  TractorTrailerId: 'TractorTrailer',
  RouteId: 'RouteName',
  CalculatingCategoryId: 'CalculatingCategory',
  VehicleCategoryId: 'VehicleCategory'
};

export const reMapField = {
  CalculatingCategoryId: 'CalculatingCategory',
  VehicleCategoryId: 'VehicleCategory'
};

export function getModels(raws, displayColumns) {
  const columns = [];
  displayColumns.forEach((col) => {
    if (col.DisplayStatus) {
      columns.push(col.ColumnName);
    }
  });

  const containerObj = new Array();
  const rows = raws.filter((el) => {
    const isAllNull = el.every((item) => !item);
    return !isAllNull;
  });

  const fieldDefinitions = columns.slice(0, columns.length - 3);
  const rawTransports = rows.slice(TRANSPORT_EXCEL_FIELD_DEF_INDEX + 1);
  const containerColumns = rows.slice(TRANSPORT_EXCEL_FIELD_DEF_INDEX - 1, TRANSPORT_EXCEL_FIELD_DEF_INDEX);
  const headerColumns = rows.slice(TRANSPORT_EXCEL_FIELD_DEF_INDEX - 2, TRANSPORT_EXCEL_FIELD_DEF_INDEX - 1);

  containerColumns[0].forEach((value, index) => {
    let container = new Object();
    if (value) {
      let labels = value.split(',');
      container.ContCategoryId1 = new Array();
      container.ContCategoryId1.label = labels[0];
      if (labels[1]) {
        container.ContCategoryId2 = new Array();
        container.ContCategoryId2.label = labels[0];
      }
    }
    containerObj.push(container);
  });

  const contractIndex = headerColumns[0].findIndex((e) => e === 'Hợp đồng');
  const realPriceIndex = headerColumns[0].findIndex((e) => e === 'Thực thu');
  const filterTransportCost = rawTransports.filter((rawTransport) => rawTransport.some((item) => !isNullOrEmpty(item)));
  const transports = filterTransportCost.map((rawTransport) => {
    const transport = {
      initConts: [],
      unitPriceByBulkGoodTypes: [],
      unitPriceByPackageGoodTypes: []
    };
    rawTransport.forEach((fee, index) => {
      let field = fieldDefinitions[index];
      const findIndexKeyCouldMap = Object.keys(reMapField).findIndex((el) => el === field);
      if (findIndexKeyCouldMap > -1) field = reMapField[field];
      switch (field) {
        case 'Phase':
          typeof fee === 'number' ? (transport[field] = fee.toString()) : (transport[field] = fee);
          break;
        default:
          transport[field] = fee;
          break;
      }

      const distance = parseConditionToString(transport.Distance?.split(','), FIELD_NORM_DISTANCE);
      const weightPerPackage = parseConditionToString(
        transport.WeightPerPackage?.split(','),
        FIELD_NORM_WEIGHT_PER_PACKAGE
      );
      const length = parseConditionToString(transport.Length?.split(','), FIELD_NORM_LENGTH);
      const width = parseConditionToString(transport.Width?.split(','), FIELD_NORM_WIDTH);
      const height = parseConditionToString(transport.Height?.split(','), FIELD_NORM_HEIGHT);
      const weight = parseConditionToString(transport.Weight?.split(','), FIELD_NORM_WEIGHT);
      const formulas = parseStringFormulas(distance + weight + weightPerPackage + length + width + height + '');
      transport.Formula = formulas;
      if (index >= realPriceIndex && Number.isFinite(fee)) {
        const listContNames = (containerColumns?.[0]?.[index] ?? '').split(',');
        if (listContNames && listContNames[0] === 'Rời') {
          let price = null;
          if (index < contractIndex) {
            price = { RealTransportFeePrice: fee, TruckingTypeId: 1 };
            transport.unitPriceByBulkGoodTypes.push(price);
          } else {
            price = { ...transport.unitPriceByBulkGoodTypes[0], ContractTransportFeePrice: fee };
            transport.unitPriceByBulkGoodTypes[0] = price;
          }
        } else if (listContNames && listContNames[0] === 'Kiện') {
          let price = null;
          if (index < contractIndex) {
            price = { RealTransportFeePrice: fee, TruckingTypeId: 3 };
            transport.unitPriceByPackageGoodTypes.push(price);
          } else {
            price = {
              ...transport.unitPriceByPackageGoodTypes[0],
              ContractTransportFeePrice: fee
            };
            transport.unitPriceByPackageGoodTypes[0] = price;
          }
        } else {
          let price = null;
          if (index < contractIndex) {
            price = {
              ContCategoryLabel1: listContNames[0],
              ContCategoryLabel2: listContNames?.length === 2 ? listContNames[1] : '',
              TruckingTypeId: 2,
              RealTransportFeePrice: fee
            };
            transport.initConts.push(price);
          } else {
            const indexCont = transport.initConts.findIndex((e) => {
              const ContCategoryLabel2 = listContNames[1] ?? '';
              return e?.ContCategoryLabel1 === listContNames[0] && e.ContCategoryLabel2 === ContCategoryLabel2;
            });
            const contIndexUpdate = indexCont >= 0 ? indexCont : 1;
            transport.initConts[contIndexUpdate] = {
              ...transport.initConts[contIndexUpdate],
              ContractTransportFeePrice: fee
            };
          }
        }
      }
      //   if (fieldOfFormula.includes(field)) {
      //     delete transport[field];
      //   }
    });
    return transport;
  });
  return sortData(transports);
}

export function sortData(transports) {
  const results = [];
  transports.forEach((item) => {
    item.initConts.forEach((cont) => {
      results.push({ ...item, ...cont });
    });
    item.unitPriceByBulkGoodTypes.forEach((bulk) => {
      results.push({ ...item, ...bulk });
    });
    item.unitPriceByPackageGoodTypes.forEach((pack) => {
      results.push({ ...item, ...pack });
    });
  });
  return results;
}

// export function validateModels(transportModels, props) {
//   const errors = [];
//   transportModels.forEach((transportModel, index) => {
//     const modelErrors = validateModel(transportModel, props);
//     if (modelErrors && Object.keys(modelErrors).length !== 0) {
//       const error = {
//         row: index,
//         modelErrors
//       };
//       errors.push(error);
//     }
//   });
//   return errors;
// }

// function validateModel(driverPlanModel, props) {
//   const modelErrors = {};
//   const validInRequired = true;
//   if (validInRequired) {
//     validateModelFieldExisted(driverPlanModel, modelErrors, props);
//   }
//   return modelErrors;
// }
// function validateModelFieldDatetimeFomat(driverPlanModel, modelErrors, props) {
//   const modelIsValid = FIELD_DEFINITIONS.every((field) =>
//     assertExcelModelDatetimeFomatSetting(driverPlanModel, field, modelErrors, props)
//   );
//   return modelIsValid;
// }

// function assertExcelModelDatetimeFomatSetting(driverPlanModel, field, modelErrors, props) {
//   let assertResult = true;
//   const rex = /[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[1-2][0-9]|3[0-1]) (2[0-3]|[01][0-9]):[0-5][0-9]/;
//   if (field === FIELD_DEFINITIONS[1]) {
//     const patt = new RegExp(rex);
//     const res = patt.test(driverPlanModel[field].replace('T', ' '));
//     if (!res) {
//       modelErrors[field] = `Trường ${field} (=${driverPlanModel[field]}) sai định dạng ngày tháng`;
//       assertResult = false;
//     }
//   }
//   return assertResult;
// }

// function validateModelFieldExisted(driverPlanModel, modelErrors, props) {
//   const modelIsValid = Object.keys(TRANSPORT_EXCEL_SELECT_FIELDS).every((field) =>
//     assertExcelModelExistedSetting(driverPlanModel, field, modelErrors, props)
//   );
//   return modelIsValid;
// }

// function assertExcelModelExistedSetting(driverPlanModel, field, modelErrors, props) {
//   const fieldObject = findFieldObject(field, driverPlanModel, props);
//   let assertResult = true;
//   if (!isNull(driverPlanModel[field]) && isNullOrEmpty(fieldObject)) {
//     modelErrors[field] = `Trường ${field} (=${driverPlanModel[field]}) không tìm thấy trong CSDL`;
//     assertResult = false;
//   }
//   return assertResult;
// }

// function validateModelFieldRequired(driverPlanModel, modelErrors) {
//   const modelIsValid = TRANSPORT_EXCEL_REQUIRED_SETTINGS.some((setting) =>
//     assertExcelModelRequiredSetting(driverPlanModel, setting, modelErrors)
//   );
//   return modelIsValid;
// }

// function assertExcelModelRequiredSettingField(field, driverPlanModel, setting, modelErrors) {
//   const fieldValue = driverPlanModel[field];
//   const settingValue = setting[field];
//   let assertFunc = null;
//   if (settingValue === NULL) {
//     assertFunc = (value) => isNullOrEmpty(value);
//   } else if (settingValue === NOT_NULL) {
//     assertFunc = (value) => !isNullOrEmpty(value);
//   } else {
//     assertFunc = (value) => value === settingValue;
//   }
//   const assertResult = assertFunc(fieldValue);
//   if (!assertResult) {
//     modelErrors[field] = `Trường ${field} phải có giá trị`;
//   }
//   return assertResult;
// }

// function assertExcelModelRequiredSetting(driverPlanModel, setting, modelErrors) {
//   const fields = Object.keys(setting);
//   if (fields.length === 0) return true;
//   const conditionField = fields[0];
//   const resultFields = fields.slice(1);
//   const condition = assertExcelModelRequiredSettingField(conditionField, driverPlanModel, setting, {});
//   let result = true;
//   if (condition) {
//     result = resultFields.every((field) => {
//       const fieldIsValid = assertExcelModelRequiredSettingField(field, driverPlanModel, setting, modelErrors);
//       return fieldIsValid;
//     });
//   }
//   return result;
// }

export function showErrors(errors) {
  const message = convertErrorsToString(errors);
  alert(message);
}

function convertErrorsToString(errors) {
  const message = JSON.stringify(errors);
  return message;
}

// export function createTransportCostImportingPayloads(driverPlanModels, props) {
//   const result = driverPlanModels.map((driverPlanModel) => createTransportCostImportingPayload(driverPlanModel, props));
//   return result;
// }

// function createTransportCostImportingPayload(driverPlanModel, props) {
//   console.log(
//     '🚀 ~ file: importExcel.js ~ line 307 ~ createTransportCostImportingPayload ~ driverPlanModel',
//     driverPlanModel
//   );
//   const result = { ...driverPlanModel };
//   Object.keys(TRANSPORT_EXCEL_SELECT_FIELDS_MAPPING).forEach((resultField) => {
//     const driverPlanModelField = TRANSPORT_EXCEL_SELECT_FIELDS_MAPPING[resultField];
//     const fieldObject = findFieldObject(driverPlanModelField, driverPlanModel, props);
//     const fieldValue = getValue(fieldObject);
//     result[resultField] = fieldValue;
//   });
//   result.TractorTrailer = findFieldObject('TractorTrailer', driverPlanModel, props);
//   result.CustomerName = findFieldObject('CustomerName', driverPlanModel, props);
//   result.RouteName = findFieldObject('RouteName', driverPlanModel, props);
//   result.CalculatingCategory = findFieldObject('CalculatingCategory', driverPlanModel, props);
//   result.VehicleCategory = findFieldObject('VehicleCategory', driverPlanModel, props);
//   const mapResults = {
//     ...result,
//     ContCategoryId: null,
//     ContCategoryId1: {},
//     ContCategoryId2: {},
//     DestinationId: {},
//     StartingPointId: {},
//     TruckingTypeId: {},
//     Distance: null,
//     Formula: null,
//     GoodsCategoryId: null,
//     Height: null,
//     IsLoad: null,
//     IsUseCondition: false,
//     Length: null,
//     ListTransportFeeContCategory: {},
//     MoocId: null,
//     PortId: null,
//     TractorTrailerId: null,
//     UnitPrice: 0,
//     Weight: null,
//     WeightPerPackage: null,
//     Width: null,
//     initConts: {},
//     unitPriceByBulkGoodTypes: {},
//     unitPriceByPackageGoodTypes: {}
//   };
//   return mapResults;
// }

// function mapFuelingDate(times) {
//   if (!times) return '';
//   let result = '';
//   if (moment.utc(times).format('YYYY-MM-DDThh:mm:ss') != 'Invalid date') {
//     return moment.utc(times).format('YYYY-MM-DDThh:mm:ss');
//   }
//   const splitTimes = times.split(' ');
//   const day = splitTimes[0];
//   const splitDay = day.split('-');
//   result = splitDay[2] + '-' + splitDay[1] + '-' + splitDay[0] + 'T' + splitTimes[1];
//   return result;
// }

// function findFieldObject(driverPlanModelField, driverPlanModel, props) {
//   const driverPlanModelFieldSetting = TRANSPORT_EXCEL_SELECT_FIELDS[driverPlanModelField];
//   const optionsName = driverPlanModelFieldSetting.options;
//   const optionsMappingField = driverPlanModelFieldSetting.optionField;
//   const options = props.options[optionsName];
//   const model = options.find((option) => option[optionsMappingField] === driverPlanModel[driverPlanModelField]);
//   return model;
// }

export function handleDriverPlanImporting(payloads, createFunc, toastError, toastSuccess) {
  return new Promise((resolve, reject) => {});
}
