// export const columnHeader = {
//   header: [
//     [
//       {
//         title: "STT"
//       },
//       {
//         title: "Số xe",
//         col: 2
//       },
//       {
//         title: "Chủ xe"
//       },
//       {
//         title: "Ngày trả hàng"
//       },
//       {
//         title: "Tên khách hàng"
//       },
//       {
//         title: "Tuyến đường"
//       },
//       {
//         title: "Số Cont",
//         col: 2
//       },
//       {
//         title: "Loại Cont"
//       },
//       {
//         title: "Doanh thu VT bộ"
//       },
//       {
//         title: "Lượng lái xe nhận"
//       },
//       {
//         title: "Lượng lái xe giao"
//       },
//       {
//         title: "Chênh lệch"
//       },

//       {
//         title: "Số km"
//       },
//       {
//         title: "Dầu (lít)"
//       },
//       {
//         title: "Dầu cấp"
//       },
//       {
//         title: "Số phiếu đường ngắn"
//       },
//       {
//         title: "Số phiếu đường dài"
//       },
//       {
//         title: "Cước xe ngoài"
//       },
//       {
//         title: "Nộp cước"
//       },
//       {
//         title: "Trả cước"
//       },
//       {
//         title: " Ngày trả cước"
//       },
//       {
//         title: "Tiền đường"
//       },
//       {
//         title: "TT tiền đường"
//       },
//       {
//         title: "Hao hụt"
//       },
//       {
//         title: "Ghi chú"
//       }
//     ]
//   ],
//   body: [
//     "stt",
//     "car1",
//     "car2",
//     "car",
//     "date",
//     "customer",
//     "route",
//     "cont1",
//     "cont2",
//     "contType",
//     "dt",
//     "countInput",
//     "countOutput",
//     "difference",
//     "km",
//     "oil",
//     "oilInput",
//     "routeSerial",
//     "routeSerialShort",
//     "costOutCar",
//     "payCost",
//     "cost",
//     "costDate",
//     "costRoute",
//     "payCostRoute",
//     "loss",
//     "note"
//   ]
// };

export const columnHeader = {
  header: [
    [
      {
        title: 'STT',
        row: 2
      },
      {
        title: 'Xe',
        col: 3
      },
      {
        title: 'Ngày trả hàng',
        row: 2
      },
      {
        title: 'Tên khách hàng',
        row: 2
      },
      {
        title: 'Tuyến đường',
        row: 2
      },
      {
        title: 'Doanh thu VT bộ',
        row: 2
      },
      {
        title: 'Số km',
        row: 2
      },
      {
        title: 'Cont',
        col: 3
      },
      {
        title: 'Hàng hóa',
        col: 3
      },
      {
        title: 'Dầu',
        col: 3
      },
      {
        title: 'Số phiếu',
        col: 2
      },
      {
        title: 'Cước',
        col: 4
      },
      {
        title: 'Tiền đường',
        col: 2
      },
      {
        title: 'Hao hụt',
        row: 2
      },
      {
        title: 'Ghi chú',
        row: 2
      }
    ],
    [
      {
        title: 'Số xe',
        col: 2
      },
      {
        title: 'Chủ xe'
      },
      {
        title: 'Số Cont',
        col: 2
      },
      {
        title: 'Loại Cont'
      },
      {
        title: 'Lượng lái xe nhận'
      },
      {
        title: 'Lượng lái xe giao'
      },
      {
        title: 'Chênh lệch'
      },

      {
        title: 'Dầu (lít)'
      },
      {
        title: 'Dầu cấp'
      },
      {
        title: 'Ngày cấp'
      },
      {
        title: 'Số phiếu đường ngắn'
      },
      {
        title: 'Số phiếu đường dài'
      },
      {
        title: 'Cước xe ngoài'
      },
      {
        title: 'Nộp cước'
      },
      {
        title: 'Trả cước'
      },
      {
        title: ' Ngày trả cước'
      },
      {
        title: 'Tiền đường'
      },
      {
        title: 'TT tiền đường'
      }
    ]
  ],
  body: [
    'stt',
    'car1',
    'car2',
    'car',
    'date',
    'customer',
    'route',
    'dt',
    'km',
    'cont1',
    'cont2',
    'contType',
    'countInput',
    'countOutput',
    'difference',
    'oil',
    'oilInput',
    'oilDate',
    'routeSerial',
    'routeSerialShort',
    'costOutCar',
    'payCost',
    'cost',
    'costDate',
    'costRoute',
    'payCostRoute',
    'loss',
    'note'
  ]
};

export const columnHeader2 = [
  {
    Id: 1,
    label: 'STT',
    index: 'stt',
    Display: true
  },
  {
    Id: 2,
    label: 'Xe',
    Display: true,
    children: [
      {
        Id: 3,
        label: 'Số xe',
        index: 'CarPlateNo',
        Display: true,
        parentId: 2
      },
      {
        Id: 4,
        label: 'chủ xe',
        index: 'CarOwner',
        Display: true,
        parentId: 2
      }
    ]
  },
  {
    Id: 5,
    label: 'Ngày trả hàng',
    index: 'ShipmentDate'
  },
  {
    Id: 6,
    label: 'Tên khách hàng',
    index: 'CustomerName',
    Display: true,
    Width: 20
  },
  {
    Id: 7,
    label: 'Tuyến đường',
    index: 'Route'
  },
  {
    Id: 8,
    label: 'Doanh thu VT bộ',
    index: 'Revenue'
  },
  {
    Id: 9,
    label: 'Số km',
    index: 'DistanceKm'
  },
  {
    Id: 10,
    label: 'Cont',
    children: [
      {
        Id: 11,
        label: 'Số Cont',
        index: 'ContNo'
      },
      {
        Id: 12,
        label: 'Loại Cont',
        index: 'ContType'
      }
    ]
  },
  {
    Id: 13,
    label: 'Hàng hóa',
    children: [
      {
        Id: 14,
        label: 'Lượng lái xe nhận',
        index: 'TotalReceiptMass'
      },
      {
        Id: 15,
        label: 'Lượng lái xe giao',
        index: 'TotalShipmentMass'
      },
      {
        Id: 16,
        label: 'Chênh lệch',
        index: 'DiffMass'
      }
    ]
  },
  {
    Id: 17,
    label: 'Dầu',
    children: [
      {
        Id: 18,
        label: 'Dầu (lít)',
        index: 'FuelLit'
      },
      {
        Id: 19,
        label: 'Dầu cấp',
        index: 'PassFuel'
      },
      {
        Id: 20,
        label: 'Ngày cấp',
        index: 'Date'
      }
    ]
  },
  {
    Id: 21,
    label: 'Tiền đường',
    children: [
      {
        Id: 22,
        label: 'Tiền đường',
        index: 'FuelLit'
      },
      {
        Id: 23,
        label: 'TT tiền đường',
        index: 'PassFuel'
      }
    ]
  },
  {
    Id: 24,
    label: 'Ghi chú',
    index: 'Note'
  }
];
