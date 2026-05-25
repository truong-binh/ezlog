import moment from 'moment';

const formatDate = (item) => {
  if (!item) return 'Trống';
  return `ngày ${moment(item).format('DD.MM.YYYY HH:mm')}`;
};
//typeId 1 :lô hàng , 2: điều xe , 3 KHVC
export const HISTORY_NAME = [
  { index: 'VehicleQuantity', value: 'Số chuyến', historyTypeId: '1', funcsFomat: null },
  { index: 'Address', value: 'Điểm giao hàng', historyTypeId: '1', funcsFomat: null },
  { index: 'Destination', value: 'Địa chỉ', historyTypeId: '1', funcsFomat: null },
  { index: 'ContQuantity', value: 'Số lượng cont', historyTypeId: '1', funcsFomat: null },
  { index: 'ConsignmentContainer', value: 'Loại cont', historyTypeId: '1', funcsFomat: null },
  { index: 'ConsignmentCode', value: 'Mã lô', historyTypeId: '1', funcsFomat: null },
  { index: 'ContCategoryAbbr', value: 'Loại CONT', historyTypeId: '1', funcsFomat: null },

  { index: 'DriverFullName', value: 'Lái xe', historyTypeId: '2', funcsFomat: null },
  { index: 'ContCategory1Abbr', value: 'Loại CONT1', historyTypeId: '2', funcsFomat: null },
  { index: 'ContCategory2Abbr', value: 'Loại CONT2', historyTypeId: '2', funcsFomat: null },
  { index: 'DeliveryDate', value: 'Ngày giờ đóng trả hàng', historyTypeId: '2', funcsFomat: formatDate },
  { index: 'DestinationName', value: 'Địa chỉ đóng trả hàng', historyTypeId: '2', funcsFomat: null },
  { index: 'PlateNo', value: 'Xe', historyTypeId: '2', funcsFomat: null },
  { index: 'GoodsReturningDate', value: 'Thời gian hạ hàng', historyTypeId: '2', funcsFomat: formatDate },
  { index: 'StatusName', value: 'Trạng thái của chuyến', historyTypeId: '2', funcsFomat: null },
  { index: 'TruckingFee', value: 'Cước vận chuyển', historyTypeId: '2', funcsFomat: null },
  { index: 'TruckingFeeContract', value: 'Cước hợp đồng', historyTypeId: '2', funcsFomat: null },
  { index: 'RentedTruckingFee', value: 'Cước thuê ngoài', historyTypeId: '2', funcsFomat: null },

  { index: 'DestinationAddress', value: 'Điểm giao hàng/hạ hàng', historyTypeId: '3', funcsFomat: null },
  { index: 'PortDeportAddress', value: 'Điểm lấy hàng/đóng hàng', historyTypeId: '3', funcsFomat: null },
  { index: 'ContYardAddress', value: 'Điểm lấy vỏ', historyTypeId: '3', funcsFomat: null },
  { index: 'DispatchPersonnelName', value: 'Người làm lệnh', historyTypeId: '3', funcsFomat: null },
  { index: 'CountConsignmentContainers', value: 'số lượng cont đang có', historyTypeId: '3', funcsFomat: null },
  { index: 'TruckingTripNumber', value: 'Số lượng xe điều vận', historyTypeId: '3', funcsFomat: null },
  { index: 'PackingDate', value: 'Thời gian đóng hàng', historyTypeId: '3', funcsFomat: formatDate },

  { index: 'FullContSerialNo1', value: 'Số CONT1', historyTypeId: '1,2', funcsFomat: null },
  { index: 'FullContSerialNo2', value: 'Số CONT2', historyTypeId: '1,2', funcsFomat: null },
  { index: 'DeliveryWeight', value: 'Trọng lượng giao hàng', historyTypeId: '1,2,3', funcsFomat: null },
  { index: 'ReceiveWeight', value: 'Trọng lượng nhận', historyTypeId: '1,2,3', funcsFomat: null },
  { index: 'Note', value: 'Ghi chú', historyTypeId: '1,2,3', funcsFomat: null },
  { index: 'TruckingNote', value: 'Ghi chú', historyTypeId: '1,2,3', funcsFomat: null },

  { index: 'OverTime', value: 'Số ngày lưu ca', historyTypeId: '4', funcsFomat: null },
  { index: 'OverTimePrice', value: 'Giá lưu ca', historyTypeId: '4', funcsFomat: null },
  { index: 'RealTransportFeePrice', value: 'Cước thực thu', historyTypeId: '4', funcsFomat: null },
  { index: 'ContractTransportFeePrice', value: 'Cước hợp đồng', historyTypeId: '4', funcsFomat: null },
  { index: 'RentedBulkUnitPrice', value: 'Cước thuê ngoài', historyTypeId: '4', funcsFomat: null },

  { index: 'OilPrice', value: 'Giá dầu', historyTypeId: '5', funcsFomat: null },
  { index: 'LawFee', value: 'Tiền làm luật', historyTypeId: '5', funcsFomat: null },
  { index: 'TicketFee', value: 'Tiền vé', historyTypeId: '5', funcsFomat: null },
  { index: 'MealAllowance', value: 'Tiền đường', historyTypeId: '5', funcsFomat: null },
  { index: 'TyreFee', value: 'Vé cao tốc PS', historyTypeId: '5', funcsFomat: null },
  { index: 'OtherFee', value: 'Lương chuyến', historyTypeId: '5', funcsFomat: null },
  { index: 'TravelAllowanceBonus', value: 'Phí bồi dưỡng', historyTypeId: '5', funcsFomat: null },
  { index: 'StandardOil', value: ' Định mức dầu', historyTypeId: '5', funcsFomat: null },
  { index: 'AdditionalOil', value: 'Dầu bổ sung', historyTypeId: '5', funcsFomat: null }
];

export const HISTORY_TYPE = {
  ORDER_MANAGEMENT: '1', // lô hàng
  DRIVER_PLAN: '2', // điều xe
  DAILY_TRANSPORT_PLAN_MANAGEMENT: '3', // kế hoạch vận chuyển
  TRANSPORT_PLAN_COST_TRUCKING_FEE: '4', // QLCVC
  TRANSPORT_PLAN_COST_TRAVEL_FEE: '5' // QLCPVC
  // ORDER_MANAGEMENT_INPUT: '1', // lô hàng đủ
  // ORDER_MANAGEMENT_RETAIL: '1', // lô hàng rút gọn
};
