import React from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import Select from "react-select";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  FormGroup,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Row,
} from "reactstrap";
import { updateShowAlert } from "actions";
import {
  getAllSettingInfo,
  getSettingInfoByGroupId,
} from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import {
  actionGetAllTruckingFee,
  actionGetTruckingFeePerPage,
  actionSearchByFieldTruckingFee,
} from "actions/truckingfee";
import { downloadExcel } from "commons/exportUtils";
import { isEmptyArray, renderHeaderReportPrint } from "commons/utils";
import { SCREEN_NAME, TIME_SHOW_ALERT_MESS } from "const/common";
import { dataImg } from "file/logo-image";
import moment from "moment";
import { styleExportFile } from "Pages/TransportPlanCostTravelFee/columRenderFile";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import qs from "query-string";
import { OverlayWrapper } from "views/ConditionalWrapper";
import CustomAlert from "views/CustomAlert";
import SetupDialog from "views/SetupDialog";
import { ViewPort } from "views/ViewPort";

import { TableData } from "./tableData";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "Pages/TransportPlanCostTravelFee/Form/react_dates_overrides.css";
import "Pages/TransportPlanCostTravelFee/style.css";

pdfMake.vfs = pdfFonts;
import htmlToPdfMake from "html-to-pdfmake";
const SEARCH_MODE_VALUES = {
  CUSTOMER: 1,
  CAR: 2,
  CONSIGNMENT: 3,
  CONT: 4,
  BILL_BOOKING_NO: 5,
};
const SEARCH_MODES = [
  // { value: SEARCH_MODE_VALUES.CUSTOMER, label: 'Khách hàng', field: 'Customer' },
  { value: SEARCH_MODE_VALUES.CAR, label: "Xe", field: "LicencePlate" },
  {
    value: SEARCH_MODE_VALUES.CONSIGNMENT,
    label: "Mã lô",
    field: "ConsignmentCode",
  },
  { value: SEARCH_MODE_VALUES.CONT, label: "Số Cont", field: "ContSerialNo" },
  {
    value: SEARCH_MODE_VALUES.BILL_BOOKING_NO,
    label: "Mã vận đơn",
    field: "BillBookingNo",
  },
  {
    value: SEARCH_MODE_VALUES.CUSTOMER,
    label: "Khách hàng",
    field: "Customer",
  },
  // { value: SEARCH_MODE_VALUES.CONT, label: 'Số cont', field: 'ContSerialNo' }
];

class DownPaymentOfOrderManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      isShowModal: false,
      truckingFee: [],
      isShowSetupModal: false,
      fromDate: moment().subtract(15, "days"),
      toDate: moment(),
      value: "",
      isDisplaySearchField: true,
      showSearch: true,
      currentPage: 1,
      searchField: {
        value: SEARCH_MODE_VALUES.CONSIGNMENT,
        label: "Mã lô",
        field: "ConsignmentCode",
      },
      focusedInput: null,
    };
    this.table = React.createRef();
  }
  componentDidMount() {
    this.setDefaultUrlParams();
    this.props.getSettingInfoByGroupId(2);
    this.props.getAllSettingInfo();
    this.props.getSetupDialogColumns(
      SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRAVEL_FEE.key,
    );
  }

  getSearchPayload() {
    const searchField = this.state.searchField?.field || "";
    const fromDate = moment(this.state.fromDate).format("YYYY-MM-DD");
    const toDate = moment(this.state.toDate).format("YYYY-MM-DD");
    const searchPayload = {
      fromDate,
      toDate,
      searchField,
      value: this.state.value,
    };
    return searchPayload;
  }

  setUrlParams(payload) {
    const pathname = this.props.location.pathname;
    this.props.history.push({
      pathname: pathname,
      search: "?" + new URLSearchParams({ ...payload }).toString(),
    });
  }

  setDefaultUrlParams() {
    // set default search params
    const search = this.props.location.search;
    const {
      value = "",
      fromDate = moment().subtract(15, "days").format("YYYY-MM-DD"),
      toDate = moment().format("YYYY-MM-DD"),
      searchField = SEARCH_MODE_VALUES.CONSIGNMENT,
    } = qs.parse(search);
    const field = SEARCH_MODES.find((item) => item.value == searchField);
    this.setState(
      {
        value,
        fromDate: moment(fromDate),
        toDate: moment(toDate),
        searchField: field,
      },
      () => this.onSearch(),
    );
  }
  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.truckingFee !== nextProps.truckingFee) {
      this.setState({
        truckingFee: nextProps.truckingFee,
      });
      if (this.props.isCloseModal) {
        this.handleCloseModal();
      }
    }
  }

  UNSAFE_componentWillUpdate(nextProps) {
    if (nextProps.loading) {
      return;
    }
    if (nextProps.isShowMessage) {
      if (this.state.renderAlert) {
        return;
      }
      this.setState({ renderAlert: nextProps.isShowMessage });
      this.props.updateShowAlert();
      setTimeout(() => {
        this.setState({ renderAlert: false });
      }, TIME_SHOW_ALERT_MESS);
    }
  }

  shouldComponentUpdate(nextProps, nextStates) {
    const propsChange = ["isShowMessage", "isShowModal", "loading"].some(
      (field) => this.props[field] !== nextProps[field],
    );
    const stateChange = Object.keys(this.state).some(
      (field) => this.state[field] !== nextStates[field],
    );
    return propsChange || stateChange;
  }

  renderShowAlert() {
    return (
      <React.Fragment>
        {this.state.renderAlert ? (
          <CustomAlert
            type={this.props.typeMessage}
            message={this.props.message}
          />
        ) : null}
      </React.Fragment>
    );
  }

  // setup
  onClickSetup = () => {
    this.setState({
      isShowSetupModal: true,
    });
  };

  handleCloseSetupModal = () => {
    this.setState({
      isShowSetupModal: false,
    });
  };

  handleOpenModal() {
    this.setState({
      isShowModal: !this.state.isShowModal,
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false,
    });
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRAVEL_FEE.key}
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
  }
  // end setup

  exportExel() {
    downloadExcel(
      `${SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRAVEL_FEE.key}TableData`,
      `${SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRAVEL_FEE.value}.xlsx`,
      "Data",
      this.props.displayColumnInfos,
      "THÔNG TIN CƯỚC VẬN CHUYỂN",
      this.props.dataItems,
    );
  }

  onClickDownloadPdf = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake.createPdf(docDefinition).open();
    // .download(
    //   `Danh sách ${SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRAVEL_FEE.value}_${moment().format(
    //     'DD-MM-YYYY'
    //   )}.pdf`
    // );
  };
  mapTableDataDocWithWidthValue(tableValue) {
    if (isEmptyArray(tableValue)) return [];
    const tableValueMapping = [...tableValue];
    const results = tableValueMapping.map((el, i) => {
      const widths = el.table.widths;
      let widthsColumns = [];
      for (let j = 0; j < widths.length; j++) {
        let width = "auto";
        if (j === 0) {
          width = 30;
        }
        widthsColumns.push(width);
      }
      return {
        ...el,
        table: { ...el.table, widths: widthsColumns },
      };
    });
    return results;
  }
  createDocDefinition() {
    let { dataItems } = this.props;
    const table = htmlToPdfMake(
      document.getElementById(
        `${SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRAVEL_FEE.key}TableData`,
      ).outerHTML,
      {
        tableAutoSize: true,
        defaultStyles: {
          th: {
            bold: true,
            fillColor: "#EEEEEE",
            color: "black",
            background: "#EEEEEE",
          },
          table: { fontSize: 7 },
        },
      },
    );

    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        {
          text: `THÔNG TIN ${SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRAVEL_FEE.value.toUpperCase()}`,
          style: "header",
        },
        ...this.mapTableDataDocWithWidthValue(table),
        {
          text: ".........., ngày ..... thông ..... năm 20.....",
          style: "author",
        },
        { text: "Người lập phiếu", style: "author" },
      ],
      styles: styleExportFile,
      defaultStyle: {
        // alignment: 'justify'
      },
    };
    return docDefinition;
  }
  renderCarHeader() {
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <i className="fa fa-align-justify"></i> Quản lý cước vận chuyển
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                color="secondary"
                className="btn"
                onClick={() => this.exportExel()}
              >
                <i
                  className="fa fa-file-excel"
                  aria-hidden="true"
                  style={{ color: "green" }}
                ></i>{" "}
                Excel
              </Button>
              {/* <Button className="btn" onClick={(event) => this.onClickDownloadPdf()}>
                <i className="fa fa-file-pdf" style={{ color: 'red' }}></i> Pdf
              </Button> */}
              <Button
                color="secondary"
                className="btn"
                onClick={this.onClickSetup}
              >
                <i className="fa fa-cog" aria-hidden="true"></i> Cài đặt
              </Button>
            </div>
          </Col>
        </Row>
      </div>
    );
  }
  handelOnPress(e) {
    if (e.key === "Enter") {
      this.onSearch(this.state.currentPage ?? 1);
    }
  }
  onSearch = () => {
    const payload = this.getSearchPayload();
    this.setUrlParams(payload);
    const params = {
      startDate: payload.fromDate,
      endDate: payload.toDate,
      field: payload.searchField,
      value: payload.value,
    };
    return this.props.actionGetAllTruckingFee(params);
  };

  onChangeFieldSearch = (item) => {
    this.setState({ value: "" });
    if (item) {
      this.setState({
        isDisplaySearchField: true,
        searchField: item,
      });
    } else {
      this.setState({
        isDisplaySearchField: false,
        searchField: null,
        value: "",
      });
    }
  };
  handleChangeValueSearch = (e) => {
    this.setState({
      value: e.target.value,
    });
  };

  onHandleDateChange = (startDate, endDate) => {
    this.setState({
      fromDate: startDate,
      toDate: endDate,
    });
  };

  renderSearch() {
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
    return (
      <Row className="align-items-center">
        <Col lg={12} md={12} sm={12}>
          <Card style={{ ...cardBorderStyle }}>
            <CardBody
              className="card-color"
              style={{ paddingBottom: 5, paddingTop: 15, marginTop: -27 }}
            >
              <span
                style={{
                  width: 200,
                  backgroundColor: "#fff",
                  padding: 5,
                  borderRadius: 5,
                  marginLeft: this.state.showSearch ? -15 : -20,
                }}
                disabled={this.props.loading}
                onClick={() =>
                  this.setState({ showSearch: !this.state.showSearch })
                }
              >
                <b style={{ cursor: "pointer" }}>
                  {this.state.showSearch ? (
                    <>
                      <i className="fa fa-angle-down" /> Ẩn tìm kiếm
                    </>
                  ) : (
                    <>
                      <i className="fa fa-angle-right" /> Hiển thị tìm kiếm
                    </>
                  )}
                </b>
              </span>
              {this.state.showSearch ? (
                <div style={{ marginTop: this.state.showSearch ? 16 : 0 }}>
                  <Row
                    form
                    style={{ display: "flex", justifyContent: "flex-start" }}
                  >
                    <Col lg={5} md={5}>
                      <FormGroup>
                        <InputGroup>
                          <InputGroupAddon addonType="prepend">
                            <InputGroupText>
                              <i className="fa fa-calendar"></i>
                            </InputGroupText>
                          </InputGroupAddon>
                          <DateRangePicker
                            startDate={this.state.fromDate}
                            startDatePlaceholderText="Từ ngày"
                            endDatePlaceholderText="Đến ngày"
                            startDateId="startDate"
                            endDate={this.state.toDate}
                            endDateId="endDate"
                            onDatesChange={({ startDate, endDate }) =>
                              this.onHandleDateChange(startDate, endDate)
                            }
                            focusedInput={this.state.focusedInput}
                            onFocusChange={(focusedInput) =>
                              this.setState({ focusedInput })
                            }
                            isOutsideRange={(day) => false}
                            displayFormat="DD/MM/YYYY"
                            enableOutsideDays
                            showClearDates
                            minimumNights={0}
                          />
                        </InputGroup>
                      </FormGroup>
                    </Col>
                    <Col
                    // lg={3}
                    // md={4}
                    // sm={12}
                    // style={{ marginLeft: -70 }}
                    >
                      <Select
                        // ref={(ref) => (this.searchSelectRef = ref)}
                        placeholder={"Chọn trường tìm kiếm"}
                        value={this.state.searchField}
                        onChange={(value) => this.onChangeFieldSearch(value)}
                        options={SEARCH_MODES}
                        isClearable
                      />
                    </Col>
                    {this.state.isDisplaySearchField === true ? (
                      <React.Fragment>
                        <Col>
                          <Input
                            type="text"
                            placeholder="Nhập nội dung tìm kiếm"
                            value={this.state.value}
                            onChange={(e) => this.handleChangeValueSearch(e)}
                            onKeyDown={(e) => this.handelOnPress(e)}
                          />
                        </Col>
                      </React.Fragment>
                    ) : null}
                    <Col>
                      <Button
                        type="button"
                        color="primary"
                        onClick={() => this.onSearch(1)}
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
  }

  render() {
    const showLoader =
      this.props.loading ||
      this.state.oilNormLoading ||
      this.state.travelFeeLoading ||
      this.state.truckingFeeLoading ||
      this.state.loadingSubmitFetchNorm ||
      this.state.isLoadingGetRouteExisted;
    return (
      <div>
        <OverlayWrapper active={showLoader}>
          <Row>
            {this.renderShowAlert()}
            <Col>
              <Card style={{ width: "fit-content" }}>
                <ViewPort>
                  <CardHeader>{this.renderCarHeader()}</CardHeader>
                </ViewPort>
                {this.renderSetupDialog()}
                <CardBody>
                  <ViewPort>{this.renderSearch()}</ViewPort>
                  <TableData
                    onChangePage={this.onSearch}
                    loading={showLoader}
                    truckingFee={this.state.truckingFee}
                  />
                </CardBody>
              </Card>
            </Col>
          </Row>
        </OverlayWrapper>
      </div>
    );
  }
}
const mapColumn = (columns) => {
  // Define payment columns (Phi chi trả hộ theo chuyến) - separate group
  const paymentColumns = [
    'LiftOnPayment',
    'LiftOffPayment', 
    'LawPayment',
    'IncurredPayment',
    'OtherPayment',
    'CustomerAdvance'
  ];
  
  // Define commission columns (under Hoa Hồng)
  const opsEmployeeFeeColumns = ['OpsFee', 'OpsFeeByEmp']; // Phí nhân viên (cho ops)
  const partnerFeeColumns = ['PartnerFee', 'PartnerForWho']; // Phí kết hợp (cho đối tác)
  const commissionBaseColumns = ['ComCallTruck', 'ComForEmp', 'ComByEmp', 'ComTotal']; // Direct commission columns
  
  // Separate columns
  const regularColumns = [];
  const paymentChildColumns = [];
  const opsEmployeeFeeChildColumns = [];
  const partnerFeeChildColumns = [];
  const commissionBaseChildColumns = [];
  
  columns.forEach((column) => {
    let styledColumn = { ...column };
    
    // Add text-center for Status column
    if (column.index === "Status") {
      styledColumn.bodyClassName = "text-center";
    }
    
    // Categorize columns
    if (paymentColumns.includes(column.index)) {
      paymentChildColumns.push(styledColumn);
    } else if (opsEmployeeFeeColumns.includes(column.index)) {
      opsEmployeeFeeChildColumns.push(styledColumn);
    } else if (partnerFeeColumns.includes(column.index)) {
      partnerFeeChildColumns.push(styledColumn);
    } else if (commissionBaseColumns.includes(column.index)) {
      commissionBaseChildColumns.push(styledColumn);
    } else {
      regularColumns.push(styledColumn);
    }
  });
  
  // Create Payment group (Phi chi trả hộ theo chuyến) - separate from Commission
  if (paymentChildColumns.length > 0) {
    const paymentGroup = {
      index: 'PhiChiTraHo',
      label: 'Phi chi trả hộ theo chuyến',
      headerStyle: {
        textAlign: 'center',
        fontWeight: 'bold'
      },
      SysSettingGrids: paymentChildColumns
    };
    regularColumns.push(paymentGroup);
  }
  
  // Create Commission group structure (Hoa Hồng)
  const hasCommissionColumns = opsEmployeeFeeChildColumns.length > 0 || 
                                partnerFeeChildColumns.length > 0 || 
                                commissionBaseChildColumns.length > 0;
  
  if (hasCommissionColumns) {
    const commissionLevel2Groups = [];
    
    // Add direct commission columns (Tổng, gọi xe, sale hàng, nhân viên)
    commissionLevel2Groups.push(...commissionBaseChildColumns);
    
    // Level 2: Phí nhân viên (cho ops) with Level 3 children
    if (opsEmployeeFeeChildColumns.length > 0) {
      const opsEmployeeFeeGroup = {
        index: 'PhiNhanVienOps',
        label: 'Phí nhân viên ( cho ops)',
        headerStyle: {
          textAlign: 'center',
          fontWeight: 'normal'
        },
        SysSettingGrids: opsEmployeeFeeChildColumns
      };
      commissionLevel2Groups.push(opsEmployeeFeeGroup);
    }
    
    // Level 2: Phí kết hợp (cho đối tác) with Level 3 children
    if (partnerFeeChildColumns.length > 0) {
      const partnerFeeGroup = {
        index: 'PhiKetHopDoiTac',
        label: 'Phí kết hợp ( cho đối tác)',
        headerStyle: {
          textAlign: 'center',
          fontWeight: 'normal'
        },
        SysSettingGrids: partnerFeeChildColumns
      };
      commissionLevel2Groups.push(partnerFeeGroup);
    }
    
    // Level 1: Main Commission Group (Hoa Hồng - Commission)
    const commissionGroup = {
      index: 'HoaHongCommission',
      label: 'Hoa Hồng ( Commission )',
      headerStyle: {
        backgroundColor: '#FFFF00',
        fontWeight: 'bold',
        textAlign: 'center'
      },
      SysSettingGrids: commissionLevel2Groups
    };
    
    regularColumns.push(commissionGroup);
  }
  
  return regularColumns;
};

const mapStateToProps = (state) => ({
  ...state,
  listData: state.downPaymentOrder.listData,
  loading:
    state.downPaymentOrder.loading ||
    state.settingInfoStore.loading ||
    state.settingInfoStore.loadingFetchAll,
  typeMessage:
    state.downPaymentOrder.typeMessage || state.downPaymentOrder.typeMessage,
  message: state.downPaymentOrder.message || state.settingInfoStore.message,
  isShowMessage:
    state.downPaymentOrder.isShowMessage ||
    state.settingInfoStore.isShowMessage,
  isCloseModal: state.downPaymentOrder.isCloseModal,
  dataItems: state.settingInfoStore.dataItems,
  truckingFee: state.truckingFeeStore.truckingFee,
  displayColumnInfos: mapColumn(state.setupDialogStore.displayColumnInfos),
});

const mapDispatchToProps = {
  updateShowAlert: updateShowAlert,
  getTruckingFeePerPage: actionGetTruckingFeePerPage,
  getSettingInfoByGroupId: getSettingInfoByGroupId,
  getAllSettingInfo: getAllSettingInfo,
  getSetupDialogColumns: fetchSetupDialogColumns,
  searchByFieldTruckingFee: actionSearchByFieldTruckingFee,
  actionGetAllTruckingFee: actionGetAllTruckingFee,
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(DownPaymentOfOrderManagement);
