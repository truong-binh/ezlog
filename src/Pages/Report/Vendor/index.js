import React, { Fragment } from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import Select from "react-select";
import { toast, ToastContainer } from "react-toastify";
import {
  Col,
  Input,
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
  actionGetAllVehicles,
  actionGetTruckingFeePerPageReport,
  actionSearchByFieldTruckingFeeReport,
  fetchReports,
  fetchSetupDialogColumns,
  getConsignmentByMonth,
  getSumByCustomers,
  getSumByTransportCompany,
  setReportSearchParams,
} from "actions";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  combinePlateNo,
  datetimeToDate,
  formmatDateToDDMMYYYYY,
  getDefaultBrowserDateFormatString,
  onSearchByPagination,
} from "commons/utils";
import { CUSTOMER_TYPE, TIME_SHOW_ALERT_MESS } from "const/common";
import { headerPaging } from "const/styleConstant";
import moment from "moment";
import CustomizePaginationNew from "views/CustomizePaginationNew";

import ReportForm from "./Form";
import {
  preprocessingDetailTransportListByMonthReport,
  preprocessingTransportReport,
} from "./Form/utils";

import "Pages/Report/Form/react_dates_overrides.css";
import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-toastify/dist/ReactToastify.css";
import "./style.css";

const FIRST_TAB = 0;
const VENDOR_TAB = 1;
const PAGE_SIZE = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);

const SEARCH_MODE_VALUES = {
  CUSTOMER: 1,
  CAR: 2,
  CONSIGNMENT: 3,
  CONT: 4,
  STATUS: 5,
};

const SEARCH_MODES = [
  {
    value: SEARCH_MODE_VALUES.CUSTOMER,
    label: "Khách hàng",
    field: "CustomerInfo",
  },
  { value: SEARCH_MODE_VALUES.CAR, label: "Xe", field: "TractorTrailer" },
  {
    value: SEARCH_MODE_VALUES.CONSIGNMENT,
    label: "Mã lô",
    field: "ConsignmentCode",
  },
  { value: SEARCH_MODE_VALUES.CONT, label: "Số cont", field: "ContSerialNo" },
  { value: SEARCH_MODE_VALUES.STATUS, label: "Trạng thái", field: "Status" },
];

const SEARCH_CONSIGNMENT_MODE = SEARCH_MODE_VALUES.CONSIGNMENT;

// const OPTIONS_INFO = [
//   {
//     name: 'allCustomers',
//     label: 'CustomerName',
//     searchFieldName: 'customerId'
//   },
//   {
//     name: 'allTransportCompanies',
//     label: 'TransportCompany',
//     searchFieldName: 'transportCompanyId'
//   }
// ];

const TAB_INFO = [
  {
    tabName: "Báo cáo vận chuyển",
    title: "Báo cáo vận chuyển",
    screenName: "TransportReport",
    reportUrl: "TruckingFee/SearchByField",
    searchUrl: "TruckingFee/SearchByField",
    reportTitle: "Báo cáo phí",
    tableTitle: "Báo cáo phí",
    searchPlaceHolder: "Chọn mã lô",
    preprocessingReportsFunc: preprocessingTransportReport,
  },
  {
    tabName: "Báo cáo Vendor",
    title: "Báo cáo vận chuyển",
    screenName: "VendorReport",
    reportUrl: "TransportReport/TruckingPlan/GetDetailTransportListByMonth",
    searchUrl: "TransportReport/TruckingPlan/GetDetailTransportListByMonth",
    reportTitle: "Báo cáo Vendor",
    tableTitle: "Báo cáo Vendor",
    searchPlaceHolder: "Chọn mã lô",
    preprocessingReportsFunc: preprocessingDetailTransportListByMonthReport,
  },
];

const setting = {
  all: { disableMoving: true },
  Watse: {
    bodyClassName: "text-right",
    disableBtnCheckbox: true,
  },
  AcceptableWastageWeight: {
    bodyClassName: "text-right",
    disableBtnCheckbox: true,
  },
  RefundWatseAmount: {
    bodyClassName: "text-right",
    disableBtnCheckbox: true,
  },
};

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
const searchAllPageSize = 1000000;
class TruckingFeeReport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      // exportDropDownOpen: false,
      // isShowModelDetail: false,
      showSearch: true,
      activeTab: FIRST_TAB,
      selectModeSearch: null,
      searchPayload: {
        value: "",
        field: "",
        startDate: null,
        endDate: null,
      },
      searchVendor: {
        MonthYear: moment().format("YYYY-MM"),
        transportCompanyId: "",
        statusId: "",
      },
      transportCompanyInfo: "",
      transportCompanyIdForVendor: "",
      statusId: [9, 10, 11, 28, 59, 97].join(),
      searchMode: null,
      customerId: null,
      carId: null,
      statusValue: status[0],
      searchParams: {},
    };
  }

  componentDidMount() {
    const searchParams = this.extractSearchParams(this.props.search);
    Promise.all([
      this.props.actionGetAllVehicles(this.props.companyId),
      this.props.actionGetAllCustomersByType(CUSTOMER_TYPE.CUSTOMER),
      this.props.actionGetAllTransportCompany(CUSTOMER_TYPE.TRANSPORT_COMPANY),
      this.props.actionGetAllDepartment(),
      // this.props.getConsignmentByMonth(searchParams.MonthYear)
    ]).catch((err) => {
      this.toastError();
    });
    this.handleSearch({});
    // this.onSearch();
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
  handleOnMonthChange(event) {
    const value = event.target.value;
    this.setState({
      searchVendor: {
        ...this.state.searchVendor,
        MonthYear: value,
      },
    });
    const search = { ...this.state.searchVendor, MonthYear: value };
    this.handleSearch({ searchVendor: search });
    // this.props.setReportSearchParams({
    //   month: value
    // });
    // const IsSearchConsignmentMode = this.state.selectModeSearch?.value === SEARCH_CONSIGNMENT_MODE;
    // if (IsSearchConsignmentMode) {
    //   this.setState({ valueSearch: { ...this.state.valueSearch, id: [] } });
    //   const { SearchMode } = this.props.search.searchValue;
    //   this.props.setReportSearchParams({
    //     searchValue: {
    //       SearchMode
    //     }
    //   });
    //   const { MonthYear } = this.extractSearchParams(this.props.search);
    //   this.props.getConsignmentByMonth(MonthYear);
    // }
  }

  onChangeCarSelect = (value) => {
    this.props.setReportSearchParams({
      searchValue: value,
    });
  };

  onChangeDepartmentSelect = (value) => {
    this.props.setReportSearchParams({
      departmentId: value,
    });
  };

  extractSearchParams(search) {
    const type = this.state?.typeSearch;
    const searchValue = search.searchValue;
    let searchParams = {
      MonthYear: search?.month,
      SearchMode: search.SearchMode?.value,
      startDate: moment.isMoment(search?.startDate)
        ? search?.startDate?.format("YYYY-MM-DD")
        : "",
      endDate: moment.isMoment(search?.endDate)
        ? search?.endDate?.format("YYYY-MM-DD")
        : "",
    };
    if (type === "text") {
      searchParams = {
        ...searchParams,
        Text: searchValue?.Text,
      };
      return searchParams;
    }
    if (searchValue?.Ids) {
      searchParams = {
        ...searchParams,
        Ids: searchValue.Ids,
      };
    } else if (searchValue?.Id) {
      searchParams = {
        ...searchParams,
        Id: searchValue.Id,
      };
    } else if (searchValue?.consignmentId) {
      searchParams = {
        ...searchParams,
        consignmentId: searchValue.consignmentId,
      };
    }
    return searchParams;
  }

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

  handleSearch = ({
    searchVendor = this.state.searchVendor,
    pageSize = PAGE_SIZE,
    pageNo = 1,
    searchParams = this.props.search,
    statusId = this.state.statusId,
  }) => {
    const searchParamsVendor = {
      MonthYear: searchVendor?.MonthYear
        ? moment(searchVendor?.MonthYear).format("YYYY-MM")
        : "",
      transportCompanyId: getValue(searchVendor?.transportCompanyId) || "",
      statusId,
    };

    //////////////
    const { startDateTransportReportSearch, endDateTransportReportSearch } =
      searchParams;
    const startDateFormated = startDateTransportReportSearch
      ? startDateTransportReportSearch.format("YYYY-MM-DD")
      : "";
    const endDateFormated = endDateTransportReportSearch
      ? endDateTransportReportSearch.format("YYYY-MM-DD")
      : "";

    const paramsTransportReport = {
      statusId: statusId,
      ConsignmentCode: searchParams.ConsignmentCode || "",
      TractorTrailerId: getValue(searchParams.LicencePlate) || "",
      customerId: getValue(searchParams.Customer) || "",
      startDate: startDateFormated,
      endDate: endDateFormated,
      TransportCompany: searchParams.TransportCompany || "",
      ContSerialNo: searchParams.ContSerialNo || "",
      ModeDate: 4,
    };
    this.setState({
      searching: true,
    });
    // this.props.actionSearchByFieldTruckingFeeReport({ ...params, Page: pageNo, PageSize: PAGE_SIZE });
    const payload =
      TAB_INFO[this.state?.activeTab]?.screenName === "TransportReport"
        ? paramsTransportReport
        : searchParamsVendor;
    this.setState({ searchParams: payload });
    this.fetchReports(
      TAB_INFO[this.state?.activeTab]?.searchUrl,
      pageNo,
      pageSize,
      payload,
    );
  };

  handleSearchChangePage = (
    pageNo = 1,
    pageSize = PAGE_SIZE,
    searchVendor = this.state.searchVendor,
    searchParams = this.props.search,
    statusId = this.state.statusId,
  ) => {
    const searchParamsVendor = {
      MonthYear: searchVendor?.MonthYear
        ? moment(searchVendor?.MonthYear).format("YYYY-MM")
        : "",
      transportCompanyId: getValue(searchVendor?.transportCompanyId) || "",
      statusId,
    };

    //////////////
    const { startDateTransportReportSearch, endDateTransportReportSearch } =
      searchParams;
    const startDateFormated = startDateTransportReportSearch
      ? startDateTransportReportSearch.format("YYYY-MM-DD")
      : "";
    const endDateFormated = endDateTransportReportSearch
      ? endDateTransportReportSearch.format("YYYY-MM-DD")
      : "";

    const paramsTransportReport = {
      statusId: statusId,
      ConsignmentCode: searchParams.ConsignmentCode || "",
      TractorTrailerId: getValue(searchParams.LicencePlate) || "",
      customerId: getValue(searchParams.Customer) || "",
      startDate: startDateFormated,
      endDate: endDateFormated,
      TransportCompany: searchParams.TransportCompany || "",
      ContSerialNo: searchParams.ContSerialNo || "",
      ModeDate: 4,
    };
    this.setState({
      searching: true,
    });
    // this.props.actionSearchByFieldTruckingFeeReport({ ...params, Page: pageNo, PageSize: PAGE_SIZE });
    const payload =
      TAB_INFO[this.state?.activeTab]?.screenName === "TransportReport"
        ? paramsTransportReport
        : searchParamsVendor;
    this.setState({ searchParams: payload });
    return this.fetchReports(
      TAB_INFO[this.state?.activeTab]?.searchUrl,
      pageNo,
      pageSize,
      payload,
    );
  };

  handleChangePage = (e, pageSize) => {
    onSearchByPagination(
      e,
      this.props.pagination.pageNo,
      this.handleSearchChangePage,
      pageSize,
    );
  };

  // renderTitleReport = () => {
  //   const { valueSelectType, valueTransportCompanys } = this.state;
  //   const searchDate = this.props.search.month
  //     ? `tháng ${moment(this.props.search.month).format("MM-YYYY")}`
  //     : "";
  //   const searchTypeId = getValue(valueSelectType);
  //   const transportCompany = valueTransportCompanys
  //     ? valueTransportCompanys?.label + " - "
  //     : "";
  //   const subTitleHeader = `( ${transportCompany} ${searchDate} )`;
  //   const titleHeaderIsChargeControl = `Bảng đối soát cước`;
  //   const titleExportFileIsChargeControl = `Bảng đối soát cước ( ${transportCompany} ${searchDate} )`;
  //   const titleExportIsTransportCost = `Bảng kê cước xe ngoài`;

  //   const titleExport =
  //     searchTypeId && searchTypeId === 1
  //       ? titleExportIsTransportCost
  //       : titleExportFileIsChargeControl;
  //   const headerExport =
  //     searchTypeId && searchTypeId === 1
  //       ? titleExportIsTransportCost
  //       : titleHeaderIsChargeControl;
  //   const result = {
  //     header: headerExport,
  //     export: titleExport,
  //     subTitle: subTitleHeader,
  //   };
  //   return result;
  // };

  // onChangeTextSearch = (e) => {
  //   const value = e.target.value;
  //   const data = this.state.valueSearch;
  //   this.setState({ valueSearch: { ...data, text: value } });
  //   const searchValue = {
  //     ...this.props.search.searchValue,
  //     Text: value
  //   };
  //   this.props.setReportSearchParams({
  //     searchValue: searchValue
  //   });
  // };
  onChangeDateSearch = (e) => {
    const value = e.target.value;
    const data = this.state.valueSearch;
    this.setState({ valueSearch: { ...data, date: value } });
  };
  onChangeSelectSearch = (item) => {
    if (item) {
      this.setState({ valueSearch: { ...this.state.valueSearch, id: item } });
    } else {
      this.setState({ valueSearch: { ...this.state.valueSearch, id: [] } });
    }
    // let ids = null
    const searchValue = this.props.search.searchValue;
    if (!item) {
      this.props.setReportSearchParams({
        searchValue: {
          SearchMode: searchValue.SearchMode,
        },
      });
      return;
    }
    if (Array.isArray(item)) {
      let ids = item.map((element) => {
        return element.value;
      });
      const searchValue = {
        ...searchValue,
        Ids: ids.join(),
        ...item,
      };
      this.props.setReportSearchParams({
        searchValue: searchValue,
      });
    } else {
      // ids = item.value
      const searchValue = {
        ...this.props.search.searchValue,
        consignmentId: item.value,
        ...item,
      };
      this.props.setReportSearchParams({
        searchValue: searchValue,
      });
    }
  };

  onChangeTransportCompany = (item) => {
    this.setState({
      searchVendor: {
        ...this.state.searchVendor,
        transportCompanyId: item?.value ? item.value : "",
      },
      transportCompanyInfo: item,
      transportCompanyIdForVendor: item,
    });
  };

  onChangeStatusReport = (value) => {
    const id = value
      ? value.value === 2
        ? [35, 36]
        : [9, 10, 11, 28, 59, 97]
      : [];
    this.setState({
      statusId: id.join(),
      statusValue: value,
    });
    console.log(id);
    this.handleSearch({ statusId: id.join() });
    // const searchState = {
    //   ...this.state,
    //   statusId: id.join(),
    //   statusValue: value
    // };
    // if (this.state.activeTab === FIRST_TAB) {
    //   this.onSearch(undefined, undefined, searchState);
    // } else {
    //   this.handleSearch(undefined, searchState);
    // }
  };

  onChangeStatusReportVendor = (value) => {
    const id = value
      ? value.value === 2
        ? [35, 36]
        : [9, 10, 11, 28, 59, 97]
      : [];
    this.setState({
      searchVendor: {
        ...this.state.searchVendor,
        statusId: id.join(),
      },
    });
  };

  // onChangeCustomers = (value) => {
  //   this.setState({ customerId: value });
  // };

  // onChangeCars = (value) => {
  //   this.setState({ carId: value });
  // };

  // renderSearchField = () => {
  //   const type = this.state.typeSearch;
  //   const isTransportReport = TAB_INFO[this.state?.activeTab].screenName === 'TransportReport';
  //   const dataSelect = !isTransportReport
  //     ? this.props?.transportCompany?.data
  //       ? this.props.transportCompany.data.map((item) => {
  //           return {
  //             ...item,
  //             value: item.Id,
  //             label: item.CustomerName
  //           };
  //         })
  //       : []
  //     : this.props?.allCustomers
  //     ? this.props.allCustomers.map((item) => {
  //         return {
  //           ...item,
  //           value: item.Id,
  //           label: item.CustomerName
  //         };
  //       })
  //     : [];

  //   if (isTransportReport) {
  //     switch (this.state?.searchMode) {
  //       case 1:
  //         return (
  //           <React.Fragment>
  //             <Select
  //               name="Customers"
  //               value={this.state.customerId}
  //               placeholder="Chọn khách hàng"
  //               onChange={(values) => this.onChangeCustomers(values)}
  //               options={dataSelect}
  //               isClearable
  //             />
  //           </React.Fragment>
  //         );
  //       case 2:
  //         return (
  //           <React.Fragment>
  //             <Select
  //               name="Cars"
  //               placeholder="Chọn xe"
  //               value={this.state.carId}
  //               onChange={(values) => this.onChangeCars(values)}
  //               options={this.props.allCars.map((car) => ({
  //                 label: `${car.PrePlateNo}-${car.PlateNo}`,
  //                 value: car.Id
  //               }))}
  //               isClearable
  //             />
  //           </React.Fragment>
  //         );
  //       case 3:
  //       case 4:
  //         return (
  //           <React.Fragment>
  //             <TextSearch
  //               value={this.state.valueSearch.text}
  //               onChangeTextSearch={(e) => this.onChangeTextSearch(e)}
  //               onKeyUp={(e) => this.onTextSearchKeyUp(e)}
  //             />
  //           </React.Fragment>
  //         );
  //       case 5:
  //         return (
  //           <React.Fragment>
  //             <Select
  //               name="Status"
  //               placeholder={'Chọn trạng thái'}
  //               onChange={(values) => this.onChangeStatusReport(values)}
  //               options={status}
  //               isClearable
  //               // defaultValue={status[0]}
  //               value={this.state.statusValue}
  //             />
  //           </React.Fragment>
  //         );
  //     }
  //   } else {
  //     switch (type) {
  //       case 'text':
  //         return (
  //           <React.Fragment>
  //             <TextSearch value={this.state.valueSearch.text} onChangeTextSearch={(e) => this.onChangeTextSearch(e)} />
  //           </React.Fragment>
  //         );
  //       case 'date':
  //         return (
  //           <React.Fragment>
  //             <InputDateSearch
  //               value={this.state.valueSearch.date}
  //               onChangeDateSearch={(e) => this.onChangeDateSearch(e)}
  //             />
  //           </React.Fragment>
  //         );
  //       case 'select':
  //         return (
  //           <React.Fragment>
  //             <Row>
  //               <Col>
  //                 <SelectSearch
  //                   onChangeSelectSearch={(values) => this.onChangeTransportCompany(values)}
  //                   data={dataSelect}
  //                   value={this.state.transportCompanyIdForVendor}
  //                   isMulti={isTransportReport}
  //                 />
  //               </Col>
  //               <Col>
  //                 <Select
  //                   placeholder={'Chọn trạng thái'}
  //                   onChange={(values) => this.onChangeStatusReportVendor(values)}
  //                   options={status}
  //                   isClearable
  //                   defaultValue={status[0]}
  //                 />
  //               </Col>
  //             </Row>
  //           </React.Fragment>
  //         );
  //       case 'status':
  //         return (
  //           <React.Fragment>
  //             <Select
  //               placeholder={'Chọn trạng thái'}
  //               onChange={(values) => this.onChangeStatusReport(values)}
  //               options={status}
  //               isClearable
  //               defaultValue={status[0]}
  //             />
  //           </React.Fragment>
  //         );
  //     }
  //   }
  // };

  mapOptionsForFieldSelect = (title) => {
    switch (title) {
      case 1:
        return this.props.customers.map((el) => {
          return {
            value: el.Id,
            label: el.PreConsignmentCode,
          };
        });
      case 2:
        return this.props.allCars.map((el) => {
          return {
            value: el.Id,
            label: el.PrePlateNo + "-" + el.PlateNo,
          };
        });
      case 3:
        return this.props.consignmentByMonth.map((el) => {
          return {
            value: el.Id,
            label: el.ConsignmentCode,
          };
        });
      default:
        break;
      //   case "TypeRepair":
      //     return outSourceData;
    }
  };

  mapValueWithFieldSearch = (field, activeTabId) => {
    const valueWithInputDateSearch = ["DateRepair", "DateFinish"];
    const valueWithSelectSearch = [1, 2, 3, 5];
    const valueWithTextSearch = [4];
    const activeTab = activeTabId ?? this.state.activeTab;
    const screenNameIsTransportReport =
      TAB_INFO[activeTab].screenName === "TransportReport";
    const isDisplayTextSearch = screenNameIsTransportReport
      ? true
      : valueWithTextSearch.includes(field);
    const isDisplayInputDate = valueWithInputDateSearch.includes(field);
    const isDisplaySelectSearch = valueWithSelectSearch.includes(field);
    const dataSelect = this.mapOptionsForFieldSelect(field);
    let typeSearch = "";
    if (isDisplayTextSearch) {
      typeSearch = field === 5 ? "status" : "text";
    } else if (isDisplayInputDate) {
      typeSearch = "date";
    } else if (isDisplaySelectSearch) {
      typeSearch = "select";
    }
    this.setState({ typeSearch: typeSearch, dataSelect: dataSelect });
  };

  onChangeFieldSearch = (item, activeTabId) => {
    this.setState({
      valueSearch: { date: "", id: [], text: "" },
      searchMode: item?.value,
    });
    if (item) {
      this.mapValueWithFieldSearch(item?.value, activeTabId);
      this.setState({
        isDisplaySearchField: true,
      });
      this.props.setReportSearchParams({
        SearchMode: item,
      });

      //TODO: 2021/05/14 Chinhnv set default value status search
      if (item.field === SEARCH_MODES[4].field) {
        this.onChangeStatusReport(status[0]);
      }
      if (item.field === SEARCH_MODES[2].field) {
        this.onChangeStatusReportVendor(status[0].value);
      }
    } else {
      this.setState({ isDisplaySearchField: false, searchMode: 0 });
      this.setState({ valueSearch: { date: "", id: [], text: "" } });
      this.props.setReportSearchParams({
        SearchMode: null,
      });
    }
    const searchValue = this.props.search.searchValue;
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
    const screenNameIsVendorReport =
      TAB_INFO[this.state.activeTab].screenName === "VendorReport";
    return (
      <Row>
        <Col lg={3} md={3} sm={12} className="mb-1">
          <Select
            name="Status"
            placeholder={"Chọn trạng thái"}
            onChange={(values) => this.onChangeStatusReport(values)}
            options={status}
            isClearable
            // defaultValue={status[0]}
            value={this.state.statusValue}
          />
        </Col>
        {screenNameIsVendorReport ? (
          <Col lg={9} md={9} sm={12} className="mb-1">
            <InputGroup>
              <InputGroupAddon addonType="prepend">
                <InputGroupText>
                  <i className="fa fa-calendar"></i>
                </InputGroupText>
              </InputGroupAddon>
              <Input
                type="month"
                value={this.state.searchVendor.MonthYear}
                max={moment().format("YYYY-MM")}
                onChange={(value) => this.handleOnMonthChange(value)}
              />
            </InputGroup>
          </Col>
        ) : (
          <Col lg={9} md={9} sm={12} className="mb-1">
            <InputGroup>
              <InputGroupAddon addonType="prepend">
                <InputGroupText>
                  <i className="fa fa-calendar"></i>
                </InputGroupText>
              </InputGroupAddon>
              <DateRangePicker
                startDate={this.props.search?.startDateTransportReportSearch}
                startDatePlaceholderText="Từ ngày"
                startDateId="startDate"
                endDate={this.props.search.endDateTransportReportSearch}
                endDatePlaceholderText="Đến ngày"
                endDateId="endDate"
                onDatesChange={({ startDate, endDate }) =>
                  this.onHandleDateChange(startDate, endDate)
                }
                focusedInput={this.state.focusedInput}
                onFocusChange={(focusedInput) =>
                  this.setState({ focusedInput })
                }
                isOutsideRange={(day) => false}
                displayFormat={() => getDefaultBrowserDateFormatString()}
                enableOutsideDays
                minimumNights={0}
                showClearDates
              />
            </InputGroup>
          </Col>
        )}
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

  onChangeSearchValue = (e) => {
    const value = e.target.value;
    this.setState({
      searchPayload: {
        ...this.state.searchPayload,
        value: value,
      },
    });
  };

  onTextSearchKeyUp = (event) => {
    if (event.key === "Enter") {
      this.handleSearch({ pageNo: 1 });
    }
  };

  onChangeFieldTransportSearch(item) {
    if (item) {
      if (item.value != this.state.searchPayload.field)
        this.setState({
          isDisplaySearchField: true,
          searchPayload: {
            ...this.state.searchPayload,
            field: item.value,
            value: "",
          },
        });
    } else {
      this.setState({
        isDisplaySearchField: false,
        searchPayload: {
          ...this.state.searchPayload,
          field: "",
          value: "",
        },
      });
    }
  }
  onHandleDateChange(startDate, endDate) {
    // const currentSearchPayload = this.state.searchPayload;
    // this.setState({
    //   searchPayload: {
    //     ...currentSearchPayload,
    //     startDate: startDate,
    //     endDate: endDate
    //   }
    // });
    this.props.setReportSearchParams({
      startDateTransportReportSearch: startDate,
      endDateTransportReportSearch: endDate,
    });
    const page = 1;
    const searchParams = {
      ...this.props.search,
      startDateTransportReportSearch: startDate,
      endDateTransportReportSearch: endDate,
    };
    this.handleSearch({ pageNo: page, searchParams });
  }

  changeActiveTab = (activeTabId) => {
    this.setState({
      activeTab: activeTabId,
    });

    this.setState(
      {
        isDisplaySearchField: false,
        searchMode: 0,
        valueSearch: { date: "", id: [], text: "" },
      },
      () => {
        this.handleSearch({});
        this.props.fetchSetupDialogColumns(TAB_INFO[activeTabId].screenName);
      },
    );
    this.props.setReportSearchParams({
      searchValue: {},
    });
    // const searchParams = this.extractSearchParams(this.props.search);
    if (activeTabId === VENDOR_TAB) {
      const itemSearch = SEARCH_MODES.find(
        (item) => item.value === SEARCH_CONSIGNMENT_MODE,
      );
      this.onChangeFieldSearch(itemSearch, activeTabId);
    } else {
      // this.setState({
      //   selectModeSearch: null
      // })
      this.props.setReportSearchParams({
        SearchMode: null,
      });
    }

    // Promise.all([
    //   this.fetchReports(TAB_INFO[activeTabId].searchUrl, 1, this.props.pagination.pageSize),
    //   this.props.fetchSetupDialogColumns(TAB_INFO[activeTabId].screenName)
    // ]).catch((err) => {
    //   this.toastError();
    // });
  };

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

  renderTitleReport = () => {
    const screenNameIsVendorReport =
      TAB_INFO[this.state.activeTab].screenName === "VendorReport";
    const Consignment = this.props.search.searchValue
      ? this.props.search.searchValue.label
      : "";
    const searchDate = screenNameIsVendorReport
      ? this.state.searchVendor.MonthYear
        ? `tháng ${moment(this.state.searchVendor.MonthYear).format("MM-YYYY")}`
        : ""
      : "";
    const subTitleHeader = Consignment
      ? `( Lô ${Consignment} ${searchDate} )`
      : searchDate
        ? `( ${searchDate} )`
        : "";
    const titleHeader = `${TAB_INFO[this.state.activeTab].tabName}`;
    const titleExportFile = `${TAB_INFO[this.state.activeTab].tabName} ( Lô ${Consignment} ${searchDate} )`;

    const titleExport = titleExportFile;
    const headerExport = titleHeader;
    const result = {
      header: headerExport,
      export: titleExport,
      subTitle: subTitleHeader,
    };
    return result;
  };

  setSearchParamsAndSearch = (data) => {
    const page = 1;
    if (this.state.activeTab === FIRST_TAB) {
      this.props.setReportSearchParams({
        ...data,
      });
      const searchParams = { ...this.props.search, ...data };
      this.handleSearch({ pageNo: page, searchParams });
    } else {
      const searchVendor = {
        ...this.state.searchVendor,
        transportCompanyId: data.TransportCompany,
      };
      this.setState({
        searchVendor,
      });
      this.handleSearch({ searchVendor });
    }
  };

  getFilterBy = () => {
    switch (this.state.activeTab) {
      case FIRST_TAB:
        const allCustomers = normalizeToOptions(
          this.props.allCustomers,
          "CustomerName",
        );
        const allCars = normalizeToOptions(this.props.allCars, combinePlateNo);
        return {
          LicencePlate: { options: allCars, isNotMulti: true },
          Customer: { options: allCustomers, isNotMulti: true },
          ConsignmentCode: "input",
          ContSerialNo: "input",
          TransportCompany: "input",
          onSearch: this.setSearchParamsAndSearch,
        };
      case VENDOR_TAB:
        const transportCompany = this.props.transportCompany
          ? normalizeToOptions(this.props.transportCompany.data, "CustomerName")
          : [];
        return {
          TransportCompany: { options: transportCompany, isNotMulti: true },
          onSearch: this.setSearchParamsAndSearch,
        };
      default:
        break;
    }
  };

  fetchMoreData = () => {
    setTimeout(() => {
      if (this.props?.pagination?.pageNo < this.props?.pagination?.totalPage) {
        this.handleSearch({ pageNo: this.props?.pagination?.pageNo + 1 });
      } else return;
    }, 200);
  };

  render() {
    const reportName = this.renderTitleReport();
    const screenNameIsVendorReport =
      TAB_INFO[this.state.activeTab].screenName === "VendorReport";
    const filterBy = this.getFilterBy() || undefined;
    return (
      <Fragment>
        <ToastContainer
          containerId={"notificationToast"}
          position={toast.POSITION.TOP_CENTER}
        />
        <ReportForm
          {...TAB_INFO[this.state.activeTab]}
          isTotalByMonth={true}
          sumByCustomer={this.props.sumByCustomer}
          sumByTransportCompany={this.props.sumByTransportCompany}
          initializeFetchParams={this.extractSearchParams(this.props.search)}
          reportTitle={`${reportName.header}`}
          subTitle={reportName.subTitle}
          salesCompany={this.state.transportCompanyInfo}
          exportTitle={
            screenNameIsVendorReport ? `BÁO CÁO VENDOR` : "BÁO CÁO VẬN CHUYỂN"
          }
          onSearch={this.handleSearch}
          title={
            screenNameIsVendorReport ? `Báo cáo vendor` : "Báo cáo vận chuyển"
          }
          // makeAdditionalDataFunc={(item, index, pagination, ...params) => {
          //   const result = {};
          //   result.STT = (pagination.pageNo - 1) * pagination.pageSize + index + 1;
          //   // console.log('result', result);
          //   return result;
          // }}
          customNav={{ render: this.renderNav }}
          customSearch={{
            render: this.renderSearchForm,
            // render : this.renderSearchTransportForm,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching,
          }}
          mapReport={{
            CostIncurred: formatNumberToReadableString,
            TruckingFee: formatNumberToReadableString,
            TruckingFeeContract: formatNumberToReadableString,
            RentedTruckingFee: formatNumberToReadableString,
            ReceiveWeight: formatNumberToReadableString,
            DeliveryWeight: formatNumberToReadableString,
            TotalTruckingFee: formatNumberToReadableString,
            Deff: formatNumberToReadableString,
            TruckingDate: datetimeToDate,
            DeliveryDate: datetimeToDate,
            RealTransportFeePrice: formatNumberToReadableString,
            ContractTransportFeePrice: formatNumberToReadableString,
            RentedBulkUnitPrice: formatNumberToReadableString,
            OverTimePrice: formatNumberToReadableString,
            OverTimeFee: formatNumberToReadableString,
            ReceiveTruckingFee: formatNumberToReadableString,
            ReceiveTruckingFeeDate: datetimeToDate,
            ReturnTruckingFee: formatNumberToReadableString,
            ReturnTruckingFeeDate: formatNumberToReadableString,
            TravelAllowanceFee: formatNumberToReadableString,
            TicketFee: formatNumberToReadableString,
            MealAllowance: formatNumberToReadableString,
            LawFee: formatNumberToReadableString,
            TyreFee: formatNumberToReadableString,
            OtherFee: formatNumberToReadableString,
            TravelAllowance: formatNumberToReadableString,
            CompensationPrice: formatNumberToReadableString,
            TotalAmount: formatNumberToReadableString,
            RealTotalAmount: formatNumberToReadableString,
            RefundMoney: formatNumberToReadableString,
            Diff: formatNumberToReadableString,
            CollectionIncurred: formatNumberToReadableString,
            OverTimeMoney: formatNumberToReadableString,
            DiscountMoney: formatNumberToReadableString,
            IncurredFee: formatNumberToReadableString,
            IncurredTruckingFee: formatNumberToReadableString,
            TruckingFeePrice: formatNumberToReadableString,
            Differ: formatNumberToReadableString,
            ReceiveSumary: formatNumberToReadableString,
            SumaryContractVAT: formatNumberToReadableString,
            ReceiveSumaryContractVAT: formatNumberToReadableString,
            ReceiveSumaryContract: formatNumberToReadableString,
            DepartureDate: datetimeToDate,
            SumaryFee: formatNumberToReadableString,
          }}
          customSettings={setting}
          searchParams={this.state?.searchParams || {}}
          filterBy={filterBy}
          acceptGetAll={true}
          handleSearchAll={() =>
            this.handleSearch({ pageSize: searchAllPageSize })
          }
          columnsFixed={2}
          striped
          fetchMoreData={this.fetchMoreData}
          useVirtualize
          paginationTable={this.renderPagination()}
        />
      </Fragment>
    );
  }
}

function mapStateToProps(state) {
  return {
    // allCustomers: state.customerStore.allCustomers,
    allCustomers: state.customerStore.allCustomersByType?.data,
    allTransportCompanies: state.transportCompanyStore.transportCompany.data,
    allDepartments: normalizeToOptions(
      state.departmentStore.allData,
      "DepartmentName",
    ),
    pagination: state.reportStore.pagination,
    loading: state.reportStore.loading,
    reports: state.reportStore.reports,
    alertMessage: state.vehicleInfoStore.alertMessage,
    search: state.reportStore.search,
    sumByCustomer: state.truckingFeeSummaryStore.sumByCustomer,
    sumByTransportCompany: state.truckingFeeSummaryStore.sumByTransportCompany,
    customers: normalizeToOptions(
      state.customerStore.allCustomersByType.data,
      "PreConsignmentCode",
    ),
    companyId: state.authStore.companyId,
    allCars: state.vehicleInfoStore.allData.data,
    consignmentByMonth: state.consignmentReportStore.consignmentByMonth,
    transportCompany: state.transportCompanyStore.transportCompany,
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
  actionGetAllVehicles,
  getConsignmentByMonth,
  actionSearchByFieldTruckingFeeReport,
  actionGetTruckingFeePerPageReport,
})(TruckingFeeReport);
