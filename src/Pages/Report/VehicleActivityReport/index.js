import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import { Col, Input, InputGroup, InputGroupAddon, InputGroupText, Nav, NavItem, NavLink, Row } from 'reactstrap';
import { fetchReports, fetchSetupDialogColumns, getInteralVehicles, setReportSearchParams } from 'actions';
import { getAllDepartment } from 'actions/report/repair';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import { headerPaging } from 'const/styleConstant';
import moment from 'moment';
import CustomizePaginationNew from 'views/CustomizePaginationNew';

import { fixedPdfColumns } from './column';
import ReportForm from './Form';
import { preprocessingReportsForSummary } from './utils/ReportUtils';

import 'react-dates/initialize';
import 'react-dates/lib/css/_datepicker.css';
import 'react-toastify/dist/ReactToastify.css';
import 'Pages/Report/Form/react_dates_overrides.css';
import './react_dates_overrides.css';

// const ExcelColumn = ReactExport.ExcelFile.ExcelColumn;

const REPORT_FOLLOW_CAR = 0;
const REPORT_FOLLOW_CUSTOMER = 1;
const TAB_INFO = [
  {
    screenName: 'VehicleActivityReport',
    screenTitle: 'Báo cáo hoạt động xe',
    searchUrl: 'VehicleActivityReport'
  },
  {
    screenName: 'VehicleActivityReportFollowCustomer',
    screenTitle: 'Báo cáo hoạt động khách hàng',
    searchUrl: '/VehicleActivityReport/GetByCustomer'
  }
];

const searchSelection = [
  {
    value: 1,
    label: 'Xe'
  },
  {
    value: 2,
    label: 'Phòng ban'
  }
];
const aggregations = [
  {
    index: 'TripNumber',
    func: 'sum'
  },
  {
    index: 'ContTripNumber',
    func: 'sum'
  },
  {
    index: 'BulkTripNumber',
    func: 'sum'
  },
  {
    index: 'Weight',
    func: 'sum'
  },
  {
    index: 'MovementDistance',
    func: 'sum'
  },
  {
    index: 'AverageMovementDistance',
    func: 'sum'
  },
  {
    index: 'StandardOil',
    func: 'sum'
  },
  {
    index: 'OilMoney',
    func: 'sum'
  }
];
class RevenueCostFollowCar extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      // exportDropDownOpen: false,
      // isShowModelDetail: false,
      ...TAB_INFO[0],
      title: 'Báo cáo hoạt động xe',
      //   reportUrl: '/revenuebycarreport',
      // searchUrl: '/VehicleActivityReport',
      reportTitle: 'Báo cáo hoạt động xe',
      tableTitle: 'Bảng hoạt động xe',
      searchPlaceHolder: 'Nhập thông tin xe',
      showSearch: true,
      preprocessingReportsFunc: preprocessingReportsForSummary,
      activeTab: REPORT_FOLLOW_CAR,
      searchType: '',
      searchReport: {
        searchValues: '',
        searchType: 0,
        // monthYear: moment().format('yyyy-MM'),
        fromDate: moment().startOf('month'),
        toDate: moment()
      },
      department: '',
      carReport: '',
      aggregations: aggregations
    };
  }

  componentDidMount() {
    this.handleSearch(1);
    this.props
      .getInteralVehicles()
      .then((res) => {})
      .catch((err) => {
        toast.error(this.props.alertMessage, {
          containerId: 'revenueCostByCarReportNotificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
    this.props.getAllDepartment().then((res) => {});
  }

  handleOnMonthChange(event) {
    const value = event.target.value;
    this.props.setReportSearchParams({
      month: value,
      fromDate: moment(value).startOf('M'),
      toDate: moment(value).endOf('M')
    });
    if (this.state.activeTab === 1) {
      const searchReport = this.state.searchReport;
      this.setState({
        searchReport: {
          ...searchReport,
          monthYear: value
        }
      });
    }
    const search = {
      ...this.props.search,
      month: value,
      fromDate: moment(value).startOf('M'),
      toDate: moment(value).endOf('M')
    };
    this.handleSearch(1, undefined, search);
  }

  onChangeCarSelect = (value) => {
    this.props.setReportSearchParams({
      searchValue: value
    });
  };

  extractSearchParams(search) {
    const searchParams = {
      searchValues: search?.searchValue
        ? search?.searchValue?.reduce((acc, element, index) => {
            if (index === 0) {
              return `${element.value}`;
            } else {
              return `${acc},${element.value}`;
            }
          }, '')
        : '',
      fromDate: search.fromDate ? moment(search.fromDate).format('yyyy-MM-DD') : '',
      toDate: search.toDate ? moment(search.toDate).format('yyyy-MM-DD') : '',
      searchType: 1
    };
    return searchParams;
  }

  handleSearch = (page, searchUrl = this.state.searchUrl, search = this.props.search) => {
    const searchParams = this.extractSearchParams(search);

    this.fetchReports(searchUrl, page, 2000, searchParams);
    this.setState({ searching: true });
  };

  //Search in report tab
  changeSelectType = (e) => {
    this.setState({
      searchType: e ? e : ''
    });
  };

  changeSearchType = (e) => {
    const searchReport = this.state.searchReport;
    this.setState({
      searchType: e,
      searchReport: {
        ...searchReport,
        searchType: e?.value ? e.value : ''
      }
    });
  };

  changeDepartment = (e) => {
    const searchReport = this.state.searchReport;
    this.setState({
      department: e,
      searchReport: {
        ...searchReport,
        searchValues: e?.Id ? e.Id : ''
      }
    });
  };

  changeCarReport = (e) => {
    const searchReport = this.state.searchReport;
    this.setState({
      carReport: e,
      searchReport: {
        ...searchReport,
        searchValues: e?.value ? e.value : ''
      }
    });
  };

  fetchReports(url, page, size, searchParams) {
    this.props
      .fetchReports(url, page, size, searchParams)
      .then((res) => {})
      .catch((err) => {
        toast.error(this.props.reportAlertMessage, {
          containerId: 'revenueCostByCarReportNotificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  }

  onShowHideSearch = () => {
    const currentValue = !this.state.showSearch;
    this.setState({ showSearch: currentValue });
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
    // console.log('selectRef', this.searchSelectRef);
    const listDepartment = this.props.listDepartment.map((item) => {
      return {
        ...item,
        value: item.Id,
        label: item.DepartmentName
      };
    });
    return (
      <Row className="align-items-center mb-1" form>
        <Col lg={12} md={12} sm={12}>
          <div>
            <Row>
              <Col lg={4} md={4} sm={12}>
                <InputGroup>
                  <InputGroupAddon addonType="prepend">
                    <InputGroupText>
                      <i className="fa fa-calendar"></i>
                    </InputGroupText>
                  </InputGroupAddon>
                  <Input
                    type="month"
                    value={this.props.search.month}
                    max={moment().format('YYYY-MM')}
                    onChange={(value) => this.handleOnMonthChange(value)}
                  />
                </InputGroup>
              </Col>
              <Col>
                <InputGroup className={headerPaging}>
                  <InputGroupAddon addonType="prepend">
                    <CustomizePaginationNew onChange={(page) => this.handleSearch(page)} {...this.props.pagination} />
                  </InputGroupAddon>
                </InputGroup>
              </Col>
            </Row>
          </div>
        </Col>
      </Row>
    );
  };

  changeActiveTab(activeTabId) {
    this.setState({
      activeTab: activeTabId,
      ...TAB_INFO[activeTabId]
    });
    this.props.fetchSetupDialogColumns(TAB_INFO[activeTabId].screenName);
    this.handleSearch(1, TAB_INFO[activeTabId].searchUrl);
  }

  renderNav = () => {
    return (
      <Nav tabs>
        <NavItem>
          <NavLink
            style={{ cursor: 'pointer' }}
            active={this.state.activeTab === REPORT_FOLLOW_CAR}
            onClick={() => {
              this.changeActiveTab(REPORT_FOLLOW_CAR);
            }}
          >
            Báo cáo hoạt động xe
          </NavLink>
        </NavItem>
        <NavItem>
          <NavLink
            style={{ cursor: 'pointer' }}
            active={this.state.activeTab === REPORT_FOLLOW_CUSTOMER}
            onClick={() => {
              this.changeActiveTab(REPORT_FOLLOW_CUSTOMER);
            }}
          >
            Báo cáo hoạt động khách hàng
          </NavLink>
        </NavItem>
      </Nav>
    );
  };

  render() {
    const searchDate = this.props.search.month ? `tháng ${moment(this.props.search.month).format('MM-YYYY')}` : '';
    return (
      <Fragment>
        <ToastContainer containerId={'revenueCostByCarReportNotificationToast'} position={toast.POSITION.TOP_CENTER} />
        <ReportForm
          {...TAB_INFO[this.state.activeTab]}
          activeTab={this.state.activeTab}
          title={this.state.title}
          exportTitle={`${TAB_INFO[this.state.activeTab]?.screenTitle} hoạt động xe ${searchDate}`}
          reportUrl={this.state.reportUrl}
          searchUrl={this.state.searchUrl}
          reportTitle={`${TAB_INFO[this.state.activeTab]?.screenTitle} hoạt động xe ${searchDate}`}
          tableTitle={`${this.state.tableTitle} ${searchDate}`}
          searchPlaceHolder={this.state.searchPlaceHolder}
          fixedPdfColumns={fixedPdfColumns}
          preprocessingReportsFunc={this.state.preprocessingReportsFunc}
          customSearch={{
            render: this.renderSearchForm,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching
          }}
          mapReport={{
            StandardOil: formatNumberToReadableString,
            OilPrice: formatNumberToReadableString,
            OilMoney: formatNumberToReadableString,
            TripNumber: formatNumberToReadableString,
            MovementDistance: formatNumberToReadableString,
            AverageMovementDistance: formatNumberToReadableString,
            Weight: formatNumberToReadableString
          }}
          filterBy={{
            tractorTrailerTxt: 'select',
            CustomerName: 'select'
          }}
          summaryBy={{
            aggregations: aggregations,
            label: 'Tổng'
          }}
          customNav={{ render: this.renderNav }}
        />
      </Fragment>
    );
  }
}

function mapStateToProps(state) {
  return {
    allCars: state.vehicleInfoStore.allData.data,
    pagination: state.reportStore.pagination,
    alertMessage: state.vehicleInfoStore.alertMessage,
    search: state.reportStore.search,
    companyId: state.authStore.companyId,
    reportAlertMessage: state.reportStore.alertMessage,
    listDepartment: state.repairReportStore.listDepartment
  };
}

export default connect(mapStateToProps, {
  getInteralVehicles,
  fetchReports,
  setReportSearchParams,
  fetchSetupDialogColumns,
  getAllDepartment
})(RevenueCostFollowCar);
