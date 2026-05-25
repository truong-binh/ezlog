import React, { Fragment } from 'react';
import { DateRangePicker } from 'react-dates';
import { connect } from 'react-redux';
import Select from 'react-select';
import { toast, ToastContainer } from 'react-toastify';
import { Col, InputGroup, InputGroupAddon, InputGroupText, Nav, NavItem, NavLink, Row } from 'reactstrap';
import {
  actionGetEmployeesByTransportCompanyIDV2,
  fetchReports,
  fetchSetupDialogColumns,
  getAllSettingInfo,
  getInteralVehicles,
  setReportSearchParams
} from 'actions';
import { getAllDepartment } from 'actions/report/repair';
import { getValue, normalizeToOptions } from 'commons/SelectUtils';
import {
  composeDriverName,
  createTableDocToPdfCustomer,
  formmatDateToDDMMYYYYY,
  getDefaultBrowserDateFormatString,
  renderHeaderReportPrint,
  renderSignPaymentSettlement
} from 'commons/utils';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import { headerPaging } from 'const/styleConstant';
import { dataImg } from 'file/logo-image';
import moment from 'moment';
import ReportForm from 'Pages/Report/Form';
import CustomizePaginationNew from 'views/CustomizePaginationNew';

import {
  filterOutputReportItems,
  preprocessingReportsForExportOutput,
  preprocessingReportsForImportOutput
} from './utils';

import 'react-dates/initialize';
import 'react-dates/lib/css/_datepicker.css';
import 'react-toastify/dist/ReactToastify.css';
import 'Pages/Report/Form/react_dates_overrides.css';

// const ExcelColumn = ReactExport.ExcelFile.ExcelColumn;

const EXPORT_OUTPUT_TAB = 0;
const IMPORT_OUTPUT_TAB = 1;
const TAB_INFO = [
  {
    screenName: 'ExportOuput',
    screenTitle: 'Báo cáo Sản lượng hàng xuất',
    // allowSummary: true,
    allowChangePageSize: true,
    preprocessingReportsFunc: preprocessingReportsForExportOutput,
    activeTab: EXPORT_OUTPUT_TAB,
    title: 'Báo cáo sản lượng hàng xuất',
    reportTitle: 'Báo cáo sản lượng hàng xuất',
    tableTitle: '',
    searchUrl: '/AdvanceMoney/getExportYieldReport'
  },
  {
    screenName: 'ImportOuput',
    screenTitle: 'Báo cáo sản lượng hàng nhập',
    // allowSummary: true,
    preprocessingReportsFunc: preprocessingReportsForImportOutput,
    activeTab: IMPORT_OUTPUT_TAB,
    title: 'Báo cáo sản lượng hàng nhập',
    reportTitle: 'Báo cáo sản lượng hàng nhập',
    tableTitle: '',
    searchUrl: '/AdvanceMoney/getImportYieldReport'
  }
];

const filterBy = {
  Customer: 'input',
  BillBookingNo: 'input',
  ContSerialNo: 'input',
  ContCategory: 'input',
  ContPerBill: 'number',
  PlateNo: 'input'
};

const PAGE_SIZE = 100;
// const filterBy = {
//   PlateNo: 'select',
//   TransportCompany: 'select',
//   CustomerName: 'select',
//   ContSerialNo: 'input',
//   ConsignmentCode: 'input',
//   Abbr: 'select',
//   ShippingLine: 'input',
//   StartingPoint: 'input',
//   Destination: 'input',
//   ImportBill: 'input',
//   ExportBill: 'input',
//   VesselNo: 'input',
//   DeliveryDate: 'select'
// };

class RevenueCostFollowCar extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      ...TAB_INFO[0],
      searchPlaceHolder: 'Nhập thông tin xe',
      showSearch: true,
      activeTab: EXPORT_OUTPUT_TAB,
      dataSettings: [],
      searchPayload: {
        startDate: moment().startOf('M'),
        endDate: moment().endOf('M'),
        employeeCode: ''
      },
      focusedInput: null
    };
  }

  componentDidMount() {
    this.props.getAllEmployee(1);
    this.handleSearch(1);
    this.props.getAllSettingInfo();
    this.props
      .getInteralVehicles()
      .then((res) => {})
      .catch((err) => {
        toast.error(this.props.alertMessage, {
          containerId: 'outputReport',
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
    // this.props.getAllDepartment().then((res) => {});
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.dataSettings !== nextProps.dataSettings) {
      this.setState({
        dataSettings: nextProps.dataSettings
      });
    }
  }

  extractSearchParams(search = this.state.searchPayload) {
    const searchParams = {
      fromDate: search?.startDate ? moment(search.startDate).format('YYYY-MM-DD') : '',
      toDate: search?.endDate ? moment(search.endDate).format('YYYY-MM-DD') : '',
      receiverId: getValue(search.employeeCode),
      BillBookingNo: search?.BillBookingNo ?? null,
      ContCategory: search?.ContCategory ?? null,
      ContPerBill: search?.ContPerBill ?? null,
      ContSerialNo: search?.ContSerialNo ?? null,
      Customer: search?.Customer ?? null,
      PlateNo: search?.PlateNo ?? null
    };
    return searchParams;
  }

  handleSearch = (page = 1, search = this.state.searchPayload, pageSize = this.props.pagination.pageSize) => {
    const searchParams = this.extractSearchParams(search);
    this.fetchReports(this.state.searchUrl, page, pageSize, searchParams);
    this.setState({ searching: true });
  };

  fetchReports(url, page, size, searchParams) {
    this.props
      .fetchReports(url, page, size, searchParams)
      .then((res) => {})
      .catch((err) => {
        toast.error(this.props.reportAlertMessage, {
          containerId: 'outputReport',
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  }

  onHandleDateChange = (startDate, endDate) => {
    this.setState(
      {
        searchPayload: {
          ...this.state.searchPayload,
          startDate,
          endDate
        }
      },
      () => this.handleSearch()
    );
  };

  onSearchData = (value) => {
    this.setState(
      {
        searchPayload: {
          ...this.state.searchPayload,
          ...value
        }
      },
      () => this.handleSearch()
    );
  };

  onChangeEmployeeReport = (value) => {
    this.setState({ searchPayload: { ...this.state.searchPayload, employeeCode: value } }, () => this.handleSearch());
  };

  renderSearchForm = () => {
    return (
      <Row>
        <Col lg={4} md={4} sm={12} className="mb-1">
          <Select
            ref={(ref) => (this.searchSelectRef = ref)}
            value={this.state.searchPayload?.employeeCode}
            placeholder={'Chọn nhân viên làm hàng'}
            onChange={(values) => this.onChangeEmployeeReport(values)}
            options={normalizeToOptions(this.props.employees, combineNameAndCode)}
            isClearable
          />
        </Col>
        <Col lg={8} md={8} sm={12} className="mb-1">
          <InputGroup>
            <InputGroupAddon className="searchTextIcon" addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"></i>
              </InputGroupText>
            </InputGroupAddon>
            <DateRangePicker
              startDate={this.state.searchPayload.startDate}
              startDatePlaceholderText="Từ ngày"
              startDateId="startDate"
              endDate={this.state.searchPayload.endDate}
              endDatePlaceholderText="Đến ngày"
              endDateId="endDate"
              onDatesChange={({ startDate, endDate }) => this.onHandleDateChange(startDate, endDate)}
              focusedInput={this.state.focusedInput}
              onFocusChange={(focusedInput) => this.setState({ focusedInput })}
              isOutsideRange={(day) => false}
              displayFormat={() => getDefaultBrowserDateFormatString()}
              enableOutsideDays
              minimumNights={0}
              showClearDates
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
              onChange={(page, pageSize) => this.handleSearch(page, this.state.searchPayload, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.handleSearch(page, this.state.searchPayload, pageSize)}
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
        ...TAB_INFO[activeTabId]
      },
      () => {
        this.props.fetchSetupDialogColumns(TAB_INFO[activeTabId].screenName);
        this.handleSearch();
      }
    );
  }

  renderNav = () => {
    return (
      <Nav tabs>
        <NavItem>
          <NavLink
            style={{ cursor: 'pointer' }}
            active={this.state.activeTab === EXPORT_OUTPUT_TAB}
            onClick={() => {
              this.changeActiveTab(EXPORT_OUTPUT_TAB);
            }}
          >
            {TAB_INFO[EXPORT_OUTPUT_TAB].screenTitle}
          </NavLink>
        </NavItem>
        <NavItem>
          <NavLink
            style={{ cursor: 'pointer' }}
            active={this.state.activeTab === IMPORT_OUTPUT_TAB}
            onClick={() => {
              this.changeActiveTab(IMPORT_OUTPUT_TAB);
            }}
          >
            {TAB_INFO[IMPORT_OUTPUT_TAB].screenTitle}
          </NavLink>
        </NavItem>
      </Nav>
    );
  };

  getContAndBillNumber = () => {
    const res = this.props.reports;
    if (this.state.activeTab === EXPORT_OUTPUT_TAB) {
      const mapContNumber =
        res?.map((el) => {
          const advanceOnConsignments = filterOutputReportItems(el?.AdvanceOnConsignment ?? []);
          return { ...el, ContNumberPayment: advanceOnConsignments?.length ?? 0 };
        }) ?? [];
      return mapContNumber.reduce((pre, next) => pre + next.ContNumberPayment ?? 0, 0);
    } else {
      return res?.length ?? 0;
    }
  };

  getReportInfoHeader = () => {
    const result = [];
    const quantity = this.getContAndBillNumber();
    const {
      searchPayload: { endDate = null, startDate = null, employeeCode = null }
    } = this.state;
    const date = [`Từ ngày: ${formmatDateToDDMMYYYYY(startDate)} đến ngày : ${formmatDateToDDMMYYYYY(endDate)}`];
    result.push(date);
    if (employeeCode) result.push([`Đối tượng : ${composeDriverName(employeeCode).toUpperCase()}`]);
    result.push([
      `Tổng sản lượng trong kỳ: ${quantity} ${this.state.activeTab === EXPORT_OUTPUT_TAB ? 'cont' : 'Bill'}`
    ]);
    return result;
  };

  createDocDefinition = () => {
    const defaultStyle = {
      th: { bold: true, fillColor: '#EEEEEE', color: 'black', background: '#EEEEEE' },
      table: { fontSize: 10 },
      'row-header': {
        bold: true,
        fillColor: '#EEEEEE',
        color: 'black',
        background: '#EEEEEE'
      },
      PageType: { pageSize: this.props?.settingPdf?.paperSize || 'A3', pageOrientation: 'landscape' }
    };
    const table = createTableDocToPdfCustomer(`${this.state.screenName}TableData`, defaultStyle);
    const tabInfo = TAB_INFO[this.state.activeTab];
    const reportTitle = `${tabInfo?.screenTitle}`;
    const subtitle = this.getReportInfoHeader().map((sub) => ({
      text: sub,
      style: 'subtitle'
    }));
    const docDefinition = {
      pageSize: this.props?.settingPdf?.paperSize || 'A3',
      pageOrientation: 'landscape',
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        { text: reportTitle.toUpperCase(), style: 'header' },
        '',
        ...subtitle,
        { text: '', margin: [0, 0, 0, 15] },
        table,
        {
          text: '.........., ngày ..... tháng ..... năm 20.....',
          style: 'author'
        },
        renderSignPaymentSettlement()
      ],
      styles: {
        title: {
          fontSize: 18,
          bold: true,
          margin: [100, 0, 0, 5],
          alignment: 'left'
        },
        subtitle: {
          fontSize: 14,
          bold: false,
          alignment: 'center'
        },
        header: {
          fontSize: 15,
          bold: true,
          margin: [0, 50, 5, 10],
          alignment: 'center'
        },
        subheader: {
          fontSize: 14,
          bold: true,
          margin: [100, 0, 0, 5],
          alignment: 'left'
        },
        tableExample: {
          margin: [0, 0, 0, 5]
          // fontSize: 9
        },
        author: {
          italics: true,
          alignment: 'right'
        }
      },
      defaultStyle: {
        // alignment: 'justify'
      }
    };
    // console.log('docDefinition', docDefinition);
    return docDefinition;
  };

  render() {
    const summaryColumns = (this.props?.displayColumnInfos || []).filter((item) => item.Formula === 'sum');
    const summaryBy = summaryColumns.map((item) => {
      return item.index;
    });
    const tabInfo = TAB_INFO[this.state.activeTab];
    const customHeader = this.getReportInfoHeader();
    return (
      <Fragment>
        <ToastContainer containerId={'outputReport'} position={toast.POSITION.TOP_CENTER} />
        <ReportForm
          {...tabInfo}
          filterBy={{
            ...filterBy,
            onSearch: (value) => {
              this.onSearchData(value);
            }
          }}
          title={this.state.title}
          exportTitle={`${tabInfo?.screenTitle}`}
          reportUrl={this.state.reportUrl}
          searchUrl={this.state.searchUrl}
          reportTitle={`${tabInfo?.screenTitle}`}
          tableTitle={`${this.state.tableTitle}`}
          searchPlaceHolder={this.state.searchPlaceHolder}
          maxPageSize={4000}
          pageSize={PAGE_SIZE}
          dataSettings={this.state.dataSettings}
          customNav={{ render: this.renderNav }}
          preprocessingReportsFunc={this.state.preprocessingReportsFunc}
          customSearch={{
            render: this.renderSearchForm,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching
          }}
          mapReport={{
            AdvanceDate: formmatDateToDDMMYYYYY
          }}
          summaryBy={summaryBy}
          isNotRenderTotal={true}
          // filterBy={filterBy}
          exportCustomeSumRow={true}
          columnsFixed={2}
          optionsExcel={{
            customHeader: customHeader
          }}
          createDocDefinition={this.createDocDefinition}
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
    reports: state.reportStore.reports,
    alertMessage: state.vehicleInfoStore.alertMessage,
    search: state.reportStore.search,
    companyId: state.authStore.companyId,
    reportAlertMessage: state.reportStore.alertMessage,
    // listDepartment: state.repairReportStore.listDepartment,
    displayColumnInfos: state.setupDialogStore.displayColumnInfos,
    dataSettings: state.settingInfoStore.dataSettings,
    employees: state.employeesReducer.employeesByTransportCompanyID,
    dataItems: state.settingInfoStore.dataItems
  };
}

export default connect(mapStateToProps, {
  getInteralVehicles,
  fetchReports,
  setReportSearchParams,
  fetchSetupDialogColumns,
  getAllDepartment,
  getAllSettingInfo,
  getAllEmployee: actionGetEmployeesByTransportCompanyIDV2
})(RevenueCostFollowCar);
function combineNameAndCode(data) {
  if (!data) return;
  const { FirstName: firstName, LastName: lastName, EmployeeCode: employeeCode } = data;

  let str = ` ${firstName || ''}` + ' ' + ` ${lastName || ''}`;
  str += ' _' + `${employeeCode || '(Code?)'}`;
  return str;
}
