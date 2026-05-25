import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import { Col, Input, InputGroup, InputGroupAddon, InputGroupText, Row } from 'reactstrap';
// import { preprocessingReportsForSummary, preprocessingReportsForDetail } from '../../../commons/RevenueCostByCarUtils';
import { actionGetAllVehicles, fetchReports, fetchSetupDialogColumns, setReportSearchParams } from 'actions';
import { getAllCarFiler } from 'actions/report/repair';
import { formatNumberToReadableString } from 'commons/MathUtils';
import {
  formmatDateToDDMMYYYYY
  // splitByComma
} from 'commons/utils';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import { headerPaging } from 'const/styleConstant';
import moment from 'moment';
import CustomizePaginationNew from 'views/CustomizePaginationNew';

import ReportForm from './Form';
import { preprocessingReportsForDetailTireReport } from './Form/utils';

import 'react-dates/lib/css/_datepicker.css';
import 'react-toastify/dist/ReactToastify.css';
import 'Pages/Report/Form/react_dates_overrides.css';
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
  TruckLoad: {
    bodyClassName: 'text-right',
    disableBtnCheckbox: true
  },
  ParticipationRate: {
    bodyClassName: 'text-right',
    disableBtnCheckbox: true
  },
  ChargeLevel: {
    bodyClassName: 'text-right',
    disableBtnCheckbox: true
  },
  ManufactureYear: {
    bodyClassName: 'text-center',
    disableBtnCheckbox: true
  }
};

class InsurranceReport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      // exportDropDownOpen: false,
      // isShowModelDetail: false,
      //   ...TAB_INFO[0],
      title: 'Báo cáo tổng hợp theo dõi bảo hiểm',
      reportUrl: '/GeneralInsuranceTrackingReport/paging/page',
      searchUrl: '/GeneralInsuranceTrackingReport/paging/page',
      reportTitle: 'Báo cáo tổng hợp theo dõi bảo hiểm',
      tableTitle: 'Bảng báo cáo tổng hợp theo dõi bảo hiểm',
      searchPlaceHolder: 'Nhập thông tin xe',
      showSearch: true,
      preprocessingReportsFunc: preprocessingReportsForDetailTireReport,
      //   activeTab: DETAIL_TAB,
      screenName: 'InsurranceReport',
      aggregations: []
    };
  }

  componentDidMount() {
    // this.props.setReportSearchParams({
    //     month: null
    // });
    this.props
      .getAllCarFiler()
      .then((res) => {
        this.handleSearch(1);
      })
      .catch((err) => {
        toast.error(this.props.alertMessage, {
          containerId: 'insurranceReportNotificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  }

  componentWillReceiveProps(nextProps) {
    if (nextProps.displayColumnInfos !== this.props.displayColumnInfos) {
      let aggregations = nextProps.displayColumnInfos.filter((item) => item.Formula);
      aggregations = aggregations.map((item) => {
        return { ...item, func: item.Formula };
      });
      this.setState({ aggregations });
    }
  }

  handleOnMonthChange(event) {
    const value = event.target.value;
    this.props.setReportSearchParams({
      monthYear: value
    });
    const pageNo = 1;
    const search = { ...this.props.search, monthYear: value };
    this.handleSearch(pageNo, search);
  }

  onChangeCarSelect = (value) => {
    this.props.setReportSearchParams({
      searchValue: value
    });
  };

  extractSearchParams(search) {
    const searchParams = {
      // tractortrailerId: getValue(search.searchValue),
      MonthYear: search?.monthYear
    };
    // console.log('searchParams', searchParams);
    return searchParams;
  }

  handleSearch = (page = 1, search = this.props.search, pageSize=this.props.pagination.pageSize) => {
    const searchParams = this.extractSearchParams(search);

    this.fetchReports(this.state.searchUrl, page, pageSize, searchParams);
    this.setState({ searching: true });
  };

  fetchReports(url, page, size, searchParams) {
    const { tractortrailerId, MonthYear } = searchParams;
    this.props
      .fetchReports(url, page, size, searchParams)
      .then((res) => {
        //update search value corresponding to the search result to search props
        this.props.setReportSearchParams({
          MonthSearched: MonthYear,
          CarSearched: tractortrailerId
        });
      })
      .catch((err) => {
        toast.error(this.props.reportAlertMessage, {
          containerId: 'insurranceReportNotificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  }

  onShowHideSearch = () => {
    const currentValue = !this.state.showSearch;
    this.setState({ showSearch: currentValue });
  };

  renderSearchForm = () => {
    return (
      <Row className="mb-1">
        <Col lg={3} md={6} sm={12}>
          <InputGroup>
            <InputGroupAddon addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"></i>
              </InputGroupText>
            </InputGroupAddon>
            <Input
              type="month"
              value={this.props.search?.monthYear}
              // max={moment().format('YYYY-MM')}
              onChange={(value) => this.handleOnMonthChange(value)}
            />
          </InputGroup>
        </Col>
        {/* <Col lg={4} md={3} sm={12}>
                      <Select
                        ref={(ref) => (this.searchSelectRef = ref)}
                        placeholder={'Chọn xe'}
                        value={this.props.search.searchValue}
                        onChange={(values) => this.onChangeCarSelect(values)}
                        options={carDataRenderSelect}
                        defaultValue={carDataRenderSelect ? carDataRenderSelect[0] : []}
                        isClearable
                        // isMulti
                        filterOption={createFilter({ ignoreAccents: false })}
                      />
                    </Col>
                    <Col lg={3} md={3} sm={12}>
                      <Button
                        type="button"
                        color="primary"
                        // disabled={!this.props.search.searchValue && !this.props.search.monthYear}
                        onClick={(event) => this.handleSearch(1)}
                      >
                        <i className="fa fa-search" /> Tìm kiếm
                      </Button>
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
              onChange={(page, pageSize) => this.handleSearch(page, this.props.search, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.handleSearch(page, this.props.search, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  renderTitleReport = () => {
    //detructing props
    const { MonthSearched, CarSearched, monthYear } = this.props.search;
    const { allCars } = this.props;
    //find the car searched (case the searched car isnt the selected car )
    const car = CarSearched ? allCars.find((item) => item.Id === CarSearched) : null;
    // plateno of car
    const TractorTrailerPlateNo = car ? `Xe ${car?.PrePlateNo}-${car?.PlateNo}` : '';
    //monthYear searched (case the searched monthYear isnt the selected monthYear)
    const searchDate = MonthSearched ? `tháng ${moment(monthYear).format('MM-YYYY')}` : '';
    // text title in parentheses
    //dash if search both car and month
    const dash = TractorTrailerPlateNo && searchDate ? ' - ' : '';
    const TextInParentheses = CarSearched || MonthSearched ? `( ${TractorTrailerPlateNo}${dash}${searchDate} )` : '';
    //titles for export file
    const subTitleHeader = TextInParentheses;
    const titleHeader = `Báo cáo tổng hợp theo dõi bảo hiểm`;
    const titleExportFile = `Báo cáo tổng hợp theo dõi bảo hiểm ${TextInParentheses}`;

    const titleExport = titleExportFile;
    const headerExport = titleHeader;
    const result = { header: headerExport, export: titleExport, subTitle: subTitleHeader };
    return result;
  };

  render() {
    const reportName = this.renderTitleReport();
    return (
      <Fragment>
        <ToastContainer containerId={'insurranceReportNotificationToast'} position={toast.POSITION.TOP_CENTER} />
        <ReportForm
          //   {...TAB_INFO[this.state.activeTab]}
          title={this.state.title}
          exportTitle={`BÁO CÁO TỔNG HỢP THEO DÕI BẢO HIỂM`}
          //   reportUrl={this.state.reportUrl}
          searchUrl={this.state.searchUrl}
          // reportTitle={`${this.state.reportTitle}`}
          // tableTitle={`${this.state.tableTitle}`}
          searchPlaceHolder={this.state.searchPlaceHolder}
          screenName={this.state.screenName}
          preprocessingReportsFunc={this.state.preprocessingReportsFunc}
          makeAdditionalDataFunc={(item, index, pagination, ...params) => {
            const result = {};
            result.index = (pagination.pageNo - 1) * pagination.pageSize + index + 1;
            return result;
          }}
          customSearch={{
            render: this.renderSearchForm,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching
          }}
          reportTitle={`${reportName.header}`}
          subTitle={reportName.subTitle}
          mapReport={{
            CivilLiabilityInsuranceExpireDate: formmatDateToDDMMYYYYY,
            AssetInsuranceExpireDate: formmatDateToDDMMYYYYY,
            CarInsuranceValue: formatNumberToReadableString,
            AssetInsuranceFee: formatNumberToReadableString,
            CivilLiabilityInsuranceFee: formatNumberToReadableString,
            TotalFee: formatNumberToReadableString,
            ExpireDate: formmatDateToDDMMYYYYY,
            DateOfBuyingInsurranceDate: formmatDateToDDMMYYYYY
          }}
          customSettings={setting}
          filterBy={{
            // PrePlateNo: 'select',
            PlateNo: 'input'
          }}
          summaryBy={{
            label: 'Tổng',
            aggregations: this.state.aggregations
          }}
          isDisablePagination={true}
          columnsFixed={2}
          paginationTable={this.renderPagination()}
        />
      </Fragment>
    );
  }
}

function mapStateToProps(state) {
  return {
    // allCars: state.vehicleInfoStore.allData.data,
    allCars: state.repairReportStore.listCar,
    pagination: state.reportStore.pagination,
    alertMessage: state.vehicleInfoStore.alertMessage,
    search: state.reportStore.search,
    companyId: state.authStore.companyId,
    reportAlertMessage: state.reportStore.alertMessage,
    displayColumnInfos: state.setupDialogStore.displayColumnInfos
  };
}

export default connect(mapStateToProps, {
  actionGetAllVehicles,
  fetchReports,
  setReportSearchParams,
  fetchSetupDialogColumns,
  getAllCarFiler
})(InsurranceReport);
