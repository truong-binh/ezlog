export const styleExportFile = {
  header: {
    fontSize: 13,
    bold: true,
    margin: [0, 15, 5, 10],
    alignment: 'center'
  },
  subheader: {
    fontSize: 11,
    bold: true,
    margin: [100, 0, 0, 5],
    alignment: 'left'
  },
  tableExample: {
    margin: [0, 5, 0, 15]
  },
  tableOpacityExample: {
    margin: [0, 5, 0, 15],
    fillColor: 'blue',
    fillOpacity: 0.3
  },
  tableHeader: {
    bold: true,
    fontSize: 12,
    color: 'black'
  },
  author: {
    italics: true,
    alignment: 'right',
    fontSize: 10
  },
  title: {
    fontSize: 11,
    bold: true,
    margin: [100, 0, 0, 5],
    alignment: 'left'
  },
  fee: {
    bold: true
  },
  break: {
    background: 'red'
  },
  fee_total: {
    bold: true,
    italics: true,
    alignment: 'right'
  },
  fee_total_title: {
    bold: true,
    italics: true
  },
  fomat_currency: {
    alignment: 'right'
  },
  sign: {
    fontSize: 10
  },
  'total-title': {
    alignment: 'center',
    bold: true
  },

  'total-money': {
    bold: true,
    alignment: 'right'
  },
  money: {
    alignment: 'right'
  },
  table: {
    fontSize: 11
  }
};

export const getTimeBill = () => {
  let date = new Date();
  let dateCurrent = date.getDate();
  let monthCurrent = date.getMonth() + 1;
  let yearCurrent = date.getFullYear();
  let result = {
    date: dateCurrent < 10 ? '0' + dateCurrent : dateCurrent,
    month: monthCurrent < 10 ? '0' + monthCurrent : monthCurrent,
    year: yearCurrent
  };
  return result;
};

export const columnHeaderExcel = [
  {
    Id: 1,
    label: 'STT',
    index: 'no',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 50,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 2,
    label: 'Ngày',
    index: 'Date',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 200,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 3,
    label: 'Số',
    index: 'Number',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 4,
    label: 'Số xe',
    index: 'CarNo',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 30,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 5,
    label: 'Nội dung',
    index: 'Content',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 50,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 6,
    label: 'Số tiền',
    index: 'TotalMoney',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  }
];
export const styleExportFileOtherFee = {
  header: {
    fontSize: 12,
    bold: true,
    margin: [0, 25, 5, 10],
    alignment: 'center'
  },
  subheader: {
    fontSize: 9,
    bold: false,
    margin: [20, 0, 0, 5],
    alignment: 'left'
  },
  tableExample: {
    margin: [0, 5, 0, 15]
  },
  tableOpacityExample: {
    margin: [0, 5, 0, 15],
    fillColor: 'blue',
    fillOpacity: 0.3
  },
  tableHeader: {
    bold: true,
    fontSize: 12,
    color: 'black'
  },
  author: {
    italics: true,
    alignment: 'right',
    fontSize: 10
  },
  title: {
    fontSize: 11,
    bold: true,
    margin: [20, 0, 0, 5],
    alignment: 'left'
  },
  fee: {
    bold: true
  },
  break: {
    background: 'red'
  },
  fee_total: {
    bold: true,
    italics: true,
    alignment: 'right'
  },
  fee_total_title: {
    bold: true,
    italics: true
  },
  fomat_currency: {
    alignment: 'right'
  },
  sign: {
    fontSize: 10
  },
  'total-title': {
    alignment: 'center',
    bold: true
  },

  'total-money': {
    bold: true,
    alignment: 'right'
  },
  money: {
    alignment: 'right'
  },
  table: {
    fontSize: 11
  }
};
