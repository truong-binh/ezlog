import React, { Fragment } from "react";
import { connect } from "react-redux";
import { toast, ToastContainer } from "react-toastify";
import {
  Col,
  InputGroup,
  // InputGroupAddon,
  // InputGroup,
  // Input,
  // InputGroupText,
  // Nav,
  // NavItem,
  // NavLink
  Row,
} from "reactstrap";
import {
  fetchReports,
  fetchSetupDialogColumns,
  getInteralVehicles,
  setReportSearchParams,
} from "actions";
import {
  actionGetAllSparePart,
  //  actionGetSparePartById
} from "actions/repair/sparePartsManagement";
import { formatNumberToReadableString } from "commons/MathUtils";
import { normalizeToOptions } from "commons/SelectUtils";
import { combinePlateNo, datetimeToDate, splitByComma } from "commons/utils";
import {
  EQUIPMENTCATEGORY_MAINTENANCE_ID,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import { headerPaging } from "const/styleConstant";
import moment from "moment";
import CustomizePaginationNew from "views/CustomizePaginationNew";

import ReportForm from "./Form";
import { preprocessingReportsFuncForMaintenanceReport } from "./Form/utils";

import "react-dates/lib/css/_datepicker.css";
import "react-toastify/dist/ReactToastify.css";
import "Pages/Report/Form/react_dates_overrides.css";
import "./style.css";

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
const GET_ALL_SEARCH_PAGE_SIZE = 100;
const PAGE_SIZE = import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE;
class MaintenanceReport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      // exportDropDownOpen: false,
      // isShowModelDetail: false,
      //   ...TAB_INFO[0],
      // fromDate: moment().subtract(11, "months").format("YYYY-MM-DD"),
      title: "Báo cáo theo dõi bảo dưỡng sửa chữa",
      // reportUrl: `/MaintenanceReport?fromDate=${fromDate}`,
      // searchUrl: `/MaintenanceReport?fromDate=2020-02-21`,
      reportTitle: "Báo cáo theo dõi bảo dưỡng sửa chữa",
      tableTitle: "Bảng Báo cáo theo dõi bảo dưỡng sửa chữa",
      searchPlaceHolder: "Nhập thông tin xe",
      showSearch: true,
      preprocessingReportsFunc: preprocessingReportsFuncForMaintenanceReport,
      //   activeTab: DETAIL_TAB,
      screenName: "MaintenanceRepairReport",
      allSparePart: [],
    };
  }

  componentDidMount() {
    // this.props.fetchSetupDialogColumns(this.state.screenName);
    let fromDate = moment().subtract(12, "months").format("YYYY-MM-DD");
    this.setState({
      fromDate: fromDate,
      reportUrl: `/MaintenanceReport?fromDate=${fromDate}`,
      searchUrl: `/MaintenanceReport?fromDate=${fromDate}`,
    });
    this.props
      .getInteralVehicles()
      .then((res) => {})
      .catch((err) => {
        toast.error(this.props.alertMessage, {
          containerId: "maintenanceReportNotificationToast",
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
    this.props.getAllSparePart();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isSparePartEmpty =
      nextProps !== undefined && nextProps.dataSparePart !== undefined
        ? false
        : true;
    let allSparePart = isSparePartEmpty
      ? []
      : nextProps.dataSparePart.data.data;

    allSparePart.map((e) => {
      e.value = e.Id;
      e.label = e.SparePartName;
      return e;
    });

    this.setState({
      allSparePart: allSparePart,
    });
  }

  handleOnMonthChange(event) {
    const value = event.target.value;
    this.props.setReportSearchParams({
      month: value,
    });
  }

  onChangeSelect = (type, value) => {
    type === 1
      ? this.setState({ valueId1: value })
      : this.setState({ valueId2: value });
  };

  extractSearchParams(search) {
    const searchParams = {
      tractorTrailerId: search.searchValue
        ? search.searchValue.reduce((acc, element, index) => {
            if (index === 0) {
              return `${element.value}`;
            } else {
              return `${acc},${element.value}`;
            }
          }, "")
        : "",
      monthYear: search.month,
    };
    return searchParams;
  }

  handleSearch = (page, search = this.state, pageSize = PAGE_SIZE) => {
    let ids1 = search?.valueId1
      ? search.valueId1.map((el) => {
          return el.value;
        })
      : "";
    let valueId1 = ids1 !== "" ? ids1.join() : "";
    let ids2 = search?.valueId2
      ? search.valueId2.map((el) => {
          return el.value;
        })
      : "";
    let valueId2 = ids2 !== "" ? ids2.join() : "";
    let searchParams = {};
    if (valueId1) searchParams = { ...searchParams, valueId1 };
    if (valueId2) searchParams = { ...searchParams, valueId2 };

    this.setState({ searchParams });

    this.fetchReports(this.state.searchUrl, page, pageSize, searchParams);
    this.setState({ searching: true });
  };

  fetchReports(url, page, size, searchParams) {
    this.props
      .fetchReports(url, page, size, searchParams)
      .then((res) => {})
      .catch((err) => {
        toast.error(this.props.reportAlertMessage, {
          containerId: "maintenanceReportNotificationToast",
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
    // // console.log('selectRef', this.searchSelectRef);
    // const { allSparePart } = this.state;
    return (
      // <Row className={`align-items-center mb-3 ${this.state.showSearch ? 'search-expand' : 'search-collapsed'}`}>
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
      //               {/* <Col lg={3} md={3} sm={12}>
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
      //               </Col> */}
      //               <Col lg={4} md={4} sm={12}>
      //                 <Select
      //                   ref={(ref) => (this.searchSelectRef = ref)}
      //                   placeholder={'Chọn xe'}
      //                   value={this.state.valueId1}
      //                   onChange={(values) => this.onChangeSelect(1, values)}
      //                   options={this.props.allCars.map((car) => ({
      //                     label: `${car.PrePlateNo}-${car.PlateNo}`,
      //                     value: car.Id
      //                   }))}
      //                   isMulti
      //                 />
      //               </Col>
      //               <Col lg={4} md={4} sm={12}>
      //                 <Select
      //                   ref={(ref) => (this.searchSelectRef = ref)}
      //                   placeholder={'Chọn loại bảo dưỡng'}
      //                   value={this.state.valueId2}
      //                   onChange={(values) => this.onChangeSelect(2, values)}
      //                   options={allSparePart.filter(
      //                     (equipment) => equipment.EquipmentCategoryId === EQUIPMENTCATEGORY_MAINTENANCE_ID
      //                   )}
      //                   isMulti
      //                 />
      //               </Col>
      //               <Col lg={4} md={4} sm={12}>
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

  //   changeActiveTab(activeTabId, preprocessingReportsFunc) {
  //     this.setState({
  //       activeTab: activeTabId,
  //       preprocessingReportsFunc: preprocessingReportsFunc
  //     });
  //     this.props.fetchSetupDialogColumns(TAB_INFO[activeTabId].screenName);
  //   }

  //   renderNav = () => {
  //     return (
  //       <Nav tabs>
  //         <NavItem>
  //           <NavLink
  //             active={this.state.activeTab === DETAIL_TAB}
  //             onClick={() => {
  //               this.changeActiveTab(DETAIL_TAB, preprocessingReportsForDetail);
  //             }}
  //           >
  //             Báo cáo chi tiết
  //           </NavLink>
  //         </NavItem>
  //         <NavItem>
  //           <NavLink
  //             active={this.state.activeTab === SUMMARY_TAB}
  //             onClick={() => {
  //               this.changeActiveTab(SUMMARY_TAB, preprocessingReportsForSummary);
  //             }}
  //           >
  //             Báo cáo tổng hợp
  //           </NavLink>
  //         </NavItem>
  //       </Nav>
  //     );
  //   };

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.handleSearch(page, this.state, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.handleSearch(page, this.state, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  setSearchParamsAndSearch = (data) => {
    this.setState({
      valueId1: data.PlateNo,
      valueId2: data.SparePartName,
    });
    const page = 1;
    const search = {
      ...this.state,
      valueId1: data.PlateNo,
      valueId2: data.SparePartName,
    };
    this.handleSearch(page, search);
  };

  render() {
    const searchDate = this.props.search.month
      ? `tháng ${moment(this.props.search.month).format("MM-YYYY")}`
      : "";
    const PlateNo = normalizeToOptions(this.props.allCars, combinePlateNo);
    const SparePart = this.state.allSparePart.filter(
      (equipment) =>
        equipment.EquipmentCategoryId === EQUIPMENTCATEGORY_MAINTENANCE_ID,
    );
    return (
      <Fragment>
        <ToastContainer
          containerId={"maintenanceReportNotificationToast"}
          position={toast.POSITION.TOP_CENTER}
        />
        <ReportForm
          //   {...TAB_INFO[this.state.activeTab]}
          {...this.state}
          title={this.state.title}
          exportTitle={`BÁO CÁO THEO DÕI BẢO DƯỠNG SỬA CHỮA ${searchDate}`}
          reportUrl={this.state.reportUrl}
          searchUrl={this.state.searchUrl}
          reportTitle={`${this.state.reportTitle} ${searchDate}`}
          tableTitle={`${this.state.tableTitle} ${searchDate}`}
          searchPlaceHolder={this.state.searchPlaceHolder}
          screenName={this.state.screenName}
          // makeAdditionalDataFunc={(item, index, pagination, ...params) => {
          //   const result = {};
          //   result.STT = (pagination.pageNo - 1) * pagination.pageSize + index + 1;
          //   return result;
          // }}
          // fixedPdfColumns={fixedPdfColumns}
          //   customNav={{ render: this.renderNav }}
          preprocessingReportsFunc={this.state.preprocessingReportsFunc}
          customSearch={{
            render: this.renderSearchForm,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching,
          }}
          mapReport={{
            TruckingFee: formatNumberToReadableString,
            TravelAllowance: formatNumberToReadableString,
            ReceiveWeight: formatNumberToReadableString,
            DeliveryWeight: formatNumberToReadableString,
            BasicSalary: formatNumberToReadableString,
            Insurance: formatNumberToReadableString,
            Principal: formatNumberToReadableString,
            Interest: formatNumberToReadableString,
            OilMoney: formatNumberToReadableString,
            RepairingFee: formatNumberToReadableString,
            OverTimeMoney: formatNumberToReadableString,
            RentedTruckingFee: formatNumberToReadableString,
            Total: formatNumberToReadableString,
            FuelingDate: datetimeToDate,
            DeliveryDate: datetimeToDate,
            TravelAllowanceDate: datetimeToDate,
            ContSerialNo: splitByComma,
            Abbr: splitByComma,
            ContractBulkUnitPrice: formatNumberToReadableString,
            RealBulkUnitPrice: formatNumberToReadableString,
            Registry: formatNumberToReadableString,
            RentedTruckingFeeDate: datetimeToDate,
          }}
          fromDate={this.state.fromDate}
          filterBy={{
            SparePartName: SparePart,
            PlateNo: PlateNo,
            onSearch: this.setSearchParamsAndSearch,
          }}
          columnsFixed={3}
          acceptGetAll={true}
          handleSearchAll={() =>
            this.handleSearch(1, undefined, GET_ALL_SEARCH_PAGE_SIZE)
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
    dataSparePart: state.SparePartStore.allData,
  };
}

export default connect(mapStateToProps, {
  getAllSparePart: actionGetAllSparePart,
  getInteralVehicles,
  fetchReports,
  setReportSearchParams,
  fetchSetupDialogColumns,
})(MaintenanceReport);
