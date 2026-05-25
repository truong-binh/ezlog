export const columnHeader = [
  {
    text: 'STT',
    width: { wpx: 'auto' },
    style: 'header_table',
    rowSpan: 2
  },
  {
    text: 'Thông tin xe',
    width: { wpx: 'auto' },
    style: 'header_table',
    colSpan: 3
  },
  '',
  '',
  {
    text: 'Chi tiết vận chuyển',
    width: { wpx: 'auto' },
    style: 'header_table',
    colSpan: 5
  },
  '',
  '',
  '',
  '',
  {
    text: 'Chi phí',
    width: { wpx: 'auto' },
    style: 'header_table',
    colSpan: 5
  },
  '',
  '',
  '',
  '',

  {
    text: 'Thanh toán',
    width: { wpx: 'auto' },
    style: 'header_table',
    colSpan: 2
  },
  '',
  '',
  {
    text: 'Ghi chú',
    width: { wpx: 'auto' },
    style: 'header_table',
    rowSpan: 1
  }
];

export const columnSubHeader = [
  '',
  {
    text: 'Mã điều vận',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Chủ xe',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Số xe',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Mã lô',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Tên khách hàng',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Tuyến đường',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Loại hàng',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Số CONT',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Tên chi phí',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Loại phí',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Lái xe thu (VNĐ)',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Thu khách hàng (VNĐ)',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Thời gian nhập phí',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Đã ứng (VNĐ)',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Thanh toán (VNĐ)',
    width: { wpx: 'auto' },
    style: 'header_sub_table'
  },
  {
    text: 'Ký nhận',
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
    index: 'TransportCode'
  },
  {
    index: 'TransportCompany'
  },
  {
    index: 'Car'
  },
  {
    index: 'ConsignmentCode'
  },
  {
    index: 'CustomerName'
  },
  {
    index: 'RouteCost'
  },
  {
    index: 'GoodType'
  },
  {
    index: 'ContNo'
  },
  {
    index: 'FeeName'
  },
  {
    index: 'FeeType'
  },
  {
    index: 'Price'
  },
  {
    index: 'PriceContract'
  },
  {
    index: 'Date'
  },
  {
    index: 'Behaft'
  },
  {
    index: 'Settlement'
  },
  {
    index: 'Sign'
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
