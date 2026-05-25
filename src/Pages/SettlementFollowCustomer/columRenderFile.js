export const feeRow = (index, title, type) => {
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
      colSpan: 11,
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

export const feeRowWithNotCont = (index, title, type) => {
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
      colSpan: 12,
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

export const feeRowBehaft = (index, title, subTitle, type) => {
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
      colSpan: 7,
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
    {
      text: '',
      width: { wpx: 'auto' }
    },
    {
      text: `${subTitle}`,
      width: { wpx: 'auto' },
      style: 'fee',
      fillColor: '#c8ced3'
    },
    {
      text: '',
      width: { wpx: 'auto' },
      fillColor: '#c8ced3'
    },
    {
      text: '',
      width: { wpx: 'auto' },
      fillColor: '#c8ced3'
    },
    {
      text: '',
      width: { wpx: 'auto' },
      fillColor: '#c8ced3'
    }
  ];
  return column;
};

export const feeRowBehaftWithNotCont = (index, title, subTitle, type) => {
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
      colSpan: 12,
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
    {
      text: '',
      width: { wpx: 'auto' }
    },
    {
      text: '',
      width: { wpx: 'auto' },
      fillColor: '#c8ced3'
    },
    {
      text: '',
      width: { wpx: 'auto' },
      fillColor: '#c8ced3'
    },
    {
      text: '',
      width: { wpx: 'auto' },
      fillColor: '#c8ced3'
    },
    {
      text: '',
      width: { wpx: 'auto' },
      fillColor: '#c8ced3'
    },
    {
      text: '',
      width: { wpx: 'auto' },
      fillColor: '#c8ced3'
    }
  ];
  return column;
};

export const totalColumn = (title, total, type) => {
  let column = [
    {
      text: '',
      width: { wpx: 'auto' }
    },
    {
      text: `${title}`,
      width: { wpx: 'auto' },
      colSpan: 9,
      style: 'total_fee'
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
      text: `${total}`,
      width: { wpx: 'auto' },
      style: 'total_fee',
      alignment: 'right'
    },
    {
      text: '',
      width: { wpx: 'auto' }
    }
  ];
  return column;
};

export const totalColumnWithNotCont = (title, total, type) => {
  let column = [
    {
      text: '',
      width: { wpx: 'auto' }
    },
    {
      text: `${title}`,
      width: { wpx: 'auto' },
      colSpan: 10,
      style: 'total_fee'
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
      text: `${total}`,
      width: { wpx: 'auto' },
      style: 'total_fee',
      alignment: 'right'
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
    style: 'header_table'
  },
  {
    text: 'Nội dung chi phí',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Số Cont / Số lượng /Loại Cont',
    width: { wpx: 'auto' },
    colSpan: 5,
    style: 'header_table'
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
    text: 'Địa điểm',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Hóa đơn',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Đơn giá (VNĐ)',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Thành tiền (VNĐ)',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Ghi chú',
    width: { wpx: 'auto' },
    style: 'header_table'
  }
];

export const columnHeaderNotCont = [
  {
    text: 'STT',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Nội dung chi phí',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Lượng lái xe giao/Lượng lái xe nhận/Hao hụt/ Số lượng /Loại Cont',
    width: { wpx: 'auto' },
    colSpan: 6,
    style: 'header_table'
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
  {
    text: 'Địa điểm',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Hóa đơn',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Đơn giá (VNĐ)',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Thành tiền (VNĐ)',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Ghi chú',
    width: { wpx: 'auto' },
    style: 'header_table'
  }
];

export const columnHeaderNotContExcel = [
  {
    Id: 1,
    label: 'STT',
    index: 'no',
    DisplayStatus: false,
    bodyClassName: 'text-right',
    Size: 50,
    bodyStyle: { minWidth: '70px', textAlign: 'right' }
  },
  {
    Id: 2,
    label: 'Nội dung chi phí',
    index: 'no',
    DisplayStatus: false,
    bodyClassName: 'text-center',
    Size: 150,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 3,
    label: 'Lượng lái xe giao/Lượng lái xe nhận/Hao hụt/ Số lượng /Loại Cont',
    index: 'no',
    DisplayStatus: false,
    bodyClassName: 'text-center',
    Size: 150,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 4,
    label: '',
    index: 'no',
    DisplayStatus: false,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 5,
    label: '',
    index: 'no',
    DisplayStatus: false,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 6,
    label: '',
    index: 'no',
    DisplayStatus: false,
    bodyClassName: 'text-right',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 7,
    label: '',
    index: 'no',
    DisplayStatus: false,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 8,
    label: '',
    index: 'no',
    DisplayStatus: false,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 9,
    label: 'Địa điểm',
    index: 'no',
    DisplayStatus: false,
    bodyClassName: 'text-center',
    Size: 150,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 10,
    label: 'Hóa đơn',
    index: 'no',
    DisplayStatus: false,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 11,
    label: 'Đơn giá (VNĐ)',
    index: 'no',
    DisplayStatus: false,
    bodyClassName: 'text-center',
    Size: 150,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 12,
    label: 'Thành tiền (VNĐ)',
    index: 'no',
    DisplayStatus: false,
    bodyClassName: 'text-center',
    Size: 150,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 13,
    label: 'Ghi chú',
    index: 'no',
    DisplayStatus: false,
    bodyClassName: 'text-center',
    Size: 150,
    bodyStyle: { minWidth: '70px' }
  }
];

export const styleExportFile = {
  header: {
    fontSize: 13,
    bold: true,
    margin: [0, 50, 5, 10],
    alignment: 'center'
  },
  subheader: {
    fontSize: 12,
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
    fontSize: 14,
    bold: true,
    margin: [100, 0, 0, 5],
    alignment: 'left'
  },
  fee: {
    bold: true
  },
  total_fee: {
    bold: true,
    italics: true
  },
  header_table: {
    bold: true
  }
};

export const columnCustom = [
  {
    index: 'no'
  },
  {
    index: 'StandardFeeName'
  },
  {
    index: 'ConsignmentContainer'
  },
  {
    index: 'cnst'
  },
  {
    index: 'Quantity'
  },
  {
    index: 'cnst'
  },
  {
    index: 'Unit'
  },
  {
    index: 'Route'
  },
  {
    index: 'BillNo'
  },
  {
    index: 'ContractUnitPrice'
  },
  {
    index: 'ContractTotalAmount'
  },
  {
    index: 'Note'
  }
];

export const columnBehaft = [
  {
    index: 'no'
  },
  {
    index: 'StandardFeeName'
  },
  {
    index: 'ContSerialNo'
  },
  {
    index: 'cnst'
  },
  {
    index: 'Quantity'
  },
  {
    index: 'cnst'
  },
  {
    index: 'Unit'
  },
  {
    index: 'Udf'
  },
  {
    index: 'BillNo'
  },
  {
    index: 'ContractUnitPrice'
  },
  {
    index: 'ContractTotalAmount'
  },
  {
    index: 'Note'
  }
];

export const columnCustomWithNotCont = [
  {
    index: 'no'
  },
  {
    index: 'StandardFeeName'
  },
  {
    index: 'DeliveryWeight'
  },
  {
    index: 'ReceiveWeight'
  },
  {
    index: 'Continue'
  },
  {
    index: 'Quantity'
  },
  {
    index: 'cnst'
  },
  {
    index: 'Unit'
  },
  {
    index: 'Route'
  },
  {
    index: 'BillNo'
  },
  {
    index: 'ContractUnitPrice'
  },
  {
    index: 'ContractTotalAmount'
  },
  {
    index: 'Note'
  }
];
