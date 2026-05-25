import React, { Fragment } from 'react';
import ContentEditable from 'react-contenteditable';
import { connect } from 'react-redux';
import Select from 'react-select';
import { toast, ToastContainer } from 'react-toastify';
import { Col, Input, InputGroup, InputGroupAddon, InputGroupText, Nav, NavItem, NavLink, Row } from 'reactstrap';
import {
  actionGetAllConsignmentGoodsType,
  actionGetAllContainers,
  actionGetGoodCategory,
  actionUpdateRevenueNotice,
  fetchReports,
  fetchSetupDialogColumns,
  getAllSettingInfo,
  getInteralVehicles,
  setReportSearchParams
} from 'actions';
import { setValueColumnsSetupDialog } from 'actions/setupDialogAction';
import { getAllDepartment } from 'actions/report/repair';
import { formatNumberToReadableString } from 'commons/MathUtils';
import {
  preprocessingReportsForDetail,
  preprocessingReportsForStatistics,
  preprocessingReportsForSummary
} from 'commons/RevenueCostByCarUtils';
import { getValue } from 'commons/SelectUtils';
import {
  datetimeToDate,
  formmatDateToDDMMYYYYY,
  isNull,
  mapValueToFieldReport,
  onSearchByPagination
} from 'commons/utils';
import { DRIVER_PLAN_HIGHLIGHT_COLORS, TIME_SHOW_ALERT_MESS } from 'const/common';
import { headerPaging } from 'const/styleConstant';
import moment from 'moment';
import ReportForm from 'Pages/Report/Form';
import { HeaderColumns } from './column';
import CustomizePaginationNew from 'views/CustomizePaginationNew';

import 'Pages/Report/Form/react_dates_overrides.css';
import 'react-dates/lib/css/_datepicker.css';
import 'react-toastify/dist/ReactToastify.css';

// const ExcelColumn = ReactExport.ExcelFile.ExcelColumn;

// Build a flat map { ColumnName -> { label, DisplayText } } from HeaderColumns (recursive)
function flattenHeaderColumns(columns, map = {}) {
  columns.forEach((col) => {
    if (col.ColumnName) {
      map[col.ColumnName] = {
        label: col.label ?? col.DisplayText,
        DisplayText: col.DisplayText ?? col.label
      };
    }
    if (col.SysSettingGrids && col.SysSettingGrids.length > 0) {
      flattenHeaderColumns(col.SysSettingGrids, map);
    }
  });
  return map;
}


function mergeAPIWithDefinedColumns(definedColumns = HeaderColumns) {
  const cloneColumns = (cols) => {
    return cols?.map(col => {
      const cloned = { ...col };
      if (col.SysSettingGrids?.length > 0) {
        cloned.SysSettingGrids = cloneColumns(col.SysSettingGrids);
      }
      return cloned;
    });
  };
  
  return cloneColumns(definedColumns);
}

const HEADER_COLUMNS_MAP = flattenHeaderColumns(HeaderColumns);

const findTruckingPlanMerge = (driverPlanCode, truckings) => {
  const truckingPlanCodeMerge = truckings.map((el) => el?.JoiningTruckingPlanId);
  const isHaveTruckingPlanMerge = truckingPlanCodeMerge.includes(driverPlanCode);
  return isHaveTruckingPlanMerge;
};
const DETAIL_TAB = 0;
const SUMMARY_TAB = 1;
const STATISTICS_DEPARTMENT_REPORT = 2;
const TAB_INFO = [
  {
    screenName: 'RevenueCostFollowCarDetail',
    screenTitle: 'Báo cáo chi tiết',
    allowSummary: true,
    allowChangePageSize: true,
    preprocessingReportsFunc: preprocessingReportsForDetail,
    activeTab: DETAIL_TAB,
    title: 'Doanh thu chi phí theo xe',
    //   reportUrl: '/revenuebycarreport',
    searchUrl: '/revenuebycarreport',
    reportTitle: 'Thống kê doanh thu theo xe',
    tableTitle: 'Bảng doanh thu theo xe',
    searchPlaceHolder: 'Nhập thông tin xe',
    formatRows: [],
    defaultPageSize: 20
  },
  {
    screenName: 'RevenueCostFollowCarSummary',
    screenTitle: 'Báo cáo tổng hợp',
    allowSummary: true,
    preprocessingReportsFunc: preprocessingReportsForSummary,
    activeTab: SUMMARY_TAB,
    title: 'Doanh thu chi phí theo xe, tháng',
    //   reportUrl: '/revenuebycarreport',
    searchUrl: '/revenuebycarreport',
    reportTitle: 'Thống kê doanh thu theo xe',
    tableTitle: 'Bảng doanh thu theo xe',
    searchPlaceHolder: 'Nhập thông tin xe',
    formatRows: [],
    defaultPageSize: 100
  },
  {
    screenName: 'StatisticsDepartmentReport',
    screenTitle: 'Báo cáo bộ phận thống kê',
    allowSummary: true,
    preprocessingReportsFunc: preprocessingReportsForStatistics,
    activeTab: STATISTICS_DEPARTMENT_REPORT,
    searchUrl: 'RevenueByCarReport/AntinStatisticCarReport',
    reportTitle: 'Báo cáo bộ phận thống kê',
    tableTitle: 'Bảng báo cáo bộ phận thống kê',
    formatRows: [
      {
        field: 'JoinTruckingPlanCode',
        styles: { backgroundColor: DRIVER_PLAN_HIGHLIGHT_COLORS.JOINING_DRIVER_PLAN, fontWeight: 500 },
        formatFunc: isNull,
        falselyCondition: true
      },
      {
        field: 'Id',
        styles: { backgroundColor: DRIVER_PLAN_HIGHLIGHT_COLORS.JOINING_DRIVER_PLAN, fontWeight: 500 },
        formatFunc: findTruckingPlanMerge,
        falselyCondition: false
      }
    ],
    defaultPageSize: 100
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
const PAGE_SIZE = 100;
const filterBy = [
  {
    PlateNo: 'input',
    TransportCompany: 'input'
  },
  { PlateNo: 'input', TransportCompany: 'input' },
  {
    PlateNo: 'input',
    TransportCompany: 'input',
    CustomerName: 'input',
    Good: 'input',
    BillBookingNo: 'input',
    ConsignmentGoodType: 'input',
    ContSerialNo: 'input',
    OverTime: 'input',
    Route: 'input',
    Note: 'input'
  }
];

class RevenueCostByCarMonth extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      ...TAB_INFO[1],
      showSearch: true,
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
      },
      dataSettings: [],
      containersById: {},
      goodsById: {}
    };
    this._isMergingLabels = false;
  }

  componentDidMount() {
    this.props.setReportSearchParams({
      month: this.state.searchReport.monthYear
    });
    this.handleSearch(1);
    this.props.getAllSettingInfo();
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
    this.props.actionGetAllContainers();
    this.props.actionGetGoodCategory();
    this.props.actionGetAllConsignmentGoodsType();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    // When API columns arrive (or change), override labels from local HeaderColumns
    if (
      !this._isMergingLabels &&
      this.props.displayColumnInfos !== nextProps.displayColumnInfos &&
      nextProps.setupColumns &&
      nextProps.setupColumns.length > 0
    ) {
      this._isMergingLabels = true;
      const mergedColumns = mergeAPIWithDefinedColumns( HeaderColumns);
      this.props.setValueColumnsSetupDialog(mergedColumns, mergedColumns);
      // Reset flag after next tick so further API updates (e.g. user resets settings) can re-trigger
      setTimeout(() => { this._isMergingLabels = false; }, 0);
    }
    if (this.props.dataSettings !== nextProps.dataSettings) {
      this.setState({
        dataSettings: nextProps.dataSettings
      });
    }
    if (this.props.containers !== nextProps.containers) {
      const containersById = {};
      nextProps.containers.forEach((item) => {
        containersById[item.Id] = item;
      });
      this.setState({
        containersById
      });
    }
    if (this.props.goods !== nextProps.goods) {
      const goodsById = {};
      nextProps.goods.forEach((item) => {
        goodsById[item.Id] = item;
      });
      this.setState({
        goodsById
      });
    }
    if (this.props.consignmentGoodsType !== nextProps.consignmentGoodsType) {
      const consignmentGoodsTypeById = {};
      nextProps.consignmentGoodsType.forEach((item) => {
        consignmentGoodsTypeById[item.Id] = item;
      });
      this.setState({
        consignmentGoodsTypeById
      });
    }
  }

  async handleOnMonthChange(event) {
    const value = event.target.value;
    await this.props.setReportSearchParams({
      month: value,
      startDate: moment(value).startOf('M'),
      endDate: moment(value).endOf('M')
    });
    // if (this.state.activeTab === 1) {
    const searchReport = this.state.searchReport;
    this.setState({
      searchReport: {
        ...searchReport,
        monthYear: value
      }
    });
    // }
    this.handleSearch(1);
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

    this.setState({
      statusReport: value,
      searchReport: {
        ...searchReport,
        searchValues: id.join()
      }
    });
    this.props.setReportSearchParams({
      TruckingStatusIds: id.join()
    });
    const search = {
      ...this.props.search,
      TruckingStatusIds: id.join()
    };
    this.handleSearch(1, search);
  };

  onChangeStatusSelect = (value) => {
    const id = value ? (value.value === 2 ? [35, 36] : [9, 10, 11, 28]) : [];
    this.props.setReportSearchParams({
      searchValue: id,
      searchType: 3
    });
    this.setState({ searchDetail: { searchValue: value } });
  };

  extractSearchParams = (search) => {
    return {
      startDate: moment(search.month).startOf('M').format('YYYY-MM-DD'),
      endDate: moment(search.month).endOf('M').format('YYYY-MM-DD'),
      monthYear: search.month,
      TractorTrailerIds: search.TractorTrailerIds,
      TruckingStatusIds: search.TruckingStatusIds,
      DepartmentIds: search.DepartmentIds,
      PlateNo: search.PlateNo,
      TransportCompany: search.TransportCompany
    };
  };

  onFilter = async (data) => {
    const TractorTrailerIds = Array.isArray(data.PlateNo)
      ? data.PlateNo.map((item) => {
          return item.value;
        }).join(',')
      : '';
    let search = {
      TractorTrailerIds: TractorTrailerIds
    };
    search = {
      ...search,
      DepartmentIds: getValue(data.TransportCompany)
    };
    await this.props.setReportSearchParams({
      ...search
    });

    this.handleSearch(1);
  };

  handleSearch = (page = 1, search = this.props.search) => {
    const searchParams = this.extractSearchParams(search);
    this.fetchReports(this.state.searchUrl, page, this.state.defaultPageSize, {
      ...searchParams,
      isFetchMore: true
    });
    this.setState({ searching: true });
  };

  handleChangePage = (e, pageSize) => {
    this.handleSearchChangePage(e, this.props.search, pageSize);
    // onSearchByPagination(e, this.props.pagination.pageNo, this.handleSearchChangePage);
  };

  handleSearchChangePage = (page = 1, search = this.props.search, pageSize = this.props.pagination.pageSize) => {
    const searchParams = this.extractSearchParams(search);
    this.setState({ searching: true });
    return this.fetchReports(this.state.searchUrl, page, pageSize, {
      ...searchParams,
      isFetchMore: true
    });
  };

  //Search in report tab
  changeSelectType = (e) => {
    this.setState({
      searchType: e ? e : ''
    });
  };

  searchReportTab = () => {
    this.fetchReports(this.state.searchUrl, 1, PAGE_SIZE, this.state.searchReport);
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
    return (
      <Row className="mb-1">
        {this.state.activeTab !== STATISTICS_DEPARTMENT_REPORT && (
          <Col lg={3} md={6} sm={12}>
            <Select
              ref={(ref) => (this.searchSelectRef = ref)}
              value={this.state.statusReport}
              placeholder={'Chọn trạng thái'}
              onChange={(values) => this.onChangeStatusReport(values)}
              options={status}
              // defaultValue={status[0]}
            />
          </Col>
        )}
        <Col lg={4} md={6} sm={12}>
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
      </Row>
    );
  };

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.handleChangePage(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.handleChangePage(page, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  handleSearchParams(params) {
    const search = { ...this.props.search, ...params };
    this.handleSearch(1, search);
    this.props.setReportSearchParams(search);
  }

  linkToManageOilSupplyForVehicles = (item) => {
    const isFillUp = mapValueToFieldReport(this.props.dataSettings, 'Formula_Oil_Cost_At_Revenue_Screen') === '2';
    if (isFillUp) window.open('/management/fill-up-fuel-management');
    else window.open(`/management/standard-oil/${item?.PlateNo}/${this.props.search.month}`);

    const linkManageOilSupplyForVehicles = {
      PlateNo: item?.PlateNo,
      monthYear: this.props.search.month
    };
    localStorage.setItem('linkManageOilSupplyForVehicles', JSON.stringify(linkManageOilSupplyForVehicles));
  };

  handleLinkToManageOilSupplyForVehicles = (value, item) => {
    return (
      <div
        onClick={() => {
          this.linkToManageOilSupplyForVehicles(item);
        }}
        className="text-info cursor-pointer"
      >
        {formatNumberToReadableString(value)}
      </div>
    );
  };

  handleUpdateNote(value, item) {
    const payload = {
      Id: item?.Id,
      RevenueNotice: value
    };
    this.props
      .actionUpdateRevenueNotice(payload)
      .then((res) => {
        this.handleSearch();
      })
      .catch((err) => {
        toast.error('Cập nhật thất bại');
      });
  }

  renderUpdateNote = (value, item, isExcel) => {
    if (isExcel) {
      return value;
    }
    return (
      <>
        <ContentEditable
          html={value}
          className={`edit-content`}
          onBlur={(e) => this.handleUpdateNote(e.target.textContent, item)}
        />
      </>
    );
  };

  fetchMoreData = () => {
    setTimeout(() => {
      if (this.props?.pagination?.pageNo < this.props?.pagination?.totalPage) {
        this.handleSearch(this.props?.pagination?.pageNo + 1);
      } else return;
    }, 200);
  };

  render() {
    const searchDate = this.props.search.month ? `tháng ${moment(this.props.search.month).format('MM-YYYY')}` : '';
    const summaryColumns = (this.props?.displayColumnInfos || []).filter((item) => item.Formula === 'sum');
    const summaryBy = summaryColumns.map((item) => {
      return item.index;
    });
    const dataSettingsStatistic = {
      goodsById: this.state.goodsById,
      containersById: this.state.containersById,
      consignmentGoodsTypeById: this.state.consignmentGoodsTypeById
    };
    return (
      <Fragment>
        <ToastContainer containerId={'revenueCostByCarReportNotificationToast'} position={toast.POSITION.TOP_CENTER} />
        <ReportForm
          {...TAB_INFO[this.state.activeTab]}
          title={this.state.title}
          exportTitle={`Báo cáo doanh thu chi phí theo xe, tháng ${searchDate}`}
          reportUrl={this.state.reportUrl}
          searchUrl={this.state.searchUrl}
          reportTitle={`Báo cáo doanh thu chi phí theo xe, tháng ${searchDate}`}
          tableTitle={`${this.state.tableTitle} ${searchDate}`}
          searchPlaceHolder={this.state.searchPlaceHolder}
          maxPageSize={4000}
          pageSize={PAGE_SIZE}
          dataSettings={ this.state.dataSettings }
          // makeAdditionalDataFunc={(item, index, pagination, ...params) => {
          //   const result = {};
          //   result.STT = (pagination.pageNo - 1) * pagination.pageSize + index + 1;
          //   return result;
          // }}
          // fixedPdfColumns={fixedPdfColumns}
          preprocessingReportsFunc={this.state.preprocessingReportsFunc}
          customSearch={{
            render: this.renderSearchForm,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching
          }}
          mapReport={{
            TruckingFee: formatNumberToReadableString,
            TravelAllowance: formatNumberToReadableString,
            ReceiveWeight: formatNumberToReadableString,
            DeliveryWeight: formatNumberToReadableString,
            BasicSalary: formatNumberToReadableString,
            Insurance: formatNumberToReadableString,
            BankingFee: formatNumberToReadableString,
            LocationFee: formatNumberToReadableString,
            // OilMoney:  formatNumberToReadableString,
            OilMoney: this.handleLinkToManageOilSupplyForVehicles,
            OilMoney2: this.handleLinkToManageOilSupplyForVehicles,
            Note: this.renderUpdateNote,
            RepairingFee: formatNumberToReadableString,
            OverTimeMoney: formatNumberToReadableString,
            RentedTruckingFee: formatNumberToReadableString,
            Total: formatNumberToReadableString,
            FuelingDate: datetimeToDate,
            DeliveryDate: formmatDateToDDMMYYYYY,
            TravelAllowanceDate: datetimeToDate,
            // ContSerialNo: splitByComma,
            // Abbr: splitByComma,
            ContractBulkUnitPrice: formatNumberToReadableString,
            RealBulkUnitPrice: formatNumberToReadableString,
            RegistrationFee: formatNumberToReadableString,
            RentedTruckingFeeDate: datetimeToDate,
            ContractTransportFeePrice: formatNumberToReadableString,
            RealTransportFeePrice: formatNumberToReadableString,
            OtherFee: formatNumberToReadableString,
            DriversFees: formatNumberToReadableString,
            ContractFees: formatNumberToReadableString,
            TotalDriversProfit: formatNumberToReadableString,
            StandardOil: formatNumberToReadableString,
            GeneralFee: formatNumberToReadableString,
            OilPrice: formatNumberToReadableString,
            MealAllowceFee: formatNumberToReadableString,
            IncrurredFee: formatNumberToReadableString,
            OverTimeFee: formatNumberToReadableString,
            TicketFee: formatNumberToReadableString,
            HighwayTicket: formatNumberToReadableString,
            FuelOil: formatNumberToReadableString,
            DriverAllowance: formatNumberToReadableString,
            NetSalary: formatNumberToReadableString,
            TripProfit: formatNumberToReadableString,
            LawFee: formatNumberToReadableString,
            MealAllowance: formatNumberToReadableString,
            TyreFee: formatNumberToReadableString,
            TravelAllowanceBonus: formatNumberToReadableString,
            ComCallTruck: formatNumberToReadableString,
            ComForEmp: formatNumberToReadableString,
            OpsFee: formatNumberToReadableString,
            PartnerFee: formatNumberToReadableString,
            SalaryLX: formatNumberToReadableString,
            OtherPayment: formatNumberToReadableString,
          }}
          summaryBy={summaryBy}
          isNotRenderTotal={true}
          filterBy={{
            ...filterBy[this.state.activeTab],
            onSearch: (e) => {
              this.handleSearchParams(e);
            }
          }}
          exportCustomeSumRow={true}
          columnsFixed={2}
          formatRows={this.state.formatRows}
          fetchMoreData={this.fetchMoreData}
          useVirtualize
          disableLoading
          renderPagination={this.renderPagination()}
        />
      </Fragment>
    );
  }
}

function mapStateToProps(state) {
  return {
    ...state.reportStore,
    loading: state.reportStore.loading,
    allCars: state.vehicleInfoStore.allData.data,
    pagination: state.reportStore.pagination,
    alertMessage: state.vehicleInfoStore.alertMessage,
    search: state.reportStore.search,
    companyId: state.authStore.companyId,
    reportAlertMessage: state.reportStore.alertMessage,
    listDepartment: state.repairReportStore.listDepartment,
    displayColumnInfos: state.setupDialogStore.displayColumnInfos,
    setupColumns: state.setupDialogStore.columns,
    dataSettings: state.settingInfoStore.dataSettings,
    containers: state.containerStore.containersData.data,
    goods: state.customerStore.goods.data,
    consignmentGoodsType: state.goodsTypeStore.consignmentGoodsType
  };
}

export default connect(mapStateToProps, {
  getInteralVehicles,
  fetchReports,
  setReportSearchParams,
  fetchSetupDialogColumns,
  getAllDepartment,
  getAllSettingInfo,
  actionGetAllContainers,
  actionGetGoodCategory,
  actionGetAllConsignmentGoodsType,
  actionUpdateRevenueNotice,
  setValueColumnsSetupDialog
})(RevenueCostByCarMonth);
