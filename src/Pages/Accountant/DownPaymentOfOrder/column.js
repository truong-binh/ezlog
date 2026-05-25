// export const columnHeader = {
//   header: [
//     [
//       {
//         title: "STT",
//         row: 2,
//         bodyClassName: "text-center",
//       },
//       {
//         title: "Tên khách hàng",
//         row: 2,
//       },
//       {
//         title: "Mã lô",
//         row: 2,
//       },
//       {
//         title: "Số vận đơn / Booking",
//         row: 2,
//       },
//       {
//         title: "Số lượng Cont",
//         row: 2,
//         bodyStyle: { color: "red" },
//       },
//       {
//         title: "Trạng thái",
//         row: 2,
//       },
//       {
//         title: "Tạm ứng",
//         col: 2,
//       },
//       {
//         title: "Quyết toán",
//         col: 2,
//       },
//     ],
//     [
//       {
//         title: "Tạm ứng (VNĐ)",
//       },
//       {
//         title: "Trạng thái",
//       },
//       {
//         title: "Quyết toán (VNĐ)",
//         bodyClassName: "text-center",
//       },
//       {
//         title: "Trạng thái",
//         bodyStyle: { alignContent: "center" },
//       },
//     ],
//   ],
//   body: [
//     "no",
//     "CustomerName",
//     "ConsignmentCode",
//     "BillBookingNo",
//     "ContQuantity",
//     "StatusName",
//     "PaymentOnBehalfAmount",
//     "PaymentOnBehalfStatusId",
//     "InternalSettlementAmount",
//     "InternalSettlementStatusId",
//   ],
// };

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
//     label: "Khách hàng",
//     index: "CustomerName",
//     Display: true,
//   },
//   {
//     Id: 3,
//     label: "Mã lô",
//     index: "ConsignmentCode",
//     Display: true,
//   },
//   {
//     Id: 4,
//     label: "Số vận đơn/ Booking",
//     index: "BillBookingNo",
//     Display: true,
//   },
//   {
//     Id: 5,
//     label: "Số lượng Cont",
//     index: "ContQuantity",
//     Display: true,
//     bodyClassName: "text-center",
//   },
//   {
//     Id: 6,
//     label: "Ngày tàu đến",
//     index: "TruckingFinishDate",
//     Display: true,
//     bodyClassName: "text-center",
//   },
//   {
//     Id: 7,
//     label: "Ngày thông quan",
//     index: "CustomClearanceDate",
//     Display: true,
//     bodyClassName: "text-center",
//   },
//   {
//     Id: 8,
//     label: "Trạng thái",
//     index: "StatusName",
//     Display: true,
//     bodyClassName: "text-center",
//   },
//   {
//     Id: 9,
//     label: "Tạm ứng",
//     Display: true,
//     SysSettingGrids: [
//       {
//         Id: 10,
//         label: "Tạm ứng (VNĐ)",
//         index: "PaymentOnBehalfAmount",
//         Display: true,
//         bodyClassName: "text-center",
//
//       },
//       {
//         Id: 11,
//         label: "Trạng thái",
//         index: "PaymentOnBehalfStatusId",
//         Display: true,
//
//         bodyClassName: "text-center",
//       },
//     ],
//   },
//   {
//     Id: 12,
//     label: "Quyết toán",
//     SysSettingGrids: [
//       {
//         Id: 13,
//         label: "Quyết toán (VNĐ)",
//         index: "InternalSettlementAmount",
//         bodyClassName: "text-center",
//       },
//       {
//         Id: 14,
//         label: "Trạng thái",
//         index: "InternalSettlementStatusId",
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
    label: "Mã lô",
    index: "ConsignmentCode",
    Display: true,
  },
  {
    Id: 3,
    label: "Trạng thái",
    index: "StatusName",
    Display: true,
    bodyClassName: "text-center",
  },
  {
    Id: 4,
    label: "Tạm ứng",
    Display: true,
    SysSettingGrids: [
      {
        Id: 5,
        label: "Mã tạm ứng",
        index: "ReceiptCode",
        Display: true,
        bodyClassName: "text-center",
      },
      {
        Id: 6,
        label: "Người tạm ứng",
        index: "Employee",
        Display: true,
        bodyStyle: { minWidth: "150px" },
      },
      {
        Id: 7,
        label: "Ngày tạm ứng",
        index: "AdvancePaymentDate",
        Display: true,
        bodyClassName: "text-center",
        bodyStyle: { minWidth: "100px" },
      },
      {
        Id: 8,
        label: "Tiền tạm ứng (VNĐ)",
        index: "TotalAmount",
        Display: true,
        bodyClassName: "text-center",
      },
      {
        Id: 9,
        label: "Trạng thái",
        index: "Status",
        Display: true,
        bodyClassName: "text-center",
      },
      {
        Id: 10,
        label: "Nội dung tạm ứng",
        index: "NotePayment",
        Display: true,
        bodyStyle: { minWidth: "200px" },
      },
      {
        Id: 11,
        label: "Phiếu tạm ứng (VNĐ)",
        index: "PaymentOnBehalfAmount",
        Display: true,
        bodyClassName: "text-center",
      },
      {
        Id: 12,
        label: "Trạng thái",
        index: "PaymentOnBehalfStatusId",
        Display: true,

        bodyClassName: "text-center",
      },
    ],
  },
  {
    Id: 13,
    label: "Quyết toán",
    SysSettingGrids: [
      {
        Id: 14,
        label: "Tổng đã tạm ứng (VNĐ)",
        // index: "InternalSettlementAmount",
        index: "Paied",
        bodyClassName: "text-center",
      },
      {
        Id: 15,
        label: "Đã quyết toán (VNĐ)",
        index: "PayForInternalSettlement",
        bodyClassName: "text-center",
      },
      {
        Id: 16,
        label: "Chưa quyết toán (VNĐ)",
        index: "PayWaitForInternalSettlement",
        bodyClassName: "text-center",
      },
      {
        Id: 17,
        label: "Trạng thái",
        index: "InternalSettlementStatusId",
        bodyClassName: "text-center",
      },
    ],
  },
  {
    Id: 18,
    label: "Thông tin lô hàng",
    SysSettingGrids: [
      {
        Id: 19,
        label: "Khách hàng",
        index: "CustomerName",
        Display: true,
        bodyClassName: "customers",
        bodyStyle: { minWidth: "200px" },
      },
      {
        Id: 20,
        label: "Số vận đơn/ Booking",
        index: "BillBookingNo",
        Display: true,
      },
      {
        Id: 21,
        label: "Số lượng Cont",
        index: "ContQuantity",
        Display: true,
        bodyClassName: "text-center",
      },
      {
        Id: 22,
        label: "Ngày tàu đến",
        index: "TruckingFinishDate",
        Display: true,
        bodyClassName: "text-center",
        bodyStyle: { minWidth: "100px" },
      },
      {
        Id: 23,
        label: "Ngày thông quan",
        index: "CustomClearanceDate",
        Display: true,
        bodyClassName: "text-center",
        bodyStyle: { minWidth: "100px" },
      },
    ],
  },
  {
    Id: 24,
    label: "Chức năng",
    index: "actions",
    Display: true,
    bodyClassName: "text-center",
    bodyStyle: { minWidth: "100px" },
  },
];
