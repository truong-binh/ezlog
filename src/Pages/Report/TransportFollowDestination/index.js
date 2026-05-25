import React, { Component, Fragment } from "react";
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
import { fetchReports } from "actions/ReportAction.js";
import { getInteralVehicles } from "actions/vehicleInfoManagementActions.js";
import { formatNumberToReadableString } from "commons/MathUtils.js";
import { getValue, normalizeToOptions } from "commons/SelectUtils.js";
import {
  combinePlateNo,
  getDefaultBrowserDateFormatString,
} from "commons/utils";
import { TIME_SHOW_ALERT_MESS } from "const/common.js";
import { headerPaging } from "const/styleConstant.js";
import moment from "moment";
import ReportForm from "Pages/Report/Form/index";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import CustomizePaginationNew from "views/CustomizePaginationNew/index.js";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-image-gallery/styles/css/image-gallery.css";
import "./react_dates_overrides.css";
import "./style.css";

pdfMake.vfs = pdfFonts;
const PAGE_SIZE = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);

class TransportReportFollowDestination extends Component {
  constructor(props) {
    super(props);
    this.state = {
      screenName: "TransportReportFollowDestination",
      isShowSetupModal: false,
      searchPayload: {
        startDate: moment().startOf("M"),
        endDate: moment(),
        TractorTrailerId: null,
      },
      isDisplaySearchField: false,
      photoIndex: 0,
      isOpen: false,
      dataModal: {},
      dataEquipmentInterchangeReceipt: [],
      preprocessingReportsFunc: this.preprocessingReportsFunc,
      title: "Báo cáo vận chuyển",
      reportUrl: "/TruckingFeeReport/Antin",
      searchUrl: "/TruckingFeeReport/Antin",
      reportTitle: "Báo cáo vận chuyển",
    };
  }
  componentDidMount() {
    this.props.getInteralVehicles();
  }
  UNSAFE_componentWillReceiveProps() {}

  changePageData = (pageNo) => {
    // change page data
    this.onSearch(pageNo);
  };

  preprocessingReportsFunc = () => {
    const { reports, pagination } = this.props;
    const dataSources =
      reports && reports.length > 0 && pagination ? reports : [];

    return dataSources.map((item, i) => {
      const oilNorm = item?.StandardOil ?? 0;
      const fuelOil = item?.ActualStandardOil ?? 0;
      const oilDiff = Math.round((oilNorm - fuelOil) * 100) / 100;
      const totalTrip = item?.Total ?? 0;
      const ybTrip = item?.NumberOfYenBai ?? 0;
      const CombineTrip = item?.Incorporate ?? 0;
      const hnTrip = item?.NumberOfHN ?? 0;
      const Cancel = item?.Cancel ?? 0;
      const total = item?.Total ?? 0;
      const shortTrip = totalTrip - (ybTrip + CombineTrip + hnTrip) - Cancel;
      const TripNumber = total - Cancel;
      return {
        ...item,
        STT: pagination.pageNo
          ? i + 1 + PAGE_SIZE * (pagination.pageNo - 1)
          : i + 1,
        PlateNo: combinePlateNo(item),
        HaNoiTrip: item?.NumberOfHN ?? 0,
        YenBaiTrip: item?.NumberOfYenBai ?? 0,
        CombineTrip: item?.Incorporate ?? 0,
        ShortTrip: shortTrip,
        TripNumber: TripNumber,
        FuelOil: item?.ActualStandardOil ?? 0,
        OilDiff: oilDiff,
        TicketFeeTotal: item?.TicketFee ?? 0,
        SalaryTotal: item?.Salary ?? 0,
        LawFeeTotal: item?.LawFee ?? 0,
        IncrurredFee: item?.IncurredFee ?? 0,
        StandardOil: oilNorm,
        Status: Cancel,
      };
    });
  };

  extractSearchParams = () => {
    const {
      startDate,
      endDate,
      TractorTrailerId,
      Total,
      NumberOfYenBai,
      NumberOfHN,
    } = this.state.searchPayload;
    const startDateString = startDate ? startDate.format("YYYY-MM-DD") : "";
    const endDateString = endDate ? endDate.format("YYYY-MM-DD") : "";
    const params = {
      FromDate: startDateString,
      ToDate: endDateString,
      TractorTrailerId,
      Total,
      NumberOfYenBai,
      NumberOfHN,
    };
    return params;
  };

  onHandleDateChange(startDate, endDate) {
    const currentSearchPayload = this.state.searchPayload;
    this.setState(
      {
        searchPayload: {
          ...currentSearchPayload,
          startDate: startDate,
          endDate: endDate,
        },
      },
      () => this.handleSearch(),
    );
  }

  renderHeaderTable = () => {
    return (
      <div>
        <Row className="align-items-center mb-3" form>
          <Col lg={12} md={12} sm={12}>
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
        </Row>
      </div>
    );
  };

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className={headerPaging}>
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

  handleSearch = (page = 1, pageSize = import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE) => {
    const searchParams = this.extractSearchParams();
    this.fetchReports(this.state.searchUrl, page, pageSize, searchParams);
  };

  fetchReports(url, page, size, searchParams) {
    this.props
      .fetchReports(url, page, size, searchParams)
      .then((res) => {})
      .catch((err) => {
        toast.error(this.props.reportAlertMessage, {
          containerId: "transportFollowDestination",
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  }

  setValueSearchAndSearch = (params) => {
    this.setState(
      {
        searchPayload: {
          ...this.state.searchPayload,
          TractorTrailerId: getValue(params.PlateNo),
          Total: params?.TripNumber,
          NumberOfYenBai: params?.YenBaiTrip,
          NumberOfHN: params?.HaNoiTrip,
        },
      },
      () => {
        this.handleSearch(1);
      },
    );
  };

  render() {
    const carDataRenderSelect = this.props.allCars
      ? normalizeToOptions(this.props.allCars, combinePlateNo)
      : [];
    const summaryColumns = (this.props?.columnInfos || []).filter(
      (item) => item.Formula === "sum",
    );
    const summaryBy = summaryColumns.map((item) => {
      return item.index;
    });
    return (
      <Fragment>
        <ToastContainer
          containerId={"transportFollowDestination"}
          position={toast.POSITION.TOP_CENTER}
        />
        <ReportForm
          {...this.state}
          title={this.state.title}
          exportTitle={this.state.title.toUpperCase()}
          customSearch={{
            render: this.renderHeaderTable,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching,
          }}
          mapReport={{
            TripNumber: formatNumberToReadableString,
            StandardOil: formatNumberToReadableString,
            FuelOil: formatNumberToReadableString,
            OilDiff: formatNumberToReadableString,
            TicketFeeTotal: formatNumberToReadableString,
            SalaryTotal: formatNumberToReadableString,
            LawFeeTotal: formatNumberToReadableString,
            IncrurredFee: formatNumberToReadableString,
          }}
          filterBy={{
            PlateNo: { options: carDataRenderSelect, isNotMulti: true },
            HaNoiTrip: "input",
            YenBaiTrip: "input",
            TripNumber: "input",
            onSearch: this.setValueSearchAndSearch,
          }}
          isNotRenderTotal={true}
          summaryBy={summaryBy}
          allowSummary
          renderPagination={this.renderPagination()}
        />
      </Fragment>
    );
  }
}

const mapStateToProps = (state) => ({
  ...state,
  ...state.reportStore,
  loading: state.settingInfoStore.loading || state.setupDialogStore.loading,
  columns: state.setupDialogStore.displayColumns,
  dataItems: state.settingInfoStore.dataItems,
  columnInfos: state.setupDialogStore.displayColumnInfos,
  allCars: state.vehicleInfoStore.allData.data,
});

const mapDispatchToProps = {
  fetchReports,
  getInteralVehicles,
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(TransportReportFollowDestination);
