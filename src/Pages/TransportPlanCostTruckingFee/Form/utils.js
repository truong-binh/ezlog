import { numberOf } from 'commons/MathUtils';
import { getValue } from 'commons/SelectUtils';
import { checkObjectSubmit, getModeSettings, isNull, isNullOrEmpty } from 'commons/utils';
import {
  CALCULATE_OIL_NORM_MODE,
  DRIVER_PLAN_TYPE,
  GROUP_SETTING_INFOS,
  TRUCKING_FEE_BY_WEIGHT,
  TRUCKING_TYPE
} from 'const/common';

function calculateFee(isDeliveryWeightCalculating, item, prices) {
  const deliveryWeightWith97PerCentWeight = Math.round(((item?.ReceiveWeight * 97) / 100) * 100) / 100;
  const deliveryWeightValue =
    item.CalculateByWeight === TRUCKING_FEE_BY_WEIGHT.BY_97_PERCENT_WEIGHT
      ? deliveryWeightWith97PerCentWeight
      : item?.DeliveryWeight;

  const fees = isDeliveryWeightCalculating ? prices * deliveryWeightValue : prices * item.ReceiveWeight;
  return fees;
}

function mapAddingFees(routes, items) {
  //TODO: check calculate by weight CalculateByWeight
  const calculateFollowByWeight = [
    TRUCKING_FEE_BY_WEIGHT.BY_WEIGHT,
    TRUCKING_FEE_BY_WEIGHT.BY_97_PERCENT_WEIGHT
  ].includes(items.CalculateByWeight);
  const results = routes.map((el, i) => {
    const truckingTypeIsBulk = items?.Consignment?.TruckingTypeId === TRUCKING_TYPE.BULK;
    const driverPlanTypeIsInCludingCost = items.DriverPlanTypeId === DRIVER_PLAN_TYPE.INCLUDING_COST;
    const realTransportFeePrice = numberOf(el.RealTransportFeePrice);
    const contractTransportFeePrice = numberOf(el.ContractTransportFeePrice);
    const check = truckingTypeIsBulk && !driverPlanTypeIsInCludingCost;

    if (check && calculateFollowByWeight) {
      const isDeliveryWeightCalculating = items.IsDeliveryWeightCalculating;
      const lastIndex = routes.length - 1;
      //TODO: chuyển điểm là chuyến ở giữa => thành tiền = đơn giá
      if (i === 0 || i === lastIndex) {
        const truckingFee = calculateFee(isDeliveryWeightCalculating, items, realTransportFeePrice);
        const truckingFeeContract = calculateFee(isDeliveryWeightCalculating, items, contractTransportFeePrice);

        return {
          ...el,
          TruckingFee: truckingFee,
          TruckingFeeContract: truckingFeeContract
        };
      } else {
        return el;
      }
    }
    return el;
  });

  return results;
}

export const preSubmitTransportPlanCost = (payload, fieldName) => {
  const actionPayload = {
    ...payload,
    DefaultRoute: mapAddingFees(payload.ListAddingFee, payload),
    LossWeight: payload.DeliveryWeight - payload.ReceiveWeight,
    TruckingNote: payload.Note
  };

  return actionPayload;
};

export const preSubmitDetailTransportCost = (payload, itemParent, fieldName, props) => {
  let submitData = { ...payload };
  const TruckingType = itemParent?.Consignment?.TruckingTypeId;
  const GoodTypeId = itemParent?.Consignment?.GoodTypeId;
  const CustomerId = itemParent?.Consignment?.CustomerId;
  const GoodCategoryId = itemParent?.Consignment?.GoodCategory?.Id;
  const { IsDeliveryWeightCalculating, DeliveryWeight, ReceiveWeight } = itemParent;
  submitData.truckingFeeID = itemParent.Id;
  submitData.GoodTypeId = GoodTypeId || null;
  submitData.CustomerId = CustomerId | null;
  submitData.GoodsCategoryId = GoodCategoryId || null;

  let listTransportFeeContCategory = [];
  const transportFeeContCategory1 = itemParent?.ContSerialNo1?.ContCategoryId || null;
  const transportFeeContCategory2 = itemParent?.ContSerialNo2?.ContCategoryId || null;
  if (transportFeeContCategory1) {
    listTransportFeeContCategory.push({
      ContCategoryId: transportFeeContCategory1
    });
  }
  if (transportFeeContCategory2) {
    listTransportFeeContCategory.push({
      ContCategoryId: transportFeeContCategory2
    });
  }
  submitData.ListTransportFeeContCategory = listTransportFeeContCategory;

  let listTravelFeeContUnit = [];
  const unitId1 = itemParent?.ContSerialNo1?.ContCategory?.UnitId || null;
  const unitId2 = itemParent?.ContSerialNo2?.ContCategory?.UnitId || null;
  if (unitId1) {
    listTravelFeeContUnit.push({
      ContUnitId: unitId1
    });
  }
  if (unitId2) {
    listTravelFeeContUnit.push({
      ContUnitId: unitId2
    });
  }
  submitData.ListTravelFeeContUnit = listTravelFeeContUnit;
  submitData.TruckingTypeId = TruckingType || null;
  if (TravelAllowanceChange.includes(fieldName)) {
    submitData.TravelAllowance = TravelAllowanceChange.reduce((sum, item) => sum + submitData[item], 0);
  }
  if (fieldName === 'OilNorm') {
    //TODO: check calculate norm mode
    const calculateOilNormMode = getModeSettings(
      props.allSettingInfos,
      GROUP_SETTING_INFOS.Calculate_oil_norm.GroupId,
      GROUP_SETTING_INFOS.Calculate_oil_norm.Name
    );
    const calculateOilNormByRoute = calculateOilNormMode === CALCULATE_OIL_NORM_MODE.ByRoute;
    // console.log('log', calculateOilNormMode, calculateOilNormByRoute, itemParent.DriverPlanTypeId);

    submitData.StandardOil =
      itemParent.DriverPlanTypeId !== DRIVER_PLAN_AND_COST_TYPE && !calculateOilNormByRoute
        ? submitData.Distance * submitData.OilNorm
        : submitData.OilNorm;
  }
  const FeeChange = FeesChange.find(
    (item) =>
      item.priceName === fieldName ||
      (item?.extendMoney && item.extendMoney.some((item) => item.fieldName === fieldName))
  );
  const isBulkAndNotForwardNotDriverPlanCost =
    FeeChange &&
    TruckingType === 1 &&
    itemParent.DriverPlanTypeId !== DRIVER_PLAN_AND_COST_TYPE &&
    !submitData.isForward;

  //TODO: check calculate by weight CalculateByWeight
  // tính theo khối lượng chở hoặc Theo 97% khối lượng chở
  const calculateFollowByWeight =
    itemParent.CalculateByWeight === TRUCKING_FEE_BY_WEIGHT.BY_WEIGHT ||
    itemParent.CalculateByWeight === TRUCKING_FEE_BY_WEIGHT.BY_97_PERCENT_WEIGHT;
  //   if (isBulkAndNotForwardNotDriverPlanCost && calculateFollowByWeight) {
  //TODO: 15/05/2023 Chinhnv: Loại dieu kien de tinh cvc theo kh cho khong quan tam den HTVC
  if (calculateFollowByWeight) {
    FeesChange.forEach((item) => {
      const isPriceChange = item.priceName === fieldName;
      const unitPrice = isPriceChange ? submitData[fieldName] : submitData[item.priceName];
      const deliveryWeightWith97PerCentWeight = Math.round(((ReceiveWeight * 97) / 100) * 100) / 100;
      const deliveryWeightValue =
        itemParent.CalculateByWeight === TRUCKING_FEE_BY_WEIGHT.BY_97_PERCENT_WEIGHT
          ? deliveryWeightWith97PerCentWeight
          : DeliveryWeight;
      let feePreApplyExtendMoney = IsDeliveryWeightCalculating
        ? unitPrice * deliveryWeightValue
        : unitPrice * ReceiveWeight;
      feePreApplyExtendMoney = Math.round(feePreApplyExtendMoney);
      const extendMoney = item?.extendMoney
        ? item.extendMoney.reduce(
          (sum, fee) => sum + (fee?.func ? fee.func(payload[fee.fieldName]) : payload[fee.fieldName] || 0),
          0
        )
        : 0;
      const feeApplyExtendMoney = feePreApplyExtendMoney + extendMoney;
      submitData[item.feeName] = feeApplyExtendMoney;
    });
  } else if (FeeChange) {
    FeesChange.forEach((item) => {
      const isPriceChange = item.priceName === fieldName;
      const unitPrice = isPriceChange ? submitData[fieldName] : submitData[item.priceName];
      const extendMoney = item?.extendMoney
        ? item.extendMoney.reduce(
          (sum, fee) => sum + (fee?.func ? fee.func(payload[fee.fieldName]) : payload[fee.fieldName] || 0),
          0
        )
        : 0;
      const feeApplyExtendMoney = unitPrice + extendMoney;
      submitData[item.feeName] = feeApplyExtendMoney;
    });
  }
  return submitData;
};

export const TravelAllowanceChange = ['TicketFee', 'MealAllowance', 'LawFee', 'TyreFee', 'OtherFee'];
const FeesChange = [
  {
    priceName: 'RentedBulkUnitPrice',
    feeName: 'RentedTruckingFee',
    extendMoney: [{ fieldName: 'RentedIncurredFee' }]
  },
  {
    priceName: 'RealTransportFeePrice',
    // extendMoney: [{ fieldName: 'DiscountMoney', func: getNegative }, { fieldName: 'IncurredTruckingFee' }],
    extendMoney: [{ fieldName: 'DiscountMoney', func: getNegative }],
    feeName: 'TruckingFee'
  },
  {
    priceName: 'ContractTransportFeePrice',
    feeName: 'TruckingFeeContract'
  }
];

function getNegative(value) {
  return -value;
}

export const DRIVER_PLAN_AND_COST_TYPE = 2;

export function getRoutesHasFee(routes) {
  if (isNullOrEmpty(routes)) return [];
  const feeFields = [
    'ContractTransportFeePrice',
    'TicketFee',
    'MealAllowance',
    'LawFee',
    'TyreFee',
    'OtherFee',
    'RealTransportFeePrice',
    'RentedBulkUnitPrice'
  ];
  let results = [];
  routes
    .map((route, i) => {
      return { ...route, index: i };
    })
    .forEach((el) => {
      const fieldValues = feeFields.map((fee) => {
        return el[fee];
      });
      const isRouteHasFee = fieldValues.some((bool) => {
        return bool;
      });
      if (isRouteHasFee) {
        results.push(el);
      }
    });
  return extractRouteWithRelatedRoute(results);
}

export function extractRouteWithRelatedRoute(routes) {
  if (isNullOrEmpty(routes)) return [];
  const results = routes.map((el) => {
    const destinationRelatedAddressId = el?.Destination?.RelatedAddressId ?? null;
    const startingPointRelatedAddressId = el?.StartingPoint?.RelatedAddressId ?? null;
    const destinationAddress = el?.Destination?.Address ?? '';
    const startingPointAddress = el?.StartingPoint?.Address ?? '';
    const routeName = startingPointAddress + '-' + destinationAddress;
    return {
      ...el,
      routeName,
      destinationRelatedAddressId,
      startingPointRelatedAddressId
    };
  });
  return results;
}

export const data = [{ routes: [], relatedRouteL: [], norm: [], item: {} }];

export const CONVERT_FIELDS_SUBMIT = {
  // StartingPointId: 'Route',
  // DestinationId: 'Route',
  IsLoad: 'IsLoadStandardOil',
  Distance: 'Distance',
  TractorTrailerId: 'Car',
  ListTransportFeeContCategory: 'UnitContType',
  TruckingTypeId: 'TruckingType',
  GoodsCategoryId: 'GoodType',
  CustomerId: 'Customer',
  Weight: 'Weight',
  WeightPerPackage: 'WeightPerPackage',
  Length: 'Length',
  Width: 'Width',
  Height: 'Height',
  MoocId: 'MoocType',
  PortId: 'Port',
  VehicleCategoryId: 'VehicleCategoryId',
  CalculatingCategoryId: 'CalculatingCategoryId'
};

export const FIELDS_SUBMIT_REQUIRED_MESSAGE = {
  // StartingPointId: 'Route',
  // DestinationId: 'Route',
  IsLoad: 'Không tải / Có tải ?',
  Distance: 'Khoảng cách',
  TractorTrailerId: 'Số xe',
  ListTransportFeeContCategory: 'Loại Cont',
  TruckingTypeId: 'Hình thức vận chuyển',
  GoodsCategoryId: 'Loại hàng',
  CustomerId: 'Khách hàng',
  Weight: 'Khối lượng',
  WeightPerPackage: 'Trọng lượng theo kiện',
  Length: 'Chiều dài',
  Width: 'Chiều rộng',
  Height: 'Chiều cao',
  MoocId: 'Loại mooc',
  PortId: 'Cảng',
  VehicleCategoryId: 'Loại xe'
};
export function getColumnsRequiredFomular(columns) {
  if (isNullOrEmpty([columns])) return [];
  let columnsArray = [];
  Object.keys(columns).forEach((column) => columnsArray.push(columns[column]));
  const results = getColumnsRequired(columnsArray);
  let mapFields = [];
  if (results.length > 0) {
    Object.keys(CONVERT_FIELDS_SUBMIT).forEach((field) => {
      const findFieldInSetting = results.find((el) => el.ColumnName === CONVERT_FIELDS_SUBMIT[field]);
      if (findFieldInSetting) {
        const element = { ...findFieldInSetting, FieldValue: field };
        mapFields.push(element);
      }
    });
  }
  return mapFields;
}

export function getColumnsRequired(columns) {
  if (isNullOrEmpty(columns)) return [];
  const results = columns.filter((el) => {
    return el.RequirementValue;
  });
  return results;
}

export function convertSubmitDataCommons(payload, routesExistedTransportFee) {
  let ListTransportFeeContCategory = [];
  const routeCreateWithTransportFee = initRouteNameCalculateTransportFee(payload, routesExistedTransportFee);
  const routeCreateWithTravelFee = [];
  const contCategory1 = payload?.ContSerialNo1?.ContCategoryId ?? null;
  const contCategory2 = payload?.ContSerialNo2?.ContCategoryId ?? null;
  const fullContCategoryId1 = payload?.FullContCategoryId1 ?? null;
  const fullContCategoryId2 = payload?.FullContCategoryId2 ?? null;
  const contCategoryUnit1 = payload?.ContSerialNo1?.ContCategory?.UnitId ?? null;
  const contCategoryUnit2 = payload?.ContSerialNo2?.ContCategory?.UnitId ?? null;
  if (contCategory1 || fullContCategoryId1) {
    ListTransportFeeContCategory.push({
      ContCategoryId: contCategory1 ?? fullContCategoryId1,
      ContUnitId: contCategoryUnit1
    });
  }
  if (contCategory2 || fullContCategoryId2) {
    ListTransportFeeContCategory.push({
      ContCategoryId: contCategory2 ?? fullContCategoryId2,
      ContUnitId: contCategoryUnit2
    });
  }
  const truckingTypeId = checkObjectSubmit(payload?.Consignment?.TruckingTypeId ?? null);
  const data = {
    Id: payload.Id ? payload.Id : null,
    TractorTrailerId: checkObjectSubmit(payload.TractorTrailerId),
    RouteId: null,
    StartingPointId: payload.StartingPointValue ? getValue(payload.StartingPointValue) : null,
    DestinationId: payload.DestinationValue ? getValue(payload.DestinationValue) : null,
    IsLoad: payload?.RouteName?.IsLoad,
    MoocId: checkObjectSubmit(payload.TransformedSemiTrailerCategoryId),
    PortId: checkObjectSubmit(payload?.Consignment?.PortId ?? null),
    GoodsCategoryId: checkObjectSubmit(payload?.Consignment?.GoodsCategoryId ?? null),
    TruckingTypeId: checkObjectSubmit(payload?.Consignment?.TruckingTypeId ?? null),
    Formula: null,
    Note: '',
    IsUseCondition: false,
    Height: null,
    Width: null,
    Length: null,
    Weight: null,
    WeightPerPackage: null,
    Distance: null,
    ListTransportFeeContCategory: truckingTypeId === TRUCKING_TYPE.CONT ? ListTransportFeeContCategory : [],
    CustomerId: checkObjectSubmit(payload?.Consignment?.CustomerId ?? null),
    RouteCreateWithTransportFee: routeCreateWithTransportFee,
    RouteCreateWithTravelFee: routeCreateWithTravelFee,
    DistanceForCreateRoute: payload?.RouteName?.Distance ?? 0,
    VehicleCategoryId: payload?.TractorTrailer?.VehicleCategoryId ?? null,
    CalculatingCategoryId: payload?.CalculatingCategoryId ?? null
  };
  return data;
}
const fieldsPayloadRequired = [
  'Id',
  'DistanceForCreateRoute',
  'RouteNameForCreateRoute',
  'IsUseCondition',
  'Formula',
  'Note',
  'RouteId',
  'StartingPointId',
  'DestinationId'
];

export function parseBodyByFomular(columns, payload) {
  if (isNull(payload)) return {};
  let results = { ...payload };
  const columnsFomular = columns.map((el) => el.ColumnName);
  Object.keys(payload).map((el, i) => {
    const isValueColumnsFomular = columnsFomular.find((columns) => columns === CONVERT_FIELDS_SUBMIT[el]);
    if (!isValueColumnsFomular) {
      const isRequiredField = fieldsPayloadRequired.includes(el);
      if (isRequiredField) {
        results[el] = results[el] ?? null;
      } else {
        const values = el === 'ListTransportFeeContCategory' ? [] : null;
        results[el] = values;
      }
    }
  });

  return results;
}

function getPointOfRouteNamePayload(route, point) {
  if (!route) return { Address: '' };
  const pointOfRoute = route[point] ?? null;
  if (pointOfRoute) {
    const relatedAddressId = pointOfRoute?.RelatedAddressId ?? null;
    if (relatedAddressId) {
      return { Address: pointOfRoute?.RelatedAddress ?? '' };
    } else {
      return { Address: pointOfRoute?.Address ?? '' };
    }
  } else {
    return { Address: '' };
  }
}
export function getRouteNameForCreateRoute(payload) {
  const { StartingPointValue, DestinationValue, RouteName } = payload;
  const typeStartingPointValue = typeof StartingPointValue;
  const typeDestinationValue = typeof DestinationValue;
  const startingPointIsObject = typeStartingPointValue === 'object';
  const destinationIsObject = typeDestinationValue === 'object';
  const startingPoint = startingPointIsObject
    ? StartingPointValue
    : getPointOfRouteNamePayload(RouteName, 'StartingPoint');
  const destination = destinationIsObject ? DestinationValue : getPointOfRouteNamePayload(RouteName, 'Destination');
  const destinationAddress = destination?.Address ?? '';
  const startingPointAddress = startingPoint?.Address ?? '';
  const routeName = startingPointAddress + '-' + destinationAddress;
  return routeName;
}

export function checkExistFieldValueInFormulaSettings(payload, settings) {
  if (isNullOrEmpty(settings)) return [];
  const fieldValues = settings.map((el) => {
    return el.FieldValue;
  });
  const submitDataCommons = convertSubmitDataCommons(payload);
  // console.log('checkExistFieldValueInFormulaSettings', submitDataCommons, fieldValues);
  const error = [];
  fieldValues.forEach((el, i) => {
    const valueInPayloads = submitDataCommons[el];
    if (!valueInPayloads) {
      error.push(el);
    }
  });
  return showMessageRequiredField(error);
}

export function showMessageRequiredField(errors) {
  if (isNullOrEmpty(errors)) return [];
  const result = errors.map((el) => {
    return {
      field: el,
      message: FIELDS_SUBMIT_REQUIRED_MESSAGE[el]
    };
  });
  return result;
}

export function getRoutePointCalculateTransportFee(payload) {
  const { StartingPointValue, indexRouteSelected, ListAddingFee } = payload;
  const routeSelected = ListAddingFee ? ListAddingFee[indexRouteSelected] : {};
  const { Destination } = routeSelected;
  const startingPointValue = getValue(StartingPointValue);
  const destinationValue = Destination?.RelatedAddressId ?? Destination?.Id ?? null;
  const point = { startingPointValue, destinationValue };
  return point;
}

export function getRoutePointCalculateTravelFee(payload) {
  const { StartingPointValue, DestinationValue } = payload;
  const startingPointValue = getValue(StartingPointValue);
  const destinationValue = getValue(DestinationValue);
  const point = { startingPointValue, destinationValue };
  return point;
}

function getPointName(obj) {
  return obj?.Address ?? '';
}

function getRelatedPointName(obj) {
  return obj?.RelatedAddress ?? '';
}

function setRouteName(start, end) {
  // console.log('setRouteName', start, end);
  const routeName = start + ' - ' + end;
  return routeName;
}

function getAddressWithTypeObject(objCheck, obj) {
  if (typeof objCheck === 'object') {
    return getPointName(objCheck);
  }
  return getRelatedPointName(obj);
}

export function initRouteNameCalculateTransportFee(payload, isExistedRoute) {
  if (isExistedRoute) return '';
  const { StartingPointValue, ListAddingFee, indexRouteSelected } = payload;
  const routeSelected = ListAddingFee ? ListAddingFee[indexRouteSelected] : {};
  const { StartingPoint, Destination } = routeSelected ?? {};
  const route = setRouteName(getAddressWithTypeObject(StartingPointValue, StartingPoint), getPointName(Destination));
  // console.log('initRouteNameCalculateTransportFee', route);
  return route;
}
export function initRouteNameCalculateTravelFee(payload, isExistedRoute) {
  if (isExistedRoute) return '';
  const { StartingPointValue, DestinationValue, indexRouteSelected, ListAddingFee } = payload;
  const routeSelected = ListAddingFee ? ListAddingFee[indexRouteSelected] : {};
  const { StartingPoint, Destination } = routeSelected ?? {};
  const route = setRouteName(
    getAddressWithTypeObject(StartingPointValue, StartingPoint),
    getAddressWithTypeObject(DestinationValue, Destination)
  );
  // console.log('initRouteNameCalculateTravelFee', route);

  return route;
}

export function getPayloadCreateRoute(payload) {
  const { StartingPointId, DestinationId, RouteNameForCreateRoute, DistanceForCreateRoute } = payload;
  const payloadSubmitRoute = {
    RouteName: RouteNameForCreateRoute,
    StartingPointId,
    DestinationId,
    Distance: DistanceForCreateRoute
  };
  return payloadSubmitRoute;
}
