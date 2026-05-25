export const PURCHASING = 8; // thu mua
export const MANAGER = 9; // giám đốc
export const APPROVE = 13; // phê duyệt
export const LIST_PERMISSION_PURCHASING = [APPROVE, MANAGER];

export const WAITING_APPROVAL_STATUS = 42; //chờ duyệt báo giá
export const APPROVED_STATUS_QUOTATION = 43; //đã duyệt báo giá
export const LIST_ENABLE_PURCHASING = [
  { Id: 41, StatusName: 'Từ chối đề xuất' },
  { Id: 43, StatusName: 'Đã duyệt báo giá' },
  { Id: 44, StatusName: 'Từ chối báo giá' },
  { Id: 45, StatusName: 'Nhập kho' },
  { Id: 87, StatusName: 'Đã duyệt mua ' },
  { Id: 88, StatusName: 'Từ chối mua' },
  { Id: 89, StatusName: 'Chờ duyệt mua' },
  { Id: 91, StatusName: 'Duyệt thu mua' },
  { Id: 92, StatusName: 'Hoàn thành' },
  { Id: 93, StatusName: 'Nhập kho' }
];
