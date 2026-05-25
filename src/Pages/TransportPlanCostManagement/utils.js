import {
  convertToNumber
} from "commons/formatedNumber";

export const calculatorOilByEditForm = payload => {
  let result = 0;
  try {
    let distance = payload.distance === null || payload.distance === undefined ? 0 : parseInt(payload.distance);
    let returnDistance = payload.returnDistance === null || payload.returnDistance === undefined ? 0 : parseInt(payload.returnDistance);
    let loadStandardOil = payload.loadStandardOil === null || payload.loadStandardOil === undefined ? 0 : parseFloat(payload.loadStandardOil);
    let nonLoadStandardOil = payload.nonLoadStandardOil === null || payload.nonLoadStandardOil === undefined ? 0 : parseFloat(payload.nonLoadStandardOil);
    let oilPrice = payload.oilPrice === null || payload.oilPrice === undefined ? 0 : convertToNumber(payload.oilPrice);

    if (payload.isTwoWayLoad === null || payload.isTwoWayLoad === undefined || !payload.isTwoWayLoad) {
      result = oilPrice * ((distance * loadStandardOil) + (returnDistance * nonLoadStandardOil));
      return result;
    }

    result = loadStandardOil * oilPrice * (distance + returnDistance);
    return result;
  } catch (err) {
    return result;
  }
}

export const calculatorOilByAddLocationForm = payload => {
  let result = 0;
  try {
    let distance = payload.distance === null || payload.distance === undefined ? 0 : parseInt(payload.distance);
    let loadStandardOil = payload.loadStandardOil === null || payload.loadStandardOil === undefined ? 0 : parseFloat(payload.loadStandardOil);
    let nonLoadStandardOil = payload.nonLoadStandardOil === null || payload.nonLoadStandardOil === undefined ? 0 : parseFloat(payload.nonLoadStandardOil);
    let oilPrice = payload.oilPrice === null || payload.oilPrice === undefined ? 0 : convertToNumber(payload.oilPrice);
    if (payload.isLoad === null || payload.isLoad === undefined || !payload.isLoad) {
      result = distance * nonLoadStandardOil * oilPrice;
      return result;
    }
    result = distance * loadStandardOil * oilPrice;
    return result;
  } catch (err) {
    return result;
  }
}
