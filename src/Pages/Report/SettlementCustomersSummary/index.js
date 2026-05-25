import React, { Fragment } from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import Select from "react-select";
import { toast, ToastContainer } from "react-toastify";
import {
  Col,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Nav,
  NavItem,
  NavLink,
  Row,
} from "reactstrap";
import {
  actionGetAllCustomersByType,
  actionGetAllDepartment,
  actionGetAllTransportCompany,
  fetchReports,
  fetchSetupDialogColumns,
  getConsignmentByCustomerID,
  getSumByCustomers,
  getSumByTransportCompany,
  setReportSearchParams,
} from "actions";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  CUSTOMER_TYPE,
  DEFAULT_PAGE_SIZE,
  PAGE_SIZE_FOR_SETTLEMENT_CUSTOMERS_REPORT,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import { headerPaging } from "const/styleConstant";
import moment from "moment";
import CustomizePaginationNew from "views/CustomizePaginationNew";

import ReportForm from "./Form";
import {
  extendsInfoDocumentForSample1,
  extendsInfoDocumentForSample2,
  extendsInfoDocumentForSample3,
  extendsInfoDocumentForSample4,
  extendsInfoDocumentForSample5,
  extendTableHandlingFee,
  preprocessingHandlingFee,
  preprocessingSettlementCustomerEx1,
  preprocessingSettlementCustomerEx2,
  preprocessingSettlementCustomerEx3,
  preprocessingSettlementCustomerEx4,
} from "./utils";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-toastify/dist/ReactToastify.css";
import "Pages/Report/Form/react_dates_overrides.css";
import "./style.css";

// const ExcelColumn = ReactExport.ExcelFile.ExcelColumn;

const FIRST_TAB = 0;

const settings = {
  all: {
    disableMoving: false,
    disableBtnCheckbox: false,
  },
};

const OPTIONS_INFO = [
  {
    name: "allCustomers",
    label: (item) => {
      return item.PreConsignmentCode
        ? `${item.CustomerName} (${item.PreConsignmentCode})`
        : item.CustomerName;
    },
    searchFieldName: "customerId",
  },
  {
    name: "allTransportCompanies",
    label: (item) => {
      return item.PreConsignmentCode
        ? `${item.CustomerName} (${item.PreConsignmentCode})`
        : item.CustomerName;
    },
    searchFieldName: "transportCompanyId",
  },
  {
    name: "allCustomers",
    label: (item) => {
      return item.PreConsignmentCode
        ? `${item.CustomerName} (${item.PreConsignmentCode})`
        : item.CustomerName;
    },
    searchFieldName: "customerId",
  },
];
export const screenNames = [
  "SettlementFollowCustomerEx1",
  "SettlementFollowCustomerEx2",
  "SettlementFollowCustomerEx3",
  "ComparingFreight",
  "HandlingFee", // phí làm hàng
];
const aggregations = [
  [{ index: "Total", func: "sum", maskIndex: "TotalAmount" }],
  [
    { index: "DeliveryWeight", func: "sum" },
    { index: "Diff", func: "sum" },
    { index: "TransportFee", func: "sum" },
    { index: "ExtendsFee", func: "sum" },
    { index: "ServiceFee", func: "sum" },
    { index: "Total", func: "sum" },
    { index: "ReceiveWeight", func: "sum" },
    { index: "AfterVAT", func: "sum" },
  ],
  [
    { index: "PaymentFee", func: "sum" },
    { index: "TransportFee", func: "sum" },
    { index: "Total", func: "sum", maskIndex: "TotalAmount" },
    { index: "AfterVAT", func: "sum" },
  ],
  [
    { index: "UnitPrice", func: "sum", maskIndex: "TotalAmount" },
    { index: "AfterVAT", func: "sum" },
  ],
  [
    { index: "IncurredFees", func: "sum" },
    { index: "Fees", func: "sum" },
    { index: "Total", func: "sum" },
    { index: "LiftOnPayment", func: "sum" },
    { index: "LiftOffPayment", func: "sum" },
    { index: "AfterVAT", func: "sum" },
  ],
  [
    { index: "20", func: "sum" },
    { index: "40", func: "sum" },
    { index: "LCL", func: "sum" },
    { index: "Vat", func: "sum" },
    { index: "Total", func: "sum" },
    { index: "Summary", func: "sum" },
    { index: "DeliveryServiceFee", func: "sum" },
    { index: "DeliveryFee", func: "sum" },
    { index: "Vat", func: "sum" },
    { index: "IncurredFeeAndOverTimeMoney", func: "sum" },
    { index: "AfterVAT", func: "sum" },
  ],
];

const modeDates = [
  {
    value: 1,
    label: "Theo ngày tạo lô",
  },
  {
    value: 2,
    label: "Theo ngày thanh toán",
  },
];

const TAB_INFO = [
  {
    tabName: "Quyết toán chi hộ",
    title: "Quyết toán chi hộ",
    screenName: screenNames[0],
    // reportUrl: '/TruckingFee/SearchByField',
    searchUrl: "/CustomerSettlement/PaymentBehalfReport",
    reportTitle: "Quyết toán chi hộ",
    tableTitle: "Quyết toán chi hộ",
    searchPlaceHolder: "Chọn khách hàng",
    preprocessingReportsFunc: preprocessingSettlementCustomerEx1,
    extendsInfoExportDoc: extendsInfoDocumentForSample1,
    aggregations: aggregations[0],
    // extendRow: true
  },
  {
    tabName: "Bảng kê thanh toán cước",
    title: "Bảng kê thanh toán cước",
    screenName: screenNames[1],
    // reportUrl: '/TruckingFee/SearchByField',
    searchUrl: "/CustomerSettlementSummary/getFreightPayment",
    reportTitle: "Bảng kê thanh toán cước",
    tableTitle: "Bảng kê thanh toán cước",
    searchPlaceHolder: "Chọn khách hàng",
    preprocessingReportsFunc: preprocessingSettlementCustomerEx2,
    extendsInfoExportDoc: extendsInfoDocumentForSample2,
    aggregations: aggregations[1],
    extendRow: true,
  },
  {
    tabName: "Bảng kê cước vận chuyển",
    title: "Bảng kê cước vận chuyển",
    screenName: screenNames[2],
    // reportUrl: '/customerTruckingFeereport/DetailTruckingFeeList',
    searchUrl: "/CustomerSettlementSummary/getFreightList",
    reportTitle: "Bảng kê cước vận chuyển",
    tableTitle: "Bảng kê cước vận chuyển",
    searchPlaceHolder: "Chọn khách hàng",
    preprocessingReportsFunc: preprocessingSettlementCustomerEx3,
    extendsInfoExportDoc: extendsInfoDocumentForSample3,
    aggregations: aggregations[2],
    filterBy: { ConsignmentGoodsType: "select" },
    extendRow: true,
  },
  {
    tabName: "Bảng đối chiếu cước vận chuyển",
    title: "Bảng đối chiếu cước vận chuyển",
    screenName: screenNames[3],
    // reportUrl: '/TruckingFee/SearchByField',
    searchUrl: "/CustomerSettlementSummary/getComparingFreight",
    reportTitle: "Bảng đối chiếu cước vận chuyển",
    tableTitle: "Bảng đối chiếu cước vận chuyển",
    searchPlaceHolder: "Chọn khách hàng",
    preprocessingReportsFunc: preprocessingSettlementCustomerEx4,
    extendsInfoExportDoc: extendsInfoDocumentForSample4,
    aggregations: aggregations[4],
    extendRow: true,
  },
  {
    tabName: "Bảng kê chi tiết phí làm hàng",
    title: "Bảng kê chi tiết chi phí làm hàng",
    screenName: screenNames[4],
    searchUrl: "/CustomerSettlement/HandlingFee",
    reportTitle: "Bảng kê chi tiết chi phí làm hàng",
    tableTitle: "Bảng kê chi tiết chi phí làm hàng",
    searchPlaceHolder: "Chọn khách hàng",
    preprocessingReportsFunc: preprocessingHandlingFee,
    extendsInfoExportDoc: extendsInfoDocumentForSample5,
    aggregations: aggregations[5],
    extendTable: extendTableHandlingFee,
    extendTableId: "HandlingFeeExtendTable",
  },
  // {
  //   tabName: 'Bảng kê chi tiết phí làm hàng',
  //   title: 'Bảng kê chi tiết chi phí làm hàng',
  //   screenName: screenNames[4],
  //   searchUrl: '/CustomerSettlement/HandlingFee',
  //   reportTitle: 'Bảng kê chi tiết chi phí làm hàng',
  //   tableTitle: 'Bảng kê chi tiết chi phí làm hàng',
  //   searchPlaceHolder: 'Chọn khách hàng',
  //   preprocessingReportsFunc: preprocessingHandlingFee,
  //   extendsInfoExportDoc: extendsInfoDocumentForSample5,
  //   aggregations: aggregations[4],
  //   extendTable: extendTableHandlingFee,
  //   extendTableId: 'HandlingFeeExtendTable'
  // }
];

class TruckingFeeReport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      // exportDropDownOpen: false,
      // isShowModelDetail: false,
      showSearch: true,
      activeTab: FIRST_TAB,
      searchListTab: {
        customerId: "",
        monthYear: moment().format("MM-yyyy"),
        startDate: moment().startOf("month").format("yyyy-MM-DD"),
        endDate: moment().format("yyyy-MM-DD"),
        dateMode: modeDates[0],
      },
      searchValue: "",
      customerName: {},
      monthReport: moment().format("MM-yyyy"),
      debitData: null,
    };
  }

  componentDidMount() {
    Promise.all([
      this.props.actionGetAllCustomersByType(CUSTOMER_TYPE.CUSTOMER),
      this.props.actionGetAllTransportCompany(CUSTOMER_TYPE.TRANSPORT_COMPANY),
      this.props.actionGetAllDepartment(),
    ]).catch((err) => {
      this.toastError();
    });
  }

  toastSuccess = () => {
    if (this.toast) {
      toast.dismiss(this.toast);
    }
    this.toast = toast.info(this.props.reportAlertMessage, {
      containerId: "notificationToast",
      autoClose: TIME_SHOW_ALERT_MESS,
    });
  };

  toastError = () => {
    if (this.toast) {
      toast.dismiss(this.toast);
    }
    this.toast = toast.error(this.props.alertMessage, {
      containerId: "notificationToast",
      autoClose: TIME_SHOW_ALERT_MESS,
    });
  };

  onHandleDateChange(startDate, endDate) {
    const fromDate = startDate
      ? moment(startDate).format("yyyy-MM-DD")
      : moment().startOf("month").format("yyyy-MM-DD");
    const toDate = endDate
      ? moment(endDate).format("yyyy-MM-DD")
      : moment().format("yyyy-MM-DD");
    this.props.setReportSearchParams({
      startDate,
      endDate,
    });
    this.setState({
      searchListTab: {
        ...this.state.searchListTab,
        startDate: startDate,
        endDate: endDate,
      },
    });
    const search = {
      ...this.props.search,
      startDate,
      endDate,
    };
    const date = {
      ...this.state,
      searchListTab: {
        ...this.state.searchListTab,
        startDate: startDate,
        endDate: endDate,
      },
    };
    const page = 1;
    this.handleSearch(page, search, date);
    const id = this.props.search.searchValue?.Id ?? null;
    if (id) this.props.getConsignmentByCustomerID(id, fromDate, toDate);
  }

  handleOnMonthChange(event) {
    const value = event.target.value;
    // console.log('handleOnMonthChange ', value);
    this.props.setReportSearchParams({
      month: value,
    });
    this.setState({
      searchListTab: { ...this.state.searchListTab, monthYear: value },
    });
  }

  onChangeCustomers = (value) => {
    this.props.setReportSearchParams({
      searchValue: value,
    });
    this.setState({
      searchListTab: {
        ...this.state.searchListTab,
        CustomerId: value?.value ? value.value : "",
      },
      searchValue: value?.value ? value.value : "",
      customerName: {
        name: value.label,
        address: value.Address,
        taxIdNo: value.TaxIdNo,
      },
    });
    const search = {
      ...this.props.search,
      searchValue: value,
    };
    const date = {
      ...this.state,
      searchListTab: {
        ...this.state.searchListTab,
        CustomerId: value?.value ? value.value : "",
      },
      searchValue: value?.value ? value.value : "",
      customerName: {
        name: value.label,
        address: value.Address,
        taxIdNo: value.TaxIdNo,
      },
    };
    const page = 1;
    this.handleSearch(page, search, date);
    const fromDate = this.state.searchListTab.startDate
      ? moment(this.state.searchListTab.startDate).format("yyyy-MM-DD")
      : moment().startOf("month").format("yyyy-MM-DD");
    const toDate = this.state.searchListTab.endDate
      ? moment(this.state.searchListTab.endDate).format("yyyy-MM-DD")
      : moment().format("yyyy-MM-DD");
    const id = value?.Id ?? null;
    if (id) {
      this.props
        .getConsignmentByCustomerID(id, fromDate, toDate)
        .then((res) => {
          this.props.setReportSearchParams({
            Consignment: null,
          });
        });
    }
  };

  onChangeSearchConsignmentValue = (e) => {
    this.props.setReportSearchParams({
      Consignment: e ?? null,
    });
    this.setState({
      Consignment: e?.CustomerId ?? "",
    });
    const debitData = e ? e : null;
    if (debitData) {
      this.setState({
        debitData: {
          mess: debitData.Customer?.CustomerName
            ? debitData.Customer.CustomerName.toUpperCase()
            : "",
          ConsignmentCode: debitData.ConsignmentCode
            ? debitData.ConsignmentCode
            : "",
          CustomsDeclarationNo: debitData.CustomsDeclarationNo
            ? debitData.CustomsDeclarationNo
            : "",
          VesselNo: debitData.VesselNo ? debitData.VesselNo : "",
          PortDeport:
            debitData.GoodTypeId === 1
              ? debitData.PortDeport?.Address
                ? debitData.PortDeport.Address
                : ""
              : debitData.Destination
                ? debitData.Destination.Address
                : "",
          Destination:
            debitData.GoodTypeId === 1
              ? debitData.Destination
                ? debitData.Destination.Address
                : ""
              : debitData.PortDeport?.Address
                ? debitData.PortDeport.Address
                : "",
          BillBookingNo: debitData.BillBookingNo ? debitData.BillBookingNo : "",
          TruckingTypeId: debitData.TruckingTypeId
            ? debitData.TruckingTypeId
            : "",
          TotalWeight: debitData.TotalWeight ? debitData.TotalWeight : 0,
          ContQuantity: debitData.ContQuantity ? debitData.ContQuantity : 0,
          PackageQuantity: debitData.PackageQuantity
            ? debitData.PackageQuantity
            : 0,
          Vat: debitData.Vat ?? null,
          AddressCustomer: debitData?.Customer?.Address || "",
        },
      });
    } else {
      this.setState({ debitData: null });
    }
    this.handleSearch(1, { ...this.props.search, Consignment: e ?? null });
  };

  changeKeyEnterText = (e) => {
    if (e.key === "Enter") {
      this.handleSearch();
    }
  };

  changeModeDate = (item) => {
    if (item) {
      this.setState({
        searchListTab: {
          ...this.state.searchListTab,
          dateMode: item,
        },
      });
      const search = this.props.search;
      const date = {
        ...this.state,
        searchListTab: {
          ...this.state.searchListTab,
          dateMode: item,
        },
      };
      const page = 1;
      this.handleSearch(page, search, date);
    }
  };

  extractSearchParams(search = this.props.search, date = this.state) {
    const selectValue = search.searchValue;

    const searchListTab = date?.searchListTab;
    const searchParams = {
      CustomerId: selectValue?.value ?? null,
      MonthYear: search.month,
      startDate: search.startDate ? search.startDate.format("yyyy-MM-DD") : "",
      endDate: search.endDate ? search.endDate.format("yyyy-MM-DD") : "",
      DateMode: getValue(searchListTab?.dateMode),
      ConsignmentCode: search.Consignment?.ConsignmentCode,
    };
    // if (this.state.activeTab === 1 || this.state.activeTab === 3 ||) {
    searchParams.field = "ConsignmentCode";
    searchParams.value = search.Consignment?.ConsignmentCode;
    // }
    return searchParams;
  }

  handleSearch = (page, search = this.props.search, date = this.state, pageSize = this.props.pagination.pageSize) => {
    if (search.startDate && search.endDate) {
      const searchParams = this.extractSearchParams(search, date);
      this.setState({
        monthReport: search.month || moment(search.startDate).format("MM-yyyy"),
        startDate: search.startDate,
        endDate: search.endDate,
      });
      this.fetchReports(
        TAB_INFO[this.state?.activeTab]?.searchUrl,
        page,
        pageSize,
        searchParams,
      );
      this.setState({ searching: true });
    }
  };

  fetchReports(url, page, size, searchParams) {
    this.props
      .fetchReports(url, page, size, searchParams)
      .then((res) => {})
      .catch((err) => {
        this.toastError();
      });
  }

  onShowHideSearch = () => {
    const currentValue = !this.state.showSearch;
    this.setState({ showSearch: currentValue });
  };

  renderSearchForm = () => {
    const cardBorderStyle = this.state.showSearch
      ? {
          border: "1px solid #c8ced3",
          borderRadius: 5,
        }
      : {
          borderTop: "1px solid #c8ced3",
          borderLeft: "none",
          borderRight: "none",
          borderBottom: "none",
          borderRadius: 0,
        };
    // console.log('selectRef', this.searchSelectRef);
    const options = this.props[OPTIONS_INFO[0].name];
    const optionLabel = OPTIONS_INFO[0].label;
    const { searchListTab } = this.state;
    // const departmentOptionLabel = 'Abbr';
    return (
      // <Row className={`align-items-center mb-3 ${this.state.showSearch ? 'search-expand' : 'search-collapsed'}`}>
      <Row>
        <Col lg={2} md={4} sm={12} className="mb-1">
          <Select
            placeholder="Chọn ngày tìm kiếm"
            value={searchListTab.dateMode}
            onChange={(value) => this.changeModeDate(value)}
            options={modeDates}
            isClearable={false}
          />
        </Col>
        <Col lg={2} md={4} sm={12} className="select-customer mb-1">
          <Select
            ref={(ref) => (this.searchSelectRef = ref)}
            placeholder={TAB_INFO[this.state.activeTab].searchPlaceHolder}
            value={this.props.search.searchValue}
            onChange={(values) => this.onChangeCustomers(values)}
            options={normalizeToOptions(options, optionLabel)}
            // isClearable
          />
        </Col>
        <Col lg={2} md={4} sm={12} className="select-customer mb-1">
          <Select
            ref={(ref) => (this.searchSelectRef = ref)}
            placeholder="Chọn mã lô"
            value={this.props.search?.Consignment}
            onChange={(e) => this.onChangeSearchConsignmentValue(e)}
            options={normalizeToOptions(
              this.props.consignments,
              "ConsignmentCode",
            )}
            isClearable
          />
        </Col>
        <Col lg={6} md={12} sm={12} className="mb-1">
          <InputGroup>
            <InputGroupAddon addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"></i>
              </InputGroupText>
            </InputGroupAddon>
            <DateRangePicker
              startDate={this.props.search.startDate}
              startDatePlaceholderText="Từ ngày"
              endDatePlaceholderText="Đến ngày"
              startDateId="startDate"
              endDate={this.props.search.endDate}
              endDateId="endDate"
              onDatesChange={({ startDate, endDate }) =>
                this.onHandleDateChange(startDate, endDate)
              }
              focusedInput={this.state.focusedInput}
              onFocusChange={(focusedInput) => this.setState({ focusedInput })}
              isOutsideRange={(day) => false}
              enableOutsideDays
              minimumNights={0}
              displayFormat="DD/MM/YYYY"
              // displayFormat={() => getDefaultBrowserDateFormatString()}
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
              onChange={(page, pageSize) => this.handleSearch(page, this.props.search, this.state, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.handleSearch(page, this.props.search, this.state, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  changeActiveTab(activeTabId) {
    this.setState({
      activeTab: activeTabId,
    });
    const searchParams = this.extractSearchParams(this.props.search);
    this.props.fetchSetupDialogColumns(TAB_INFO[activeTabId].screenName);
    Promise.all([
      this.fetchReports(
        TAB_INFO[activeTabId].searchUrl,
        1,
        this.props.pagination.pageSize,
        searchParams,
      ),
    ]).catch((err) => {
      this.toastError();
    });
  }

  renderNav = () => {
    return (
      <Nav tabs>
        {TAB_INFO.map((tab, index) => (
          <NavItem key={index}>
            <NavLink
              style={{ cursor: "pointer" }}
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

  render() {
    const searchDate = this.props.search.month
      ? `tháng ${moment(this.props.search.month).format("MM-YYYY")}`
      : "";
    return (
      <Fragment>
        <ToastContainer
          containerId={"notificationToast"}
          position={toast.POSITION.TOP_CENTER}
        />
        <ReportForm
          {...TAB_INFO[this.state.activeTab]}
          initializeFetchParams={this.extractSearchParams(this.props.search)}
          exportTitle={`${TAB_INFO[this.state.activeTab].tabName} ${searchDate}`}
          reportTitle={`${TAB_INFO[this.state.activeTab].tabName} ${searchDate}`}
          extendsInfoExportDoc={
            TAB_INFO[this.state.activeTab].extendsInfoExportDoc
          }
          aggregationsSummary={TAB_INFO[this.state.activeTab].aggregations}
          customNav={{ render: this.renderNav }}
          customSearch={{
            render: this.renderSearchForm,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching,
            customerName: this.state.customerName,
            monthReport: this.state.monthReport,
            searchListTab: this.state.searchListTab,
          }}
          paginationTable={this.renderPagination()}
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
            Diff: formatNumberToReadableString,
            Summary: formatNumberToReadableString,
            IncurredFees: formatNumberToReadableString,
            Fees: formatNumberToReadableString,
            DeliveryFee: formatNumberToReadableString,
            DeliveryServiceFee: formatNumberToReadableString,
            Vat: formatNumberToReadableString,
            IncurredFeeAndOverTimeMoney: formatNumberToReadableString,
            // CreateDate: formmatDateToDDMMYYYYY,
            LiftOnPayment: formatNumberToReadableString,
            OverTimeMoney: formatNumberToReadableString,
            IncurredFee: formatNumberToReadableString,

            LawPayment: formatNumberToReadableString,
            IncurredPayment: formatNumberToReadableString,
            OtherPayment: formatNumberToReadableString,
            TyreFee: formatNumberToReadableString,
            TotalTruckingFeeNoVat: formatNumberToReadableString,
            TotalTruckingFee: formatNumberToReadableString,
            IncurredTruckingFee: formatNumberToReadableString,
            TruckingFeeTotalMoney: formatNumberToReadableString,
            TotalTranstportFee: formatNumberToReadableString,
            FeeTotalNoVat: formatNumberToReadableString,
            TruckingFeeTotalNoVat: formatNumberToReadableString,
            TranstportFeesTotalNoVat: formatNumberToReadableString,
            TruckingFeePrice: formatNumberToReadableString,
            SumaryContractVAT: formatNumberToReadableString,
            ReceiveSumaryContract: formatNumberToReadableString,
            ReceiveSumaryContractVAT: formatNumberToReadableString,
            ReceiveSumaryReal: formatNumberToReadableString,
            ReceiveSumaryRealVAT: formatNumberToReadableString,
          }}
          columnsFixed={3}
        />
      </Fragment>
    );
  }
}

function mapStateToProps(state) {
  return {
    // allCustomers: state.customerStore.allCustomers,
    ...state.reportStore,
    allCustomers: state.customerStore.allCustomersByType?.data,
    allTransportCompanies: state.transportCompanyStore.transportCompany.data,
    allDepartments: normalizeToOptions(
      state.departmentStore.allData,
      "DepartmentName",
    ),
    pagination: state.reportStore.pagination,
    alertMessage: state.vehicleInfoStore.alertMessage,
    search: state.reportStore.search,
    sumByCustomer: state.truckingFeeSummaryStore.sumByCustomer,
    sumByTransportCompany: state.truckingFeeSummaryStore.sumByTransportCompany,
    consignments: state.customerStore.consignments,
  };
}

export default connect(mapStateToProps, {
  actionGetAllCustomersByType,
  fetchSetupDialogColumns,
  actionGetAllTransportCompany,
  fetchReports,
  setReportSearchParams,
  actionGetAllDepartment,
  getSumByTransportCompany,
  getSumByCustomers,
  getConsignmentByCustomerID,
})(TruckingFeeReport);
