import React, { Fragment } from 'react';
import { DateRangePicker } from 'react-dates';
import { connect } from 'react-redux';
import Select from 'react-select';
import { toast,ToastContainer } from 'react-toastify';
import {
  Button,
  Card,
  CardBody,
  Col,
  InputGroup,
  InputGroupAddon,
  //   Input,
  //   FormGroup,
  InputGroupText,
  Row} from 'reactstrap';
import { fetchAllCustomers } from 'actions/customerAction';
import { fetchReports, setReportSearchParams } from 'actions/ReportAction';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { datetimeToDate,getDefaultBrowserDateFormatString, splitByComma } from 'commons/utils';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import moment from 'moment';
import ReportForm from 'Pages/Report/Form';

import 'react-dates/lib/css/_datepicker.css';
import 'Pages/Report/Form/react_dates_overrides.css';
import 'react-toastify/dist/ReactToastify.css';
import './style.css';

class Debt extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      // exportDropDownOpen: false,
      // isShowModelDetail: false,
      title: 'Báo cáo công nợ',
      screenName: 'Debt',
      // reportUrl: '/revenuebycarreport',
      searchUrl: '/DebtComparisonReport/getReport',
      reportTitle: 'Báo cáo công nợ',
      tableTitle: 'Bảng công nợ',
      searchPlaceHolder: 'Nhập thông tin lô hàng',
      search: {
        startDate: moment().startOf('month'),
        endDate: moment(),
        searchValue: null
      },
      showSearch: true
    };
    this.searchSelectRef = React.createRef();
  }

  componentDidMount() {
    this.props
      .fetchAllCustomers()
      .then((res) => {})
      .catch((err) => {
        toast.error(this.props.alertMessage, {
          containerId: 'debtReportNotificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  }

  onHandleDateChange(startDate, endDate) {
    this.props.setReportSearchParams({
      startDate: startDate,
      endDate: endDate
    });
  }

  onChangeCustomerSelect = (value) => {
    this.props.setReportSearchParams({
      searchValue: value
    });
  };

  extractSearchParams(search) {
    const searchParams = {
      customerId: search.searchValue.value ? search.searchValue.value : '',
      fromdate: search.startDate.format('YYYY-MM-DD'),
      todate: search.endDate.format('YYYY-MM-DD')
    };
    return searchParams;
  }

  handleSearch = (page) => {
    const searchParams = this.extractSearchParams(this.props.search);
    this.fetchReports(this.state.searchUrl, page, this.props.pagination.pageSize, searchParams);
    this.setState({ searching: true });
  };

  fetchReports(url, page, size, searchParams) {
    this.props
      .fetchReports(url, page, size, searchParams)
      .then((res) => {})
      .catch((err) => {
        toast.error(this.props.reportAlertMessage, {
          containerId: 'debtReportNotificationToast',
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

    return (
      <Row>
        <Col lg={12} md={12} sm={12}>
          <Card style={{ ...cardBorderStyle }}>
            <CardBody className="card-color" style={{ paddingBottom: 5, paddingTop: 15, marginTop: -27 }}>
              <span
                style={{
                  width: 200,
                  backgroundColor: '#fff',
                  padding: 5,
                  borderRadius: 5,
                  marginLeft: this.state.showSearch ? -15 : -20
                }}
                disabled={this.props.loading}
                onClick={this.onShowHideSearch}
              >
                <b>
                  {this.state.showSearch ? (
                    <Fragment>
                      <i className="fa fa-angle-down" /> Ẩn tìm kiếm
                    </Fragment>
                  ) : (
                    <Fragment>
                      <i className="fa fa-angle-right" /> Hiển thị tìm kiếm
                    </Fragment>
                  )}
                </b>
              </span>
              {this.state.showSearch ? (
                <div style={{ marginTop: this.state.showSearch ? 16 : 0 }}>
                  <Row>
                    <Col lg={7} md={9} sm={12}>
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
                          onDatesChange={({ startDate, endDate }) => this.onHandleDateChange(startDate, endDate)}
                          focusedInput={this.state.focusedInput}
                          onFocusChange={(focusedInput) => this.setState({ focusedInput })}
                          isOutsideRange={(day) => {
                            const now = moment();
                            const oneYearAgo = moment().subtract(1, 'years');
                            const isFutureDay = day.isAfter(now, 'day');
                            const isPastOfOneYearAgo = day.isBefore(oneYearAgo, 'day');
                            return isFutureDay || isPastOfOneYearAgo;
                          }}
                          enableOutsideDays
                          displayFormat={() => getDefaultBrowserDateFormatString()}
                        />
                      </InputGroup>
                    </Col>
                    <Col lg={3} md={3} sm={7}>
                      <Select
                        ref={(ref) => (this.searchSelectRef = ref)}
                        placeholder={'Nhập thông tin tìm kiếm'}
                        value={this.props.search.searchValue}
                        onChange={(values) => this.onChangeCustomerSelect(values)}
                        options={this.props.allCustomers.map((customer) => ({
                          label: customer.CustomerName,
                          value: customer.Id
                        }))}
                      />
                    </Col>
                    <Col lg={2} md={3} sm={7}>
                      <Button
                        type="button"
                        color="primary"
                        disabled={!this.props.search.searchValue}
                        onClick={(event) => this.handleSearch(1)}
                      >
                        <i className="fa fa-search" /> Tìm kiếm
                      </Button>
                    </Col>
                  </Row>
                </div>
              ) : null}
            </CardBody>
          </Card>
        </Col>
      </Row>
    );
  };

  render() {
    return (
      <div>
        <ToastContainer containerId={'debtReportNotificationToast'} position={toast.POSITION.TOP_CENTER} />
        <ReportForm
          title={this.state.title}
          screenName={this.state.screenName}
          reportUrl={this.state.reportUrl}
          searchUrl={this.state.searchUrl}
          reportTitle={this.state.reportTitle}
          tableTitle={this.state.tableTitle}
          searchPlaceHolder={this.state.searchPlaceHolder}
          makeAdditionalDataFunc={(item, index, pagination, ...params) => {
            const result = {};
            result.STT = (pagination.pageNo - 1) * pagination.pageSize + index + 1;
            // console.log('result', result);
            return result;
          }}
          customSearch={{
            render: this.renderSearchForm,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching
          }}
          mapReport={{
            CustomFee: formatNumberToReadableString,
            OtherFee: formatNumberToReadableString,
            PaymentOnBehalfFee: formatNumberToReadableString,
            ServiceFee: formatNumberToReadableString,
            TotalOverTimeFee: formatNumberToReadableString,
            TruckingFee: formatNumberToReadableString,
            Total: formatNumberToReadableString,
            DeliveryDate: datetimeToDate,
            ContSerialNo: splitByComma
          }}
        />
      </div>
    );
  }
}

function mapStateToProps(state) {
  return {
    allCustomers: state.customerStore.allCustomers,
    pagination: state.reportStore.pagination,
    alertMessage: state.customerStore.alertMessage,
    search: state.reportStore.search
  };
}

export default connect(mapStateToProps, {
  fetchAllCustomers,
  fetchReports,
  setReportSearchParams
})(Debt);
