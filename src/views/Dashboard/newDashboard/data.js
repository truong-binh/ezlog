export const DISABLE_SEMI_TRAILER_WEIGHT = 35; //ĐIỀU XE
export const DISABLE_REPAIRING = 53; //SƯA CHỮA
export const DISABLE_TRACTOR_TRAILER_INFO = 11; //DS XE
export const DISABLE_REVENUE_BY_CAR_REPORT = 130; // DTCP_THEO_XE
export const DISABLE_REPORT_PAYMENT = 133; // Báo cáo quản lý thanh toán
export const DISABLE_FUEL_USAGE_REPORT = 70; // Báo cáo sử dụng nhiên liệu
export const DISABLE_SEMI_TRAILER_WEIGHT_2 = 10; //HIỆU QUẢ SỬ DỤNG ĐẦU KÉO

//
export const vietSubDataCarHeader = [
  {
    name: 'Báo cáo doanh thu, chi phí theo xe hàng tháng',
    unit: 'VND',
    time: 'tháng',
    linkTo: 'report/revenue-cost-follow-car',
    disable: DISABLE_REPORT_PAYMENT
  },
  {
    name: 'Quản lý thu/chi theo năm',
    unit: 'VND',
    time: 'năm',
    linkTo: 'report/payment-history-report',
    disable: DISABLE_REPORT_PAYMENT
  },
  {
    name: 'Nhiên liệu thực dùng theo tháng',
    unit: 'Lít',
    time: 'tháng',
    linkTo: 'report/fuel-used',
    disable: DISABLE_FUEL_USAGE_REPORT
  }
];
//

export const vietsubRealTimeTractorTrailer = {
  TractorTrailerAlreadyDispatched: {
    realTime: 'Đang hoạt động',
    svg: { start: '#F12711', end: '#F5AF19' },
    color: 'number-body',
    linkTo: 'management/driver-plan',
    disable: DISABLE_SEMI_TRAILER_WEIGHT
  },
  TractorTrailerCount: {
    realTime: 'Đang hoạt động',
    svg: { start: '#F12711', end: '#F5AF19' },
    color: 'number-body',
    linkTo: '/commons/cars',
    disable: DISABLE_TRACTOR_TRAILER_INFO
  },
  TractorTrailerIdling: {
    realTime: 'Đang rảnh',
    svg: { start: '#0575E6', end: '#021B79' },
    color: 'number-body2',
    linkTo: '/commons/cars',
    disable: DISABLE_TRACTOR_TRAILER_INFO
  },
  TractorTrailerRepairing: {
    realTime: 'Đang sửa',
    svg: { start: '#CB2D3E', end: '#EF473A' },
    color: 'number-body3',
    linkTo: 'repair/fee-norm-detail',
    disable: DISABLE_REPAIRING
  },
  TractorTrailerVendorCount: {
    realTime: 'Xe vendor',
    svg: { start: '#1D976C', end: '#93F9B9' },
    color: 'number-body4',
    linkTo: 'management/driver-plan',
    disable: DISABLE_SEMI_TRAILER_WEIGHT
  }
};

// export const vietsubRealTimeTractorTrailer2 = {
//   // TractorTrailerAlreadyDispatched: 'Đang hoạt động',
//   // TractorTrailerCount: 'Đang hoạt động',
//   // TractorTrailerIdling: 'Đang rảnh',
//   // TractorTrailerRepairing: 'Đang sửa',
//   // TractorTrailerVendorCount: 'Xe vendor'
// };

// export const svgTractorTrailer = {
//   // TractorTrailerAlreadyDispatched: { start: '#F12711', end: '#F5AF19' },
//   // TractorTrailerCount: { start: '#F12711', end: '#F5AF19' },
//   // TractorTrailerIdling: { start: '#0575E6', end: '#021B79' },
//   // TractorTrailerRepairing: { start: '#CB2D3E', end: '#EF473A' },
//   // TractorTrailerVendorCount: { start: '#1D976C', end: '#93F9B9' }
// };

// export const colorTractorTrailer = {
//   TractorTrailerAlreadyDispatched: 'number-body',
//   TractorTrailerCount: 'number-body',
//   // TractorTrailerIdling: 'number-body2',
//   TractorTrailerRepairing: 'number-body3',
//   TractorTrailerVendorCount: 'number-body4'
// };
// export const linkToTractorTrailer = {
//   TractorTrailerAlreadyDispatched: 'management/driver-plan',
//   // TractorTrailerCount: '/commons/cars',
//   // TractorTrailerIdling: '/commons/cars',
//   // TractorTrailerRepairing: 'repair/fee-norm-detail',
//   TractorTrailerVendorCount: 'management/driver-plan'
// };
// export const disibleLinkToTractorTrailer = {
//   TractorTrailerAlreadyDispatched: DISABLE_SEMI_TRAILER_WEIGHT,
//   // TractorTrailerCount: DISABLE_TRACTOR_TRAILER_INFO,
//   // TractorTrailerIdling: DISABLE_TRACTOR_TRAILER_INFO,
//   // TractorTrailerRepairing: DISABLE_REPAIRING,
//   TractorTrailerVendorCount: DISABLE_SEMI_TRAILER_WEIGHT
// };
// //

export const vietsubRevenue = {
  Salary: { name: 'Lương', color: '#0088FE' },
  TransportationMoney: { name: 'Phí giao thông vận tải', color: '#00C49F' },
  OtherFee: { name: 'Phí khác', color: '#FFBB28' },
  OilMoney: { name: 'Tiền dầu', color: '#FF8042' },
  DriverRepairFee: { name: 'Phí sửa chữa', color: '#FF7092' }
};
