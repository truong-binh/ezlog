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
// import { datetimeToDate, splitByComma } from '../../../commons/utils';
// import { preprocessingReportsForSummary, preprocessingReportsForDetail } from '../../../commons/RevenueCostByCarUtils';
import {
  actionGetAllCustomersByType,
  actionGetAllVehicles,
  fetchReports,
  fetchSetupDialogColumns,
  setReportSearchParams,
} from "actions";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getValue } from "commons/SelectUtils";
import { CUSTOMER_TYPE, TIME_SHOW_ALERT_MESS } from "const/common";
import { headerPaging } from "const/styleConstant";
import moment from "moment";
import CustomizePaginationNew from "views/CustomizePaginationNew";

import ReportForm from "./Form";
import { preprocessingReportsForCustomsDeclaration } from "./Form/utils";

import "react-dates/lib/css/_datepicker.css";
import "react-toastify/dist/ReactToastify.css";
import "Pages/Report/Form/react_dates_overrides.css";

// const ExcelColumn = ReactExport.ExcelFile.ExcelColumn;

// const DETAIL_TAB = 0;
// const SUMMARY_TAB = 1;
// const TAB_INFO = [
//   {
//     screenName: 'RevenueCostFollowCarDetail'
//   },
//   {
//     screenName: 'RevenueCostFollowCarSummary'
//   }
// ];
const setting = {
  all: { disableMoving: true },
  ContQuantity: {
    bodyClassName: "text-right",
    disableBtnCheckbox: true,
  },
  TotalWeight: {
    bodyClassName: "text-right",
    disableBtnCheckbox: true,
  },
  ContCategory: {
    bodyClassName: "text-center",
    disableBtnCheckbox: true,
  },
};
const PAGE_SIZE = import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE;
const searchAllPageSize = 1000000;
class TireReport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      // exportDropDownOpen: false,
      // isShowModelDetail: false,
      //   ...TAB_INFO[0],
      title: "Báo cáo kê khai hải quan",
      reportUrl: "/TurnoverOfCustomClearanceService",
      searchUrl: "/TurnoverOfCustomClearanceService",
      reportTitle: "Báo cáo kê khai hải quan",
      tableTitle: "Bảng báo cáo kê khai hải quan",
      searchPlaceHolder: "Nhập thông tin xe",
      showSearch: true,
      preprocessingReportsFunc: preprocessingReportsForCustomsDeclaration,
      //   activeTab: DETAIL_TAB,
      screenName: "CustomsDeclarationReport",
      startDate: moment().startOf("month"),
      endDate: moment(),
      aggregations: [],
      excelPayload: null,
    };
  }

  componentDidMount() {
    this.props
      .actionGetAllCustomersByType(CUSTOMER_TYPE.CUSTOMER)
      .then((res) => {
        this.handleSearch(1);
      })
      .catch((err) => {
        toast.error(this.props.alertMessage, {
          containerId: "insurranceReportNotificationToast",
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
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

  handleOnMonthChange(event) {
    const value = event.target.value;
    this.props.setReportSearchParams({
      month: value,
    });
  }

  onChangeCarSelect = (value) => {
    this.props.setReportSearchParams({
      searchValue: value,
    });
  };

  extractSearchParams(search, searchDate = this.state) {
    const { startDate, endDate } = searchDate;
    const searchParams = {
      customerId: getValue(search.searchValue),
      fromDate: startDate ? startDate.format("YYYY-MM-DD") : "",
      toDate: endDate ? endDate.format("YYYY-MM-DD") : "",
    };
    return searchParams;
  }

  handleSearch = (page = 1, searchDate, pageSize = PAGE_SIZE) => {
    const searchParams = this.extractSearchParams(
      this.props.search,
      searchDate,
    );
    this.setState({ excelPayload: searchParams });
    this.fetchReports(this.state.searchUrl, page, pageSize, searchParams);
    this.setState({ searching: true });
  };

  fetchReports(url, page, size, searchParams) {
    this.props
      .fetchReports(url, page, size, searchParams)
      .then((res) => {})
      .catch((err) => {
        toast.error(this.props.reportAlertMessage, {
          containerId: "insurranceReportNotificationToast",
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  }

  onShowHideSearch = () => {
    const currentValue = !this.state.showSearch;
    this.setState({ showSearch: currentValue });
  };
  onHandleDateChange(startDate, endDate) {
    this.setState({
      startDate: startDate,
      endDate: endDate,
    });
    const pageNo = 1;
    const searchDate = { startDate, endDate };
    this.handleSearch(pageNo, searchDate);
  }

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
    const customerDataRenderSelect = this.props.customers
      ? this.props.customers.map((item) => ({
          label: item.CustomerName,
          value: item.Id,
        }))
      : [];
    return (
      <Row className="mb-1">
        <Col lg={12} md={12}>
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
              onDatesChange={({ startDate, endDate }) =>
                this.onHandleDateChange(startDate, endDate)
              }
              focusedInput={this.state.focusedInput}
              onFocusChange={(focusedInput) => this.setState({ focusedInput })}
              isOutsideRange={(day) => false}
              displayFormat="DD/MM/YYYY"
              enableOutsideDays
              showClearDates
            />
          </InputGroup>
        </Col>
        {/* <Col>
          <Select
            ref={(ref) => (this.searchSelectRef = ref)}
            placeholder={'Chọn khách hàng'}
            value={this.props.search.searchValue}
            onChange={(values) => this.onChangeCarSelect(values)}
            options={customerDataRenderSelect}
            isClearable
            // defaultValue={customerDataRenderSelect ? customerDataRenderSelect[0] : []}
            // isMulti
          />
        </Col> */}
        {/* <Col>
          <Button
            type="button"
            color="primary"
            disabled={!this.props.search.searchValue && !this.props.search.month}
            onClick={(event) => this.handleSearch(1)}
          >
            <i className="fa fa-search" /> Tìm kiếm
          </Button>
        </Col> */}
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
          <InputGroup className="header-table-actions-and-paging">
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

  renderTitleReport = () => {
    const CustomerName = this.props.search.searchValue
      ? this.props.search.searchValue.label
      : "";
    const searchDate = this.props.search.month
      ? `tháng ${moment(this.props.search.month).format("MM-YYYY")}`
      : "";
    const Customer = CustomerName ? `Khách hàng${CustomerName}` : "";
    const dash = Customer && searchDate ? " - " : "";
    const subTitleHeader = Customer
      ? `( ${Customer}${dash}${searchDate} )`
      : `( ${searchDate} )`;

    const titleHeader = `Báo cáo kê khai hải quan`;
    const titleExportFile = `Báo cáo kê khai hải quan ${subTitleHeader}`;

    const titleExport = titleExportFile;
    const headerExport = titleHeader;
    const result = {
      header: headerExport,
      export: titleExport,
      subTitle: subTitleHeader,
    };
    return result;
  };

  render() {
    const searchDate = this.props.search.month
      ? `tháng ${moment(this.props.search.month).format("MM-YYYY")}`
      : "";
    const reportName = this.renderTitleReport();
    return (
      <Fragment>
        <ToastContainer
          containerId={"insurranceReportNotificationToast"}
          position={toast.POSITION.TOP_CENTER}
        />
        <ReportForm
          //   {...TAB_INFO[this.state.activeTab]}
          // exportExcel={this.exportExcel}
          excelPayload={this.state.excelPayload}
          title={this.state.title}
          exportTitle={`BÁO CÁO KÊ KHAI HẢI QUAN`}
          //   reportUrl={this.state.reportUrl}
          searchUrl={this.state.searchUrl}
          reportTitle={`${reportName.header}`}
          subTitle={reportName.subTitle}
          searchPlaceHolder={this.state.searchPlaceHolder}
          screenName={this.state.screenName}
          preprocessingReportsFunc={this.state.preprocessingReportsFunc}
          makeAdditionalDataFunc={(item, index, pagination, ...params) => {
            const result = {};
            result.index =
              (pagination.pageNo - 1) * pagination.pageSize + index + 1;
            return result;
          }}
          customSearch={{
            render: this.renderSearchForm,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching,
          }}
          mapReport={{
            SalesOfService: formatNumberToReadableString,
            ExpenseOfService: formatNumberToReadableString,
            Diff: formatNumberToReadableString,
          }}
          customSettings={setting}
          formatRow={[
            {
              condition: (record, index) => !Number(record.no),
              style: {
                fontWeight: 600,
                // backgroundColor: '#ced2d8'
              },
            },
          ]}
          filterBy={{
            ConsignmentCode: "select",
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
    allCars: state.vehicleInfoStore.allData.data,
    pagination: state.reportStore.pagination,
    alertMessage: state.vehicleInfoStore.alertMessage,
    search: state.reportStore.search,
    companyId: state.authStore.companyId,
    reportAlertMessage: state.reportStore.alertMessage,
    customers: state.customerStore.allCustomersByType.data,
    displayColumnInfos: state.setupDialogStore.displayColumnInfos,
  };
}

export default connect(mapStateToProps, {
  actionGetAllVehicles,
  fetchReports,
  setReportSearchParams,
  fetchSetupDialogColumns,
  actionGetAllCustomersByType,
})(TireReport);
