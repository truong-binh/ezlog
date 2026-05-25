export function calculatingOilNorm(params, oilNorm) {
  const OIL_NORM_URL = '/standard/CalculateStandardOil';
  const DEFAULT_RETURN_VALUE = {
    OilNorm: 0,
    AdditionalOil: 0,
    StandardOil: 0
  };
  const {
    startingPointId,
    destinationId,
    TruckingPlanStartingPointId,
    TruckingPlanDestinationPointId,
    transportCompanyId
  } = { ...params };
  let specialRoute = 0;
  params.specialRoute = specialRoute;
  const MAX_OIL_NORM_PER_KM = 1.5;
  /* Connect to server to get norm and calculate standard oil */
  return function(httpClient, utils) {
    return new Promise((resolve, reject) => {
      const oilNormIsDefined = oilNorm !== undefined;
      if (transportCompanyId && transportCompanyId !== 1) {
        resolve({ OilNorm: 0, AdditionalOil: 0, StandardOil: 0 });
      } else if (oilNormIsDefined) {
        // Is user input oil norm from screen?
        calculateFinalOilNorm(oilNorm, params);
        resolve(oilNorm);
      } else {
        const convertedInputParams = utils.convertMapToList(params, utils.settingField);
        httpClient
          .post(OIL_NORM_URL, convertedInputParams)
          .then((res) => res.data.data)
          .then((oilNormObj) => {
            const { OilNorm = 0, AdditionalOil = 0 } = oilNormObj;
            const result = { OilNorm, AdditionalOil };
            calculateFinalOilNorm(result, params);
            resolve(result);
          })
          .catch((err) => {
            resolve(DEFAULT_RETURN_VALUE);
          });
      }
    });
  };
  function calculateFinalOilNorm(oilNormObj, params) {
    const {
      distance = 0,
      driverPlanTypeId = 1,
      calculatingNormFirstRoute,
      startingPointId,
      destinationId,
      specialRoute
    } = params;
    const { OilNorm = 0, AdditionalOil = 0 } = oilNormObj;
    let standardOil = 0;
    if (OilNorm < MAX_OIL_NORM_PER_KM) {
      // Oilnorm will treat as lit/km norm
      standardOil = distance * OilNorm + AdditionalOil;
    } else {
      // Oilnorm will treat as lit norm
      standardOil = OilNorm + AdditionalOil;
    }
    standardOil = Math.round(standardOil * 100) / 100;
    oilNormObj.StandardOil = standardOil;
  }
}

export function calculateTravelFee(params, travelNorm) {
  const TRAVEL_FEE_NORM_URL = '/standard/CalculateTravelFee';
  const DEFAULT_RETURN_VALUE = {
    TicketFee: 0,
    MealAllowance: 0,
    LawFee: 0,
    TyreFee: 0,
    OtherFee: 0,
    TravelAllowance: 0,
    ItemNormId: 0
  };
  const { transportCompanyId } = { ...params };
  /* Connect to server to get norm and calculate travel fee */
  return function(httpClient, utils) {
    return new Promise((resolve, reject) => {
      if (transportCompanyId && transportCompanyId !== 1) {
        resolve(DEFAULT_RETURN_VALUE);
      } else if (travelNorm === undefined) {
        const convertedInputParams = utils.convertMapToList(params, utils.settingField);
        httpClient
          .post(TRAVEL_FEE_NORM_URL, convertedInputParams)
          .then((res) => res.data.data)
          .then((travelFeeData) => {
            const travelFee = Object.keys(DEFAULT_RETURN_VALUE).reduce((acc, field) => {
              if (field === 'ItemNormId') {
                acc.ItemNormId = travelFeeData.Id;
              } else {
                acc[field] = travelFeeData[field];
              }
              return acc;
            }, {});
            calculateFinalTravelFee(travelFee);
            resolve(travelFee);
          })
          .catch((err) => {
            resolve(DEFAULT_RETURN_VALUE);
          });
      } else {
        calculateFinalTravelFee(travelNorm);
        resolve(travelNorm);
      }
    });
  };
  function calculateFinalTravelFee(travelFeeData) {
    const fields = ['TicketFee', 'MealAllowance', 'LawFee', 'TyreFee', 'OtherFee'];
    const {
      distance,
      truckingTypeId,
      totalDistance,
      calculatingNormFirstRoute,
      startingPointId,
      destinationId
    } = params;
    travelFeeData['TravelAllowance'] = fields.reduce((acc, field) => acc + travelFeeData[field], 0);
  }
}

export function calculateTruckingFee(params, truckingFee) {
  const TRUCKING_FEE_NORM_URL = '/standard/CalculateTransportFee';
  const DEFAULT_RETURN_VALUE = {
    RealBulkUnitPrice: 0,
    ContractBulkUnitPrice: 0,
    TruckingFee: 0,
    TruckingFeeContract: 0,
    ItemNormId: 0
  };
  /* Connect to server to get norm and calculate trucking fee */
  return function(httpClient, utils) {
    return new Promise((resolve, reject) => {
      if (truckingFee !== undefined && truckingFee !== null) {
        calculateFinalTruckingFee(truckingFee, params, utils);
        resolve(truckingFee);
      } else {
        const convertedInputParams = utils.convertMapToList(params, utils.settingField);
        httpClient
          .post(TRUCKING_FEE_NORM_URL, convertedInputParams)
          .then((res) => {
            const truckingFeeData = res.data.data;
            const { RealTransportFeePrice, ContractTransportFeePrice, Id } = truckingFeeData;
            const result = {
              RealTransportFeePrice,
              ContractTransportFeePrice,
              ItemNormId: Id
            };
            calculateFinalTruckingFee(result, params, utils);
            resolve(result);
          })
          .catch((err) => {
            resolve(DEFAULT_RETURN_VALUE);
          });
      }
    });
  };
  function calculateFinalTruckingFee(truckingFeeData, params, utils) {
    const { length = 0, width = 0, height = 0, packageQuantity = 0 } = params;
    const { RealTransportFeePrice = 0, ContractTransportFeePrice = 0 } = truckingFeeData;
    const packageCBM = packageQuantity * length * width * height;
    truckingFeeData.TruckingFee = Math.round(RealTransportFeePrice * packageCBM);
    truckingFeeData.TruckingFeeContract = Math.round(ContractTransportFeePrice * packageCBM);
  }
}
