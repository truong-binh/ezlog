import { addProperty } from 'commons/columnTreeUtils';
import { getAddress } from 'commons/routesUtils';
import { detectPointsOnRoutes, isNull, mapAddressNameWithPointType } from 'commons/utils';
import { IS_DELIVERY_POINT, IS_PACKING_POINT } from 'const/common';
import moment from 'moment';
import { getListAddingFee } from 'Pages/TransportPlanCost/utils';

export function preprocessingDetailTransportListByMonthReport(reports, pagination) {
  const { pageNo, pageSize } = pagination;
  if (reports && reports.length === 0) return [];
  const result = reports.map((item, i) => {
    const prePlateNo = item.PrePlateNo ? item.PrePlateNo : null;
    const plateNo = item.PlateNo ? item.PlateNo : null;
    const licensePlate = prePlateNo && plateNo ? prePlateNo + '-' + plateNo : '';
    const TotalFee = item.CivilLiabilityInsuranceFee + item.AssetInsuranceFee;

    const DestinationName = item.Destination?.Address;
    const PlateNo = item.TractorTrailer ? item.TractorTrailer.PrePlateNo + '-' + item.TractorTrailer.PlateNo : null;
    const ContType = getContType(item.ConsignmentContainers);
    const ContSerialNo = getContSerialNo(item.ConsignmentContainers);
    const Watse = Math.round((item.ReceiveWeight - item.DeliveryWeight) * 100) / 100;
    const index = i + 1;
    const CompensationPrice = item?.Consignment?.CompensationPrice ?? 0;
    const AcceptableWastageWeight = item?.Consignment?.AcceptableWastageWeight ?? 0;
    const RefundWatse = item.ReceiveWeight - item.DeliveryWeight;
    const RefundWatseAmount = Watse > AcceptableWastageWeight ? Watse - AcceptableWastageWeight : 0;
    const RefundMoney = RefundWatseAmount * CompensationPrice;
    const TotalAmount = item.TruckingFee;
    const RealTotalAmount = TotalAmount - RefundMoney;
    const TruckingFee = item.TruckingFeePrice;
    const TransportCompany = item?.TransportCompany?.CustomerName;
    return {
      ...item,
      index,
      LicensePlate: licensePlate,
      TractorTrailerType: '',
      CarType: 'Xe đầu kéo',
      TotalFee,
      DestinationName,
      PlateNo,
      ContType,
      ContSerialNo,
      Watse,
      CompensationPrice,
      AcceptableWastageWeight,
      RefundWatseAmount,
      RefundMoney,
      RefundWatse,
      TotalAmount,
      RealTotalAmount,
      TruckingFee,
      TransportCompany
    };
  });

  return result;
}

function getContType(ConsignmentContainers = []) {
  const ContTypes = ConsignmentContainers.map((item) => {
    return item.ContCategory?.Abbr;
  });
  return ContTypes;
}

function getContSerialNo(ConsignmentContainers = []) {
  const ContSerialNo = ConsignmentContainers.map((item) => {
    return item.ContSerialNo;
  });
  return ContSerialNo;
}

export const getValueKm = (value) => {
  if (value) {
    return value;
  } else {
    if (value === 0) {
      return value;
    } else {
      return '';
    }
  }
};

export const findIndexColumnsInArray = (columns, columnName) => {
  if (columns && columns.length === 0) return 0;
  const indexColumn = columns.findIndex((item) => {
    return item.ColumnName === columnName;
  });
  return indexColumn;
};

const renderContSerialNo = (cont1, cont2) => {
  let result = [];
  if (cont1 && cont1.ContSerialNo) result.push(cont1.ContSerialNo);
  if (cont2 && cont2.ContSerialNo) result.push(cont2.ContSerialNo);
  return result;
};

const renderContCategory = (cont1, cont2) => {
  let result = [];
  if (cont1 && cont1.ContCategory && cont1.ContCategory.Abbr) result.push(cont1.ContCategory.Abbr);
  if (cont2 && cont2.ContCategory && cont2.ContCategory.Abbr) result.push(cont2.ContCategory.Abbr);
  return result;
};
const toFloat = (number) => {
  const result = Number(parseFloat(number).toFixed(2));
  return !isNaN(result) ? result : null;
};
const renderLossWeight = (deliveryWeight, receiveWeight) => {
  if (isNull(deliveryWeight) || isNull(receiveWeight)) return null;
  return toFloat(receiveWeight) - toFloat(deliveryWeight);
};

const sumContractBulkUnitPrice = (item) => {
  let result = 0;
  const arr = item.ListAddingFee ? item.ListAddingFee : [];
  arr.forEach((element) => {
    if (!element.IsCancel) {
      result = result + element.ContractTransportFeePrice;
    }
  });
  return result;
};

export const preprocessingTransportReport = (reports, pagination) => {
  const { pageNo, pageSize } = pagination;
  if (reports && reports.length === 0) return [];
  const result = reports.map((item, i) => {
    const Route = `${item?.StartingPoint?.Address || ''} - ${item?.Destination?.Address || ''}`;

    const STT = i + 1;
    const TransportCompany = item.TransportCompany ? item.TransportCompany.CustomerName : '';
    const ConsignmentCode =
      item.Consignment && item.Consignment.ConsignmentCode ? item.Consignment.ConsignmentCode : null;
    const DeliveryDate = item.DeliveryDate ? moment(item.DeliveryDate).format('DD-MM-YYYY') : null;
    const Customer =
      item.Consignment && item.Consignment.Customer && item.Consignment.Customer.PreConsignmentCode
        ? item.Consignment.Customer.PreConsignmentCode
        : null;
    const ShippingLine = item.Consignment?.ShippingLine?.Abbr ?? null;
    const VesselNo = item.Consignment?.VesselNo ?? null;
    const BillBookingNo = item.Consignment && item.Consignment.BillBookingNo ? item.Consignment.BillBookingNo : null;
    const Goods =
      item.Consignment && item.Consignment.GoodCategory && item.Consignment.GoodCategory.GoodsCategoryName
        ? item.Consignment.GoodCategory.GoodsCategoryName
        : null;
    const LicencePlate =
      item.TractorTrailer && item.TractorTrailer.PrePlateNo && item.TractorTrailer.PlateNo
        ? `${item.TractorTrailer.PrePlateNo} - ${item.TractorTrailer.PlateNo}`
        : null;

    const ContSerialNo = renderContSerialNo(item.ContSerialNo1, item.ContSerialNo2);
    const ContCategory = renderContCategory(item.ContSerialNo1, item.ContSerialNo2);
    const LossWeight = renderLossWeight(item.DeliveryWeight, item.ReceiveWeight);
    const ContractTransportFeePrice = sumContractBulkUnitPrice(item);
    const CollectionIncurred = item.CollectionIncurred ?? 0;
    const TruckingFee = item.TruckingFee ?? 0;
    // const Diff = TruckingFee - (item.RentedTruckingFee ?? 0) + CollectionIncurred - (item.CostIncurred ?? 0);
    const Diff = item.Diff;

    const Note = item.Note ?? item.TruckingNote ?? '';

    return {
      ...item,
      STT,
      TransportCompany,
      ConsignmentCode,
      DeliveryDate,
      Customer,
      ShippingLine,
      VesselNo,
      BillBookingNo,
      Goods,
      LicencePlate,
      Route,
      ContSerialNo,
      ContCategory,
      LossWeight,
      ContractTransportFeePrice,
      CollectionIncurred,
      TruckingFee,
      Diff,
      Note
    };
  });

  return result;
};

export function checkAddPropertiesColumns(columns, customSetting) {
  const result = customSetting ? addProperty(columns, customSetting) : columns;
  return result;
}
