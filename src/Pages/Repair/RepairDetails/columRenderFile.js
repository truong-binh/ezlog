export const totalColumn = (title, total, repairFee) => {
  let column = [
    {
      text: '',
      width: { wpx: 'auto' }
    },
    {
      text: `${title}`,
      width: { wpx: 'auto' },
      colSpan: 7,
      style: 'total_title'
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
      text: `${repairFee}`,
      width: { wpx: 'auto' },
      alignment: 'right',
      style: 'total_fee'
    },
    {
      text: '',
      width: { wpx: 'auto' }
    },
    {
      text: `${total}`,
      width: { wpx: 'auto' },
      alignment: 'right',
      style: 'total_fee',
      colSpan: 1
    }
  ];
  return column;
};

export const totalRepairColumn = (title, total, repairFee) => {
  let column = [
    {
      text: '',
      width: { wpx: 'auto' }
    },
    {
      text: `${title}`,
      width: { wpx: 'auto' },
      colSpan: 6,
      style: 'total_title'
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
      text: `${repairFee}`,
      width: { wpx: 'auto' },
      alignment: 'right',
      style: 'total_fee'
    },
    {
      text: '',
      width: { wpx: 'auto' }
    },
    {
      text: `${total}`,
      width: { wpx: 'auto' },
      style: 'total_fee',
      alignment: 'right'
    }
  ];
  return column;
};

export const columnHeader = [
  {
    text: 'STT',
    width: { wpx: 'auto' },
    style: 'headerTable'
  },
  {
    text: 'Mã Phụ tùng',
    width: { wpx: 'auto' },
    style: 'headerTable'
  },
  {
    text: 'Tên phụ tùng',
    width: { wpx: 'auto' },
    style: 'headerTable'
  },
  //   {
  //     text: 'Phiếu xuất',
  //     width: { wpx: 'auto' },
  //     style: 'headerTable'
  //   },
  {
    text: 'Số seri',
    width: { wpx: 'auto' },
    style: 'headerTable'
  },
  {
    text: 'Nội dung hỏng',
    width: { wpx: 'auto' },
    style: 'headerTable'
  },
  {
    text: 'Số lượng ',
    width: { wpx: 'auto' },
    style: 'headerTable'
  },
  {
    text: 'Đơn giá',
    width: { wpx: 'auto' },
    style: 'headerTable'
  },
  {
    text: 'Phí nhân công (VNĐ)',
    width: { wpx: 'auto' },
    style: 'headerTable'
  },
  {
    text: 'Phí gia công (VNĐ)',
    width: { wpx: 'auto' },
    style: 'headerTable'
  },
  {
    text: 'Thành tiền (VND)',
    width: { wpx: 'auto' },
    style: 'headerTable'
  }
];

export const styleExportFile = {
  header: {
    fontSize: 15,
    bold: true,
    margin: [0, 50, 5, 10],
    alignment: 'center'
  },
  subheader: {
    fontSize: 13,
    bold: true,
    margin: [100, 0, 0, 5],
    alignment: 'left'
  },
  tableExample: {
    margin: [0, 5, 0, 15]
    // alignment: "center",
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
    fontSize: 14,
    bold: true,
    margin: [100, 0, 0, 5],
    alignment: 'left'
  },
  headerTable: {
    bold: true
  },
  fee: {
    bold: true
  },
  total_fee: {
    bold: true,
    italics: true
  },
  total_title: {
    bold: true,
    italics: true,
    alignment: 'left'
  }
};
