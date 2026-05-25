import { isNullOrEmpty } from 'commons/utils';
import dayjs from 'dayjs';

export const newDayjs = dayjs();

export const formatDateToDDMMYYYYString = (time) => {
  if (isNullOrEmpty(time)) return '';
  return dayjs(time).format('DD/MM/YYYY');
};

export const formatDateToYYYYMMDD = (time) => {
  if (isNullOrEmpty(time)) return null;
  return dayjs(time).format('YYYYMMDD');
};

export const formatDateTimeString = (time) => {
  if (isNullOrEmpty(time)) return '';
  return dayjs(time).format('DD/MM/YYYY HH:mm:ss');
};

export const initDateForInputField = (defaultTime, isInitDateNow = true) => {
  if (isNullOrEmpty(defaultTime)) {
    if (isInitDateNow) {
      return dayjs().format('YYYY-MM-DD');
    }
    return null;
  }
  return dayjs(defaultTime).format('YYYY-MM-DD');
};

export const initDateTimeForInputField = (defaultTime, isInitDateNow = true) => {
  if (isNullOrEmpty(defaultTime)) {
    if (isInitDateNow) {
      return dayjs().format('YYYY-MM-DDTHH:mm:ss');
    }
    return null;
  }
  return dayjs(defaultTime).format('YYYY-MM-DDTHH:mm:ss');
};

export const calculateDiffTime = (start, end, type) => {
  const initStartTime = dayjs(start);
  const initEndTime = dayjs(end);
  const diff = Math.abs(initEndTime.diff(initStartTime, type));
  return diff;
};

export const initMonthYearForInputSearch = (defaultTime, isInitDateNow = true) => {
  if (isNullOrEmpty(defaultTime)) {
    if (isInitDateNow) {
      return dayjs().format('YYYY-MM');
    }
    return null;
  }
  return dayjs(defaultTime).format('YYYY-MM');
};

export const formatTimeString = (time) => {
  if (isNullOrEmpty(time)) return '';
  return dayjs(time).format('HH:mm');
};

export function getFirstAndLastDateOfMonth(date) {
  const dateSelected = dayjs(date);
  const year = dateSelected.format('YYYY');
  const month = dateSelected.format('M');
  const firstDate = new Date(year, month - 1, 1);
  const lastDate = new Date(year, month, 0);
  const firstDateStringToSearch = initDateForInputField(firstDate);
  const lastDateStringToSearch = initDateForInputField(lastDate);
  const result = { firstDay: firstDateStringToSearch, lastDay: lastDateStringToSearch };
  return result;
}
