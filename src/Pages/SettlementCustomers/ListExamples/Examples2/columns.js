export const TABLE_COLUMNS = [
  {
    index: 'no',
    label: 'STT',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
  },
  {
    index: 'FeeName',
    label: 'Diễn giải',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 120,
    bodyStyle: { minWidth: '70px' }
  },
  {
    index: 'Quantities',
    label: 'Số lượng',
    colSpan: 3,
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' },
    Childs: [
      {
        index: 'const',
        DisplayStatus: true,
        bodyClassName: 'text-center',
        Size: 70,
        bodyStyle: { minWidth: '70px' }
      },
      {
        index: 'Unit',
        DisplayStatus: true,
        bodyClassName: 'text-center',
        Size: 70,
        bodyStyle: { minWidth: '70px' }
      }
    ]
  },
  {
    index: 'Route',
    label: 'Địa điểm',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 120,
    bodyStyle: { minWidth: '120px' }
  },
  {
    index: 'ActualUnitPrice',
    label: 'Đơn giá',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 120,
    bodyStyle: { minWidth: '120px' }
  },
  {
    index: 'ActualTotalAmount',
    label: 'Thành tiền',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 200,
    bodyStyle: { minWidth: '200px' }
  },
  {
    index: 'Note',
    label: 'Ghi chú',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  }
];
export const TABLE_COLUMNS_EXPORT_EXCEL = [
  {
    index: 'no',
    label: 'STT',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
  },
  {
    index: 'FeeName',
    label: 'Diễn giải',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 120,
    bodyStyle: { minWidth: '70px' }
  },
  {
    index: 'Quantities',
    label: 'Số lượng',
    colSpan: 3,
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
  },
  {
    index: 'const',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
  },
  {
    index: 'Unit',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
  },
  {
    index: 'Route',
    label: 'Địa điểm',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 120,
    bodyStyle: { minWidth: '120px' }
  },
  {
    index: 'ActualUnitPrice',
    label: 'Đơn giá',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 120,
    bodyStyle: { minWidth: '120px' }
  },
  {
    index: 'ActualTotalAmount',
    label: 'Thành tiền',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 200,
    bodyStyle: { minWidth: '200px' }
  },
  {
    index: 'Note',
    label: 'Ghi chú',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 100,
    bodyStyle: { minWidth: '70px' }
  }
];
