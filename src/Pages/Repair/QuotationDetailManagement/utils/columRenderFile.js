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
  total: {
    alignment: "center",
  }
};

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
  [
    {
      text: "STT",
      width: { wpx: "auto" },
      style: "header_table",
      rowSpan: 4,
    },
    {
      text: "Tên loại",
      width: { wpx: "auto" },
      style: "header_table",
      rowSpan: 4,
    },
    {
      text: "ĐVT",
      width: { wpx: "auto" },
      style: "header_table",
      rowSpan: 4,
    },
    {
      text: "Số lượng",
      width: { wpx: "auto" },
      style: "header_table",
      rowSpan: 4,
    },
    {
      text: "Đơn vị",
      width: { wpx: "auto" },
      style: "header_sub_table",
      colSpan : 2
    },
    {
      text: "",
      width: { wpx: "auto" },
      style: "header_sub_table",
    },
    {
      text: "Ghi chú",
      width: { wpx: "auto" },
      style: "header_table",
      rowSpan: 4,
    }
  ],
  [
    {
      text: "",
      width: { wpx: "auto" },
      style: "header_table",
    },
    {
      text: "",
      width: { wpx: "auto" },
      style: "header_table",
    },
    {
      text: "",
      width: { wpx: "auto" },
      style: "header_table",
    },
    {
      text: "",
      width: { wpx: "auto" },
      style: "header_table",
    },
    {
      text: "Địa chỉ",
      width: { wpx: "auto" },
      style: "header_sub_table",
      colSpan : 2
    },
    {
      text: "",
      width: { wpx: "auto" },
      style: "header_sub_table",
    },
    {
      text: "",
      width: { wpx: "auto" },
      style: "header_table",
    },
  ],
  [
    {
      text: "",
      width: { wpx: "auto" },
      style: "header_table",
    },
    {
      text: "",
      width: { wpx: "auto" },
      style: "header_table",
    },
    {
      text: "",
      width: { wpx: "auto" },
      style: "header_table",
    },
    {
      text: "",
      width: { wpx: "auto" },
      style: "header_table",
    },
    {
      text: "SĐT",
      width: { wpx: "auto" },
      style: "header_sub_table",
      colSpan : 2
    },
    {
      text: "",
      width: { wpx: "auto" },
      style: "header_sub_table",
    },
    {
      text: "",
      width: { wpx: "auto" },
      style: "header_table",
    },
  ],
  [
    {
      text: "",
      width: { wpx: "auto" },
      style: "header_table",
    },
    {
      text: "",
      width: { wpx: "auto" },
      style: "header_table",
    },
    {
      text: "",
      width: { wpx: "auto" },
      style: "header_table",
    },
    {
      text: "",
      width: { wpx: "auto" },
      style: "header_table",
    },
    {
      text: "Đơn giá",
      width: { wpx: "auto" },
      style: "header_table",
    },
    {
      text: "Thành tiền",
      width: { wpx: "auto" },
      style: "header_table",
    },
    {
      text: "",
      width: { wpx: "auto" },
      style: "header_table",
    },
  ],
];
export const AGGREGATE_COLUMNS = [
  {
    index: "QuantityOffer",
    Formula: "sum",
    aggregateFuncs: ["sum"],
    headerStyle: { maxWidth: 100, minWidth: 100 },
    bodyStyle: { maxWidth: 100, minWidth: 100 },
    Size: 100
  },
  {
    index: "ImportPrice",
    Formula: "sum",
    aggregateFuncs: ["sum"],
    headerStyle: { maxWidth: 100, minWidth: 100 },
    bodyStyle: { maxWidth: 100, minWidth: 100 },
    Size: 100
  },
  {
    index: "TotalAmountOffer",
    Formula: "sum",
    aggregateFuncs: ["sum"],
    headerStyle: { maxWidth: 100, minWidth: 100 },
    bodyStyle: { maxWidth: 100, minWidth: 100 },
    Size: 100
  },
]