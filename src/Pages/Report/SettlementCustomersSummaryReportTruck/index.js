import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import Select from 'react-select';
import { toast, ToastContainer } from 'react-toastify';
import { Col, Input, InputGroup, InputGroupAddon, InputGroupText, Nav, NavItem, NavLink, Row } from 'reactstrap';
import {
  actionGetAllCustomersByType,
  actionGetAllDepartment,
  actionGetAllTransportCompany,
  actionGetCars,
  fetchReports,
  fetchReportsAll,
  fetchSetupDialogColumns,
  getConsignmentByCustomerID,
  getSumByCustomers,
  getSumByTransportCompany,
  setReportSearchParams
} from 'actions';
import { convertToNumber } from 'commons/formatedNumber';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { preprocessingReportsForDetail } from 'commons/RevenueCostByCarUtils';
import { getValue, normalizeToOptions } from 'commons/SelectUtils';
import { debounce, formmatDateToDDMMYYYYY, isNull } from 'commons/utils';
import { CUSTOMER_TYPE, TIME_SHOW_ALERT_MESS } from 'const/common';
import { headerPaging } from 'const/styleConstant';
import moment from 'moment';
import CustomizePaginationNew from 'views/CustomizePaginationNew';

import ReportForm from './Form';
import { extendsInfoDocumentForSample2, preprocessingSettlementCustomerEx2 } from './utils';

import 'react-dates/initialize';
import 'react-dates/lib/css/_datepicker.css';
import 'react-toastify/dist/ReactToastify.css';
import 'Pages/Report/Form/react_dates_overrides.css';
import './style.css';

const FIRST_TAB = 0;

const settings = {
  all: {
    disableMoving: false,
    disableBtnCheckbox: false
  }
};

const OPTIONS_INFO = [
  {
    name: 'allCustomers',
    label: 'CustomerName',
    searchFieldName: 'customerId'
  },
  {
    name: 'allTransportCompanies',
    label: 'CustomerName',
    searchFieldName: 'transportCompanyId'
  },
  {
    name: 'allCustomers',
    label: 'CustomerName',
    searchFieldName: 'customerId'
  }
];
export const screenNames = [
  'SettlementFollowCustomerEx1',
  'ReportTruck',
  'SettlementFollowCustomerEx3',
  'ComparingFreight',
  'HandlingFee' // phí làm hàng
];

const modeDates = [
  {
    value: 1,
    label: 'Theo ngày tạo lô'
  },
  {
    value: 2,
    label: 'Theo ngày thanh toán'
  }
];

const TAB_INFO = [
  {
    tabName: 'Báo cáo kết quả kinh doanh',
    title: 'Báo cáo kết quả kinh doanh',
    screenName: screenNames[1],
    searchUrl: '/ReportTruck/getTruckReport',
    reportTitle: 'Báo cáo kết quả kinh doanh',
    tableTitle: 'Báo cáo kết quả kinh doanh',
    searchPlaceHolder: 'Chọn khách hàng',
    searchPlaceTractorTrailerId: 'Chọn xe',
    preprocessingReportsFunc: preprocessingSettlementCustomerEx2,
    extendsInfoExportDoc: extendsInfoDocumentForSample2,
    extendRow: true
  }
];

class TruckingFeeReport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      showSearch: true,
      activeTab: FIRST_TAB,
      searchListTab: {
        customerId: '',
        monthYear: moment().format('MM-yyyy'),
        startDate: moment().startOf('month').format('yyyy-MM-DD'),
        endDate: moment().format('yyyy-MM-DD'),
        dateMode: modeDates[0]
      },
      searchValue: '',
      customerName: {},
      monthReport: moment().format('MM-yyyy'),
      debitData: null,
      BasicSalary: null
    };
  }

  componentDidMount() {
    this.props.setReportSearchParams({
      month: moment(this.state.monthYear).format('yyyy-MM')
    });
    Promise.all([
      this.props.actionGetAllCustomersByType(CUSTOMER_TYPE.CUSTOMER),
      this.props.actionGetAllTransportCompany(CUSTOMER_TYPE.TRANSPORT_COMPANY),
      this.props.actionGetAllDepartment()
    ]).catch(() => {
      this.toastError();
    });
    this.props.actionGetCars();
    this.onHandleDateChange(moment(this.state.monthYear).startOf('month'), moment(this.state.monthYear).endOf('month'));
  }

  toastError = () => {
    if (this.toast) {
      toast.dismiss(this.toast);
    }
    this.toast = toast.error(this.props.alertMessage, {
      containerId: 'notificationToast',
      autoClose: TIME_SHOW_ALERT_MESS
    });
  };

  onHandleDateChange(startDate, endDate) {
    const fromDate = startDate
      ? moment(startDate).format('yyyy-MM-DD')
      : moment().startOf('month').format('yyyy-MM-DD');
    const toDate = endDate ? moment(endDate).format('yyyy-MM-DD') : moment().format('yyyy-MM-DD');
    this.props.setReportSearchParams({
      startDate,
      endDate
    });
    this.setState({
      searchListTab: { ...this.state.searchListTab, startDate: startDate, endDate: endDate }
    });
    // this.handleSearch(page, search, date);
    const id = this.props.search.searchValue?.Id ?? null;
    if (id) this.props.getConsignmentByCustomerID(id, fromDate, toDate);
  }

  handleOnMonthChange(event) {
    const value = event.target.value;
    this.props.setReportSearchParams({
      month: value
    });
    this.setState({
      searchListTab: { ...this.state.searchListTab, monthYear: value }
    });
    this.onHandleDateChange(moment(value).startOf('month'), moment(value).endOf('month'));
  }

  onChangeCustomers = (value) => {
    this.props.setReportSearchParams({
      searchValue: value
    });
    this.setState({
      searchListTab: {
        ...this.state.searchListTab,
        CustomerId: value?.value ?? ''
      },
      searchValue: value?.value ?? '',
      customerName: { name: value?.label, address: value?.Address, taxIdNo: value?.TaxIdNo }
    });
    // this.handleSearch(page, search, date);
    const fromDate = this.state.searchListTab.startDate
      ? moment(this.state.searchListTab.startDate).format('yyyy-MM-DD')
      : moment().startOf('month').format('yyyy-MM-DD');
    const toDate = this.state.searchListTab.endDate
      ? moment(this.state.searchListTab.endDate).format('yyyy-MM-DD')
      : moment().format('yyyy-MM-DD');
    const id = value?.Id ?? null;
    if (id) {
      this.props.getConsignmentByCustomerID(id, fromDate, toDate).then(() => {
        this.props.setReportSearchParams({
          Consignment: null
        });
      });
    }
  };

  onChangeTractorTrailerId(value) {
    this.setState({ TractorTrailer: value });
    this.props.setReportSearchParams({
      TractorTrailerId: value?.Id ?? null
    });
  }
  fetchReportsAll = () => {
    if (this.state?.TractorTrailer)
      this.props
        .fetchReportsAll({
          reportUrl: '/revenuebycarreport',
          page: 1,
          pageSize: 100,
          PlateNo: this.state?.TractorTrailer?.label,
          monthYear: this.props?.search?.month,
          isFetchMore: true
        })
        .then((res) => {
          const daysInMonth = moment(this.state.searchListTab.monthYear, 'MM-YYYY').daysInMonth();
          const mapData = preprocessingReportsForDetail(
            res?.value?.data?.data ?? [],
            this.props.pagination,
            this.props.dataSettings,
            false,
            daysInMonth
          );
          this.setState({ BasicSalary: mapData?.[0]?.BasicSalary });
        });
  };
  extractSearchParams(search = this.props.search, date = this.state) {
    const selectValue = search.searchValue;
    const searchListTab = date?.searchListTab;
    const searchParams = {
      TractorTrailerId: search?.TractorTrailerId ?? null,
      CustomerId: selectValue?.value ?? null,
      MonthYear: search.month,
      startDate: search.startDate ? search.startDate.format('yyyy-MM-DD') : '',
      endDate: search.endDate ? search.endDate.format('yyyy-MM-DD') : '',
      pageSize: 100,
      DateMode: getValue(searchListTab?.dateMode),
      ConsignmentCode: search.Consignment?.ConsignmentCode
    };
    searchParams.field = 'ConsignmentCode';
    searchParams.value = search.Consignment?.ConsignmentCode;
    return searchParams;
  }
  componentDidUpdate(prevProps) {
    if (this.props.search !== prevProps.search) {
      this.handleSearch();
    }
  }
  handleSearch = debounce((page = 1, search = this.props.search, date = this.state) => {
    this.fetchReportsAll();
    if (search.startDate && search.endDate) {
      const searchParams = this.extractSearchParams(search, date);
      this.setState({
        monthReport: search.month || moment(search.startDate).format('MM-yyyy'),
        startDate: search.startDate,
        endDate: search.endDate
      });
      this.fetchReports(TAB_INFO[this.state?.activeTab]?.searchUrl, page, this.props.pagination.pageSize, searchParams);
      this.setState({ searching: true });
    }
  });

  fetchReports = async (url, page, size, searchParams) => {
    this.props
      .fetchReports(url, page, size, searchParams)
      .then(() => {})
      .catch(() => {
        this.toastError();
      });
  };

  renderSearchForm = () => {
    const options = this.props[OPTIONS_INFO[0].name];
    const optionLabel = OPTIONS_INFO[0].label;
    const { searchListTab } = this.state;
    const listCar = this.props?.listCar?.map((car) => ({
      ...car,
      value: car.Id,
      label: car.PrePlateNo + '-' + car.PlateNo
    }));

    return (
      <Row className="mb-1">
        <Col lg={3} md={6} sm={12}>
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
        <Col lg={3} md={3} sm={12} className="select-customer">
          <Select
            ref={(ref) => (this.searchSelectRef = ref)}
            placeholder={TAB_INFO[this.state.activeTab].searchPlaceHolder}
            value={this.props.search.searchValue}
            onChange={(values) => this.onChangeCustomers(values)}
            options={normalizeToOptions(options, optionLabel)}
            isClearable
          />
        </Col>
        <Col lg={3} md={3} sm={12} className="select-customer">
          <Select
            ref={(ref) => (this.searchSelectRef = ref)}
            placeholder={TAB_INFO[this.state.activeTab].searchPlaceTractorTrailerId}
            value={this.state.TractorTrailer}
            onChange={(values) => this.onChangeTractorTrailerId(values)}
            options={listCar}
            isClearable
          />
        </Col>
        <Col>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew onChange={(page) => this.handleSearch(page)} {...this.props.pagination} />
          </InputGroup>
        </Col>
      </Row>
    );
  };

  changeActiveTab(activeTabId) {
    this.setState({
      activeTab: activeTabId
    });
    const searchParams = this.extractSearchParams(this.props.search);
    this.props.fetchSetupDialogColumns(TAB_INFO[activeTabId].screenName);
    if (searchParams.CustomerId) {
      Promise.all([
        this.fetchReports(TAB_INFO[activeTabId].searchUrl, 1, this.props.pagination.pageSize, searchParams)
      ]).catch(() => {
        this.toastError();
      });
    }
  }

  renderNav = () => {
    return (
      <Nav tabs>
        {TAB_INFO.map((tab, index) => (
          <NavItem key={index}>
            <NavLink
              style={{ cursor: 'pointer' }}
              active={this.state.activeTab === index}
              onClick={() => {
                this.changeActiveTab(index);
              }}
            >
              {tab.tabName}
            </NavLink>
          </NavItem>
        ))}
      </Nav>
    );
  };
  mapGrupData = (data) => {
    if (this.state?.TractorTrailer && data?.length > 0) {
      const obj = this.props.displayColumnInfos?.reduce((column, item) => {
        column[item.ColumnName] = [];
        return column;
      }, {});
      const newData = data?.reduce((list, item, index) => {
        const keys = Object.keys(list);

        keys.forEach((key) => {
          const itemValue = isNull(item[key])
            ? ''
            : Array.isArray(item[key])
            ? item[key].flat()?.reduce((total, item) => {
                total += convertToNumber(item);
                return total;
              }, 0)
            : item[key];
          list[key].push(itemValue);
        });

        return list;
      }, obj);
      newData.Salary = formatNumberToReadableString(this.state.BasicSalary);
      newData.Profit = formatNumberToReadableString(
        newData?.Diff?.reduce((total, item) => {
          total += convertToNumber(item);
          return total;
        }, 0) - convertToNumber(this.state.BasicSalary)
      );
      return [newData];
    }
    return data;
  };

  render = () => {
    const searchDate = this.props.search.month ? `tháng ${moment(this.props.search.month).format('MM-YYYY')}` : '';
    return (
      <Fragment>
        <ToastContainer containerId={'notificationToast'} position={toast.POSITION.TOP_CENTER} />
        <ReportForm
          {...TAB_INFO[this.state.activeTab]}
          initializeFetchParams={this.extractSearchParams(this.props.search)}
          exportTitle={`${TAB_INFO[this.state.activeTab].tabName} ${searchDate}`}
          reportTitle={`${TAB_INFO[this.state.activeTab].tabName} ${searchDate}`}
          extendsInfoExportDoc={TAB_INFO[this.state.activeTab].extendsInfoExportDoc}
          customNav={{ render: this.renderNav }}
          customSearch={{
            render: this.renderSearchForm,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching,
            customerName: this.state.customerName,
            monthReport: this.state.monthReport
          }}
          mapGrupData={this.mapGrupData}
          debitData={this.state.debitData}
          customSettings={this.state.activeTab === 1 ? settings : null}
          mapReport={{
            UnitPrice: formatNumberToReadableString,
            TransportFee: formatNumberToReadableString,
            ExtendsFee: formatNumberToReadableString,
            ServiceFee: formatNumberToReadableString,
            Total: formatNumberToReadableString,
            PaymentFee: formatNumberToReadableString,
            ReceiveWeight: formatNumberToReadableString,
            DeliveryWeight: formatNumberToReadableString,
            // Diff: formatNumberToReadableString,
            Summary: formatNumberToReadableString,
            IncurredFees: formatNumberToReadableString,
            Fees: formatNumberToReadableString,
            DeliveryFee: formatNumberToReadableString,
            DeliveryServiceFee: formatNumberToReadableString,
            Vat: formatNumberToReadableString,
            IncurredFeeAndOverTimeMoney: formatNumberToReadableString,
            LiftOnPayment: formatNumberToReadableString,
            OverTimeMoney: formatNumberToReadableString,
            IncurredFee: formatNumberToReadableString,
            DepartureDate: formmatDateToDDMMYYYYY,
            LawPayment: formatNumberToReadableString,
            IncurredPayment: formatNumberToReadableString,
            OtherPayment: formatNumberToReadableString,
            TyreFee: formatNumberToReadableString,
            TotalTruckingFeeNoVat: formatNumberToReadableString,
            TotalTruckingFee: formatNumberToReadableString,
            IncurredTruckingFee: formatNumberToReadableString,
            TruckingFee: formatNumberToReadableString,
            HighwayFee: formatNumberToReadableString,
            LiftdownFee: formatNumberToReadableString,
            TwowayFee: formatNumberToReadableString,
            TransferFee: formatNumberToReadableString,
            ShiftFee: formatNumberToReadableString,
            RentedTruckingFee: formatNumberToReadableString,
            abc: formatNumberToReadableString,
            SpendTotal: formatNumberToReadableString,
            Profit: formatNumberToReadableString,

            HighLiftDown: formatNumberToReadableString,
            SupportLiftDown: formatNumberToReadableString,
            Highway: formatNumberToReadableString,
            Liftdown: formatNumberToReadableString,
            MealAllowance: formatNumberToReadableString,
            Other: formatNumberToReadableString,
            Shift: formatNumberToReadableString,
            Repair: formatNumberToReadableString,
            Transfer: formatNumberToReadableString,
            TravelAllowance: formatNumberToReadableString,
            Twoway: formatNumberToReadableString,
            MealNight: formatNumberToReadableString,
            OilPrice: formatNumberToReadableString,
            StandardOil: formatNumberToReadableString,
            OilMoney: formatNumberToReadableString,
            RepairFee: formatNumberToReadableString,
            HighLiftDownFee: formatNumberToReadableString,
            SupportLiftDownFee: formatNumberToReadableString
          }}
          columnsFixed={3}
        />
      </Fragment>
    );
  };
}

function mapStateToProps(state) {
  return {
    // allCustomers: state.customerStore.allCustomers,
    ...state.reportStore,
    listCar: state.oilNormReducers.listCar,
    allCustomers: state.customerStore.allCustomersByType?.data,
    allTransportCompanies: state.transportCompanyStore.transportCompany.data,
    allDepartments: normalizeToOptions(state.departmentStore.allData, 'DepartmentName'),
    pagination: state.reportStore.pagination,
    alertMessage: state.vehicleInfoStore.alertMessage,
    search: state.reportStore.search,
    sumByCustomer: state.truckingFeeSummaryStore.sumByCustomer,
    sumByTransportCompany: state.truckingFeeSummaryStore.sumByTransportCompany,
    consignments: state.customerStore.consignments,
    dataSettings: state.settingInfoStore.dataSettings,
    displayColumnInfos: state.setupDialogStore.displayColumnInfos
  };
}

export default connect(mapStateToProps, {
  actionGetAllCustomersByType,
  fetchSetupDialogColumns,
  actionGetAllTransportCompany,
  fetchReports,
  fetchReportsAll,
  setReportSearchParams,
  actionGetAllDepartment,
  getSumByTransportCompany,
  getSumByCustomers,
  getConsignmentByCustomerID,
  actionGetCars
})(TruckingFeeReport);
