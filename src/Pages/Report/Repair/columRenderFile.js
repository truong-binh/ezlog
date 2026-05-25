export const columnHeaderWarehouse = [
  {
    text: 'STT',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Ngày',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Chủ xe',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Số xe',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Số mooc',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Mã tạm ứng',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Phân loại',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Nội dung thay thế',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Tên phụ tùng',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Chi tiết',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'ĐVT',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Số lượng',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Đơn giá (VNĐ)',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Tiền sửa chữa (VNĐ)',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Tiền công sửa chữa (VNĐ)',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Tổng cộng (VNĐ)',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Nhà cung cấp',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Sửa ngoài/trong',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Serial mới',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Mã nhân viên',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Ghi chú',
    width: { wpx: 'auto' },
    style: 'header_table'
  },
  {
    text: 'Ngày hoàn thành',
    width: { wpx: 'auto' },
    style: 'header_table'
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
    margin: [0, 5, 0, 15],
    fontSize: 9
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
    index: 'RepairDate'
  },
  {
    index: 'TransportCompany'
  },
  {
    index: 'PlateNo'
  },
  {
    index: 'SemiTrailerNo'
  },
  {
    index: 'AdvancePaymentCode'
  },
  {
    index: 'EquipmentCategory'
  },
  {
    index: 'ReapairingContent'
  },
  {
    index: 'SparePartName'
  },
  {
    index: 'RepairingContentDetail'
  },
  {
    index: 'UnitName'
  },
  {
    index: 'Quantity'
  },
  {
    index: 'UnitPrice'
  },
  {
    index: 'LaborFee'
  },
  {
    index: 'TotalAmount'
  },
  {
    index: 'Total'
  },
  {
    index: 'Supplier'
  },
  {
    index: 'OutSource'
  },
  {
    index: 'SerialNo'
  },
  {
    index: 'EmployeeCode'
  },
  {
    index: 'Note'
  },
  {
    index: 'RepairFinishDate'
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
