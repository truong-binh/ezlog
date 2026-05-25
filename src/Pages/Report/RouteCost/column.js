export const columnHeader = [
  {
    Id: 1,
    label: 'STT',
    index: 'no',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 2,
    label: 'Thông tin phụ tùng',
    Display: true,
    Size: 70,
    SysSettingGrids: [
      {
        Id: 3,
        label: 'Loại phụ tùng',
        index: 'EquipmentName',
        Display: true,
        bodyClassName: 'text-center',
        Size: 70,
        bodyStyle: { minWidth: '70px' }
      },
      {
        Id: 4,
        label: 'Mã phụ tùng',
        index: 'SparePartCode',
        Display: true,
        Size: 150,
        bodyStyle: { minWidth: '150px' }
      },
      {
        Id: 5,
        label: 'Tên phụ tùng',
        index: 'SparePartName',
        Display: true,
        bodyClassName: 'text-center',
        Size: 150,
        bodyStyle: { minWidth: '150px' }
      },
      {
        Id: 6,
        label: 'Xuất xứ',
        index: 'Origination',
        Display: true,
        bodyClassName: 'text-center',
        Size: 100
      },
      {
        Id: 7,
        label: 'ĐVT',
        index: 'Unit',
        Display: true,
        bodyClassName: 'text-center',
        Size: 70,
        bodyStyle: { minWidth: '70px' }
      },
      {
        Id: 8,
        label: 'Tình trạng',
        index: 'Status',
        Display: true,
        Size: 100,
        bodyStyle: { minWidth: '100px' },
        bodyClassName: 'text-center'
      },
      {
        Id: 9,
        label: 'Tồn đầu',
        index: 'SparePartRemain',
        Display: true,
        bodyClassName: 'text-center',
        Size: 100
      }
    ]
  },
  {
    Id: 10,
    label: 'Số lượng',
    Size: 210,
    SysSettingGrids: [
      {
        Id: 11,
        label: 'Nhập',
        index: 'Import',
        bodyClassName: 'text-center',
        Size: 70
      },
      {
        Id: 12,
        label: 'Xuất',
        index: 'Export',
        bodyClassName: 'text-center',
        Size: 70
      },

      {
        Id: 13,
        label: 'Tồn',
        index: 'Remain',
        bodyClassName: 'text-center',
        Size: 70
      }
    ]
  },
  {
    Id: 14,
    label: 'Kiểm kê',
    Size: 170,
    SysSettingGrids: [
      {
        Id: 15,
        label: 'SL KK Thực tế',
        index: 'ActualQuantityInventory',
        Display: true,
        bodyClassName: 'customers text-center',
        bodyStyle: { minWidth: '100px' },
        Size: 100
      },
      {
        Id: 16,
        label: 'Chênh lệch',
        index: 'different',
        Display: true,
        Size: 70
      }
    ]
  },
  {
    Id: 17,
    label: 'Tiền',
    Size: 400,
    SysSettingGrids: [
      {
        Id: 18,
        label: 'Đơn giá (VNĐ)',
        index: 'Price',
        Display: true,
        bodyClassName: 'customers',
        bodyStyle: { minWidth: '200px' },
        Size: 200
      },
      {
        Id: 19,
        label: 'Thành tiền (VNĐ)',
        index: 'total',
        Display: true,
        Size: 200
      }
    ]
  },
  {
    Id: 20,
    label: 'Ghi chú',
    index: 'Note',
    Display: true,
    bodyClassName: 'text-center',
    Size: 200
  }
];

export const data = [
  {
    STT: '1',
    CarInfo: '15C-14523',
    TransportCode: 'NH098-1',
    TransportCompany: 'NTC',
    Car: '15C-14523',
    TransportDetail: '1',
    CustomerName: '1',
    ConsignmentCode: 'NH12562',
    RouteCost: 'Hà nội- Hải Phòng',
    GoodType: 'Hàng Cont',
    ContNo: 'HK748348343',
    FeeName: ['Tiền đường', 'Tiền nâng', 'Tiền hạ', 'Tiền sửa chữa', 'Tiền cân', 'Tiền vệ sinh', 'Tiền quá hạn'],
    Price: ['20,000', '30,000', '50,000', '50,000', '50,000', '50,000', '50,000'],
    PriceContract: ['20,000', '30,000', '50,000', '50,000', '50,000', '50,000', '50,000'],
    Payment: '1.000.000 VNĐ',
    Behaft: '1.000.000 VNĐ',
    Settlement: '500.000 VNĐ',
    Sign: '',
    actions: ['', '', '', '', '', '', '']
  }
];

// export const data = [
//   {
//     STT: '1',
//     CarInfo: '1',
//     TransportCode: '1',
//     TransportCompany: '1',
//     Car: '1',
//     TransportDetail: '1',
//     CustomerName: '1',
//     ConsignmentCode: '1',
//     CustomerName: '1',
//     RouteCost: '1',
//     GoodType: '1',
//     ContNo: '1',
//     RouteCost: '1',
//     RouteCostPrice: '1',
//     Fee1: '1',
//     Fee2: '1',
//     Fee3: '1',
//     Fee4: '1',
//     Fee5: '1',
//     RepairFee: '1',
//     Payment: '1',
//     Behaft: '1',
//     Settlement: '1',
//     Sign: '1',
//     actions: ''
//   }
// ];
