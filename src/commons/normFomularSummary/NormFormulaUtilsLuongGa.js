export function calculateTruckingSalary(params, truckingSalary) {
  const TRUCKING_SALARY_NORM_URL = '';
  const DEFAULT_RETURN_VALUE = {
    OtherFee: 0
  };
  /* Connect to server to get norm and calculate trucking fee */
  return function(httpClient, utils) {
    return new Promise((resolve, reject) => {
      const truckingSalaryIsDefined = truckingSalary !== undefined;
      if (truckingSalaryIsDefined) {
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
    const { TruckingPlanGroup = [], ProfitRate = 100 } = params;
    const { OtherFee = 0 } = truckingFeeData;
    let element = null;
    for (let index = 0; index < TruckingPlanGroup.length; index++) {
      element = TruckingPlanGroup[index];
      truckingFeeData.OtherFee = truckingFeeData.OtherFee + (element.TruckingFee ?? 0) * (ProfitRate / 100) + (element.OverTimeMoney ?? 0);
    }
  }
}
