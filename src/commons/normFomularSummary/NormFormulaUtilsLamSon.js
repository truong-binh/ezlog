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
    transportCompanyId,
    editableTruckingFee
  } = { ...params };
  // specialRoute : đếm số lần đến lạch huyện
  let specialRoute = 0;
  const IdLachHuyen = 2;
  const IdHaiPhong = 81;
  const IdProConCoDinhVu = 576;

  if (startingPointId === IdLachHuyen) {
    params.startingPointId = IdHaiPhong;
    specialRoute = specialRoute + 1;
  }
  if (destinationId === IdLachHuyen) {
    params.destinationId = IdHaiPhong;
    specialRoute = specialRoute + 1;
  }

  if (startingPointId === IdHaiPhong && destinationId === IdProConCoDinhVu) {
    oilNorm.OilNorm = 0;
    oilNorm.AdditionalOil = 16;
  }
  params.specialRoute = specialRoute;

  /* Connect to server to get norm and calculate standard oil */
  return function(httpClient, utils) {
    return new Promise((resolve, reject) => {
      const oilNormIsDefined = oilNorm !== undefined;
      // nếu xe ngoài -> ko tính dầu
      if (!editableTruckingFee || transportCompanyId !== 1) {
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
    const Distance = driverPlanTypeId !== 2 ? distance : 1;
    let standardOil = Math.round(Distance * OilNorm * 100) / 100 + AdditionalOil;

    const IdCaiLan = 80;
    const IdHaiPhong = 81;
    const IdHaiDuong = 435;
    const IdPhuThai = 475;
    const IdHuyVan = 73;

    standardOil = standardOil + specialRoute * 11;
    if (startingPointId === IdHaiPhong && destinationId === IdProConCoDinhVu) {
      standardOil = 16;
    }

    if (
      (startingPointId === IdCaiLan && destinationId !== IdCaiLan) ||
      (startingPointId !== IdCaiLan && destinationId === IdCaiLan)
    ) {
      standardOil = standardOil + 2;
    }
    if (
      (startingPointId === IdHaiPhong && destinationId !== IdHaiPhong) ||
      (startingPointId !== IdHaiPhong && destinationId === IdHaiPhong)
    ) {
      standardOil = standardOil + 1.5;
    }
    if (
      (startingPointId === IdHaiDuong && destinationId !== IdHaiDuong) ||
      (startingPointId !== IdHaiDuong && destinationId === IdHaiDuong)
    ) {
      standardOil = standardOil + 1;
    }
    if (
      (startingPointId === IdPhuThai && destinationId !== IdPhuThai) ||
      (startingPointId !== IdPhuThai && destinationId === IdPhuThai)
    ) {
      standardOil = standardOil + 1;
    }
    if (
      (startingPointId === IdHuyVan && destinationId !== IdHuyVan) ||
      (startingPointId !== IdHuyVan && destinationId === IdHuyVan)
    ) {
      standardOil = standardOil + 1;
    }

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
  const { transportCompanyId, editableTruckingFee } = { ...params };
  /* Connect to server to get norm and calculate travel fee */
  return function(httpClient, utils) {
    return new Promise((resolve, reject) => {
      // nếu xe ngoài -> ko tính dầu
      if (!editableTruckingFee || transportCompanyId !== 1) {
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
            calculateFinalTravelFee(travelFee, params);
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
  function calculateFinalTravelFee(travelFeeData, params) {
    const fields = ['TicketFee', 'MealAllowance', 'LawFee', 'TyreFee', 'OtherFee'];
    const {
      distance,
      truckingTypeId,
      totalDistance,
      calculatingNormFirstRoute,
      startingPointId,
      destinationId
    } = params;

    // tuyến đặc biệt HP - Pro Con Co Dinh Vu: Luong 320000
    const IdProConCoDinhVu = 576;
    const IdHaiPhong = 81;
    const IdHaiDuong = 435;
    // hàng cont
    if (calculatingNormFirstRoute) {
      if (truckingTypeId === 2) {
        if (totalDistance >= 1 && totalDistance < 25) travelFeeData['OtherFee'] = 230000;
        if (totalDistance >= 25 && totalDistance < 100) travelFeeData['OtherFee'] = 320000;
        if (totalDistance >= 100 && totalDistance < 250) travelFeeData['OtherFee'] = 370000;
        if (totalDistance >= 250 && totalDistance < 350) travelFeeData['OtherFee'] = 400000;
        if (totalDistance >= 350 && totalDistance < 450) travelFeeData['OtherFee'] = 450000;
        if (totalDistance >= 450 && totalDistance < 550) travelFeeData['OtherFee'] = 500000;
        if (totalDistance >= 550 && totalDistance < 650) travelFeeData['OtherFee'] = 550000;
        if (totalDistance >= 650 && totalDistance < 750) travelFeeData['OtherFee'] = 600000;
      }
      // hàng rời
      if (truckingTypeId === 1) {
        if (totalDistance >= 1 && totalDistance < 25) travelFeeData['OtherFee'] = 320000;
        if (totalDistance >= 25 && totalDistance < 100) travelFeeData['OtherFee'] = 370000;
        if (totalDistance >= 100 && totalDistance < 250) travelFeeData['OtherFee'] = 400000;
        if (totalDistance >= 250 && totalDistance < 350) travelFeeData['OtherFee'] = 500000;
        if (totalDistance >= 350 && totalDistance < 450) travelFeeData['OtherFee'] = 600000;
        if (totalDistance >= 450 && totalDistance < 550) travelFeeData['OtherFee'] = 700000;
        if (totalDistance >= 550 && totalDistance < 650) travelFeeData['OtherFee'] = 700000;
        if (totalDistance >= 650 && totalDistance < 750) travelFeeData['OtherFee'] = 700000;
      }
      if (
        truckingTypeId === 2 &&
        ((startingPointId === IdHaiDuong && destinationId !== IdHaiDuong) ||
          (startingPointId !== IdHaiDuong && destinationId === IdHaiDuong))
      ) {
        travelFeeData['OtherFee'] = travelFeeData['OtherFee'] + 50000;
      }
    }
    if (startingPointId === IdHaiPhong && destinationId === IdProConCoDinhVu) {
      travelFeeData['OtherFee'] = 320000;
    }
    
    travelFeeData['TravelAllowance'] = fields.reduce((acc, field) => acc + travelFeeData[field], 0);
  }
}

export function calculateTruckingFee(params, truckingFee) {
  const TRUCKING_FEE_NORM_URL = '/standard/CalculateTransportFee';
  const DEFAULT_RETURN_VALUE = {
    RealTransportFeePrice: 0,
    ContractTransportFeePrice: 0,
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
    const { RealTransportFeePrice = 0, ContractTransportFeePrice = 0 } = truckingFeeData;
    // calculating trucking fee base on unit price and weight
    // calculate fee when consignment is bulk
    // and not driver plan include and not HasRelocatedNewDestination
    const truckingTypeIsBulk = truckingTypeId === utils.TRUCKING_TYPE?.BULK;
    const isTruckingPlanShot = driverPlanTypeId !== 2;
    const isLoadIsTrue = isLoad === true;
    // caculating transport fee by routes
    const isCalculateByWeightFollowByRoutes = calculateByWeight === 2;
    if (
      truckingTypeIsBulk &&
      isTruckingPlanShot &&
      !HasRelocatedNewDestination &&
      isLoadIsTrue &&
      isCalculateByWeightFollowByRoutes
    ) {
      const calculatingWeight = isDeliveryWeightCalculating ? deliveryWeight : receiveWeight;
      truckingFeeData.TruckingFee = RealTransportFeePrice * calculatingWeight;
      truckingFeeData.TruckingFeeContract = ContractTransportFeePrice * calculatingWeight;
    } else {
      truckingFeeData.TruckingFee = RealTransportFeePrice;
      truckingFeeData.TruckingFeeContract = ContractTransportFeePrice;
    }
  }
}
