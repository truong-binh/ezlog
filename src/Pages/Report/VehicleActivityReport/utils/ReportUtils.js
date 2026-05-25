import * as MathUtils from 'commons/MathUtils';
import { composePlateNo, isNull, isNullOrEmpty } from 'commons/utils';
import { TRUCKING_TYPE } from 'const/common';

const COMMON_FIELDS = ['PrePlateNo', 'PlateNo', 'OilPrice', 'TransportCompany', 'CustomerName'];
const COMPOSITE_KEY = ['PrePlateNo', 'PlateNo'];
const COMPOSITE_KEY_CUSTOMER = ['CustomerName'];
const SUMMARY_FIELDS = [
  'TripNumber',
  'MovementDistance',
  'StandardOil',
  'OilMoney',
  'ContTripNumber',
  'BulkTripNumber',
  'Weight'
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
        const stt = pagination.pageSize * (pagination.pageNo - 1) + index + 1;
        return {
          ...report,
          index: stt,
          tractorTrailerTxt: composePlateNo(report),
          TripNumber: report.TruckingTypeId ? 1 : 0,
          Weight: report.DeliveryWeight,
          DeliveryWeight: MathUtils.formatNumberToReadableString(report.DeliveryWeight),
          ContTripNumber: report.TruckingTypeId === TRUCKING_TYPE.CONT ? 1 : 0,
          BulkTripNumber: report.TruckingTypeId === TRUCKING_TYPE.BULK ? 1 : 0,
          OilPrice: Math.round(report.OilPrice ?? 0),
          OilMoney: Math.round(report.OilMoney ?? 0)
        };
      })
    : [];
  return indexedReports;
}

function getCompositeKeyValue(report, activeTab) {
  const key = activeTab === 0 ? COMPOSITE_KEY : COMPOSITE_KEY_CUSTOMER;
  return key.reduce((acc, element, index) => {
    const elementValue = report[element];
    const result = elementValue ? acc + elementValue : acc;
    return result;
  }, '');
}

function initializeReport(report, compositeKey) {
  const convertedReport = { compositeKey };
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

  return convertedReport;
}

function pushSummaryField(convertedReport, report) {
  Object.keys(report).forEach((prop) => {
    if (SUMMARY_FIELDS.includes(prop)) {
      convertedReport[prop].push(report[prop]);
    }
  });
}

export function preprocessingReportsForDetail(reports, pagination, activeTab) {
  if (reports[0] && reports[0].Id) {
    return [];
  }
  const indexedReports = getIndexReports(reports, pagination);
  const convertedReports = [];
  indexedReports.forEach((report) => {
    const compositeKey = getCompositeKeyValue(report, activeTab);
    let convertedReport = findConvertedReportsByCompositeKey(convertedReports, compositeKey);
    if (!convertedReport) {
      convertedReport = initializeReport(report, compositeKey);
      convertedReports.push(convertedReport);
    }
    pushSummaryField(convertedReport, report);
  });
  return convertedReports;
}

const isZero = (num) => isNull(num) || num === 0;

function processSummaryData(convertedReports) {
  convertedReports.forEach((report, reportIndex) => {
    Object.keys(report).forEach((prop, index) => {
      const propIsNotCommonField = !COMMON_FIELDS.includes(prop);
      const propIsSummaryField = SUMMARY_FIELDS.includes(prop);
      const propIsIndex = prop === 'index';
      if (propIsIndex) {
        report[prop] = reportIndex + 1;
      } else if (propIsSummaryField) {
        report[prop] = MathUtils.sum(...report[prop]);
      } else if (propIsNotCommonField && !propIsSummaryField) {
        report[prop] = '';
      }
    });
    const AverageMovementDistance = isZero(report['TripNumber'])
      ? 0
      : report['MovementDistance'] / report['TripNumber'];
    // console.log('AverageMovementDistance', AverageMovementDistance);
    report['AverageMovementDistance'] = Math.round(AverageMovementDistance * 100) / 100;
    report['StandardOil'] = Math.round(report.StandardOil * 100) / 100;

    report['OilPrice'] = Number(parseFloat(report['OilMoney'] / report['StandardOil']).toFixed(1));

    report['OilMoney'] = Math.round(report.OilMoney * 100) / 100;

    report['tractorTrailerTxt'] = composePlateNo(report);
  });
}

export function preprocessingReportsForSummary(reports, pagination, activeTab) {
  // console.log(activeTab);
  if (reports[0] && reports[0].Id) {
    return [];
  }
  const convertedReports = preprocessingReportsForDetail(reports, pagination, activeTab);
  processSummaryData(convertedReports);
  return convertedReports;
}
