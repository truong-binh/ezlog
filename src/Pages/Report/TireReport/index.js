import React, { Fragment } from "react";
import { connect } from "react-redux";
import { toast, ToastContainer } from "react-toastify";
import { Col, InputGroup, Row } from "reactstrap";
import {
  fetchReports,
  fetchSetupDialogColumns,
  getInteralVehicles,
  setReportSearchParams,
} from "actions";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import { combinePlateNo, formmatDateToDDMMYYYYY } from "commons/utils";
import { TIME_SHOW_ALERT_MESS } from "const/common";
import { headerPaging } from "const/styleConstant";
import ReportForm from "Pages/Report/Form";
import CustomizePaginationNew from "views/CustomizePaginationNew";

import { preprocessingReportsForDetailTireReport } from "./Form";

import "react-dates/lib/css/_datepicker.css";
import "react-toastify/dist/ReactToastify.css";
import "Pages/Report/Form/react_dates_overrides.css";

const GET_ALL_SEARCH_PAGE_SIZE = 100;
const PAGE_SIZE = import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE;
const statusOptions = [
  {
    value: 1,
    label: "Trong hạn sử dụng",
  },
  {
    value: 2,
    label: "Sắp hết hạn sử dụng",
  },
  {
    value: 3,
    label: "Quá hạn",
  },
];
class TireReport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      // exportDropDownOpen: false,
      // isShowModelDetail: false,
      //   ...TAB_INFO[0],
      title: "Báo cáo sử dụng lốp",
      reportUrl: "/UsedTyreReport",
      searchUrl: "/UsedTyreReport",
      reportTitle: "Báo cáo sử dụng lốp",
      tableTitle: "Bảng báo cáo sử dụng lốp",
      searchPlaceHolder: "Nhập thông tin xe",
      showSearch: true,
      preprocessingReportsFunc: preprocessingReportsForDetailTireReport,
      //   activeTab: DETAIL_TAB,
      screenName: "CarTireManagement",
    };
  }

  componentDidMount() {
    this.props
      .getInteralVehicles()
      .then((res) => {
        // const cars = res?.value?.data?.data ?? [];
        // const carsFirst = cars && cars[0] ? cars[0] : [];
        // const initValueCarSelectInput = carsFirst
        //   ? { label: `${carsFirst.PrePlateNo}-${carsFirst.PlateNo}`, value: carsFirst.Id }
        //   : {};
        // this.props.setReportSearchParams({
        //   searchValue: initValueCarSelectInput
        // });
        this.handleSearch(1);
      })
      .catch((err) => {
        toast.error(this.props.alertMessage, {
          containerId: "tireReportNotificationToast",
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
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

  extractSearchParams(search) {
    const searchParams = {
      tractortrailerid: getValue(search.LicensePlate),
      serialNo: search?.Serial,
      customerName: search?.Provider,
      mooc: search?.SemiTrailerNo,
      TirePosition: search?.TirePosition,
      Status: getValue(search.Status),
      //   monthYear: search.month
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
    this.setState({ searching: true });
  };

  fetchReports(url, page, size, searchParams) {
    this.props
      .fetchReports(url, page, size, searchParams)
      .then((res) => {})
      .catch((err) => {
        toast.error(this.props.reportAlertMessage, {
          containerId: "tireReportNotificationToast",
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  }

  onShowHideSearch = () => {
    const currentValue = !this.state.showSearch;
    this.setState({ showSearch: currentValue });
  };

  renderSearchForm = () => {
    // const cardBorderStyle = this.state.showSearch
    //   ? {
    //       border: '1px solid #c8ced3',
    //       borderRadius: 5
    //     }
    //   : {
    //       borderTop: '1px solid #c8ced3',
    //       borderLeft: 'none',
    //       borderRight: 'none',
    //       borderBottom: 'none',
    //       borderRadius: 0
    //     };
    // const carDataRenderSelect = this.props.allCars
    //   ? this.props.allCars.map((car) => ({
    //       label: `${car.PrePlateNo}-${car.PlateNo}`,
    //       value: car.Id
    //     }))
    //   : [];
    return (
      <>
        {/* <Row>
          <Col>
            <InputGroup className={headerPaging}>
              <CustomizePaginationNew
                onChange={(page) => this.handleSearch(page)}
                {...this.props.pagination}
              />
            </InputGroup>
          </Col>
        </Row> */}
      </>

      // <Row>
      //   <Col lg={12} md={12} sm={12}>
      //     <Card style={{ ...cardBorderStyle }}>
      //       <CardBody className="card-color" style={{ paddingBottom: 5, paddingTop: 15, marginTop: -27 }}>
      //         <span
      //           style={{
      //             width: 200,
      //             backgroundColor: '#fff',
      //             padding: 5,
      //             borderRadius: 5,
      //             marginLeft: this.state.showSearch ? -15 : -20
      //           }}
      //           disabled={this.props.loading}
      //           onClick={this.onShowHideSearch}
      //         >
      //           <b>
      //             {this.state.showSearch ? (
      //               <Fragment>
      //                 <i className="fa fa-angle-down" /> Ẩn tìm kiếm
      //               </Fragment>
      //             ) : (
      //               <Fragment>
      //                 <i className="fa fa-angle-right" /> Hiển thị tìm kiếm
      //               </Fragment>
      //             )}
      //           </b>
      //         </span>
      //         {this.state.showSearch ? (
      //           <div style={{ marginTop: this.state.showSearch ? 16 : 0 }}>
      //             <Row>
      //               {/*<Col lg={4} md={6} sm={12}>
      //                 <InputGroup>
      //                   <InputGroupAddon addonType="prepend">
      //                     <InputGroupText>
      //                       <i className="fa fa-calendar"></i>
      //                     </InputGroupText>
      //                   </InputGroupAddon>
      //                   <Input
      //                     type="month"
      //                     value={this.props.search.month}
      //                     max={moment().format('YYYY-MM')}
      //                     onChange={(value) => this.handleOnMonthChange(value)}
      //                   />
      //                 </InputGroup>
      //         </Col>*/}
      //               <Col lg={4} md={3} sm={12}>
      //                 <Select
      //                   ref={(ref) => (this.searchSelectRef = ref)}
      //                   placeholder={'Chọn xe'}
      //                   value={this.props.search.searchValue}
      //                   onChange={(values) => this.onChangeCarSelect(values)}
      //                   options={carDataRenderSelect}
      //                   isClearable={true}
      //                   defaultValue={carDataRenderSelect ? carDataRenderSelect[0] : []}
      //                   // isMulti
      //                 />
      //               </Col>
      //               <Col lg={3} md={3} sm={12}>
      //                 <Button
      //                   type="button"
      //                   color="primary"
      //                   disabled={!this.props.search.searchValue && !this.props.search.month}
      //                   onClick={(event) => this.handleSearch(1)}
      //                 >
      //                   <i className="fa fa-search" /> Tìm kiếm
      //                 </Button>
      //               </Col>
      //             </Row>
      //           </div>
      //         ) : null}
      //       </CardBody>
      //     </Card>
      //   </Col>
      // </Row>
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
  setValueSearchAndSearch = (params) => {
    this.props.setReportSearchParams({
      ...params,
    });
    const pageNo = 1;
    this.handleSearch(pageNo, params);
  };

  render() {
    const carDataRenderSelect = this.props.allCars
      ? normalizeToOptions(this.props.allCars, combinePlateNo)
      : [];
    return (
      <Fragment>
        <ToastContainer
          containerId={"tireReportNotificationToast"}
          position={toast.POSITION.TOP_CENTER}
        />
        <ReportForm
          //   {...TAB_INFO[this.state.activeTab]}
          title={this.state.title}
          exportTitle={`BÁO CÁO SỬ DỤNG LỐP`}
          //   reportUrl={this.state.reportUrl}
          searchUrl={this.state.searchUrl}
          reportTitle={`${this.state.reportTitle}`}
          tableTitle={`${this.state.tableTitle}`}
          searchPlaceHolder={this.state.searchPlaceHolder}
          screenName={this.state.screenName}
          preprocessingReportsFunc={this.state.preprocessingReportsFunc}
          makeAdditionalDataFunc={(item, index, pagination, ...params) => {
            // console.log(index, pagination);
            const result = {};
            result.index =
              (pagination
                ? (pagination?.pageNo - 1) * pagination?.pageSize
                : 0) +
              index +
              1;
            return result;
          }}
          customSearch={{
            render: this.renderSearchForm,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching,
          }}
          mapReport={{
            ReplacementDate: formmatDateToDDMMYYYYY,
            InputDate: formmatDateToDDMMYYYYY,
            UsageDuration: formatNumberToReadableString,
            ReplaceInDistanceOnKm: formatNumberToReadableString,
            ReplaceOutDistanceOnKm: formatNumberToReadableString,
            RunningDistanceOnKm: formatNumberToReadableString,
            KmBeforeReuse: formatNumberToReadableString,
            TotalRunningKm: formatNumberToReadableString,
          }}
          filterBy={{
            LicensePlate: { options: carDataRenderSelect, isNotMulti: true },
            Serial: "input",
            SemiTrailerNo: "input",
            TirePosition: "input",
            Provider: "input",
            Status: { options: statusOptions, isNotMulti: true },
            onSearch: this.setValueSearchAndSearch,
          }}
          acceptGetAll={true}
          handleSearchAll={() =>
            this.handleSearch(1, undefined, GET_ALL_SEARCH_PAGE_SIZE)
          }
          isNotRenderTotal={true}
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
  };
}

export default connect(mapStateToProps, {
  getInteralVehicles,
  fetchReports,
  setReportSearchParams,
  fetchSetupDialogColumns,
})(TireReport);
