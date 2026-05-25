import React, { PureComponent } from "react";
import { connect } from "react-redux";
import { Button, Input, InputGroup, InputGroupAddon } from "reactstrap";
import { CSidebar, CSidebarClose } from "@coreui/react";
import {
  actionGetAllUsers,
  actionSearchOrderManagementInputPerPage,
  actionSearchTranportationPlan,
  customersettlement,
  fetchHistory,
  filterSettlementNotHasBillInfo,
} from "actions";
import {
  actionGetNotificationByPage,
  fetchWorkNotifications,
} from "actions/notification";
import { ORDER_MANAGEMENT_RETAIL } from "const/common";
import differenceInCalendarDays from "date-fns/differenceInCalendarDays";
import moment from "moment";
import AutoTabs from "views/AutoTabs";
import WarningBadge from "views/WarningBadge";

import { filterCont, filterCutOffDate } from "./notificationUtils";
// import 'moment/locale/vi'

const NotificationListGroups = React.lazy(
  () => import("./NotificationListGroups"),
);
const HISTORY_INDEX_TAB = 3;
// const MessageList = React.lazy(() => import('./MessageList'));
// const SystemInfo = React.lazy(() => import('./SystemInfo'));
const TAB_INFOS = [
  {
    // name: 'Thông báo',
    icon: "cil-list",
    component: NotificationListGroups,
  },
  {
    // name: 'Tin nhắn',
    icon: "cil-casino",
    component: NotificationListGroups,
  },
  {
    // name: 'Hệ thống',
    icon: "cil-cash",
    component: NotificationListGroups,
  },
  {
    icon: "cil-history",
    component: NotificationListGroups,
    isPaging: true,
  },
  // tb ngay cat mang
  {
    icon: "cil-bell-exclamation",
    component: NotificationListGroups,
  },
  //tb trucking
  {
    icon: "cil-warning",
    component: NotificationListGroups,
  },
];
// moment.locale('vi');
class TheAside extends PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      notificationGroupHistory: {
        CreatedDate: moment().format("YYYY-MM-DD"),
        page: 1,
        pageSize: 20,
      },
    };
  }
  componentDidMount() {
    //TODO: 2021/06/04 Chinhnv add notification cont
    const paramsSearchTranportationPlan =
      this.initParamsSearchTranportationPlan();
    const paramsSearchOrderManagementInputPerPage =
      this.initParamssearchOrderManagementInputPerPage();
    this.props.fetchWorkNotifications();
    this.props.actionSearchTranportationPlan(paramsSearchTranportationPlan);
    this.props.filterSettlementNotHasBillInfo();
    this.props.customersettlement();
    this.props.getNotificationByPage({
      fromdate: moment().format("YYYY-MM-DD"),
      todate: moment().add(1, "d").format("YYYY-MM-DD"),
      value: "",
      page: 1,
      pagesize: import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE,
    });
    this.props.searchOrderManagementInputPerPage(
      paramsSearchOrderManagementInputPerPage,
      1,
      1000,
      ORDER_MANAGEMENT_RETAIL,
    );
    // this.props.fetchHistory(this.state.notificationGroupHistory)

    // this.props.actionGetAllUsers()
  }

  initParamsSearchTranportationPlan() {
    return {
      fromDate: moment().format("YYYY-MM-DD"),
      toDate: moment().format("YYYY-MM-DD"),
      pageNo: 1,
      pageSize: 1000,
      statusId: null,
      consignmentCode: null,
      contNumber: null,
    };
  }

  initParamssearchOrderManagementInputPerPage() {
    return {
      fromDate: moment().format("YYYY-MM-DD"),
      toDate: moment().format("YYYY-MM-DD"),
      value: null,
    };
  }

  handleChangeHistoryPage = (e) => {
    const notificationGroupHistory = {
      ...this.state.notificationGroupHistory,
      page: this.state.notificationGroupHistory.page + 1,
    };
    this.setState({
      notificationGroupHistory,
    });
    this.props.fetchHistory(notificationGroupHistory);
    // console.log('seeMore Click', this.props.asideShow);
    setTimeout(() => this.props.setState(true), 10);
  };

  handleChangeHistoryDate = (e) => {
    const CreatedDate = e.target.value;
    const notificationGroupHistory = {
      ...this.state.notificationGroupHistory,
      CreatedDate,
    };
    this.setState({
      notificationGroupHistory,
    });
    // this.fetchHistory(notificationGroupHistory)
  };

  onClickSearch = (page) => {
    this.props.fetchHistory({ ...this.state.notificationGroupHistory, page });
  };

  mapNotificationGroups(works) {
    const mappedWorks = works.map((work) => {
      const isDue =
        differenceInCalendarDays(new Date(), new Date(work.DueDate)) === 0;
      const isExpired =
        differenceInCalendarDays(new Date(), new Date(work.DueDate)) > 0;
      const text = isDue ? "Đến hạn" : "Quá hạn";
      return {
        message: work.Subject,
        createdDate: work.CreatedDate,
        linkTo: `/management/works/${work.Id}`,
        messageExtend: () => {
          return isDue || isExpired ? (
            <WarningBadge
              label={isDue ? "Đến hạn" : "Quá hạn"}
              color={isDue ? "warning" : "danger"}
              style={{ marginLeft: 5 }}
            />
          ) : null;
        },
      };
    });

    const workGroups = [
      {
        name: "Phân công giao việc hôm nay",
        notifications: mappedWorks,
      },
    ];
    return workGroups;
  }

  mapNotificationConts(conts) {
    const contsData = conts?.data ?? [];
    const filterConts = filterCont(contsData);
    const mappedConts = filterConts.map((cont) => {
      const consignment = cont?.Consignment?.ConsignmentCode ?? "";
      const contSerialNo = cont.ContSerialNo ?? "";
      const message = consignment + " ( " + contSerialNo + " )";
      return {
        message: message,
        //   createdDate: cont.CreatedDate,
        //   linkTo: `/management/conts/${cont.Id}`
      };
    });
    const workGroups = [
      {
        name: "Trả vỏ Cont hôm nay",
        notifications: mappedConts ?? [],
      },
    ];
    return workGroups;
  }

  mapNotificationTrucking(data) {
    const notifications = data ? data : [];
    const mappedDatas =
      notifications?.map((item, index) => {
        const message = `${item.Subject}\r\n${item.Content}`;
        return {
          message: message,
          createdDate: item.CreatedDate,
          imgSrc: "",
        };
      }) ?? [];
    const workGroups = [
      {
        // name: moment().format('LL'),
        name: "Quản lý thông báo",
        notifications: mappedDatas ?? [],
      },
    ];
    return workGroups;
  }

  mapNotificationSettlementCustomer(data) {
    const { dataCustomersettlement } = this.props;
    const addDueDatePayment = dataCustomersettlement?.map((item) => {
      return { ...item, addDueDatePayment: true };
    });
    const mappedDatas =
      [...data, ...addDueDatePayment]?.map((item) => {
        if (item.addDueDatePayment) {
          const diffTime = moment(item.DuePaymentDate).diff(moment(), "hours");
          const consignment = item?.ConsignmentCode ?? "";
          const DuePaymentDate = item?.DuePaymentDate
            ? moment(item?.DuePaymentDate).format("DD/MM/YYYY")
            : "";
          if (diffTime > 0) {
            const message = `${consignment} Sắp hết hạn thanh toán ( ${DuePaymentDate} )`;
            return {
              message: message,
              //   createdDate: item.CreatedDate,
              color: "#d1d111",
              linkTo: `/accounting/settlement-customer`,
            };
          }
          const message = `${consignment} Hết hạn thanh toán ( ${DuePaymentDate} )`;
          return {
            message: message,
            //   createdDate: item.CreatedDate,
            color: "red",
            linkTo: `/accounting/settlement-customer`,
          };
        } else {
          const consignment = item?.ConsignmentCode ?? "";
          const message = `Chưa hoàn thành thông tin quyết toán khách hàng lô hàng ( ${consignment} )`;
          return {
            message: message,
            //   createdDate: item.CreatedDate,
            linkTo: `/accounting/settlement-customer/${item?.Id}/${consignment}`,
          };
        }
      }) ?? [];

    const workGroups = [
      {
        name: "Quyết toán KH",
        notifications: mappedDatas ?? [],
      },
    ];
    return workGroups;
  }

  mapNotificationHistory = (data) => {
    const mappedDatas =
      data?.map((item, index) => {
        const message =
          (item?.UserInfo?.DisplayName || "") +
          " Đã " +
          item.ActionName +
          " " +
          item.FunctionName;
        return {
          message: message,
          createdDate: item.CreatedDate,
          // linkTo: `/accounting/settlement-customer/${item?.Id}/${consignment}`
          imgSrc: item?.UserInfo?.FaceImageDetail?.Url
            ? `${import.meta.env.REACT_APP_HOST_URL}/${item.UserInfo.FaceImageDetail.Url}`
            : "",
        };
      }) ?? [];
    const workGroups = [
      {
        // name: moment().format('LL'),
        name: (
          <>
            <InputGroup>
              <Input
                type="date"
                value={this.state.notificationGroupHistory.CreatedDate}
                onChange={this.handleChangeHistoryDate}
              />
              <InputGroupAddon addonType="append">
                <Button
                  type="button"
                  color="primary"
                  onClick={() => this.onClickSearch(1)}
                  style={{ paddingLeft: 8, paddingRight: 8, border: 7 }}
                >
                  <i className="fa fa-search" />
                </Button>
              </InputGroupAddon>
            </InputGroup>
          </>
        ),
        notifications: mappedDatas ?? [],
      },
    ];
    const seeMore = {
      name: (
        <>
          <span
            style={{
              textDecoration: "underline",
              cursor: "pointer",
              display: "inline-block",
            }}
            onClick={this.handleChangeHistoryPage}
          >
            See More
          </span>
        </>
      ),
      notifications: [],
    };
    if (
      this.props.historyPagination.totalPage >
      this.state.notificationGroupHistory.page
    ) {
      workGroups.push(seeMore);
    }
    return workGroups;
  };

  mapNotificationOrderRetail(order) {
    const data = order?.input?.data ?? [];
    const filterDatas = filterCutOffDate(data);
    const mappedConts = filterDatas.map((item) => {
      const consignment = item?.ConsignmentCode ?? "";
      //   const customer = item?.Customer?.CustomerName ?? '';
      const message = "Lô hàng " + consignment;
      return {
        message: message,
        //   createdDate: cont.CreatedDate,
        //   linkTo: `/management/conts/${cont.Id}`
      };
    });
    const workGroups = [
      {
        name: "Cắt máng hôm nay",
        notifications: mappedConts ?? [],
      },
    ];
    return workGroups;
  }

  onChangeActiveTab = (tabIndex) => {
    const notificationGroupHistory = {
      ...this.state.notificationGroupHistory,
      page: 1,
    };
    this.setState({
      notificationGroupHistory,
    });
    if (tabIndex === HISTORY_INDEX_TAB) {
      this.props.fetchHistory(notificationGroupHistory);
    }
    // console.log(tabIndex)
  };

  render() {
    const {
      asideShow,
      setState,
      works,
      transportationPlan,
      dataHasNotBillInfo,
      IsAdmin,
      histories,
      pritateState,
      listPerPage,
    } = this.props;

    const notificationGroups = this.mapNotificationGroups(works);
    const notificationGroupCont = this.mapNotificationConts(transportationPlan);
    const notificationGroupSettlement =
      this.mapNotificationSettlementCustomer(dataHasNotBillInfo);
    const notificationGroupHistory = this.mapNotificationHistory(histories);
    const notificationGroupOrderRetail =
      this.mapNotificationOrderRetail(pritateState);
    const notificationTrucking = this.mapNotificationTrucking(listPerPage);
    const tabProps = [
      {
        notificationGroups,
      },
      {
        notificationGroups: notificationGroupCont,
      },
      {
        notificationGroups: notificationGroupSettlement,
      },
      {
        notificationGroups: notificationGroupHistory,
      },
      {
        notificationGroups: notificationGroupOrderRetail,
      },
      {
        notificationGroups: notificationTrucking,
      },
    ];
    const TabInfos = IsAdmin ? TAB_INFOS : TAB_INFOS.slice(0, -1);
    // console.log('render', this.props.asideShow);
    return (
      <CSidebar
        aside
        colorScheme="light"
        size="lg"
        overlaid
        show={asideShow}
        onShowChange={(state) => {
          // console.log(state);
          setState(!state);
        }}
        id="notifications-siderbar"
      >
        <CSidebarClose onClick={() => setState(false)} />
        <AutoTabs
          {...this.props}
          tabs={TabInfos}
          tabProps={tabProps}
          onChangeActiveTab={this.onChangeActiveTab}
        />
      </CSidebar>
    );
  }
}

function mapStateToProps(state) {
  return {
    asideShow: state.themeOptionsStore.asideShow,
    works: state.notificationStore.works,
    transportationPlan: state.transportationPlanStore.transportationPlan,
    dataHasNotBillInfo:
      state.settlementFollowCustomerReducers.dataHasNotBillInfo,
    dataCustomersettlement:
      state.settlementFollowCustomerReducers.dataCustomersettlement,
    IsAdmin: state.authStore.IsAdmin,
    histories: state.HistoryStore.histories,
    historyPagination: state.HistoryStore.pagination,
    pritateState: state.orderManagementStore,
    message: state.notificationStore.message,
    listPerPage: state.notificationStore.listPerPage,
  };
}

function mapDispatchToProps(dispatch) {
  return {
    setState: (state) => dispatch({ type: "set", asideShow: state }),
    fetchWorkNotifications: (...params) =>
      dispatch(fetchWorkNotifications(...params)),
    actionSearchTranportationPlan: (params) =>
      dispatch(actionSearchTranportationPlan(params)),
    filterSettlementNotHasBillInfo: () =>
      dispatch(filterSettlementNotHasBillInfo()),
    customersettlement: () => dispatch(customersettlement()),
    actionGetAllUsers: () => dispatch(actionGetAllUsers()),
    getNotificationByPage: (payload) =>
      dispatch(actionGetNotificationByPage(payload)),
    fetchHistory: (searchParam) => dispatch(fetchHistory(searchParam)),
    searchOrderManagementInputPerPage: (payload, pageNo, pageSize, type) =>
      dispatch(
        actionSearchOrderManagementInputPerPage(
          payload,
          pageNo,
          pageSize,
          type,
        ),
      ),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(TheAside);
