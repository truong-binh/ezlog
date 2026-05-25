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
      colSpan: 10,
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
    },
    // {
    //   text: '',
    //   width: { wpx: 'auto' }
    // },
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

export const totalColumn = (title, total) => {
  let column = [
    {
      text: '',
      width: { wpx: 'auto' }
    },
    {
      text: `${title}`,
      width: { wpx: 'auto' },
      colSpan: 5,
      style: 'total_field_title'
    },
    {
      text: 'Số cont',
      width: { wpx: 'auto' },
      style: 'title_table'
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
      style: 'total_field'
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

export const columnHeader = [
  {
    text: 'STT',
    width: { wpx: 'auto' },
    style: 'title_table'
  },
  {
    text: 'Nội dung chi phí',
    width: { wpx: 'auto' },
    style: 'title_table'
  },
  {
    text: 'Số cont',
    width: { wpx: 'auto' },
    style: 'title_table'
  },
  {
    text: 'ĐVT / Số lượng',
    width: { wpx: 'auto' },
    colSpan: 3,
    style: 'title_table'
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
    text: 'Đơn giá',
    width: { wpx: 'auto' },
    style: 'title_table'
  },
  // {
  //   text: 'Vat',
  //   width: { wpx: 'auto' },
  //   style: 'title_table'
  // },
  {
    text: 'Thành tiền',
    width: { wpx: 'auto' },
    style: 'title_table'
  },
  {
    text: 'Người tạm ứng',
    width: { wpx: 'auto' },
    style: 'title_table'
  },
  {
    text: 'Ghi chú',
    width: { wpx: 'auto' },
    style: 'title_table'
  }
];

export const styleExportFile = {
  header: {
    fontSize: 15,
    bold: true,
    margin: [0, 25, 5, 10],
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
    alignment: 'right'
  },
  title: {
    fontSize: 16,
    bold: true,
    margin: [100, 0, 0, 5],
    alignment: 'left'
  },
  fee: {
    bold: true
  },
  title_table: {
    bold: true
  },
  total_field: {
    italics: true,
    bold: true,
    alignment: 'right'
  },
  total_field_title: {
    italics: true,
    bold: true
  },
  fomat_currency: {
    alignment: 'right'
  }
};

// export const styleExportFile = {
//   header: {
//     fontSize: 15,
//     bold: true,
//     margin: [0, 50, 5, 10],
//     alignment: "center",
//   },
//   subheader: {
//     fontSize: 14,
//     bold: true,
//     margin: [100, 0, 0, 5],
//     alignment: "left",
//   },
//   tableExample: {
//     margin: [0, 5, 0, 15],
//   },
//   tableOpacityExample: {
//     margin: [0, 5, 0, 15],
//     fillColor: "blue",
//     fillOpacity: 0.3,
//   },
//   tableHeader: {
//     bold: true,
//     fontSize: 13,
//     color: "black",
//   },
//   author: {
//     italics: true,
//     alignment: "right",
//   },
//   title: {
//     fontSize: 16,
//     bold: true,
//     margin: [100, 0, 0, 5],
//     alignment: "left",
//   },
//   fee: {
//     bold: true,
//   },
//   break: {
//     background: "red",
//   },
// };

export const columnHeaderExcel = [
  {
    Id: 1,
    label: 'STT',
    index: 'no',
    DisplayStatus: false,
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
    Size: 100,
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
    Size: 150,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 7,
    label: 'Vat',
    index: 'Vat',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 15,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 8,
    label: 'Thành tiền',
    index: 'TotalAmount',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 150,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 9,
    label: 'Ghi chú',
    index: 'Note',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 200,
    bodyStyle: { minWidth: '150px' }
  },
  {
    Id: 10,
    label: 'Trạng thái',
    index: 'Status',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 11,
    label: 'Chức năng',
    index: 'Note',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  }
];
