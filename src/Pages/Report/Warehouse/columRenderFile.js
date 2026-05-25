export const columnHeaderWarehouse = [
  {
    text: 'STT',
    width: { wpx: 'auto' },
    style: 'header_table',
    rowSpan: 2
  },
  {
    text: 'Thông tin phụ tùng',
    width: { wpx: 'auto' },
    style: 'header_table',
    colSpan: 6
  },
  '',
  '',
  '',
  '',
  '',
  //   "",
  {
    text: 'Số lượng',
    width: { wpx: 'auto' },
    style: 'header_table',
    colSpan: 3
  },
  '',
  '',
  {
    text: 'Sửa chữa',
    width: { wpx: 'auto' },
    style: 'header_table',
    colSpan: 1
  },
  //   {
  //     text: "Kiểm kê",
  //     width: { wpx: "auto" },
  //     style: "header_table",
  //     colSpan: 2,
  //   },
  //   "",
  {
    text: 'Tiền',
    width: { wpx: 'auto' },
    style: 'header_table',
    colSpan: 2
  },
  '',
  {
    text: 'Ghi chú',
    width: { wpx: 'auto' },
    style: 'header_table',
    rowSpan: 2
  }
];

export const columnSubHeaderWarehouse = [
  '',
  {
    text: 'Loại phụ tùng',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Mã phụ tùng',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Tên phụ tùng',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Xuất xứ',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'ĐVT',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  //   {
  //     text: "Tình trạng",
  //     width: { wpx: "auto" },
  //     style: "header_sub_table",
  //   },
  {
    text: 'Tồn đầu',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Nhập',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Xuất',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Tồn',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  //   {
  //     text: "SL KK thực tế",
  //     width: { wpx: "auto" },
  //     style: "header_sub_table",
  //   },
  //   {
  //     text: "Chênh lệch",
  //     width: { wpx: "auto" },
  //     style: "header_sub_table",
  //   },
  '',
  {
    text: 'Đơn giá (VNĐ)',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Thành tiền (VNĐ)',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  ''
];

export const styleExportFile = {
  header: {
    fontSize: 15,
    bold: true,
    margin: [0, 20, 5, 10],
    alignment: 'center'
  },
  header_payment: {
    fontSize: 15,
    bold: true,
    margin: [0, 50, 5, 10],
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
  total_fee: {
    bold: true,
    italics: true
  },
  header_table: {
    bold: true,
    alignment: 'center'
  },
  header_sub_table: {
    bold: true
  },
  sendto: {
    bold: true,
    italics: true
  },
  sign: {
    bold: true
  }
};

export const columnValue = [
  {
    index: 'no'
  },
  {
    index: 'EquipmentName'
  },
  {
    index: 'SparePartCode'
  },
  {
    index: 'SparePartName'
  },
  {
    index: 'Origination'
  },
  {
    index: 'Unit'
  },
  //   {
  //     index: "Status",
  //   },
  {
    index: 'SparePartRemain'
  },
  {
    index: 'Import'
  },
  {
    index: 'Export'
  },
  {
    index: 'Remain'
  },
  {
    index: 'Repair'
  },
  //   {
  //     index: "ActualQuantityInventory",
  //   },
  //   {
  //     index: "different",
  //   },
  {
    index: 'Price'
  },
  {
    index: 'total'
  },
  {
    index: 'Note'
  }
];

// export const columnPaymentBehaft = [
//   {
//     index: "no",
//   },
//   {
//     index: "AdvancePaymentCode",
//   },
//   {
//     index: "TotalAmount",
//   },
//   {
//     index: "Employee",
//   },
//   {
//     index: "AdvancePaymentDate",
//   },
//   {
//     index: "Note",
//   },
// ];
