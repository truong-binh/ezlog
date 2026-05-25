export const feeRow = (index, title) => {
  let column = [
    {
      text: `${index}`,
      width: { wpx: 'auto' },
      fillColor: '#c8ced3',
      style: 'fee'
    },
    {
      text: `${title}`,
      width: { wpx: 'auto' },
      colSpan: 6,
      fillColor: '#c8ced3',
      style: 'fee'
    },
    {
      text: '',
      width: { wpx: 'auto' }
    },
    {
      text: '',
      width: { wpx: 'auto' }
    },
    {
      text: '',
      width: { wpx: 'auto' }
    },
    {
      text: '',
      width: { wpx: 'auto' }
    },
    {
      text: '',
      width: { wpx: 'auto' }
    }
  ];
  return column;
};

export const totalColumn = (index, title, total, totalPayment, totalRepayment, type) => {
  const newType = 2;
  let column =
    newType === 2
      ? [
          {
            text: `${index}`,
            width: { wpx: 'auto' },
            style: 'number_format'
          },
          {
            text: `${title}`,
            width: { wpx: 'auto' },
            colSpan: 5,
            style: 'fee_total_title'
          },
          {
            text: '',
            width: { wpx: 'auto' }
          },
          {
            text: '',
            width: { wpx: 'auto' }
          },
          {
            text: '',
            width: { wpx: 'auto' }
          },
          {
            text: '',
            width: { wpx: 'auto' }
          },
          // {
          //   text: '',
          //   width: { wpx: 'auto' }
          // },
          {
            text: `${total}`,
            width: { wpx: 'auto' },
            style: 'fee_total'
          },
          {
            text: '',
            width: { wpx: 'auto' }
          },
          {
            text: `${totalPayment}`,
            width: { wpx: 'auto' },
            style: 'fee_total'
          },
          {
            text: `${totalRepayment}`,
            width: { wpx: 'auto' },
            style: 'fee_total'
          },
          {
            text: '',
            width: { wpx: 'auto' }
          }
        ]
      : [
          {
            text: `${index}`,
            width: { wpx: 'auto' },
            style: 'number_format'
          },
          {
            text: `${title}`,
            width: { wpx: 'auto' },
            colSpan: 5,
            style: 'fee_total_title'
          },
          {
            text: '',
            width: { wpx: 'auto' }
          },
          {
            text: '',
            width: { wpx: 'auto' }
          },
          {
            text: '',
            width: { wpx: 'auto' }
          },
          {
            text: '',
            width: { wpx: 'auto' }
          },
          // {
          //   text: '',
          //   width: { wpx: 'auto' }
          // },
          {
            text: `${total}`,
            width: { wpx: 'auto' },
            style: 'fee_total'
          },
          {
            text: '',
            width: { wpx: 'auto' }
          },
          {
            text: `${totalPayment}`,
            width: { wpx: 'auto' },
            style: 'fee_total'
          },
          {
            text: `${totalRepayment}`,
            width: { wpx: 'auto' },
            style: 'fee_total'
          },
          {
            text: '',
            width: { wpx: 'auto' }
          }
        ];
  return column;
};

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
    fontSize: 9,
    color: 'black',
    alignment: 'center'
  },
  author: {
    italics: true,
    alignment: 'right'
  },
  title: {
    fontSize: 12,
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
  number_format: {
    alignment: 'center'
  }
};

export const columnHeader = [
  {
    text: 'STT',
    width: { wpx: 'auto' },
    style: 'tableHeader'
  },
  {
    text: 'Nội dung chi phí',
    width: { wpx: 'auto' },
    style: 'tableHeader'
  },
  {
    text: 'Số cont',
    width: { wpx: 'auto' },
    style: 'tableHeader'
  },
  {
    text: 'ĐVT',
    width: { wpx: 'auto' },
    style: 'tableHeader'
  },
  {
    text: 'SL',
    width: { wpx: 'auto' },
    style: 'tableHeader'
  },
  {
    text: 'Đơn giá',
    width: { wpx: 'auto' },
    style: 'tableHeader'
  },
  // {
  //   text: 'Vat',
  //   width: { wpx: 'auto' },
  //   style: 'tableHeader'
  // },
  {
    text: 'Thành tiền',
    width: { wpx: 'auto' },
    style: 'tableHeader'
  },
  {
    text: 'Hóa đơn',
    width: { wpx: 'auto' },
    style: 'tableHeader'
  },
  //  {
  //    text: "Ngày hóa đơn",
  //    width: { wpx: "auto" },
  //  },
  {
    text: 'Tạm ứng',
    width: { wpx: 'auto' },
    style: 'tableHeader'
  },
  {
    text: 'Hoàn ứng',
    width: { wpx: 'auto' },
    style: 'tableHeader'
  },
  {
    text: 'Ghi chú',
    width: { wpx: 'auto' },
    style: 'tableHeader'
  }
];

export const columnHeaderKD = [
  {
    text: 'STT',
    width: { wpx: 'auto' },
    style: 'tableHeader'
  },
  {
    text: 'Nội dung chi phí',
    width: { wpx: 'auto' },
    style: 'tableHeader'
  },
  {
    text: 'Số cont',
    width: { wpx: 'auto' },
    style: 'tableHeader'
  },
  {
    text: 'ĐVT',
    width: { wpx: 'auto' },
    style: 'tableHeader'
  },
  {
    text: 'SL',
    width: { wpx: 'auto' },
    style: 'tableHeader'
  },
  {
    text: 'Đơn giá',
    width: { wpx: 'auto' },
    style: 'tableHeader'
  },
  {
    text: 'Thành tiền',
    width: { wpx: 'auto' },
    style: 'tableHeader'
  },
  {
    text: 'Hóa đơn',
    width: { wpx: 'auto' },
    style: 'tableHeader'
  },
  //  {
  //    text: "Ngày hóa đơn",
  //    width: { wpx: "auto" },
  //  },
  // {
  //   text: 'Tạm ứng',
  //   width: { wpx: 'auto' }
  // },
  // {
  //   text: 'Hoàn ứng',
  //   width: { wpx: 'auto' }
  // },
  {
    text: 'Ghi chú',
    width: { wpx: 'auto' },
    style: 'tableHeader'
  }
];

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
    label: 'Nội dung chi phí',
    index: 'StandardFeeName',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 200,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 3,
    label: 'Đơn vị tính',
    index: 'UnitId',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 4,
    label: '',
    index: 'x',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 30,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 5,
    label: 'Số lượng',
    index: 'Quantity',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 50,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 6,
    label: 'Đơn giá',
    index: 'UnitPrice',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 7,
    label: 'Vat',
    index: 'UnitPrice',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 8,
    label: 'Thành tiền',
    index: 'TotalAmount',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 9,
    label: 'Hóa đơn',
    index: 'bill',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 10,
    label: 'Ngày hóa đơn',
    index: 'date',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 11,
    label: 'Tạm ứng',
    index: 'TotalAmount111',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 12,
    label: 'Hoàn ứng',
    index: 'TotalAmount12',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 200,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 13,
    label: 'Ghi chú',
    index: 'Note',
    DisplayStatus: false,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 14,
    label: 'Chức năng',
    index: 'TotalAmount1',
    DisplayStatus: false,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  }
];
