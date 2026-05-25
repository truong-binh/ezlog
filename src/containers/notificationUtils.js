import { isEmptyArray, isNull, isNullOrEmpty, sliceDate } from 'commons/utils';
import moment from 'moment';

export function getDateString(date) {
  if (isNull(date)) {
    return null;
  } else {
    return date.slice(0, 10);
  }
}

export function compareTwoDate(date1, date2) {
  const same = date1.getDate() === date2.getDate();
  return same;
}

export function createWarning(cont) {
  const containerReturnDate = getDateString(cont.ContainerReturnDate ?? null);
  const demurrageDeadline = getDateString(cont?.Consignment?.DemurrageDeadline ?? null);
  const containerReturnDeadline = getDateString(cont?.Consignment?.ContainerReturnDeadline ?? null);
  const yardsSavingTerm = getDateString(cont?.Consignment?.StorageDeadline ?? null);
  const deadLines = [demurrageDeadline, containerReturnDeadline, yardsSavingTerm];
  const newDate = new Date();
  let flag = false;

  if (
    deadLines.every((el) => {
      return !el;
    })
  ) {
    flag = false;
  } else {
    if (containerReturnDate) {
      const initContainerReturnDate = new Date(containerReturnDate);
      const same = compareTwoDate(initContainerReturnDate, newDate);
      if (same) {
        flag = true;
      }
    } else {
      const deadLinesHasValue = deadLines.filter((el) => {
        return el;
      });
      if (deadLinesHasValue.length === 1) {
        const initDateCompare = new Date(deadLinesHasValue[0]);
        const same = compareTwoDate(initDateCompare, newDate);

        if (same) {
          flag = true;
        }
      } else {
        const sortedActivities = deadLinesHasValue.slice().sort((a, b) => new Date(a) - new Date(b));
        const initDateCompare = new Date(sortedActivities[0]);
        const same = compareTwoDate(initDateCompare, newDate);
        if (same) {
          flag = true;
        }
      }
    }
  }

  return flag;
}

export function filterCont(conts) {
  if (isNull(conts) || isEmptyArray(conts)) return [];
  const mappingCont = conts.map((el, i) => {
    return {
      ...el,
      warning: createWarning(el)
    };
  });
  const contsWithWarningStatus = mappingCont.filter((el) => {
    return el.warning;
  });
  return contsWithWarningStatus;
}

export function filterCutOffDate(data) {
  if (isNullOrEmpty(data)) return [];
  const filterDatas = data.filter((el) => {
    const cutOffDate = sliceDate(el?.CutOffDate);
    const newDate = moment().format('YYYY-MM-DD');
    return cutOffDate === newDate;
  });
  return filterDatas;
}
