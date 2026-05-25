import React from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  FormGroup,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
} from "reactstrap";
import {
  getEmployeeByDepartment,
  getEmployeesByPosition,
  setOpenEmailModal,
  actionGetRoutes,
} from "actions";
import {
  createRepairNormFeeItem,
  deleteRepairNormFeeItem,
  getRepairNormFeeAction,
  updateRepairNormFeeItem,
} from "actions/repair/repairFeeNorm";
import { actionCreateRepair } from "actions/repair/repairManagement";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { getInteralVehicles } from "actions/vehicleInfoManagementActions";
import { downloadExcel } from "commons/exportUtils";
import { convertToNumber, formatCurrency } from "commons/formatedNumber";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  combinePlateNo,
  composeDriverName,
  formmatDateToDDMMYYYYY,
  getTimeString,
  initDateStringForInput,
  isNullOrEmpty,
} from "commons/utils";
import {
  DEPARTMENTS,
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  JOB_POSITION,
  MSG_ADD_SUCCESS,
  MSG_DELETE_FAILURE,
  MSG_DELETE_SUCCESS,
  MSG_EDIT_FAILURE,
  MSG_EDIT_SUCCESS,
} from "const/common";
import {
  headerPaging,
  styleWithCard,
  styleWithScrollTable,
} from "const/styleConstant.js";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import moment from "moment";
import EmailReceipt from "Pages/Report/ReceiptManagement/form/emailForm";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import { toastError, toastInfo } from "views/renderToast";
import SetupDialog from "views/SetupDialog";

import MyForm from "./form/form";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import { EditOutlined, FileExcelOutlined, FileZipOutlined, MailOutlined, PlusOutlined, SettingOutlined } from '@ant-design/icons';
import { Tooltip } from "antd";

const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);

const TITLE_EDIT_FORM = "Cập nhật thông tin sửa chữa";
const TITLE_CREATE_FORM = "Thêm mới thông tin sửa chữa";
class OilNormManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      isToggleDown: true,
      isShowModal: false,
      modalStatus: "create",
      modalData: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false,
      listPerPage: [],
      searchValue: "",
      selectedDriverPLan: [],
      isShowModalSetup: false,
      isShowModalSetupFomular: false,
      fromdate: moment().startOf("month"),
      todate: moment(),
      searchParams: {
        fromdate: moment().startOf("month").format("yyyy-MM-DD"),
        todate: moment().format("yyyy-MM-DD"),
      },
      screenName: "RepairFeeNorm",
    };

    this.table = React.createRef();
  }

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns(this.state.screenName)
      .then((res) => {
        Promise.all([
          this.onSearch(),
          this.props.getInteralVehicles(),
          this.props.actionGetRoutes(),
          this.props.getEmployeesByPosition(JOB_POSITION.DRIVER),
          this.props.getEmployeesByDepartment(DEPARTMENTS.REPAIR),
        ]);
      })
      .catch((err) => {
        // console.log(err);
      });
    this.props.getSettingInfoByGroupId(2);
  }

  onClickDownloadExcel() {
    downloadExcel(
      `${this.state.screenName}TableData`,
      `Chi phí sửa chữa.xlsx`,
      "Data",
      this.props.displayColumnInfos,
      "Chi phí sửa chữa",
      this.props.dataItems,
    );
  }

  onHandleDateChange(startDate, endDate) {
    const currentSearchPayload = this.state.searchParams;
    this.setState(
      {
        searchParams: {
          ...currentSearchPayload,
          fromdate: startDate?.format("yyyy-MM-DD"),
          todate: endDate?.format("yyyy-MM-DD"),
        },
        fromdate: startDate,
        todate: endDate,
      },
      () => {
        this.onSearch();
      },
    );
  }

  onSearch(pageNo = 1, pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)) {
    this.props.getRepairNormFeeAction({
      ...this.state.searchParams,
      Page: pageNo,
      PageSize: pageSize,
    });
  }

  changePageData = (pageNo, pageSize) => {
    this.onSearch(pageNo, pageSize);
  };

  toastError = (msg = "Thất bại") => {
    toastError(this, msg, "RepairFeeNorm");
  };

  toastSuccess = (msg = "Thành công") => {
    toastInfo(this, msg, "RepairFeeNorm");
  };

  onClickEdit(item) {
    this.setState({
      modalData: item,
      isShowModal: true,
      modalStatus: "edit",
    });
  }

  onClickSetup = () => {
    this.setState({
      isShowModalSetup: !this.state.isShowModalSetup,
    });
  };

  onClickDelete(id) {
    this.props
      .deleteRepairNormFeeItem(id)
      .then((res) => {
        this.toastSuccess(MSG_DELETE_SUCCESS);
        this.onSearch();
      })
      .catch((error) => {
        this.toastError(MSG_DELETE_FAILURE);
        return error;
      });
  }

  concatTime(payload, time) {
    if (!time) return null;
    const { DepartureDate } = payload;
    const result = DepartureDate + "T" + time;
    return result;
  }

  onHandleSubmit(values) {
    const payload = { ...values };
    const { modalStatus } = this.state;
    payload.TractorTrailerId = getValue(payload.TractorTrailerId);
    payload.RouteId = getValue(payload.RouteId);
    payload.EmployeeId = getValue(payload.EmployeeId);
    payload.StartTime = this.concatTime(payload, payload?.StartTime);
    payload.EndTime = this.concatTime(payload, payload?.EndTime);
    payload.StandardOil = convertToNumber(payload.StandardOil);
    let action = null;
    if (modalStatus === "create") {
      action = this.props.createRepairNormFeeItem;
      payload.RepairingId = null;
    } else {
      action = this.props.updateRepairNormFeeItem;
    }
    action(payload)
      .then(() => {
        this.onSearch();
        this.toastSuccess(MSG_EDIT_SUCCESS);
      })
      .catch(() => {
        this.toastError(MSG_EDIT_FAILURE);
      });
    this.handleCloseModal();
  }

  handleOpenModal(status, modalData) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalData: modalData,
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false,
    });
  }

  handleCloseModalSetup() {
    this.setState({
      isShowModalSetup: false,
    });
  }

  initBillCode() {
    const date = moment().format("YYMMDD");
    const index = Math.floor(Math.random() * 101);
    const code = "HĐ" + date + "-" + index;
    return code;
  }

  onClickCreateRepairBill(item) {
    const { TractorTrailerId, DepartureDate, Note, EmployeeId } = item;
    const { employeeByDepartment } = this.props;
    const payloadCreateRepairBill = {
      BillCode: this.initBillCode(),
      DepartmentId: item?.TractorTrailer?.DepartmentId ?? null,
      TractorTrailerId,
      DriverId: EmployeeId,
      Pic: employeeByDepartment[0]?.Id + "",
      RepairingContent: Note,
      RepairDate: initDateStringForInput(DepartureDate),
      RepairingStatusId: 19,
    };
    this.props.createRepair(payloadCreateRepairBill).then((res) => {
      const itemCreatedId = res?.value?.data?.data?.Id ?? null;
      this.props
        .updateRepairNormFeeItem({ ...item, RepairingId: itemCreatedId })
        .then(() => {
          this.onSearch();
          this.toastSuccess(MSG_ADD_SUCCESS);
        });
    });
  }

  renderActions(item) {
    return (
      <React.Fragment>
        <div className="action-btn">
          <Button
            className="button-action"
            onClick={() => this.onClickCreateRepairBill(item)}
            disabled={item?.RepairingId}
          >
            <FileZipOutlined />
          </Button>
          <Button
            className="button-action"
            onClick={() => this.onClickEdit(item)}
          >
            <EditOutlined/>
          </Button>

          <DeletePopConfirm
            onOk={() => this.onClickDelete(item.Id)}
            onCancel={() => {}}
            confirmTitle={"Thông báo"}
            okText={"Xóa"}
            cancelText={"Hủy"}
            okIcon={"fa fa-check"}
            cancelIcon={"fa fa-times"}
            className="button-action"
          />
        </div>
      </React.Fragment>
    );
  }
  onClickMail = () => {
    // const emailFile = await this.handleCreateDefaultFile();
    // const Email = this.props.consignmentInfos?.Customer?.Email
    //   ? this.props.consignmentInfos.Customer.Email.split(',')
    //   : null;
    this.props.setOpenEmailModal({
      // fileDefaultInfo: emailFile,
      // Subject: 'Thông báo về lô hàng ' + this.props.match?.params?.name || '',
      // Tos: Email ? Email : null
    });
  };
  renderExportFile() {
    let { fees } = this.props;
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Điều xe sửa chữa" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create")}
                disabled={
                  fees !== null && fees !== undefined ? false : true
                }
              >
                <PlusOutlined/> Thêm mới
              </Button>
              <Tooltip title="Email">
                <Button
                  className="second-btn"
                  onClick={() => this.onClickMail()}
                >
                  <MailOutlined />
                </Button>
              </Tooltip>
              <Tooltip title="Excel">
                <Button
                  className="second-btn"
                  disabled={this.props.loading}
                  onClick={(event) => this.onClickDownloadExcel()}
                >
                  <FileExcelOutlined style={{ color: "green" }}/>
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
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName={this.state.screenName}
          handleCloseModal={() => this.handleCloseModalSetup()}
        />
      </div>
    );
  }

  renderSearchAddForm() {
    let { fees } = this.props;
    return (
      <Row className="align-items-center">
        <Col lg={12} md={12} sm={12}>
          <div>
            <Row
              form
              style={{ display: "flex", justifyContent: "space-between" }}
            >
              <Col lg={8} md={12} sm={12}>
                <FormGroup>
                  <InputGroup>
                    <InputGroupAddon addonType="prepend">
                      <InputGroupText>
                        <i className="fa fa-calendar"></i>
                        <span
                          style={{ fontStyle: "italic", marginLeft: "5px" }}
                        >
                          Ngày sửa
                        </span>
                      </InputGroupText>
                    </InputGroupAddon>
                    <DateRangePicker
                      startDate={
                        this.state.fromdate ? this.state.fromdate : null
                      }
                      startDatePlaceholderText="Từ ngày"
                      endDatePlaceholderText="Đến ngày"
                      startDateId="startDate"
                      endDate={this.state.todate ? this.state.todate : null}
                      endDateId="endDate"
                      onDatesChange={({ startDate, endDate }) =>
                        this.onHandleDateChange(startDate, endDate)
                      }
                      focusedInput={this.state.focusedInput}
                      onFocusChange={(focusedInput) => {
                        this.setState({ focusedInput });
                      }}
                      isOutsideRange={(day) => false}
                      displayFormat="DD/MM/YYYY"
                      enableOutsideDays
                      showClearDates
                      minimumNights={0}
                    />
                  </InputGroup>
                </FormGroup>
              </Col>
              {/* <Col lg={4} md={12} sm={12}>
                <InputGroup className={headerPaging}>
                  <Button
                    color="success"
                    onClick={() => this.handleOpenModal("create")}
                    disabled={
                      fees !== null && fees !== undefined ? false : true
                    }
                  >
                    {" "}
                    <i className="fa fa-plus" /> Thêm mới
                  </Button>
                  <CustomizePaginationNew
                    onChange={(page) => this.changePageData(page)}
                    {...this.props.pagination}
                  />
                </InputGroup>
              </Col> */}
            </Row>
          </div>
        </Col>
      </Row>
    );
  }

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className="header-table-actions-and-paging">
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.hangePageData(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.hangePageData(page, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  renderHeaderTable() {
    const { listCar, listRoute, drivers } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal("create")}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal("create")}>
                  {this.state.modalStatus === "create"
                    ? TITLE_CREATE_FORM
                    : TITLE_EDIT_FORM}
                </ModalHeader>
                <ModalBody>
                  <MyForm
                    listCar={listCar}
                    listRoute={listRoute}
                    drivers={drivers}
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalData}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  setSearchParamsAndSearch = (data) => {
    this.setState(
      {
        searchParams: {
          ...this.state.searchParams,
          PlateNo: data.LicensePlates,
          EmployeeName: data.DriverName,
          //   Route: getValue(data.Route)
        },
      },
      () => {
        this.onSearch();
      },
    );
  };

  functionGetValueLink = (value) => {
    return value?.props?.children?.props?.children;
  };

  renderTableData() {
    const { loading, fees } = this.props;
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${this.state.screenName}TableData`}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={fees?.map((item, i) => {
            const { Repair: repairing } = item;
            const businessHours = item?.BusinessHours ?? 0;
            const unitPrice = item?.SalaryOfHour ?? 0;
            return {
              ...item,
              STT:
                i +
                1 +
                parseInt(this.props.pagination.pageSize) *
                  (this.props.pagination.pageNo - 1),
              Route: item.Route ? item.Route.RouteName : "",
              LicensePlates: combinePlateNo(item?.TractorTrailer),
              ReapirtDate: formmatDateToDDMMYYYYY(item?.DepartureDate),
              TimeInput: getTimeString(item?.StartTime),
              TimeOutput: getTimeString(item?.EndTime),
              OilNorm: item?.StandardOil ?? 0,
              Note:
                item.Note && item.Note.length > 50
                  ? item.Note.slice(0, 50) + "..."
                  : item.Note,
              Km: item?.Route?.Distance,
              DriverName: composeDriverName(item?.Employee),
              Bill: repairing && (
                <div className="text-right">
                  <Link
                    className="link text-right"
                    to={{
                      pathname: `/repair/repair-list/repair-down-payment/${repairing.Id}/${repairing.BillCode}/true/${repairing.RepairingStatusId}`,
                    }}
                  >
                    {formatCurrency(repairing?.TotalAmount ?? 0)}
                  </Link>
                </div>
              ),
              Time: item?.BusinessHours ?? 0,
              Salary: formatNumberToReadableString(businessHours * unitPrice),
              actions: this.renderActions(item),
            };
          })}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.columns}
          className={styleWithScrollTable("max-content-carmanage")}
          messageOnEmpty={
            !isNullOrEmpty(fees)
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          loading={loading}
          pagination={{
            customizable: true,
            total: this.props.pagination.totalRecord,
            current: this.props.pagination.pageNo,
            onChange: (e) => this.changePageData(e),
          }}
          allowSelection
          filterBy={{
            LicensePlates: "input",
            DriverName: "input",
            // Route: { options: this.props.listRoute, isNotMulti: false },
            onSearch: this.setSearchParamsAndSearch,
          }}
          summaryBy={{
            aggregations: [
              {
                index: "Bill",
                func: "sum",
                getValue: this.functionGetValueLink,
              },
              { index: "Time", func: "sum" },
              { index: "Km", func: "sum" },
              { index: "OilNorm", func: "sum" },
              { index: "Salary", func: "sum" },
            ],
            label: "Tổng",
          }}
        />
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        <Row>
          <Col>
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderSetupDialog()}
                {this.renderSearchAddForm()}
                {this.renderHeaderTable()}
                {this.renderTableData()}
                {this.renderPagination()}
                <EmailReceipt
                  selectedDriverPLan={this.state.selectedDriverPLan}
                />
              </CardBody>
            </Card>
          </Col>
        </Row>
        {/* </OverlayWrapper> */}
      </div>
    );
  }
}

const mapStateToProps = (state) => ({
  ...state,
  fees: state.RepairFeeNormReducerStore.fees,
  listCar: normalizeToOptions(
    state.vehicleInfoStore.allData.data,
    combinePlateNo,
  ),
  listRoute: normalizeToOptions(state.oilNormReducers.listRoute, "RouteName"),
  loading: state.RepairFeeNormReducerStore.isLoading,
  pagination: state.RepairFeeNormReducerStore.pagination,
  columns: state.setupDialogStore.displayColumns,
  columnsFormulas: state.setupDialogFormularStore.columns,
  dataItems: state.settingInfoStore.dataItems,
  drivers: normalizeToOptions(
    state.employeesReducer.listAll,
    composeDriverName,
  ),
  employeeByDepartment: normalizeToOptions(
    state.employeesReducer.employeeByDepartment,
    composeDriverName,
  ),
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
});

const mapDispatchToProps = (dispatch) => {
  return {
    getRepairNormFeeAction: (params) =>
      dispatch(getRepairNormFeeAction(params)),
    createRepairNormFeeItem: (params) =>
      dispatch(createRepairNormFeeItem(params)),
    updateRepairNormFeeItem: (params) =>
      dispatch(updateRepairNormFeeItem(params)),
    getInteralVehicles: () => {
      dispatch(getInteralVehicles());
    },
    actionGetRoutes: () => {
      dispatch(actionGetRoutes());
    },
    setOpenEmailModal: (payload) => dispatch(setOpenEmailModal(payload)),
    deleteRepairNormFeeItem: (id) => dispatch(deleteRepairNormFeeItem(id)),
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    getEmployeesByPosition: (id) => dispatch(getEmployeesByPosition(id)),
    createRepair: (payload) => dispatch(actionCreateRepair(payload)),
    getEmployeesByDepartment: (id) => dispatch(getEmployeeByDepartment(id)),
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(OilNormManagement);
