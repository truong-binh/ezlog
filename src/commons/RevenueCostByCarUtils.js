import React from "react";
import {
  GROUP_SETTING_INFOS,
  IS_DELIVERY_POINT,
  IS_PACKING_POINT,
  IS_PICK_CONTAINER_POINT,
} from "const/common";
import moment from "moment";
import WarningBadge from "views/WarningBadge";

import { convertToNumber } from "./formatedNumber";
import { roundResultForCalculating, sum, toFloat } from "./MathUtils";
import {
  composePlateNo,
  customerFunctions,
  detectPointsOnRoutes,
  formatDateToDDMMYYHHmm,
  formmatDateToDDMMYYYYY,
  getModeSettings,
  isNull,
  isNullOrEmpty,
  mapAddressNameWithPointType,
  mapValueToFieldReport,
} from "./utils";
import { fommatCurrency } from "./ValidateEditable";
const COMMON_FIELDS = [
  "PrePlateNo",
  "PlateNo",
  "TransportCompany",
  "BasicSalary",
  "NetSalary",
  "RepairingFee",
  "RegistrationFee",
  "Insurance",
  "BankingFee",
  "LocationFee",
  "OtherFee",
  "Total",
  "TotalDriversProfit",
  "SalaryLX",
  "OtherPayment",
];
const COMPOSITE_KEY = ["PrePlateNo", "PlateNo"];
const SUMMARY_FIELDS = [
  "TruckingFee",
  "RentedTruckingFee",
  "OilMoney",
  "TravelAllowance",
  "DeliveryWeight",
  "ReceiveWeight",
  "LossWeight",
  "OverTimeMoney",
  // 'DriversFees',
  "ContractFees",
  // 'TotalDriversProfit',
  "StandardOil",
  "DriverAllowance",
  "TyreFee",
  "LawFee",
  "MealAllowance",
  "TicketFee",
  "TravelAllowanceBonus",
  "ComCallTruck",
  "ComForEmp",
  "OpsFee",
  "PartnerFee",
];

const NOT_MAP_FIELD = ["DriversFees", "GeneralFee"];

function findConvertedReportsByCompositeKey(convertedReports, compositeKey) {
  if (isNullOrEmpty(compositeKey)) return null;
  let convertedReport = null;
  convertedReports.forEach((report) => {
    if (report.compositeKey === compositeKey) {
      convertedReport = report;
    }
  });
  return convertedReport;
}

export function getIndexReports(reports, pagination) {
  const indexedReports = Array.isArray(reports)
    ? reports.map((report, index) => {
        const stt = pagination
          ? pagination.pageSize * (pagination.pageNo - 1) + index + 1
          : index + 1;

        // const DriversFees = report.OilMoney + report.TravelAllowance;
        const ContractFees = report.RentedTruckingFee ?? 0;
        // const TotalFleetProfit = report.TotalFleetProfit ?? 0;
        // const TotalDriversProfit = ContractFees - DriversFees;
        const pointDetected = detectPointsOnRoutes(report?.Routes, {
          consignmentGoodTypeId: report?.GoodType?.Id,
        });
        const StartingPointTxt = report?.StartingPoint;
        const DestinationTxt = report?.Destination;
        // const StartingPointTxt = mapAddressNameWithPointType(pointDetected, IS_PACKING_POINT);
        // const DestinationTxt = mapAddressNameWithPointType(pointDetected, IS_DELIVERY_POINT);

        return {
          ...report,
          STT: stt,
          // DriversFees: DriversFees,
          ContractFees: ContractFees,
          // TotalDriversProfit: TotalFleetProfit,
          StandardOil: Math.round(report.StandardOil),
          StartingPoint: StartingPointTxt,
          Destination: DestinationTxt,
        };
      })
    : [];

  return indexedReports;
}

export function preprocessingReportsForDetail(
  reports,
  pagination,
  dataSettings,
  isExcel,
  daysInMonth,
) {
  let mapIndex = 0;
  if (reports[0] && reports[0].Id) {
    return [];
  }
  let salaryMode = Array.isArray(dataSettings)
    ? dataSettings?.find((el) => el.Name === "Salary_Method_Type")?.CurrentValue
    : null;

  const isFillUp =
    mapValueToFieldReport(
      dataSettings,
      "Formula_Oil_Cost_At_Revenue_Screen",
    ) === "2";

  salaryMode = salaryMode ? parseInt(salaryMode) : null;
  const unionFeeMode = getModeSettings(
    dataSettings,
    GROUP_SETTING_INFOS.UnionFee_Method_Type.GroupId,
    GROUP_SETTING_INFOS.UnionFee_Method_Type.Name,
  );
  const roundedReports = reports.map((i) => {
    let BasicSalary = i?.BasicSalary ?? 0;
    let NetSalary = i?.BasicSalary ?? 0;
    if (i?.SalarySumary?.length > 0) {
      const item = i?.SalarySumary[0];
      const inventoryMoney = item.InventoryMoney ? item.InventoryMoney : 0;
      const tradeUnionFee = unionFeeMode === "0" ? 0 : item.TradeUnionFee;
      const socialInsurance = item.SocialInsurance ? item.SocialInsurance : 0;
      const oil = item.Oil ? item.Oil : 0;
      const security = item.Security ? item.Security : 0;
      const other = item.Other && Number(item.Other) ? item.Other : 0;
      const advanceMoney = item.AdvanceMoney ?? 0;
      const EmployeeInfo = item?.EmployeeInfo;
      const Allowance = item?.Allowance;
      const DayOffCount = item?.DayOffCount;
      const DayOff = item?.DayOff;
      let totalOtherFee = 0;
      if (item) {
        totalOtherFee = Math.round(
          customerFunctions(
            {
              ...item,
              inventoryMoney,
              tradeUnionFee,
              socialInsurance,
              oil,
              security,
              other,
              advanceMoney,
              EmployeeInfo,
              Allowance,
              DayOffCount,
              daysInMonth,
              DayOff,
            },
            mapValueToFieldReport(dataSettings, "Salary_Formula"),
          ),
        );
      }
      const totalLoss =
        (tradeUnionFee || 0) +
        (inventoryMoney || 0) +
        (socialInsurance || 0) +
        (oil || 0) +
        (security || 0) +
        (other || 0) +
        (advanceMoney || 0);

      BasicSalary = fommatCurrency(totalOtherFee - totalLoss);
      NetSalary = fommatCurrency(totalOtherFee - totalLoss + advanceMoney);
    }
    const TripProfit =
      (i?.TruckingFee || 0) +
      (i?.OverTimeMoney || 0) -
      (i?.OilMoney || 0) -
      (i?.TravelAllowance || 0) -
      (i?.DriverAllowance || 0);
    return {
      ...i,
      BasicSalary,
      TripProfit,
      NetSalary,
      Total: Math.round(i.Total),
      OilMoney: Math.round(i.OilMoney),
      SalaryLX: Math.round((i?.PayrollSalary ?? 0) + (i?.OtherFee ?? 0)),
    };
  });

  const indexedReports = getIndexReports(roundedReports, pagination);
  const convertedReports = [];
  indexedReports.forEach((report, reportIndex) => {
    const compositeKey = COMPOSITE_KEY.reduce((acc, element, index) => {
      const elementValue = report[element];
      const result = elementValue ? acc + elementValue : acc;
      return result;
    }, "");

    let convertedReport = findConvertedReportsByCompositeKey(
      convertedReports,
      compositeKey,
    );

    if (!convertedReport) {
      convertedReport = {};
      convertedReport.compositeKey = compositeKey;
      convertedReport.OilMoney2 = report.OilMoney;
      Object.keys(report).forEach((prop) => {
        if (COMMON_FIELDS.includes(prop)) {
          const propValue =
            prop === "PlateNo" ? composePlateNo(report) : report[prop];
          if (!propValue || !convertedReport[prop]) {
            convertedReport[prop] = propValue;
          }
          if (salaryMode === 2) {
            convertedReport["BasicSalary"] = [];
          }
        } else {
          convertedReport[prop] = [];
        }
      });
      convertedReports.push(convertedReport);
    }

    Object.keys(report).forEach((prop) => {
      if (!COMMON_FIELDS.includes(prop)) {
        convertedReport[prop].push(report[prop]);
      }

      if (salaryMode === 2 && prop === "BasicSalary") {
        convertedReport["BasicSalary"].push(report["SalaryPerTruckingPlan"]);
      }
    });
  });

  const results = convertedReports.map((item, index) => {
    const indexNo = item?.STT;
    let newIndexNoArr = [];
    for (const i of indexNo) {
      mapIndex += 1;
      newIndexNoArr.push(mapIndex);
    }
    item.STT = newIndexNoArr;
    // isFillUp là setting nếu  ===2 thì nó sẽ lấy theo OilMoney2 tức là nguyên liệu đầu tiên cũa xe, nếu khác thì sẻ lấy tổng nguyên liệu
    const oilMoney = isFillUp
      ? item.OilMoney2
      : item?.OilMoney?.reduce((total, i) => (total += isNull(i) ? 0 : i), 0);
    const Total =
      item?.TruckingFee?.reduce((total, i) => (total += isNull(i) ? 0 : i), 0) +
      item?.OverTimeMoney?.reduce(
        (total, i) => (total += isNull(i) ? 0 : i),
        0,
      ) -
      item?.TravelAllowance?.reduce(
        (total, i) => (total += isNull(i) ? 0 : i),
        0,
      ) -
      item?.DriverAllowance?.reduce(
        (total, i) => (total += isNull(i) ? 0 : i),
        0,
      ) -
      (oilMoney || 0) -
      (item?.RepairingFee || 0) -
      (item?.RegistrationFee || 0) -
      (item?.Insurance || 0) -
      (item?.BankingFee || 0) -
      (item?.LocationFee || 0) -
      (item?.OtherFee || 0) -
      convertToNumber(item?.NetSalary || 0);

    const DriversFees =
      item?.TravelAllowance?.reduce(
        (total, i) => (total += isNull(i) ? 0 : i),
        0,
      ) +
      convertToNumber(item?.NetSalary || 0) +
      item?.DriverAllowance?.reduce(
        (total, i) => (total += isNull(i) ? 0 : i),
        0,
      ) +
      (oilMoney || 0) +
      (item?.RepairingFee || 0) +
      (item?.RegistrationFee || 0) +
      (item?.Insurance || 0) +
      (item?.BankingFee || 0) +
      (item?.LocationFee || 0) +
      (item?.OtherFee || 0);

    const ContractFees = item?.ContractFees?.reduce(
      (total, i) => (total += isNull(i) ? 0 : i),
      0,
    );

    const TotalDriversProfit = ContractFees - DriversFees;

    const TruckingFee = item?.TruckingFee?.map((fee) => {
      return parseInt(fee || 0);
    });

    const GeneralFee = item?.GeneralFee?.[0];
    return {
      ...item,
      Total: parseInt(Total),
      TruckingFee,
      TotalDriversProfit,
      GeneralFee,
      DriversFees,
    };
  });

  return results;
}

export function preprocessingReportsForSummary(
  reports,
  pagination,
  dataSettings,
  isExcel,
  daysInMonth,
) {
  if (reports[0] && reports[0].Id) {
    return [];
  }
  let salaryMode = Array.isArray(dataSettings)
    ? dataSettings?.find((el) => el.Name === "Salary_Method_Type")?.CurrentValue
    : null;
  salaryMode = salaryMode ? parseInt(salaryMode) : null;

  const convertedReports = preprocessingReportsForDetail(
    reports,
    pagination,
    dataSettings,
    isExcel,
    daysInMonth,
  );
  convertedReports.forEach((report) => {
    Object.keys(report).forEach((prop) => {
      const propIsNotCommonField = !COMMON_FIELDS.includes(prop);
      const propIsSummaryField = SUMMARY_FIELDS.includes(prop);
      const notMapField = NOT_MAP_FIELD.includes(prop);
      const propIsIndex = prop === "STT";
      const OilMoney = prop === "OilMoney";
      if (salaryMode === 2 && prop === "BasicSalary") {
        report[prop] = toFloat(sum(...report[prop]));
      } else if (OilMoney) {
        report[prop] = toFloat(sum(...report[prop]));
      } else if (notMapField) {
        // eslint-disable-next-line no-self-assign
        report[prop] = report[prop];
      } else if (propIsIndex) {
        report[prop] =
          report[prop] && Array.isArray(report[prop]) && report[prop].length > 2
            ? report[prop].slice(0, 1) + "..." + report[prop].slice(-1)
            : report[prop].join(", ");
      } else if (propIsNotCommonField && propIsSummaryField) {
        report[prop] = toFloat(sum(...report[prop]));
      } else if (propIsNotCommonField && !propIsSummaryField) {
        report[prop] = "";
      }
    });
  });
  return convertedReports;
}

function getAddressTxt(item, field, index = 0) {
  const Routes = item.ListAddingFee;
  if (!Routes || Routes.length === 0 || index < 0 || index >= Routes.length)
    return "";
  const indexRoute = Routes[index];
  const indexRouteField = indexRoute[field];
  if (!indexRouteField) return "";
  return indexRouteField.Address;
}

function getAddressNameInPoint(address, isGetRelatedAdd) {
  if (!address) return "";
  const parent = isGetRelatedAdd ? "RelatedAddress" : "Address";
  const parentAddress = "Address";
  return address?.[parent]
    ? address?.[parent]
    : (address?.[parentAddress] ?? "");
}

export function getRouteName(item, isGetRelatedAdd) {
  const parent = isGetRelatedAdd ? "RelatedAddress" : "Address";

  const routesLoad = item?.ListAddingFee?.filter((it) => {
    return it.IsLoad;
  });
  const route = item?.ListAddingFee?.reduce((pre, next, index) => {
    if (index === 0) {
      return (pre += `${getAddressNameInPoint(next.StartingPoint, isGetRelatedAdd)} - ${getAddressNameInPoint(
        next.Destination,
        isGetRelatedAdd,
      )}`);
    }
    return (pre += ` - ${getAddressNameInPoint(next.Destination, isGetRelatedAdd)}`);
  }, "");
  const startingPoint = getAddressTxt(item, "StartingPoint");
  const destination = getAddressTxt(item, "Destination");
  const routeName =
    routesLoad?.length > 0 ? route : startingPoint + "-" + destination;
  return routeName;
}

export const getOilNormCommand = (item) => {
  const { Id, OilAmount1, OilAmount2 } = item;
  if (!OilAmount1 && !OilAmount2) return "";
  let command = [];
  if (OilAmount1) command.push(`${Id}-1`);
  if (OilAmount2) command.push(`${Id}-2`);
  return command.join(", ");
};

export const getDiffTime = (item) => {
  if (!item.GoodsTakingDate || !item.GoodsReturningDate) {
    return "Chưa xác định";
  }
  const goodsTakingDate = moment(item.GoodsTakingDate);
  const goodReturningDate = moment(item.GoodsReturningDate);
  const duration = moment.duration(goodReturningDate.diff(goodsTakingDate));
  const hours = Math.floor(duration.asHours());
  const minutes = Math.floor(duration.asMinutes()) % 60;
  if (hours < 0) return "";
  return hours + " giờ " + minutes + " phút";
};

export const renderStatus = (item, isExcel) => {
  if (!item || !item.TrunckingStatus) return null;
  // return <SelectStatus item={item} options={[]} handleSearchFuncs={() => {}} />;
  const statusLabel = item?.TrunckingStatus?.StatusName;
  if (isExcel) {
    return statusLabel;
  }
  return (
    <div style={{ textAlign: "center" }}>
      {item.JoiningTruckingPlanId ? (
        <WarningBadge color="danger" label={statusLabel} />
      ) : (
        <WarningBadge label={statusLabel} />
      )}
    </div>
  );
};

export function preprocessingReportsForStatistics(
  reports,
  pagination,
  dataSettings,
  isExcel,
) {
  const pageSize = pagination?.pageSize || 4000;
  const pageNo = pagination?.pageNo || 1;
  const containersById = dataSettings?.containersById;
  const consignmentGoodsTypeById = dataSettings?.consignmentGoodsTypeById;
  return reports.map((item, index) => {
    const GoodsTakingDatePlan =
      item?.GoodsTakingDatePlan ?? item?.GoodsTakingDate;
    const GoodsReturnDatePlan =
      item?.GoodsReturningDatePlan ?? item?.GoodsReturningDate;
    const Mooc = item?.SemiTrailerInfo?.SemiTrailerNo;
    const Consignment = item?.Consignment || {};
    const actualFuelAmount = item?.ActualFuelAmount ?? 0;
    const standardOil = item?.StandardOil ?? 0;
    const additionalOil = standardOil - actualFuelAmount;
    const mealAllowance = item?.MealAllowance ?? 0;
    const lawFee = item?.LawFee ?? 0;
    const driverAllowance = item?.DriverAllowance ?? 0;
    const totalTravelFee = item?.TravelAllowance ?? 0;
    // const otherFee = item?.OtherFee ?? 0;
    // const ticketFee = item?.TicketFee ?? 0;
    // const mealAllowceFee = lawFee;
    // const incrurredFee =
    //   item?.LiftOnPayment + item?.LiftOffPayment + item?.LawPayment + item?.IncurredPayment + item?.OtherPayment ?? 0;

    const pointDetected = detectPointsOnRoutes(item?.ListAddingFee, {
      consignmentGoodTypeId: item?.Consignment?.ConsignmentGoodsTypeId,
    });
    // const isDisableTime = item?.TrunckingStatusId === 9;
    const isDisableTimeReceiveTime =
      item?.TrunckingStatusId < 10 || item?.TrunckingStatusId === 97;
    const isDisableTimeDeliveryTime =
      item?.TrunckingStatusId < 11 || item?.TrunckingStatusId === 97;
    const TruckingNote = isNullOrEmpty(item.Note)
      ? item?.TruckingNote
      : item.Note;
    const Note = item?.RevenueNotice;
    return {
      ...item,
      STT: (pageNo - 1) * pageSize + index + 1,
      CustomerCode: Consignment?.Customer?.PreConsignmentCode,
      // ReceiveTime: formatDateToDDMMYYHHmm(item.GoodsTakingDate),
      ReceiveTime: isDisableTimeReceiveTime
        ? formmatDateToDDMMYYYYY(item?.GoodsTakingDate)
        : formatDateToDDMMYYHHmm(item?.GoodsTakingDate),
      DeliveryTime: isDisableTimeDeliveryTime
        ? formmatDateToDDMMYYYYY(item.GoodsReturningDate)
        : formatDateToDDMMYYHHmm(item.GoodsReturningDate),
      TotalTime:
        moment(item.GoodsReturningDate) > moment() || isDisableTimeDeliveryTime
          ? ""
          : getDiffTime(item),
      CustomerName: Consignment?.Customer?.CustomerName,
      // Good:
      //   Consignment?.GoodsCategoryId && goodsById ? goodsById[Consignment?.GoodsCategoryId]?.GoodsCategoryName : null,
      Good: Consignment?.Goods?.GoodsName,
      BillBookingNo: Consignment?.BillBookingNo,
      ContCategory: getContCategoryById(item, containersById, "Abbr", index),
      ConsignmentGoodType:
        Consignment?.ConsignmentGoodsTypeId && consignmentGoodsTypeById
          ? consignmentGoodsTypeById[Consignment.ConsignmentGoodsTypeId]
              ?.ConsignmentGoodsType
          : "",
      // ContainerYardOrPort
      // ContainerReturnYardOrExportPort
      ContSerialNo: getContSerialNo(item),
      SealNo: getContSealNo(item, containersById, "SealNo", index),
      CustomsDeclarationNo: Consignment?.CustomsDeclarationNo,
      DepartureDate: formmatDateToDDMMYYYYY(item?.DepartureDate),
      PlateNo: composePlateNo(item?.TractorTrailer),
      Route: getRouteName(item),
      RouteTxt: getRouteName(item, true),
      // RouteTxt: getRoute(item?.ListAddingFee, {
      //   consignmentGoodTypeId: item?.Consignment?.ConsignmentGoodsTypeId
      // }),
      OilReceiptNo: getOilNormCommand(item),
      //   StandardOil
      AdditionalOil: roundResultForCalculating(additionalOil, 3),
      FuelOil: item?.ActualFuelAmount ?? 0,
      // TicketFee
      // OtherFee
      MealAllowceFee: mealAllowance + lawFee,
      HighwayTicket: item?.TyreFee ?? 0,
      IncrurredFee: item?.TyreFee + (item?.LawFee ?? 0),
      Total: totalTravelFee + driverAllowance,
      OverTimeFee: item?.MealAllowance,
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
      ContainerReturnYardOrExportPort: item?.PortExport?.Address ?? "",
      Status: renderStatus(item, isExcel),
      JoinTruckingPlanCode: item?.JoiningTruckingPlan?.DriverPlanCode,
      DriverAllowance: driverAllowance,
      Note,
      GoodsTakingDatePlan: formmatDateToDDMMYYYYY(GoodsTakingDatePlan),
      GoodsReturnDatePlan: formmatDateToDDMMYYYYY(GoodsReturnDatePlan),
      Mooc,
      TruckingNote,
    };
  });
}

export function getContCategoryById(
  item,
  containerCategoryById,
  fieldName = "Abbr",
  index,
) {
  // Lấy full cont hoặc cont serial
  if (!containerCategoryById || !item) return null;
  const result = [];
  const {
    ContSerialNo1,
    ContSerialNo2,
    FullContCategoryId1,
    FullContCategoryId2,
  } = item;
  if (ContSerialNo1?.ContCategory && ContSerialNo1?.ContCategory?.[fieldName])
    result.push(ContSerialNo1?.ContCategory?.[fieldName]);
  if (ContSerialNo2?.ContCategory && ContSerialNo2?.ContCategory?.[fieldName])
    result.push(ContSerialNo2?.ContCategory?.[fieldName]);

  if (!containerCategoryById) return result;

  if (
    FullContCategoryId1 &&
    !ContSerialNo1 &&
    containerCategoryById?.[FullContCategoryId1]?.[fieldName]
  )
    result.push(containerCategoryById?.[FullContCategoryId1]?.[fieldName]);
  if (
    FullContCategoryId2 &&
    !ContSerialNo2 &&
    containerCategoryById?.[FullContCategoryId1]?.[fieldName]
  )
    result.push(containerCategoryById?.[FullContCategoryId2]?.[fieldName]);
  return result;
}

function getContSealNo(item, containerCategoryById, fieldName = "Abbr", index) {
  // Lấy full cont hoặc cont serial
  if (!containerCategoryById || !item) return null;
  const result = [];
  const {
    ContSerialNo1,
    ContSerialNo2,
    FullContCategoryId1,
    FullContCategoryId2,
  } = item;
  if (ContSerialNo1 && ContSerialNo1[fieldName])
    result.push(ContSerialNo1[fieldName]);
  if (ContSerialNo2 && ContSerialNo2[fieldName])
    result.push(ContSerialNo2[fieldName]);

  if (!containerCategoryById) return result;

  if (
    FullContCategoryId1 &&
    !ContSerialNo1 &&
    containerCategoryById[FullContCategoryId1][fieldName]
  )
    result.push(containerCategoryById[FullContCategoryId1][fieldName]);
  if (
    FullContCategoryId2 &&
    !ContSerialNo2 &&
    containerCategoryById[FullContCategoryId1][fieldName]
  )
    result.push(containerCategoryById[FullContCategoryId2][fieldName]);
  return result;
}

function getContSerialNo(item) {
  if (!item) return null;
  const result = [];
  if (item?.ContSerialNo1?.ContSerialNo)
    result.push(item.ContSerialNo1.ContSerialNo);
  if (item?.ContSerialNo2?.ContSerialNo)
    result.push(item.ContSerialNo2.ContSerialNo);
  if (item?.FullContSerialNo1 && !item?.ContSerialNo1)
    result.push(item.FullContSerialNo1);
  if (item?.FullContSerialNo2 && !item?.ContSerialNo2)
    result.push(item.FullContSerialNo2);
  return result;
}
