// export const columnHeader = [
//   {
//     Id: 1,
//     label: "STT",
//     index: "no",
//     Display: true,
//     bodyClassName: "text-center",
//   },
//   {
//     Id: 2,
//     label: "Mã hóa đơn",
//     index: "BillCode",
//     Display: true,
//   },
//   {
//     Id: 3,
//     label: "Phòng ban",
//     index: "Room",
//     Display: true,
//   },
//   {
//     Id: 4,
//     label: "Số xe",
//     index: "Car",
//     Display: true,
//   },
//   {
//     Id: 5,
//     label: "Ngày lập hóa đơn",
//     index: "BillDate",
//     Display: true,
//     bodyClassName: "text-center",
//   },
//   {
//     Id: 6,
//     label: "Trạng thái",
//     index: "StatusName",
//     Display: true,
//     bodyClassName: "text-center",
//   },
//   {
//     Id: 7,
//     label: "Tạm ứng",
//     Display: true,
//     SysSettingGrids: [
//       {
//         Id: 8,
//         label: "Tạm ứng (VNĐ)",
//         index: "PaymentOnBehalfAmount",
//         Display: true,
//         bodyClassName: "text-center",
//         parentId: 2,
//       },
//       {
//         Id: 9,
//         label: "Trạng thái",
//         index: "AdvancePaymentStatusId",
//         Display: true,
//         parentId: 2,
//         bodyClassName: "text-center",
//       },
//     ],
//   },
//   {
//     Id: 10,
//     label: "Quyết toán",
//     SysSettingGrids: [
//       {
//         Id: 11,
//         label: "Quyết toán (VNĐ)",
//         index: "InternalSettlementAmount",
//         bodyClassName: "text-center",
//       },
//       {
//         Id: 12,
//         label: "Trạng thái",
//         index: "SettlementStatusId",
//         bodyClassName: "text-center",
//       },
//     ],
//   },
// ];

export const columnHeader = [
  {
    Id: 1,
    label: "STT",
    index: "no",
    Display: true,
    bodyClassName: "text-center",
  },
  {
    Id: 2,
    label: "Tạm ứng",
    Display: true,
    SysSettingGrids: [
      {
        Id: 3,
        label: "Mã tạm ứng",
        index: "AdvancePaymentCode",
        Display: true,
        bodyClassName: "text-center",
      },
      {
        Id: 4,
        label: "Dư tạm ứng (VNĐ)",
        index: "TotalAmount",
        Display: true,
        bodyClassName: "text-center",
      },
      {
        Id: 5,
        label: "Người tạm ứng",
        index: "Employee",
        Display: true,
        bodyClassName: "text-center",
      },
      {
        Id: 6,
        label: "Ngày tạm ứng",
        index: "AdvancePaymentDate",
        Display: true,
        bodyStyle: { minWidth: "100px" },
        bodyClassName: "text-center",
      },
      {
        Id: 7,
        label: "Ghi chú",
        index: "Note",
        Display: true,
      },
    ],
  },
  {
    Id: 8,
    label: "Quyết toán",
    Display: true,
    SysSettingGrids: [
      {
        Id: 9,
        label: "Xe",
        index: "Car",
        Display: true,
        bodyStyle: { minWidth: "100px" },
        bodyClassName: "text-center",
      },
      {
        Id: 10,
        label: "Nội dung",
        index: "RepairContent",
        Display: true,
        bodyStyle: { minWidth: "150px" },
      },
      {
        Id: 11,
        label: "Quyết toán (VNĐ)",
        index: "Settlement",
        Display: true,
        bodyClassName: "text-center",
      },
      {
        Id: 12,
        label: "Ngày sửa xong",
        index: "RepairFinishDate",
        bodyStyle: { minWidth: "100px" },
        Display: true,
        bodyClassName: "text-center",
      },
    ],
  },
  {
    Id: 13,
    label: "Trạng thái",
    Display: true,
    SysSettingGrids: [
      {
        Id: 14,
        label: "Trạng thái quyết toán",
        index: "SettlementStatus",
        Display: true,
        bodyClassName: "text-center",
      },
      {
        Id: 15,
        label: "Tạm ứng",
        index: "SettlementStatusId",
        Display: true,
        bodyClassName: "text-center",
      },
      {
        Id: 16,
        label: "Dư nợ (VNĐ)",
        index: "Debt",
        Display: true,
        bodyClassName: "text-center",
      },
    ],
  },
  {
    Id: 17,
    label: "Chức năng",
    index: "actions",
    Display: true,
    bodyClassName: "text-center actions",
  },
  //  {
  //    Id: 4,
  //    label: "Số xe",
  //    index: "Car",
  //    Display: true,
  //  },
  //  {
  //    Id: 5,
  //    label: "Ngày lập hóa đơn",
  //    index: "BillDate",
  //    Display: true,
  //    bodyClassName: "text-center",
  //  },
  //  {
  //    Id: 6,
  //    label: "Trạng thái",
  //    index: "StatusName",
  //    Display: true,
  //    bodyClassName: "text-center",
  //  },

  //  {
  //    Id: 10,
  //    label: "Quyết toán",
  //    SysSettingGrids: [
  //      {
  //        Id: 11,
  //        label: "Quyết toán (VNĐ)",
  //        index: "InternalSettlementAmount",
  //        bodyClassName: "text-center",
  //      },
  //      {
  //        Id: 12,
  //        label: "Trạng thái",
  //        index: "SettlementStatusId",
  //        bodyClassName: "text-center",
  //      },
  //    ],
  //  },
];

export const DATA = [
  {
    Room: 10,
    children: [
      {
        Car: "15G1 2243",
        settlement: "12,000,000",
        date: "12/07/2020",
        status: "Open",
      },
      {
        Car: "15G1 5869",
        settlement: "15,000,000",
        date: "12/07/2020",
        status: "Open",
      },
      {
        Car: "15G1 8547",
        settlement: "13,000,000",
        date: "12/07/2020",
        status: "Open",
      },
    ],
  },
  {
    Room: 11,
    children: [
      {
        Car: "15G1 1254",
        settlement: "12,000,000",
        date: "12/07/2020",
        status: "Open",
      },
      {
        Car: "15G1 5842",
        settlement: "15,000,000",
        date: "12/07/2020",
        status: "Open",
      },
    ],
  },
  {
    Room: 11,
    children: [],
  },
];
