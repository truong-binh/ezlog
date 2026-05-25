export const OIL_NORM_FUNC = `function calculatingOilNorm(params, oilNorm) {
  const OIL_NORM_URL = '/standard/CalculateStandardOil';
  const DEFAULT_RETURN_VALUE = 0;
  /* Connect to server to get norm and calculate standard oil */
  return function (httpClient, utils) {
    return new Promise((resolve, reject) => {
      const oilNormIsDefined = oilNorm !== undefined;
      if (oilNormIsDefined) {
        // Is user input oil norm from screen?
        const result = calculateFinalOilNorm({ ...params, oilNorm: oilNorm });
        resolve(result);
      } else {
        const convertedInputParams = utils.convertMapToList(params, utils.settingField);
        httpClient
          .post(OIL_NORM_URL, convertedInputParams)
          .then((res) => res.data.data)
          .then((oilNormObj) => {
            const oilNormVal = oilNormObj && oilNormObj.OilNorm ? oilNormObj.OilNorm : 0;
            const result = calculateFinalOilNorm({ ...params, oilNorm: oilNormVal });
            resolve(result);
          })
          .catch((err) => {
            resolve(DEFAULT_RETURN_VALUE);
          });
      }
    });
  };
  function calculateFinalOilNorm(params) {
    const { oilNorm = 0 } = params;
    const standardOil = oilNorm;
    const result = {
      OilNorm: oilNorm,
      StandardOil: standardOil
    };
    return result;
  }
}`;

export const TRAVEL_FEE_FUNC = `function calculateTravelFee(params, travelNorm) {
  const TRAVEL_FEE_NORM_URL = '/standard/CalculateTravelFee';
  const DEFAULT_RETURN_VALUE = {
    TicketFee: 0,
    MealAllowance: 0,
    LawFee: 0,
    TyreFee: 0,
    OtherFee: 0,
    TravelAllowance: 0
  };
  /* Connect to server to get norm and calculate travel fee */
  return function (httpClient, utils) {
    return new Promise((resolve, reject) => {
      if (travelNorm === undefined) {
        const convertedInputParams = utils.convertMapToList(params, utils.settingField);
        httpClient
          .post(TRAVEL_FEE_NORM_URL, convertedInputParams)
          .then((res) => res.data.data)
          .then((travelFeeData) => {
            const travelFee = Object.keys(DEFAULT_RETURN_VALUE).reduce((acc, field) => {
              acc[field] = travelFeeData[field];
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
    travelFeeData['TravelAllowance'] = fields.reduce((acc, field) => acc + travelFeeData[field], 0);
  }
}`;

export const TRANSPORT_FEE_FUNC = `function calculateTruckingFee(params) {
  const TRUCKING_FEE_NORM_URL = '/standard/CalculateTransportFee';
  const DEFAULT_RETURN_VALUE = {
    RealBulkUnitPrice: 0,
    ContractBulkUnitPrice: 0,
    TruckingFee: 0,
    TruckingFeeContract: 0
  };
  /* Connect to server to get norm and calculate trucking fee */
  return function (httpClient, utils) {
    return new Promise((resolve, reject) => {
      const convertedInputParams = utils.convertMapToList(params, utils.settingField);
      httpClient
        .post(TRUCKING_FEE_NORM_URL, convertedInputParams)
        .then((res) => {
          const truckingFeeData = res.data.data;
          const { RealTransportFeePrice, ContractTransportFeePrice } = truckingFeeData;
          const { truckingTypeId } = params;
          const result = {
            RealBulkUnitPrice: truckingTypeId === utils.TRUCKING_TYPE.CONT ? 0 : RealTransportFeePrice,
            ContractBulkUnitPrice: truckingTypeId === utils.TRUCKING_TYPE.CONT ? 0 : ContractTransportFeePrice,
            TruckingFee: truckingTypeId === utils.TRUCKING_TYPE.CONT ? RealTransportFeePrice : 0,
            TruckingFeeContract: truckingTypeId === utils.TRUCKING_TYPE.CONT ? ContractTransportFeePrice : 0
          };
          calculateFinalTruckingFee(result, params, utils);
          resolve(result);
        })
        .catch((err) => {
          resolve(DEFAULT_RETURN_VALUE);
        });
    });
  };
  function calculateFinalTruckingFee(truckingFeeData, params, utils) {
    const {
      truckingTypeId = utils.TRUCKING_TYPE.CONT,
      isDeliveryWeightCalculating = true,
      deliveryWeight = 0,
      receiveWeight = 0
    } = params;
    if (truckingTypeId === utils.TRUCKING_TYPE.BULK) {
      const calculatingWeight = isDeliveryWeightCalculating ? deliveryWeight : receiveWeight;
      truckingFeeData.TruckingFee = truckingFeeData.RealBulkUnitPrice * calculatingWeight;
      truckingFeeData.TruckingFeeContract = truckingFeeData.ContractBulkUnitPrice * calculatingWeight;
    }
  }
}`;
