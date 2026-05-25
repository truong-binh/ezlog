import { composeDriverName, getRoute } from 'commons/utils';
import {
  SCHEDULER_COLOR_TRUCKING_TYPE_IS_CONT,
  SCHEDULER_COLOR_TRUCKING_TYPE_IS_KIEN,
  SCHEDULER_COLOR_TRUCKING_TYPE_IS_ROI,
  TRUCKING_TYPE_ID_IS_CONT,
  TRUCKING_TYPE_ID_IS_HANG_KIEN,
  TRUCKING_TYPE_ID_IS_NOT_CONT
} from 'const/common';
import moment from 'moment';

export function findTruckingItemByCar(data, type) {
  let result = [];
  if (data && data.length === 0) return [];
  if (type) {
    result = data.filter((el) => {
      return el.carId;
    });
  } else {
    result = data.filter((el) => {
      return !el.carId;
    });
  }
  return result;
}

function getStarAndEndDate(date, type, startDate, endDate) {
  if (type === 'end') {
    if (!date) {
      const result = startDate?.split('T');
      return (result?.length ? result[0] : '') + ' 24:00:00';
    } else {
      const time = date?.split('T');
      return time[0] + ' 24:00:00';
    }
  } else {
    if (!date) {
      const result = endDate?.split('T');
      return (result?.length ? result[0] : '') + ' 00:00:00';
    }
    return decodeTime(date);
  }
}

function decodeTime(times) {
  const result = times.split('T');
  return result[0] + ' ' + result[1];
}

export function mapDataInputForSchedulerDriverPlan(data) {
  if (data && data.length === 0) return [];
  const result = data.map((item, i) => {
    const plateNo = item?.TractorTrailer?.PlateNo ?? '';
    const prePlateNo = item?.TractorTrailer?.PrePlateNo ?? '';
    const startedDate = getStarAndEndDate(item.DepartureDate, 'start', item.DepartureDate, item.DeliveryDate);
    return {
      plateNo,
      carId: item.TractorTrailerId,
      car: prePlateNo + '-' + plateNo,
      consignmentCode: item.Consignment.ConsignmentCode,
      startDate: startedDate,
      endDate: getStarAndEndDate(item.DeliveryDate, 'end', item.DepartureDate),
      consignmentId: item.ConsignmentId,
      truckingTypeId: item.Consignment.TruckingTypeId,
      customer: item?.Consignment?.Customer?.CustomerName ?? '',
      DriverPlanCode: item?.DriverPlanCode ?? '', //mã chuyến
      CalculateCategory: item?.CaculatingCategory?.Name ?? '', //hình thức vận chuyển
      customerTxt: item?.Consignment?.Customer?.CustomerName ?? '', //khách hàng,
      Route: getRoute(item?.Routes, {
        consignmentGoodTypeId: item?.ConsignmentGoodsType?.Id
      }), //tuyến đường
      driverTxt: composeDriverName(item?.TractorTrailer?.Driver) ?? '', //lái xe,
      departureDateTxt: item?.DepartureDate ? moment(item.DepartureDate).format('DD/MM/YYYY hh:mm:ss') : '' //ngày giờ đi
    };
  });

  const dataHasCar = findTruckingItemByCar(result, true);
  return dataHasCar;
}

export function getResourcesDataScheduler(inputs) {
  if (inputs && inputs.length === 0) return [];
  const cars = inputs.map((el, i) => {
    const plateNo = el?.PlateNo ?? '';
    const prePlateNo = el?.PrePlateNo ?? '';
    const car = prePlateNo + '-' + plateNo;
    // const department = el?.Department?.Abbr ? el.Department.Abbr : null;
    // const carAndDepartment = car + '-' + department;
    return {
      id: el.Id ? el.Id + '' : `car_${i}`,
      name: car ? car : '-'
    };
  });

  // const uniqueItems = Array.from(new Set(cars.map((el) => el.id))).map((item) => {
  //   return cars.find((el) => el.id === item);
  // });
  return cars;
}

function setBackgroundEventByTruckingType(truckingType) {
  switch (truckingType) {
    case TRUCKING_TYPE_ID_IS_NOT_CONT:
      return SCHEDULER_COLOR_TRUCKING_TYPE_IS_ROI;
    case TRUCKING_TYPE_ID_IS_CONT:
      return SCHEDULER_COLOR_TRUCKING_TYPE_IS_CONT;
    case TRUCKING_TYPE_ID_IS_HANG_KIEN:
      return SCHEDULER_COLOR_TRUCKING_TYPE_IS_KIEN;
    default:
      return;
  }
}

function setGoodType(truckingType) {
  switch (truckingType) {
    case TRUCKING_TYPE_ID_IS_NOT_CONT:
      return 'Hàng rời';
    case TRUCKING_TYPE_ID_IS_CONT:
      return 'Hàng Cont';
    case TRUCKING_TYPE_ID_IS_HANG_KIEN:
      return 'Hàng kiện';
  }
}

export function getEventsDataScheduler(inputs) {
  if (inputs && inputs.length === 0) return [];
  const events = inputs.map((el, i) => {
    return {
      ...el,
      id: i + 1,
      resourceId: el.carId ? el.carId + '' : `car_${i}`,
      start: el.startDate,
      end: el.endDate,
      title: el.consignmentCode,
      bgColor: setBackgroundEventByTruckingType(el.truckingTypeId),
      movable: false,
      showPopover: true,
      truckingNumberDay: 1,
      goodType: setGoodType(el.truckingTypeId)
    };
  });
  const eventsResult = filterEventDataByDay(events);
  return eventsResult;
}

function subStringDateTime(time) {
  if (!time) return '';
  return time.substring(0, 10);
}

function filterEventDataByDay(events) {
  if (events && events.length === 0) return [];
  let data = [];
  for (let i = 0; i < events.length; i++) {
    if (i === 0) {
      data.push(events[i]);
    } else {
      const itemCurrent = events[i];
      const isExistTheSameConsignment = data.some((el) => {
        return el.consignmentId === itemCurrent.consignmentId;
      });
      const startDateItemCurrent = subStringDateTime(itemCurrent.startDate);
      const endDateItemCurrent = subStringDateTime(itemCurrent.endDate);
      const currentCarId = itemCurrent.carId;
      if (isExistTheSameConsignment) {
        let dataCopied = [...data];
        let itemExisted = dataCopied.find((el) => {
          const startDate = subStringDateTime(el.startDate);
          const endDate = subStringDateTime(el.endDate);
          return startDate === startDateItemCurrent && endDate === endDateItemCurrent && currentCarId === el.carId;
        });
        if (itemExisted) {
          itemExisted = { ...itemExisted, truckingNumberDay: (itemExisted.truckingNumberDay += 1) };
        } else {
          data.push(itemCurrent);
        }
      } else {
        data.push(itemCurrent);
      }
    }
  }
  return data;
}

function mapTruckingNumberToConsignmentCode(title, number) {
  let result = '';
  if (number > 1) {
    result = `${title} (${number})`;
  } else {
    result = title;
  }
  return result;
}

export function groupEventResourceData(events, resources) {
  let result = {
    resources: getResourcesDataScheduler(resources),
    events: getEventsDataScheduler(events).map((el) => {
      return { ...el, title: mapTruckingNumberToConsignmentCode(el.title, el.truckingNumberDay) };
    }),
    eventsForTaskView: []
  };
  return result;
}

//Schedule by consignments

function getResourcesDataSchedulerByConsignments(inputs) {
  const consignments = inputs
    ? inputs.map((el, i) => {
        return {
          id: el.Id ?? '',
          name: el.ConsignmentCode ?? ''
        };
      })
    : [];
  return consignments;
}

export function getEventsDataSchedulerByConsignments(inputs) {
  if (inputs && inputs.length === 0) return [];
  const events = [];
  inputs.map((item, i) => {
    const map = item.DailyTransportPlanInfos?.map((el, index) => {
      events.push({
        ...el,
        id: index,
        resourceId: el.ConsignmentId ?? '',
        start: el.ApplyDate,
        end: moment(el.ApplyDate).subtract(-23, 'hours').format(),
        title: `${el.TotalTripPlan ?? 0}/${el.TruckingTripNumber ?? 0}`,
        bgColor: '#ffffff',
        movable: false,
        truckingNumberDay: 1
      });
      return {};
    });
  });
  return events;
}

export function groupEventResourceDataByConsignments(events, resources) {
  let result = {
    resources: getResourcesDataSchedulerByConsignments(resources),
    events: getEventsDataSchedulerByConsignments(resources),
    eventsForTaskView: []
  };
  return result;
}
