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
//         title: "Lượng nhận"
//       },
//       {
//         title: "Lượng giao"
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
        title: 'Lượng nhận'
      },
      {
        title: 'Lượng giao'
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
        label: 'Lượng nhận',
        index: 'TotalReceiptMass'
      },
      {
        Id: 15,
        label: 'Lượng giao',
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
export const fixedPdfColumns = [
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'STT',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 1,
    ParentColumn: '',
    DisplayText: 'STT',
    DisplayStatus: true,
    Size: 50,
    Formula: '',
    AllowFormula: false,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'STT',
    label: 'STT',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 50,
      minWidth: 50
    },
    headerStyle: {
      maxWidth: 50,
      minWidth: 50
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'DriverPlanCode',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 2,
    ParentColumn: '',
    DisplayText: 'Mã chuyến xe',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: false,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'DriverPlanCode',
    label: 'Mã chuyến xe',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'PrePlateNo',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 3,
    ParentColumn: '',
    DisplayText: 'Mã vùng',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: false,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'PrePlateNo',
    label: 'Mã vùng',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'CarInfo',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 4,
    ParentColumn: '',
    DisplayText: 'Thông tin xe',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: false,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'CarInfo',
    label: 'Thông tin xe',
    SysSettingGrids: [
      {
        UserId: 2,
        ScreenName: 'RevenueCostFollowCarDetail',
        ColumnName: 'PlateNo',
        ScreenDisplayText: null,
        TableRef: null,
        SortIndex: 5,
        ParentColumn: 'CarInfo',
        DisplayText: 'Số xe',
        DisplayStatus: true,
        Size: 100,
        Formula: '',
        AllowFormula: false,
        DisplayInFormular: false,
        RequirementValue: false,
        DisplayStatusInFormula: false,
        LastIndex: false,
        index: 'PlateNo',
        label: 'Số xe',
        SysSettingGrids: [],
        bodyStyle: {
          maxWidth: 100,
          minWidth: 100
        },
        headerStyle: {
          maxWidth: 100,
          minWidth: 100
        }
      },
      {
        UserId: 2,
        ScreenName: 'RevenueCostFollowCarDetail',
        ColumnName: 'TransportCompany',
        ScreenDisplayText: null,
        TableRef: null,
        SortIndex: 6,
        ParentColumn: 'CarInfo',
        DisplayText: 'Chủ xe',
        DisplayStatus: true,
        Size: 80,
        Formula: '',
        AllowFormula: false,
        DisplayInFormular: false,
        RequirementValue: false,
        DisplayStatusInFormula: false,
        LastIndex: true,
        index: 'TransportCompany',
        label: 'Chủ xe',
        SysSettingGrids: [],
        bodyStyle: {
          maxWidth: 80,
          minWidth: 80
        },
        headerStyle: {
          maxWidth: 80,
          minWidth: 80
        }
      }
    ],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'TripInformation',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 8,
    ParentColumn: '',
    DisplayText: 'Thông tin chuyến xe',
    DisplayStatus: true,
    Size: 150,
    Formula: '',
    AllowFormula: false,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'TripInformation',
    label: 'Thông tin chuyến xe',
    SysSettingGrids: [
      {
        UserId: 2,
        ScreenName: 'RevenueCostFollowCarDetail',
        ColumnName: 'CustomerName',
        ScreenDisplayText: null,
        TableRef: null,
        SortIndex: 9,
        ParentColumn: 'TripInformation',
        DisplayText: 'Khách hàng',
        DisplayStatus: true,
        Size: 150,
        Formula: '',
        AllowFormula: false,
        DisplayInFormular: false,
        RequirementValue: false,
        DisplayStatusInFormula: false,
        LastIndex: false,
        index: 'CustomerName',
        label: 'Khách hàng',
        SysSettingGrids: [],
        bodyStyle: {
          maxWidth: 150,
          minWidth: 150
        },
        headerStyle: {
          maxWidth: 150,
          minWidth: 150
        }
      },
      {
        UserId: 2,
        ScreenName: 'RevenueCostFollowCarDetail',
        ColumnName: 'DeliveryDate',
        ScreenDisplayText: null,
        TableRef: null,
        SortIndex: 10,
        ParentColumn: 'TripInformation',
        DisplayText: 'Ngày giao',
        DisplayStatus: true,
        Size: 100,
        Formula: '',
        AllowFormula: false,
        DisplayInFormular: false,
        RequirementValue: false,
        DisplayStatusInFormula: false,
        LastIndex: false,
        index: 'DeliveryDate',
        label: 'Ngày giao',
        SysSettingGrids: [],
        bodyStyle: {
          maxWidth: 100,
          minWidth: 100
        },
        headerStyle: {
          maxWidth: 100,
          minWidth: 100
        }
      },
      {
        UserId: 2,
        ScreenName: 'RevenueCostFollowCarDetail',
        ColumnName: 'Destination',
        ScreenDisplayText: null,
        TableRef: null,
        SortIndex: 12,
        ParentColumn: 'TripInformation',
        DisplayText: 'Điểm đến',
        DisplayStatus: true,
        Size: 100,
        Formula: '',
        AllowFormula: false,
        DisplayInFormular: false,
        RequirementValue: false,
        DisplayStatusInFormula: false,
        LastIndex: false,
        index: 'Destination',
        label: 'Điểm đến',
        SysSettingGrids: [],
        bodyStyle: {
          maxWidth: 100,
          minWidth: 100
        },
        headerStyle: {
          maxWidth: 100,
          minWidth: 100
        }
      },
      {
        UserId: 2,
        ScreenName: 'RevenueCostFollowCarDetail',
        ColumnName: 'Abbr',
        ScreenDisplayText: null,
        TableRef: null,
        SortIndex: 16,
        ParentColumn: 'TripInformation',
        DisplayText: 'Loại cont',
        DisplayStatus: true,
        Size: 100,
        Formula: '',
        AllowFormula: false,
        DisplayInFormular: false,
        RequirementValue: false,
        DisplayStatusInFormula: false,
        LastIndex: false,
        index: 'Abbr',
        label: 'Loại cont',
        SysSettingGrids: [],
        bodyStyle: {
          maxWidth: 100,
          minWidth: 100
        },
        headerStyle: {
          maxWidth: 100,
          minWidth: 100
        }
      },
      {
        UserId: 2,
        ScreenName: 'RevenueCostFollowCarDetail',
        ColumnName: 'TruckingFee',
        ScreenDisplayText: null,
        TableRef: null,
        SortIndex: 17,
        ParentColumn: 'TripInformation',
        DisplayText: 'Doanh thu VT bộ',
        DisplayStatus: true,
        Size: 100,
        Formula: '',
        AllowFormula: true,
        DisplayInFormular: false,
        RequirementValue: false,
        DisplayStatusInFormula: false,
        LastIndex: false,
        index: 'TruckingFee',
        label: 'Doanh thu VT bộ',
        SysSettingGrids: [],
        bodyStyle: {
          maxWidth: 100,
          minWidth: 100
        },
        headerStyle: {
          maxWidth: 100,
          minWidth: 100
        }
      },
      {
        UserId: 2,
        ScreenName: 'RevenueCostFollowCarDetail',
        ColumnName: 'ConsignmentCode',
        ScreenDisplayText: null,
        TableRef: null,
        SortIndex: 18,
        ParentColumn: 'TripInformation',
        DisplayText: 'Lô hàng',
        DisplayStatus: true,
        Size: 100,
        Formula: '',
        AllowFormula: false,
        DisplayInFormular: false,
        RequirementValue: false,
        DisplayStatusInFormula: false,
        LastIndex: false,
        index: 'ConsignmentCode',
        label: 'Lô hàng',
        SysSettingGrids: [],
        bodyStyle: {
          maxWidth: 100,
          minWidth: 100
        },
        headerStyle: {
          maxWidth: 100,
          minWidth: 100
        }
      }
    ],
    bodyStyle: {
      maxWidth: 150,
      minWidth: 150
    },
    headerStyle: {
      maxWidth: 150,
      minWidth: 150
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'TransportCostSet',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 25,
    ParentColumn: '',
    DisplayText: 'Chi phí vận tải bộ',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: false,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'TransportCostSet',
    label: 'Chi phí vận tải bộ',
    SysSettingGrids: [
      {
        UserId: 2,
        ScreenName: 'RevenueCostFollowCarDetail',
        ColumnName: 'OilMoney',
        ScreenDisplayText: null,
        TableRef: null,
        SortIndex: 26,
        ParentColumn: 'TransportCostSet',
        DisplayText: 'Nhiên liệu',
        DisplayStatus: true,
        Size: 100,
        Formula: '',
        AllowFormula: true,
        DisplayInFormular: false,
        RequirementValue: false,
        DisplayStatusInFormula: false,
        LastIndex: false,
        index: 'OilMoney',
        label: 'Nhiên liệu',
        SysSettingGrids: [],
        bodyStyle: {
          maxWidth: 100,
          minWidth: 100
        },
        headerStyle: {
          maxWidth: 100,
          minWidth: 100
        }
      },
      {
        UserId: 2,
        ScreenName: 'RevenueCostFollowCarDetail',
        ColumnName: 'TravelAllowance',
        ScreenDisplayText: null,
        TableRef: null,
        SortIndex: 27,
        ParentColumn: 'TransportCostSet',
        DisplayText: 'Chi phí đi đường',
        DisplayStatus: true,
        Size: 100,
        Formula: '',
        AllowFormula: true,
        DisplayInFormular: false,
        RequirementValue: false,
        DisplayStatusInFormula: false,
        LastIndex: false,
        index: 'TravelAllowance',
        label: 'Chi phí đi đường',
        SysSettingGrids: [],
        bodyStyle: {
          maxWidth: 100,
          minWidth: 100
        },
        headerStyle: {
          maxWidth: 100,
          minWidth: 100
        }
      },
      {
        UserId: 2,
        ScreenName: 'RevenueCostFollowCarDetail',
        ColumnName: 'BasicSalary',
        ScreenDisplayText: null,
        TableRef: null,
        SortIndex: 28,
        ParentColumn: 'TransportCostSet',
        DisplayText: 'Lương LX',
        DisplayStatus: true,
        Size: 100,
        Formula: '',
        AllowFormula: true,
        DisplayInFormular: false,
        RequirementValue: false,
        DisplayStatusInFormula: false,
        LastIndex: false,
        index: 'BasicSalary',
        label: 'Lương LX',
        SysSettingGrids: [],
        bodyStyle: {
          maxWidth: 100,
          minWidth: 100
        },
        headerStyle: {
          maxWidth: 100,
          minWidth: 100
        }
      },
      {
        UserId: 2,
        ScreenName: 'RevenueCostFollowCarDetail',
        ColumnName: 'RentedTruckingFee',
        ScreenDisplayText: null,
        TableRef: null,
        SortIndex: 29,
        ParentColumn: 'TransportCostSet',
        DisplayText: 'Chi phí thuê ngoài',
        DisplayStatus: true,
        Size: 100,
        Formula: '',
        AllowFormula: true,
        DisplayInFormular: false,
        RequirementValue: false,
        DisplayStatusInFormula: false,
        LastIndex: false,
        index: 'RentedTruckingFee',
        label: 'Chi phí thuê ngoài',
        SysSettingGrids: [],
        bodyStyle: {
          maxWidth: 100,
          minWidth: 100
        },
        headerStyle: {
          maxWidth: 100,
          minWidth: 100
        }
      },
      {
        UserId: 2,
        ScreenName: 'RevenueCostFollowCarDetail',
        ColumnName: 'RepairingFee',
        ScreenDisplayText: null,
        TableRef: null,
        SortIndex: 30,
        ParentColumn: 'TransportCostSet',
        DisplayText: 'Sửa chữa',
        DisplayStatus: true,
        Size: 100,
        Formula: '',
        AllowFormula: true,
        DisplayInFormular: false,
        RequirementValue: false,
        DisplayStatusInFormula: false,
        LastIndex: false,
        index: 'RepairingFee',
        label: 'Sửa chữa',
        SysSettingGrids: [],
        bodyStyle: {
          maxWidth: 100,
          minWidth: 100
        },
        headerStyle: {
          maxWidth: 100,
          minWidth: 100
        }
      },
      {
        UserId: 2,
        ScreenName: 'RevenueCostFollowCarDetail',
        ColumnName: 'RegistrationFee',
        ScreenDisplayText: null,
        TableRef: null,
        SortIndex: 31,
        ParentColumn: 'TransportCostSet',
        DisplayText: 'Đăng kiểm & Lưu thông',
        DisplayStatus: true,
        Size: 100,
        Formula: '',
        AllowFormula: true,
        DisplayInFormular: false,
        RequirementValue: false,
        DisplayStatusInFormula: false,
        LastIndex: false,
        index: 'RegistrationFee',
        label: 'Đăng kiểm & Lưu thông',
        SysSettingGrids: [],
        bodyStyle: {
          maxWidth: 100,
          minWidth: 100
        },
        headerStyle: {
          maxWidth: 100,
          minWidth: 100
        }
      },
      {
        UserId: 2,
        ScreenName: 'RevenueCostFollowCarDetail',
        ColumnName: 'Insurance',
        ScreenDisplayText: null,
        TableRef: null,
        SortIndex: 32,
        ParentColumn: 'TransportCostSet',
        DisplayText: 'Bảo Hiềm TNDS/ VC',
        DisplayStatus: true,
        Size: 100,
        Formula: '',
        AllowFormula: true,
        DisplayInFormular: false,
        RequirementValue: false,
        DisplayStatusInFormula: false,
        LastIndex: false,
        index: 'Insurance',
        label: 'Bảo Hiềm TNDS/ VC',
        SysSettingGrids: [],
        bodyStyle: {
          maxWidth: 100,
          minWidth: 100
        },
        headerStyle: {
          maxWidth: 100,
          minWidth: 100
        }
      },
      {
        UserId: 2,
        ScreenName: 'RevenueCostFollowCarDetail',
        ColumnName: 'BankingFee',
        ScreenDisplayText: null,
        TableRef: null,
        SortIndex: 34,
        ParentColumn: 'TransportCostSet',
        DisplayText: 'Ngân hàng',
        DisplayStatus: true,
        Size: 100,
        Formula: '',
        AllowFormula: true,
        DisplayInFormular: false,
        RequirementValue: false,
        DisplayStatusInFormula: false,
        LastIndex: false,
        index: 'BankingFee',
        label: 'Ngân hàng',
        SysSettingGrids: [],
        bodyStyle: {
          maxWidth: 100,
          minWidth: 100
        },
        headerStyle: {
          maxWidth: 100,
          minWidth: 100
        }
      },
      {
        UserId: 2,
        ScreenName: 'RevenueCostFollowCarDetail',
        ColumnName: 'Interest',
        ScreenDisplayText: null,
        TableRef: null,
        SortIndex: 35,
        ParentColumn: 'TransportCostSet',
        DisplayText: 'Định vị',
        DisplayStatus: true,
        Size: 100,
        Formula: '',
        AllowFormula: true,
        DisplayInFormular: false,
        RequirementValue: false,
        DisplayStatusInFormula: false,
        LastIndex: false,
        index: 'Interest',
        label: 'Định vị',
        SysSettingGrids: [],
        bodyStyle: {
          maxWidth: 100,
          minWidth: 100
        },
        headerStyle: {
          maxWidth: 100,
          minWidth: 100
        }
      },
      {
        UserId: 2,
        ScreenName: 'RevenueCostFollowCarDetail',
        ColumnName: 'OtherFee',
        ScreenDisplayText: null,
        TableRef: null,
        SortIndex: 37,
        ParentColumn: 'TransportCostSet',
        DisplayText: 'Phí khác',
        DisplayStatus: true,
        Size: 100,
        Formula: '',
        AllowFormula: true,
        DisplayInFormular: false,
        RequirementValue: false,
        DisplayStatusInFormula: false,
        LastIndex: true,
        index: 'OtherFee',
        label: 'Phí khác',
        SysSettingGrids: [],
        bodyStyle: {
          maxWidth: 100,
          minWidth: 100
        },
        headerStyle: {
          maxWidth: 100,
          minWidth: 100
        }
      }
    ],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'BukPrice',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 38,
    ParentColumn: '',
    DisplayText: 'Đơn giá hàng bulk',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: false,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'BukPrice',
    label: 'Đơn giá hàng bulk',
    SysSettingGrids: [
      {
        UserId: 2,
        ScreenName: 'RevenueCostFollowCarDetail',
        ColumnName: 'ContractBulkUnitPrice',
        ScreenDisplayText: null,
        TableRef: null,
        SortIndex: 39,
        ParentColumn: 'BukPrice',
        DisplayText: 'Đơn giá cước HĐ',
        DisplayStatus: true,
        Size: 100,
        Formula: '',
        AllowFormula: true,
        DisplayInFormular: false,
        RequirementValue: false,
        DisplayStatusInFormula: false,
        LastIndex: false,
        index: 'ContractBulkUnitPrice',
        label: 'Đơn giá cước HĐ',
        SysSettingGrids: [],
        bodyStyle: {
          maxWidth: 100,
          minWidth: 100
        },
        headerStyle: {
          maxWidth: 100,
          minWidth: 100
        }
      },
      {
        UserId: 2,
        ScreenName: 'RevenueCostFollowCarDetail',
        ColumnName: 'RealBulkUnitPrice',
        ScreenDisplayText: null,
        TableRef: null,
        SortIndex: 40,
        ParentColumn: 'BukPrice',
        DisplayText: 'Đơn giá cước thực thu',
        DisplayStatus: true,
        Size: 100,
        Formula: '',
        AllowFormula: true,
        DisplayInFormular: false,
        RequirementValue: false,
        DisplayStatusInFormula: false,
        LastIndex: true,
        index: 'RealBulkUnitPrice',
        label: 'Đơn giá cước thực thu',
        SysSettingGrids: [],
        bodyStyle: {
          maxWidth: 100,
          minWidth: 100
        },
        headerStyle: {
          maxWidth: 100,
          minWidth: 100
        }
      }
    ],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'Total',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 41,
    ParentColumn: '',
    DisplayText: 'Lợi nhuận',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: true,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: true,
    index: 'Total',
    label: 'Lợi nhuận',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  }
];

export const fixedColumnsInfoPdf = [
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'STT',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 1,
    ParentColumn: '',
    DisplayText: 'STT',
    DisplayStatus: true,
    Size: 50,
    Formula: '',
    AllowFormula: false,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'STT',
    label: 'STT',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 50,
      minWidth: 50
    },
    headerStyle: {
      maxWidth: 50,
      minWidth: 50
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'DriverPlanCode',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 2,
    ParentColumn: '',
    DisplayText: 'Mã chuyến xe',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: false,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'DriverPlanCode',
    label: 'Mã chuyến xe',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'PrePlateNo',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 3,
    ParentColumn: '',
    DisplayText: 'Mã vùng',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: false,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'PrePlateNo',
    label: 'Mã vùng',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'PlateNo',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 5,
    ParentColumn: 'CarInfo',
    DisplayText: 'Số xe',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: false,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'PlateNo',
    label: 'Số xe',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'TransportCompany',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 6,
    ParentColumn: 'CarInfo',
    DisplayText: 'Chủ xe',
    DisplayStatus: true,
    Size: 80,
    Formula: '',
    AllowFormula: false,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: true,
    index: 'TransportCompany',
    label: 'Chủ xe',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 80,
      minWidth: 80
    },
    headerStyle: {
      maxWidth: 80,
      minWidth: 80
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'CustomerName',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 9,
    ParentColumn: 'TripInformation',
    DisplayText: 'Khách hàng',
    DisplayStatus: true,
    Size: 150,
    Formula: '',
    AllowFormula: false,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'CustomerName',
    label: 'Khách hàng',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 150,
      minWidth: 150
    },
    headerStyle: {
      maxWidth: 150,
      minWidth: 150
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'DeliveryDate',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 10,
    ParentColumn: 'TripInformation',
    DisplayText: 'Ngày giao',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: false,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'DeliveryDate',
    label: 'Ngày giao',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'Destination',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 12,
    ParentColumn: 'TripInformation',
    DisplayText: 'Điểm đến',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: false,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'Destination',
    label: 'Điểm đến',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'Abbr',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 16,
    ParentColumn: 'TripInformation',
    DisplayText: 'Loại cont',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: false,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'Abbr',
    label: 'Loại cont',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'TruckingFee',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 17,
    ParentColumn: 'TripInformation',
    DisplayText: 'Doanh thu VT bộ',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: true,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'TruckingFee',
    label: 'Doanh thu VT bộ',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'ConsignmentCode',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 18,
    ParentColumn: 'TripInformation',
    DisplayText: 'Lô hàng',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: false,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'ConsignmentCode',
    label: 'Lô hàng',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'OilMoney',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 26,
    ParentColumn: 'TransportCostSet',
    DisplayText: 'Nhiên liệu',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: true,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'OilMoney',
    label: 'Nhiên liệu',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'TravelAllowance',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 27,
    ParentColumn: 'TransportCostSet',
    DisplayText: 'Chi phí đi đường',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: true,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'TravelAllowance',
    label: 'Chi phí đi đường',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'BasicSalary',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 28,
    ParentColumn: 'TransportCostSet',
    DisplayText: 'Lương LX',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: true,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'BasicSalary',
    label: 'Lương LX',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'RentedTruckingFee',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 29,
    ParentColumn: 'TransportCostSet',
    DisplayText: 'Chi phí thuê ngoài',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: true,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'RentedTruckingFee',
    label: 'Chi phí thuê ngoài',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'RepairingFee',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 30,
    ParentColumn: 'TransportCostSet',
    DisplayText: 'Sửa chữa',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: true,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'RepairingFee',
    label: 'Sửa chữa',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'RegistrationFee',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 31,
    ParentColumn: 'TransportCostSet',
    DisplayText: 'Đăng kiểm & Lưu thông',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: true,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'RegistrationFee',
    label: 'Đăng kiểm & Lưu thông',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'Insurance',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 32,
    ParentColumn: 'TransportCostSet',
    DisplayText: 'Bảo Hiềm TNDS/ VC',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: true,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'Insurance',
    label: 'Bảo Hiềm TNDS/ VC',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'BankingFee',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 34,
    ParentColumn: 'TransportCostSet',
    DisplayText: 'Ngân hàng',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: true,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'BankingFee',
    label: 'Ngân hàng',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'Interest',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 35,
    ParentColumn: 'TransportCostSet',
    DisplayText: 'Định vị',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: true,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'Interest',
    label: 'Định vị',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'OtherFee',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 37,
    ParentColumn: 'TransportCostSet',
    DisplayText: 'Phí khác',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: true,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: true,
    index: 'OtherFee',
    label: 'Phí khác',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'ContractBulkUnitPrice',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 39,
    ParentColumn: 'BukPrice',
    DisplayText: 'Đơn giá cước HĐ',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: true,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: false,
    index: 'ContractBulkUnitPrice',
    label: 'Đơn giá cước HĐ',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'RealBulkUnitPrice',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 40,
    ParentColumn: 'BukPrice',
    DisplayText: 'Đơn giá cước thực thu',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: true,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: true,
    index: 'RealBulkUnitPrice',
    label: 'Đơn giá cước thực thu',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  },
  {
    UserId: 2,
    ScreenName: 'RevenueCostFollowCarDetail',
    ColumnName: 'Total',
    ScreenDisplayText: null,
    TableRef: null,
    SortIndex: 41,
    ParentColumn: '',
    DisplayText: 'Lợi nhuận',
    DisplayStatus: true,
    Size: 100,
    Formula: '',
    AllowFormula: true,
    DisplayInFormular: false,
    RequirementValue: false,
    DisplayStatusInFormula: false,
    LastIndex: true,
    index: 'Total',
    label: 'Lợi nhuận',
    SysSettingGrids: [],
    bodyStyle: {
      maxWidth: 100,
      minWidth: 100
    },
    headerStyle: {
      maxWidth: 100,
      minWidth: 100
    }
  }
];
