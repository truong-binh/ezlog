export const totalColumn = (title, total) => {
  let column = [{
      text: "",
      width: { wpx: "auto" },
    },
    {
      text: `${title}`,
      width: { wpx: "auto" },
      colSpan: 5,
      style: "total_title",
    },
    {
      text: "",
      width: { wpx: "auto" },
    },
    {
      text: "",
      width: { wpx: "auto" },
    },
    {
      text: "",
      width: { wpx: "auto" },
    },
    {
      text: "",
      width: { wpx: "auto" },
    },
    {
      text: `${total}`,
      width: { wpx: "auto" },
      style: "total_fee",
    },
  ];
  return column;
};

export const columnHeader = [{
    text: "STT",
    width: { wpx: "auto" },
    style: "headerTable",
  },
  {
    text: "Nội dung",
    width: { wpx: "auto" },
    style: "headerTable",
  },
  {
    text: "ĐVT / Số lượng",
    width: { wpx: "auto" },
    colSpan: 3,
    style: "headerTable",
  },
  {
    text: "",
    width: { wpx: "auto" },
    style: "headerTable",
  },
  {
    text: "",
    width: { wpx: "auto" },
    style: "headerTable",
  },
  {
    text: "Đơn giá (VNĐ)",
    width: { wpx: "auto" },
    style: "headerTable",
  },
  {
    text: "Thành tiền (VNĐ)",
    width: { wpx: "auto" },
    style: "headerTable",
  },
];

export const styleExportFile = {
  header: {
    fontSize: 15,
    bold: true,
    margin: [0, 50, 5, 10],
    alignment: "center",
  },
  subheader: {
    fontSize: 14,
    bold: true,
    margin: [100, 0, 0, 5],
    alignment: "left",
  },
  tableExample: {
    margin: [0, 5, 0, 15],
    // alignment: "center",
  },
  tableOpacityExample: {
    margin: [0, 5, 0, 15],
    fillColor: "blue",
    fillOpacity: 0.3,
  },
  tableHeader: {
    bold: true,
    fontSize: 13,
    color: "black",
  },
  author: {
    italics: true,
    alignment: "right",
  },
  title: {
    fontSize: 16,
    bold: true,
    margin: [100, 0, 0, 5],
    alignment: "left",
  },
  headerTable: {
    bold: true,
  },
  fee: {
    bold: true,
  },
  total_fee: {
    bold: true,
    italics: true,
  },
  total_title: {
    bold: true,
    italics: true,
    alignment: "left",
  },
};
