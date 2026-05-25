import { renderColumnsWithColSpan } from 'Pages/SettlementCustomers/utils';

export const feeRow = (index, title, headerPdf) => {
  let before = [
    {
      text: `${index}`,
      width: { wpx: 'auto' },
      fillColor: '#c8ced3',
      style: 'fee',
      alignment: 'center'
    },
    {
      text: `${title}`,
      width: { wpx: 'auto' },
      colSpan: 0,
      fillColor: '#c8ced3',
      style: 'fee'
    }
  ];

  const after = renderColumnsWithColSpan(headerPdf?.length - before.length);
  before.forEach((row) => (row?.colSpan === 0 ? (row.colSpan += after?.length + 1) : 0));
  return [...before, ...after];
};

export const feeRowWithNotCont = (index, title, headerPdf) => {
  let before = [
    {
      text: `${index}`,
      width: { wpx: 'auto' },
      fillColor: '#c8ced3',
      style: 'fee',
      alignment: 'center'
    },
    {
      text: `${title}`,
      width: { wpx: 'auto' },
      colSpan: 0,
      fillColor: '#c8ced3',
      style: 'fee'
    }
  ];

  const after = renderColumnsWithColSpan(headerPdf?.length - before.length);
  before.forEach((row) => (row?.colSpan === 0 ? (row.colSpan += after?.length + 1) : 0));
  return [...before, ...after];
};

export const feeRowBehaft = (index, title, subTitle, colSpan) => {
  let column = [
    {
      text: `${index}`,
      width: { wpx: 'auto' },
      fillColor: '#c8ced3',
      style: 'fee',
      alignment: 'center'
    },
    {
      text: `${title}`,
      width: { wpx: 'auto' },
      colSpan: colSpan,
      fillColor: '#c8ced3',
      style: 'fee'
    },
    ...renderColumnsWithColSpan(colSpan),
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
      style: 'fee',
      alignment: 'center'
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

export const totalColumn = (title, total, headerTable) => {
  const headerLength = headerTable?.length ?? 0;
  const before = [
    {
      text: '',
      width: { wpx: 'auto' }
    },
    {
      text: `${title}`,
      width: { wpx: 'auto' },
      colSpan: 0,
      style: 'total_fee'
    }
  ];
  const after = [
    {
      text: `${total}`,
      width: { wpx: 'auto' },
      style: 'total_fee',
      alignment: 'right'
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
  const center = renderColumnsWithColSpan(headerLength - before.length - after.length, true);
  before.forEach((row) => (row?.colSpan === 0 ? (row.colSpan += center?.length) : 0));
  let column = [...before, ...center, ...after];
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

export const feeRowLincese = (index, title, subTitle, colSpanTitle) => {
  const before = [
    {
      text: `${index}`,
      width: { wpx: 'auto' },
      fillColor: '#c8ced3',
      style: 'fee',
      alignment: 'center'
    },
    {
      text: `${title}`,
      width: { wpx: 'auto' },

      fillColor: '#c8ced3',
      style: 'fee'
    }
  ];
  const center = [
    {
      text: `${subTitle}`,
      width: { wpx: 'auto' },
      fillColor: '#c8ced3',
      style: 'fee'
    },
    {
      text: ``,
      width: { wpx: 'auto' },
      colSpan: 0,
      style: 'fee',
      fillColor: '#c8ced3'
    }
  ];
  const after = renderColumnsWithColSpan(colSpanTitle.length - before.length - center.length);
  // column.push(renderColumnsWithColSpan(colSpanSubTitle?.length - column?.length));
  center.forEach((b) => (b.colSpan === 0 ? (b.colSpan = after.length + 1) : 0));
  return [...before, ...center, ...after];
};

export const totalLinceseColumn = (title, total, colSpan) => {
  let column = [
    {
      text: '',
      width: { wpx: 'auto' }
    },
    {
      text: `${title}`,
      width: { wpx: 'auto' },
      colSpan: colSpan,
      style: 'total_fee'
    },
    ...renderColumnsWithColSpan(colSpan),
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
    width: { wpx: 50 },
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
    style: 'header_table',
    dataIndex: 'total'
  },
  {
    text: 'Ghi chú',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'VAT',
    width: { wpx: 'auto' },
    style: 'header_table'
  }
];

export const columnHeaderNotHasDetail = [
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
    text: 'VAT',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Thành tiền (VNĐ)',
    width: { wpx: 'auto' },
    style: 'header_table',
    dataIndex: 'total'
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
    text: 'Lượng giao/Lượng nhận/Hao hụt/ Số lượng /Loại Cont',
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
    style: 'header_table',
    dataIndex: 'total'
  },
  {
    text: 'VAT',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Ghi chú',
    width: { wpx: 'auto' },
    style: 'header_table'
  }
];

export const columnHeaderNotContNotHasDetail = [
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
    dataIndex: 'total',
    style: 'header_table'
  },
  {
    text: 'VAT',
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
    label: 'Lượng giao/Lượng nhận/Hao hụt/ Số lượng /Loại Cont',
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
  },
  {
    Id: 13,
    label: 'Vat',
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
    bold: true,
    alignment: 'center'
  },
  fomat_currency: {
    alignment: 'right'
  },
  number_format: {
    alignment: 'center'
  },
  sign: {
    alignment: 'right',
    margin: [10, 10, 50, 10]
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
    index: 'ActualQuantity'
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
  },
  {
    index: 'Vat'
  }
  // {
  //   index: 'ActualUnitPrice'
  // },
  // {
  //   index: 'ActualTotalAmount'
  // },
  // {
  //   index: 'Vat'
  // }
];

export const columnCustomNotHasDeatail = [
  {
    index: 'no'
  },
  {
    index: 'StandardFeeName'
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
  },
  {
    index: 'Vat'
  }
  // {
  //   index: 'ActualUnitPrice'
  // },
  // {
  //   index: 'ActualTotalAmount'
  // },
  // {
  //   index: 'Vat'
  // }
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
    index: 'ActualQuantity'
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
  },
  {
    index: 'Vat'
  }
  // {
  //   index: 'ActualUnitPrice'
  // },
  // {
  //   index: 'ActualTotalAmount'
  // },
];

export const columnBehaftNotHasDetail = [
  {
    index: 'no'
  },
  {
    index: 'StandardFeeName'
  },
  {
    index: 'Udf'
  },
  {
    index: 'BillNo'
  },
  {
    index: 'ActualUnitPrice'
  },
  {
    index: 'ActualTotalAmount'
  },
  {
    index: 'Note'
  },
  {
    index: 'Vat'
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
    index: 'ActualQuantity'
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
    index: 'Vat'
  },
  {
    index: 'Note'
  }
];

export const columnCustomWithNotContNotHasDetail = [
  {
    index: 'no'
  },
  {
    index: 'StandardFeeName'
  },
  {
    index: 'Route'
  },
  {
    index: 'BillNo'
  },
  {
    index: 'ActualUnitPrice'
  },
  {
    index: 'ActualTotalAmount'
  },
  {
    index: 'Vat'
  },
  {
    index: 'Note'
  }
];

export const columnLincese = [
  {
    index: 'no'
  },
  {
    index: 'StandardFeeName'
  },
  {
    index: 'Udf'
  },
  {
    index: 'cnst'
  },
  {
    index: 'ActualQuantity'
  },
  {
    index: 'cnst'
  },
  {
    index: 'Udf'
  },
  {
    index: 'BillNo'
  },
  {
    index: 'Udf'
  },
  {
    index: 'ContractUnitPrice'
  },
  {
    index: 'ContractTotalAmount'
  },
  {
    index: 'Note'
    // {
    //   index: 'ActualUnitPrice'
    // },
    // {
    //   index: 'ActualTotalAmount'
    // },
  },
  {
    index: 'Vat'
  }
];

export const columnLinceseNotHasDetail = [
  {
    index: 'no'
  },
  {
    index: 'StandardFeeName'
  },
  {
    index: 'BillNo'
  },
  {
    index: 'Udf'
  },
  {
    index: 'ContractUnitPrice'
  },
  {
    index: 'ContractTotalAmount'
  },
  {
    index: 'empty'
  },
  {
    index: 'Vat'
  }
  // {
  //   index: 'ActualUnitPrice'
  // },
  // {
  //   index: 'ActualTotalAmount'
  // },
  // {
  //   index: 'Vat'
  // }
];

export const columnLinceseNotCont = [
  {
    index: 'no'
  },
  {
    index: 'StandardFeeName'
  },
  {
    index: 'Udf'
  },
  {
    index: 'Udf'
  },
  {
    index: 'Udf'
  },
  {
    index: 'ActualQuantity'
  },
  {
    index: 'cnst'
  },
  {
    index: 'Udf'
  },
  {
    index: 'BillNo'
  },
  {
    index: 'Udf'
  },
  {
    index: 'ActualUnitPrice'
  },
  {
    index: 'ActualTotalAmount'
  },
  {
    index: 'empty'
  }
];
