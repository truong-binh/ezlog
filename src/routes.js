import React from 'react';
const Dashboard = React.lazy(() => import('./views/Dashboard/newDashboard/Dashboard'));
// const Dashboard = React.lazy(() => import("./views/Dashboard"));

// order management
const OrderManagementInput = React.lazy(() => import('./Pages/OrderManagementInput'));
const DetailOrderManagementInput = React.lazy(() => import('./Pages/OrderManagementInput/form/detail'));
const OrderManagementRetail = React.lazy(() => import('./Pages/OrderManagementRetail'));
const DetailOrderManagementRetail = React.lazy(() => import('./Pages/OrderManagementRetail/form/detail'));
// driver plan
const DriverPlan = React.lazy(() => import('./Pages/DriverPlan'));
const DriverPlanCost = React.lazy(() => import('./Pages/DriverPlanCost'));
const DetailDriverPlan = React.lazy(() => import('./Pages/DriverPlan/form/detail'));
const DriverPlanCostNew = React.lazy(() => import('./Pages/DriverPlanCostNew'));

// User management

const UserManagement = React.lazy(() => import('./Pages/UserManagement/UserInfoManagement'));
const GroupManagement = React.lazy(() => import('./Pages/UserManagement/GroupManagement'));
const UserAndPemissionTab = React.lazy(() => import('./Pages/UserManagement/UserAndPemissionTab'));
const GroupDetail = React.lazy(() => import('./Pages/UserManagement/GroupManagement/Form/detail'));
const SettingInfo = React.lazy(() => import('./Pages/SettingInfo/index'));

// transportaion plan
const TransportationPlan = React.lazy(() => import('./Pages/TransportationPlan'));
const DetailTransportationPlan = React.lazy(() => import('./Pages/TransportationPlan/form/detail'));

// transportaion plan cost management
const TransportationPlanCostManagement = React.lazy(() => import('./Pages/TransportPlanCostManagement'));
const DetailTransportationPlanCostManagement = React.lazy(() =>
  import('./Pages/TransportPlanCostManagement/form/detail')
);

// commons info management

const EmployessManagement = React.lazy(() => import('./Pages/EmployessManagment'));
const RouteManagement = React.lazy(() => import('./Pages/RouteManagement'));
const ProductManagement = React.lazy(() => import('./Pages/ProductManagement'));
const CustomerManagement = React.lazy(() => import('./Pages/CustomerManagement'));
const CustomerService = React.lazy(() => import('./Pages/CustomerService'));
const CustomsNormCostManagement = React.lazy(() => import('./Pages/CustomsNormCostManagement'));
const PayOnBehaftManagement = React.lazy(() => import('./Pages/PayOnBehaftManagement'));
const TransportCostManagement = React.lazy(() => import('./Pages/TransportCostManagement'));

const TransportCostManagementReality = React.lazy(() => import('./Pages/TransportCostRealityManagement'));
const TransportCostManagementNew = React.lazy(() => import('./Pages/TransportCostManagementNew'));

const WarehouseInfoManagement = React.lazy(() => import('./Pages/WarehouseInfoManagement'));
const OilNormManagement = React.lazy(() => import('./Pages/OilNormManagement'));
const CarManagement = React.lazy(() => import('./Pages/CarManagement'));
const DepositShellManagement = React.lazy(() => import('./Pages/DepositShellManagement'));
const MoocManagement = React.lazy(() => import('./Pages/MoocManagement'));
const OilPriceManagement = React.lazy(() => import('./Pages/OilPriceManagement'));
const DownPaymentShellManagement = React.lazy(() => import('./Pages/DownPaymentShellManagement'));

const RouteCostManagement = React.lazy(() => import('./Pages/RouteCostManagement'));

const ShippingLineManagement = React.lazy(() => import('./Pages/ShippingLineManagement'));

const TransportCompanyInfoManagement = React.lazy(() => import('./Pages/TransportCompanyInfoManagement'));

//management
const FillUpFuelManagement = React.lazy(() => import('./Pages/FillUpFuelManagement'));
const AprrovalManagement = React.lazy(() => import('./Pages/AprrovalManagement'));

// report
const RevenueCostFollowCar = React.lazy(() => import('./Pages/Report/RevenueCostFollowCar'));

const FuelUsed = React.lazy(() => import('./Pages/Report/FuelUsed'));
const FuelUsedDetail = React.lazy(() => import('./Pages/Report/FuelUsed/page/detail'));
const OilExist = React.lazy(() => import('./Pages/Report/OilExist'));

const LogisticSynthesis = React.lazy(() => import('./Pages/Report/LogisticSynthesis'));

const MaintenanceAndRepair = React.lazy(() => import('./Pages/Report/MaintenanceReport'));
const MaintenanceAndRepairDetail = React.lazy(() => import('./Pages/Report/MaintenanceAndRepair/page/detail'));

const Debt = React.lazy(() => import('./Pages/Report/Debt'));
const Debt2 = React.lazy(() => import('./Pages/Report/Debt2'));
const PeriodResidualDebt = React.lazy(() => import('./Pages/Report/Debt2/PeriodResidualDebt'));
const DebtsIncurred = React.lazy(() => import('./Pages/Report/Debt2/DebtsIncurred'));
const AmountIncurred = React.lazy(() => import('./Pages/Report/Debt2/AmountIncurred'));

const WarehouseReport = React.lazy(() => import('./Pages/Report/Warehouse'));

const BehalfPayment = React.lazy(() => import('./Pages/Report/BehalfPayment'));

const RepairReport = React.lazy(() => import('./Pages/Report/Repair'));
const TireReport = React.lazy(() => import('./Pages/Report/TireReport'));
const TheChargeControlReport = React.lazy(() => import('./Pages/Report/TheChargeControl'));
const PaymentSettlementReport = React.lazy(() => import('./Pages/Report/PaymentSettlementReport'));

const DeliveryDetailReport = React.lazy(() => import('./Pages/Report/DeliveryDetailReport'));
const SafeLoadOfSemiTrailer = React.lazy(() => import('./Pages/Report/SafeLoadOfSemiTrailer'));
const MoocReport = React.lazy(() => import('./Pages/Report/MoocReport'));
const NewRevenueCostByCars = React.lazy(() => import('./Pages/NewRevenueCostByCars'));

//=========== repair management start===========
const AccessoryManagement = React.lazy(() => import('./Pages/Repair/AccessoryManagement'));
const ImportAccessoryManagement = React.lazy(() => import('./Pages/Repair/ImportAccessoryManagement'));
const RepairListManagement = React.lazy(() => import('./Pages/Repair/RepairList'));
const RepairDetailManagement = React.lazy(() => import('./Pages/Repair/RepairDetails'));
const RepairSettlement = React.lazy(() => import('./Pages/Repair/RepairSettlement'));
const ExpirationDate = React.lazy(() => import('./Pages/Repair/ExpirationDate'));
const AccountingRepair = React.lazy(() => import('./Pages/Repair/AccountingRepair'));
const PurchasingAndQuotationManagement = React.lazy(() => import('./Pages/Repair/PurchasingAndQuotation'));
const QuotationDetailManagement = React.lazy(() => import('./Pages/Repair/QuotationDetailManagement'));
//===========repair management end =================
const PermissionManagement = React.lazy(() => import('./Pages/UserManagement/Permission'));
const CustomerPermissionType = React.lazy(() => import('./Pages/CustomerPermissionTypeManagement'));

//Account
const DownPaymentOfOrderManagement = React.lazy(() => import('./Pages/DownPaymentOfOrderManagement/index'));
const SettlementOfOrderManagement = React.lazy(() => import('./Pages/SettlementOfOrderManagement/index'));
const SettlementFollowCustomer = React.lazy(() => import('./Pages/SettlementFollowCustomer'));

const DownPaymentOfOrder = React.lazy(() => import('./Pages/Accountant/DownPaymentOfOrder/index'));

const SettlementFollowCustomerAccountant = React.lazy(() =>
  import('./Pages/Accountant/SettlementFollowCustomer/index')
);

const SettlemntCusRoot = React.lazy(() => import('./Pages/SettlementCustomers/ListExamples/Root/index'));

const DownPaymentShellDetail = React.lazy(() => import('./Pages/DownPaymentShellManagement/detail/index'));

const InputFuelManagement = React.lazy(() => import('./Pages/InputFuelManagement/index'));

const StandardOilManagement = React.lazy(() => import('./Pages/StandardOilManagement/index'));

const RouteAddress = React.lazy(() => import('./Pages/RouteAddressManagement'));

const ChangePassword = React.lazy(() => import('./Pages/ChangePassword'));

const ComposeEmail = React.lazy(() => import('./Pages/Email/Compose/index'));

const InboxEmail = React.lazy(() => import('./Pages/Email/Inbox/index'));

const MessageEmail = React.lazy(() => import('./Pages/Email/Message/index'));
const TruckingFeeReport = React.lazy(() => import('./Pages/Report/TruckingFeeReport'));
const RouteCostFeeManagement = React.lazy(() => import('./Pages/Report/RouteCost'));

const TransportReport = React.lazy(() => import('./Pages/Report/Vendor'));
const ConsignmentReport = React.lazy(() => import('./Pages/Report/ConsignmentReport'));

const DownpaymentOrderList = React.lazy(() => import('./Pages/DownpaymentOrderList/index'));

const AnnualFees = React.lazy(() => import('./Pages/AnnualFees'));
const SparepartsDetails = React.lazy(() => import('./Pages/Repair/AccessoryManagement/SparepartsDetails/index'));
const SparepartsDetailsAccessory = React.lazy(() =>
  import('./Pages/Repair/ImportAccessoryManagement/SparepartsDetails/index')
);
const SparepartsHistory = React.lazy(() => import('./Pages/Repair/AccessoryManagement/SparepartsDetails/form/details'));
const WarehouseExport = React.lazy(() => import('./Pages/WarehouseExport'));
const InsurranceReport = React.lazy(() => import('./Pages/Report/Insurrance'));
const CustomsDeclarationReport = React.lazy(() => import('./Pages/Report/CustomsDeclaration'));
const Example2 = React.lazy(() => import('./Pages/SettlementCustomers/ListExamples/Examples2'));
const Example1 = React.lazy(() => import('./Pages/SettlementCustomers/ListExamples/Examples1'));
const VendorReport = React.lazy(() => import('./Pages/Report/Vendor'));
const BussinessResultReport = React.lazy(() => import('./Pages/Report/BussinessResultReport'));
const ImportRepairPayment = React.lazy(() => import('./Pages/Report/ImportRepairPayment'));
const AdvanceManagement = React.lazy(() => import('./Pages/Accountant/AdvanceManagement'));
const ContractManagement = React.lazy(() => import('./Pages/Accountant/ContractManagement'));
const TransportPlanCost = React.lazy(() => import('./Pages/TransportPlanCost'));
const Notification = React.lazy(() => import('./Pages/Notification'));
const DeliveryReportByDriver = React.lazy(() => import('./Pages/DeliveryReportByDriver'));
const DriverIncome = React.lazy(() => import('./Pages/Report/DriverIncome'));
const DetailDriverIncome = React.lazy(() => import('./Pages/Report/DetailDriverIncome'));
const DetailDriverIncomeProductLoss = React.lazy(() => import('./Pages/Report/DetailDriverIncome/productMoney'));
const Work = React.lazy(() => import('./Pages/WorkingManagement'));
const WorkDetail = React.lazy(() => import('./Pages/WorkingManagement/containers/WorkDetailContainer'));
const WorkGroupUsers = React.lazy(() => import('./Pages/WorkGroupManagement/components/UsersInGroup'));
const WorkSetting = React.lazy(() => import('./Pages/WorkSettingManagement'));
const ReceiptManagement = React.lazy(() => import('./Pages/Report/ReceiptManagement'));
const VehicleActivityReport = React.lazy(() => import('./Pages/Report/VehicleActivityReport'));
const SettlementCustomerSummary = React.lazy(() => import('./Pages/Report/SettlementCustomersSummary'));
const SettlementCustomerSummaryReportTruck = React.lazy(() =>
  import('./Pages/Report/SettlementCustomersSummaryReportTruck')
);
const StickyExample = React.lazy(() => import('./Pages/StickyExampleInner'));
const DriverAdvanceManagement = React.lazy(() => import('./Pages/DriverAdvanceManagement'));
const DailyTransportPlanManagement = React.lazy(() => import('./Pages/DailyTransportPlanManagement'));
const OutSourceTransportCostManagement = React.lazy(() => import('./Pages/OutSourceTransportCostManagement'));
const DetailDriverIncomeOtherMoney = React.lazy(() => import('./Pages/Report/DetailDriverIncome/otherMoney'));
const TransportPlanCostNormal = React.lazy(() => import('./Pages/TransportPlanCost/NormalPage'));
const PaymentHistoryReport = React.lazy(() => import('./Pages/Report/PaymentHistoryReport'));
const TransportPlanCostTruckingFee = React.lazy(() => import('./Pages/TransportPlanCostTruckingFee'));
const TransportCostPlanTravelFee = React.lazy(() => import('./Pages/TransportPlanCostTravelFee'));
const TransportPlanCostTruckingFeeNormal = React.lazy(() => import('./Pages/TransportPlanCostTruckingFee/NormalPage'));
const TransportPlanCostTravelFeeNormal = React.lazy(() => import('./Pages/TransportPlanCostTravelFee/NormalPage'));
const TransportFollowDestination = React.lazy(() => import('./Pages/Report/TransportFollowDestination'));
const Output = React.lazy(() => import('./Pages/Report/Output'));
const RepairFeeNorm = React.lazy(() => import('./Pages/RepairFeeNorm'));
const TimeSheet = React.lazy(() => import('./Pages/Report/TimeSheet'));
const ShippingManagement = React.lazy(() => import('./Pages/ShippingManagement'));
const SeaNormManagement = React.lazy(() => import('./Pages/SeaNormManagement'));
const ShippingListReport = React.lazy(() => import('./Pages/ShippingListReport'));

const Map = React.lazy(() => import('./Pages/Map'));
const TruckingPlanMap = React.lazy(() => import('./Pages/TruckingPlanMap'));
const ScriptRunning = React.lazy(() => import('./Pages/ExtendFunctions'));
const History = React.lazy(() => import('./Pages/History'));
const BackupAndRestore = React.lazy(() => import('./Pages/BackupRestore'));
const PdfTemplate = React.lazy(() => import('./Pages/PdfTemple'));
const ProfitByVehicle = React.lazy(() => import('./Pages/Report/ProfitByVehicle'));
const CustomerOutput = React.lazy(() => import('./Pages/Report/CustomerOutput'));
const repairWorkList = React.lazy(() => import('./Pages/RepairWorkList'));
const normManagement = React.lazy(() => import('./Pages/NormManagement'));
const statisticsReport = React.lazy(() => import('./Pages/Report/StatisticsReport'));
const revenueCostByCarMonth = React.lazy(() => import('./Pages/Report/RevenueCostByCarMonth'));

// https://github.com/ReactTraining/react-router/tree/master/packages/react-router-config
const routes = [
  { path: '/', exact: true, name: 'Home' },
  { path: '/dashboard', name: 'Dashboard', component: Dashboard },
  {
    path: '/user-management',
    exact: true,
    name: 'Quản lý người dùng',
    component: UserManagement
  },
  {
    path: '/group-info-management',
    exact: true,
    name: 'Quản lý thông tin nhóm người dùng',
    component: GroupManagement
  },
  {
    path: '/user-pemission-tab/:id',
    exact: true,
    name: 'Chi tiết nhóm người dùng',
    component: UserAndPemissionTab
  },
  {
    path: '/group-info-management/:groupId/group-detail',
    exact: true,
    name: 'Chi tiết nhóm người dùng',
    component: GroupDetail
  },
  {
    path: '/management/order-management-input',
    exact: true,
    name: 'Lô hàng kinh doanh',
    component: OrderManagementInput
  },
  {
    path: '/management/order-management-retail',
    exact: true,
    name: 'Lô hàng KCN',
    component: OrderManagementRetail
  },
  {
    path: '/management/driver-plan',
    exact: true,
    name: 'Kế hoạch điều xe',
    component: DriverPlan
  },
  {
    path: '/management/driver-plan-short',
    exact: true,
    name: 'Kế hoạch điều xe (gộp cước)',
    component: DriverPlanCost
  },
  {
    path: '/management/driver-plan/detail/:id',
    exact: true,
    name: 'Chi tiết kế hoạch điều xe',
    component: DetailDriverPlan
  },
  {
    path: '/management/order-management-input/detail/:id/:name',
    exact: true,
    name: 'Chi tiết lô hàng',
    component: DetailOrderManagementInput
  },
  {
    path: '/management/order-management-retail/detail/:id/:name',
    exact: true,
    name: 'Chi tiết lô hàng lẻ',
    component: DetailOrderManagementRetail
  },
  {
    path: '/management/transportation-plan',
    exact: true,
    name: 'Danh sách lô hàng',
    component: TransportationPlan
  },
  {
    path: '/management/transportation-plan/detail/:id',
    exact: true,
    name: 'Chi tiết danh sách lô hàng',
    component: DetailTransportationPlan
  },
  {
    path: '/commons/employess',
    exact: true,
    name: 'Quản lý nhân viên',
    component: EmployessManagement
  },
  {
    path: '/commons/route',
    exact: true,
    name: 'Quản lý tuyến đường',
    component: RouteManagement
  },
  {
    path: '/commons/product',
    exact: true,
    name: 'Quản lý hàng hóa',
    component: ProductManagement
  },
  {
    path: '/commons/customer',
    exact: true,
    name: 'Quản lý đối tác',
    component: CustomerManagement
  },
  {
    path: '/commons/customs-norm-cost',
    exact: true,
    name: 'Quản lý định mức chi phí hải quan',
    component: CustomsNormCostManagement
  },
  {
    path: '/commons/pay-on-behaft',
    exact: true,
    name: 'Quản lý chi phí trả hộ',
    component: PayOnBehaftManagement
  },
  {
    path: '/commons/transport-cost',
    exact: true,
    name: 'Quản lý cước vận chuyển',
    component: TransportCostManagement
  },
  {
    path: '/commons/transport-cost-reality',
    exact: true,
    name: 'Quản lý cước vận chuyển thực thu',
    component: TransportCostManagementReality
  },
  {
    path: '/commons/warehouse-info',
    exact: true,
    name: 'Quản lý thông tin kho bãi, hãng tàu',
    component: WarehouseInfoManagement
  },
  {
    path: '/commons/oil-norm',
    exact: true,
    name: 'Quản lý định mức xăng dầu',
    component: OilNormManagement
  },
  {
    path: '/commons/cars',
    exact: true,
    name: 'Quản lý xe',
    component: CarManagement
  },
  {
    path: '/commons/mooc',
    exact: true,
    name: 'Quản lý thông tin mooc',
    component: MoocManagement
  },
  {
    path: '/commons/oil-price-management',
    exact: true,
    name: 'Quản lý thông tin giá dầu',
    component: OilPriceManagement
  },
  {
    path: '/commons/customer-service',
    exact: true,
    name: 'Dịch vụ khách hàng',
    component: CustomerService
  },
  {
    path: '/management/fill-up-fuel-management',
    exact: true,
    name: 'Quản lý dầu cấp cho xe',
    component: FillUpFuelManagement
  },
  {
    path: '/management/input-fuel-management',
    exact: true,
    name: 'Quản lý nhập nhiên liệu',
    component: InputFuelManagement
  },
  {
    path: '/commons/deposit-shell-management',
    exact: true,
    name: 'Quản lý giá cược vỏ',
    component: DepositShellManagement
  },
  {
    path: '/accounting/down-payment-shell-management',
    exact: true,
    name: 'Quản lý cược vỏ',
    component: DownPaymentShellManagement
  },
  {
    path: '/commons/route-cost',
    exact: true,
    name: 'Quản lý tiền đường',
    component: RouteCostManagement
  },
  {
    path: '/commons/shipping-line',
    exact: true,
    name: 'Quản lý hãng tàu',
    component: ShippingLineManagement
  },
  {
    path: '/commons/transport-company-info',
    exact: true,
    name: 'Quản lý thông tin công ty vận tải',
    component: TransportCompanyInfoManagement
  },
  // report
  {
    path: '/report/revenue-cost-follow-car',
    exact: true,
    name: 'Doanh thu chi phí theo xe',
    component: RevenueCostFollowCar
  },
  {
    path: '/report/fuel-used',
    exact: true,
    name: 'Báo cáo sử dụng nhiên liệu',
    component: FuelUsed
  },
  {
    path: '/report/fuel-used/:carId',
    exact: true,
    component: FuelUsedDetail
  },
  {
    path: '/report/logistic-synthesis',
    exact: true,
    name: 'Báo cáo tổng hợp Logistic',
    component: LogisticSynthesis
  },
  {
    path: '/report/maintenance-repair',
    exact: true,
    name: 'Báo cáo bảo dưỡng sửa chữa',
    component: MaintenanceAndRepair
  },
  {
    path: '/report/maintenance-repair/:carId',
    exact: true,
    component: MaintenanceAndRepairDetail
  },
  {
    path: '/report/debt',
    exact: true,
    name: 'Báo cáo công nợ',
    component: Debt
  },
  {
    path: '/report/Debt2',
    exact: true,
    name: 'Báo cáo công nợ',
    component: Debt2
  },
  {
    path: '/report/Debt2/PeriodResidualDebt/:Id/:CustomerId/:paymentTypeId/:LockedFunds/:CustomerName/:fromDate/:toDate',
    exact: true,
    name: 'Thanh toán công nợ',
    component: PeriodResidualDebt
  },
  {
    path: '/report/Debt2/DebtsIncurred/:Id/:CustomerName/:fromDate/:toDate',
    exact: true,
    name: 'Thanh toán công nợ (Nợ)',
    component: DebtsIncurred
  },
  {
    path: '/report/Debt2/AmountIncurred/:Id/:CustomerName/:fromDate/:toDate',
    exact: true,
    name: 'Thanh toán công nợ (Có)',
    component: AmountIncurred
  },
  {
    path: '/report/behalf-payment',
    exact: true,
    name: 'Báo cáo chi phí chi hộ',
    component: BehalfPayment
  },
  {
    path: '/report/warehouse',
    exact: true,
    name: 'Báo cáo tồn kho',
    component: WarehouseReport
  },
  {
    path: '/report/repair',
    exact: true,
    name: 'Báo cáo sửa chữa',
    component: RepairReport
  },
  {
    path: '/report/tire-used',
    exact: true,
    name: 'Báo cáo sử dụng lốp',
    component: TireReport
  },
  {
    path: '/report/new-revenue-cost-by-cars',
    exact: true,
    name: 'Doanh thu chi phí theo xe',
    component: NewRevenueCostByCars
  },
  // repair
  {
    path: '/repair/accessory-management',
    exact: true,
    name: 'Quản lý phụ tùng',
    component: AccessoryManagement
  },
  {
    path: '/repair/import-accessory-management',
    exact: true,
    name: 'Quản lý nhập phụ tùng',
    component: ImportAccessoryManagement
  },
  {
    path: '/repair/repair-list',
    exact: true,
    name: 'Thay thế, sửa chữa',
    component: RepairListManagement
  },
  {
    path: '/repair/repair-list/:plateNo/:dateline',
    exact: true,
    name: 'Thay thế, sửa chữa',
    component: RepairListManagement
  },
  {
    path: '/repair/expiration-date',
    exact: true,
    name: 'Quản lý quá hạn',
    component: ExpirationDate
  },
  //   {
  //     path: "/repair/repair-details/:id/:CodeBill/:OutSource",
  //     exact: true,
  //     name: "Chi tiết sửa chữa",
  //     component: RepairDetailManagement,
  //   },
  {
    path: '/repair/repair-list/repair-down-payment/:id/:CodeBill/:OutSource/:isEdit',
    exact: true,
    name: 'Thông tin quyết toán sửa chữa',
    component: RepairDetailManagement
  },
  {
    path: '/accounting/repair-accounting/repair-settlement/:id/:CodeBill/:OutSource/:isEdit',
    exact: true,
    name: 'Thông tin quyết toán sửa chữa',
    component: RepairSettlement
  },
  {
    path: '/accounting/repair-accounting',
    exact: true,
    name: 'Quản lý sửa chữa',
    component: AccountingRepair
  },
  {
    path: '/user-management/permission',
    exact: true,
    name: 'Phân quyền người dùng',
    component: PermissionManagement
  },
  {
    path: '/accounting/down-payment-order/:Id/:name/:index/:instalmentId',
    exact: true,
    name: 'Quản lý tiền tạm ứng',
    component: DownPaymentOfOrderManagement
  },
  {
    path: '/accounting/settlement-of-order/:Id/:name',
    exact: true,
    name: 'Quản lý tiền quyết toán nội bộ',
    component: SettlementOfOrderManagement
  },
  {
    path: '/accounting/settlement-customer',
    exact: true,
    name: 'Quyết toán khách hàng',
    component: SettlementFollowCustomerAccountant
  },
  {
    path: '/accounting/down-payment-shell-management/:Id/:name',
    name: 'Cược vỏ theo lô hàng',
    exact: true,
    component: DownPaymentShellDetail
  },
  {
    path: '/setting-info',
    name: 'Cài đặt hệ thống',
    exact: true,
    component: SettingInfo
  },
  {
    path: '/accounting/transportation-plan-cost-management',
    exact: true,
    name: 'Quản lý Cước VC',
    component: TransportationPlanCostManagement
  },
  {
    path: '/accounting/transportation-plan-cost-management/detail/:id',
    exact: true,
    name: 'Chi tiết quản lý cước vận chuyển',
    component: DetailTransportationPlanCostManagement
  },
  // report
  // repair
  {
    path: '/repair/repair-details/:id/:CodeBill/:OutSource',
    exact: true,
    name: 'Chi tiết sửa chữa',
    component: RepairDetailManagement
  },
  // {
  //   path: "/repair/repair-management",
  //   exact: true,
  //   name: "Quản lý sửa chữa",
  //   component: RepairManagement,
  // },
  {
    path: '/accounting/settlement-customer/:orderId/:name',
    exact: true,
    name: 'Quyết toán khách hàng',
    component: SettlemntCusRoot
  },
  {
    path: '/accounting/down-payment-of-order',
    exact: true,
    name: 'Quyết toán nội bộ',
    component: DownPaymentOfOrder
  },
  {
    path: '/accounting/advance-management',
    exact: true,
    name: 'Quản lý tạm ứng',
    component: AdvanceManagement
  },
  {
    path: '/accounting/contract-management',
    exact: true,
    name: 'Quản lý hợp đồng',
    component: ContractManagement
  },
  {
    path: '/commons/route-address',
    name: 'Thông tin địa chỉ',
    exact: true,
    component: RouteAddress
  },
  {
    path: '/management/standard-oil/:PlateNo?/:monthYear?',
    name: 'QL định mức dầu',
    exact: true,
    component: StandardOilManagement
  },
  {
    path: '/change-password',
    name: 'Đổi mật khẩu',
    exact: true,
    component: ChangePassword
  },
  {
    path: '/email/compose',
    name: 'Soạn email',
    exact: true,
    component: ComposeEmail
  },
  {
    path: '/email/inbox',
    name: 'Hộp thư đến',
    exact: true,
    component: InboxEmail
  },
  {
    path: '/email/message',
    name: 'Thư đã gửi',
    exact: true,
    component: MessageEmail
  },
  {
    path: '/report/trucking-fee-report',
    name: 'Báo cáo cước phí',
    exact: true,
    component: TruckingFeeReport
  },
  {
    path: '/accounting/route-cost-fee',
    name: 'Quản lý thu chi lái xe',
    exact: true,
    component: RouteCostFeeManagement
  },
  {
    path: '/report/transport',
    name: 'Báo cáo vận chuyển',
    exact: true,
    component: TransportReport
  },
  {
    path: '/report/consignment',
    name: 'Báo cáo lô hàng',
    exact: true,
    component: ConsignmentReport
  },
  {
    path: '/accounting/down-payment-order-list/:Id/:name',
    name: 'Danh sách tạm ứng',
    exact: true,
    component: DownpaymentOrderList
  },
  {
    path: '/repair/warehouse-export',
    name: 'Xuất kho',
    exact: true,
    component: WarehouseExport
  },
  {
    path: '/management/annual-fees',
    name: 'Quản lý phí thường niên',
    exact: true,
    component: AnnualFees
  },
  {
    path: '/management/annual-fees/:plateNo/:dateline',
    name: 'Quản lý phí thường niên',
    exact: true,
    component: AnnualFees
  },
  {
    path: '/repair/accessory-management/spareparts-details/:sparepartId',
    name: 'Quản lý chi tiết vật tư',
    exact: true,
    component: SparepartsDetails
  },
  {
    path: '/repair/import-accessory-management/spareparts-details/:sparepartReceivingId/:sparepartId',
    name: 'Quản lý chi tiết phụ tùng',
    exact: true,
    component: SparepartsDetailsAccessory
  },
  {
    path: '/repair/accessory-management/spareparts-details/history',
    name: 'Chi tiết sử dụng vật tư',
    exact: true,
    component: SparepartsHistory
  },
  {
    path: '/report/debt-comparison',
    name: 'Báo cáo cước xe ngoài',
    exact: true,
    component: TheChargeControlReport
  },
  {
    path: '/report/oil-exist',
    name: 'Báo cáo tồn dầu',
    exact: true,
    component: OilExist
  },
  {
    path: '/report/delivery-detail',
    name: 'Báo cáo chi tiết giao hàng',
    exact: true,
    component: DeliveryDetailReport
  },
  {
    path: '/report/insurance',
    name: 'Báo cáo tổng hợp theo dõi bảo hiểm',
    exact: true,
    component: InsurranceReport
  },
  {
    path: '/report/customs-declaration',
    name: 'Báo cáo kê khai hải quan',
    exact: true,
    component: CustomsDeclarationReport
  },
  {
    path: '/test-qtkh2',
    name: 'Test QTKH',
    exact: true,
    component: Example2
  },
  {
    path: '/root/test-qtkh/:orderId/:name',
    name: 'Test QTKH',
    exact: true,
    component: SettlemntCusRoot
  },
  {
    path: '/test-qtkh1',
    name: 'Test QTKH',
    exact: true,
    component: Example1
  },
  // {
  //   path: '/report/vendor',
  //   name: 'Báo cáo cước phí',
  //   exact: true,
  //   component: VendorReport
  // },
  {
    path: '/report/business-result',
    name: 'Báo cáo kết quả kinh doanh',
    exact: true,
    component: BussinessResultReport
  },
  {
    path: '/report/import-repair-paymment',
    name: 'Báo cáo thanh toán vật tư nhập và sửa chữa',
    exact: true,
    component: ImportRepairPayment
  },
  {
    path: '/management/transport-plan-cost',
    exact: true,
    name: 'Quản lý cước vận chuyển',
    component: TransportPlanCost
  },
  {
    path: '/management/notification',
    exact: true,
    name: 'Thông báo',
    component: Notification
  },
  {
    path: '/report/payment-settlement',
    exact: true,
    name: 'Báo cáo tổng hợp tạm ứng, quyết toán',
    component: PaymentSettlementReport
  },
  {
    path: '/driver-management/driver-income',
    exact: true,
    name: 'Tổng hợp lương',
    component: DriverIncome
  },
  {
    path: '/driver-management/driver-income/salary/:id/:month',
    exact: true,
    name: 'Bảng lương tiền hàng lái xe',
    component: DetailDriverIncome
  },
  {
    path: '/management/work-setting',
    exact: true,
    name: 'Quản lý cài đặt công việc',
    component: WorkSetting
  },
  {
    path: '/management/works',
    exact: true,
    name: 'Danh sách công việc',
    component: Work
  },
  {
    path: '/management/works/:workId',
    exact: true,
    name: 'Chi tiết công việc',
    component: WorkDetail
  },
  {
    path: '/management/workGroups/:workGroupId/users',
    exact: true,
    name: 'Danh sách người dùng',
    component: WorkGroupUsers
  },
  {
    path: '/driver-management/delivery-report',
    exact: true,
    name: 'Báo cáo chi tiết vận chuyển theo xe',
    component: DeliveryReportByDriver
  },
  {
    path: '/management/approval-management',
    exact: true,
    name: 'Quản lý phê duyệt',
    component: AprrovalManagement
  },
  {
    path: '/driver-management/receipt',
    exact: true,
    name: 'Quản lý phơi phiếu',
    component: ReceiptManagement
  },
  {
    path: '/report/vehicle-activity-report',
    exact: true,
    name: 'Báo cáo hoạt động xe',
    component: VehicleActivityReport
  },
  {
    path: '/report/settlement-customer-summary',
    exact: true,
    name: 'Quản lý QTKH tổng hợp',
    component: SettlementCustomerSummary
  },
  {
    path: '/report/truck-report',
    exact: true,
    name: 'Quản lý QTKH tổng hợp',
    component: SettlementCustomerSummaryReportTruck
  },
  {
    path: '/report/safe-load-of-semi-trailer',
    exact: true,
    name: 'Báo cáo tải trọng an toàn của đầu kéo',
    component: SafeLoadOfSemiTrailer
  },
  {
    path: '/sticky-example',
    exact: true,
    name: 'Sticky',
    component: StickyExample
  },
  {
    path: '/driver-management/advance-management',
    exact: true,
    name: 'Quản lý tạm ứng lái xe',
    component: DriverAdvanceManagement
  },
  {
    path: '/repair/purchasing-and-quotation-management',
    exact: true,
    name: 'Quản lý thu mua và báo giá',
    component: PurchasingAndQuotationManagement
  },
  {
    path: '/repair/purchasing-and-quotation-management/quotation-detail/:id',
    exact: true,
    name: 'Chi tiết báo giá',
    component: QuotationDetailManagement
  },
  {
    path: '/management/daily-transport-plan-management',
    exact: true,
    name: 'Lịch điều xe',
    component: DailyTransportPlanManagement
  },
  {
    path: '/common/customer-permission-type',
    exact: true,
    name: 'Quản lý nhóm khách hàng',
    component: CustomerPermissionType
  },
  {
    path: '/management/driver-plan-short-new',
    exact: true,
    name: 'Kế hoạch điều xe ghép',
    component: DriverPlanCostNew
  },
  {
    path: '/commons/transport-cost-new',
    exact: true,
    name: 'Quản lý cước vận chuyển',
    component: TransportCostManagementNew
  },
  {
    path: '/management/order-management-input/accounting/down-payment-order/:Id/:name/:index/:instalmentId',
    exact: true,
    name: 'Quản lý tiền tạm ứng',
    component: DownPaymentOfOrderManagement
  },
  {
    path: '/management/order-management-input/accounting/down-payment-order-list/:Id/:name',
    name: 'Danh sách tạm ứng',
    exact: true,
    component: DownpaymentOrderList
  },
  {
    path: '/management/order-management-input/accounting/settlement-of-order/:Id/:name',
    exact: true,
    name: 'Quản lý tiền quyết toán nội bộ',
    component: SettlementOfOrderManagement
  },
  {
    path: '/management/order-management-input/accounting/settlement-customer/:orderId/:name',
    exact: true,
    name: 'Quyết toán khách hàng',
    component: SettlemntCusRoot
  },
  {
    path: '/management/order-management-retail/accounting/down-payment-order/:Id/:name/:index/:instalmentId',
    exact: true,
    name: 'Quản lý tiền tạm ứng',
    component: DownPaymentOfOrderManagement
  },
  {
    path: '/management/order-management-retail/accounting/down-payment-order-list/:Id/:name',
    name: 'Danh sách tạm ứng',
    exact: true,
    component: DownpaymentOrderList
  },
  {
    path: '/management/order-management-retail/accounting/settlement-of-order/:Id/:name',
    exact: true,
    name: 'Quản lý tiền quyết toán nội bộ',
    component: SettlementOfOrderManagement
  },
  {
    path: '/management/order-management-retail/accounting/settlement-customer/:orderId/:name',
    exact: true,
    name: 'Quyết toán khách hàng',
    component: SettlemntCusRoot
  },
  {
    path: '/management/map',
    exact: true,
    name: 'Bản đồ',
    component: Map
  },
  {
    path: '/commons/out-source-transport-cost',
    exact: true,
    name: 'Cước thuê ngoài',
    component: OutSourceTransportCostManagement
  },
  {
    path: '/driver-management/driver-income/product-loss/:id/:month/:locked',
    exact: true,
    name: 'Tiền hàng hao hụt',
    component: DetailDriverIncomeProductLoss
  },
  {
    path: '/driver-management/driver-income/other-money/:id/:month/:locked',
    exact: true,
    name: 'KHoản giảm trừ khác',
    component: DetailDriverIncomeOtherMoney
  },
  {
    path: '/management/transport-plan-cost-normal',
    exact: true,
    name: 'Quản lý cước vận chuyển',
    component: TransportPlanCostNormal
  },
  {
    path: '/report/payment-history-report',
    exact: true,
    name: 'Báo cáo quản lý thanh toán',
    component: PaymentHistoryReport
  },
  {
    path: '/management/transport-plan-cost-trucking-fee',
    exact: true,
    name: 'Quản lý cước vận chuyển',
    component: TransportPlanCostTruckingFee
  },
  {
    path: '/management/transport-plan-cost-travel-fee',
    exact: true,
    name: 'Quản lý chi phí vận chuyển',
    component: TransportCostPlanTravelFee
  },
  {
    path: '/management/transport-plan-cost-trucking-fee-normal',
    exact: true,
    name: 'Quản lý cước vận chuyển',
    component: TransportPlanCostTruckingFeeNormal
  },
  {
    path: '/management/transport-plan-cost-travel-fee-normal',
    exact: true,
    name: 'Quản lý chi phí vận chuyển',
    component: TransportPlanCostTravelFeeNormal
  },
  {
    path: '/report/transport-follow-destination',
    exact: true,
    name: 'Báo cáo vận chuyển theo các chuyến',
    component: TransportFollowDestination
  },
  {
    path: '/report/output',
    exact: true,
    name: 'Báo cáo sản lượng',
    component: Output
  },
  {
    path: '/trucking-plan/map',
    exact: true,
    name: 'Báo cáo sản lượng',
    component: TruckingPlanMap
  },
  {
    path: '/repair/fee-norm-detail',
    exact: true,
    name: 'Chi phí định mức sửa chữa',
    component: RepairFeeNorm
  },
  {
    path: '/report/timesheet',
    exact: true,
    name: 'Báo cáo chấm công',
    component: TimeSheet
  },
  {
    path: '/management/shipping-management',
    exact: true,
    name: 'Vận tải biển',
    component: ShippingManagement
  },
  {
    path: '/commons/sea-norm',
    exact: true,
    name: 'Định mức cước vận tải biển',
    component: SeaNormManagement
  },
  {
    path: '/report/shipping-list-report',
    exact: true,
    name: 'Bảng kê chi tiết vận chuyển',
    component: ShippingListReport
  },
  {
    path: '/management/extends-function',
    exact: true,
    name: 'Tiện ích bổ sung',
    component: ScriptRunning
  },
  {
    path: '/backup-restore',
    exact: true,
    name: 'Tiện ích bổ sung',
    component: BackupAndRestore
  },
  {
    path: '/history/:HistoryTypeId/:Id/:ConsignmentCode',
    exact: true,
    name: 'Lịch sử chỉnh sửa',
    component: History
  },
  {
    path: '/PdfTemple',
    exact: true,
    name: 'PdfTemple',
    component: PdfTemplate
  },
  {
    path: '/report/ProfitByVehicle',
    exact: true,
    name: 'ProfitByVehicle',
    component: ProfitByVehicle
  },
  {
    path: '/report/CustomerOutput',
    exact: true,
    name: 'CustomerOutput',
    component: CustomerOutput
  },
  {
    path: '/repair/repairWorkList',
    exact: true,
    name: 'repairWorkList',
    component: repairWorkList
  },
  {
    path: '/repair/repairWorkList/:date/:plateNo',
    exact: true,
    name: 'repairWorkList',
    component: repairWorkList
  },
  {
    path: '/commons/normManagement',
    exact: true,
    name: 'normManagement',
    component: normManagement
  },
  {
    path: '/repair/statisticsReport',
    exact: true,
    name: 'statisticsReport',
    component: statisticsReport
  },
  {
    path: '/report/revenue-cost-by-car-month',
    exact: true,
    name: 'DT chi phí theo xe, tháng',
    component: revenueCostByCarMonth
  },
  {
    path: '/report/semi-trailer',
    exact: true,
    name: 'Báo cáo mooc',
    component: MoocReport
  }
];

export default routes;
