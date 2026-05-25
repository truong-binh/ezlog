import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import { Col, Input, InputGroup, InputGroupAddon, InputGroupText, Row } from 'reactstrap';
import { actionGetAllCustomersByType, fetchReports, fetchSetupDialogColumns, setReportSearchParams } from 'actions';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { formmatDateToDDMMYYYYY, initDateValueForInputDate } from 'commons/utils';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import { headerPaging } from 'const/styleConstant';
import moment from 'moment';
import { postReport } from 'services/report';
import CustomizePaginationNew from 'views/CustomizePaginationNew';

import ReportForm from './CustomForm';
import { preprocessingReportsForDetailOilExistReport, saveGasStationIndex } from './CustomForm/utils';

import 'react-dates/lib/css/_datepicker.css';
import 'react-toastify/dist/ReactToastify.css';
import 'Pages/Report/Form/react_dates_overrides.css';

const settings = {
  all: {
    disableMoving: true,
    disableBtnCheckbox: true
  },
  OutOilImport: {
    bodyClassName: 'text-right',
    disableBtnCheckbox: true
  },
  Exist: {
    bodyClassName: 'text-right',
    disableBtnCheckbox: true
  }
};

class OilExistReport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      title: 'Báo cáo tồn dầu',
      reportUrl: '/Fuelusagereport/getFuelingReport',
      searchUrl: '/Fuelusagereport/getFuelingReport',
      showSearch: true,
      preprocessingReportsFunc: preprocessingReportsForDetailOilExistReport,
      screenName: 'OilExistReport'
    };
  }

  componentDidMount() {
    // const searchParams = this.extractSearchParams(this.props.search);
    this.handleSearch();
  }

  handleOnMonthChange(event) {
    const value = event.target.value;
    this.props.setReportSearchParams({
      month: value
    });
    const pageNo = 1;
    const search = { ...this.props.search, month: value };
    this.handleSearch(pageNo, search);
  }

  getFirstAndLastDateOnMonth = (date) => {
    const dateSelected = moment(date);
    const year = dateSelected.format('YYYY');
    const month = dateSelected.format('M');
    const firstDate = new Date(year, month - 1, 1);
    const lastDate = new Date(year, month, 0);
    const firstDateStringToSearch = initDateValueForInputDate(firstDate);
    const lastDateStringToSearch = initDateValueForInputDate(lastDate);
    const result = { firstDay: firstDateStringToSearch, lastDay: lastDateStringToSearch };
    return result;
  };

  extractSearchParams(search) {
    const date = this.getFirstAndLastDateOnMonth(search.month);
    const searchParams = {
      // fromDate: '2020-01-01',
      // toDate: '2021-01-01'
      fromDate: date.firstDay,
      toDate: date.lastDay
      // fromDate: search.fromDate ? moment(search.fromDate).format('yyyy-MM-DD') : '',
      // toDate: search.toDate ? moment(search.toDate).format('yyyy-MM-DD') : ''
    };
    this.setState({ excelPayload: { ...searchParams } });
    return searchParams;
  }

  handleSearch = (page = 1, search = this.props.search, pageSize = this.props.pagination.pageSize) => {
    const searchParams = this.extractSearchParams(search);
    this.fetchReports(this.state.searchUrl, page, pageSize, searchParams);
    this.setState({ searching: true });
  };

  fetchReports(url, page, size, searchParams) {
    this.props
      .fetchReports(url, page, size, searchParams)
      .then((res) => {
        const payload = saveGasStationIndex(res.value.data.data);
        if (payload && payload.length) {
          const date = this.getFirstAndLastDateOnMonth(this.props.search.month);
          const params = {
            fromDate: date.firstDay
          };
          postReport('FuelUsageReport/UpdateGasStation', params, payload);
        }
      })
      .catch((err) => {
        toast.error(this.props.reportAlertMessage, {
          containerId: 'oilExistReportNotificationToast',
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
      <Row className="mb-1">
        <Col lg={3} md={4} sm={9}>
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
        {/* <Col>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew onChange={(page) => this.handleSearch(page)} {...this.props.pagination} />
          </InputGroup>
        </Col> */}
        {/* <>
                      <Button type="button" color="primary" onClick={(event) => this.handleSearch(1)}>
                        <i className="fa fa-search" /> Tìm kiếm
                      </Button>
                    </> */}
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

  render() {
    const searchDate = this.props.search.month ? `tháng ${moment(this.props.search.month).format('MM-YYYY')}` : '';
    return (
      <Fragment>
        <ToastContainer containerId={'oilExistReportNotificationToast'} position={toast.POSITION.TOP_CENTER} />
        <ReportForm
          title={this.state.title}
          exportTitle={`${this.state.title} ${searchDate} `}
          searchUrl={this.state.searchUrl}
          reportTitle={`${this.state.title} ${searchDate} `}
          subTitle={''}
          searchPlaceHolder={this.state.searchPlaceHolder}
          screenName={this.state.screenName}
          preprocessingReportsFunc={this.state.preprocessingReportsFunc}
          makeAdditionalDataFunc={(item, index, pagination, ...params) => {
            const result = {};
            result.STT = index + 1;
            return result;
          }}
          customSearch={{
            render: this.renderSearchForm,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching
          }}
          isDisablePagination={false}
          customSettings={settings}
          mapReport={{
            Date: formmatDateToDDMMYYYYY,
            OliImport: formatNumberToReadableString,
            OutOilImport: formatNumberToReadableString,
            Exist: formatNumberToReadableString,
            OliStationIndex: formatNumberToReadableString
          }}
          filterBy={{
            PlateNo: 'input',
            Date: 'select'
          }}
          excelPayload={this.state.excelPayload}
          renderPagination={this.renderPagination()}
        />
      </Fragment>
    );
  }
}
function formatDate(dateString) {
  if (!dateString || dateString.trim() === '') return '';
  return moment(dateString).format('DD-MM-YYYY');
}

function mapStateToProps(state) {
  return {
    pagination: state.reportStore.pagination,
    search: state.reportStore.search,
    companyId: state.authStore.companyId,
    reportAlertMessage: state.reportStore.alertMessage,
    allCars: state.vehicleInfoStore.allData.data,
    getVehicleAlertMessage: state.vehicleInfoStore.alertMessage
  };
}

export default connect(mapStateToProps, {
  fetchReports,
  setReportSearchParams,
  fetchSetupDialogColumns,
  actionGetAllCustomersByType
})(OilExistReport);
