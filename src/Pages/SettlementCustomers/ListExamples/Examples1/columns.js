export const TABLE_COLUMNS = [
  //   { label: 'STT', rowSpan: 2 },
  //   { label: 'Ngày nhận', rowSpan: 2 },
  //   { label: 'Ngày giao', rowSpan: 2 },
  //   { label: 'Số Cont', rowSpan: 2 },
  //   { label: 'Số xe', rowSpan: 2 },
  //   { label: 'Tuyến VC', rowSpan: 2 },
  //   { label: 'Loại hàng', rowSpan: 2 },
  //   { label: 'Lượng nhận', colSpan: 2, children: [{ label: 'Cân tổng' }, { label: 'Trọng lượng' }] },
  //   {
  //     label: 'Lượng giao',
  //     colSpan: 3,
  //     children: [{ label: 'Cân tổng' }, { label: 'Trọng lượng giao' }, { label: 'Lượng tịnh' }]
  //   },
  //   { label: 'Chênh lệch', rowSpan: 2 },
  //   { label: 'Chênh lệch cân tổng', rowSpan: 2 },
  //   { label: 'Ghi chú', rowSpan: 2 },

  {
    Id: 1,
    label: 'STT',
    index: 'index',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    rowSpan: 2,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 2,
    label: 'Ngày nhận',
    index: 'ReceiveTruckingFeeDate',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 150,
    bodyStyle: { minWidth: '70px' },
    rowSpan: 2
  },
  {
    Id: 3,
    label: 'Ngày giao',
    index: 'DeliveryDate',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 150,
    bodyStyle: { minWidth: '70px' },
    rowSpan: 2
  },
  {
    Id: 4,
    label: 'Số Cont',
    index: 'ContNo',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 200,
    bodyStyle: { minWidth: '70px' },
    rowSpan: 2
  },
  {
    Id: 5,
    label: 'Số xe',
    index: 'TractorTrailer',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 150,
    bodyStyle: { minWidth: '70px', textAlign: 'right' },
    rowSpan: 2
  },
  {
    Id: 6,
    label: 'Tuyến VC',
    index: 'Address',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 200,
    bodyStyle: { minWidth: '70px' },
    rowSpan: 2
  },
  {
    Id: 7,
    label: 'Loại hàng',
    index: 'GoodsCategoryName',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 150,
    bodyStyle: { minWidth: '70px' },
    rowSpan: 2
  },
  {
    Id: 8,
    label: 'Lượng LX giao',
    DisplayStatus: true,
    Size: 70,
    colSpan: 2,
    SysSettingGrids: [
      {
        Id: 9,
        label: 'Cân tổng',
        index: 'ScaledOverallReceiveWeight',
        Display: true,
        bodyClassName: 'text-center',
        Size: 70,
        bodyStyle: { minWidth: '70px' }
      },
      {
        Id: 10,
        label: 'Trọng lượng',
        index: 'ReceiveWeight',
        Display: true,
        Size: 150,
        bodyStyle: { minWidth: '150px' }
      }
    ]
  },
  {
    Id: 11,
    label: 'Lượng LX nhận',
    DisplayStatus: true,
    Size: 70,
    colSpan: 3,
    SysSettingGrids: [
      {
        Id: 12,
        label: 'Cân tổng',
        index: 'ScaledOverallDeliveryWeight',
        Display: true,
        bodyClassName: 'text-center',
        Size: 70,
        bodyStyle: { minWidth: '70px' }
      },
      {
        Id: 13,
        label: 'Trọng lượng',
        index: 'DeliveryWeight',
        Display: true,
        Size: 150,
        bodyStyle: { minWidth: '150px' }
      },
      {
        Id: 14,
        label: 'Lượng tịnh',
        index: 'NetWeight',
        Display: true,
        bodyClassName: 'text-center',
        Size: 150,
        bodyStyle: { minWidth: '150px' }
      }
    ]
  },
  {
    Id: 15,
    label: 'Chênh lệch',
    index: 'Diff',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' },
    rowSpan: 2
  },
  {
    Id: 16,
    label: 'Chênh lệch cân tổng',
    index: 'TotalDiff',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' },
    rowSpan: 2
  },
  {
    Id: 17,
    label: 'Ghi chú',
    index: 'Note',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' },
    rowSpan: 2
  }
];
