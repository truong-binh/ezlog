import React from 'react';
import WarningBadge from 'views/WarningBadge';

export function preprocessingReportsForDetailTireReport(reports, pagination) {
  if (reports && reports.length === 0) return [];
  const result = Array.isArray(reports)
    ? reports.map((item, i) => {
        const prePlateNo = item.PrePlateNo ? item.PrePlateNo : null;
        const plateNo = item.PlateNo ? item.PlateNo : null;
        const licensePlate = prePlateNo && plateNo ? prePlateNo + '-' + plateNo : '';
        const oldLicensePlate =
          item.PrevPrePlateNo !== null && item.PrePlateNo !== null ? item.PrevPrePlateNo + '-' + item.PrevPlateNo : '';
        return {
          ...item,
          index: i + 1,
          LicensePlate: licensePlate,
          Serial: item.SerialNo ?? '',
          TractorTrailerType: '',
          ReplaceInDistanceOnKm: getValueKm(item.InsertOdometerIndex),
          ReplaceOutDistanceOnKm: '',
          RunningDistanceOnKm: getValueKm(item.OdometerIndex),
          InputDate: item.ImportMeterIndexDate,
          UsageDuration: item.UseTime,
          UsageMonth: item.WarrantyPeriod,
          Status: getStatus(item.Status),
          Status2: getStatus2(item.Status),
          KmBeforeReuse: getValueKm(item.MovedOdometerIndex),
          DaysBeforeReuse: item.UsedTime,
          TotalRunningKm: getValueKm(item.MovedOdometerIndexTotal),
          Note: '',
          SparepartName: item.SparePartName,
          CarType: 'Xe đầu kéo',
          TirePosition: item.TirePosition,
          UsagePercent: item.UsagePercent ? item.UsagePercent + ' %' : '',

          oldLicensePlate: oldLicensePlate,
          oldSemiTrailerNo: item.PrevSemiTrailerNo,
          oldTirePosition: item.PrevPosition,
          oldUsageDuration: item.PrevUsedTime
        };
      })
    : [];

  return result;
}

function getStatus(status) {
  switch (status) {
    case 2:
      return <WarningBadge label="Sắp hết hạn sử dụng" />;
    case 3:
      return <WarningBadge color="secondary" label="Quá hạn" />;
    default:
      return <WarningBadge color="success" label="Trong hạn sử dụng" />;
  }
}
function getStatus2(status) {
  switch (status) {
    case 2:
      return 'Sắp hết hạn sử dụng';
    case 3:
      return 'Quá hạn';
    default:
      return 'Trong hạn sử dụng';
  }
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
