import React from 'react';
import { convertToNumber } from 'commons/formatedNumber';
import { formatNumberToReadableString, numberOf } from 'commons/MathUtils';
import { fommatCurrency } from 'commons/ValidateEditable';
import { DRIVER_PLAN_TYPE, TRUCKING_FEE_BY_WEIGHT_OPTIONS, TRUCKING_TYPE } from 'const/common';
import moment from 'moment';

import { TravelAllowanceChange } from './Form/utils';
import { isTrue } from 'commons/utils';

export const getItemDetailTravelAllowance = (listDataDetail = [], fieldName = '', type = '') => {
  let result = [];
  listDataDetail.forEach((item, index) => {
    const sum = TravelAllowanceChange.reduce((sum, item2) => sum + item[item2], 0);
    result.push(getItemFomatCurrency(sum));
  });

  return result;
};
export const getItemFeeDetail = (fieldName, ListAddingFee, record) => {
  // const NotRender = Fees.includes(fieldName)
  //TODO: check calculate by weight CalculateByWeight

  const calculateFollowByWeight = record.CalculateByWeight === TRUCKING_FEE_BY_WEIGHT_OPTIONS[1].value;
  const data = ListAddingFee.map((item) => item[fieldName]);
  let prices = data.map((item) => numberOf(item));
  const check =
    record?.Consignment?.TruckingTypeId === TRUCKING_TYPE.BULK &&
    record.DriverPlanTypeId !== DRIVER_PLAN_TYPE.INCLUDING_COST;

  if (check && calculateFollowByWeight) {
    const IsDeliveryWeightCalculating = record.IsDeliveryWeightCalculating;
    const lastIndex = prices.length - 1;
    prices = prices.map((item1, index) => {
      // chuyển điểm là chuyến ở giữa => thành tiền = đơn giá
      if (index === 0 || index === lastIndex) {
        return IsDeliveryWeightCalculating ? item1 * record.DeliveryWeight : item1 * record.ReceiveWeight;
      } else {
        return item1;
      }
    });
  }
  prices = prices.map((item) => getItemFomatCurrency(Math.round(item)));
  return prices;
};
export const getIndex = (i, pagination) => {
  const pageSize = pagination?.pageSize || 0;
  const pageNo = pagination?.pageNo || 1;
  return (pageNo - 1) * pageSize + i + 1;
};

export const getListAddingFee = (listData = [], isShowAllRoutes) => {
  if (!listData || !listData.length) return [];
  const lengthList = listData.length;
  // xác định chuyển điểm
  const listConvert =
    lengthList > 2
      ? listData.map((item, index) => {
          item.isForward = index > 0 && index < lengthList - 1;
          return item;
        })
      : listData;
  if (isShowAllRoutes) {
    return listConvert;
  } else {
    const listFilter = listConvert.reduce(
      (arr, item, currentIndex) =>
        item.IsCancel ||
        // (!item?.DestinationId && currentIndex !== 0) ||
        (!isTrue(item.IsLoad) && checkDisplayWithIsLoadIsFalse(item))
          ? arr
          : [...arr, item],
      []
    );
    return listFilter;
  }
  //   lọc list hiển thị

  //quản lý cước vận chuyển cũ
  // if (!listData || !listData.length) return [];
  // const lengthList = listData.length;
  // // xác định chuyển điểm
  // const listConvert =
  //   lengthList > 2
  //     ? listData.map((item, index) => {
  //         item.isForward = index > 0 && index < lengthList - 1;
  //         return item;
  //       })
  //     : listData;
  // // lọc list hiển thị
  // const listFillter = listConvert.reduce(
  //   (arr, item, currentIndex) =>
  //     item.IsCancel || (!item?.DestinationId && currentIndex !== 0) || !item.IsLoad ? arr : [...arr, item],
  //   []
  // );
  // return listFillter;
};
const fieldCheckEmptyValueToDisplay = ['RentedTruckingFee', 'RealTransportFeePrice', 'ContractTransportFeePrice'];
const checkDisplayWithIsLoadIsFalse = (item) => {
  const check = fieldCheckEmptyValueToDisplay.every((el) => {
    return !item[el];
  });
  return check;
};

export const getItemDetail = (listDataDetail = [], fieldName, type) => {
  const listData = listDataDetail.reduce((result, item) => [...result, item[fieldName]], []);
  if (type === 'Currency') {
    return listData.reduce((result, item) => [...result, getItemFomatCurrency(item)], []);
  } else {
    return listData;
  }
};
export const getDepartureDate = (item) => {
  if (!item || !item.DepartureDate) return null;
  const date = moment(item.DepartureDate).format('DD/MM/YYYY');
  return date;
};
export const getCustomerName = (item) => {
  if (!item || !item.Consignment || !item.Consignment.Customer) return null;
  return item.Consignment.Customer.PreConsignmentCode;
};

export const getGoodsCategory = (item) => {
  if (!item || !item.Consignment || !item.Consignment.GoodCategory || !item.Consignment.GoodCategory.GoodsCategoryName)
    return null;
  const result = item.Consignment.GoodCategory.GoodsCategoryName;

  return result;
};

export const getContCategory = (item, containers) => {
  // Lấy full cont hoặc cont serial
  let result = [];
  if (!item) return null;
  // if (item.IsContainerList)
  if (item.ContSerialNo1) {
    if (!item.ContSerialNo1 || !item.ContSerialNo1.ContCategory) return null;
    result = [item.ContSerialNo1.ContCategory.Abbr];
    if (item?.ContSerialNo2?.ContCategory) {
      result = [...result, item.ContSerialNo2.ContCategory.Abbr];
    }
  } else {
    // const containers = props.containers ?? [];
    if (item.FullContCategoryId1) {
      // get container has id = item.FullContCategoryId1
      const matchedContainer =
        containers?.filter((container) => {
          return container.value === item.FullContCategoryId1;
        }) || [];
      result = matchedContainer[0]?.label ? [matchedContainer[0]?.label] : [];
    }
    if (item.FullContCategoryId2) {
      // get container has id = item.FullContCategoryId2
      const matchedContainer = containers.filter((container) => {
        return container.value === item.FullContCategoryId2;
      });
      result = matchedContainer[0]?.label ? [...result, matchedContainer[0]?.label] : [...result];
    }
  }
  return result.join(', ');
};

export const getTruckingType = (ListAddingFee = [], record = {}) => {
  const lengthList = ListAddingFee.length;
  const isHavePoints = ListAddingFee?.length > 2;
  const result = (ListAddingFee || []).map((itemFee, index) => {
    if (isHavePoints && index < lengthList - 1 && index > 0) {
      return <div style={{ color: '#e55353' }}>Chuyển điểm</div>;
    }
    if (itemFee?.IsLoad) {
      const GoodsCategoryName = record?.Consignment?.GoodCategory?.GoodsCategoryName || '';
      const TruckingType = ' - ' + (record?.Consignment?.TruckingType?.TruckingType || '');
      return GoodsCategoryName + TruckingType;
    } else {
      return 'Không tải';
    }
  });
  return result;
};

export const getAddress = (ListAddingFee = [], field) => {
  if (!ListAddingFee?.length) return null;
  const Address = ListAddingFee.map((item) => {
    return item[field]?.Address || <div></div>;
  });
  return Address;
};

export const getDistance = (ListAddingFee = []) => {
  if (!ListAddingFee?.length) return null;
  const Distance = ListAddingFee.map((item) => {
    return item?.Distance;
  });
  return Distance;
};

export const getTruckingFee = (ListAddingFee = []) => {
  if (!ListAddingFee?.length) return null;
  const TruckingFee = ListAddingFee.map((item) => {
    return fommatCurrency(item?.TruckingFee);
  });
  return TruckingFee;
};

export const getTransportCompany = (item) => {
  if (!item || !item.TransportCompany) return null;
  return item?.TractorTrailer?.Department?.Abbr ?? item?.TransportCompany?.PreConsignmentCode ?? '';
};

export const getTractorTrailer = (item) => {
  if (!item || !item.TractorTrailer) return null;
  return `${item.TractorTrailer.PrePlateNo}-${item.TractorTrailer.PlateNo}`;
};

export const getContSerialNo = (item) => {
  if (!item || !item.ContSerialNo1 || !item.ContSerialNo1.ContSerialNo) return null;
  let result = item.ContSerialNo1.ContSerialNo;
  if (item.ContSerialNo2 && item.ContSerialNo2.ContSerialNo) {
    result += `\n ${item.ContSerialNo2.ContSerialNo}`;
  }
  return result;
};

export const getSealNo = (item) => {
  if (!item || !item.ContSerialNo1 || !item.ContSerialNo1.SealNo) return null;
  let result = item.ContSerialNo1.SealNo;
  if (item.ContSerialNo2 && item.ContSerialNo2.SealNo) {
    result += `\n ${item.ContSerialNo2.SealNo}`;
  }
  return result;
};

export const renderDeliveryWeightCalculating = (item) => {
  return !!item.IsDeliveryWeightCalculating ? 'Giao' : 'Nhận';
};

export const getOverTimeFee = (item) => {
  const OverTime = item.OverTime === undefined ? 0 : item.OverTime;
  const OverTimePrice = item.OverTimePrice === undefined ? 0 : item.OverTimePrice;
  const OverTimeFee = Math.round(OverTime * OverTimePrice);
  return <div className="align-center-right-text">{fommatCurrency(OverTimeFee)}</div>;
};

export const getItemFomatCurrency = (value) => {
  let result = (value !== undefined && value !== null) || value === 0 ? formatNumberToReadableString(value) : '';
  return result;
};

export const getTotalArr = (arr = [], type = '') => {
  let arrFormat = arr || [];
  if (type === 'Currency') arrFormat = arrFormat.map((item) => convertToNumber(item));
  const sum = arrFormat.reduce((result, item) => result + item, 0);
  if (type === 'Currency') {
    return getItemFomatCurrency(Math.round(sum));
  }

  return sum;
};

export const getTotalArrNotRelocate = (arr = [], type = '') => {
  if (!arr?.length) return 0;
  const lastIndex = arr?.length - 1;
  const firstItem = convertToNumber(arr[0]);
  const lastItem = lastIndex !== 0 ? convertToNumber(arr[lastIndex]) : 0;
  let sum = firstItem + lastItem;
  sum = getItemFomatCurrency(Math.round(sum));
  return sum;
};
export const getTotalArrRelocate = (arr = [], field) => {
  if (!arr || !arr.length || !field) return 0;

  const arrFormat = arr
    .filter((item) => item.isForward)
    .reduce((data, currentItem) => (currentItem[field] ? [...data, currentItem[field]] : data), []);
  let sum = arrFormat.reduce((result, item) => result + item, 0);
  sum = getItemFomatCurrency(Math.round(sum));
  return sum;
};
export const getStandardOil = (listDataDetail = [], DriverPlanTypeId) => {
  return listDataDetail.reduce(
    (result, item) => [
      ...result,
      // không tính bằng công thức: KM * OilNorm
      // thay thế bằng Standard Oil được get từ server về
      item.StandardOil
      // ??
      // Math.round(
      //   (DriverPlanTypeId !== DRIVER_PLAN_TYPE.INCLUDING_COST && !calculateOilNormByRoute ? item.Distance : 1) *
      //     item.OilNorm *
      //     100
      // ) / 100
    ],
    []
  );
};
