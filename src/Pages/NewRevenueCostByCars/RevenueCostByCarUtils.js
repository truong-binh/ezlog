import { sum, toFloat } from 'commons/MathUtils';
import { isNullOrEmpty } from 'commons/utils';

const COMMON_FIELDS = ['StartDate', 'CarsNo', 'GoodsType'];
const COMPOSITE_KEY = ['PrePlateNo', 'PlateNo'];
const SUMMARY_FIELDS = [
  'TruckingFeeContract',
  'Revenue',
  'TransportationMoney',
  'OverTimeMoney',
  'TicketFee',
  'OilMoney',
  'IncurredFee',
  'TravelFees',
  'MealAllowance',
  'LawFee',
  'OtherFee',
  'TotalCost',
  'Total',
  'ProfitRate',
  'ProfitTruckingFeeContract',
  'ProfitWastageMoney',
  'ProfitTotalCost',
  'DriversTotalCost',
  'TotalInput',
  'InputFees',
  'RepairingFee',
  'WastageMoney',
  'CostWithoutMealFee',
  'WashFee'
];
const SUM_FIELDS_DETAILS_TAB = [
  'InvestmentProfit',
  'DriversProfit',
  'VehiclesProfit',
  'ProfitRepairs',
  'ProfitTotalOilMoney',
  'ProfitAnnualMoney',
  'VETC',
  'DriversRepairingFee',
  'TotalOilMoney',
  'InvestorRepairFee',
  'AnnualMoney'
];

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
        const stt = (pagination ? pagination.pageSize * (pagination.pageNo - 1) : 0) + index + 1;
        const RegistrationFee = report.RegistrationFee ?? 0;
        const Insurance = report.Insurance ?? 0;
        const TruckingFee = report.TruckingFee ?? 0;
        const ProfitTotalCost = report.TotalCost ?? 0;

        const TransportationMoney = report.TransportationMoney ?? 0;
        const OverTimeMoney = report.OverTimeMoney ?? 0;
        const TotalInput = TransportationMoney;

        const ProfitTruckingFeeContract = TruckingFee + OverTimeMoney;

        const AnnualMoney = RegistrationFee + Insurance;
        const TotalOilMoney = report.FillUpFuelMoney;
        const ProfitTotalOilMoney = TotalOilMoney ?? 0;
        const ProfitWastageMoney = report.WastageMoney ?? 0;

        const InputFees =
          ((TruckingFee + OverTimeMoney - ProfitWastageMoney - (report.CompensationGood ?? 0)) *
            (100 - (report.ProfitRate == null ? 100 : report.ProfitRate))) /
          100;
        const InvestorRepairFee = report.InvestorRepairFee ?? 0;

        const DriversRepairingFee = report.DriverRepairFee ?? 0;
        const VETC = report.VETC ?? 0;
        const TotalOutput = report.CostWithoutMealFee + ProfitTotalOilMoney + DriversRepairingFee + VETC;
        const VehiclesProfit =
          ProfitTruckingFeeContract -
          ProfitTotalCost -
          ProfitWastageMoney -
          report.CompensationGood -
          DriversRepairingFee -
          ProfitTotalOilMoney -
          AnnualMoney;
        return {
          ...report,
          STT: stt,
          CarsNo: `${report.PrePlateNo ?? ''}-${report.PlateNo ?? ''}`,
          Routes: `${report.StartingPoint ?? ''}-${report.Destination ?? ''}`,
          AnnualMoney: toFloat(AnnualMoney),
          ProfitTruckingFeeContract: toFloat(ProfitTruckingFeeContract),
          ProfitTotalOilMoney: toFloat(ProfitTotalOilMoney),
          ProfitAnnualMoney: toFloat(AnnualMoney),
          ProfitWastageMoney: toFloat(ProfitWastageMoney),
          ProfitTotalCost: toFloat(ProfitTotalCost),
          ProfitRepairs: toFloat(report.RepairingFee ?? 0),
          VehiclesProfit: toFloat(VehiclesProfit),
          DriversTotalCost: toFloat(report.CostWithoutMealFee),
          DriversRepairingFee: toFloat(DriversRepairingFee),
          TotalInput: toFloat(TotalInput),
          DriversProfit: toFloat(TotalInput - TotalOutput),
          InputFees: toFloat(InputFees),
          InvestmentProfit: toFloat(InputFees - InvestorRepairFee - AnnualMoney),
          TotalOilMoney: toFloat(TotalOilMoney),
          CompensationGood: toFloat(report.CompensationGood)
        };
      })
    : [];
  return indexedReports;
}

export function preprocessingReportsForDetail(reports, pagination) {
  if (reports[0] && reports[0].Id) {
    return [];
  }
  const roundedReports = reports.map((item) => {
    return { ...item, Total: Math.round(item.Total), OilMoney: Math.round(item.OilMoney) };
  });
  const indexedReports = getIndexReports(roundedReports, pagination);
  const convertedReports = [];
  indexedReports.forEach((report) => {
    const compositeKey = COMPOSITE_KEY.reduce((acc, element, index) => {
      const elementValue = report[element];
      const result = elementValue ? acc + elementValue : acc;
      return result;
    }, '');
    let convertedReport = findConvertedReportsByCompositeKey(convertedReports, compositeKey);
    if (!convertedReport) {
      convertedReport = {};
      convertedReport.compositeKey = compositeKey;
      Object.keys(report).forEach((prop) => {
        if (COMMON_FIELDS.includes(prop)) {
          const propValue = report[prop];
          if (!propValue || !convertedReport[prop]) {
            convertedReport[prop] = report[prop];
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
    });
  });
  const results = calSummaryDetailTab(convertedReports);
  return results;
}

function calSummaryDetailTab(convertedReports) {
  return convertedReports.map((report) => {
    SUM_FIELDS_DETAILS_TAB.forEach((item) => {
      report[item] = report[item].reduce((sum, dis) => toFloat(sum + dis), 0);
    });
    return report;
  });
}

export function preprocessingReportsForSummary(reports, pagination) {
  if (reports[0] && reports[0].Id) {
    return [];
  }
  const convertedReports = preprocessingReportsForDetail(reports, pagination);
  convertedReports.forEach((report) => {
    Object.keys(report).forEach((prop) => {
      const propIsNotCommonField = !COMMON_FIELDS.includes(prop) && !SUM_FIELDS_DETAILS_TAB.includes(prop);
      const propIsSummaryField = SUMMARY_FIELDS.includes(prop);
      const propIsIndex = prop === 'STT';
      const OilMoney = prop === 'OilMoney';
      if (OilMoney) {
        report[prop] = sum(...report[prop]);
      } else if (propIsIndex) {
        report[prop] =
          report[prop] && Array.isArray(report[prop]) && report[prop].length > 2
            ? report[prop].slice(0, 1) + '...' + report[prop].slice(-1)
            : report[prop].join(', ');
      } else if (propIsNotCommonField && propIsSummaryField) {
        report[prop] = sum(...report[prop]);
      } else if (propIsNotCommonField && !propIsSummaryField) {
        report[prop] = '';
      }
    });
  });
  return convertedReports;
}
export const summaryDetailColumns = [
  'TicketFee',
  'WashFee',
  'OilMoney',
  'IncurredFee',
  'MealAllowance',
  'LawFee',
  'OtherFee',
  'TotalCost',
  'CostWithoutMealFee',
  'ProfitTruckingFeeContract',
  'ProfitTotalCost',
  'ProfitRepairs',
  'ProfitTotalOilMoney',
  'ProfitAnnualMoney',
  'ProfitWastageMoney',
  'VehiclesProfit',
  'TotalInput',
  'TransportationMoney',
  'OverTimeMoney',
  'DriversTotalCost',
  'TotalOilMoney',
  'DriversRepairingFee',
  'AnnualMoney',
  'WastageMoney',
  'DriversProfit',
  'InputFees',
  'InvestorRepairFee',
  'InvestmentProfit',
  'VETC',
  'CompensationGood'
];

export const summarySummaryColumns = [
  'TicketFee',
  'WashFee',
  'OilMoney',
  'IncurredFee',
  'MealAllowance',
  'LawFee',
  'OtherFee',
  'TotalCost',
  'CostWithoutMealFee',
  'ProfitTruckingFeeContract',
  'ProfitTotalCost',
  'ProfitRepairs',
  'ProfitTotalOilMoney',
  'ProfitAnnualMoney',
  'ProfitWastageMoney',
  'VehiclesProfit',
  'TransportationMoney',
  'OverTimeMoney',
  'DriversTotalCost',
  'TotalOilMoney',
  'DriversRepairingFee',
  'AnnualMoney',
  'WastageMoney',
  'DriversProfit',
  'InputFees',
  'InvestorRepairFee',
  'InvestmentProfit',
  'VETC',
  'CompensationGood'
];
