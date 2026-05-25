export const TITLE_COLUMNS_IS_NOT_CONT_TYPE = [
  {
    Id: 1,
    label: 'STT',
    index: 'index',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    //rowSpan: 1,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 2,
    label: 'Ngày trả hàng',
    index: 'DeliveryDate',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' },
    //rowSpan: 1
  },
  //   {
  //     Id: 3,
  //     label: 'Ngày giao',
  //     index: 'deliveryDate',
  //     DisplayStatus: true,
  //     bodyClassName: 'text-center',
  //     Size: 70,
  //     bodyStyle: { minWidth: '70px' },
  //     rowSpan: 2
  //   },
  {
    Id: 3,
    label: 'Mã lô',
    index: 'ConsignmentCode',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' },
    //rowSpan: 1
  },
  {
    Id: 4,
    label: 'Điểm giao',
    index: 'Address',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' },
    //rowSpan: 1
  },
  {
    Id: 5,
    label: 'Loại hàng',
    index: 'GoodsCategoryName',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' },
    //rowSpan: 1
  },
  {
    Id: 6,
    label: 'Số xe',
    index: 'TractorTrailer',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' },
    //rowSpan: 1
  },
  {
    Id: 7,
    label: 'VC',
    index: 'CustomerName',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' },
    //rowSpan: 1
  },
  {
    Id: 8,
    label: 'Lượng LX nhận',
    index: 'ReceiveWeight',
    Display: true,
    Size: 150,
    bodyStyle: { minWidth: '150px' }
  },
  {
    Id: 9,
    label: 'Lượng LX giao',
    index: 'DeliveryWeight',
    Display: true,
    Size: 150,
    bodyStyle: { minWidth: '150px' }
  },
  {
    Id: 10,
    label: 'Chênh lệch',
    index: 'Diff',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' },
    // rowSpan: 2
  },
  {
    Id: 11,
    label: 'Ghi chú',
    index: 'Note',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' },
    // rowSpan: 2
  }
];

export const TITLE_COLUMNS_IS_CONT_TYPE = [
  {
    Id: 1,
    label: 'STT',
    index: 'index',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 2,
    label: 'Ngày trả hàng',
    index: 'DeliveryDate',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 3,
    label: 'Mã lô',
    index: 'ConsignmentCode',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 4,
    label: 'Điểm giao',
    index: 'Address',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 200,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 5,
    label: 'Số Cont',
    index: 'ContNo',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' },
    colSpan: 2
  },
  {
    Id: 6,
    label: 'Loại Cont',
    index: 'contCategory',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 7,
    label: 'VC',
    index: 'CustomerName',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 8,
    label: 'Số xe',
    index: 'TractorTrailer',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' },
    colSpan: 2
  },
  {
    Id: 9,
    label: 'Số lượng',
    index: 'Quantity',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 10,
    label: 'Ghi chú',
    index: 'Note',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  }
];
