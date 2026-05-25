import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import Select from 'react-select';
import { toast, ToastContainer } from 'react-toastify';
import {
  Col,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Modal,
  ModalBody,
  ModalHeader,
  Nav,
  NavItem,
  NavLink,
  Row
} from 'reactstrap';
import { actionUpdateSettlementOfOrder, fetchSetupDialogColumns, getDetailUser } from 'actions';
import {
  actionConfirmPayment,
  actionCreateAccounting,
  actionCreatePayment,
  actionDeleteAccounting,
  actionDeletePayment,
  actionDeleteReport,
  actionGetAdvanceReportPermission,
  actionUpdateAccounting,
  actionUpdateLockFundsAccounting,
  actionUpdatePayment,
  createAdvance,
  updateAdvance
} from 'actions/accounting/advanceManagement';
import { getAll, getEmployeesByPosition } from 'actions/employees';
import {
  actionChangeAmountPayment,
  actionChangePricePayment,
  actionchangeRecordFollowField,
  actionUpdateNote,
  actionUpdateOrderNum,
  fetchAdvanceReports,
  recalculateAdvanceMoney
} from 'actions/ReportAction';
import { convertToNumber } from 'commons/formatedNumber';
import { numberOf } from 'commons/MathUtils';
import { getValue } from 'commons/SelectUtils';
import { composeDriverName, debounce, isEmptyArray } from 'commons/utils';
import { BTN_SAVE_AND_CONTINUE, EMPLOYEE_INFO_ID, TIME_SHOW_ALERT_MESS, USER_ID } from 'const/common';
import { headerPaging } from 'const/styleConstant';
import httpClient from 'HttpClient';
import moment from 'moment';
import { change } from 'redux-form';
import CustomizePaginationNew from 'views/CustomizePaginationNew';

import FundsForm from './form/editFunds';
import AdvancePaymentForm from './form/editPayment';
import AdvanceReportForm from './form/editReport';
import ReportForm from './form/index';

import 'react-toastify/dist/ReactToastify.css';
import { Button } from 'antd';

const TITLE_CREATE_FORM = 'Thêm mới tạm ứng';
const TITLE_EDIT_FORM = 'Cập nhật dữ liệu';

export const REPORT_TAB = 0;
export const ADVANCE_TAB = 1;
export const FUNDS_TAB = 2;

const TAB_INFO = [
  {
    screenName: 'AdvanceReport',
    screenTitle: 'Quản lý tạm ứng',
    url: '/AdvanceMoney/getReportByMonth',
    TravelType: 2
  },
  {
    screenName: 'AdvancePayment',
    screenTitle: 'Thanh toán',
    url: '/AdvanceMoney/getAdvancePayment',
    TravelType: 1
  },
  {
    screenName: 'FundsManagement',
    screenTitle: 'Quản lý quỹ',
    url: '/AdvanceMoney/getAccountingByMonth',
    TravelType: 3
  }
];

export const DISABLE_SETTING = [9999];
//15 quản lý quỹ, 52 duyệt quỹ
// cho phép sửa sửa xóa
export const FUND_MANAGEMENT = [15];
//cho phép xem
const PERMISSION_FUNDS = [15, 52, 53];

// 4 thanh toán
// cho phép dùng nút lưu
const ADVANCE_PAYMENT = [15, 16];
//cho phép thêm sửa xóa
export const PEMISSION_ADVANCE_PAYMENT = [4];
// cho phép xem
const PERMISSION_ADVANCE = [4, 55];

// 16 quản lý tạm ứng
//cho phép xem sửa xóa
export const ADVANCE_REPORT = [16];
//cho phép xem
const PERMISSION_REPORT = [16, 54];
const TAB = [
  { screenTitle: 'Quản lý quỹ', Id: FUNDS_TAB, Permission: PERMISSION_FUNDS },
  { screenTitle: 'Quản lý tạm ứng', Id: REPORT_TAB, Permission: PERMISSION_REPORT },
  { screenTitle: 'Thanh toán', Id: ADVANCE_TAB, Permission: PERMISSION_ADVANCE }
];

const settings = {
  // all: { disableMoving: true },
  STT: {
    disableBtnCheckbox: true
  },
  Date: {
    disableBtnCheckbox: true
  },
  ConsignmentCode: {
    disableBtnCheckbox: true
  },
  ReceivedName: {
    disableBtnCheckbox: true
  },
  RemainMoney: {
    disableBtnCheckbox: true
  },
  ResidualMoney: {
    disableBtnCheckbox: true
  },
  Content: {
    disableBtnCheckbox: true
  },
  Spender: {
    disableBtnCheckbox: true
  },
  Receiver: {
    disableBtnCheckbox: true
  },
  TotalMoney: {
    disableBtnCheckbox: true
  }
};

const onChangeConsignment = (value) =>
  new Promise((resolve) => {
    let consignments = [];
    setTimeout(() => {
      httpClient.get(`/Consignment/getByConsignmentCode?code=${value}`).then((res) => {
        consignments = res?.data?.data
          ? res.data.data.map((item) => {
              return {
                ...item,
                id: item.Id,
                label: item.ConsignmentCode
              };
            })
          : [];
        resolve(consignments);
      });
    }, 500);
  });
class AdvanceManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      activeTab: REPORT_TAB,
      ...TAB_INFO[REPORT_TAB],
      TAB: TAB,
      showSearch: true,
      showReportForm: false,
      showPaymentForm: false,
      reportUrl: '/AdvanceMoney/getReportByMonth',
      searchUrl: '/AdvanceMoney/search',
      modalStatus: '',
      modalData: {},
      searchReports: {
        monthYear: moment().format('YYYY-MM'),
        // content: '',
        receiverId: ''
      },
      searchPayment: {
        monthYear: moment().format('YYYY-MM'),
        content: '',
        consignmentId: '',
        page: 1,
        pageSize: 50,
      },
      searchAccounting: {
        monthYear: moment().format('YYYY-MM'),
        content: '',
        receiverId: ''
      },
      listSelection: [],
      employeeForPayment: '',
      accountantForPayment: '',
      listForSummary: [],
      sumSelectedPayment: 0,
      employeeSearchAdvance: '',
      employeeSearchPayment: '',
      employeeSearchAccounting: '',
      listCustomerService: '',
      listAccountant: '',
      currentPage: 1,
      fundsReports: []
    };
    this.reportForm = React.createRef();
  }

  componentDidMount() {
    const userId = localStorage.getItem('userId');
    this.props.GetAdvanceReportPermission();
    this.props.getDetailUser(userId);
    this.props.getEmployeesByPosition(7).then((res) => {
      this.setState({ listCustomerService: this.props.employees });
    });
    this.props.getEmployeesByPosition(4).then((res) => {
      this.setState({ listAccountant: this.props.employees });
    });
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.accountant !== nextProps.accountant) {
      const AccountantAuth = nextProps.accountant.find((item) => item.Id == this.props.employeeInfoId);
      if (AccountantAuth) {
        const AccountantId = {
          ...AccountantAuth,
          value: AccountantAuth.Id,
          label: composeDriverName(AccountantAuth)
        };
        // this.setState({
        //   employeeSearchPayment : AccountantId
        // })
        this.setState({
          employeeForPayment: AccountantId,
          employeeSearchPayment: AccountantId
        });
      }
    }
  }

  componentDidUpdate(prevProps) {
    if (prevProps.AdvanceReportPermission !== this.props.AdvanceReportPermission) {
      const PermissionTab = this.getPermissionTab();
      if (!isEmptyArray(PermissionTab)) {
        if (PermissionTab.map((item) => item.Id).includes(this.state.activeTab)) {
          return;
        } else {
          this.changeActiveTab(PermissionTab?.[0].Id);
        }
      }
    }
    // if (this.props.accountant && this.props.accountant.length && !this.state.employeeSearchPayment) {
    //   const AccountantAuth = this.props.accountant.find((item) => item.Id == this.props.employeeInfoId);
    //   if (AccountantAuth) {
    //     const AccountantId = {
    //       ...AccountantAuth,
    //       value: AccountantAuth.Id,
    //       label: composeDriverName(AccountantAuth)
    //     };
    //     this.setState({
    //       employeeSearchPayment : AccountantId
    //     })
    //   }
    // }
  }

  handleOnMonthChange = (event) => {
    const value = event.target.value;
    let search = {};
    switch (this.state.activeTab) {
      case 0:
        search = {
          monthYear: moment(value).format('YYYY-MM'),
          content: this.state.searchReports?.content ? this.state.searchReports.content : '',
          receiverId: this.state.searchReports?.receiverId ? this.state.searchReports.receiverId : ''
        };
        this.setState({
          searchReports: search
        });
        break;
      case 1:
        search = {
          monthYear: moment(value).format('YYYY-MM'),
          accountantId: this.state.searchPayment?.accountantId ? this.state.searchPayment.accountantId : '',
          content: this.state.searchPayment?.content ? this.state.searchPayment.content : '',
          consignmentId: this.state.searchPayment?.consignmentId ? this.state.searchPayment.consignmentId : '',
          page: 1,
          pageSize: 50
        };
        this.setState({
          searchPayment: search
        });
        break;
      case 2:
        search = {
          monthYear: moment(value).format('YYYY-MM'),
          content: this.state.searchPayment?.content ? this.state.searchPayment.content : '',
          receiverId: this.state.searchReports?.receiverId ? this.state.searchReports.receiverId : ''
        };
        this.setState({
          searchAccounting: search
        });
        break;
      default:
        break;
    }
    this.onSearchData(search);
    // if (this.state.activeTab === 0) {
    //   this.setState({
    //     searchReports: {
    //       monthYear: moment(value).format('YYYY-MM'),
    //       content: this.state.searchReports?.content ? this.state.searchReports.content : '',
    //       receiverId: this.state.searchReports?.receiverId ? this.state.searchReports.receiverId : ''
    //     }
    //   });
    // } else if (this.state.activeTab === 1) {
    //   this.setState({
    //     searchPayment: {
    //       monthYear: moment(value).format('YYYY-MM'),
    //       content: this.state.searchPayment?.content ? this.state.searchPayment.content : '',
    //       consignmentId: this.state.searchPayment?.consignmentId ? this.state.searchPayment.consignmentId : ''
    //     }
    //   });
    // } else {
    //   this.setState({
    //     searchAccounting: {
    //       monthYear: moment(value).format('YYYY-MM'),
    //       content: this.state.searchPayment?.content ? this.state.searchPayment.content : '',
    //       receiverId: this.state.searchReports?.receiverId ? this.state.searchReports.receiverId : ''
    //     }
    //   });
    // }
  };

  onChangeEmployee = (value) => {
    switch (this.state.activeTab) {
      case 0:
        this.setState({
          searchReports: {
            monthYear: this.state.searchReports?.monthYear ? this.state.searchReports.monthYear : '',
            content: this.state.searchReports?.content ? this.state.searchReports.content : '',
            receiverId: value?.value ? value.value : ''
          },
          employeeSearchAdvance: value ? value : ''
        });
        break;

      case 1:
        this.setState({
          employeeForPayment: value?.value ? value.value : '',
          employeeSearchPayment: value ? value : ''
        });
        break;

      case 2:
        this.setState({
          searchAccounting: {
            ...this.state.searchAccounting,
            receiverId: value?.value ? value.value : ''
          },
          employeeSearchAccounting: value ? value : ''
        });
        break;
      default:
        break;
    }
  };

  onChangeAccountant = (value) => {
    this.setState({
      accountantForPayment: value ? value : ''
    });
  };

  onChangeReceiver = debounce((value) => {
    const search = { ...this.state.searchReports, Employee: value.target.value };
    this.setState(
      {
        searchReports: search
      },
      () => {
        this.onSearchData(search);
      }
    );
  }, 500);

  onChangeContent = (e) => {
    const value = e.target?.value;
    switch (this.state.activeTab) {
      case 0:
        this.setState({
          searchReports: {
            receiverId: this.state.searchReports?.receiverId ? this.state.searchReports?.receiverId : '',
            monthYear: this.state.searchReports?.monthYear ? this.state.searchReports.monthYear : '',
            content: value
          }
        });
        break;

      case 1:
        this.setState({
          searchPayment: {
            ...this.state.searchPayment,
            content: value
          }
        });
        break;

      case 2:
        this.setState({
          searchAccounting: {
            ...this.state.searchAccounting,
            content: value
          }
        });
        break;

      default:
        break;
    }
  };

  onChangeAmount = (e, item, index) => {
    const value = e.target.value ? convertToNumber(e.target.value) : 0;
    this.props.changeAmountPayment(value, item);
    const payloadUpdated = this.props.reports[index];
    const report = {
      ...payloadUpdated,
      Amount: value,
      TotalMoney: value * payloadUpdated.Price,
      Quantity: value,
      UnitPrice: payloadUpdated.Price,
      TotalAmount: value * payloadUpdated.Price,
      OrderNum: payloadUpdated.OrderNum,
      ModifiedDate: moment().format(),
      FeeName: payloadUpdated.Content,
      Abbr: null,
      BillNo: payloadUpdated.OrderNum,
      Note: payloadUpdated.Note ? payloadUpdated.Note : payloadUpdated.Description ?? ''
    };

    this.props.updatePayment(report).catch((err) => {
      toast.error('Cập nhật dữ liệu thất bại', {
        autoClose: TIME_SHOW_ALERT_MESS,
        containerId: 'reportNotificationToast'
      });
    });
  };

  onChangePrice = (e, item, index) => {
    const value = e.target.textContent ? convertToNumber(e.target.textContent) : 0;
    this.props.changePricePayment(value, item);
    const payloadUpdated = this.props.reports[index];
    const report = {
      ...payloadUpdated,
      Price: value,
      TotalMoney: value * payloadUpdated.Amount,
      Quantity: payloadUpdated.Amount,
      UnitPrice: value,
      TotalAmount: value * payloadUpdated.Amount,
      OrderNum: payloadUpdated.OrderNum,
      ModifiedDate: moment().format(),
      FeeName: payloadUpdated.Content,
      Abbr: null,
      BillNo: payloadUpdated.OrderNum,
      Note: payloadUpdated.Note ? payloadUpdated.Note : payloadUpdated.Description ?? ''
    };

    this.props.updatePayment(report).catch((err) => {
      toast.error('Cập nhật dữ liệu thất bại', {
        autoClose: TIME_SHOW_ALERT_MESS,
        containerId: 'reportNotificationToast'
      });
    });
  };

  onChangeUnit = (e, item) => {
    const id = item.Id;
    const checkItem = this.state.listSelection.some((item) => item.Id === id);
    const report = {
      ...item,
      UnitId: e.Id
    };
    if (checkItem) {
      const updatedList = this.state.listSelection.map((listItem) => {
        if (listItem.Id === id) {
          return { ...listItem, UnitId: e.Id };
        }
        return listItem;
      });
      this.setState({ listSelection: updatedList });
    } else {
      this.setState({
        listSelection: [...this.state.listSelection, report]
      });
    }
  };

  onChangeCheckbox = (e, item, type, event) => {
    console.log('onChangeCheckbox called', { e, type, currentList: [...this.state.listSelection] });
  const checkItem = this.state.listSelection.some((listItem) => listItem.Id === e);
  const report = {
    ...item,
    IsOrderDate: type === 'IsLicense' ? !item.IsOrderDate : item.IsOrderDate,
    PaymentStatus: type === 'Selection' ? !item.PaymentStatus : item.PaymentStatus,
    SettlementDate: item.SettlementDate ? item.SettlementDate : moment().format('YYYY-MM-DD')
  };

  if (checkItem) {
    if (!event.target.checked && type === 'Selection') {
      const removedArray = this.state.listSelection.filter((listItem) => listItem.Id !== e);
      this.setState({
        listSelection: removedArray
      });
    } else {
      const updatedList = this.state.listSelection.map((listItem) => {
        if (listItem.Id === e) {
          return {
            ...listItem,
            PaymentStatus: type === 'Selection' ? !listItem.PaymentStatus : listItem.PaymentStatus,
            IsOrderDate: type === 'IsLicense' ? !listItem.IsOrderDate : listItem.IsOrderDate,
            OrderDate: type === 'IsLicense' && !listItem.IsOrderDate ? moment().format() : listItem.OrderDate
          };
        }
        return listItem;
      });
      this.setState({
        listSelection: updatedList
      });
    }
  } else {
    this.setState({
      listSelection: [...this.state.listSelection, report]
    });
  }

  if (type === 'Selection') {
    const plusItem = item?.TotalMoney ? item.TotalMoney : 0;
    if (event.target.checked) {
      this.setState({
        sumSelectedPayment: this.state.sumSelectedPayment + plusItem
      });
    } else {
      this.setState({
        sumSelectedPayment: this.state.sumSelectedPayment - plusItem
      });
    }
  }
};

  onChangeDateBill = (e, item, index) => {
    const value = e?.target?.value ?? null;
    const payloadUpdated = this.props.reports[index];
    this.props.changeRecordFollowField(value, index, 'SettlementDate');
    const report = {
      ...payloadUpdated,
      SettlementDate: value,
      Quantity: payloadUpdated.Amount,

      OrderNum: payloadUpdated.OrderNum,
      ModifiedDate: moment().format(),
      FeeName: payloadUpdated.Content,
      Abbr: null,
      BillNo: payloadUpdated.OrderNum,
      Note: payloadUpdated.Note ? payloadUpdated.Note : payloadUpdated.Description ?? ''
    };

    this.props.updatePayment(report).catch((err) => {
      toast.error('Cập nhật dữ liệu thất bại', {
        autoClose: TIME_SHOW_ALERT_MESS,
        containerId: 'reportNotificationToast'
      });
    });
  };

  extractSearchParams(search) {
    const searchParams = {
      monthYear: this.state?.searchReports?.monthYear ? moment(this.state.searchReports.monthYear).format('yyyy-mm') : ''
    };
    return searchParams;
  }

  onShowHideSearch = () => {
    const currentValue = !this.state.showSearch;
    this.setState({ showSearch: currentValue });
  };

  handleOpenModalReport = (status, data) => {
    this.setState({
      showReportForm: !this.state.showReportForm,
      modalStatus: status,
      modalData: data
    });
  };

  handleCloseModalReport = () => {
    this.setState({
      showReportForm: !this.state.showReportForm
    });
  };

  changeMode = () => {
    this.setState({
      mode: !this.state.mode
    });
  };

  onSearchData = (search) => {
    let searchParams = search;
    switch (this.state.activeTab) {
      case REPORT_TAB:
        searchParams = searchParams ?? this.state.searchReports;
        break;
      case ADVANCE_TAB:
        searchParams = searchParams ?? this.state.searchPayment;
        break;
      case FUNDS_TAB:
        searchParams = searchParams ?? this.state.searchAccounting;
        break;

      default:
        break;
    }
    this.props.fetchAdvanceReports(this.state.reportUrl, searchParams).then((res) => {
      this.setState({
        listSelection: [],
        sumSelectedPayment: 0
      });
    });
  };

  onSavePayment = (e) => {
    console.log('onSavePayment - listSelection:', this.state.listSelection);
    console.log('onSavePayment - reports:', this.props.reports);
    const listSelection = this.state.listSelection.map((item) => {
      const record = this.props.reports.find((itemRecord) => itemRecord.Id === item.Id);
      console.log('mapping item:', item.Id, 'found record:', record);
      const Data = {
        ...record,
        ReceiverId: this.state.employeeForPayment?.value
          ? this.state.employeeForPayment.value
          : this.state.employeeForPayment,
        AccountantId: this.state.accountantForPayment?.value ? this.state.accountantForPayment?.value : null,
        SettlementDate: record?.SettlementDate ? moment(record.SettlementDate).format('YYYY-MM-DD') : moment().format(),
        DateReport: moment().format(),
        OriginalMoney: record.TotalMoney ? record.TotalMoney : null,
        PaymentStatus: true
      };
      return Data;
    });
    const searchParams = this.state.activeTab === 0 ? this.state.searchReports : this.state.searchPayment;
    this.props
      .confirmPayment(listSelection)
      .then((res) => {
        this.props.fetchAdvanceReports(this.state.reportUrl, searchParams);
        toast.info(this.props.alertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
        this.setState({
          listSelection: [],
          sumSelectedPayment: 0
        });
      })
      .catch((err) => {
        toast.error(this.props.alertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  };

  onTextSearchKeyUp = (event) => {
    if (event.key === 'Enter') {
      this.onSearchData();
    }
  };

  onChangeConsignmentCode = (value) => {
    const id = value?.Id;
    this.setState({
      searchPayment: {
        monthYear: this.state.searchPayment?.monthYear ? this.state.searchPayment.monthYear : '',
        content: this.state.searchPayment?.content ? this.state.searchPayment.content : '',
        consignmentId: id
      }
    });
  };

  onClickDeleteAdvance = (id, TravelType) => {
    const searchParams = this.state.activeTab === 0 ? this.state.searchReports : this.state.searchPayment;
    let deleteAdvance = '';
    if (this.state.activeTab === 2) {
      if (TravelType === 1) {
        deleteAdvance = this.props.deleteReport(id);
      } else {
        deleteAdvance = this.props.deleteAccounting(id);
      }
    } else {
      deleteAdvance = this.state.activeTab === 0 ? this.props.deleteReport(id) : this.props.deletePayment(id);
    }
    return deleteAdvance
      .then((res) => {
        this.onSearchData();
        // this.props.fetchAdvanceReports(this.state.reportUrl, searchParams);
        toast.info(this.props.alertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
      })
      .catch((err) => {
        toast.error(this.props.alertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  };

  onEditAdvance = (item) => {
    item.OrderDate = item.OrderDate ? moment(item.OrderDate).format() : '';
    this.setState({ showReportForm: !this.state.showReportForm, modalStatus: 'edit', modalData: item });
  };

  onHandleSubmit = (payload, type) => {
    payload = {
      ...payload,
      ConsignmentId: typeof payload.ConsignmentId === 'object' ? payload.ConsignmentId?.Id : payload.ConsignmentId,
      UnitId: typeof payload.UnitId === 'object' ? payload.UnitId?.Id : payload.UnitId,
      Amount: payload.Amount ? convertToNumber(payload.Amount) : null,
      Price: payload.Price ? convertToNumber(payload.Price) : null,
      ReceiverId: typeof payload.ReceiverId === 'object' ? payload.ReceiverId?.value : payload.ReceiverId,
      DateImport: this.state.modalStatus === 'create' ? moment().format() : payload.DateImport,
      ModifiedDate: moment().format(),
      PaymentStatus: this.state.activeTab === 0 ? true : false,
      TravelType: this.state.modalStatus === 'create' ? 2 : payload.TravelType,
      AccountantId: typeof payload.AccountantId === 'object' ? payload.AccountantId?.value : payload.AccountantId,
      OrderDate: payload.OrderDate ? payload.OrderDate : null,
      DifferingMoney: moment().isAfter(payload.DateImport, 'day')
        ? numberOf(payload.TotalMoney) - payload.OriginalMoney
        : 0,
      TotalMoney: payload.TotalMoney ? numberOf(payload.TotalMoney) : null,
      Note: payload.Description ?? ''
    };
    let actionSubmit = '';
    if (this.state.modalStatus === 'create') {
      actionSubmit = this.props.createAdvance(payload);
    } else {
      actionSubmit = this.props.updateAdvance(payload);
    }
    const searchParams = this.state.activeTab === 0 ? this.state.searchReports : this.state.searchPayment;
    actionSubmit
      .then((res) => {
        if (type === BTN_SAVE_AND_CONTINUE) {
          // do nothing
          this.props.change('AdvanceReportForm', 'OrderNum', null);
        } else {
          this.handleCloseModalReport();
        }

        this.props.fetchAdvanceReports(this.state.reportUrl, searchParams);
        toast.info(this.props.alertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
      })
      .catch((err) => {
        toast.error(this.props.alertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  };

  getPayloadPayment = (payload) => {
    const result = {
      ...payload,
      ConsignmentId: typeof payload.ConsignmentId === 'object' ? payload.ConsignmentId?.Id : payload.ConsignmentId,
      UnitId: typeof payload.UnitId === 'object' ? payload.UnitId?.Id : payload.UnitId,
      Quantity: payload.Amount ? convertToNumber(payload.Amount) : null,
      UnitPrice: payload.Price ? convertToNumber(payload.Price) : null,
      FeeCategoryId: payload.FeeCategoryId ? payload.FeeCategoryId.value : null,
      DateImport: moment().format('YYYY-MM-DD'),
      ModifiedDate: moment().format(),
      AccountantId: typeof payload.AccountantId === 'object' ? payload.AccountantId?.value : payload.AccountantId,
      OrderDate: payload.OrderDate ? payload.OrderDate : null,
      FeeName: payload.Content,
      Note: payload.Description,
      TotalAmount: payload.TotalMoney ? numberOf(payload.TotalMoney) : null,
      BillBookingNo: payload.OrderNum ? payload.OrderNum : null,
      ConsignmentContainerId: getValue(payload.ConsignmentContainerId) ?? null,
      Abbr: null,
      StandardFeeId: getValue(payload?.StandardFeeId),
      Containers: payload?.ConsignmentContainerId?.map((item) => ({ Id: getValue(item) }))
    };
    return result;
  };

  submitCreatePayment = async (payload, type) => {
    const searchParams = this.state.activeTab === 0 ? this.state.searchReports : this.state.searchPayment;
    payload = this.getPayloadPayment(payload);
    let actionSubmit;
    if (this.state.modalStatus === 'create') {
      actionSubmit = this.props.createPayment(payload);
    } else {
      actionSubmit = this.props.updatePayment(payload);
    }

    actionSubmit
      .then((res) => {
        if (type === BTN_SAVE_AND_CONTINUE) {
          // clear OrderNum
          this.props.change('AdvancePaymentForm', 'OrderNum', null);
        } else {
          this.handleCloseModalReport();
        }
        this.props.fetchAdvanceReports(this.state.reportUrl, searchParams);
        toast.info(this.props.alertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
      })
      .catch((err) => {
        toast.error(this.props.alertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  };

  onUpdateOrderNum = (e, report, index) => {
    const value = e.target.textContent ? e.target.textContent : '';
    this.props.actionUpdateOrderNum(value, report.Id);
    const payloadUpdated = this.props.reports[index];
    const payload = {
      ...payloadUpdated,
      // add OrderNum,Description,Note,BillNo to match with server model
      OrderNum: value,
      Description: payloadUpdated?.Note ? payloadUpdated.Note : payloadUpdated.Description ?? '',
      Note: payloadUpdated.Note ? payloadUpdated.Note : payloadUpdated.Description ?? '',
      BillNo: value,
      UnitPrice: payloadUpdated.Price ? convertToNumber(payloadUpdated.Price) : null,
      ModifiedDate: moment().format(),
      FeeName: payloadUpdated.Content,
      Abbr: null,
      Quantity: payloadUpdated.Amount ? convertToNumber(payloadUpdated.Amount) : null,
      TotalAmount: payloadUpdated.TotalMoney ? numberOf(payloadUpdated.TotalMoney) : null
    };
    this.props
      .updatePayment(payload)
      .then((res) => {
        // this.onSearchData();
        toast.info('Cập nhật dữ liệu thành công', {
          autoClose: TIME_SHOW_ALERT_MESS,
          containerId: 'reportNotificationToast'
        });
      })
      .catch((err) => {
        toast.error('Cập nhật dữ liệu thất bại', {
          autoClose: TIME_SHOW_ALERT_MESS,
          containerId: 'reportNotificationToast'
        });
      });
  };

  onUpdateNote = (e, report, index) => {
    const value = e.target.textContent ? e.target.textContent : '';
    this.props.actionUpdateNote(value, report.Id);
    const payloadUpdated = this.props.reports[index];
    const payload = {
      ...payloadUpdated,
      Note: value,
      Description: value,
      UnitPrice: payloadUpdated.Price ? convertToNumber(payloadUpdated.Price) : null,
      ModifiedDate: moment().format(),
      FeeName: payloadUpdated.Content,
      Abbr: null,
      Quantity: payloadUpdated.Amount ? convertToNumber(payloadUpdated.Amount) : null,
      TotalAmount: payloadUpdated.TotalMoney ? numberOf(payloadUpdated.TotalMoney) : null,
      BillNo: payloadUpdated.OrderNum
    };
    this.props
      .updatePayment(payload)
      .then(() => {
        // this.onSearchData();
        toast.info('Cập nhật dữ liệu thành công', {
          autoClose: TIME_SHOW_ALERT_MESS,
          containerId: 'reportNotificationToast'
        });
      })
      .catch((err) => {
        toast.error('Cập nhật dữ liệu thất bại', {
          autoClose: TIME_SHOW_ALERT_MESS,
          containerId: 'reportNotificationToast'
        });
      });
  };

  onLockFunds = (report) => {
    const payload = {
      Id: report.Id,
      FromTable: 1,
      LockedFunds: true
    };
    this.props
      .actionUpdateLockFundsAccounting(payload, {})
      .then(() => {
        this.props.fetchAdvanceReports(this.state.reportUrl, this.state.searchAccounting);
      })
      .catch((err) =>
        toast.error(this.props.alertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        })
      );
  };

  submitCreateFunds = (payload) => {
    const CHI_TAM_UNG_MODE = 1;
    payload = {
      ...payload,
      AccountantId: null,
      ReceiverId: typeof payload.ReceiverId === 'object' ? payload.ReceiverId?.value : payload.ReceiverId,
      TotalMoney: payload.TotalMoney
        ? payload.Mode === 1 || payload.Mode.value === 1
          ? numberOf(payload.TotalMoney) > 0
            ? numberOf(payload.TotalMoney)
            : 0 - numberOf(payload.TotalMoney)
          : numberOf(payload.TotalMoney) < 0
          ? numberOf(payload.TotalMoney)
          : 0 - numberOf(payload.TotalMoney)
        : null,
      DateImport: this.state.modalStatus === 'create' ? moment().format() : payload.DateImport,
      ModifiedDate: moment().format(),
      OrderDate: null
    };
    let actionSubmit = '';
    if (this.state.modalStatus === 'create') {
      actionSubmit = this.props.createAccounting(payload);
    } else {
      actionSubmit = this.props.updateAccounting(payload);
    }
    actionSubmit
      .then((res) => {
        if (payload.Mode === CHI_TAM_UNG_MODE) {
          this.onLockFunds(res?.value?.data?.data[0]);
        } else {
          this.props.fetchAdvanceReports(this.state.reportUrl, this.state.searchAccounting);
        }
        this.setFundsReport([]);
        this.handleCloseModalReport();
        toast.info(this.props.alertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
      })
      .catch((err) => {
        toast.error(this.props.alertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  };

  renderHeaderTable = () => {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.showReportForm}
                toggle={() => this.handleOpenModalReport('create')}
                className={'modal-primary modal-lg '}
              >
                <ModalHeader toggle={() => this.handleOpenModalReport('create')}>
                  {this.state.modalStatus === 'create' ? TITLE_CREATE_FORM : TITLE_EDIT_FORM}
                </ModalHeader>
                <ModalBody>
                  {this.state.activeTab === REPORT_TAB ? (
                    <AdvanceReportForm
                      modalStatus={this.state.modalStatus}
                      defaultValue={this.state.modalData}
                      handleCloseModal={() => this.handleCloseModalReport()}
                      onHandleSubmit={(payload, type) => this.onHandleSubmit(payload, type)}
                    />
                  ) : this.state.activeTab === ADVANCE_TAB ? (
                    <AdvancePaymentForm
                      modalStatus={this.state.modalStatus}
                      defaultValue={this.state.modalData}
                      handleCloseModal={() => this.handleCloseModalReport()}
                      onHandleSubmit={(payload, type) => this.submitCreatePayment(payload, type)}
                    />
                  ) : (
                    <FundsForm
                      modalStatus={this.state.modalStatus}
                      defaultValue={this.state.modalData}
                      handleCloseModal={() => this.handleCloseModalReport()}
                      onHandleSubmit={(payload) => this.submitCreateFunds(payload)}
                    />
                  )}
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  };

  handleOnChangePage = (currentPage) => {
    if (this.state.activeTab === ADVANCE_TAB) {
      this.onSearchData();
    }
    this.setState({ currentPage });
    if (this?.reportForm?.current) {
      this.reportForm.current.triggerTableChangePage(currentPage);
    }
  };

  caculateBeLeft = () => {
    const { searchAccounting } = this.state;
    const monthYear = moment(searchAccounting.monthYear).format('YYYY-MM');

    this.props
      .recalculateAdvanceMoney(monthYear)
      .then(() => {
        this.props
          .recalculateAdvanceMoney(monthYear)
          .then(() => {
            this.props
              .recalculateAdvanceMoney(monthYear)
              .then(() => {
                toast.info('Tính tồn thành công');
              })
              .catch(() => {
                toast.error('Tính tồn thất bại');
              });
          })
          .catch(() => {
            toast.error('Tính tồn thất bại');
          });
      })
      .catch(() => {
        toast.error('Tính tồn thất bại');
      });
  };

  renderSearchForm = () => {
    const cardBorderStyle = this.state.showSearch
      ? {
          border: '1px solid #c8ced3',
          borderRadius: 5
        }
      : {
          borderTop: '1px solid #c8ced3',
          borderLeft: 'none',
          borderRight: 'none',
          borderBottom: 'none',
          borderRadius: 0
        };
    let listCustomerService =
      Array.isArray(this.state.listCustomerService) && this.state.listCustomerService
        ? this.state.listCustomerService.map((el) => {
            return {
              value: el.Id,
              label: el.FirstName && el.LastName ? `${el.FirstName} ${el.LastName}` : ''
            };
          })
        : [];
    let listAccountant =
      Array.isArray(this.state.listAccountant) && this.state.listAccountant
        ? this.state.listAccountant.map((el) => {
            return {
              value: el.Id,
              label: el.FirstName && el.LastName ? `${el.FirstName} ${el.LastName}` : ''
            };
          })
        : [];
    const notHaveEmployee = !this.state.employeeForPayment || !this.state.accountantForPayment;
    const invalid = this.state.listSelection.some((item) => !item.DateImport);
    const isAccountants = !listAccountant.some((acc) => acc.value === +this.props[EMPLOYEE_INFO_ID]);
    let disabled = false;
    let disabledFund = false;
    let disabledAvancePayment = false;
    let disabledAvanceReport = false;
    (this.props.AdvanceReportPermission ?? []).forEach((item) => {
      if (ADVANCE_PAYMENT.includes(item?.Id) || PEMISSION_ADVANCE_PAYMENT.includes(item?.Id)) {
        disabled = true;
      }
      if (FUND_MANAGEMENT.includes(item?.Id)) {
        disabledFund = true;
      }
      if (PEMISSION_ADVANCE_PAYMENT.includes(item?.Id)) {
        disabledAvancePayment = true;
      }
      if (ADVANCE_REPORT.includes(item?.Id)) {
        disabledAvanceReport = true;
      }
    });
    return (
      <>
        <Row>
          {this.state.activeTab === REPORT_TAB ? (
            <>
              <Col lg={3} md={3} sm={12} className="mb-1">
                <InputGroup>
                  <InputGroupAddon addonType="prepend">
                    <InputGroupText>
                      <i className="fa fa-calendar"></i>
                    </InputGroupText>
                  </InputGroupAddon>
                  <Input
                    type="month"
                    value={this.state?.searchReports?.monthYear}
                    max={moment().format('YYYY-MM')}
                    onChange={(value) => this.handleOnMonthChange(value)}
                  />
                </InputGroup>
              </Col>
              <Col lg={3} md={6} sm={12} className="mb-1">
                <Input
                  id="Employee"
                  placeholder={'Tìm người nhận/người giao'}
                  onChange={(value) => {
                    value.persist();
                    this.onChangeReceiver(value);
                  }}
                  defaultValue={this.state.searchReports?.Employee}
                  isClearable
                />
              </Col>
              {/* <Col style={{ textAlign: 'right' }}>
                <Button color="success" onClick={() => this.handleOpenModalReport('create')}>
                  <i className="fa fa-plus" /> Thêm mới
                </Button>
              </Col> */}
            </>
          ) : this.state.activeTab === ADVANCE_TAB ? (
            <>
              <Col lg={2} md={6} sm={12} className="mb-1">
                <InputGroup>
                  <InputGroupAddon addonType="prepend">
                    <InputGroupText>
                      <i className="fa fa-calendar"></i>
                    </InputGroupText>
                  </InputGroupAddon>
                  <Input
                    type="month"
                    onChange={(value) => this.handleOnMonthChange(value)}
                    value={this.state?.searchPayment?.monthYear}
                  />
                </InputGroup>
              </Col>
              <h6 style={{ lineHeight: 3 }}>OPS</h6>
              <Col lg={2} md={6} sm={12} className="mb-1">
                <Select
                  id="paymentSelect"
                  placeholder={'Chọn người giao'}
                  options={listCustomerService}
                  onChange={(value) => {
                    this.onChangeAccountant(value);
                  }}
                  value={this.state.accountantForPayment}
                  isClearable
                />
              </Col>
              <h6 style={{ lineHeight: 3 }}>CUS</h6>
              <Col lg={2} md={6} sm={12} className="mb-1">
                <Select
                  id="accountantSelect"
                  placeholder={'Chọn người nhận'}
                  options={listAccountant}
                  onChange={(value) => {
                    this.onChangeEmployee(value);
                  }}
                  value={this.state.employeeSearchPayment}
                  isClearable
                  // isDisabled={true}
                />
              </Col>
              {/* <Col>
                <InputGroup style={{ justifyContent: 'flex-end' }}>
                  <InputGroupAddon addonType="append" className="mr-0">
                    <Button
                      color="success"
                      onClick={(e) => this.onSavePayment(e)}
                      disabled={notHaveEmployee || invalid}
                    >
                      <i className="fa fa-save" /> Lưu
                    </Button>
                  </InputGroupAddon>
                  <InputGroupAddon addonType="append" className="mr-0">
                    <Button color="success" onClick={() => this.handleOpenModalReport('create')}>
                      <i className="fa fa-plus" /> Thêm mới
                    </Button>
                  </InputGroupAddon>
                </InputGroup>
              </Col> */}
            </>
          ) : (
            <>
              <Col lg={6} md={6} sm={12} className="mb-1">
                <Row>
                  <Col lg={6} md={6} sm={12}>
                    <InputGroup>
                      <InputGroupAddon addonType="prepend">
                        <InputGroupText>
                          <i className="fa fa-calendar"></i>
                        </InputGroupText>
                      </InputGroupAddon>
                      <Input
                        type="month"
                        value={this.state?.searchAccounting?.monthYear}
                        max={moment().format('YYYY-MM')}
                        onChange={(value) => this.handleOnMonthChange(value)}
                      />
                    </InputGroup>
                  </Col>
                </Row>
              </Col>
              {/* <Col style={{ textAlign: 'right' }}>
                <Button color="success" onClick={() => this.handleOpenModalReport('create')}>
                  <i className="fa fa-plus" /> Thêm mới
                </Button>
              </Col> */}
            </>
          )}
          <Col className="mb-1">
            <InputGroup className={headerPaging}>
              {this.state.activeTab === ADVANCE_TAB ? (
                <InputGroupAddon addonType="append" className="mr-0">
                  <Button
                    className='btn-primary mr-2'
                    onClick={(e) => this.onSavePayment(e)}
                    disabled={notHaveEmployee || invalid || this.state.listSelection.length === 0}
                  >
                    <i className="fa fa-save" /> Lưu
                  </Button>
                </InputGroupAddon>
              ) : null}

              {this.state.activeTab === FUNDS_TAB ? (
                <InputGroupAddon addonType="append" className="mr-2">
                  <Button disabled={!disabledFund} className='btn-primary' onClick={this.caculateBeLeft}>
                    <i className="fa fa-save" /> Tính tồn lại
                  </Button>
                </InputGroupAddon>
              ) : null}

              <Button
                // disabled={
                //   (!disabledFund && this.state.activeTab === FUNDS_TAB) ||
                //   (!disabledAvancePayment && this.state.activeTab === ADVANCE_TAB) ||
                //   (!disabledAvanceReport && this.state.activeTab === REPORT_TAB)
                // }
                className='btn-primary'
                onClick={() => this.handleOpenModalReport('create')}
              >
                <i className="fa fa-plus" /> Thêm mới
              </Button>
            </InputGroup>
          </Col>
        </Row>
      </>
    );
  };

  renderPagination() {
    //paging start
    const preprocessingReports =
      this.state.screenName === 'FundsManagement' ? this.props.reports.AdvanceMoney : this.props.reports;
    const reportsWithAdditionalData = Array.isArray(preprocessingReports) ? preprocessingReports : [];

    let advanceReportsData = [];
    if (this.state.screenName === 'FundsManagement') {
      advanceReportsData = this.props.reports?.AdvanceMoney ? this.props.reports.AdvanceMoney : [];
    } else {
      advanceReportsData =
        this.state.screenName === 'AdvanceReport' ? preprocessingReports[0] : reportsWithAdditionalData;
    }
    const pagination = {
      onChange: (e) => this.handleOnChangePage(e),
      pageNo: this.state.currentPage,
      pageSize: 50,
      totalRecord: advanceReportsData?.length
    };
    //paging end
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className="header-table-actions-and-paging">
            <CustomizePaginationNew {...pagination} />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  async changeActiveTab(activeTabId) {
    await this.setState({
      ...TAB_INFO[activeTabId],
      activeTab: activeTabId,
      reportUrl: TAB_INFO[activeTabId].url
      // searchReports: {
      //   receiverId: this.state.searchReports?.receiverId ? this.state.searchReports.receiverId : '',
      //   monthYear: this.state.searchReports?.monthYear ? this.state.searchReports.monthYear : '',
      //   content: ''
      // },
      // searchPayment: {
      //   monthYear: this.state.searchPayment?.monthYear ? this.state.searchPayment.monthYear : '',
      //   content: '',
      //   consignmentId: '',
      //   page: 1,
      //   pageSize: 50
      // },
      // searchAccounting: {
      //   monthYear: this.state.searchAccounting?.monthYear ? this.state.searchAccounting.monthYear : '',
      //   content: '',
      //   receiverId: this.state.searchAccounting?.receiverId ? this.state.searchAccounting.receiverId : ''
      // }
    });
    let searchParams = {};
    switch (activeTabId) {
      case 0:
        searchParams = this.state.searchReports;
        break;
      case 1:
        searchParams = this.state.searchPayment;
        break;
      case 2:
        searchParams = this.state.searchAccounting;
        break;

      default:
        break;
    }
    this.props.fetchSetupDialogColumns(TAB_INFO[activeTabId].screenName);
    this.props.fetchAdvanceReports(TAB_INFO[activeTabId].url, searchParams);
  }

  getPermissionTab() {
    const { TAB } = this.state;
    // const AdvanceReportPermission = this.props.AdvanceReportPermission.map((item) => item.Id);
    const PermissionTab = [];
    TAB.forEach((item) => {
      if (item.Permission === PERMISSION_ADVANCE) {
        PermissionTab.push(item);
        return;
      }
      let permission = false;
      item.Permission.forEach((Id) => {
        // if (AdvanceReportPermission.includes(Id)) {
          permission = true;
        // }
      });
      if (permission) {
        PermissionTab.push(item);
      }
    });
    return PermissionTab;
  }

  renderNav = () => {
    const PermissionTab = this.getPermissionTab();
    return (
      <Nav tabs>
        {PermissionTab.map((item, index) => {
          return (
            <NavItem key={index}>
              <NavLink
                style={{ cursor: 'pointer' }}
                active={this.state.activeTab === item.Id}
                disabled={this.state.activeTab === item.Id}
                onClick={() => {
                  this.changeActiveTab(item.Id);
                }}
              >
                {item.screenTitle}
              </NavLink>
            </NavItem>
          );
        })}
      </Nav>
    );

    // return (
    //   <Nav tabs>
    //     <NavItem>
    //       <NavLink
    //         style={{ cursor: 'pointer' }}
    //         active={this.state.activeTab === FUNDS_TAB}
    //         disabled
    //         onClick={() => {
    //           this.changeActiveTab(FUNDS_TAB);
    //         }}
    //       >
    //         Quản lý quỹ
    //       </NavLink>
    //     </NavItem>
    //     <NavItem>
    //       <NavLink
    //         style={{ cursor: 'pointer' }}
    //         active={this.state.activeTab === REPORT_TAB}
    //         onClick={() => {
    //           this.changeActiveTab(REPORT_TAB);
    //         }}
    //       >
    //         Quản lý tạm ứng
    //       </NavLink>
    //     </NavItem>
    //     <NavItem>
    //       <NavLink
    //         style={{ cursor: 'pointer' }}
    //         active={this.state.activeTab === ADVANCE_TAB}
    //         onClick={() => {
    //           this.changeActiveTab(ADVANCE_TAB);
    //         }}
    //       >
    //         Thanh toán
    //       </NavLink>
    //     </NavItem>
    //   </Nav>
    // );
  };

  setSearchParamsAndSearch = (data) => {
    let search = {};
    switch (this.state.activeTab) {
      case FUNDS_TAB:
        search = {
          ...this.state.searchAccounting,
          receiver: getValue(data.Receiver),
          content: data.Content,
          date: data.Date,
          CustomerName: data.CustomerName ?? null,
          consignmentCode: data.ConsigmentCode ?? null,
          CreatedBy: data.CreatedBy ?? null,
          ModifiedBy: data.ModifiedBy ?? null
        };
        this.setState({
          searchAccounting: search,
          fundsReports: []
        });
        break;
      case REPORT_TAB:
        search = {
          ...this.state.searchReports,
          receiver: data.ReceivedName ?? null,
          consigmentCode: data.ConsignmentCode ?? null,
          currentMoney: data.ResidualMoney ?? null,
          Content: data.FeeName ?? null,
          ContSerialNo: data.ContSerialNo ?? null,
          OrderNum: data.OrderNum ?? null,
          SettlementDate: data.SettlementDate ?? null,
          Accountant: data.Accountant ?? null,
          DateImport: data.Date ?? null,
          OrderDate: data.DeliveryDate ?? null,
          ModifiedDate: data.ModifiedDate ?? null,
          ModifiedBy: data.ModifiedBy ?? null,
          CustomsDeclarationNo: data.ConsignmentCustomsDeclarationNo ?? null,
          ConsignmentNote: data.ConsignmentNote ?? null,
          CustomerName: data.ConsignmentCustomerName ?? data.CustomerName ?? null
        };
        this.setState({
          searchReports: search
        });
        break;
      case ADVANCE_TAB:
        search = {
          ...this.state.searchPayment,
          content: data.FeeName,
          consignmentCode: data.ConsignmentCodePayment ?? '',
          contSerialNo: data.ContSerialNo ?? '',
          orderNum: data.OrderNum ?? '',
          accountantId: getValue(data.Accountant),
          note: data.Note ?? '',
          BillBookingNo: data.BillBookingNo,
          CreatedBy: data.CreatedBy,
          ModifiedBy: data.ModifiedBy,
          CustomsDeclarationNo: data.ConsignmentCustomsDeclarationNo,
          ModifiedDate: data.ModifiedDate,
          CreatedDate: data.CreatedDate,
          // CustomsDeclarationNo: data.ConsignmentCustomsDeclarationNo ?? null,
          ConsignmentNote: data.ConsignmentNote ?? null,
          CustomerName: data.ConsignmentCustomerName ?? data.CustomerName ?? null,
          consigmentCode: data.ConsignmentCode ?? null
        };
        this.setState({
          searchPayment: search,
          currentPage: 1
        });
        break;
      default:
        break;
    }
    this.onSearchData(search);
  };

  getFilterBy = () => {
    let filterBy = {};
    switch (this.state.activeTab) {
      case FUNDS_TAB:
        filterBy = {
          AdvanceDate: 'date',
          Date: 'date',
          ConsignmentCode: 'input',
          Content: 'input',
          Spender: 'input',
          Receiver: 'input',
          ConsigmentCode: 'input',
          CustomerName: 'input',
          CreatedBy: 'input',
          ModifiedBy: 'input'
        };
        break;
      case REPORT_TAB:
        filterBy = {
          ConsignmentCode: 'input',
          ReceivedName: 'input',
          ResidualMoney: 'input',
          FeeName: 'input',
          ContSerialNo: 'input',
          OrderNum: 'input',
          SettlementDate: 'date',
          Accountant: 'input',
          Date: 'date',
          DeliveryDate: 'date',
          ModifiedDate: 'date',
          ConsignmentCustomsDeclarationNo: 'input',
          ConsignmentNote: 'input',
          ConsignmentCustomerName: 'input',
          ModifiedBy: 'input'
        };
        break;
      case ADVANCE_TAB:
        {
          let listCustomerService =
            Array.isArray(this.state.listCustomerService) && this.state.listCustomerService
              ? this.state.listCustomerService.map((el) => {
                  return {
                    value: el.Id,
                    label: el.FirstName && el.LastName ? `${el.FirstName} ${el.LastName}` : ''
                  };
                })
              : [];
          filterBy = {
            ContSerialNo: 'input',
            ConsignmentCodePayment: 'input',
            FeeName: 'input',
            OrderNum: 'input',
            Accountant: { options: listCustomerService, isNotMulti: true },
            Note: 'input',
            BillBookingNo: 'input',
            CreatedBy: 'input',
            ModifiedBy: 'input',
            ModifiedDate: 'date',
            CreatedDate: 'date',
            ConsignmentCustomsDeclarationNo: 'input',
            ConsignmentNote: 'input',
            ConsignmentCustomerName: 'input',
            ConsigmentCode: 'input',
            CustomerName: 'input'
          };
        }
        break;
      default:
        break;
    }
    filterBy = {
      ...filterBy,
      onSearch: this.setSearchParamsAndSearch
    };
    return filterBy;
  };

  setFundsReport = (reports) => {
    this.setState({
      fundsReports: reports
    });
  };

  render() {
    const searchDate =
      this.state.activeTab === 0 ? this.state.searchReports.monthYear : this.state.searchPayment.monthYear;
    const searchParams = this.state.activeTab === 0 ? this.state.searchReports : this.state.searchPayment;
    const filterBy = this.getFilterBy();
    return (
      <Fragment>
        <ToastContainer containerId={'reportNotificationToast'} position={toast.POSITION.TOP_CENTER} />
        {this.renderHeaderTable()}

        <ReportForm
          ref={this.reportForm}
          {...TAB_INFO[this.state.activeTab]}
          exportTitle={`${TAB_INFO[this.state.activeTab]?.screenTitle} ${searchDate}`}
          reportUrl={this.state.reportUrl}
          searchUrl={this.state.searchUrl}
          reportTitle={`${TAB_INFO[this.state.activeTab]?.screenTitle} ${searchDate}`}
          isAdvance={true}
          title={`${TAB_INFO[this.state.activeTab]?.screenTitle}`}
          tableTitle={`${this.state.tableTitle} ${searchDate}`}
          customNav={{ render: this.renderNav }}
          activeTab={this.state.activeTab}
          isEmployee={this.state.employeeForPayment && this.state.accountantForPayment}
          sumSelectedPayment={this.state.sumSelectedPayment}
          listSelection={this.state.listSelection}
          customSearch={{
            render: this.renderSearchForm,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching
          }}
          // mapReport={{
          //   TruckingFee: formatNumberToReadableString
          // }}
          searchParams={this.state.searchReports}
          searchPayment={this.state.searchPayment}
          searchAccounting={this.state.searchAccounting}
          advanceFunction={{
            onClickDeleteAdvance: this.onClickDeleteAdvance,
            onEditAdvance: this.onEditAdvance,
            onChangeCheckbox: this.onChangeCheckbox,
            onChangeAmount: this.onChangeAmount,
            onChangePrice: this.onChangePrice,
            onChangeUnit: this.onChangeUnit,
            onUpdateOrderNum: this.onUpdateOrderNum,
            onUpdateNote: this.onUpdateNote,
            onChangeDateBill: this.onChangeDateBill,
            onSearchData: this.onSearchData
          }}
          customSettings={settings}
          filterBy={filterBy}
          currentPage={this.state.currentPage}
          aggregations={this.props.screenName === ADVANCE_TAB ? ['TotalMoney'] : []}
          AdvanceReportPermission={this.props.AdvanceReportPermission}
          fundsReports={this.state.fundsReports}
          setFundsReport={this.setFundsReport}
          usersDetail={this.props.usersDetail}
          renderPagination={this.renderPagination()}
        />
      </Fragment>
    );
  }
}

const mapStateToProps = (state) => ({
  ...state.advanceManagementStore,
  ...state.reportStore,
  employees: state.employeesReducer.listAll,
  alertMessage: state.advanceManagementStore.alertMessage,
  users: state.groupStore.users,
  employeeInfoId: state.authStore.employeeInfoId,
  accountant: state.employeesReducer.accountant,
  usersDetail: state?.userStore?.usersDetail,
  [EMPLOYEE_INFO_ID]: state.authStore[EMPLOYEE_INFO_ID]
});

const mapDispatchToProps = (dispatch) => {
  return {
    fetchSetupDialogColumns: (screenName) => dispatch(fetchSetupDialogColumns(screenName)),
    getAllEmployees: () => dispatch(getAll()),
    fetchAdvanceReports: (reportUrl, searchParams) => dispatch(fetchAdvanceReports(reportUrl, searchParams)),
    deleteReport: (id) => dispatch(actionDeleteReport(id)),
    deletePayment: (id) => dispatch(actionDeletePayment(id)),
    createAdvance: (payload) => dispatch(createAdvance(payload)),
    updateAdvance: (payload) => dispatch(updateAdvance(payload)),
    confirmPayment: (listPayment) => dispatch(actionConfirmPayment(listPayment)),
    changeAmountPayment: (value, item) => dispatch(actionChangeAmountPayment(value, item)),
    changePricePayment: (value, item) => dispatch(actionChangePricePayment(value, item)),
    createPayment: (payload) => dispatch(actionCreatePayment(payload)),
    updatePayment: (payload) => dispatch(actionUpdatePayment(payload)),
    createAccounting: (payload) => dispatch(actionCreateAccounting(payload)),
    updateAccounting: (payload) => dispatch(actionUpdateAccounting(payload)),
    deleteAccounting: (payload) => dispatch(actionDeleteAccounting(payload)),
    getEmployeesByPosition: (positionId) => dispatch(getEmployeesByPosition(positionId)),
    GetAdvanceReportPermission: (positionId) => dispatch(actionGetAdvanceReportPermission(positionId)),
    actionUpdateOrderNum: (value, id) => dispatch(actionUpdateOrderNum(value, id)),
    actionUpdateNote: (value, id) => dispatch(actionUpdateNote(value, id)),
    actionUpdateSettlementOfOrder: (value, id) => dispatch(actionUpdateSettlementOfOrder(id)),
    recalculateAdvanceMoney: (param) => dispatch(recalculateAdvanceMoney(param)),
    changeRecordFollowField: (value, index, fieldName) =>
      dispatch(actionchangeRecordFollowField(value, index, fieldName)),
    change: (form, field, value) => dispatch(change(form, field, value)),
    actionUpdateLockFundsAccounting: (payload, query) => dispatch(actionUpdateLockFundsAccounting(payload, query)),
    getDetailUser: (Id) => dispatch(getDetailUser(Id))
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(AdvanceManagement);
