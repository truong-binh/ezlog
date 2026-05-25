import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import { Button, Card, CardBody, Col, Input, InputGroup, InputGroupAddon, InputGroupText, Row } from 'reactstrap';
import {
  actionGetAllCustomersByType,
  actionGetAllCustomersByTypeAll,
  fetchReports,
  fetchSetupDialogColumns,
  handelChangeValueInputReport,
  setReportSearchParams
} from 'actions';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { getValue, normalizeToOptions } from 'commons/SelectUtils';
import { datetimeToDate, isNullOrEmpty } from 'commons/utils';
import { getMessageValidate, validateEditableField } from 'commons/ValidateEditable';
import { CUSTOMER_TYPE, TIME_SHOW_ALERT_MESS } from 'const/common';
import moment from 'moment';

import ReportForm from './CustomForm';
import { preprocessingReportsForDetailChargeControlReport } from './CustomForm/utils';

import 'react-dates/lib/css/_datepicker.css';
import 'react-toastify/dist/ReactToastify.css';
import './react_dates_overrides.css';

const settings = {
  all: { disableMoving: true, disableBtnCheckbox: true }
};
const searchModes = [
  { value: 1, label: 'Tìm kiếm theo lái xe' },
  { value: 2, label: 'Tìm kiếm theo xe' }
];

export const SEARCH_MODE = {
  BAO_CAO_CUOC: 1,
  BAO_CAO_DOI_SOAT: 2
};

const actionBySearchModes = ['actionGetAllCustomersByType', 'actionGetAllCustomersByTypeAll'];

const paramsBySearchModes = [
  CUSTOMER_TYPE.TRANSPORT_COMPANY,
  `${CUSTOMER_TYPE.CUSTOMER},${CUSTOMER_TYPE.TRANSPORT_COMPANY}`
];

class DeliveryReportByDriver extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      title: 'Bảng kê chi tiết vận chuyển theo xe',
      reportUrl: '/inspectionreport',
      searchUrl: '/inspectionreport',
      showSearch: true,
      preprocessingReportsFunc: preprocessingReportsForDetailChargeControlReport,
      screenName: 'DeliveryReportByCar',
      holderSelectInput: 'Chọn lái xe',
      valueSelectType: { value: 1, label: 'Tìm kiếm theo lái xe' },
      valueTransportCompanys: null,
      loading: false
    };
  }

  componentDidMount() {
    this.props.setReportSearchParams({
      valueId: null,
      MonthYear: moment().format('YYYY-MM'),
      searchMode: getValue(this.state.valueSelectType)
    });
    this.timeout = setTimeout(() => {
      this.handleSearch(1);
      this.setState({ loading: true });
      this.props
        .actionGetAllCustomersByType(paramsBySearchModes[0])
        .then((res) => {})
        .catch((err) => {})
        .finally(() => {
          this.setState({ loading: false });
        });
    }, 100);
  }

  componentWillUnmount() {
    if (this.timeout) {
      clearTimeout(this.timeout);
    }
  }

  handleOnMonthChange(event) {
    const value = event.target.value;
    this.props.setReportSearchParams({
      month: value
    });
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

  onChangeSearchMode = (item) => {
    this.props.setReportSearchParams({
      searchMode: item,
      searchValue: null
    });
    const searchModeIndex = getValue(item) - 1;
    const fetchFunc = actionBySearchModes[searchModeIndex];
    const fetchParams = paramsBySearchModes[searchModeIndex];
    console.log('onChangeSearchMode', this.props[fetchFunc]);

    this.setState({ loading: true, valueSelectType: item });
    this.props[fetchFunc].call(this, fetchParams).finally(() => {
      this.setState({ loading: false });
    });
  };

  extractSearchParams(search) {
    const searchParams = {
      valueId: getValue(search.searchValue),
      MonthYear: search.month,
      searchMode: getValue(search.searchMode) ?? 1
    };
    return searchParams;
  }

  handleSearch = (page) => {
    const searchParams = this.extractSearchParams(this.props.search);

    this.fetchReports(this.state.searchUrl, page, this.props.pagination.pageSize, searchParams);
    this.setState({ searching: true, loading: true });
  };

  fetchReports(url, page, size, searchParams) {
    this.props.setReportSearchParams({
      curentSearchMode: getValue(searchParams.searchMode),
      currentSearchValue: getValue(searchParams.valueId)
    });
    this.props
      .fetchReports(url, page, size, searchParams)
      .then((res) => {})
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

  onChangeRenderField(event, fieldName, index, lengthValidate, validateFuncs, type, item) {
    // console.log('data', value, fieldName, index, lengthValidate, validateFuncs, type, item);
    const value = event.target.value;
    const valueCheckValidate = [value, lengthValidate];
    const validateResult = validateEditableField(validateFuncs, valueCheckValidate);
    const validateMessage = getMessageValidate(validateResult);

    const dataEdit = {
      value: value,
      fieldName: fieldName,
      index: index,
      message: validateMessage,
      type: type,
      item: item,
      tabActive: this.state.activeTab,
      isEditable: true
    };

    this.props.handelChangeValueInputReport(dataEdit);
  }

  onShowHideSearch = () => {
    const currentValue = !this.state.showSearch;
    this.setState({ showSearch: currentValue });
  };

  renderTitleReport = () => {
    const { valueSelectType, valueTransportCompanys } = this.state;
    const searchDate = this.props.search.month ? `tháng ${moment(this.props.search.month).format('MM-YYYY')}` : '';
    const searchTypeId = getValue(valueSelectType);
    const transportCompany = valueTransportCompanys ? valueTransportCompanys.label + ' - ' : '';
    const subTitleHeader = `( ${transportCompany} ${searchDate} )`;
    const titleHeaderIsChargeControl = `Bảng đối soát cước`;
    const titleExportFileIsChargeControl = `Bảng đối soát cước ( ${transportCompany} ${searchDate} )`;
    const titleExportIsTransportCost = `Bảng kê cước xe ngoài`;

    const titleExport =
      searchTypeId && searchTypeId === 1 ? titleExportIsTransportCost : titleExportFileIsChargeControl;
    const headerExport = searchTypeId && searchTypeId === 1 ? titleExportIsTransportCost : titleHeaderIsChargeControl;
    const result = { header: headerExport, export: titleExport, subTitle: subTitleHeader };
    return result;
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
    const customerHasNotFilledIn = isNullOrEmpty(this.props.search.searchValue);
    const monthHasNotFilledIn = isNullOrEmpty(this.props.search.month);
    const searchModeIsBCCuoc = getValue(this.state.valueSelectType) == SEARCH_MODE.BAO_CAO_CUOC;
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
                    <Col lg={3} md={4} sm={12}>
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
                    {/*<Col lg={3} md={4} sm={12}>
                      <Select
                        ref={(ref) => (this.searchSelectRef = ref)}
                        placeholder={'Chọn loại báo cáo'}
                        value={this.state.valueSelectType}
                        onChange={(value) => this.onChangeSearchMode(value)}
                        options={searchModes}
                      />
                    </Col>
                    <Col lg={3} md={4} sm={12}>
                      <Select
                        ref={(ref) => (this.searchSelectRef = ref)}
                        placeholder={this.state.holderSelectInput}
                        value={this.props.search.searchValue}
                        onChange={(values) => this.changeTransportCompany(values)}
                        options={this.props.customers}
                        isClearable
                        // isMulti
                      />
              </Col>*/}

                    <Col lg={3} md={4} sm={12}>
                      <Button
                        type="button"
                        color="primary"
                        disabled={
                          (searchModeIsBCCuoc && monthHasNotFilledIn) ||
                          (!searchModeIsBCCuoc && (monthHasNotFilledIn || customerHasNotFilledIn))
                        }
                        className="float-right"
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
    // console.log('reportsTest111', this.props.reportsTest);
    const searchDate = this.props.search.month ? `tháng ${moment(this.props.search.month).format('MM-YYYY')}` : '';
    const reportName = this.renderTitleReport();
    return (
      <Fragment>
        <ToastContainer containerId={'chargeControlReportNotificationToast'} position={toast.POSITION.TOP_CENTER} />
        <ReportForm
          //   {...TAB_INFO[this.state.activeTab]}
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
          isDisablePagination={true}
          customSettings={settings}
          mapReport={{
            DeliveryDate: datetimeToDate,
            ReceivedDate: datetimeToDate,
            DeliveryWeight: formatNumberToReadableString,
            ReceiveWeight: formatNumberToReadableString,
            DiffWeight: formatNumberToReadableString,
            CollectCustomer: formatNumberToReadableString,
            OutCost: formatNumberToReadableString,
            Diff: formatNumberToReadableString
          }}
          onChangeFunc={(value, fieldName, index, lengthValidate, validateFuncs, type, item) =>
            this.onChangeRenderField(value, fieldName, index, lengthValidate, validateFuncs, type, item)
          }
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
    reportsTest: state.reportStore.reportsTest
  };
}

export default connect(mapStateToProps, {
  fetchReports,
  setReportSearchParams,
  fetchSetupDialogColumns,
  actionGetAllCustomersByType,
  actionGetAllCustomersByTypeAll,
  handelChangeValueInputReport: handelChangeValueInputReport
})(DeliveryReportByDriver);
