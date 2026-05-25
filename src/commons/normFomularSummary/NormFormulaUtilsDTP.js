function calculatingOilNorm(params, oilNorm) {
  const OIL_NORM_URL = '/standard/CalculateStandardOil';
  const DEFAULT_RETURN_VALUE = {
    OilNorm: 0,
    AdditionalOil: 0,
    StandardOil: 0
  };
  const IS_PRIMARY_COMPANY = 1;
  const transportCompanyId = params?.transportCompanyId ?? null;
  const STRAIGHT_ROUTES_CATEGORY_IDS = [1];
  const MERGE_ROUTES_CATEGORY_IDS = [3, 4, 5];

  /* Connect to server to get norm and calculate standard oil */
  return function(httpClient, utils) {
    return new Promise((resolve, reject) => {
      const oilNormIsDefined = oilNorm !== undefined;
      if (transportCompanyId && transportCompanyId !== IS_PRIMARY_COMPANY) {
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
    const { OilNorm = 0, AdditionalOil } = oilNormObj;
    const { distance = 0, routeDefault = [] } = params;
    let { calculateExtendOilNum, extendOilWithLachHuyenAddress } = getOilExtendsFollowByAddress(params, OilNorm);
    const standardOil = Math.round(OilNorm * distance * 100) / 100;
    if (calculateExtendOilNum && !extendOilWithLachHuyenAddress) {
      const findRouteIndexHasExtendOilFromLH = routeDefault?.findIndex((el) => el.extendOilWithLachHuyenAddress);
      if (findRouteIndexHasExtendOilFromLH > -1) {
        extendOilWithLachHuyenAddress =
          routeDefault[findRouteIndexHasExtendOilFromLH]?.extendOilWithLachHuyenAddress ?? 0;
      }
    }
    const extendsOilTotal = extendOilWithLachHuyenAddress * calculateExtendOilNum + AdditionalOil;
    oilNormObj.StandardOil = standardOil;
    oilNormObj.calculateExtendOilNum = calculateExtendOilNum;
    oilNormObj.extendOilWithLachHuyenAddress = extendOilWithLachHuyenAddress;
    oilNormObj.AdditionalOil = extendsOilTotal;
  }

  function getOilExtendsFollowByAddress(params, oilNorm) {
    const { startingPointId = null, destinationId = null, routeDefault: routes = [], routeIndex } = params;

    const lachHuyenAddressId = [18, 19, 435]; // address contain Lach Huyen
    let calculateExtendOilNum = 0;
    let extendOilWithLachHuyenAddress = 0;
    if (
      routeIndex === routes.length - 1 &&
      lachHuyenAddressId.includes(startingPointId) &&
      !lachHuyenAddressId.includes(destinationId)
    ) {
      return;
    } else {
      if (lachHuyenAddressId.includes(startingPointId) || lachHuyenAddressId.includes(destinationId)) {
        extendOilWithLachHuyenAddress = getOilValuesWithNorm(params, oilNorm);
      }
      if (lachHuyenAddressId.includes(startingPointId)) {
        calculateExtendOilNum += 1;
      }
      if (lachHuyenAddressId.includes(destinationId)) {
        calculateExtendOilNum += 1;
      }
    }

    return { calculateExtendOilNum, extendOilWithLachHuyenAddress };
  }

  function getOilValuesWithNorm(params, oilNorm) {
    const { calculatingCategoryId, isLoad } = params;
    const isStraightRoute = STRAIGHT_ROUTES_CATEGORY_IDS.includes(calculatingCategoryId);
    const isMergeRoute = MERGE_ROUTES_CATEGORY_IDS.includes(calculatingCategoryId);

    if (isStraightRoute) {
      if (oilNorm >= 0.64) return 15;
      if (oilNorm === 0.55 || oilNorm === 0.47) return 10;
      return 0;
    }

    if (isMergeRoute) {
      if (isLoad) {
        return oilNorm >= 0.4 ? 15 : 10;
      }
      return 0;
    }
  }
}

function calculateTruckingFee(params, truckingFee) {
  const TRUCKING_FEE_NORM_URL = '/standard/CalculateTransportFee';
  const CUSTOMER_SERVICES_URL = '/CustomerCare/search';

  const FLOW_BY_CUSTOMER_SERVICE = 4;
  const EXTEND_FEE_ID = 68;

  const DEFAULT_RETURN_VALUE = {
    RealTransportFeePrice: 0,
    ContractTransportFeePrice: 0,
    TruckingFee: 0,
    TruckingFeeContract: 0,
    ItemNormId: 0,
    IncurredTruckingFee: 0
  };
  const { startingPointId, destinationId, customerId } = params;

  const inputParamGetTruckingFeeByCustomer = {
    StartingPointId: startingPointId,
    DestinationId: destinationId,
    CustomerId: customerId,
    Flow: FLOW_BY_CUSTOMER_SERVICE,
    FeeId: EXTEND_FEE_ID
  };

  /* Connect to server to get norm and calculate trucking fee */
  return function(httpClient, utils) {
    return new Promise((resolve, reject) => {
      if (truckingFee !== undefined && truckingFee !== null) {
        calculateFinalTruckingFee(truckingFee, params, utils);
        resolve(truckingFee);
      } else {
        const convertedInputParams = utils.convertMapToList(params, utils.settingField);
        Promise.allSettled([
          httpClient.post(TRUCKING_FEE_NORM_URL, convertedInputParams),
          httpClient.get(CUSTOMER_SERVICES_URL, {
            params: inputParamGetTruckingFeeByCustomer
          })
        ])
          .then((res) => {
            const resArr = res?.map((el) => el?.value ?? {});
            const truckingFeeData = resArr[0]?.data?.data ?? {};
            const extendTruckingFeeData = resArr[1]?.data?.data ?? [];
            const extendFee = extendTruckingFeeData?.[0]?.Price ?? 0;

            const { RealTransportFeePrice, ContractTransportFeePrice, Id } = truckingFeeData;
            const result = {
              RealTransportFeePrice,
              ContractTransportFeePrice,
              ItemNormId: Id,
              IncurredTruckingFee: extendFee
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
    const {
      truckingTypeId = utils.TRUCKING_TYPE.CONT,
      isDeliveryWeightCalculating = true,
      deliveryWeight = 0,
      receiveWeight = 0,
      driverPlanTypeId = 1,
      HasRelocatedNewDestination,
      calculateByWeight,
      isLoad
    } = params;
    const { RealTransportFeePrice = 0, ContractTransportFeePrice = 0, IncurredTruckingFee = 0 } = truckingFeeData;
    // calculating trucking fee base on unit price and weight
    // calculate fee when consignment is bulk and not driver plan include and not HasRelocatedNewDestination
    const truckingTypeIsBulk = truckingTypeId === utils.TRUCKING_TYPE?.BULK;
    const isTruckingPlanShot = driverPlanTypeId !== 2;
    const isLoadIsTrue = isLoad === true;
    const isCalculateByWeightFollowByRoutes = calculateByWeight === 2; // caculating transport fee by routes
    //TODO:  add TruckingFee with Lach Huyen Address - Antin
    const extendsFee = getAddExtendsFee(params);
    const { isAddFee, calculateCount } = extendsFee;

    if (
      truckingTypeIsBulk &&
      isTruckingPlanShot &&
      !HasRelocatedNewDestination &&
      isLoadIsTrue &&
      isCalculateByWeightFollowByRoutes
    ) {
      const calculatingWeight = isDeliveryWeightCalculating ? deliveryWeight : receiveWeight;
      truckingFeeData.TruckingFee = (RealTransportFeePrice * calculatingWeight) / 1000;
      truckingFeeData.TruckingFeeContract = (ContractTransportFeePrice * calculatingWeight) / 1000;
    } else {
      truckingFeeData.TruckingFee = RealTransportFeePrice;
      truckingFeeData.TruckingFeeContract = ContractTransportFeePrice;
    }
    truckingFeeData.IncurredTruckingFee = isAddFee ? IncurredTruckingFee * calculateCount : 0;
  }
  function getAddExtendsFee(params) {
    const { routeDefault: routes = [], routeIndex } = params;
    const lachHuyenAddressIds = [18, 19];
    let isAddFee = false;
    let calculateCount = 0;
    if (
      routeIndex === routes.length - 1 &&
      lachHuyenAddressIds.includes(inputParamGetTruckingFeeByCustomer.StartingPointId) &&
      !lachHuyenAddressIds.includes(inputParamGetTruckingFeeByCustomer.DestinationId)
    ) {
      isAddFee = false;
    } else {
      if (
        lachHuyenAddressIds.includes(inputParamGetTruckingFeeByCustomer.StartingPointId) ||
        lachHuyenAddressIds.includes(inputParamGetTruckingFeeByCustomer.DestinationId)
      ) {
        if (lachHuyenAddressIds.includes(inputParamGetTruckingFeeByCustomer.StartingPointId)) {
          calculateCount += 1;
        }
        if (lachHuyenAddressIds.includes(inputParamGetTruckingFeeByCustomer.DestinationId)) {
          calculateCount += 1;
        }
        isAddFee = true;
      }
    }
    return {
      isAddFee,
      calculateCount
    };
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
                acc[field] = travelFeeData?.[field] ?? 0;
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
    const results = {};
    results['TravelAllowance'] = fields.reduce((acc, field) => acc + results?.[field], 0);
    return results;
  }
}
