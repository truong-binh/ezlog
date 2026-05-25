import React, { Fragment } from 'react';
import { DateRangePicker } from 'react-dates';
import { connect } from 'react-redux';
import Select from 'react-select';
import { toast, ToastContainer } from 'react-toastify';
import { Col, InputGroup, InputGroupAddon, InputGroupText, Row } from 'reactstrap';
import {
  actionGetAllCustomersByType,
  actionGetAllCustomersByTypeAll,
  fetchReports,
  fetchSetupDialogColumns,
  getInteralVehicles,
  setReportSearchParams
} from 'actions';
// import {
//   getAllCarFiler,
// } from '../../../actions/report/repair';
import { actionSearchData, getAllCarFiler } from 'actions/report/importRepairPayment';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { getValue, normalizeToOptions } from 'commons/SelectUtils';
import { datetimeToDate } from 'commons/utils';
import { CUSTOMER_TYPE, TIME_SHOW_ALERT_MESS } from 'const/common';
import moment from 'moment';
import { searchDataDate } from 'Pages/Report/Repair/searchComponent';
import CustomizePaginationNew from 'views/CustomizePaginationNew';

import ReportForm from './CustomForm';
import { preprocessingReportsForImportRepairPaymentReport } from './CustomForm/utils';
import { InputDateSearch, SelectSearch, TextSearch } from './searchComponent';

import 'react-dates/initialize';
import 'react-dates/lib/css/_datepicker.css';
import 'react-toastify/dist/ReactToastify.css';
import 'Pages/Report/Form/react_dates_overrides.css';
const settings = {
  all: { disableMoving: true },
  Date: {
    bodyClassName: 'text-center',
    disableBtnCheckbox: true
  }
};
// const searchModes = [
//   // { value: 1, label: 'Nhà cung cấp' },
//   // { value: 2, label: 'Xe' },
//   { value: 3, label: 'Nội dung sửa chữa', type: 'text' }
//   // { value: 4, label: 'Ghi chú' },
//   // {
//   //   value: 5,
//   //   label: 'Hình thức thanh toán'
//   // }
// ];
const PAGE_SIZE = 100;

export const SEARCH_MODE = {
  PROVIDER: 1,
  CAR: 2,
  CONTENT_REPAIR: 3,
  NOTE: 4,
  PAYMENT_METHOD: 5
};

const TypeNote = [
  {
    value: 1,
    label: 'Sửa chữa'
  },
  {
    value: 2,
    label: 'Nhập kho'
  }
];

// const actionBySearchModes = ['actionGetAllCustomersByType', 'actionGetAllCustomersByTypeAll'];

// const paramsBySearchModes = [CUSTOMER_TYPE.CUSTOMER, `${CUSTOMER_TYPE.CUSTOMER},${CUSTOMER_TYPE.TRANSPORT_COMPANY}`];

class ChargeControlReport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      title: 'Báo cáo thanh toán nhập vật tư và sữa chữa',
      reportUrl: '/repairreport/ReceivingAndRepairingPaymentReport',
      searchUrl: '/repairreport/ReceivingAndRepairingPaymentReport',
      showSearch: true,
      preprocessingReportsFunc: preprocessingReportsForImportRepairPaymentReport,
      screenName: 'ImportAndRepairPayment',
      holderSelectInput: 'Chọn khách hàng',
      valueSelectType: null,
      valueTransportCompanys: null,
      loading: false,
      renderAlert: false,
      listPerPage: [],
      month: moment().format('YYYY-MM'),
      startDate: moment().startOf('month'),
      endDate: moment(),
      idParams: '',
      isShowModal: false,
      modalStatus: 'create',
      modalData: [],
      isShowModalSetup: false,
      isDisplaySearchField: false,
      typeSearch: '',
      valueSearch: { date: '', id: [], text: '' },
      dataSelect: [],
      searchMode: { value: 3, label: 'Nội dung sửa chữa', type: 'text' },
      dataSearch: {},
      dataSource: [],
      dateMode: searchDataDate[0]
    };
  }

  componentDidMount() {
    this.props.setReportSearchParams({
      MonthYear: moment().format('YYYY-MM'),
      fromDate: moment().startOf('month').format('YYYY-MM-DD'),
      toDate: moment().format('YYYY-MM-DD'),
      searchMode: getValue(this.state.valueSelectType),
      month: moment().format('YYYY-MM')
    });
    // this.handleSearch(1);
    this.setState({ loading: true });
    this.props.getInteralVehicles();

    this.props.actionGetAllCustomersByType(CUSTOMER_TYPE.SPAREPART_PROVIDER).finally(() => {
      this.setState({ loading: false });
    });
  }

  componentWillUnmount() {
    if (this.timeout) {
      clearTimeout(this.timeout);
    }
  }

  onHandleDateChange(startDate, endDate) {
    this.setState(
      {
        startDate: startDate,
        endDate: endDate
      },
      () => {
        this.props.setReportSearchParams({
          fromDate: startDate?.format('YYYY-MM-DD') ?? '',
          toDate: endDate?.format('YYYY-MM-DD') ?? ''
        });
        this.handleSearch();
      }
    );
  }

  handleOnMonthChange(event) {
    const value = event.target.value;
    this.props.setReportSearchParams({
      month: value
    });
    const pageNo = 1;
    this.handleSearch(pageNo, { month: value });
  }

  changeTransportCompany = (value) => {
    this.props.setReportSearchParams({
      searchValue: value
    });
    if (value) {
      this.setState({ valueTransportCompanys: value });
    } else {
      this.setState({ valueTransportCompanys: null });
    }
  };

  extractSearchParams(search) {
    const { searchMode, valueSearch } = search;
    let searchParams = {
      ...this.state.valueSearch,
      MonthYear: this.props.search?.month,
      fromDate: this.state.startDate ? moment(this.state.startDate).format('YYYY-MM-DD') : '',
      toDate: this.state.endDate ? moment(this.state.endDate).format('YYYY-MM-DD') : '',
      datemode: getValue(this.state.dateMode)
    };
    if (searchMode && ((valueSearch?.id && valueSearch.id.length) || valueSearch?.text)) {
      searchParams = { ...searchParams, SearchMode: searchMode?.value };
      const Id = valueSearch.id.map((item) => getValue(item)).join();
      searchParams =
        search.valueSearch.id && search.valueSearch.id.length
          ? { ...searchParams, valueId: Id }
          : { ...searchParams, value: search.valueSearch.text };
    }
    return searchParams;
  }

  handleSearch = (page = 1, pageSize = PAGE_SIZE) => {
    const searchParams = this.extractSearchParams(this.state);
    this.fetchReports(this.state.reportUrl, page, pageSize, searchParams);
  };

  fetchReports(url, page, size, searchParams) {
    this.props.setReportSearchParams({
      curentSearchMode: getValue(searchParams.searchMode)
    });
    this.props
      .fetchReports(url, page, size, searchParams)
      .then((res) => {
        this.props.setReportSearchParams({
          MonthYearSearched: searchParams.MonthYear
        });
      })
      .catch((err) => {
        toast.error(this.props.reportAlertMessage, {
          containerId: 'chargeControlReportNotificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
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

  renderTitleReport = () => {
    const { valueSelectType, valueTransportCompanys } = this.state;
    const searchDate = this.props.search.MonthYearSearched
      ? `tháng ${moment(this.props.search.MonthYearSearched).format('MM-YYYY')}`
      : '';
    const searchTypeId = getValue(valueSelectType);
    const transportCompany = valueTransportCompanys ? valueTransportCompanys.label + ' - ' : '';
    const subTitleHeader = `( ${transportCompany} ${searchDate} )`;
    // sửa lại từ Phiếu đề nghị thanh toán vật tư nhập và xuất kho -> PHIẾU ĐỀ NGHỊ THANH TOÁN
    const titleHeaderIsChargeControl = `PHIẾU ĐỀ NGHỊ THANH TOÁN`;
    const titleForProvidedCompany = `PHIẾU ĐỀ NGHỊ THANH TOÁN`;
    const titleExportFileIsChargeControl = `Phiếu đề nghị thanh toán ( ${transportCompany} ${searchDate} )`;
    const titleExportIsTransportCost = `Phiếu đề nghị thanh toán`;
    const titleExport =
      searchTypeId && searchTypeId === 1 ? titleExportIsTransportCost : titleExportFileIsChargeControl;
    const headerExport =
      this.state.valueSearch?.id?.length === 1
        ? titleForProvidedCompany
        : searchTypeId && searchTypeId === 1
        ? titleExportIsTransportCost
        : titleHeaderIsChargeControl;
    const result = { header: headerExport, export: titleExport, subTitle: subTitleHeader };
    return result;
  };

  onChangeTextSearch = (e) => {
    const value = e.target.value;
    const data = this.state.valueSearch;
    this.setState({ valueSearch: { ...data, text: value } });
  };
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
  };

  onKeyUp = (e) => {
    if (e.key === 'Enter') {
      this.handleSearch();
    }
  };

  renderSearchField = () => {
    // const type = this.state.typeSearch;
    const type = this.state.searchMode?.type;
    const { dataSelect } = this.state;
    switch (type) {
      case 'text':
        return (
          <React.Fragment>
            <TextSearch
              value={this.state.valueSearch.text}
              onChangeTextSearch={(e) => this.onChangeTextSearch(e)}
              onKeyUp={(e) => this.onKeyUp(e)}
            />
          </React.Fragment>
        );
      case 'date':
        return (
          <React.Fragment>
            <InputDateSearch
              value={this.state.valueSearch.date}
              onChangeDateSearch={(e) => this.onChangeDateSearch(e)}
            />
          </React.Fragment>
        );
      case 'select':
        return (
          <React.Fragment>
            <SelectSearch
              onChangeSelectSearch={(values) => this.onChangeSelectSearch(values)}
              data={dataSelect}
              value={this.state.valueSearch.id}
            />
          </React.Fragment>
        );
    }
  };

  mapOptionsForFieldSelect = (title) => {
    switch (title) {
      case SEARCH_MODE.PROVIDER:
        return this.props.customers.map((el) => {
          return {
            value: el.Id,
            label: el.CustomerName
          };
        });
      case SEARCH_MODE.CAR:
        return this.props.allCars.map((el) => {
          return {
            value: el.Id,
            label: el.PrePlateNo + '-' + el.PlateNo
          };
        });
      case SEARCH_MODE.NOTE:
        return TypeNote;
      //   case "TypeRepair":
      //     return outSourceData;
    }
  };

  mapValueWithFieldSearch = (field) => {
    const valueWithInputDateSearch = ['DateRepair', 'DateFinish'];
    const valueWithSelectSearch = [SEARCH_MODE.PROVIDER, SEARCH_MODE.CAR, SEARCH_MODE.NOTE];
    const valueWithTextSearch = [SEARCH_MODE.CONTENT_REPAIR, SEARCH_MODE.PAYMENT_METHOD];
    const isDisplayTextSearch = valueWithTextSearch.includes(field);
    const isDisplayInputDate = valueWithInputDateSearch.includes(field);
    const isDisplaySelectSearch = valueWithSelectSearch.includes(field);
    const dataSelect = this.mapOptionsForFieldSelect(field);
    let typeSearch = '';
    if (isDisplayTextSearch) {
      typeSearch = 'text';
    } else if (isDisplayInputDate) {
      typeSearch = 'date';
    } else if (isDisplaySelectSearch) {
      typeSearch = 'select';
    }
    this.setState({ typeSearch: typeSearch, dataSelect: dataSelect });
  };

  onChangeFieldSearch = (item) => {
    this.setState({ valueSearch: { date: '', id: [], text: '' } });
    if (item) {
      this.mapValueWithFieldSearch(item.value);
      this.setState({ isDisplaySearchField: true, searchMode: item.value });
    } else {
      this.setState({ isDisplaySearchField: false, searchMode: 0 });
      this.setState({ valueSearch: { date: '', id: [], text: '' } });
    }
  };
  setValueSearchAndSearch = (values) => {
    this.setState(
      {
        valueSearch: {
          ...this.state.valueSearch,
          CustomerIds: values?.CustomerName?.map((item) => item.value).join(',') || null,
          date: getValue(values.Date),
          paymentMethod: getValue(values.PaymentMethod),
          plateNo: getValue(values.PlateNo),
          transportCompany: getValue(values.TransportCompany),
          type: getValue(values.Type),
          SparePartName: values?.NameSupplies ?? null
        }
      },
      () => {
        this.handleSearch();
      }
    );
  };

  renderSearchForm = () => {
    // const searchParams = this.extractSearchParams(this.state);
    // const { SearchMode, value, valueId } = searchParams;
    // const searchModeIsFillIn = !isNullOrEmpty(SearchMode);
    // const searchValueIsInputed = !isNullOrEmpty(value) || !isNullOrEmpty(valueId);
    return (
      <Row className="mb-1">
        <Col lg={3} md={4} sm={12}>
          <Select
            placeholder={'Chọn thời gian tìm kiếm'}
            value={this.state.dateMode}
            onChange={(value) => {
              this.setState({ dateMode: value }, () => {
                this.handleSearch();
              });
            }}
            options={searchDataDate}
            // isMulti
            // isClearable
          />
        </Col>
        <Col lg={9} md={8} sm={12}>
          <InputGroup>
            {/* <InputGroupAddon addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"></i>
              </InputGroupText>
            </InputGroupAddon> */}
            {/* <Input
              type="month"
              value={this.props.search.month}
              max={moment().format('YYYY-MM')}
              onChange={(value) => this.handleOnMonthChange(value)}
            /> */}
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
              onDatesChange={({ startDate, endDate }) => this.onHandleDateChange(startDate, endDate)}
              focusedInput={this.state.focusedInput}
              onFocusChange={(focusedInput) => this.setState({ focusedInput })}
              isOutsideRange={(day) => false}
              displayFormat="DD/MM/YYYY"
              enableOutsideDays
              showClearDates
            />
          </InputGroup>
        </Col>
        {/* <Col lg={3} md={4} sm={12}>
                      <Select
                        ref={(ref) => (this.searchSelectRef = ref)}
                        placeholder={'Chọn trường tìm kiếm'}
                        value={this.state.searchMode}
                        onChange={(value) => this.onChangeFieldSearch(value)}
                        options={searchModes}
                        isClearable
                      />
                    </Col>
                    {this.state.searchMode ? (
                      <React.Fragment>
                        <Col lg={3} md={4} sm={12}>
                          {this.renderSearchField()}
                        </Col>
                      </React.Fragment>
                    ) : null} */}
        {/* <Col lg={3} md={4} sm={12}>
                      <Select
                        ref={(ref) => (this.searchSelectRef = ref)}
                        placeholder={this.state.holderSelectInput}
                        value={this.props.search.searchValue}
                        onChange={(values) => this.changeTransportCompany(values)}
                        options={this.props.customers}
                        isClearable
                      // isMulti
                      />
                    </Col> */}

        {/* <Col>
                      <Button
                        type="button"
                        color="primary"
                        onClick={(event) => this.handleSearch()}
                        disabled={searchModeIsFillIn && !searchValueIsInputed}
                      >
                        <i className="fa fa-search" /> Tìm kiếm
                      </Button>
                    </Col> */}
        {/* <Col>
          <InputGroup style={{ display: 'flex', justifyContent: 'end' }}>
            <CustomizePaginationNew onChange={(page) => this.handleSearch(page)} {...this.props.pagination} />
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
              onChange={(page, pageSize) => this.handleSearch(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.handleSearch(page, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  render() {
    // const searchDate = this.props.search.month ? `tháng ${moment(this.props.search.month).format('MM-YYYY')}` : '';
    const reportName = this.renderTitleReport();
    return (
      <Fragment>
        <ToastContainer containerId={'chargeControlReportNotificationToast'} position={toast.POSITION.TOP_CENTER} />
        <ReportForm
          //   {...TAB_INFO[this.state.activeTab]}
          {...this.state}
          title={this.state.title}
          exportTitle={reportName.export}
          //   tableTitle={`${this.state.tableTitle} ${searchDate} `}
          reportUrl={this.state.reportUrl}
          searchUrl={this.state.searchUrl}
          reportTitle={`${reportName.header}`}
          subTitle={reportName.subTitle}
          searchPlaceHolder={this.state.searchPlaceHolder}
          screenName={this.state.screenName}
          preprocessingReportsFunc={this.state.preprocessingReportsFunc}
          makeAdditionalDataFunc={(item, index, pagination, ...params) => {
            const result = {};
            result.STT = index + 1;
            return result;
          }}
          providedCompany={this.state.valueSearch?.id}
          customSearch={{
            render: this.renderSearchForm,
            setValueSearchAndSearch: this.setValueSearchAndSearch,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching
          }}
          pageSize={PAGE_SIZE}
          isDisablePagination={true}
          customSettings={settings}
          handleSearch={this.handleSearch}
          mapReport={{
            Date: datetimeToDate,
            TotalAmount: formatNumberToReadableString,
            UnitPrice: formatNumberToReadableString
          }}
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
    customers: normalizeToOptions(state.customerStore.allCustomersByType.data, 'CustomerName'),
    // listCar: state.importRepairPaymentReportStore.listCar,
    allCars: state.vehicleInfoStore.allData.data
  };
}

export default connect(mapStateToProps, {
  getInteralVehicles,
  fetchReports,
  setReportSearchParams,
  fetchSetupDialogColumns,
  actionGetAllCustomersByType,
  actionGetAllCustomersByTypeAll,
  getAllCarFiler,
  actionSearchData
})(ChargeControlReport);
