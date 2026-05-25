function calculateTruckingSalary(params, truckingSalary) {
  const DEFAULT_RETURN_VALUE = {
    OtherFee: 0
  };
  const IS_PRIMARY_COMPANY = 1;
  const transportComany = params?.transportCompanyId ?? null;
  const isVehicleOfPrimaryCompany = transportComany === IS_PRIMARY_COMPANY;
  /* Connect to server to get norm and calculate trucking fee */
  return function(httpClient, utils) {
    return new Promise((resolve, reject) => {
      const truckingSalaryIsDefined = truckingSalary !== undefined;
      if (truckingSalaryIsDefined && isVehicleOfPrimaryCompany) {
        calculateFinalTruckingSalary(truckingSalary, params, utils);
        resolve(truckingSalary);
      } else {
        const result = { ...DEFAULT_RETURN_VALUE };
        calculateFinalTruckingSalary(result, params, utils);
        resolve(result);
      }
    });
  };
  function calculateFinalTruckingSalary(truckingFeeData, params, utils) {
    const { GroupTransport = [], ProfitRate = 100 } = params;
    const { OtherFee = 0 } = truckingFeeData;
    let element = null;
    // console.log('TruckingPlanGroup', GroupTransport);
    for (let index = 0; index < GroupTransport.length; index++) {
      element = GroupTransport[index];
      truckingFeeData.OtherFee =
        truckingFeeData.OtherFee + (element.TruckingFee ?? 0) * (ProfitRate / 100) + (element.OverTimeMoney ?? 0);
    }
  }
}

function calculatingOilNorm(params, oilNorm) {
  const OIL_NORM_URL = '/standard/CalculateStandardOil';
  const DEFAULT_RETURN_VALUE = {
    OilNorm: 0,
    AdditionalOil: 0,
    StandardOil: 0
  };
  const IS_PRIMARY_COMPANY = 1;
  const transportComany = params?.transportCompanyId ?? null;
  const isVehicleOfPrimaryCompany = transportComany === IS_PRIMARY_COMPANY;
  /* Connect to server to get norm and calculate standard oil */
  return function(httpClient, utils) {
    return new Promise((resolve, reject) => {
      const oilNormIsDefined = oilNorm !== undefined;
      if (oilNormIsDefined || !isVehicleOfPrimaryCompany) {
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
    const { distance = 0, driverPlanTypeId = 1 } = params;
    const { OilNorm = 0 } = oilNormObj;
    const Distance = driverPlanTypeId !== 2 ? distance : 1;
    const standardOil = Math.round(Distance * OilNorm * 100) / 100;
    oilNormObj.StandardOil = standardOil;
  }
}

function calculateTravelFee(params, travelNorm) {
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
  const IS_PRIMARY_COMPANY = 1;
  const transportComany = params?.transportCompanyId ?? null;
  const isVehicleOfPrimaryCompany = transportComany === IS_PRIMARY_COMPANY;
  /* Connect to server to get norm and calculate travel fee */
  return function(httpClient, utils) {
    return new Promise((resolve, reject) => {
      if (travelNorm === undefined && isVehicleOfPrimaryCompany) {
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
    travelFeeData['TravelAllowance'] = fields.reduce((acc, field) => acc + travelFeeData[field], 0);
  }
}
