import {
  formatNumberToReadableString,
  isNumber,
  roundResultForCalculating,
} from "commons/MathUtils";
import {
  getContCategoryById,
  getDiffTime,
  getOilNormCommand,
  getRouteName,
  renderStatus,
} from "commons/RevenueCostByCarUtils";
import {
  composePlateNo,
  detectPointsOnRoutes,
  formatDateToDDMMYYHHmm,
  formmatDateToDDMMYYYYY,
  isEmptyArray,
  isNullOrEmpty,
  isPrimaryCompany,
  mapAddressNameWithPointType,
} from "commons/utils";
import {
  IS_DELIVERY_POINT,
  IS_PACKING_POINT,
  IS_PICK_CONTAINER_POINT,
  IS_PRIMARY_COMPANY,
} from "const/common";
import moment from "moment";
import { getContSerialNo } from "Pages/TransportPlanCost/utils";
import { getSealNo } from "Pages/TransportPlanCost/utils";

const getTotal = (array) => {
  const result = array.reduce((prev, next) => {
    return (prev += next || 0);
  }, 0);
  return Math.round(result);
};

const notFormatNumber = [
  "Note",
  "CustomerStatus",
  "JoinTruckingPlanCode",
  "BillBookingNo",
  "CustomsDeclarationNo",
  "DepartureDate",
  "ReceiveTime",
  "DeliveryTime",
];

export const mapData = ({
  data,
  listConsignmentGoodsType,
  containers,
  renderActions,
  renderUpdateNote,
  isExportFile,
}) => {
  if (isEmptyArray(data)) return [];
  const result = data.map((item, index) => {
    const Consignment = item?.Consignment || {};
    const actualFuelAmount = item?.ActualFuelAmount ?? 0;
    const standardOil = item?.StandardOil ?? 0;
    const additionalOil = standardOil - actualFuelAmount;
    const mealAllowance = item?.MealAllowance ?? 0;
    const lawFee = item?.LawFee ?? 0;
    const driverAllowance = item?.DriverAllowance ?? 0;
    const totalTravelFee = item?.TravelAllowance ?? 0;
    const RentedTruckingFee = item?.RentedTruckingFee ?? 0;
    const ticketFee = item?.TicketFee ?? 0;
    const otherFee = item?.OtherFee ?? 0;
    const mealAllowceFee = lawFee;
    const HighwayTicket = item?.TyreFee ?? 0;
    const FuelCosts = parseInt(item.OilMoney ?? 0);
    const AllocationRate = item.RatioPhase ?? 0;
    const standerTranportFee = item.FeeRate1 ?? 0;
    const standerTranportFee2 = item.FeeRate2 ?? 0;
    const standerTranportFee3 = item.FeeRate3 ?? 0;
    const Contract = item.TruckingFeeContract ?? 0;
    const LachHuyen = item.IncurredTruckingFee ?? 0;
    const RevenueHQ = item.ContractCustomRevenue ?? 0;
    const OtherRevenue = item.ContractOtherRevenue ?? 0;
    const ExpenseHQ = item.ActualCustomRevenue ?? 0;
    const OtherExpense = item.ActualOtherRevenue ?? 0;
    const Comm = item.Comm ?? 0;
    const Driver = item?.Employee ?? null;
    const Mooc = item?.SemiTrailerInfo?.SemiTrailerNo;
    const GoodsTakingDatePlan =
      item?.GoodsTakingDatePlan ?? item?.GoodsTakingDate;
    const GoodsReturningDatePlan =
      item?.GoodsReturningDatePlan ?? item?.GoodsReturningDate;
    const isDisableTimeReceiveTime =
      item?.TrunckingStatusId < 10 || item?.TrunckingStatusId === 97;
    const isDisableTimeDeliveryTime =
      item?.TrunckingStatusId < 11 || item?.TrunckingStatusId === 97;
    const TruckingNote = isNullOrEmpty(item.Note)
      ? item?.TruckingNote
      : item.Note;
    const Note = renderUpdateNote
      ? renderUpdateNote(item?.RevenueNotice, item)
      : item?.RevenueNotice;
    const ChargesArise = getTotal([
      item.ContractInspection,
      item.ContractBonus,
      item.OverTimeMoney,
      item.IncurredFee,
    ]);
    const TotalTripCost = getTotal([
      RentedTruckingFee,
      ticketFee,
      otherFee,
      mealAllowceFee,
      HighwayTicket,
      driverAllowance,
    ]);
    const TotalCost = parseInt(getTotal([FuelCosts, TotalTripCost]));
    const ReceiverSection = getTotal([
      Contract,
      LachHuyen,
      RevenueHQ,
      OtherRevenue,
    ]);
    const Expense = getTotal([ExpenseHQ, OtherExpense, Comm]);
    const TripEfficiency = parseInt(ReceiverSection - TotalCost - Expense);
    const pointDetected = detectPointsOnRoutes(item?.ListAddingFee, {
      consignmentGoodTypeId: item?.Consignment?.ConsignmentGoodsTypeId,
    });
    const findConsignmentGoodType =
      Consignment?.ConsignmentGoodsTypeId && listConsignmentGoodsType
        ? listConsignmentGoodsType.find(
            (item) => item.Id === Consignment.ConsignmentGoodsTypeId,
          )
        : null;
    const consignmentGoodsType =
      findConsignmentGoodType && findConsignmentGoodType.ConsignmentGoodsType;
    const transportCompany = item?.TransportCompany?.Abbr ?? "";
    const department = item?.TractorTrailer?.Department?.DepartmentName ?? "";
    const departmentDisplay = isPrimaryCompany(item?.TransportCompanyId)
      ? `(${department})`
      : "";

    const resultObject = {
      ...item,
      STT: index + 1,
      Contract,
      Driver,
      LachHuyen,
      RevenueHQ,
      OtherRevenue,
      TripEfficiency,
      ExpenseHQ,
      OtherExpense,
      Comm,
      ChargesArise,
      TotalTripCost,
      TotalCost,
      Note,
      Mooc,
      TruckingNote,
      AllocationRate,
      standerTranportFee,
      standerTranportFee2,
      standerTranportFee3,
      SalesNotes: item.SaleNote,
      // NoteShippingFees: item.NoteShippingFees,
      NoteShippingFees: item.TruckingNote,
      CustomerCode: Consignment?.Customer?.PreConsignmentCode,
      CustomerName: Consignment?.Customer?.CustomerName,
      Good: Consignment?.Goods?.GoodsName,
      BillBookingNo: Consignment?.BillBookingNo,
      CustomsDeclarationNo: Consignment?.CustomsDeclarationNo,
      FuelOil: item?.ActualFuelAmount ?? 0,
      MealAllowceFee: mealAllowance + lawFee,
      HighwayTicket: item?.TyreFee ?? 0,
      IncrurredFee: (item?.TyreFee ?? 0) + (item?.LawFee ?? 0),
      Total: totalTravelFee + driverAllowance,
      OverTimeFee: item?.MealAllowance,
      ContainerReturnYardOrExportPort: item?.PortExport?.Address ?? "",
      JoinTruckingPlanCode: item?.JoiningTruckingPlan?.DriverPlanCode,
      DriverAllowance: driverAllowance,
      FuelCosts: parseInt(item?.OilMoney ?? 0),
      TripArisingFee: item.TripExpenses,
      TotalTime:
        moment(item.GoodsReturningDate) > moment() || isDisableTimeDeliveryTime
          ? ""
          : getDiffTime(item),
      ContCategory: getContCategoryById(item, containers, "Abbr", index),
      ContSerialNo: getContSerialNo(item),
      SealNo: getSealNo(item),
      //	  SealNo: getContSerialNo(item, containers, 'SealNo', index),
      DepartureDate: formmatDateToDDMMYYYYY(item?.DepartureDate),
      CustomerStatus: formmatDateToDDMMYYYYY(item?.CustomerStatus),
      PlateNo: composePlateNo(item?.TractorTrailer),
      Route: getRouteName(item),
      RouteTxt: getRouteName(item, true),
      OilReceiptNo: getOilNormCommand(item),
      AdditionalOil: roundResultForCalculating(additionalOil, 3),
      StartingPointTxt: mapAddressNameWithPointType(
        pointDetected,
        IS_PACKING_POINT,
      ),
      DestinationTxt: mapAddressNameWithPointType(
        pointDetected,
        IS_DELIVERY_POINT,
      ),
      ContainterReturnYard: mapAddressNameWithPointType(
        pointDetected,
        IS_PICK_CONTAINER_POINT,
      ),
      Status: renderStatus(item, isExportFile),
      Actions: renderActions && renderActions(item),
      GoodsTakingDatePlan: formatDateToDDMMYYHHmm(GoodsTakingDatePlan),
      GoodsReturningDatePlan: formatDateToDDMMYYHHmm(GoodsReturningDatePlan),
      ReceiveTime: isDisableTimeReceiveTime
        ? formmatDateToDDMMYYYYY(item?.GoodsTakingDate)
        : formatDateToDDMMYYHHmm(item?.GoodsTakingDate),
      DeliveryTime: isDisableTimeDeliveryTime
        ? formmatDateToDDMMYYYYY(item.GoodsReturningDate)
        : formatDateToDDMMYYHHmm(item.GoodsReturningDate),
      ConsignmentGoodType: consignmentGoodsType,
      ConsignmentCode: Consignment.ConsignmentCode,
      TransportCompany: `${transportCompany} ${departmentDisplay}`,
    };

    Object.keys(resultObject).forEach((key) => {
      if (typeof resultObject[key] === "number") {
        resultObject[key] = formatNumberToReadableString(resultObject[key]);
      }
    });
    return resultObject;
  });
  return result;
};
