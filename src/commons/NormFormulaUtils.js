import { TRUCKING_TYPE } from 'const/common';

import { isNull } from './utils';

const CONVERT_FIELDS = {
  startingPointId: 'Route',
  destinationId: 'Route',
  isLoad: 'IsLoadStandardOil',
  distance: 'Distance',
  tractorTrailerId: 'Car',
  contCategory: 'UnitContType',
  truckingTypeId: 'TruckingType',
  goodsCategoryId: 'GoodType',
  customerId: 'Customer',
  weight: 'Weight',
  weightPerPackage: 'WeightPerPackage',
  length: 'Length',
  width: 'Width',
  height: 'Height',
  moocId: 'MoocType',
  portId: 'Port',
  calculatingCategoryId: 'CalculatingCategoryId',
  shippingLineId: 'ShippingLine',
  routeId: 'Route',
  vehicleCategoryId: 'VehicleCategoryId'
};

// Weight field will depend on isLoad field
const ISLOAD_DEPENDING_FIELDS = ['weight', 'weightPerPackage', 'length', 'width', 'height'];
const ISLOAD_FIELD = 'isLoad';

export function convertMapToList(inputParams, settingField) {
  // return function() {
  // const convertedSettingFields = convertSettingFieldToObject(settingField);
  const variables = [];
  Object.keys(CONVERT_FIELDS).forEach((field) => {
    const fieldIsRequired = isFieldRequired(field, CONVERT_FIELDS, settingField, inputParams);
    if (fieldIsRequired) {
      const element = createFieldVariable(field, inputParams);
      variables.push(element);
    }
  });
  const result = {
    Id: 0,
    FormulaName: 'Res',
    FormulaOrValue: '',
    Variables: variables,
    DepartureDate: inputParams?.DepartureDate ?? null
  };
  return result;
  // }
}

function isFieldRequired(field, CONVERT_FIELDS, convertedSettingFields, inputParams) {
  const { truckingTypeId } = inputParams;
  if (field === 'contCategory' && truckingTypeId !== TRUCKING_TYPE.CONT) return false;

  const convertedField = CONVERT_FIELDS[field];
  const convertedSettingField = convertedSettingFields[convertedField];
  const fieldIsRequired = convertedSettingField ? convertedSettingField.RequirementValue : false;

  return fieldIsRequired;
}

function createFieldVariable(field, inputParams) {
  const fieldWithCapitalFirstLetter = capitalizeFirstLetter(field);
  const element = {
    VariableName: fieldWithCapitalFirstLetter,
    FormulaOrValue: getInputParamFieldValue(field, inputParams)
  };

  return element;
}

function getInputParamFieldValue(field, inputParams) {
  let result = inputParams[field] ?? null;
  if (ISLOAD_DEPENDING_FIELDS.includes(field) && !inputParams[ISLOAD_FIELD]) {
    result = 0;
  }
  return result;
}

function capitalizeFirstLetter(string) {
  return string.charAt(0).toUpperCase() + string.slice(1);
}

export function concatenateContCategory(contCatetoryId1, contCatetoryId2) {
  let contCategory = contCatetoryId1;
  if (!isNull(contCatetoryId1) && !isNull(contCatetoryId2)) {
    contCategory = `${contCatetoryId1}-${contCatetoryId2}`;
  }
  return contCategory;
}
