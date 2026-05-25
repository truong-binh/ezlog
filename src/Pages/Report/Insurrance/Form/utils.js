import { addProperty } from 'commons/columnTreeUtils';
import React from 'react';
import WarningBadge from 'views/WarningBadge';

export function preprocessingReportsForDetailTireReport(reports, pagination) {
  if (reports && reports.length === 0) return [];
  // lọc hiển thị total > 0
  const result = reports
    .map((item, i) => {
      const prePlateNo = item.PrePlateNo ? item.PrePlateNo : null;
      const plateNo = item.PlateNo ? item.PlateNo : null;
      const licensePlate = prePlateNo && plateNo ? prePlateNo + '-' + plateNo : '';
      const TotalFee = item.CivilLiabilityInsuranceFee + item.AssetInsuranceFee;
      return {
        ...item,
        PlateNo: licensePlate,
        index: i + 1,
        LicensePlate: licensePlate,
        TractorTrailerType: '',
        CarType: 'Xe đầu kéo',
        TotalFee
      };
    })
    .filter((item) => item.TotalFee > 0);

  return result;
}

function getStatus(status) {
  switch (status) {
    case 2:
      return <WarningBadge label="Sắp hết hạn sử dụng" />;
    case 3:
      return <WarningBadge label="Quá hạn" />;
    default:
      return <WarningBadge label="Trong hạn sử dụng" />;
  }
}

export const getValueKm = (value) => {
  console.log('value', value);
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

export function checkAddPropertiesColumns(columns, customSetting) {
  const result = customSetting ? addProperty(columns, customSetting) : columns;
  return result;
}
