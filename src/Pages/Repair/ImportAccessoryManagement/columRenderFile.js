export const columnHeaderBill = [
  {
    text: "STT",
    width: { wpx: "auto" },
    style: "header_table",
    rowSpan: 2,
  },
  //   {
  //     text: "Tạm ứng",
  //     width: { wpx: "auto" },
  //     style: "header_table",
  //     colSpan: 3,
  //   },
  //   "",
  //   "",
  {
    text: "Thanh toán",
    width: { wpx: "auto" },
    style: "header_table",
    colSpan: 6,
  },
  "",
  "",
  "",
  "",
  "",
  {
    text: "Tổng chi (VNĐ)",
    width: { wpx: "auto" },
    style: "header_table",
    rowSpan: 2,
  },
  {
    text: "Còn lại (VNĐ)",
    width: { wpx: "auto" },
    style: "header_table",
    rowSpan: 2,
  },
];

export const columnSubHeaderBill = [
  "",
  //   {
  //     text: "Mã tạm ứng",
  //     width: { wpx: "auto" },
  //     style: "header_sub_table",
  //   },
  //   {
  //     text: "Số tiền (VNĐ)",
  //     width: { wpx: "auto" },
  //     style: "header_sub_table",
  //   },
  //   {
  //     text: "Ngày tạm ứng",
  //     width: { wpx: "auto" },
  //     style: "header_sub_table",
  //   },
  {
    text: "Bộ phận",
    width: { wpx: "auto" },
    style: "header_sub_table",
  },
  {
    text: "Xe",
    width: { wpx: "auto" },
    style: "header_sub_table",
  },
  {
    text: "Nội dung",
    width: { wpx: "auto" },
    style: "header_sub_table",
  },
  {
    text: "Số tiền (VNĐ)",
    width: { wpx: "auto" },
    style: "header_sub_table",
  },
  {
    text: "Mã hóa đơn",
    width: { wpx: "auto" },
    style: "header_sub_table",
  },
  {
    text: "Ngày",
    width: { wpx: "auto" },
    style: "header_sub_table",
  },
  "",
  "",
];

export const columnHeaderPaymentBehaft = [
  {
    text: "STT",
    width: { wpx: "auto" },
    style: "header_table",
  },
  {
    text: "Tên phụ tùng",
    width: { wpx: "auto" },
    style: "header_table",
  },
  {
    text: "Mã vật tư",
    width: { wpx: "auto" },
    style: "header_table",
  },

  {
    text: "Nhà cung cấp",
    width: { wpx: "auto" },
    style: "header_table",
  },
  {
    text: "Ngày nhập",
    width: { wpx: "auto" },
    style: "header_table",
  },
  {
    text: "Số lượng",
    width: { wpx: "auto" },
    style: "header_table",
  },
  {
    text: "ĐVT",
    width: { wpx: "auto" },
    style: "header_table",
  },
  {
    text: "Đơn giá nhập (VNĐ)",
    width: { wpx: "auto" },
    style: "header_table",
  },
  {
    text: "Thành tiền (VNĐ)",
    width: { wpx: "auto" },
    style: "header_table",
  },
];

export const styleExportFile = {
  header: {
    fontSize: 11,
    bold: true,
    margin: [0, 10, 5, 5],
    alignment: "center",
  },
  header_payment: {
    fontSize: 11,
    bold: true,
    margin: [0, 10, 5, 5],
    alignment: "center",
  },
  subheader: {
    fontSize: 10,
    bold: true,
    margin: [100, 0, 0, 5],
    alignment: "left",
  },
  tableExample: {
    margin: [0, 5, 0, 15],
  },
  tableOpacityExample: {
    margin: [0, 5, 0, 15],
    fillColor: "blue",
    fillOpacity: 0.3,
  },
  tableHeader: {
    bold: true,
    fontSize: 12,
    color: "black",
  },
  author: {
    italics: true,
    alignment: "right",
  },
  title: {
    fontSize: 12,
    bold: true,
    margin: [100, 0, 0, 5],
    alignment: "left",
  },
  fee: {
    bold: true,
  },
  total_fee: {
    bold: true,
    italics: true,
  },
  header_table: {
    bold: true,
    alignment: "center",
    fontSize: 9,
  },
  header_sub_table: {
    bold: true,
    fontSize: 9,
  },
  sendto: {
    bold: true,
    italics: true,
    fontSize: 10,
  },
  sign: {
    bold: true,
    fontSize: 9,
  },
  total : {
    alignment: "center",
  }
};

// export const columnSettlement = [
//   {
//     index: "no",
//   },
//   //   {
//   //     index: "AdvancePaymentCode",
//   //   },
//   //   {
//   //     index: "TotalPaymentBehaft",
//   //   },
//   //   {
//   //     index: "DateBehaft",
//   //   },
//   {
//     index: "Position",
//   },
//   {
//     index: "Car",
//   },
//   {
//     index: "RepairContent",
//   },
//   {
//     index: "TotalSettlement",
//   },
//   {
//     index: "BillCode",
//   },
//   {
//     index: "BillDate",
//   },
//   {
//     index: "TotalAmount",
//   },
//   {
//     index: "Contine",
//   },
// ];

export const columnPaymentBehaft = [
  {
    index: "STT",
  },
  {
    index: "SparePartName",
  },
  {
    index: "SparePartCode",
  },
  {
    index: "Provider",
  },
  {
    index: "ImportDate",
  },
  {
    index: "Quantity",
  },
  {
    index: "Unit",
  },
  {
    index: "ImportPrice",
  },
  {
    index: "TotalAmount",
  },
];

export const columnViewFile = [
  {
    index: "STT",
  },
  {
    index: "SparePartName",
  },
  {
    index: "Origination",
  },
  {
    index: "Unit",
  },
  {
    index: "QuantityOffer",
  },
  {
    index: "ImportPrice",
  },
  {
    index: "TotalAmountOffer",
  },
];
export const columnHeaderViewFile = [
  {
    text: "STT",
    width: { wpx: "auto" },
    style: "header_table",
  },
  {
    text: "Mặt hàng",
    width: { wpx: "auto" },
    style: "header_table",
  },
  {
    text: "Chủng loại/Xuất xứ",
    width: { wpx: "auto" },
    style: "header_table",
  },
  {
    text: "ĐVT",
    width: { wpx: "auto" },
    style: "header_table",
  },
  {
    text: "Số lượng",
    width: { wpx: "auto" },
    style: "header_table",
  },
  {
    text: "Đơn giá nhập (VNĐ)",
    width: { wpx: "auto" },
    style: "header_table",
  },
  {
    text: "Thành tiền (VNĐ)",
    width: { wpx: "auto" },
    style: "header_table",
  },
];
export const AGGREGATE_COLUMNS = [
  {
    index: "QuantityOffer",
    Formula: "sum",
    aggregateFuncs: ["sum"],
    headerStyle: {maxWidth: 100, minWidth: 100},
    bodyStyle: {maxWidth: 100, minWidth: 100},
    Size: 100
  },
  // {
  //   index: "ImportPrice",
  //   Formula: "sum",
  //   aggregateFuncs: ["sum"],
  //   headerStyle: {maxWidth: 100, minWidth: 100},
  //   bodyStyle: {maxWidth: 100, minWidth: 100},
  //   Size: 100
  // },
  {
    index: "TotalAmountOffer",
    Formula: "sum",
    aggregateFuncs: ["sum"],
    headerStyle: {maxWidth: 100, minWidth: 100},
    bodyStyle: {maxWidth: 100, minWidth: 100},
    Size: 100
  },
]