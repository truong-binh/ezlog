import React, { Component } from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import { toast, ToastContainer } from "react-toastify";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Modal,
  ModalBody,
  ModalHeader,
  Nav,
  NavItem,
  NavLink,
  Row,
  TabContent,
  TabPane,
} from "reactstrap";
import {
  actionGetAllVehicles,
  actionGetEmployeesByTransportCompanyID,
  exportExcel,
  fetchReports,
  fetchReportsAll,
  fetchSetupDialogColumns,
  getSettingInfoByGroupId,
  setReportSearchParams,
} from "actions";
import classnames from "classnames";
import { downloadExcel } from "commons/exportUtils";
import { convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import { composeDriverName, composePlateNo } from "commons/utils";
import { TIME_SHOW_ALERT_MESS } from "const/common";
import {
  headerPaging,
  styleWithCard,
  styleWithScrollTableV2,
} from "const/styleConstant";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import httpClient from "HttpClient";
// import ReportForm from '../Form';
import moment from "moment";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import SetupDialog from "views/SetupDialog";

import PaymentHistoryForm from "./Form";
import { optionsStatistical } from "./SummaryGraph";
import {
  createDocDefinition,
  mapDataPaymentHistory,
  preprocessingReportsPaymentHistory,
} from "./utils";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./react_dates_overrides.css";
import { CustomBtn } from "views/UtitButton/CustomBtn";
import { FilePdfOutlined, PlusOutlined, PrinterOutlined, SettingOutlined, UnorderedListOutlined } from '@ant-design/icons';
import { Tooltip } from "antd";

pdfMake.vfs = pdfFonts;
const SummaryGraph = React.lazy(() => import("./SummaryGraph"));
const CustomizeTable = React.lazy(
  () => import("../../../views/CustomizeTable/CustomizeTable"),
);

// const searchAllPageSize = 10000000;
const PAGE_SIZE = import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE;

const TAB_INFO = [
  {
    activeTab: "1",
    tabName: "Tổng hợp",
  },
  {
    activeTab: "2",
    tabName: "Thống kê",
  },
];
// const PaymentType = {
//   REVENUE: 1,
//   EXPENDITURE: 2
// };

export const PaymentCategorys = {
  1: {
    value: 1,
    label: "Thu hộ",
  },
  2: {
    value: 2,
    label: "Dịch vụ",
  },
  3: {
    value: 3,
    label: "Chi lái xe",
  },
  4: {
    value: 4,
    label: "Sửa chữa",
  },
  5: {
    value: 5,
    label: "Chi cước ngoài",
  },
  6: {
    value: 6,
    label: "Thu cước",
  },
  7: {
    value: 7,
    label: "Cược vỏ",
  },
  8: {
    value: 8,
    label: "Nhiên liệu",
  },
  9: {
    value: 9,
    label: "Lương",
  },
  10: {
    value: 10,
    label: "Nhập kho",
  },
  11: {
    value: 11,
    label: "Khấu hao",
  },
};
class PaymentHistoryReport extends Component {
  constructor(props) {
    super(props);
    this.state = {
      ...TAB_INFO[0],
      title: "Báo cáo quản lý thanh toán",
      reportUrl: "/ReportPayment/paging/page",
      searchUrl: "/ReportPayment/paging/page",
      preprocessingReportsFunc: preprocessingReportsPaymentHistory,
      screenName: "PaymentHistoryReport",
      loading: false,
      focusedInput: null,
      searching: false,
      isShowModal: false,
      employees: [],
      allCar: [],
      isOpenFormModal: false,
      selectedList: [],
      typeSearch: optionsStatistical[0],
      aggregations: ["Revenue", "Expenditure", "Difference"],
    };
  }
  componentDidMount() {
    this.props.fetchSetupDialogColumns(this.state.screenName);
    this.props.getSettingInfoByGroupId(2);
    this.props.actionGetEmployeesByTransportCompanyID(1);
    this.props.actionGetAllVehicles();
    this.handleSearch();
    this.props.setReportSearchParams({
      StatisticalSearch: {
        fromDate: moment().startOf("month").format("YYYY-MM-DD"),
        toDate: moment().format("YYYY-MM-DD"),
      },
    });
  }

  componentWillReceiveProps(nextProps) {
    if (this.props.employees !== nextProps.employees) {
      const employees = nextProps.employees?.length
        ? normalizeToOptions(nextProps.employees, composeDriverName)
        : [];
      this.setState({
        employees,
      });
    }
    if (this.props.allCar !== nextProps.allCar) {
      const allCar = nextProps.allCar?.length
        ? normalizeToOptions(nextProps.allCar, composePlateNo)
        : [];
      this.setState({
        allCar,
      });
    }
  }
  onHandleDateChange = (fromDate, endDate) => {
    this.props.setReportSearchParams({
      fromDate,
      endDate,
    });
    setTimeout(() => {
      this.handleSearch();
    }, 200);
  };

  handleOnChangePage = (page) => {
    this.handleSearch(page);
  };

  onClickCloseFormModal = () => {
    this.setState({
      isOpenFormModal: !this.state.isOpenFormModal,
    });
  };

  onClickDelete = () => {
    const body = this.state.selectedList?.map((item) => ({
      Id: item.Id,
    }));
    if (body && body.length) {
      httpClient
        .delete("/ReportPayment/delete", {
          data: body,
        })
        .then((res) => {
          this.handleSearch();
          toast.info("Xoá dữ liệu thành công");
        })
        .catch((err) => {
          toast.error("Xoá dữ liệu thất bại");
        });
    }
  };

  onChangeStatistical = (e, field) => {
    const StatisticalSearch = this.props.search?.StatisticalSearch;
    StatisticalSearch[field] = e.target.value;
    console.log(e.target.value);
    this.props.setReportSearchParams({
      StatisticalSearch,
    });
    setTimeout(() => {
      this.handleSearch();
    }, 200);
  };
  onClickUpdateFlat = () => {
    const listIds = this.state.selectedList?.map((item) => ({
      Id: item.Id,
    }));
    if (listIds && listIds.length) {
      httpClient
        .put("/ReportPayment/updateAccomplished", {
          data: {
            listIds,
            value: false,
          },
        })
        .then((res) => {
          this.handleSearch();
          toast.info("Cập nhật dữ liệu thành công");
        })
        .catch((err) => {
          toast.error("Cập nhật dữ liệu thất bại");
        });
    }
  };
  renderSearchForm = () => {
    return (
      <Row className="mb-1">
        <Col>
          {this.state.activeTab === TAB_INFO[0].activeTab ? (
            <InputGroup>
              <InputGroupAddon addonType="prepend">
                <InputGroupText>
                  <i className="fa fa-calendar"></i>{" "}
                  <span style={{ fontStyle: "italic", marginLeft: "5px" }}>
                    Ngày thanh toán
                  </span>
                </InputGroupText>
              </InputGroupAddon>
              <DateRangePicker
                startDate={this.props?.search?.fromDate}
                startDatePlaceholderText="Từ ngày"
                endDatePlaceholderText="Đến ngày"
                startDateId="startDate"
                endDate={this.props?.search?.endDate}
                endDateId="endDate"
                onDatesChange={({ startDate, endDate }) =>
                  this.onHandleDateChange(startDate, endDate)
                }
                focusedInput={this.state.focusedInput}
                onFocusChange={(focusedInput) =>
                  this.setState({ focusedInput })
                }
                isOutsideRange={(day) => {
                  // const now = moment();
                  // const oneYearAgo = moment().subtract(1, 'years');
                  // const isFutureDay = day.isAfter(now, 'day');
                  // const isPastOfOneYearAgo = day.isBefore(oneYearAgo, 'day');
                  // return isFutureDay || isPastOfOneYearAgo;
                  return false;
                }}
                displayFormat="DD/MM/YYYY"
                enableOutsideDays
                showClearDates
                minimumNights={0}
              />
            </InputGroup>
          ) : (
            <InputGroup>
              {/* <InputGroupAddon addonType="prepend">
                <InputGroupText>
                  <i className="fa fa-calendar"></i> <span style={{ fontStyle: 'italic', marginLeft: '5px' }}>Từ</span>
                </InputGroupText>
              </InputGroupAddon>
              <Input
                type={this.state?.typeSearch?.type || 'date'}
                onChange={(e) => this.onChangeStatistical(e, 'fromDate')}
                value={this.props?.search?.StatisticalSearch?.fromDate}
                // type="date"
              />
              <InputGroupAddon addonType="prepend">
                <InputGroupText>
                  <i className="fa fa-calendar"></i>
                  <span style={{ fontStyle: 'italic', marginLeft: '5px' }}>Đến</span>
                </InputGroupText>
              </InputGroupAddon>
              <Input
                type={this.state?.typeSearch?.type || 'date'}
                onChange={(e) => this.onChangeStatistical(e, 'toDate')}
                value={this.props?.search?.StatisticalSearch?.toDate}
                // type="date"
              /> */}
            </InputGroup>
          )}
        </Col>
        <Col>
          {this.state.activeTab === TAB_INFO[0].activeTab ? (
            <InputGroup className={headerPaging}>
              <Button
                // block
                type="button"
                color="info"
                onClick={() => this.onClickUpdateFlat()}
                disabled={!this.state?.selectedList?.length}
              >
                {/* /updateAccomplished:  { listIds: [{Id: 0},{Id: 1},...] , value: boolean} - upodate status đã update chưa */}
                <i className="fa fa-minus" /> Bỏ đánh dấu
              </Button>
              <Button
                // block
                type="button"
                color="secondary"
                onClick={() => this.onClickDelete()}
                disabled={!this.state?.selectedList?.length}
              >
                <i className="fa fa-trash" /> Xóa
              </Button>
              {/* <CustomizePaginationNew {...this.props.pagination} onChange={(page) => this.handleOnChangePage(page)} /> */}
            </InputGroup>
          ) : (
            <>
              {/* <InputGroup className={headerPaging}>
                <Button
                  // block
                  type="button"
                  color="success"
                >
                  <i className="fa fa-plus" /> Cập nhật thu/chi
                </Button>
              </InputGroup> */}
            </>
          )}
        </Col>
      </Row>
    );
  };

  extractSearchParams = (search = this.props.search) => {
    return {
      FromDate: search.fromDate
        ? moment(search.fromDate).format("YYYY-MM-DD")
        : "",
      ToDate: search.endDate ? moment(search.endDate).format("YYYY-MM-DD") : "",
    };
  };

  handleSearch = (
    page = 1,
    search = this.props.search,
    pageSize = PAGE_SIZE,
  ) => {
    if (this.state.activeTab === "1") {
      const searchParams = this.extractSearchParams(search);
      this.fetchReports(this.state.searchUrl, page, pageSize, searchParams);
      this.setState({ searching: true, loading: true });
    } else {
      this.fetchReportsStatistical();
    }
  };

  fetchReports(url, page, size, searchParams) {
    this.props
      .fetchReports(url, page, size, searchParams)
      .then((res) => {})
      .catch((err) => {
        toast.error(this.props.reportAlertMessage, {
          containerId: "paymentHistoryReportNotificationToast",
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      })
      .finally(() => {
        this.setState({ loading: true });
      });
  }

  getDateSearchParamsStatistical = () => {
    switch (this.state.typeSearch.type) {
      case "date":
        return {
          // search for 8 days
          toDate: moment().format("YYYY-MM-DD"),
          fromDate: moment().subtract(7, "days").format("YYYY-MM-DD"),
          mode: 1,
        };
      case "week":
        return {
          // search for 8 weeks
          toDate: moment().endOf("W").format("YYYY-MM-DD"),
          fromDate: moment()
            .startOf("W")
            .subtract(7, "weeks")
            .format("YYYY-MM-DD"),
          mode: 1,
        };
      case "month":
        return {
          // search for 8 weeks
          toDate: moment().endOf("M").format("YYYY-MM-DD"),
          fromDate: moment().subtract(7, "M").startOf("M").format("YYYY-MM-DD"),
          mode: 2,
        };
      default:
        break;
    }
  };

  fetchReportsStatistical() {
    const searchParams = this.getDateSearchParamsStatistical();
    console.log(searchParams);
    const url = "/ReportPayment/Chart";
    this.props
      .fetchReports(url, "", "", searchParams)
      .then((res) => {})
      .catch((err) => {
        toast.error(this.props.reportAlertMessage, {
          containerId: "paymentHistoryReportNotificationToast",
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      })
      .finally(() => {
        this.setState({ loading: true });
      });
  }

  setValueSearchAndSearch = (data) => {
    this.props.setReportSearchParams({
      ...this.props.search,
      ...data,
    });
    this.setState(
      {
        ...data,
      },
      () => {
        this.handleSearch();
      },
    );
  };

  changeActiveTab = (index) => {
    this.setState(
      {
        ...TAB_INFO[index],
      },
      () => {
        this.handleSearch();
      },
    );
  };

  onchangeTypeSearch = (value) => {
    this.setState(
      {
        typeSearch: value,
      },
      () => this.handleSearch(),
    );
  };

  renderNav = () => {
    return (
      <>
        <Nav tabs>
          {TAB_INFO.map((tab, index) => (
            <NavItem key={index}>
              <NavLink
                className={classnames({
                  active: this.state.activeTab == index + 1,
                })}
                // active={this.state.activeTab === tab?.activeTab}
                onClick={() => this.changeActiveTab(index)}
                style={{ cursor: "pointer" }}
              >
                {tab.tabName}
              </NavLink>
            </NavItem>
          ))}
        </Nav>
        <TabContent activeTab={this.state.activeTab}>
          <TabPane tabId="1">{this.renderTableData()}</TabPane>
          <TabPane tabId="2">
            <SummaryGraph
              activeTab={this.state.activeTab}
              onchangeTypeSearch={this.onchangeTypeSearch}
              typeSearch={this.state.typeSearch}
            />
          </TabPane>
        </TabContent>
      </>
    );
  };

  onClickSetup = () => {
    this.setState({
      isShowModal: !this.state.isShowModal,
    });
  };

  onClickPrintPdf() {
    this.onClickDownloadPdf("In");
  }

  onClickDownloadPdf = (type) => {
    const exportTitle = `Báo cáo quản lý thanh toán (${this.props.search?.fromDate?.format("DD/MM/YYYY") ?? ``} - ${
      this.props.search?.endDate?.format("DD/MM/YYYY") ?? ``
    } )`;
    const reportTitle = `Báo cáo quản lý thanh toán`;
    // const subTitle = `(${this.props.search?.startDate?.format('DD/MM/YYYY') ??
    //   ``} - ${this.props.search?.endDate?.format('DD/MM/YYYY') ?? ``} )`;

    const docDefinition = createDocDefinition({
      tableId: `${this.state.screenName}TableData`,
      dataItems: this.props.dataItems,
      dataImg: dataImg,
      reportTitle: reportTitle,
    });
    if (type === "Pdf")
      pdfMake.createPdf(docDefinition).download(`${exportTitle}.pdf`);
    else pdfMake.createPdf(docDefinition).print();
  };

  onClickDownloadExcel(
    page = 1,
    pageSize = PAGE_SIZE,
    search = this.props.search,
  ) {
    const exportTitle = `Báo cáo quản lý thanh toán (${this.props.search?.fromDate?.format("DD/MM/YYYY") ?? ``} - ${
      this.props.search?.endDate?.format("DD/MM/YYYY") ?? ``
    } )`;
    // downloadExcel(
    //   `${this.state.screenName}TableData`,
    //   `${exportTitle}.xlsx`,
    //   'Data',
    //   this.props.displayColumnInfos,
    //   `${exportTitle}`,
    //   this.props.dataItems,
    //   undefined,
    //   undefined,
    //   undefined,
    //   undefined,
    //   undefined,
    //   1
    // );
    // mapDataPaymentHistory
    const searchParamsExcels = this.extractSearchParams(search);
    this.setState({ disableExcel: true });
    const params = {
      ...searchParamsExcels,
      reportUrl: this.state.searchUrl,
      page,
      pageSize,
    };
    const resultsAll = GetAllDataDowload(
      params,
      this.props?.fetchReportsAll,
    ).then((res) => {
      this.props
        .exportExcel({
          data: mapDataPaymentHistory(res),
          displayColumnInfos: this.props.displayColumnInfos,
          sheetName: `${exportTitle}`,
          title: `${exportTitle}`,
          companyInfo: this.props.dataItems,
          formulas: this.state.aggregations.reduce(
            (a, v) => ({ ...a, [v]: "sum" }),
            {},
          ),
        })
        .then(() => {
          this.setState({ disableExcel: false });
        });
    });
  }

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col lg={6} md={6} xs={6}>
            <HearderCardTitleAndZoom
              title={this.state.title ? this.state.title : ""}
            />
          </Col>
          <Col lg={6} md={6} xs={6}>
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                className="btn-primary"
                onClick={() => this.onClickCloseFormModal()}
              >
                <PlusOutlined/> Thêm mới
              </Button>
              {this.props?.acceptGetAll ? (
                <Tooltip title="1 trang">
                  <Button
                    onClick={() => this.handleSearchAll()}
                  >
                    <UnorderedListOutlined />
                  </Button>
                </Tooltip>
              ) : null}
              {this.state.activeTab === TAB_INFO[0].activeTab ? (
                <>
                  <CustomBtn
                    disabled={this.props.disableExcel}
                    onHandleClick={() => {
                      this.onClickDownloadExcel();
                    }}
                  />
                  <Button
                    className="second-btn"
                    disabled={this.props.loading}
                    onClick={(event) => this.onClickDownloadPdf("Pdf")}
                  >
                    <FilePdfOutlined style={{ color: 'red'}}/>
                  </Button>
                  <Tooltip title="In">
                    <Button
                      className="second-btn"
                      disabled={this.props.loading}
                      onClick={(event) => this.onClickPrintPdf()}
                    >
                      <PrinterOutlined/>
                    </Button>
                  </Tooltip>
                  <Tooltip title="Cài đặt">
                    <Button
                      className="second-btn"
                      disabled={this.props.loading}
                      onClick={this.onClickSetup}
                    >
                      <SettingOutlined/>
                    </Button>
                  </Tooltip>
                </>
              ) : null}

              {/* <PrintView ref={el => (this.componentRef = el)} /> */}
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  handleCloseModal = () => {
    this.setState({
      isShowModal: false,
    });
  };

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModal}
          screenName={this.state.screenName}
          handleCloseModal={() => this.handleCloseModal()}
        />
      </div>
    );
  }
  renderTableData() {
    // const { employees, allCar } = this.state;
    return (
      <div>
        <CustomizeTable
          id={`${this.state.screenName}TableData`}
          hover
          bordered
          keepPositionWhenChangeData
          striped
          responsive
          // ref={this.table}
          lazyLoading
          dataSource={mapDataPaymentHistory(
            this.props.reports,
            this.props.pagination,
          )}
          loading={this.props.loading}
          pageSize={this.props.pageSize ?? this.props.pagination.pageSize}
          column={this.props.displayColumns}
          className={styleWithScrollTableV2("max-content-carmanage")}
          pagination={{
            // customizable: this.props.loading,
            customizable: true,
            onChange: this.handleOnChangePage,
            total:
              this.props.pagination && this.props.pagination.totalRecord
                ? this.props.pagination.totalRecord
                : 0,
            current: this.props.pagination.pageNo,
          }}
          allowSelection={true}
          // summaryBy={this.props.allowSummary ? summaryBys : null}
          filterBy={{
            Consignment: "input",
            Code: "input",
            Content: "input",
            BillCode: "input",
            Creater: "select",
            Approver: "select",
            ModifiBy: "select",
            PlateNo: "select",
            PaymentType: "select",
          }}
          summaryBy={{
            label: "Tổng",
            aggregations: this.state.aggregations.map((field) => ({
              index: field,
              func: "sum",
            })),
          }}
          columnsFixed={3}
          deleteBulk={{
            field: "Id",
            // onClickDeleteBulk: (data) => {
            //   console.log(data);
            // },
            isRenderRowDelete: false,
            onClickCheckbox: (data) => {
              this.setState({
                selectedList: data,
              });
            },
            // renderTitle: () => {}
          }}
          formatRow={[
            {
              condition: (item) => item.isAccomplished,
              style: {
                backgroundColor: "#d9c981",
              },
            },
          ]}
        ></CustomizeTable>
      </div>
    );
  }

  handleSubmitCreate = (payload) => {
    const values = { ...payload };
    const SELECT_FIELD = ["PaymentType", "ReceiverId"];
    const NUMBER_FILED = ["Quantity", "PaymentUnitPrice", "PaymentTotalAmount"];
    SELECT_FIELD.forEach((field) => (values[field] = getValue(values[field])));
    NUMBER_FILED.forEach(
      (field) => (values[field] = convertToNumber(values[field])),
    );
    httpClient
      .post("/ReportPayment/create", values)
      .then((res) => {
        this.handleSearch();
        this.onClickCloseFormModal();
        toast.info("Thêm dữ liệu thành công");
      })
      .catch((err) => {
        toast.error("Thêm dữ liệu thất bại");
      });
  };

  renderFormModal = () => {
    const { isOpenFormModal } = this.state;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={isOpenFormModal}
                toggle={() => this.onClickCloseFormModal()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseFormModal()}>
                  {/* {aprroval.Id ? 'Cập nhật' : 'Thêm'} {SCREEN_NAME.APRROVAL_LIST.value} */}
                  Thêm mới thu/chi
                </ModalHeader>
                <ModalBody>
                  <PaymentHistoryForm
                    onHandleSubmit={this.handleSubmitCreate}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  };

  render() {
    return (
      <>
        <ToastContainer
          containerId={"paymentHistoryReportNotificationToast"}
          position={toast.POSITION.TOP_CENTER}
        />
        <Row>
          <Col>
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderExportFile()}</CardHeader>

              <CardBody>
                {this.renderSetupDialog()}
                {this.renderSearchForm()}
                {this.renderNav()}
                {this.renderFormModal()}
                {/* {this.renderTableData()} */}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </>
    );
  }
}

function mapStateToProps(state) {
  return {
    ...state.reportStore,
    employees: state.employeesReducer.employeesByTransportCompanyID,
    allCar: state.vehicleInfoStore.allData.data,
    reportAlertMessage: state.reportStore.alertMessage,
    search: state.reportStore.search,
    columns: state.setupDialogStore.originalColumns,
    displayColumns: state.setupDialogStore.displayColumns,
    displayColumnInfos: state.setupDialogStore.displayColumnInfos,
    // flattedColumns: state.setupDialogStore.flattedColumns
    dataItems: state.settingInfoStore.dataItems,
  };
}
export default connect(mapStateToProps, {
  actionGetEmployeesByTransportCompanyID,
  actionGetAllVehicles,
  exportExcel,
  setReportSearchParams,
  fetchReports,
  fetchReportsAll,
  fetchSetupDialogColumns,
  getSettingInfoByGroupId,
})(PaymentHistoryReport);
