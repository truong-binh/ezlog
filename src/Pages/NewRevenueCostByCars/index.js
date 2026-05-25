import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import Select from 'react-select';
import { toast, ToastContainer } from 'react-toastify';
import { Col, Input, InputGroup, InputGroupAddon, InputGroupText, Nav, NavItem, NavLink, Row } from 'reactstrap';
import { fetchReports, fetchSetupDialogColumns, getInteralVehicles, setReportSearchParams } from 'actions';
import { getAllDepartment } from 'actions/report/repair';
import { formatNumberToReadableString, formatRoundedNumberToReadableString } from 'commons/MathUtils';
import { formmatDateToDDMMYYYYY, isNull } from 'commons/utils';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import { headerPaging } from 'const/styleConstant';
import moment from 'moment';
import ReportForm from 'Pages/Report/Form';
import CustomizePaginationNew from 'views/CustomizePaginationNew';

import { fixedPdfColumns } from './column';
import {
  preprocessingReportsForDetail,
  preprocessingReportsForSummary,
  summaryDetailColumns,
  summarySummaryColumns
} from './RevenueCostByCarUtils';

import 'Pages/Report/Form/react_dates_overrides.css';
import 'react-dates/lib/css/_datepicker.css';
import 'react-toastify/dist/ReactToastify.css';

// const ExcelColumn = ReactExport.ExcelFile.ExcelColumn;
const PAGE_SIZE = 100;
const DETAIL_TAB = 0;
const SUMMARY_TAB = 1;
const TAB_INFO = [
  {
    screenName: 'NewRevenueCostDetailsByCars',
    screenTitle: 'Báo cáo chi tiết',
    allowSummary: true,
    allowChangePageSize: true
  },
  {
    screenName: 'NewRevenueCostSumByCars',
    screenTitle: 'Báo cáo tổng hợp',
    allowSummary: true
  }
];

const searchSelection = [
  // {
  //   value: 1,
  //   label: 'Xe'
  // },
  {
    value: 2,
    label: 'Phòng ban'
  },
  {
    value: 3,
    label: 'Trạng thái'
  }
];

const searchSelectionForDetail = [
  {
    value: 1,
    label: 'Xe'
  },
  {
    value: 3,
    label: 'Trạng thái'
  }
];

const status = [
  {
    value: 1,
    label: 'Vận chuyển'
  },
  {
    value: 2,
    label: 'Hủy, trễ'
  }
];

class NewRevenueCostByCars extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      // exportDropDownOpen: false,
      // isShowModelDetail: false,
      ...TAB_INFO[0],
      title: 'Doanh thu chi phí theo xe',
      //   reportUrl: '/revenuebycarreport',
      searchUrl: '/revenuebycarreport',
      reportTitle: 'Thống kê doanh thu theo xe',
      tableTitle: 'Bảng doanh thu theo xe',
      searchPlaceHolder: 'Nhập thông tin xe',
      showSearch: true,
      preprocessingReportsFunc: preprocessingReportsForDetail,
      activeTab: DETAIL_TAB,
      searchType: '',
      searchReport: {
        searchValues: '',
        searchType: 0,
        monthYear: moment().format('yyyy-MM')
      },
      department: '',
      carReport: '',
      statusReport: '',
      searchTypeDetail: {
        value: 1,
        label: 'Xe'
      },
      searchDetail: {
        searchValue: ''
      }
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
      month: value
    });
    const searchReport = this.state.searchReport;
    if (this.state.activeTab === 1) {
      this.setState(
        {
          searchReport: {
            ...searchReport,
            monthYear: value
          }
        },
        () => this.searchReportTab()
      );
    } else {
      this.setState({
        searchReport: {
          ...searchReport,
          monthYear: value
        }
      });
      const search = {
        ...this.props.search,
        month: value
      };
      const page = 1;
      this.handleSearch(page, search);
    }
  }

  onChangeCarSelect = (value) => {
    this.props.setReportSearchParams({
      searchValue: value
    });
    this.setState({ searchDetail: { searchValue: value } });
  };

  onChangeStatusReport = (value) => {
    const id = value ? (value.value === 2 ? [35, 36] : [9, 10, 11, 28]) : [];
    const searchReport = this.state.searchReport;
    this.setState(
      {
        statusReport: value,
        searchReport: {
          ...searchReport,
          searchValues: id.join()
        }
      },
      () => this.searchReportTab()
    );
  };

  onChangeStatusSelect = (value) => {
    const id = value ? (value.value === 2 ? [35, 36] : [9, 10, 11, 28]) : [];
    this.props.setReportSearchParams({
      searchValue: id,
      searchType: 3
    });
    this.setState({ searchDetail: { searchValue: value } });
  };

  extractSearchParams(search = this.props.search) {
    const searchParams = {
      searchValues:
        search.searchType === 1
          ? isNull(search.searchValue) || !Array.isArray(search.searchValue)
            ? ''
            : search?.searchValue
            ? search.searchValue?.reduce((acc, element, index) => {
                if (index === 0) {
                  return `${element.value}`;
                } else {
                  return `${acc},${element.value}`;
                }
              }, '')
            : ''
          : search.searchValue
          ? search.searchValue.join()
          : '',
      monthYear: search.month,
      searchType: search.searchType ? search.searchType : 1,
      pageSize: PAGE_SIZE
    };
    return searchParams;
  }

  handleSearch = (page, search = this.props.search) => {
    const searchParams = this.extractSearchParams(search);
    this.fetchReports(this.state.searchUrl, page, this.props.pagination.pageSize, searchParams);
    this.setState({ searching: true });
  };

  //Search in report tab
  changeSelectType = (e) => {
    this.setState({
      searchType: e ? e : ''
    });
  };

  searchReportTab = () => {
    this.fetchReports(this.state.searchUrl, 1, 600, this.state.searchReport);
  };

  changeSearchType = (e) => {
    const searchReport = this.state.searchReport;
    if (e?.value === searchSelection[2]?.value) {
      this.onChangeStatusReport(status[0]);
    } else {
      this.setState({
        searchReport: {
          ...searchReport,
          searchType: e?.value ? e.value : '',
          searchValues: null
        }
      });
    }
    this.setState({
      searchType: e ? e : ''
    });
  };

  changeSearchTypeDetail = (e) => {
    //TODO: 2021/05/14 Chinhnv set default value status search
    if (e.value === searchSelectionForDetail[1].value) {
      this.onChangeStatusSelect(status[0]);
    } else {
      this.props.setReportSearchParams({
        searchValue: null
      });
      this.setState({ searchDetail: { searchValue: null } });
    }
    this.setState({
      searchTypeDetail: e
    });
    this.props.setReportSearchParams({
      searchType: e.value
    });
  };

  changeDepartment = (e) => {
    const searchReport = this.state.searchReport;
    this.setState(
      {
        department: e,
        searchReport: {
          ...searchReport,
          searchValues: e?.Id ? e.Id : ''
        }
      },
      () => this.searchReportTab()
    );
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
      // <Row className={`align-items-center mb-3 ${this.state.showSearch ? 'search-expand' : 'search-collapsed'}`}>

      <Row className="align-items-center mb-1">
        <Col lg={2} md={4} sm={12}>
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
        {this.state.activeTab === 1 ? (
          <>
            <Col lg={this.state.searchType.value ? 6 : 3} md={6} sm={12}>
              <Row>
                <Col lg={this.state.searchType.value ? 6 : 12} md={6} sm={12}>
                  <Select
                    placeholder={'Chọn trường tìm kiếm'}
                    value={this.state.searchType}
                    options={searchSelection}
                    onChange={(e) => this.changeSearchType(e)}
                    isClearable
                  />
                </Col>
                {this.state.searchType.value === 1 ? (
                  <Col lg={6} md={6} sm={12}>
                    {/* <Select
                    placeholder={'Chọn xe'}
                    options={this.props.allCars.map((car) => ({
                      label: `${car.PrePlateNo}-${car.PlateNo}`,
                      value: car.Id
                    }))}
                    value={this.state.carReport}
                    onChange={(e) => this.changeCarReport(e)}
                    isClearable
                  /> */}
                  </Col>
                ) : this.state.searchType.value === 2 ? (
                  <Col lg={6} md={6} sm={12}>
                    <Select
                      value={this.state.department}
                      placeholder={'Chọn phòng ban'}
                      options={listDepartment}
                      onChange={(e) => this.changeDepartment(e)}
                      isClearable
                    />
                  </Col>
                ) : this.state.searchType.value === 3 ? (
                  <Col lg={6} md={6} sm={12}>
                    <Select
                      ref={(ref) => (this.searchSelectRef = ref)}
                      value={this.state.statusReport}
                      placeholder={'Chọn trạng thái'}
                      onChange={(values) => this.onChangeStatusReport(values)}
                      options={status}
                      // defaultValue={status[0]}
                    />
                  </Col>
                ) : null}
              </Row>
            </Col>
            {/* <Col lg={2} md={2} sm={12}>
              <Button
                type="button"
                color="primary"
                disabled={!this.props.search.searchValue && !this.props.search.month}
                onClick={(event) => (this.state.activeTab === 0 ? this.handleSearch(1) : this.searchReportTab())}
              >
                <i className="fa fa-search" /> Tìm kiếm
              </Button>
            </Col> */}
          </>
        ) : (
          <Col lg={6} md={6} sm={12}>
            {/* <Row>
              <Col lg={6} md={6} sm={12}>
                <Select
                  placeholder={'Chọn trường tìm kiếm'}
                  value={this.state.searchTypeDetail}
                  options={searchSelectionForDetail}
                  onChange={(e) => this.changeSearchTypeDetail(e)}
                />
              </Col>
              {this.state.searchTypeDetail?.value === 1 ? (
                <Col lg={6} md={6} sm={12}>
                  <Select
                    ref={(ref) => (this.searchSelectRef = ref)}
                    placeholder={'Chọn xe'}
                    value={this.state.searchDetail.searchValue}
                    onChange={(values) => this.onChangeCarSelect(values)}
                    options={this.props.allCars.map((car) => ({
                      label: `${car.PrePlateNo}-${car.PlateNo}`,
                      value: car.Id
                    }))}
                    isMulti
                  />
                </Col>
              ) : (
                <Col lg={6} md={6} sm={12}>
                  <Select
                    ref={(ref) => (this.searchSelectRef = ref)}
                    value={this.state.searchDetail.searchValue}
                    placeholder={'Chọn trạng thái'}
                    onChange={(values) => this.onChangeStatusSelect(values)}
                    options={status}
                    defaultValue={status[0]}
                  />
                </Col>
              )}
            </Row> */}
          </Col>
        )}
        {/* <Col lg={2} md={2} sm={12}>
          <Button
            type="button"
            color="primary"
            disabled={!this.props.search.searchValue && !this.props.search.month}
            onClick={(event) => (this.state.activeTab === 0 ? this.handleSearch(1) : this.searchReportTab())}
          >
            <i className="fa fa-search" /> Tìm kiếm
          </Button>
        </Col> */}
        <Col>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew onChange={(page) => this.handleSearch(page)} {...this.props.pagination} />
          </InputGroup>
        </Col>
      </Row>
    );
  };

  changeActiveTab(activeTabId, preprocessingReportsFunc) {
    this.setState({
      activeTab: activeTabId,
      preprocessingReportsFunc: preprocessingReportsFunc
      // search: {
      //   month: moment().format('yyyy-MM')
      // },
      // searchReport: {
      //   monthYear: moment().format('yyyy-MM')
      // },
      // searchType: '',
      // carReport: '',
      // department: ''
    });
    const searchParams = this.extractSearchParams(this.props.search);
    const searchReport = this.state.searchReport;
    this.props.fetchSetupDialogColumns(TAB_INFO[activeTabId].screenName);
    if (activeTabId === 1) {
      this.fetchReports(this.state.searchUrl, 1, PAGE_SIZE, searchReport);
    } else {
      this.fetchReports(this.state.searchUrl, 1, PAGE_SIZE, searchParams);
    }
  }

  renderNav = () => {
    return (
      <Nav tabs>
        <NavItem>
          <NavLink
            style={{ cursor: 'pointer' }}
            active={this.state.activeTab === DETAIL_TAB}
            onClick={() => {
              this.changeActiveTab(DETAIL_TAB, preprocessingReportsForDetail);
            }}
          >
            Báo cáo chi tiết
          </NavLink>
        </NavItem>
        <NavItem>
          <NavLink
            style={{ cursor: 'pointer' }}
            active={this.state.activeTab === SUMMARY_TAB}
            onClick={() => {
              this.changeActiveTab(SUMMARY_TAB, preprocessingReportsForSummary);
            }}
          >
            Báo cáo tổng hợp
          </NavLink>
        </NavItem>
      </Nav>
    );
  };

  render() {
    const searchDate = this.props.search.month ? `tháng ${moment(this.props.search.month).format('MM-YYYY')}` : '';
    const summaryBy = this.state.activeTab === DETAIL_TAB ? summaryDetailColumns : summarySummaryColumns;
    return (
      <Fragment>
        <ToastContainer containerId={'revenueCostByCarReportNotificationToast'} position={toast.POSITION.TOP_CENTER} />
        <ReportForm
          {...TAB_INFO[this.state.activeTab]}
          title={this.state.title}
          exportTitle={`${TAB_INFO[this.state.activeTab]?.screenTitle} doanh thu chi phí theo xe ${searchDate}`}
          reportUrl={this.state.reportUrl}
          searchUrl={this.state.searchUrl}
          reportTitle={`${TAB_INFO[this.state.activeTab]?.screenTitle} doanh thu chi phí theo xe ${searchDate}`}
          tableTitle={`${this.state.tableTitle} ${searchDate}`}
          searchPlaceHolder={this.state.searchPlaceHolder}
          // makeAdditionalDataFunc={(item, index, pagination, ...params) => {
          //   const result = {};
          //   result.STT = (pagination.pageNo - 1) * pagination.pageSize + index + 1;
          //   return result;
          // }}
          fixedPdfColumns={fixedPdfColumns}
          customNav={{ render: this.renderNav }}
          preprocessingReportsFunc={this.state.preprocessingReportsFunc}
          customSearch={{
            render: this.renderSearchForm,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching
          }}
          pageSize={PAGE_SIZE}
          mapReport={{
            TruckingFeeContract: formatRoundedNumberToReadableString,
            ProfitRate: formatRoundedNumberToReadableString,
            TransportationMoney: formatRoundedNumberToReadableString,
            OverTimeMoney: formatRoundedNumberToReadableString,
            TicketFee: formatRoundedNumberToReadableString,
            OilMoney: formatRoundedNumberToReadableString,
            IncurredFee: formatRoundedNumberToReadableString,
            TravelAllowance: formatRoundedNumberToReadableString,
            MealAllowance: formatRoundedNumberToReadableString,
            LawFee: formatRoundedNumberToReadableString,
            OtherFee: formatRoundedNumberToReadableString,
            TotalCost: formatRoundedNumberToReadableString,
            Total: formatRoundedNumberToReadableString,
            AnnualMoney: formatRoundedNumberToReadableString,
            WashFee: formatRoundedNumberToReadableString,
            WastageMoney: formatRoundedNumberToReadableString,
            ProfitTruckingFeeContract: formatRoundedNumberToReadableString,
            ProfitTotalOilMoney: formatRoundedNumberToReadableString,
            ProfitAnnualMoney: formatRoundedNumberToReadableString,
            ProfitWastageMoney: formatRoundedNumberToReadableString,
            ProfitTotalCost: formatRoundedNumberToReadableString,
            // VehiclesProfit: formatRoundedNumberToReadableString,
            DriversTotalCost: formatRoundedNumberToReadableString,
            DriversRepairingFee: formatRoundedNumberToReadableString,
            TotalInput: formatRoundedNumberToReadableString,
            DriversProfit: formatRoundedNumberToReadableString,
            InputFees: formatRoundedNumberToReadableString,
            ProfitRepairs: formatRoundedNumberToReadableString,
            InvestorRepairFee: formatRoundedNumberToReadableString,
            InvestmentProfit: formatRoundedNumberToReadableString,
            TotalOilMoney: formatRoundedNumberToReadableString,
            CostWithoutMealFee: formatRoundedNumberToReadableString,
            DepartureDate: formmatDateToDDMMYYYYY,
            VETC: formatRoundedNumberToReadableString,
            VehiclesProfit: formatNumberToReadableString
          }}
          summaryBy={summaryBy}
          filterBy={{ DepartureDate: 'select', CarsNo: 'select', Routes: 'input', GoodsCategory: 'select' }}
          isNotRenderTotal={true}
          settingPdf={{
            fontSizePdf: 10,
            paperSize: 'A3',
            width: 'auto'
          }}
          columnsFixed={this.state.activeTab === DETAIL_TAB ? 3 : 2}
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
    listDepartment: state.repairReportStore.listDepartment,
    displayColumnInfos: state.setupDialogStore.displayColumnInfos
  };
}

export default connect(mapStateToProps, {
  getInteralVehicles,
  fetchReports,
  setReportSearchParams,
  fetchSetupDialogColumns,
  getAllDepartment
})(NewRevenueCostByCars);
