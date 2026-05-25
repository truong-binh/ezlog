import { convertToNumber } from 'commons/formatedNumber';
import { getValue } from 'commons/SelectUtils';
import { isNull, isNullOrEmpty } from 'commons/utils';
import { IS_PRIMARY_COMPANY, NOT_NULL, NULL } from 'const/common';
import moment from 'moment';
export const FILL_UP_FUEL_COST_NOTIFICATION_TOAST = 'DriverPlanCostNotificationToast';
export const FILL_UP_FUEL_EXCEL_FIELD_DEF_INDEX = 6;
export const FIELD_DEFINITIONS = [
  'index',
  'FuelingDate',
  'CustomerName',
  'Code',
  'BillCode',
  'Customers',
  'TractorTrailer',
  'User',
  'FuelAmount',
  'OilPrice',
  'OilMoney',
  'Cont',
  'Route',
  'Note'
];
export const FILL_UP_FUEL_EXCEL_REQUIRED_SETTINGS = [
  {
    FuelingDate: NOT_NULL,
    CustomerName: NOT_NULL,
    TractorTrailer: NOT_NULL,
    FuelAmount: NOT_NULL
  }
];
export const FILL_UP_FUEL_EXCEL_SELECT_FIELDS = {
  CustomerName: { options: 'customers', optionField: 'CustomerName' },
  TractorTrailer: {
    options: 'vehicles',
    optionField: 'label'
  }
};

export const FILL_UP_FUEL_EXCEL_SELECT_FIELDS_MAPPING = {
  CustomerId: 'CustomerName',
  TractorTrailerId: 'TractorTrailer'
};

export function getModels(rows) {
  //   console.log('getDriverPlanModels START', rows);
  const fieldDefinitions = FIELD_DEFINITIONS;
  const rawFillupFuelds = rows.slice(FILL_UP_FUEL_EXCEL_FIELD_DEF_INDEX + 1);
  const fillUpFuels = rawFillupFuelds
    .filter((rawFillUpFuel) => rawFillUpFuel.some((item) => !isNullOrEmpty(item)))
    .map((rawFillUpFuel) => {
      const fillUpFuel = {};
      rawFillUpFuel.forEach((item, index) => {
        const field = fieldDefinitions[index];
        if (index === 1) {
          fillUpFuel[field] = item ? mapFuelingDate(item) : '';
        } else if (index === 6) {
          fillUpFuel[field] = item ? item.replace(/\s/g, '') : '';
        } else {
          fillUpFuel[field] = item;
        }
      });
      return fillUpFuel;
    });
  //   console.log('getDriverPlanModels END', fillUpFuels);
  return fillUpFuels;
}

export function validateModels(fillUpFuelModels, props) {
  // console.log('validateModels START', fillUpFuelModels);
  const errors = [];
  fillUpFuelModels.forEach((fillUpFuelModel, index) => {
    const modelErrors = validateModel(fillUpFuelModel, props);
    if (modelErrors && Object.keys(modelErrors).length !== 0) {
      const error = {
        row: index,
        modelErrors
      };
      errors.push(error);
    }
  });
  // console.log('validateModels END', errors);
  return errors;
}

function validateModel(driverPlanModel, props) {
  const modelErrors = {};
  const validInRequired = validateModelFieldRequired(driverPlanModel, modelErrors);
  if (validInRequired) {
    // const valueHasExisted =
    validateModelFieldExisted(driverPlanModel, modelErrors, props);
    validateModelFieldDatetimeFomat(driverPlanModel, modelErrors, props);
  }
  return modelErrors;
}

function validateModelFieldDatetimeFomat(driverPlanModel, modelErrors, props) {
  const modelIsValid = FIELD_DEFINITIONS.every((field) =>
    assertExcelModelDatetimeFomatSetting(driverPlanModel, field, modelErrors, props)
  );
  return modelIsValid;
}

function assertExcelModelDatetimeFomatSetting(driverPlanModel, field, modelErrors, props) {
  let assertResult = true;
  const rex = /[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[1-2][0-9]|3[0-1]) (2[0-3]|[01][0-9]):[0-5][0-9]/;
  if (field === FIELD_DEFINITIONS[1]) {
    const patt = new RegExp(rex);
    const res = patt.test(driverPlanModel[field].replace('T', ' '));
    // console.log('res', res, driverPlanModel[field]);
    if (!res) {
      modelErrors[field] = `Trường ${field} (=${driverPlanModel[field]}) sai định dạng ngày tháng`;
      assertResult = false;
    }
  }
  return assertResult;
}

function validateModelFieldExisted(driverPlanModel, modelErrors, props) {
  //   console.log('validateModelFieldExisted START', driverPlanModel, modelErrors);
  const modelIsValid = Object.keys(FILL_UP_FUEL_EXCEL_SELECT_FIELDS).every((field) =>
    assertExcelModelExistedSetting(driverPlanModel, field, modelErrors, props)
  );
  // console.log('validateModelFieldExisted END', modelIsValid);
  return modelIsValid;
}

function assertExcelModelExistedSetting(driverPlanModel, field, modelErrors, props) {
  //   console.log('assertExcelModelExistedSetting START', props);
  const fieldObject = findFieldObject(field, driverPlanModel, props);
  //   console.log('fieldObject', fieldObject, field, driverPlanModel);
  let assertResult = true;
  if (!isNull(driverPlanModel[field]) && isNullOrEmpty(fieldObject)) {
    modelErrors[field] = `Trường ${field} (=${driverPlanModel[field]}) không tìm thấy trong CSDL`;
    assertResult = false;
  }
  // console.log('assertExcelModelExistedSetting END', assertResult);
  return assertResult;
}

function validateModelFieldRequired(driverPlanModel, modelErrors) {
  const modelIsValid = FILL_UP_FUEL_EXCEL_REQUIRED_SETTINGS.some((setting) =>
    assertExcelModelRequiredSetting(driverPlanModel, setting, modelErrors)
  );
  return modelIsValid;
}
function assertExcelModelRequiredSettingField(field, driverPlanModel, setting, modelErrors) {
  // console.log('assertExcelModelRequiredSettingField START', field, driverPlanModel, setting, modelErrors);
  const fieldValue = driverPlanModel[field];
  const settingValue = setting[field];
  let assertFunc = null;
  if (settingValue === NULL) {
    assertFunc = (value) => isNullOrEmpty(value);
  } else if (settingValue === NOT_NULL) {
    assertFunc = (value) => !isNullOrEmpty(value);
  } else {
    assertFunc = (value) => value === settingValue;
  }
  const assertResult = assertFunc(fieldValue);
  if (!assertResult) {
    // Nếu giá trị trong field không valid thì lấy set mesage cho object modelErrors
    modelErrors[field] = `Trường ${field} phải có giá trị`;
  }
  // console.log('assertExcelModelRequiredSettingField END', assertResult);
  return assertResult;
}

function assertExcelModelRequiredSetting(driverPlanModel, setting, modelErrors) {
  // console.log('assertExcelModelRequiredSetting START', driverPlanModel, setting, modelErrors);
  const fields = Object.keys(setting);
  if (fields.length === 0) return true;
  const conditionField = fields[0];
  const resultFields = fields.slice(1);
  const condition = assertExcelModelRequiredSettingField(conditionField, driverPlanModel, setting, {});
  let result = true;
  if (condition) {
    result = resultFields.every((field) => {
      const fieldIsValid = assertExcelModelRequiredSettingField(field, driverPlanModel, setting, modelErrors);
      return fieldIsValid;
    });
  }
  // console.log('assertExcelModelRequiredSetting END', result);
  return result;
}

export function showErrors(errors) {
  // console.log('showErrors START', errors);
  const message = convertErrorsToString(errors);
  // console.log('showErrors END', message);
  alert(message);
}

function convertErrorsToString(errors) {
  // console.log('convertErrorsToString START', errors);
  const message = JSON.stringify(errors);
  // console.log('convertErrorsToString END', message);
  return message;
}

export function createFillUpFuelImportingPayloads(driverPlanModels, props) {
  //   console.log('createFillUpFuelImportingPayloads START', driverPlanModels);
  const result = driverPlanModels.map((driverPlanModel) => createFillUpFuelImportingPayload(driverPlanModel, props));
  // console.log('createFillUpFuelImportingPayloads END', result);
  return result;
}

function createFillUpFuelImportingPayload(driverPlanModel, props) {
  //   console.log('createFillUpFuelImportingPayload START', driverPlanModel);
  const result = { ...driverPlanModel };
  Object.keys(FILL_UP_FUEL_EXCEL_SELECT_FIELDS_MAPPING).forEach((resultField) => {
    const driverPlanModelField = FILL_UP_FUEL_EXCEL_SELECT_FIELDS_MAPPING[resultField];
    const fieldObject = findFieldObject(driverPlanModelField, driverPlanModel, props);
    const fieldValue = getValue(fieldObject);
    result[resultField] = fieldValue;
  });
  //   result.TransportCompany = findFieldObject('TransportCompany', driverPlanModel, props);
  result.TractorTrailer = findFieldObject('TractorTrailer', driverPlanModel, props);
  result.CustomerName = findFieldObject('CustomerName', driverPlanModel, props);
  const isFuelOuterCompany = result?.CustomerName?.IsFuelInCompany ?? false;
  const mapResults = {
    ...result,
    ProviderId: result.CustomerId,
    IsOuter: !isFuelOuterCompany,
    IsOuterCar: result?.TractorTrailer?.TransportCompanyId === IS_PRIMARY_COMPANY ? false : true,
    FuelingDate: mapFuelingDateByType(result.FuelingDate),
    currentPage: 1,
    FuelAmount: parseFloat(result.FuelAmount),
    OilPrice: result.OilPrice ? convertToNumber(result.OilPrice) : 0,
    OilMoney: result.OilMoney ? convertToNumber(result.OilMoney) : 0
  };
  //   console.log('createFillUpFuelImportingPayload END', mapResults);
  //   delete result.StartingPoint;
  //   delete result.Destination;
  return mapResults;
}

function mapFuelingDate(times) {
  if (!times) return '';
  let result = '';
  const splitTimes = times.split(' ');
  const day = splitTimes[0];
  const splitDay = day.split('-');
  result = splitDay[2] + '-' + splitDay[1] + '-' + splitDay[0] + 'T' + splitTimes[1];
  return result;
}

function mapFuelingDateByType(times) {
  if (!times) return '';
  let result = '';
  if (moment(times, ['YYYY-MM-DDThh:mm', 'YYYY-MM-DDThh:mm:ss']).format('YYYY-MM-DDThh:mm:ss') != 'Invalid date') {
    result = moment(times, ['YYYY-MM-DDThh:mm', 'YYYY-MM-DDThh:mm:ss']).format('YYYY-MM-DDTHH:mm:ss');
  }
  return result;
}

function findFieldObject(driverPlanModelField, driverPlanModel, props) {
  //   console.log('findFieldObject START', driverPlanModelField, driverPlanModel, props);
  const driverPlanModelFieldSetting = FILL_UP_FUEL_EXCEL_SELECT_FIELDS[driverPlanModelField];
  const optionsName = driverPlanModelFieldSetting.options;
  const optionsMappingField = driverPlanModelFieldSetting.optionField;
  const options = props.options[optionsName];
  //   console.log('options', deepCopy(options));
  //   console.log('res', driverPlanModel[driverPlanModelField]);
  const model = options.find((option) => option[optionsMappingField] === driverPlanModel[driverPlanModelField]);
  //   console.log('findFieldObject END', model);
  return model;
}

export function handleDriverPlanImporting(payloads, createFunc, toastError, toastSuccess) {
  return new Promise((resolve, reject) => {
    // console.log('handleDriverPlanImporting START', payloads);
    if (payloads.length === 0) {
      reject();
      toastError('Dữ liệu trống.');
    } else {
      Promise.allSettled(payloads.map((payload) => createFunc(payload)))
        .then((responses) => {
          const hasFulfilled = responses.every((response) => response.status === 'fulfilled');
          if (hasFulfilled) {
            resolve(responses);
            // toastSuccess('Đã thêm thành công dữ liệu');
          } else {
            reject(responses);
            // console.error('ERR:', responses);
            // toastError('Có lỗi, không thể thêm dữ liệu');
          }
        })
        .catch((err) => {
          reject(err);
          // console.error('ERR:', err);
          this.toastError('Có lỗi, không thể thêm dữ liệu');
        });
    }
    // console.log('handleDriverPlanImporting END');
  });
}
