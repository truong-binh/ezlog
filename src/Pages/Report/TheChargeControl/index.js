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
  Row,
} from "reactstrap";
import {
  actionGetAllCustomersByType,
  actionGetAllCustomersByTypeAll,
  actionGetEmployeesByTransportCompanyID,
  actionGetStatusInfoOfContNo,
  actionGetTransportCustomerByType,
  fetchReports,
  fetchSetupDialogColumns,
  getEmployeesByPosition,
  resetReport,
  setReportSearchParams,
} from "actions";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  composeDriverName,
  debounce,
  formmatDateToDDMMYYYYY,
  getDefaultBrowserDateFormatString,
  getMathByFomule,
} from "commons/utils";
import { CUSTOMER_TYPE, TIME_SHOW_ALERT_MESS } from "const/common";
import { headerPaging } from "const/styleConstant";
import httpClient from "HttpClient";
import moment from "moment";
import CustomizePaginationNew from "views/CustomizePaginationNew";

import ReportForm from "./CustomForm";
import { preprocessingReportsForDetailChargeControlReport } from "./CustomForm/utils";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-toastify/dist/ReactToastify.css";
import "Pages/Report/Form/react_dates_overrides.css";
import "./react_dates_overrides.css";

const searchModes = [
  { value: 1, label: "Báo cáo cước xe ngoài" },
  { value: 2, label: "Báo cáo đối soát" },
];

export const SEARCH_MODE = {
  BAO_CAO_CUOC: 1,
  BAO_CAO_DOI_SOAT: 2,
};

const actionBySearchModes = [
  "actionGetAllCustomersByType",
  "actionGetAllCustomersByTypeAll",
];

const paramsBySearchModes = [
  CUSTOMER_TYPE.TRANSPORT_COMPANY,
  `${CUSTOMER_TYPE.CUSTOMER},${CUSTOMER_TYPE.TRANSPORT_COMPANY}`,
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

function functionGetInputValue(params) {
  const value = params?.props?.value;
  return value;
}
const PAGE_SIZE = import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE;
const searchAllPageSize = 1000000;
class ChargeControlReport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      title: "Báo cáo cước xe ngoài",
      reportUrl: "/inspectionreport",
      searchUrl: "/inspectionreport",
      showSearch: true,
      preprocessingReportsFunc:
        preprocessingReportsForDetailChargeControlReport,
      screenName: "TheChargeControlReport",
      holderSelectInput: "Chọn đơn vị vận tải",
      valueSelectType: { value: 1, label: "Báo cáo cước xe ngoài" },
      valueTransportCompanys: null,
      loading: false,
      aggregations: [],
      startDate: moment().startOf("month"),
      endDate: moment().endOf("month"),
      payloand: {},
      SeachCustomerId: null,
    };
  }

  componentDidMount() {
    this.props.setReportSearchParams({
      valueId: null,
      fromDate: moment().startOf("month"),
      toDate: moment().endOf("month"),
      searchMode: getValue(this.state.valueSelectType),
    });
    this.onChangeStatusReport(status[0].value);
    this.timeout = setTimeout(() => {
      this.setState({ loading: true });
      this.props
        .actionGetAllCustomersByType(paramsBySearchModes[0])
        .then(() => {})
        .catch(() => {})
        .finally(() => {
          this.setState({ loading: false });
        });
    }, 100);
    this.props.actionGetEmployeesByTransportCompanyID(1);
    this.props.getEmployeesByPosition("1,4");
    this.props.actionGetTransportCustomerByType("1,2");
  }

  componentWillReceiveProps(nextProps) {
    if (nextProps.displayColumnInfos !== this.props.displayColumnInfos) {
      let aggregations = nextProps.displayColumnInfos.filter(
        (item) => item.Formula,
      );
      aggregations = aggregations.map((item) => {
        return { ...item, func: item.Formula };
      });
      this.setState({ aggregations });
    }
  }

  componentWillUnmount() {
    if (this.timeout) {
      clearTimeout(this.timeout);
    }
  }

  handleOnMonthChange(fromDate, toDate) {
    this.setState({
      startDate: fromDate,
      endDate: toDate,
    });
    if (fromDate === null && toDate === null) {
      fromDate = moment().startOf("month");
      toDate = moment().endOf("month");
    }
    this.props.setReportSearchParams({
      fromDate: fromDate,
      toDate: toDate,
    });
  }

  changeTransportCompany = (value) => {
    this.props.setReportSearchParams({
      searchValue: value,
    });
    if (value) {
      this.setState({ valueTransportCompanys: value });
    } else {
      this.setState({ valueTransportCompanys: null });
    }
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
  };

  onChangeSearchMode = (item) => {
    const searchUpdate = {
      searchMode: item,
      searchValue: null,
      customerId: null,
    };
    this.props.setReportSearchParams({
      ...this.props.search,
      ...searchUpdate,
    });
    const searchModeIndex = getValue(item) - 1;
    const fetchFunc = actionBySearchModes[searchModeIndex];
    const fetchParams = paramsBySearchModes[searchModeIndex];

    this.setState({
      loading: true,
      valueSelectType: item,
      SeachCustomerId: null,
    });
    this.props[fetchFunc].call(this, fetchParams).finally(() => {
      this.setState({ loading: false });
    });
  };

  extractSearchParams(search) {
    const searchParams = {
      transportCompanyId: search?.transportCompanyId ?? null,
      customerId: search.customerId,
      valueId: getValue(search.searchValue),
      fromDate: search.fromDate
        ? moment(search.fromDate).format("YYYY-MM-DD")
        : "",
      toDate: search.toDate ? moment(search.toDate).format("YYYY-MM-DD") : "",
      searchMode: getValue(search.searchMode) ?? 1,
      statusId: search.statusId,
      customerName: search.customerName,
      routeName: search.routeName,
      contSerialNo: search.contSerialNo,
      contCategory: search.contCategory,
      // TransportCompany: search.TransportCompany,
      StatusName: search.StatusName,
      companyName: search.companyName,
      rentedCompany: search.rentedCompany,
    };
    return searchParams;
  }

  setSearchParams(params) {
    this.setState({ seachObject: params });
    const searchParams = {
      ...this.props.search,
      customerName: params.Customer,
      routeName: params.Route,
      contSerialNo: params.ContNo,
      contCategory: params.ContType,
      rentedCompany: params.RentedCompany,
      // TransportCompany: getValue(params.Company),
      transportCompanyId: getValue(params.Company),
      StatusName: getValue(params?.Status),
    };
    this.props.setReportSearchParams({
      ...searchParams,
    });
  }
  componentDidUpdate = (prevProps) => {
    if (prevProps.search !== this.props.search) {
      this.handleSearch();
    }
  };
  handleSearch = debounce(
    (page = 1, search = this.props.search, pageSize = PAGE_SIZE) => {
      const searchParams = this.extractSearchParams(search);
      this.fetchReports(this.state.searchUrl, page, pageSize, searchParams);
      this.setState({ searching: true, loading: true, payload: searchParams });
    },
  );

  fetchReports(url, page, size, searchParams) {
    // this.props.setReportSearchParams({
    //   curentSearchMode: getValue(searchParams.searchMode),
    //   currentSearchValue: getValue(searchParams.valueId)
    // });
    this.props
      .fetchReports(url, page, size, searchParams)
      .then(() => {})
      .catch(() => {
        toast.error(this.props.reportAlertMessage, {
          containerId: "chargeControlReportNotificationToast",
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      })
      .finally(() => {
        this.setState({ loading: true });
      });
  }

  renderTitleReport = () => {
    const { valueSelectType, valueTransportCompanys } = this.state;
    const searchDate = this.props.search.month
      ? `tháng ${moment(this.props.search.month).format("MM-YYYY")}`
      : "";
    const searchTypeId = getValue(valueSelectType);
    const transportCompany = valueTransportCompanys
      ? valueTransportCompanys.label + " - "
      : "";
    const subTitleHeader = `( ${transportCompany} ${searchDate} )`;
    const titleHeaderIsChargeControl = `Bảng đối soát cước`;
    const titleExportFileIsChargeControl = `Bảng đối soát cước`;
    const titleExportIsTransportCost = `Bảng kê cước xe ngoài`;

    const titleExport =
      searchTypeId && searchTypeId === 1
        ? titleExportIsTransportCost
        : titleExportFileIsChargeControl;
    const headerExport =
      searchTypeId && searchTypeId === 1
        ? titleExportIsTransportCost
        : titleHeaderIsChargeControl;
    const result = {
      header: headerExport,
      export: titleExport,
      subTitle: subTitleHeader,
    };
    return result;
  };

  onChangeReceiver = debounce((value) => {
    const params = { ...this.props.search, companyName: value.target.value };
    this.props.setReportSearchParams({
      ...params,
    });
  }, 1000);

  onChangeReceiverByCustomerId = (value) => {
    this.setState({ SeachCustomerId: value });
    const params = { ...this.props.search, customerId: value };
    this.props.setReportSearchParams({
      ...params,
    });
  };

  renderSearchForm = () => {
    const companyList = this.props?.allTransportCompany.map((company) => ({
      ...company,
      label: company.CustomerName,
      value: company.Id,
    }));
    return (
      <Row className="mb-1">
        <Col lg={2} md={4} sm={6}>
          <Select
            ref={(ref) => (this.dsearchSelectRef = ref)}
            placeholder={"Chọn loại báo cáo"}
            value={this.state.valueSelectType}
            onChange={(value) => {
              this.setState({
                SeachCustomerId: null,
              });
              this.props.resetReport();

              this.onChangeSearchMode(value);
            }}
            options={searchModes}
          />
        </Col>
        <div className="col-2.5">
          <InputGroup>
            <InputGroupAddon addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"></i>
              </InputGroupText>
            </InputGroupAddon>
            <DateRangePicker
              startDate={this.state.startDate}
              startDatePlaceholderText="Từ ngày"
              endDatePlaceholderText="Đến ngày"
              startDateId="startDate"
              endDate={this.state.endDate}
              endDateId="endDate"
              onDatesChange={({ startDate, endDate }) => {
                this.handleOnMonthChange(startDate, endDate);
              }}
              focusedInput={this.state.focusedInput}
              onFocusChange={(focusedInput) => this.setState({ focusedInput })}
              isOutsideRange={() => false}
              displayFormat={() => getDefaultBrowserDateFormatString()}
              enableOutsideDays
              minimumNights={0}
            />
          </InputGroup>
        </div>
        <Col lg={2} md={4} sm={6}>
          {this.state.valueSelectType.value === 1 ? (
            <></>
          ) : (
            // <InputGroup>
            //   <Input
            //     id="Employee"
            //     placeholder={'Đối soát'}
            //     onChange={(value) => {
            //       value.persist();
            //       this.onChangeReceiver(value);
            //     }}
            //   />
            // </InputGroup>
            <Select
              placeholder="Chọn đối soát"
              onChange={(value) => {
                this.onChangeReceiverByCustomerId(value?.Id);
              }}
              options={companyList || []}
            />
          )}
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
              onChange={(page, pageSize) => this.handleSearch(page, this.props.search, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.handleSearch(page, this.props.search, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }


  handleSubmit = (params) => {
    httpClient
      .put("/inspectionreport/updatePayment", params)
      .then(() => {
        toast.info("Cập nhật thành công!");
      })
      .catch((err) => {
        const mess = err?.response?.data?.title || "Cập nhật thất bại!";
        toast.error(mess);
      });
  };
  filterBy = () => {
    const customers = normalizeToOptions(this.props.customers, "CustomerName");
    return {
      Company: {
        options: customers,
        isNotMulti: true,
      },
      Customer: "input",
      Route: "input",
      ContNo: "input",
      ContType: "input",
      RentedCompany: "input",
      Status: { functionGetOption: GetOptions, isNotMulti: true },
      // Status: {
      //   options: this.props.statusInfoContNo.map((item) => ({ label: item.StatusName, value: item.Id })),
      //   isNotMulti: true
      // },
      onSearch: (e) => this.setSearchParams(e),
    };
  };

  render() {
    const reportName = this.renderTitleReport();
    const employees =
      this.props.employees && this.props.employees.length
        ? normalizeToOptions(this.props.employees, composeDriverName)
        : [];
    return (
      <Fragment>
        <ToastContainer
          containerId={"chargeControlReportNotificationToast"}
          position={toast.POSITION.TOP_CENTER}
        />
        <ReportForm
          //   {...TAB_INFO[this.state.activeTab]}
          valueSelectType={this.state.valueSelectType}
          title={this.state.title}
          exportTitle={reportName.export}
          //   tableTitle={`${this.state.tableTitle} ${searchDate} `}
          //   reportUrl={this.state.reportUrl}
          searchUrl={this.state.searchUrl}
          reportTitle={`${reportName.header}`}
          subTitle={reportName.subTitle}
          searchPlaceHolder={this.state.searchPlaceHolder}
          screenName={this.state.screenName}
          preprocessingReportsFunc={this.state.preprocessingReportsFunc}
          makeAdditionalDataFunc={(item, index) => {
            const result = {};
            result.STT = index + 1;
            return result;
          }}
          SeachCustomerId={this.state.SeachCustomerId}
          customSearch={{
            render: this.renderSearchForm,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching,
          }}
          paginationTable={this.renderPagination()}
          isDisablePagination={true}
          // customSettings={settings}
          mapReport={{
            DeliveryDate: formmatDateToDDMMYYYYY,
            ReceivedDate: formmatDateToDDMMYYYYY,
            DeliveryWeight: formatNumberToReadableString,
            ReceiveWeight: formatNumberToReadableString,
            DiffWeight: formatNumberToReadableString,
            CollectCustomer: formatNumberToReadableString,
            OutCost: formatNumberToReadableString,
            Diff: formatNumberToReadableString,
            TruckingFee: formatNumberToReadableString,
            IncurredTruckingFee: formatNumberToReadableString,
            RentedTruckingFee: formatNumberToReadableString,
            RentedIncurredFee: formatNumberToReadableString,
            DiffVendor: formatNumberToReadableString,
            OverTimeMoney: formatNumberToReadableString,
            IncurredFee: formatNumberToReadableString,
            TruckingFeeSumary: formatNumberToReadableString,
            OutCostSumary: formatNumberToReadableString,
            DiffWithOverTime: formatNumberToReadableString,
          }}
          summaryBy={{
            label: "Tổng",
            aggregations: [
              ...getMathByFomule(this.props.displayColumnInfos),
              {
                index: "VendorPaymentAmount",
                func: "sum",
                getValue: functionGetInputValue,
              },
            ],
          }}
          filterBy={this.filterBy()}
          acceptGetAll={true}
          handleSearchAll={() =>
            this.handleSearch(1, undefined, searchAllPageSize)
          }
          extendParams={{
            handleSubmit: this.handleSubmit,
            employees: employees,
          }}
          columnsFixed={3}
          payloaded={this.state.payload}
          seachObject={this.state.seachObject}
        />
      </Fragment>
    );
  }
}

function mapStateToProps(state) {
  return {
    allTransportCompany: state.transportCompanyStore.transportCompany.data,
    pagination: state.reportStore.pagination,
    alertMessage: state.vehicleInfoStore.alertMessage,
    search: state.reportStore.search,
    companyId: state.authStore.companyId,
    reportAlertMessage: state.reportStore.alertMessage,
    customers: normalizeToOptions(
      state.customerStore.allCustomersByType.data,
      "CustomerName",
    ),
    displayColumnInfos: state.setupDialogStore.displayColumnInfos,
    employees: state.employeesReducer.listAll,
    statusInfoContNo: state.statusInfoStore?.statusInfoContNo?.data,
  };
}

export default connect(mapStateToProps, {
  resetReport,
  fetchReports,
  getEmployeesByPosition,
  setReportSearchParams,
  fetchSetupDialogColumns,
  actionGetAllCustomersByType,
  actionGetAllCustomersByTypeAll,
  actionGetEmployeesByTransportCompanyID,
  actionGetStatusInfoOfContNo,
  actionGetTransportCustomerByType,
})(ChargeControlReport);

const GetOptions = (fieldValue) => {
  return fieldValue?.props?.label;
};
