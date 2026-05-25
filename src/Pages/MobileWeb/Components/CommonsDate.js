export const addDate = (dateNo) => {
  let date = new Date();
  date.setDate(date.getDate() + dateNo);
  return date;
};

export const removeDate = (dateNo) => {
  let date = new Date();
  date.setDate(date.getDate() - dateNo);
  return date;
};

export const parseDateToStringSearch = (time) => {
  let date = new Date(time);
  let dateString = parseInt(date.getDate()) < 10 ? '0' + date.getDate() + '' : date.getDate();
  let monthString = parseInt(date.getMonth() + 1) < 10 ? '0' + (date.getMonth() + 1) + '' : date.getMonth() + 1;
  let year = date.getFullYear();
  let result = year + '-' + monthString + '-' + dateString;
  return result;
};

export const sliceDate = (date) => {
  if (date) {
    return date.slice(0, 10) + '';
  } else {
    return '';
  }
};
