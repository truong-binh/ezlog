import { sum, valueOf } from 'commons/MathUtils';

const { TRUCKING_TYPE } = require('../../../const/common');

export function getTotalContNumber(formData) {
  const contInfos = [];
  const VehicleContGroups = formData.VehicleContGroups ? formData.VehicleContGroups : [];
  VehicleContGroups.forEach((group) => {
    ['FullContCategoryId1', 'FullContCategoryId2'].forEach((field) => {
      const contCategory = group[field];
      if (contCategory) {
        contInfos.push(contCategory);
      }
    });
  });
  const result = contInfos.length;
  return result;
}

export function getTotalTripNumbers(formData) {
  const TripNumbers = [];
  const VehicleContGroups = formData.VehicleContGroups ? formData.VehicleContGroups : [];
  VehicleContGroups.forEach((group) => {
    TripNumbers.push(valueOf(group.TripNumbers));
  });

  const totalTripNumbers = sum(...TripNumbers);
  return totalTripNumbers;
}

export function isOverMaximum(formData) {
  const totalContNumber = getTotalContNumber(formData);
  const totalTripNumbers = getTotalTripNumbers(formData);
  const isOverMaximumCont = formData.TruckingTypeId === TRUCKING_TYPE.CONT && totalContNumber > formData.ContQuantity;
  const isOverMaximumBulk =
    formData.TruckingTypeId !== TRUCKING_TYPE.CONT && totalTripNumbers > formData.VehicleQuantity;
  const result = isOverMaximumCont || isOverMaximumBulk;
  return result;
}

export function isReachMaximum(formData) {
  const totalContNumber = getTotalContNumber(formData);
  const totalTripNumbers = getTotalTripNumbers(formData);
  const isOverMaximumCont = formData.TruckingTypeId === TRUCKING_TYPE.CONT && totalContNumber >= formData.ContQuantity;
  const isOverMaximumBulk =
    formData.TruckingTypeId !== TRUCKING_TYPE.CONT && totalTripNumbers >= formData.VehicleQuantity;
  const result = isOverMaximumCont || isOverMaximumBulk;
  return result;
}
