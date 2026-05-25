import React from 'react';
import { numberOf } from 'commons/MathUtils';
import { getObject, getValue } from 'commons/SelectUtils';
import {
  getDistancePromise,
  getRelatedAddressId,
  getRouteNameFromListAddingFeeWithAllPoint,
  isNull,
  isNullOrEmpty
} from 'commons/utils';
import {
  CALCULATING_CATEGORY_NORMAL_TYPE_ID,
  CONSIGNMENT_TYPE_INPUT_IDS,
  GOOD_TYPE,
  TRUCKING_TYPE
} from 'const/common';
import moment from 'moment';
import { convertToNumber } from 'commons/formatedNumber';

// export function initRoutes(routeInfo) {
//   const {
//     startingPointId,
//     destinationId,
//     yardContainerAddressId,
//     startingPointRelatedId,
//     destinationRelatedId,
//     yardContainerRelatedId,
//     isConsignmentTypeInput,
//     packageQuantityPerVehicle,
//     ContainerReturnYardId
//   } = routeInfo;
//   const routes = [
//     {
//       Id: -1,
//       StartingPointId: startingPointId,
//       DestinationId: destinationId,
//       Distance: null,
//       IsLoad: isConsignmentTypeInput ? true : false,
//       StartingPointRelatedAddressId: startingPointRelatedId,
//       DestinationRelatedAddressId: destinationRelatedId,
//       DeliveryWeight: 0,
//       ReceiveWeight: 0,
//       PackageQuantity: packageQuantityPerVehicle
//     },
//     {
//       Id: 0,
//       StartingPointId: destinationId,
//       DestinationId: isConsignmentTypeInput ? ContainerReturnYardId : yardContainerAddressId,
//       Distance: null,
//       IsLoad: isConsignmentTypeInput ? false : true,
//       StartingPointRelatedAddressId: destinationRelatedId,
//       DestinationRelatedAddressId: yardContainerRelatedId,
//       DeliveryWeight: 0,
//       ReceiveWeight: 0,
//       PackageQuantity: packageQuantityPerVehicle
//     }
//   ];
//   return routes;
// }

export function getPointAddressById(id, allAddresses) {
  if (isNull(id)) return null;
  const address = allAddresses.find((el) => el.Id === numberOf(id));
  return address;
}

function findAddressId(address, field, getPointAddressByIdFunc) {
  const addressId = address?.Id ? address?.Id : address ?? null;
  const result = {
    [`${field}Id`]: addressId,
    [`${field}RelatedAddressId`]: getRelatedAddressId(getPointAddressByIdFunc(addressId)),
    [`${field}`]: address
  };
  return result;
}

function fillAddress(startPoint, endPoint, getPointAddressByIdFunc) {
  const route = {
    ...findAddressId(startPoint, 'StartingPoint', getPointAddressByIdFunc),
    ...findAddressId(endPoint, 'Destination', getPointAddressByIdFunc)
  };
  return route;
}

function findAddress(routesInfo) {
  let routes = [];
  let theFirstRoute = {};
  let theLastRoute = {};
  const { PortId, DestinationId, ContainerYard, ContainerReturnYard, isConsignmentTypeInput } = routesInfo;
  if (isConsignmentTypeInput) {
    theFirstRoute = fillAddress(PortId, DestinationId, routesInfo.getPointAddressByIdFunc);
    theLastRoute = fillAddress(DestinationId, ContainerReturnYard, routesInfo.getPointAddressByIdFunc);
  } else {
    theFirstRoute = fillAddress(ContainerYard, PortId, routesInfo.getPointAddressByIdFunc);
    theLastRoute = fillAddress(PortId, DestinationId, routesInfo.getPointAddressByIdFunc);
  }
  routes[0] = theFirstRoute;
  routes[1] = theLastRoute;
  return routes;
}

export function initRoutes(routeInfo) {
  const routesInitial = findAddress(routeInfo);
  const fieldAddress = [
    'StartingPointId',
    'DestinationId',
    'StartingPointRelatedAddressId',
    'DestinationRelatedAddressId',
    'StartingPoint',
    'Destination'
  ];
  const { packageQuantityPerVehicle, isConsignmentTypeInput } = routeInfo;

  let routes = [
    {
      IsLoad: isConsignmentTypeInput ? true : false
    },
    {
      IsLoad: isConsignmentTypeInput ? false : true
    }
  ];
  routes = routes.map((el, i) => {
    let point = {};
    const routeInitial = routesInitial[i];
    fieldAddress.forEach((add) => {
      point[add] = routeInitial[add];
    });
    return {
      ...el,
      Id: i === 0 ? -1 : 0,
      DeliveryWeight: 0,
      ReceiveWeight: 0,
      PackageQuantity: packageQuantityPerVehicle,
      ...point
    };
  });
  return routes;
}

function getValueLoop(truckingInfo, item, routes) {
  const {
    DeliveryDate,
    isSelectFromListCont,
    truckingTypeId,
    DeliveryReturnDate,
    Note,
    PortExportId,
    DispatchPersonnelId,
    GoodsReturningDate,
    Ton,
    PackingDate,
    ApplyDate
  } = truckingInfo;
  const { fullContCategoryId, Id = null, TripNumbers = null, SealNo = null } = item;
  const fullCont = {
    FullContCategoryId1: getValue(fullContCategoryId) ?? null,
    FullContCategoryId2: null,
    FullContSerialNo1: null,
    FullContSerialNo2: null
  };
  const mergeObj = !isSelectFromListCont && truckingTypeId === TRUCKING_TYPE.CONT ? fullCont : {};
  const obj = {
    TractorTrailerId: null,
    ContSerialNoId1: Id ?? null,
    ContSerialNoId2: null,
    DeliveryDate: DeliveryReturnDate,
    DepartureDate: DeliveryDate,
    GoodsTakingDate: PackingDate
      ? `${moment(ApplyDate).format('YYYY-MM-DD')}T${PackingDate}`
      : `${moment(ApplyDate).format('YYYY-MM-DD')}T${moment().format('LT')}`,
    GoodsReturningDate: GoodsReturningDate,
    TruckingDate: moment().format('YYYY-MM-DD'),
    EmployeeId: null,
    TransportCompanyId: null,
    DepartmentId: null,
    TripNumbers,
    routes: routes.map(route => ({
      ...route,
      Distance: convertToNumber(route.Distance)
    })),
    MoocId: null,
    SemiTrailer: null,
    AssistantDriverId: null,
    TruckingNote: Note,
    PortExportId: getValue(PortExportId),
    CalculatingCategoryId: truckingInfo?.CalculatingCategoryId ?? CALCULATING_CATEGORY_NORMAL_TYPE_ID,
    DispatchPersonnelId,
    ContSealNo1: SealNo,
    ContSealNo2: null,
    ReceiveWeight: Ton, // chỉnh sửa cho trung kiên ko nhân với 1000
    DeliveryWeight: Ton, // chỉnh sửa cho trung kiên ko nhân với 1000
    ...mergeObj
  };
  return obj;
}
function getPayloadTractorTrailers(truckingInfo, routes, truckings) {
  const {
    truckingTypeId,
    TruckingTripNumber,
    ConsignmentContainer,
    isImportContWhenConsignmentCreated,
    ConsignmentId,
    ContCategory
  } = truckingInfo;
  let results = [];
  const isHaveContArray = Array.isArray(truckings);
  if (isHaveContArray) {
    truckings.forEach((el) => {
      const obj = getValueLoop(truckingInfo, el, routes);
      results.push(obj);
    });
  } else {
    if (truckingTypeId === TRUCKING_TYPE.CONT) {
      let contCategory = ConsignmentContainer[0]?.ContCategoryId ?? null;
      if (ConsignmentId && !isImportContWhenConsignmentCreated) {
        contCategory = getValue(ContCategory);
      }
      for (let i = 0; i < TruckingTripNumber; i++) {
        const obj = getValueLoop(truckingInfo, { fullContCategoryId: contCategory }, routes);
        results.push(obj);
      }
    } else {
      for (let i = 0; i < TruckingTripNumber; i++) {
        const obj = getValueLoop(truckingInfo, { TripNumbers: 1 }, routes);
        results.push(obj);
      }
    }
  }
  return results;
}

function getPayload(truckingInfo, routes, truckingNumber) {
  const { ConsignmentId, IsContainerList, CalculateByWeight, GoodTypeId, truckingTypeId } = truckingInfo;
  return {
    ConsignmentId: getValue(ConsignmentId),
    TruckingTypeId: truckingTypeId,
    tractorTrailers: getPayloadTractorTrailers(truckingInfo, routes, truckingNumber),
    GoodTypeId,
    IsContainerList,
    CalculateByWeight,
    IsSplitRoute: truckingInfo?.IsSplitRoute
  };
}

export function getPayloadCreateTrackingPlan(truckingInfo, routes) {
  const { truckingTypeId, IsContainerList, TruckingTripNumber, DailyContainer } = truckingInfo;
  let truckingData = null;
  let isSelectFromListCont = false;
  if (truckingTypeId === TRUCKING_TYPE.CONT) {
    if (IsContainerList) {
      // hang nhap co so cont
      truckingData = DailyContainer;
      isSelectFromListCont = true;
    } else {
      // hang xuat chua co so cont
      truckingData = TruckingTripNumber;
    }
  } else {
    // theo so chuyen van chuyen
    truckingData = TruckingTripNumber;
  }
  return getPayload({ ...truckingInfo, isSelectFromListCont }, routes, truckingData);
}

export function createFormPayload(values, props) {
  const { consignments, customers } = props;
  const consignment = getObject(values.ConsignmentId, consignments);
  const customer = getObject(values.CustomerId, customers);
  const payload = {
    ...values,
    TruckingTripNumber: values.TruckingTripNumber ? numberOf(values.TruckingTripNumber) : 0,
    GoodTypeId: GOOD_TYPE.RETAIL_ODR_MNG,
    ConsignmentCode: consignment?.ConsignmentCode ?? null,
    PreConsignmentCode: customer?.PreConsignmentCode ?? null,
    Description: values.Note ?? '',
    GoodsReturningDate: values.GoodsReturningDate
      ? `${moment(values?.ApplyDate).format('YYYY-MM-DD')}T${values.GoodsReturningDate}`
      : null,
    PackingDate: values.PackingDate ? `${moment(values?.ApplyDate).format('YYYY-MM-DD')}T${values.PackingDate}` : null,
    EstimatedTruckingPlanStartDate: null,
    EstimatedTruckingPlanFinishDate: null,
    //convert string to number chieu cao,dai,rong
    Width: parseInt(values?.Width) ?? null,
    Height: parseInt(values?.Height) ?? null,
    Length: parseInt(values?.Length) ?? null,
    consignment
  };
  const NUMBER_FIELDS = ['TotalWeight', 'VehicleWeight', 'PackageQuantity', 'VehicleQuantity', 'TruckingTypeId', 'Ton'];
  NUMBER_FIELDS.forEach((field) => (payload[field] = numberOf(values[field])));
  const SELECT_FIELDS = [
    'CustomerId',
    'GoodsCategoryId',
    'ConsignmentId',
    'PortId',
    'DestinationId',
    'ContainerYard',
    'ShellCategoryId',
    'ConsignmentGoodsTypeId',
    'ContainerReturnYard',
    'PortExportId',
    'DispatchPersonnelId',
    'CalculateByWeight'
  ];
  SELECT_FIELDS.forEach((field) => (payload[field] = getValue(values[field])));
  payload.ConsignmentContainer = payload?.ConsignmentContainer?.map((item) => {
    return {
      ContCategoryId: getValue(item.ContCategoryId),
      ContQuantity: item.ContQuantity ? numberOf(item.ContQuantity) : null
    };
  });
  payload.DailyContainer = payload?.DailyContainer
    ? payload.DailyContainer.map((e) => {
        return { id: getValue(e) };
      })
    : [];
  return payload;
}

function getPayloadHasPlanInfoGroups(parentValues, childValue, props, paramsForGetRouteDetail) {
  const { consignments, customers } = props;
  const values = { ...parentValues, ...childValue };
  const { routesDetailForSaveDailyPlan, planIndex, isMultiplePoint } = paramsForGetRouteDetail;
  const routesDetailOfPlanCurrent = routesDetailForSaveDailyPlan.find((el) => el.index === planIndex)?.routes ?? [];
  const consignment = getObject(values.ConsignmentId, consignments);
  const customer = getObject(values.CustomerId, customers);
  const payload = {
    ...values,
    TruckingTripNumber: values.TruckingTripNumber ? numberOf(values.TruckingTripNumber) : 0,
    GoodTypeId: GOOD_TYPE.RETAIL_ODR_MNG,
    ConsignmentCode: consignment?.ConsignmentCode ?? null,
    PreConsignmentCode: customer?.PreConsignmentCode ?? null,
    Description: values.Note ?? '',
    PackingDate: values.PackingDate ? `${moment(values?.ApplyDate).format('YYYY-MM-DD')}T${values.PackingDate}` : null,
    GoodsTakingDate: values.GoodsTakingDate
      ? `${moment(values?.ApplyDate).format('YYYY-MM-DD')}T${values.GoodsTakingDate}`
      : null,
    GoodsReturningDate:
      values?.GoodsReturningDate && values?.ApplyDate
        ? `${moment(values?.ApplyDate).format('YYYY-MM-DD')}T${values?.GoodsReturningDate}`
        : moment().format('YYYY-MM-DD:HHmmss'),
    EstimatedTruckingPlanStartDate: null,
    EstimatedTruckingPlanFinishDate: null,
    ContCategoryId1: values?.ContCategory?.Id ?? null
  };
  const NUMBER_FIELDS = ['TotalWeight', 'VehicleWeight', 'PackageQuantity', 'VehicleQuantity', 'TruckingTypeId', 'Ton'];
  NUMBER_FIELDS.forEach((field) => (payload[field] = numberOf(values[field])));
  const SELECT_FIELDS = [
    'CustomerId',
    'GoodsCategoryId',
    'ConsignmentId',
    'PortId',
    'DestinationId',
    'ContainerYard',
    'ShellCategoryId',
    'ConsignmentGoodsTypeId',
    'ContainerReturnYard',
    'PortExportId',
    'DispatchPersonnelId'
  ];
  SELECT_FIELDS.forEach((field) => (payload[field] = getValue(values[field])));
  payload.ConsignmentContainer = payload?.ConsignmentContainer?.map((item) => {
    return {
      ContCategoryId: getValue(item.ContCategoryId),
      ContQuantity: item.ContQuantity ? numberOf(item.ContQuantity) : null
    };
  });
  payload.DailyContainer = payload?.DailyContainer
    ? payload.DailyContainer.map((e) => {
        return { id: getValue(e) };
      })
    : [];
  payload.MultiPointOfRoutes = isMultiplePoint ? JSON.stringify(routesDetailOfPlanCurrent) : '';
  //   payload.MultiPointOfRoutes = getRouteNameFromListAddingFeeWithAllPoint(routesDetailOfPlanCurrent);
  return payload;
}

export function createFormPayloadMultipleValues(values, props, params) {
  const { routesDetailForSaveDailyPlan, isCreateMultipleTrucking, tractorTrailers } = params;
  const { PlanInfoGroups } = values;
  let results = [];
  PlanInfoGroups.forEach((el, i) => {
    const paramsForGetRouteDetail = {
      routesDetailForSaveDailyPlan,
      planIndex: i,
      isMultiplePoint: el?.isMultiplePoint
    };
    const payload = getPayloadHasPlanInfoGroups(values, el, props, paramsForGetRouteDetail);
    results.push(payload);
  });

  return results;
}

//TODO: map lai dia chi cua ke hoach vc khi tao chuyen ket hop nhieu diem
const remapAddressDailyTransport = () => {};

export function initPointWhenChangeConsignment(isImportConsignment, consignment) {
  let points = {};
  const fieldUpdateInConsignment = [
    'PortId',
    'DestinationId',
    'PortExportId',
    'ContainerYard',
    'ContainerReturnYard',
    'Note'
  ];
  fieldUpdateInConsignment.forEach((el) => {
    points[el] = consignment?.[el] ?? null;
  });
  if (isImportConsignment) {
    points.ContainerYard = null;
  } else {
    points.ContainerReturnYard = null;
  }

  return points;
}

export const getAddressPoint = (item) => {
  const consignmentGoodTypeId = item?.Consignment?.ConsignmentGoodsTypeId ?? null;
  const isInputGoodType = CONSIGNMENT_TYPE_INPUT_IDS.includes(consignmentGoodTypeId);
  // const isInputGoodType = true;
  const { pickUpPoint, destination, depositePickup, depositeReturnPoint } = item;
  const startingPoint = isInputGoodType ? pickUpPoint : depositePickup;
  const destinationPoint = isInputGoodType ? destination : pickUpPoint;
  const lastPoint = isInputGoodType ? depositeReturnPoint : destination;
  const points = [startingPoint, destinationPoint, lastPoint];
  return points;
};

export const getPayloadUpdateContainer = (payload) => {
  if (isNullOrEmpty(payload)) return null;
  const containerUpdated = payload.filter((el) => el.isInput && !isNull(el?.ContSerialNo));
  return containerUpdated;
};

export const createBodyForCreateConsignment = (payload) => {
  const {
    BillBookingNo = null,
    CustomerId,
    ConsignmentGoodsTypeId,
    ConsignmentContainer = [],
    GoodsCategoryId,
    ApplyDate
  } = payload;
  const customerAbbr = CustomerId?.PreConsignmentCode ?? 'LO_HANG_LE';
  const consignment = customerAbbr + '_' + moment().format('DDMMYYYY_HHMMss');
  return {
    ConsignmentContainer: ConsignmentContainer?.map((el) => {
      return { ...el, ContQuantity: +el?.ContQuantity, ContCategoryId: getValue(el?.ContCategoryId) };
    }),
    ContainerYard: null,
    PortId: null,
    ExecutionCustomBranchId: null,
    TruckingTypeId: 2,
    DestinationId: null,
    DemurrageDeadline: null,
    ContainerReturnDeadline: null,
    StorageDeadline: null,
    CustomClearanceDate: null,
    QuarantineDate: null,
    QualityCheckDate: null,
    ReceivingDODate: null,
    RecievingResultDate: null,
    CustomsDeclarationDate: null,
    PaymentExpirationDate: null,
    CutOffDate: null,
    CustomsDeclarationNo: null,
    AreaId: 1,
    TotalWeight: 0,
    VehicleWeight: 0,
    VehicleQuantity: 0,
    PackageQuantity: 0,
    Length: 0,
    Width: 0,
    Height: 0,
    CompensationPrice: null,
    AcceptableWastageWeight: null,
    IsDeliveryWeightCalculating: false,
    SeaTransportDate: null,
    SeaRoute: null,
    GoodId: null,
    GoodsCategoryId: getValue(GoodsCategoryId),
    CustomerId: getValue(CustomerId),
    ConsignmentCode: consignment,
    GoodTypeId: 2,
    IsContBulk: false,
    ShippingLineId: null,
    SeaRouteId: null,
    ConsignmentStatusId: 6,
    Vat: null,
    ConsignmentGoodsTypeId: getValue(ConsignmentGoodsTypeId),
    WastageRate: null,
    BillBookingNo,
    ApplyDate: ApplyDate ? `${moment(ApplyDate).format('YYYY-MM-DD')}T00:00:00` : null
  };
};

export const getContainerTitle = (item) => {
  if (isNullOrEmpty(item)) return 'CONT NO ?';
  const contSerialNo = item?.ContSerialNo ?? null;
  const contCategory = item?.ContCategory?.Abbr ?? null;
  if (contSerialNo) return contSerialNo;
  const containerString = `${!isNullOrEmpty(contSerialNo) ? contSerialNo : 'CONT NO ?'} ( ${contCategory ?? '?'} )`;

  return containerString;
};

export const initialDefaultRoute = (params) => {
  const {
    PortId,
    DestinationId,
    ContainerYard,
    ContainerReturnYard,
    consignmentGoodsTypeId,
    packageQuantityPerVehicle,
    allAddresses
  } = params;
  const routesInfo = {
    PortId,
    DestinationId,
    ContainerYard,
    ContainerReturnYard,
    isConsignmentTypeInput: CONSIGNMENT_TYPE_INPUT_IDS.includes(consignmentGoodsTypeId),
    packageQuantityPerVehicle,
    getPointAddressByIdFunc: (id) => getPointAddressById(id, allAddresses)
  };
  const routes = initRoutes(routesInfo);
  return routes;
};

const mapRouteWithPromiseData = async (routes) => {
  return getDistancePromise(routes).then((res) => {
    return res;
  });
};

export const initRouteDetail = async (props) => {
  if (isNullOrEmpty(props?.formValues)) return [];
  const { formValues, address } = props;
  const { PortId, DestinationId, ContainerYard, ContainerReturnYard, ConsignmentGoodsTypeId, ConsignmentId } =
    formValues;
  const consignmentGoodsTypeId = ConsignmentGoodsTypeId?.Id
    ? ConsignmentGoodsTypeId?.Id
    : ConsignmentGoodsTypeId ?? null;
  const totalWeight = ConsignmentId?.TotalWeight ?? 0;
  const packageQuantity = ConsignmentId?.PackageQuantity ?? 0;
  const packageQuantityPerVehicle = totalWeight && packageQuantity ? totalWeight / packageQuantity : 0;
  const paramForGetDefaultRoute = {
    PortId,
    DestinationId,
    ContainerYard,
    ContainerReturnYard,
    consignmentGoodsTypeId,
    packageQuantityPerVehicle,
    allAddresses: address
  };
  const routes = initialDefaultRoute(paramForGetDefaultRoute);
  const routeMappedInfo = await mapRouteWithPromiseData(routes);
  return routeMappedInfo;
};

export function getMultiplePointOfRoutes(routes, pointOfPlan, isGetPoint) {
  if (!isGetPoint) return `<span>${pointOfPlan ?? ''}</span>`;
  if (isNullOrEmpty(routes)) {
    if (pointOfPlan) {
      return `<span>${pointOfPlan}</span>`;
    } else {
      return `<span></span>`;
    }
  }

  const routesArr = JSON.parse(routes);
  let points = [];
  routesArr.forEach((el, i) => {
    if (i !== 0 && i !== routesArr?.length - 1) {
      const point = el?.Destination?.Address ?? 'CXD';
      points.push(point);
    }
  });
  if (pointOfPlan) {
    const pointIndexExisted = points.findIndex((el) => el === pointOfPlan);
    if (pointIndexExisted < 0) {
      points = [pointOfPlan, ...points];
    }
  }
  const mappingPointWithConventionStx = points.map((el, i) => `<span key=${el}>${el}</span>`);
  return mappingPointWithConventionStx.join('<br/>');
}

export function getMultiplePointOfRoutesText(routes, pointOfPlan, isGetPoint) {
  if (!isGetPoint) return pointOfPlan ?? '';
  if (isNullOrEmpty(routes)) {
    if (pointOfPlan) {
      return pointOfPlan;
    } else {
      return ``;
    }
  }

  const routesArr = JSON.parse(routes);
  let points = [];
  routesArr.forEach((el, i) => {
    if (i !== 0 && i !== routesArr?.length - 1) {
      const point = el?.Destination?.Address ?? 'CXD';
      points.push(point);
    }
  });
  if (pointOfPlan) {
    const pointIndexExisted = points.findIndex((el) => el === pointOfPlan);
    if (pointIndexExisted < 0) {
      points = [pointOfPlan, ...points];
    }
  }
  const mappingPointWithConventionStx = points.map((el, i) => el);
  return mappingPointWithConventionStx.join('\n');
}

const initRouteForCreateMultiTrucking = (routes) => {
  console.log('🚀 ~ file: utils.js:576 ~ initRouteForCreateMultiTrucking ~ routes:', routes);
  let routesMapping = [];
  const itemRouteEmpty = {
    DeliveryWeight: null,
    Destination: null,
    DestinationId: null,
    DestinationRelatedAddressId: null,
    Distance: null,
    Id: null,
    IsLoad: null,
    PackageQuantity: null,
    ReceiveWeight: null,
    StartingPoint: null,
    StartingPointId: null,
    StartingPointRelatedAddressId: null
  };
  routes.forEach((el, index) => {
    if (index === 0) {
      routesMapping.push([el, itemRouteEmpty]);
    } else {
      routesMapping.push([itemRouteEmpty, el]);
    }
  });
  return routesMapping;
};

export const getPayloadCreateMultiTrucking = (payload) => {
  const result = payload?.map((el) => {
    const { tractorTrailers } = el;
    let newTractorTrailers = [];
    const routes = tractorTrailers.map((el) => el.routes);

    routes.forEach((route, index) => {
      const newRouteList = initRouteForCreateMultiTrucking(route);
      newTractorTrailers.push({ ...tractorTrailers[index], routes: newRouteList[0] });
      newTractorTrailers.push({ ...tractorTrailers[index], routes: newRouteList[1] });
    });

    return { ...el, tractorTrailers: newTractorTrailers };
  });
  return result;
};

export const getTotalWeightInput = (formData) => {
  const {
    ConsignmentId,
    PlanInfoGroups = [],
    Ton = 0,
    TonOldValue = 0,
    Id = null,
    TruckingTripNumber = 0,
    OldTruckingTripNumber = 0
  } = formData;

  const totalWeightOfConsignment = ConsignmentId?.TotalWeight ?? 0;
  const totalTonInputtedOfPlans = PlanInfoGroups?.reduce((pre, next) => {
    const ton = numberOf((next?.Ton ?? 0) * 1000);
    const truckingNumber = numberOf(next?.TruckingTripNumber ?? 0);
    return pre + ton * truckingNumber;
  }, 0);

  //TODO: weight tang them khi edit KLVC
  const totalWeightEdit = numberOf(Ton) * numberOf(TruckingTripNumber) - TonOldValue * numberOf(TruckingTripNumber);
  const totalTonInputted = !isNullOrEmpty(Id) ? totalWeightEdit : totalTonInputtedOfPlans;
  const totalWeight = totalWeightOfConsignment + totalTonInputted;
  const pushWeight = totalWeight - totalWeightOfConsignment;
  const isMinusTruckingNumber = OldTruckingTripNumber > numberOf(TruckingTripNumber);
  return { totalWeightOfConsignment, totalWeight, totalTonInputted, pushWeight, isMinusTruckingNumber };
};
