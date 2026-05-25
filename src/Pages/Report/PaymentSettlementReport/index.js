import React, { Fragment } from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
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
  fetchReports,
  fetchSetupDialogColumns,
  setReportSearchParams,
} from "actions";
import { formatNumberToReadableString } from "commons/MathUtils";
import { normalizeToOptions } from "commons/SelectUtils";
import { TIME_SHOW_ALERT_MESS } from "const/common";
import { headerPaging } from "const/styleConstant";
import moment from "moment";
import CustomizePaginationNew from "views/CustomizePaginationNew";

import ReportForm from "./CustomForm";
import { preprocessingReportsForPaymentSettlementReport } from "./CustomForm/utils";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-toastify/dist/ReactToastify.css";
import "Pages/Report/Form/react_dates_overrides.css";
import "./react_dates_overrides.css";

const settings = {
  all: { disableMoving: true },
  PaymentTotal: {
    bodyClassName: "text-right",
    disableBtnCheckbox: true,
  },
  BehaftTotal: {
    bodyClassName: "text-right",
    disableBtnCheckbox: true,
  },
  Custom: {
    bodyClassName: "text-right",
    disableBtnCheckbox: true,
  },
  ReturnTotal: {
    bodyClassName: "text-right",
    disableBtnCheckbox: true,
  },
};
const PAGE_SIZE = import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE;
const searchAllPageSize = 1000000;
class ChargeControlReport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      title: "Báo cáo tổng hợp tạm ứng quyết toán",
      reportUrl: "/GeneralAdvancePaymentAndSettlementReport/paging/page",
      searchUrl: "/GeneralAdvancePaymentAndSettlementReport/paging/page",
      showSearch: true,
      preprocessingReportsFunc: preprocessingReportsForPaymentSettlementReport,
      screenName: "PaymentSettlementReport",
      holderSelectInput: "Chọn đơn vị vận tải",
      valueSelectType: { value: 1, label: "Báo cáo cước xe ngoài" },
      valueTransportCompanys: null,
      loading: false,
      month: moment().format("YYYY-MM"),
      startDate: moment().startOf("month"),
      endDate: moment(),
    };
  }

  componentDidMount() {
    this.timeout = setTimeout(() => {
      this.handleSearch(1);
      this.setState({ loading: true });
    }, 100);
  }

  componentWillUnmount() {
    if (this.timeout) {
      clearTimeout(this.timeout);
    }
  }

  onHandleDateChange(startDate, endDate) {
    this.props.setReportSearchParams({
      startDate: startDate,
      endDate: endDate,
    });

    this.setState({ startDate: startDate, endDate: endDate });
    const pageNo = 1;
    const search = { ...this.props.search, startDate, endDate };
    this.handleSearch(pageNo, search);
  }

  extractSearchParams(search) {
    const searchParams = {
      fromDate: search.startDate ? search.startDate.format("YYYY-MM-DD") : "",
      toDate: search.endDate ? search.endDate.format("YYYY-MM-DD") : "",
    };
    return searchParams;
  }

  handleSearch = (
    page = 1,
    search = this.props.search,
    pageSize = PAGE_SIZE,
  ) => {
    const searchParams = this.extractSearchParams(search);
    this.fetchReports(this.state.searchUrl, page, pageSize, searchParams);
    this.setState({ searching: true, loading: true });
  };

  fetchReports(url, page, size, searchParams) {
    this.props
      .fetchReports(url, page, size, searchParams)
      .then((res) => {})
      .catch((err) => {
        toast.error(this.props.reportAlertMessage, {
          containerId: "paymentSettlementReportNotificationToast",
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      })
      .finally(() => {
        this.setState({ loading: true });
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
    return (
      <Row>
        <Col lg={12} md={12} className="mb-2">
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
              isOutsideRange={(day) => {
                const now = moment();
                const oneYearAgo = moment().subtract(1, "years");
                const isFutureDay = day.isAfter(now, "day");
                const isPastOfOneYearAgo = day.isBefore(oneYearAgo, "day");
                return isFutureDay || isPastOfOneYearAgo;
              }}
              displayFormat="DD/MM/YYYY"
              enableOutsideDays
              showClearDates
              minimumNights={0}
            />
          </InputGroup>
        </Col>
        {/* <Col>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew
              onChange={(page) => this.handleSearch(page)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col> */}
      </Row>
    );
  };

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.handleSearch(page, undefined, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.handleSearch(page, undefined, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  render() {
    const exportTitle = `Báo cáo tổng hợp tạm ứng quyết toán (${
      this.state.startDate?.format("DD/MM/YYYY") ?? ``
    } - ${this.state.endDate?.format("DD/MM/YYYY") ?? ``} )`;
    const reportTitle = `Báo cáo tổng hợp tạm ứng quyết toán`;
    const subTitle = `(${this.state.startDate?.format("DD/MM/YYYY") ?? ``} - ${
      this.state.endDate?.format("DD/MM/YYYY") ?? ``
    } )`;
    return (
      <Fragment>
        <ToastContainer
          containerId={"paymentSettlementReportNotificationToast"}
          position={toast.POSITION.TOP_CENTER}
        />
        <ReportForm
          title={this.state.title}
          exportTitle={exportTitle}
          searchUrl={this.state.searchUrl}
          reportTitle={reportTitle}
          subTitle={subTitle}
          searchPlaceHolder={this.state.searchPlaceHolder}
          screenName={this.state.screenName}
          preprocessingReportsFunc={this.state.preprocessingReportsFunc}
          //   makeAdditionalDataFunc={(item, index, pagination, ...params) => {
          //     const result = {};
          //     result.STT = index + 1;
          //     return result;
          //   }}
          customSearch={{
            render: this.renderSearchForm,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching,
          }}
          customSettings={settings}
          mapReport={{
            PaymentTotal: formatNumberToReadableString,
            BehaftTotal: formatNumberToReadableString,
            Custom: formatNumberToReadableString,
            ReturnTotal: formatNumberToReadableString,
          }}
          acceptGetAll={true}
          handleSearchAll={() =>
            this.handleSearch(1, undefined, searchAllPageSize)
          }
          renderPagination={this.renderPagination()}
        />
      </Fragment>
    );
  }
}

function mapStateToProps(state) {
  return {
    pagination: state.reportStore.pagination,
    alertMessage: state.vehicleInfoStore.alertMessage,
    search: state.reportStore.search,
    companyId: state.authStore.companyId,
    reportAlertMessage: state.reportStore.alertMessage,
    customers: normalizeToOptions(
      state.customerStore.allCustomersByType.data,
      "CustomerName",
    ),
  };
}

export default connect(mapStateToProps, {
  fetchReports,
  setReportSearchParams,
  fetchSetupDialogColumns,
  actionGetAllCustomersByType,
  actionGetAllCustomersByTypeAll,
})(ChargeControlReport);
