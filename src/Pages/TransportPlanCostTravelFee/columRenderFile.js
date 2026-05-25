export const customSettings = {
  all: { disableMoving: true },
  TruckingFeeContract: {
    bodyClassName: 'text-right',
    disableBtnCheckbox: true
  },
  IsDeliveryWeightCalculating: {
    bodyClassName: 'text-right',
    disableBtnCheckbox: true
  },
  OverTimeFee: {
    bodyClassName: 'text-right',
    disableBtnCheckbox: true,
    cellStyle: {
      padding: 0,
      height: 40,
      verticalAlign: 'middle'
    },
  },
  Status: {
    bodyClassName: 'text-right',
    disableBtnCheckbox: true
  },
  Distance: {
    bodyClassName: 'text-right',
    disableBtnCheckbox: true
  },
  TravelAllowance: {
    bodyClassName: 'text-right',
    disableBtnCheckbox: true
  },
  StandardOil: {
    bodyClassName: 'text-right',
    disableBtnCheckbox: true
  },
  RentedBulkUnitPrice: {
    bodyClassName: 'text-right',
    cellStyle: {
      padding: 0,
      height: 40,
      verticalAlign: 'middle'
    },
  },
  RealTransportFeePrice: {
    bodyClassName: 'text-right',
    cellStyle: {
      padding: 0,
      height: 40,
      verticalAlign: 'middle'
    },
  },
  ContractTransportFeePrice: {
    bodyClassName: 'text-right',
    cellStyle: {
      padding: 0,
      height: 40,
      verticalAlign: 'middle'
    },
  },
  NetWeight: {
    cellStyle: {
      padding: 0,
      height: 40,
      verticalAlign: 'middle'
    },
  },
  CostIncurred: {
    cellStyle: {
      padding: 0,
      height: 40,
      verticalAlign: 'middle'
    },
  },
  OilNorm: {
    cellStyle: {
      padding: 0,
      height: 40,
      verticalAlign: 'middle'
    },
  },
  TicketFee: {
    cellStyle: {
      padding: 0,
      height: 40,
      verticalAlign: 'middle'
    },
  },
  MealAllowance: {
    cellStyle: {
      padding: 0,
      height: 40,
      verticalAlign: 'middle'
    },
  },
  LawFee: {
    cellStyle: {
      padding: 0,
      height: 40,
      verticalAlign: 'middle'
    },
  },
  TyreFee: {
    cellStyle: {
      padding: 0,
      height: 40,
      verticalAlign: 'middle'
    },
  },
  OtherFee: {
    cellStyle: {
      padding: 0,
      height: 40,
      verticalAlign: 'middle'
    },
  },
  ComCallTruck: {
    bodyClassName: 'text-right',
    cellStyle: {
      padding: 0,
      height: 40,
      verticalAlign: 'middle'
    },
  },
  OpsFee: {
    bodyClassName: 'text-right',
    cellStyle: {
      padding: 0,
      height: 40,
      verticalAlign: 'middle'
    },
  },
  PartnerFee: {
    bodyClassName: 'text-right',
    cellStyle: {
      padding: 0,
      height: 40,
      verticalAlign: 'middle'
    },
  },
  ComTotal: {
    bodyClassName: 'text-right',
    disableBtnCheckbox: true
  },
  ComForEmp: {
    bodyClassName: 'text-right',
    cellStyle: {
      padding: 0,
      height: 40,
      verticalAlign: 'middle'
    },
  },
  ComByEmp: {
    bodyClassName: 'text-right',
    cellStyle: {
      padding: 0,
      height: 40,
      verticalAlign: 'middle'
    },
  },
  OpsFeeByEmp: {
    bodyClassName: 'text-right',
    cellStyle: {
      padding: 0,
      height: 40,
      verticalAlign: 'middle'
    },
  },
  PartnerForWho: {
    bodyClassName: 'text-right',
    cellStyle: {
      padding: 0,
      height: 40,
      verticalAlign: 'middle'
    },
  },
  // TravelAllowance: {
  //   cellStyle: {
  //     padding: 0,
  //     height: 40,
  //   },
  // }
};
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
      style: 'total_field'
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
    text: 'Đơn giá (VNĐ)',
    width: { wpx: 'auto' }
  },
  {
    text: 'Thành tiền (VNĐ)',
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
    label: 'Thành tiền',
    index: 'TotalAmount',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 150,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 8,
    label: 'Ghi chú',
    index: 'Note',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 200,
    bodyStyle: { minWidth: '150px' }
  },
  {
    Id: 9,
    label: 'Trạng thái',
    index: 'Status',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 10,
    label: 'Chức năng',
    index: 'Note',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  }
];
