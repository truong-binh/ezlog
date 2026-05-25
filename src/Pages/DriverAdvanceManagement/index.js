import React, { Fragment } from 'react';
import { DateRangePicker } from 'react-dates';
import { connect } from 'react-redux';
import Select, { createFilter } from 'react-select';
import { toast, ToastContainer } from 'react-toastify';
import 'moment/locale/vi';
import {
  Button,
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
import { isObject } from 'reactstrap/lib/utils';
import { fetchSetupDialogColumns } from 'actions';
import {
  actionConfirmDriverPayment,
  actionCreateDriverPayment,
  actionDeleteDriverPayment,
  actionDeleteDriverReport,
  actionUpdateDriverPayment,
  createDriverAdvance,
  updateDriverAdvance
} from 'actions/driverAdvanceManagement';
import { getAll, getEmployeesByPosition } from 'actions/employees';
import {
  actionChangePriceDriverPayment,
  actionChangePricePayment,
  actionUpdateNote,
  actionUpdateOrderNum,
  fetchAdvanceReports
} from 'actions/ReportAction';
import { convertToNumber } from 'commons/formatedNumber';
import { numberOf } from 'commons/MathUtils';
import { getValue, normalizeToOptions } from 'commons/SelectUtils';
import { composeDriverName } from 'commons/utils';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import { headerPaging } from 'const/styleConstant';
import moment from 'moment';
import { change } from 'redux-form';
import CustomizePaginationNew from 'views/CustomizePaginationNew';

import AdvancePaymentForm from './form/editPayment';
import AdvanceReportForm from './form/editReport';
import ReportForm from './form/index';

import 'react-dates/initialize';
import 'react-dates/lib/css/_datepicker.css';
import 'react-toastify/dist/ReactToastify.css';
import './form/react_dates_overrides.css';
import './form/style.css';
import { PlusOutlined, SaveOutlined } from '@ant-design/icons';

const TITLE_CREATE_FORM = 'Thêm mới';
const TITLE_EDIT_FORM = 'Cập nhật dữ liệu';
const REPORT_TAB = 0;
const ADVANCE_TAB = 1;
const TAB_INFO = [
  {
    screenName: 'DriverAdvanceReport',
    screenTitle: 'Quản lý tạm ứng',
    url: '/AdvanceMoneyForDriver/getReportByMonth'
  },
  {
    screenName: 'DriverAdvancePayment',
    screenTitle: 'Thanh toán',
    url: '/AdvanceMoneyForDriver/getAdvancePayment'
  }
];

const settings = {
  all: { disableMoving: true },
  STT: {
    disableBtnCheckbox: true
  },
  Date: {
    disableBtnCheckbox: true
  },
  PlateNo: {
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
  }
};

class DriverAdvanceManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      activeTab: REPORT_TAB,
      showSearch: true,
      showReportForm: false,
      showPaymentForm: false,
      reportUrl: '/AdvanceMoneyForDriver/getReportByMonth',
      searchUrl: '/AdvanceMoneyForDriver/search',
      modalStatus: '',
      modalData: {},
      searchReports: {
        monthYear: moment().format('YYYY-MM'),
        content: '',
        receiverId: ''
      },
      searchPayment: {
        fromDate: moment().format('YYYY-MM-DD'),
        toDate: moment().format('YYYY-MM-DD'),
        filterContent: ''
      },
      listSelection: [],
      accountantForPayment: '',
      listForSummary: [],
      sumSelectedPayment: 0,
      employeeSearchAdvance: '',
      listCustomerService: '',
      fromDate: moment(),
      toDate: moment(),
      employeeForPayment: '',
      currentPage: 1
    };
    this.reportForm = React.createRef();
  }

  componentDidMount() {
        moment.locale('vi');
    this.props.getAllEmployees();
  }

  handleOnMonthChange = (event) => {
    const value = event.target.value;
    const searchReports = {
      ...this.state.searchReports,
      monthYear: moment(value).format('YYYY-MM')
    };
    this.setState({ searchReports });
    this.onSearchData(searchReports);
  };

  onChangeEmployee = (value) => {
    this.setState({
      searchReports: {
        monthYear: this.state.searchReports?.monthYear ? this.state.searchReports.monthYear : '',
        content: this.state.searchReports?.content ? this.state.searchReports.content : '',
        receiverId: value?.value ? value.value : ''
      },
      employeeSearchAdvance: value ? value : ''
    });
  };

  onChangeAccountant = (value) => {
    this.setState({
      accountantForPayment: value ? value : '',
      employeeForPayment: value?.value ? value.value : ''
    });
  };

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
            filterContent: value
          }
        });
        break;
      default:
        break;
    }
  };

  onChangePrice = (e, item, index) => {
    const value = e.target.textContent ? convertToNumber(e.target.textContent) : 0;
    const changing = item.InsideData
      ? this.props.changePricePayment(value, item)
      : this.props.changePriceDriverPayment(value, item);
    const reportSubmit = this.props.reports[index];
    const id = item.Id;
    const checkItem = this.state.listSelection.some((item) => item.Id === id);
    if (value !== item.Price) {
      const report = {
        ...reportSubmit,
        Price: value,
        TotalMoney: item.Amount * value,
        Amount: item.Amount,
        ModifiedDate: moment().format()
      };
      if (checkItem) {
        const listSelection = this.state.listSelection;
        const index = listSelection.findIndex((item) => item.Id === id);
        listSelection[index].Price = value;
        const Amount = listSelection[index].Amount ? listSelection[index].Amount : 0;
        listSelection[index].TotalMoney = value * Amount;

        this.setState({
          listSelection: listSelection
        });
      } else {
        this.state.listSelection.push(report);
      }
      this.props
        .updatePayment(report)
        .then((res) => {
          toast.info(this.props.alertMessage, {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS
          });
        })
        .catch((error) => {
          toast.error(this.props.alertMessage, {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS
          });
        });
    }
  };

  onChangeCheckbox = (e, item, type, event) => {
    const checkItem = this.state.listSelection.some((item) => item.Id === e);
    const report = {
      ...item,
      IsOrderDate: type === 'IsLicense' ? !item.IsOrderDate : item.IsOrderDate,
      PaymentStatus: type === 'Selection' ? !item.PaymentStatus : item.PaymentStatus
    };
    if (checkItem) {
      if (!event.target.checked && type === 'Selection') {
        const removedArray = this.state.listSelection.filter((item) => item.Id !== e);
        this.setState({
          listSelection: removedArray
        });
      } else {
        const index = this.state.listSelection.findIndex((item) => item.Id === e);
        const listSelection = this.state.listSelection;
        listSelection[index].PaymentStatus =
          type === 'Selection' ? !listSelection[index].PaymentStatus : listSelection[index].PaymentStatus;
        listSelection[index].IsOrderDate =
          type === 'IsLicense' ? !listSelection[index].IsOrderDate : listSelection[index].IsOrderDate;
        listSelection[index].OrderDate =
          type === 'IsLicense' && listSelection[index].IsOrderDate ? moment().format() : null;
        this.setState({
          listSelection: listSelection
        });
      }
    } else {
      this.state.listSelection.push(report);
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

  extractSearchParams(search) {
    const searchParams = {
      monthYear: this.state?.searchReports?.month ? moment(this.state.searchReports.month).format('yyyy-mm') : ''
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
      case 0:
        searchParams = search ?? this.state.searchReports;
        break;
      case 1:
        searchParams = search ?? this.state.searchPayment;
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
    const listSelection = this.state.listSelection.map((item) => {
      return {
        ...item,
        ReceiverId: this.state.accountantForPayment?.value ? this.state.accountantForPayment?.value : null,
        DateReport: moment().format(),
        OriginalMoney: item.TotalMoney ? item.TotalMoney : null
      };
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
      searchPayment: { ...this.state.searchPayment }
    });
  };

  onClickDeleteAdvance = (id) => {
    const searchParams = this.state.activeTab === 0 ? this.state.searchReports : this.state.searchPayment;
    let deleteAdvance = this.state.activeTab === 0 ? this.props.deleteReport(id) : this.props.deletePayment(id);
    return deleteAdvance
      .then((res) => {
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

  onEditAdvance = (item) => {
    item.OrderDate = item.OrderDate ? moment(item.OrderDate).format() : '';
    this.setState({ showReportForm: !this.state.showReportForm, modalStatus: 'edit', modalData: item });
  };

  onHandleSubmit = (payload) => {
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
      TravelType: isObject(payload.TravelType) ? payload.TravelType.value : payload.TravelType,
      AccountantId: typeof payload.AccountantId === 'object' ? payload.AccountantId?.value : payload.AccountantId,
      OrderDate: payload.OrderDate ? payload.OrderDate : null,
      AdvanceDate: payload.AdvanceDate ? payload.AdvanceDate : null,
      DifferingMoney: moment().isAfter(payload.DateImport, 'day')
        ? numberOf(payload.TotalMoney) - payload.OriginalMoney
        : 0,
      OriginalMoney: moment().isAfter(payload.DateImport, 'day')
        ? payload.OriginalMoney
        : payload.TotalMoney
        ? convertToNumber(payload.TotalMoney)
        : null,
      TotalMoney: payload.TotalMoney ? numberOf(payload.TotalMoney) : null,
      Note: payload.Description ?? ''
    };
    let actionSubmit = '';
    if (this.state.modalStatus === 'create') {
      actionSubmit = this.props.createAdvance(payload);
    } else {
      if (payload.IsPaymentTask) {
        actionSubmit = this.props.updatePayment(payload);
      } else {
        actionSubmit = this.props.updateAdvance(payload);
      }
    }
    const searchParams = this.state.activeTab === 0 ? this.state.searchReports : this.state.searchPayment;
    actionSubmit
      .then((res) => {
        this.handleCloseModalReport();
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

  submitCreatePayment = (payload) => {
    const data = {
      ...payload,
      TractorTrailerId: getValue(payload.TractorTrailerId),
      UnitId: typeof payload.UnitId === 'object' ? payload.UnitId?.Id : payload.UnitId,
      Amount: payload.Amount ? convertToNumber(payload.Amount) : null,
      Price: payload.Price ? convertToNumber(payload.Price) : null,
      FeeCategoryId: payload.TypeId ? payload.TypeId.value : null,
      DateImport: this.state.modalStatus === 'create' ? moment().format() : payload.DateImport,
      ModifiedDate: moment().format(),
      ReceiverId: typeof payload.ReceiverId === 'object' ? payload.ReceiverId?.value : payload.ReceiverId,
      OrderDate: payload.OrderDate ? payload.OrderDate : null,
      AdvanceDate: payload.AdvanceDate ? payload.AdvanceDate : null,
      Content: payload.Content ?? '',
      Note: payload.Description ?? '',
      Description: payload.Description ?? '',
      TotalMoney: payload.TotalMoney ? numberOf(payload.TotalMoney) : null,
      OrderNum: payload.OrderNum ? payload.OrderNum : null,
      PrePlateNo: payload.PrePlateNo ?? '',
      PlateNo: payload.PlateNo ?? '',
      TravelType: isObject(payload.TravelType) ? payload.TravelType.value : payload.TravelType,
      Abbr: null
    };
    let actionSubmit = '';
    if (this.state.modalStatus === 'create') {
      actionSubmit = this.props.createPayment(data);
    } else {
      actionSubmit = this.props.updatePayment(data);
    }
    const searchParams = this.state.activeTab === 0 ? this.state.searchReports : this.state.searchPayment;
    actionSubmit
      .then((res) => {
        if (!payload.isContinue) {
          this.handleCloseModalReport();
        } else {
          this.props.change('AdvancePaymentForm', 'Content', null);
          this.props.change('AdvancePaymentForm', 'Amount', 1);
          this.props.change('AdvancePaymentForm', 'Price', null);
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
    const reportSubmit = this.props.reports[index];
    if (value !== report.OrderNum) {
      const payload = {
        ...reportSubmit,
        OrderNum: value,
        Price: reportSubmit.Price ? convertToNumber(reportSubmit.Price) : null,
        ModifiedDate: moment().format(),
        BillNo: value,
        Amount: reportSubmit.Amount ? convertToNumber(reportSubmit.Amount) : null,
        TotalMoney: reportSubmit.TotalMoney ? numberOf(reportSubmit.TotalMoney) : null
      };
      this.props
        .updatePayment(payload)
        .then((res) => {
          toast.info(this.props.alertMessage, {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS
          });
        })
        .catch((error) => {
          toast.error(this.props.alertMessage, {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS
          });
        });
    }
  };

  onUpdateNote = (e, report, index) => {
    const value = e.target.textContent ? e.target.textContent : '';
    this.props.actionUpdateNote(value, report.Id);
    const reportSubmit = this.props.reports[index];
    if (value !== report.Description) {
      const payload = {
        ...reportSubmit,
        Note: value,
        Description: value,
        Price: reportSubmit.Price ? convertToNumber(reportSubmit.Price) : null,
        ModifiedDate: moment().format(),
        Abbr: null,
        Amount: reportSubmit.Amount ? convertToNumber(reportSubmit.Amount) : null,
        TotalMoney: reportSubmit.TotalMoney ? numberOf(reportSubmit.TotalMoney) : null
      };
      this.props
        .updatePayment(payload)
        .then((res) => {
          toast.info(this.props.alertMessage, {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS
          });
        })
        .catch((error) => {
          toast.error(this.props.alertMessage, {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS
          });
        });
    }
  };

  onHandleDateChange = (startDate, endDate) => {
    const searchPayment = {
      ...this.state.searchPayment,
      fromDate: moment(startDate).format('yyyy-MM-DD'),
      toDate: moment(endDate).format('yyyy-MM-DD')
    };
    this.setState({
      searchPayment,
      fromDate: startDate,
      toDate: endDate
    });
    this.onSearchData(searchPayment);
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
                  {this.state.activeTab === 0 ? (
                    <AdvanceReportForm
                      modalStatus={this.state.modalStatus}
                      defaultValue={this.state.modalData}
                      handleCloseModal={() => this.handleCloseModalReport()}
                      onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
                    />
                  ) : (
                    <AdvancePaymentForm
                      modalStatus={this.state.modalStatus}
                      defaultValue={this.state.modalData}
                      handleCloseModal={() => this.handleCloseModalReport()}
                      onHandleSubmit={(payload) => this.submitCreatePayment(payload)}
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

  handleOnChangePage = (currentPage, pageSize) => {
    this.setState({ currentPage, pageSize });
    if (this?.reportForm?.current) {
      this.reportForm.current.triggerTableChangePage(currentPage, pageSize);
    }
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
      Array.isArray(this.props.employees) && this.props.employees
        ? this.props.employees.map((el) => {
            return {
              value: el.Id,
              label: el.FirstName && el.LastName ? `${el.FirstName} ${el.LastName}` : ''
            };
          })
        : [];
    return (
      <>
        <Row className="mb-3">
          {this.state.activeTab === 0 ? (
            <>
              <Col lg={4} md={6} sm={12}>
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
            </>
          ) : (
            <>
              <Col lg={3} md={6} sm={12}>
                <Select
                  id="paymentSelect"
                  placeholder={'Nhân viên'}
                  options={listCustomerService}
                  onChange={(value) => {
                    this.onChangeAccountant(value);
                  }}
                  value={this.state.accountantForPayment}
                  isClearable
                  filterOption={createFilter({ ignoreAccents: false })}
                />
              </Col>
              <Col lg={8} md={6} sm={12}>
                <InputGroup>
                  <InputGroupAddon addonType="prepend">
                    <InputGroupText>
                      <i className="fa fa-calendar"></i>
                    </InputGroupText>
                  </InputGroupAddon>
                  <DateRangePicker
                    startDate={this.state.fromDate}
                    startDatePlaceholderText="Từ ngày"
                    endDatePlaceholderText="Đến ngày"
                    startDateId="startDate"
                    endDate={this.state.toDate}
                    endDateId="endDate"
                    onDatesChange={({ startDate, endDate }) => this.onHandleDateChange(startDate, endDate)}
                    focusedInput={this.state.focusedInput}
                    onFocusChange={(focusedInput) => this.setState({ focusedInput })}
                    isOutsideRange={(day) => false}
                    displayFormat="DD/MM/YYYY"
                    enableOutsideDays
                    showClearDates
                  />
                </InputGroup>
              </Col>
            </>
          )}
        </Row>
      </>
    );
  };

  renderPagination() {
    const preprocessingReports = this.props.reports;
    const reportsWithAdditionalData = Array.isArray(preprocessingReports) ? preprocessingReports : [];
    let advanceReportsData = [];
    advanceReportsData =
      this.props.screenName === 'DriverAdvanceReport' ? preprocessingReports[0] : reportsWithAdditionalData;
    const pagination = {
      onChange: (page, pageSize) => this.handleOnChangePage(page, pageSize),
      onShowSizeChange: (page, pageSize) => this.handleOnChangePage(page, pageSize),
      pageNo: this.state.currentPage,
      pageSize: 50,
      totalRecord: advanceReportsData?.length
    };
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew {...pagination}/>
          </InputGroup>
        </Col>
      </Row>
    )
  }

  renderCustomHeader = () => {
     return (
      <>
        {this.state.activeTab !== 0 ? (
          <Button
            className="btn-primary"
            onClick={(e) => this.onSavePayment(e)}
            disabled={this.state?.listSelection?.length === 0 ? true : false}
          >
            <SaveOutlined/> Lưu
          </Button>
        ) : null}
        <Button className="btn-primary" onClick={() => this.handleOpenModalReport('create')}>
          <PlusOutlined/> Thêm mới
        </Button>
      </>
     )
  }

  async changeActiveTab(activeTabId) {
    await this.setState({
      activeTab: activeTabId,
      reportUrl: TAB_INFO[activeTabId].url,
      searchReports: {
        receiverId: this.state.searchReports?.receiverId ? this.state.searchReports.receiverId : '',
        monthYear: this.state.searchReports?.monthYear ? this.state.searchReports.monthYear : '',
        content: ''
      },
      searchPayment: {
        ...this.state.searchPayment,
        filterContent: ''
      }
    });
    let searchParams = {};
    switch (activeTabId) {
      case 0:
        searchParams = this.state.searchReports;
        break;
      case 1:
        searchParams = this.state.searchPayment;
        break;
      default:
        break;
    }
    this.props.fetchSetupDialogColumns(TAB_INFO[activeTabId].screenName);
    this.props.fetchAdvanceReports(TAB_INFO[activeTabId].url, searchParams);
  }

  renderNav = () => {
    return (
      <Nav tabs>
        <NavItem>
          <NavLink
            style={{ cursor: 'pointer' }}
            active={this.state.activeTab === REPORT_TAB}
            onClick={() => {
              this.changeActiveTab(REPORT_TAB);
            }}
          >
            Quản lý tạm ứng
          </NavLink>
        </NavItem>
        <NavItem>
          <NavLink
            style={{ cursor: 'pointer' }}
            active={this.state.activeTab === ADVANCE_TAB}
            onClick={() => {
              this.changeActiveTab(ADVANCE_TAB);
            }}
          >
            Thanh toán
          </NavLink>
        </NavItem>
      </Nav>
    );
  };

  setSearchParamsAndSearch = (data) => {
    switch (this.state.activeTab) {
      case REPORT_TAB:
        const searchReports = {
          ...this.state.searchReports,
          receiverId: getValue(data.ReceivedName),
          content: data.FeeName
        };
        this.setState({ searchReports });
        this.onSearchData(searchReports);
        break;
      case ADVANCE_TAB:
        const searchPayment = {
          ...this.state.searchPayment,
          PlateNo: data.PlateNo,
          filterContent: data.FeeName
        };
        this.setState({ searchPayment });
        this.onSearchData(searchPayment);
        break;
      default:
        break;
    }
  };

  getFilterBy = () => {
    switch (this.state.activeTab) {
      case REPORT_TAB:
        const listCustomerService = normalizeToOptions(this.props.employees, composeDriverName);
        return {
          ReceivedName: { options: listCustomerService, isNotMulti: true },
          FeeName: 'input',
          onSearch: this.setSearchParamsAndSearch
        };
      case ADVANCE_TAB:
        return {
          PlateNo: 'input',
          FeeName: 'input',
          onSearch: this.setSearchParamsAndSearch
        };
      default:
        break;
    }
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
          {...TAB_INFO[this.state.activeTab]}
          ref={this.reportForm}
          currentPage={this.state.currentPage}
          exportTitle={`${TAB_INFO[this.state.activeTab]?.screenTitle} ${searchDate}`}
          reportUrl={this.state.reportUrl}
          searchUrl={this.state.searchUrl}
          reportTitle={`${TAB_INFO[this.state.activeTab]?.screenTitle} ${searchDate}`}
          isAdvance={true}
          title={`${TAB_INFO[this.state.activeTab]?.screenTitle}`}
          tableTitle={`${this.state.tableTitle} ${searchDate}`}
          customNav={{ render: this.renderNav }}
          isEmployee={this.state.employeeForPayment}
          sumSelectedPayment={this.state.sumSelectedPayment}
          listSelection={this.state.listSelection}
          customSearch={{
            render: this.renderSearchForm,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching
          }}
          searchParams={this.state.searchReports}
          advanceFunction={{
            onClickDeleteAdvance: this.onClickDeleteAdvance,
            onEditAdvance: this.onEditAdvance,
            onChangeCheckbox: this.onChangeCheckbox,
            onChangePrice: this.onChangePrice,
            onUpdateOrderNum: this.onUpdateOrderNum,
            onUpdateNote: this.onUpdateNote
          }}
          customSettings={settings}
          filterBy={filterBy}
          columnsFixed={3}
          customHeaderBtn={this.renderCustomHeader}
          renderPagination={this.renderPagination()}
        />
      </Fragment>
    );
  }
}

const mapStateToProps = (state) => ({
  ...state.driverAdvanceManagementStore,
  employees: state.employeesReducer.listAll,
  users: state.groupStore.users,
  reports: state.reportStore.reports
});

const mapDispatchToProps = (dispatch) => {
  return {
    change: (...params) => dispatch(change(...params)),
    fetchSetupDialogColumns: (screenName) => dispatch(fetchSetupDialogColumns(screenName)),
    getAllEmployees: () => dispatch(getAll()),
    fetchAdvanceReports: (reportUrl, searchParams) => dispatch(fetchAdvanceReports(reportUrl, searchParams)),
    deleteReport: (id) => dispatch(actionDeleteDriverReport(id)),
    deletePayment: (id) => dispatch(actionDeleteDriverPayment(id)),
    createAdvance: (payload) => dispatch(createDriverAdvance(payload)),
    updateAdvance: (payload) => dispatch(updateDriverAdvance(payload)),
    confirmPayment: (listPayment) => dispatch(actionConfirmDriverPayment(listPayment)),
    changePricePayment: (value, item) => dispatch(actionChangePricePayment(value, item)),
    createPayment: (payload) => dispatch(actionCreateDriverPayment(payload)),
    updatePayment: (payload) => dispatch(actionUpdateDriverPayment(payload)),
    getEmployeesByPosition: (positionId) => dispatch(getEmployeesByPosition(positionId)),
    actionUpdateOrderNum: (value, id) => dispatch(actionUpdateOrderNum(value, id)),
    actionUpdateNote: (value, id) => dispatch(actionUpdateNote(value, id)),
    changePriceDriverPayment: (value, item) => dispatch(actionChangePriceDriverPayment(value, item))
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(DriverAdvanceManagement);
