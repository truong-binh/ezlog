import { convertToNumber } from 'commons/formatedNumber';
import { isNullOrEmpty, monthDiff, sliceDate } from 'commons/utils';
import { fommatCurrency } from 'commons/ValidateEditable';
import differenceInCalendarDays from 'date-fns/differenceInCalendarDays';
import subMonths from 'date-fns/subMonths';

export function processingDataAnnualFees(data) {
  if (isNullOrEmpty(data)) return [];
  const results = data.map((el, i) => {
    const effectiveDate = el.EffectiveDate ? sliceDate(el.EffectiveDate) : null;
    const depreciation = convertToNumber(el.Depreciation ?? 0);
    const unitPrice = convertToNumber(el.UnitPrice ?? 0);
    const firstMonthDepreciation = convertToNumber(el.FirstMonthDepreciation ?? 0);
    const expire = parseInt(el.Expire);
    const params = { effectiveDate, unitPrice, expire, depreciation, firstMonthDepreciation };
    const totalDiff = calculateTotalDiff(params);
    const WarningStatus = getStatusExpired(el.ExpireDate, el.IsActive);
    return {
      ...el,
      TotalDiff: convertToNumber(totalDiff),
      WarningStatus
    };
  });
  return results;
}

function calculateTotalDiff(values) {
  let diffValues = null;
  const { effectiveDate, unitPrice, depreciation, firstMonthDepreciation } = values;
  const initDate = new Date();
  const initEffectiveDate = new Date(effectiveDate);
  const monthDiffNum = monthDiff(initEffectiveDate, initDate);
  // console.log('monthDiffNum', monthDiffNum, values);
  if (effectiveDate) {
    if (monthDiffNum === 1) {
      const value = parseInt(convertToNumber(unitPrice) - convertToNumber(firstMonthDepreciation));
      diffValues = value <= 0 ? 0 : value;
    } else {
      const totalDepreciationFromSecondMonth = parseInt(convertToNumber(depreciation) * (monthDiffNum - 1));
      const value = parseInt(
        convertToNumber(unitPrice) - convertToNumber(firstMonthDepreciation) - totalDepreciationFromSecondMonth
      );
      diffValues = value <= 0 ? 0 : value;
    }
  } else {
    diffValues = '-';
  }
  return diffValues;
}
export const getStatusExpired = (expireDate, IsActive) => {
  let status = UNEXPIRED_STATUS;

  const moment = new Date();
  const ExpireDate = new Date(expireDate);
  const DueDate = subMonths(ExpireDate, 1);

  const diffExpired = differenceInCalendarDays(ExpireDate, moment);
  const diffDue = differenceInCalendarDays(DueDate, moment);

  if (IsActive) {
    // trước ngày hết hạn một tháng => còn hạn
    // cảnh báo đến hạn từ trước 1 tháng đến trước ngày quá hạn 3 ngày
    // cảnh báo hết hạn từ trước 2 ngày (3 ngày tính cả ngày quá hạn) đến ngày quá hạn
    // cảnh báo quá hạn sau ngày quá hạn
    status =
      diffDue > 0
        ? UNEXPIRED_STATUS
        : diffExpired >= 3
        ? DUE_STATUS
        : diffExpired >= 0 && diffExpired <= 2
        ? EXPIRED_STATUS
        : diffExpired < 0
        ? OVERDUE_STATUS
        : status;
    // status =
  } else {
    status = COMPLETE_STATUS;
  }

  return WarningStatus[status];
};
const COMPLETE_STATUS = 4;
const OVERDUE_STATUS = 3;
const EXPIRED_STATUS = 2;
const DUE_STATUS = 1;
const UNEXPIRED_STATUS = 0;

const WarningStatus = [
  {
    value: 1,
    label: 'Còn hạn',
    color: 'success'
  },
  {
    value: 2,
    label: 'Đến hạn',
    color: 'warning'
  },
  {
    value: 3,
    label: 'Hết hạn',
    color: 'danger'
  },
  {
    value: 4,
    label: 'Quá hạn',
    color: 'secondary'
  },
  {
    value: 5,
    label: 'Hoàn thành',
    color: 'info'
  }
];
