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
  actionGetCars,
  actionGetEmployeesByTransportCompanyID,
  fetchReports,
  fetchSetupDialogColumns,
  getSumByCustomers,
  getSumByTransportCompany,
  setReportSearchParams,
} from "actions";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  preprocessingTruckingFeeReportDeliverySummary,
  preprocessingTruckingFeeReportsByCustomer,
  preprocessingTruckingFeeReportsByTransportCompany,
} from "commons/TruckingFeeReportUtils";
import { composeDriverName } from "commons/utils";
import { CUSTOMER_TYPE, TIME_SHOW_ALERT_MESS } from "const/common";
import { headerPaging } from "const/styleConstant";
import httpClient from "HttpClient";
import moment from "moment";
import ReportForm from "Pages/Report/Form";
import CustomizePaginationNew from "views/CustomizePaginationNew";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-toastify/dist/ReactToastify.css";
import "Pages/Report/Form/react_dates_overrides.css";
import "./react_dates_overrides.css";
// const ExcelColumn = ReactExport.ExcelFile.ExcelColumn;

const FIRST_TAB = 0;
// const CUSTOMER_TAB = 0;
// const CAR_OWNER_TAB = 1;
// const MAIN_TRANSPORT_COMPANY_ID = 1;

const OPTIONS_INFO = [
  {
    name: "allCustomers",
    label: "CustomerName",
    searchFieldName: "customerId",
  },
  {
    name: "allTransportCompanies",
    label: "CustomerName",
    searchFieldName: "transportCompanyId",
  },
  {
    name: "allCustomers",
    label: "CustomerName",
    searchFieldName: "customerId",
  },
];

const TAB_INFO = [
  {
    tabName: "Báo cáo cước phí theo khách hàng",
    title: "Báo cáo cước phí theo khách hàng",
    screenName: "TruckingFeeReportByCustomer",
    reportUrl: "/customerTruckingFeereport",
    searchUrl: "/customerTruckingFeereport",
    reportTitle: "Báo cáo cước phí theo khách hàng",
    tableTitle: "Bảng cước phí theo khách hàng",
    searchPlaceHolder: "Chọn khách hàng",
    preprocessingReportsFunc: preprocessingTruckingFeeReportsByCustomer,
  },
  {
    tabName: "Báo cáo cước phí theo chủ xe",
    title: "Báo cáo cước phí theo chủ xe",
    screenName: "TruckingFeeReportByTransportCompany",
    reportUrl: "/customerTruckingFeereport/TransportCompanyTruckingFeeReport",
    searchUrl: "/customerTruckingFeereport/TransportCompanyTruckingFeeReport",
    reportTitle: "Báo cáo cước phí theo chủ xe",
    tableTitle: "Bảng cước phí theo chủ xe",
    searchPlaceHolder: "Chọn khách hàng",
    preprocessingReportsFunc: preprocessingTruckingFeeReportsByTransportCompany,
  },
  {
    tabName: "Bảng kê cước vận chuyển",
    title: "Bảng kê cước vận chuyển",
    screenName: "TruckingFeeReporrDeliverySummary",
    reportUrl: "/customerTruckingFeereport/DetailTruckingFeeList",
    searchUrl: "/customerTruckingFeereport/DetailTruckingFeeList",
    reportTitle: "Bảng kê cước vận chuyển",
    tableTitle: "Bảng kê cước vận chuyển",
    searchPlaceHolder: "Chọn khách hàng",
    preprocessingReportsFunc: preprocessingTruckingFeeReportDeliverySummary,
  },
];

const status = [
  {
    value: 1,
    label: "Vận chuyển",
  },
  {
    value: 2,
    label: "Hủy, trễ",
  },
];

const summaryBy = [
  "TruckingFee",
  "TruckingFeeContract",
  "RentedTruckingFee",
  "ReceiveWeight",
  "DeliveryWeight",
  "TotalTruckingFee",
  "Deff",
  "SavedShift",
  "TicketMoney",
  "MealMoney",
  "LawMoney",
  "IncurredMoney",
  "OtherMoney",
  "LiftingFees",
  "PuttingFees",
  "LawFees",
  "IncurredFees",
  "OtherFees",
  "OilMoney",
  "IncurredTransfer",
  "PackageNo",
  "TotalPayment",
  "TotalInput",
  "TotalOutput",
  "ContractCost",
  "TotalFee",
  "IncurredFee",
  "PaymentFee",
  { index: "CustomerAdvance", getValue: functionGetInputValue, func: "sum" },
  "Remain",
  "DiffCost",
  "Total",
  "Vat",
  "StandardOilTotal",
  "LoadDistance",
  "OtherFee",
  "TravelAllowance",
  "TravelAllowanceWithoutOtherFee",
  "CustomeFee",
];
const PAGE_SIZE = import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE;
const searchAllPageSize = 1000000;
class TruckingFeeReport extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      showSearch: true,
      activeTab: FIRST_TAB,
      searchListTab: {
        customerId: "",
        statusId: "",
        fromDate: moment().startOf("month"),
        toDate: moment(),
      },
      searchValue: "",
      employees: [],
      searchFilterBy: {},
    };
  }

  componentDidMount() {
    const searchParams = this.extractSearchParams(this.props.search);
    this.onChangeStatusReport(status[0].value);
    Promise.all([
      this.props.actionGetAllCustomersByType(CUSTOMER_TYPE.CUSTOMER),
      this.props.actionGetAllTransportCompany(CUSTOMER_TYPE.TRANSPORT_COMPANY),
      this.props.actionGetAllDepartment(),
      this.props.getSumByTransportCompany(
        1,
        import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE,
        searchParams,
      ),
      this.props.getSumByCustomers(
        1,
        import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE,
        searchParams,
      ),
      this.props.actionGetEmployeesByTransportCompanyID(1),
    ]).catch((err) => {
      this.toastError();
    });
    this.props.actionGetCars();
  }

  componentWillReceiveProps(nextProps) {
    if (
      this.props.employees !== nextProps.employees &&
      nextProps.employees?.length
    ) {
      this.setState({
        employees: normalizeToOptions(nextProps.employees, composeDriverName),
      });
    }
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
    this.toast = toast.error(this.props.reportAlertMessage, {
      containerId: "notificationToast",
      autoClose: TIME_SHOW_ALERT_MESS,
    });
  };
  handleOnMonthChange(fromDate, toDate) {
    this.props.setReportSearchParams({
      fromDate: fromDate ? moment(fromDate).format("yyyy-MM-DD") : "",
      toDate: toDate ? moment(toDate).format("yyyy-MM-DD") : "",
    });
    this.setState({
      searchListTab: {
        ...this.state.searchListTab,
        fromDate: fromDate,
        toDate: toDate,
      },
    });
    const search = {
      ...this.props.search,
      fromDate: fromDate,
      toDate: toDate,
    };
    const page = 1;
    this.handleSearch(page, search);
  }

  onChangeCarSelect = (value) => {
    this.props.setReportSearchParams({
      searchValue: value,
    });
    this.setState({
      searchListTab: {
        ...this.state.searchListTab,
        customerId: value?.value ? value.value : "",
      },
      searchValue: value,
    });
  };

  onChangeStatusReport = (value) => {
    const id = value
      ? value.value === 2
        ? [35, 36]
        : [9, 10, 11, 28, 59, 97]
      : [];
    this.props.setReportSearchParams({
      statusId: id.join(),
    });
    this.setState({
      searchListTab: {
        ...this.state.searchListTab,
        statusId: id.join(),
      },
    });
    const search = {
      ...this.props.search,
      statusId: id.join(),
    };

    this.handleSearch(1, search);
  };

  onChangeDepartmentSelect = (value) => {
    this.props.setReportSearchParams({
      departmentId: value,
    });
  };

  onChangeFilterBy = (value) => {
    value.PlateNo = value?.PlateNo ?? value?.Car;
    const {
      CustomerName,
      TransportCompany,
      Customer,
      PlateNo,
      Car,
      TypeConsignmentGoods,
      ...res
    } = value;
    const getId = (array) => {
      return array.reduce(
        (no, index) => (!no ? index.Id : no + "," + index.Id),
        "",
      );
    };

    const searchValue = {
      ...res,
      PlateNo: getId(value?.PlateNo || value?.Car || []),
      customerId: getId(value?.Customer || value?.CustomerName || []),
      TransportCompany: getId(value?.TransportCompany || []),
      TypeConsignmentGoods: getId(value?.TypeConsignmentGoods || []),
    };
    const { onSearch, ...baseFilter } = this.getFillterBy();
    const searchParams = Object.keys(baseFilter).reduce(
      (params, key) => ({ ...params, [key]: searchValue[key] }),
      {},
    );
    console.log(searchValue);
    searchParams.customerId = searchValue?.customerId;
    this.props.setReportSearchParams({ searchParamsFillter: searchParams });
    // this.handleSearch();
  };

  componentDidUpdate(prevProps, prevState) {
    if (this.props.search !== prevProps.search) {
      this.handleSearch();
    }
  }

  getFillterBy = () => {
    const customers = this.props?.allCustomers?.map((customer) => ({
      ...customer,
      value: customer.Id,
      label: customer.CustomerName,
    }));
    const TransportCompany = this.props?.allCustomers?.map((customer) => ({
      ...customer,
      value: customer.Id,
      label: customer.PreConsignmentCode,
    }));
    const listCar = this.props?.listCar?.map((car) => ({
      ...car,
      value: car.Id,
      label: car.PrePlateNo + " - " + car.PlateNo,
    }));

    const TypeConsignmentGoods = [
      { Id: 1, value: 1, label: "Hàng nhập" },
      { Id: 2, value: 2, label: "Hàng xuất" },
    ];
    let filterBy = {};
    switch (this.state?.activeTab) {
      case 0:
        filterBy = {
          Customer: { options: customers },
          ConsignmentCode: "input",
          ContSerialNo: "input",
          TypeConsignmentGoods: { options: TypeConsignmentGoods },
          PlateNo: { options: listCar },
          BillBookingNo: "input",
          CustomsDeclarationNo: "input",
        };
        break;
      case 1:
        filterBy = {
          TransportCompany: { options: TransportCompany },
          ConsignmentCode: "input",
          TypeConsignmentGoods: { options: TypeConsignmentGoods },
          Customer: { options: customers },
          ContSerialNo: "input",
          PlateNo: { options: listCar },
          BillBookingNo: "input",
          CustomsDeclarationNo: "input",
        };
        break;
      case 2:
        filterBy = {
          PlateNo: { options: listCar },
          CustomerName: { options: customers },
          Car: { options: listCar },
          ContNo: "input",
          TypeConsignmentGoods: { options: TypeConsignmentGoods },
          BillBookingNo: "input",
          CustomsDeclarationNo: "input",
        };

        break;
      default:
    }
    filterBy = {
      ...filterBy,
      onSearch: this.onChangeFilterBy,
    };
    return filterBy;
  };
  extractSearchParams = (search = this.props.search) => {
    const searchParamsFillter =
      search?.searchValue || {}
        ? Array.isArray(search.searchValue)
          ? search.searchValue.map((val) => getValue(val)).join(",")
          : getValue(search.searchValue)
        : undefined;
    const fromDate = search.fromDate
      ? moment(search.fromDate).format("yyyy-MM-DD")
      : "";
    const toDate = search.toDate
      ? moment(search.toDate).format("yyyy-MM-DD")
      : "";
    const searchFieldName =
      OPTIONS_INFO[this.state?.activeTab]?.searchFieldName;
    const searchParamsApi = search?.searchParamsFillter || {};
    const searchParams = {
      ...search,
      ...searchParamsFillter,
      ...searchParamsApi,
      fromDate: fromDate,
      toDate: toDate,
      departmentId: search.departmentId
        ? search.departmentId.map((val) => getValue(val)).join(",")
        : undefined,
      statusId: search.statusId ? search.statusId : "",
    };
    return {
      ...searchParams,
      fromDate: searchParams.fromDate,
      toDate: searchParams.toDate,
    };
  };

  handleSearch = (
    page,
    search = this.props.search,
    activeTab = this.state.activeTab,
    pageSize = PAGE_SIZE,
  ) => {
    const searchParams = this.extractSearchParams(search);
    this.fetchReports(
      TAB_INFO[activeTab]?.searchUrl,
      page,
      pageSize,
      searchParams,
    );
    this.props.getSumByTransportCompany(1, pageSize, searchParams);
    this.props.getSumByCustomers(1, pageSize, searchParams);
    // this.setState({ searching: true });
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

  setValueSearchAndSearch = (data, key) => {
    this.props.setReportSearchParams({
      searchValue: data[key],
    });
    const search = {
      ...this.props.search,
      searchValue: data[key],
    };
    const page = 1;
    this.handleSearch(page, search);
    // }
  };

  renderSearchForm = () => {
    return (
      <Row className="mb-1">
        <Col lg={3} md={3} sm={12}>
          <Select
            ref={(ref) => (this.searchSelectRef = ref)}
            value={this.state.statusReport}
            placeholder={"Chọn trạng thái"}
            onChange={(values) => this.onChangeStatusReport(values)}
            options={status}
            isClearable
            defaultValue={status[0]}
          />
        </Col>
        <Col lg={8} md={8} sm={12}>
          <InputGroup>
            <InputGroupAddon addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"></i>
                <span style={{ fontStyle: "italic", marginLeft: "5px" }}>
                  Ngày xe đi
                </span>
              </InputGroupText>
            </InputGroupAddon>
            <DateRangePicker
              startDate={this.state.searchListTab.fromDate}
              startDatePlaceholderText="Từ ngày"
              endDatePlaceholderText="Đến ngày"
              startDateId="startDate"
              endDate={this.state.searchListTab.toDate}
              endDateId="endDate"
              onDatesChange={({ startDate, endDate }) =>
                this.handleOnMonthChange(startDate, endDate)
              }
              focusedInput={this.state.focusedInput}
              onFocusChange={(focusedInput) => this.setState({ focusedInput })}
              isOutsideRange={(day) => false}
              displayFormat="DD/MM/YYYY"
              enableOutsideDays
              showClearDates
              minimumNights={0}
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
              onChange={(page, pageSize) => this.handleSearch(page, this.props.search, this.state.activeTab, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.handleSearch(page, this.props.search, this.state.activeTab, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  changeActiveTab(activeTabId) {
    this.setState(
      {
        activeTab: activeTabId,
      },
      () => {
        const searchParams = this.extractSearchParams(this.props.search);
        Promise.all([
          // this.fetchReports(TAB_INFO[activeTabId].searchUrl, 1, this.props.pagination.pageSize, searchParams),
          this.handleSearch(1, searchParams, activeTabId),
          this.props.fetchSetupDialogColumns(TAB_INFO[activeTabId].screenName),
        ]).catch((err) => {
          this.toastError();
        });
      },
    );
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

  handleSubmitTabDetailTruckingFeeList = (params) => {
    httpClient
      .put("/customerTruckingFeereport/DetailTruckingFee/updatePayment", params)
      .then(() => {
        toast.info("Cập nhật thành công!");
        // this.handleSearch(this.props.pagination.pageNo || 1);
      })
      .catch((err) => {
        const error = err?.response?.data?.title || "Cập nhật thất bại!";
        toast.error(error);
      });
  };

  render() {
    const searchDate = this.props.search.month
      ? `tháng ${moment(this.props.search.month).format("MM-YYYY")}`
      : "";
    const extendParams =
      this.state.activeTab === 2
        ? {
            employees: this.state.employees,
            handleSubmit: this.handleSubmitTabDetailTruckingFeeList,
          }
        : null;
    return (
      <Fragment>
        <ToastContainer
          containerId={"notificationToast"}
          position={toast.POSITION.TOP_CENTER}
        />
        <ReportForm
          {...TAB_INFO[this.state.activeTab]}
          filterBy={this.getFillterBy() || {}}
          isTotalByMonth={this.state.activeTab === 2 ? false : true}
          sumByCustomer={this.props.sumByCustomer}
          sumByTransportCompany={this.props.sumByTransportCompany}
          initializeFetchParams={this.extractSearchParams(this.props.search)}
          exportTitle={`${TAB_INFO[this.state.activeTab].tabName} ${searchDate}`}
          reportTitle={`${TAB_INFO[this.state.activeTab].tabName} ${searchDate}`}
          customNav={{ render: this.renderNav }}
          customSearch={{
            render: this.renderSearchForm,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching,
          }}
          summaryBy={summaryBy}
          mapReport={{
            TruckingFee: formatNumberToReadableString,
            TruckingFeeContract: formatNumberToReadableString,
            RentedTruckingFee: formatNumberToReadableString,
            ReceiveWeight: formatNumberToReadableString,
            DeliveryWeight: formatNumberToReadableString,
            TotalTruckingFee: formatNumberToReadableString,
            Deff: formatNumberToReadableString,
            SavedShift: formatNumberToReadableString,
            TicketMoney: formatNumberToReadableString,
            MealMoney: formatNumberToReadableString,
            LawMoney: formatNumberToReadableString,
            IncurredMoney: formatNumberToReadableString,
            OtherMoney: formatNumberToReadableString,
            LiftingFees: formatNumberToReadableString,
            PuttingFees: formatNumberToReadableString,
            LawFees: formatNumberToReadableString,
            IncurredFees: formatNumberToReadableString,
            OtherFees: formatNumberToReadableString,
            OilMoney: formatNumberToReadableString,
            IncurredTransfer: formatNumberToReadableString,
            PackageNo: formatNumberToReadableString,
            TotalPayment: formatNumberToReadableString,
            TotalInput: formatNumberToReadableString,
            TotalOutput: formatNumberToReadableString,
            ContractCost: formatNumberToReadableString,
            TotalFee: formatNumberToReadableString,
            IncurredFee: formatNumberToReadableString,
            PaymentFee: formatNumberToReadableString,
            // CustomerAdvance: formatNumberToReadableString,
            Remain: formatNumberToReadableString,
            DiffCost: formatNumberToReadableString,
            CustomerSettlementCustomClearance: formatNumberToReadableString,
            Vat: formatNumberToReadableString,
            Total: formatNumberToReadableString,
            CustomeFee: formatNumberToReadableString,
            DiscountMoney: formatNumberToReadableString,
            SendThePrice: formatNumberToReadableString,
            VatFee: formatNumberToReadableString,
          }}
          allowSummary
          // filterBy={updateOptionFilters}
          pageSize={PAGE_SIZE}
          acceptGetAll={true}
          handleSearchAll={() =>
            this.handleSearch(1, undefined, undefined, searchAllPageSize)
          }
          dataSettings={extendParams}
          columnsFixed={2}
          isNotRenderTotal={true}
          renderPagination={this.renderPagination()}
        />
      </Fragment>
    );
  }
}

function mapStateToProps(state) {
  return {
    listCar: state.oilNormReducers.listCar,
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
    employees: state.employeesReducer.employeesByTransportCompanyID,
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
  actionGetEmployeesByTransportCompanyID,
  actionGetCars,
})(TruckingFeeReport);

function functionGetInputValue(params) {
  const value = params?.props?.value;
  return value;
}
