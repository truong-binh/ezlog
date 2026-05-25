export default {
  items: [
    {
      name: "Dashboard",
      url: "/dashboard",
      icon: "icon-speedometer",
      // badge: {
      //   variant: "info",
      //   text: "NEW",
      // },
      // children: []
    },
    {
      name: "NGƯỜI SỬ DỤNG",
      icon: "icon-user",
      children: [
        {
          name: "Quản lý người dùng",
          url: "/user-management",
          icon: "icon-pencil",
          children: null,
        },
        {
          name: "Quản lý nhóm",
          url: "/group-info-management",
          icon: "icon-pencil",
        },
        {
          name: "Cài đặt hệ thống",
          url: "/setting-info",
          icon: "icon-pencil",
        },
        // {
        //   name: "Phân quyền",
        //   url: "/user-management/permission",
        //   icon: "icon-pencil"
        // }
      ],
    },
    {
      name: "THÔNG TIN CHUNG",
      url: "/commons",
      icon: "icon-puzzle",
      children: [
        {
          name: "Nhân viên",
          url: "/commons/employess",
          icon: "icon-puzzle",
        },
        {
          name: "Khách hàng",
          url: "/commons/customer",
          icon: "icon-puzzle",
        },
        {
          name: "Kho bãi, cảng ,depot",
          url: "/commons/warehouse-info",
          icon: "icon-puzzle",
        },
        {
          name: "Hãng tàu",
          url: "/commons/shipping-line",
          icon: "icon-puzzle",
        },
        {
          name: "Tuyến đường",
          url: "/commons/route",
          icon: "icon-puzzle",
        },
        {
          name: "Loại hàng hóa",
          url: "/commons/product",
          icon: "icon-puzzle",
        },
        {
          name: "Tiền đường",
          url: "/commons/route-cost",
          icon: "icon-puzzle",
        },
        {
          name: "Chi phí định mức hải quan",
          url: "/commons/customs-norm-cost",
          icon: "icon-puzzle",
        },
        {
          name: "Định mức xăng dầu",
          url: "/commons/oil-norm",
          icon: "icon-puzzle",
        },
        {
          name: "Định mức chi, trả hộ",
          url: "/commons/pay-on-behaft",
          icon: "icon-puzzle",
        },
        {
          name: "Cước vận chuyển",
          url: "/commons/transport-cost",
          icon: "icon-puzzle",
        },
        {
          name: "Cước vận chuyển thực tế",
          url: "/commons/transport-cost-reality",
          icon: "icon-puzzle",
        },
        {
          name: "Thông tin xe",
          url: "/commons/cars",
          icon: "icon-puzzle",
        },
        {
          name: "Thông tin Rơ mooc",
          url: "/commons/mooc",
          icon: "icon-puzzle",
        },
        {
          name: "Chi phí cược vỏ",
          url: "/commons/deposit-shell-management",
          icon: "icon-puzzle",
        },
        {
          name: "Thông tin giá dầu",
          url: "/commons/oil-price-management",
          icon: "icon-puzzle",
        },
        {
          name: "Thông tin địa chỉ",
          url: "/commons/route-address",
          icon: "icon-location-arrow",
        },
      ],
    },
    {
      name: "ĐIỀU HÀNH",
      // url: '/management',
      icon: "icon-puzzle",
      children: [
        {
          name: "Quản lý lô hàng nhập",
          url: "/management/order-management-input",
          icon: "icon-puzzle",
        },
        {
          name: "Quản lý lô hàng xuất",
          url: "/management/order-management-ouput",
          icon: "icon-puzzle",
        },
        {
          name: "Danh sách cont hàng",
          url: "/management/transportation-plan",
          icon: "icon-puzzle",
        },
        {
          name: "Kế hoạch điều xe",
          url: "/management/driver-plan",
          icon: "icon-puzzle",
        },
        {
          name: "Cấp phát nhiên liệu",
          url: "/management/fill-up-fuel-management",
          icon: "icon-puzzle",
        },
      ],
    },
    {
      name: "SỬA CHỮA",
      icon: "icon-puzzle",
      children: [
        {
          name: "Quản lý phụ tùng",
          url: "/repair/accessory-management",
          icon: "icon-puzzle",
        },
        {
          name: "Quản lý nhập phụ tùng",
          url: "/repair/import-accessory-management",
          icon: "icon-puzzle",
        },
        {
          name: "Danh sách sửa chữa",
          url: "/repair/repair-list",
          icon: "icon-puzzle",
        },
      ],
    },
    {
      name: "KẾ TOÁN",
      icon: "icon-puzzle",
      children: [
        {
          name: "Quản lý cược vỏ",
          url: "/accounting/down-payment-shell-management",
          icon: "icon-puzzle",
        },
        {
          name: "Quản lý QTNB",
          url: "/accounting",
          icon: "icon-puzzle",
        },
        {
          name: "Quản lý QTKH",
          url: "/accounting/settlement-customer",
          icon: "icon-puzzle",
        },
        {
          name: "Quản lý Cước VC",
          url: "/accounting/transportation-plan-cost-management",
          icon: "icon-puzzle",
        },
        {
          name: "Quản lý hợp đồng",
          url: "/accounting/contract-management",
          icon: "icon-puzzle",
        },
      ],
    },
    {
      name: "BÁO CÁO",
      icon: "icon-puzzle",
      children: [
        {
          name: "Doanh thu chi phí theo xe",
          url: "/report/revenue-cost-follow-car",
          icon: "icon-puzzle",
        },
        // {
        //   name: "Doanh thu chi phí theo lái xe",
        //   url: "/report/revenue-cost-follow-driver",
        //   icon: "icon-puzzle",
        // },
        // {
        //   name: "Báo cáo lương/Thu nhập lái xe",
        //   url: "/report/revenue-cost-salary",
        //   icon: "icon-puzzle",
        // },
        // {
        //   name: "Sử dụng nhiên liệu",
        //   url: "/report/fuel-used",
        //   icon: "icon-puzzle",
        // },
        {
          name: "Doanh thu theo khách hàng",
          url: "/report/revenue-by-customer",
          icon: "icon-puzzle",
        },
        // {
        //   name: "Doanh thu theo công ty",
        //   url: "/report/revenue-by-company",
        //   icon: "icon-puzzle",
        // },
        {
          name: "Báo cáo thu hộ, nộp hộ",
          url: "/report/behalf-payment",
          icon: "icon-puzzle",
        },
        {
          name: "Báo cáo công nợ",
          url: "/report/debt",
          icon: "icon-puzzle",
        },
        // {
        //   name: "Bảo dưỡng sửa chữa",
        //   url: "/report/maintenance-repair",
        //   icon: "icon-puzzle",
        // },
        // {
        //   name: "Tổng hợp Logistic",
        //   url: "/report/logistic-synthesis",
        //   icon: "icon-puzzle",
        // },
        {
          name: "Báo cáo tồn kho",
          url: "/report/warehouse",
          icon: "icon-puzzle",
        },
      ],
    },
  ],
};
