import React from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import { toast } from "react-toastify";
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
  ModalFooter,
  ModalHeader,
  Row,
} from "reactstrap";
import { updateShowAlert, exportExcel } from "actions";
import {
  actionCreateInputFuelManagement,
  actionDeleteInputFuelManagement,
  actionGetInputFuelManagementPerPage,
  actionGetTotalOilRemaining,
  actionSearchInputFuelManagementPerPage,
  actionUpdateInputFuelManagement,
} from "actions/inputFuelManagement";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { downloadExcel } from "commons/exportUtils";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { getValue } from "commons/SelectUtils";
import {
  formmatDateToDDMMYYYYY,
  getDefaultBrowserDateFormatString,
} from "commons/utils";
import { fommatCurrency } from "commons/ValidateEditable";
import {
  EXPORT_EXCEL_ALL,
  PAGE_SIZE,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import moment from "moment";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import DetailForm from "./form/detail";
import InputFuelEditForm from "./form/edit";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./react_dates_overrides.css";
import { EditOutlined, InfoCircleOutlined, PlusOutlined, SettingOutlined } from '@ant-design/icons';
import { Tooltip } from "antd";

const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);

const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTable"),
);

const SCREEN_NAME = "InputFuelManagement";

class InputFuelManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isShowSetupModal: false,
      isLoading: false,
      isShowModal: false,
      modalUD: "",
      modalStatus: "",
      isShowModelDetail: false,
      modalDetailUD: {},
      searchValue: "",
      startDate: null,
      endDate: null,
    };

    this.table = React.createRef();
  }

  componentDidMount() {
    this.props
      .getSetupDialogColumns(SCREEN_NAME)
      .then((res) => {})
      .catch((err) => {
        toast.error(this.props.setupDialogAlertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
    this.props.getInputFuelManagementPerPage(1, PAGE_SIZE);
    this.props.getSettingInfoByGroupId(2);
    this.props.getTotalOilRemaining();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    const inputFuelStore = nextProps.inputFuelManagementStore;
    if (inputFuelStore.isShowMessage) {
      if (inputFuelStore.typeMessage === "error") {
        toast.error(inputFuelStore.message, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      }
      if (inputFuelStore.typeMessage === "success") {
        toast.success(inputFuelStore.message, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      }
      this.props.updateShowAlert();
    }
    this.setState({
      isLoading: inputFuelStore.isLoading,
    });
  }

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

  handleSearch(pageNo, pageSize) {
    const startDate = this.state?.startDate
      ? moment(this.state.startDate).format("YYYY-MM-DD")
      : "";
    const endDate = this.state?.endDate
      ? moment(this.state.endDate).format("YYYY-MM-DD")
      : "";
    const payload = {
      value: this.state?.searchValue,
      Fromdate: startDate,
      Todate: endDate,
      Page: pageNo,
      PageSize: pageSize ?? PAGE_SIZE,
    };
    this.props.searchInputFuelManagementPerPage(payload);
  }

  handleFilter = async (data) => {
    await this.setState({ searchValue: data.Supplier });
    this.handleSearch(1);
  };

  handleOpenModal(status, modalUD) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalUD: modalUD,
    });
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={SCREEN_NAME}
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
  }

  refreshPage() {
    this.clearSearchCondition();
    this.props.getInputFuelManagementPerPage(1, PAGE_SIZE);
  }

  exportExcel = async () => {
    try {
      this.setState({ disableExcel: true });
      const startDate = this.state?.startDate
        ? moment(this.state.startDate).format("YYYY-MM-DD")
        : "";
      const endDate = this.state?.endDate
        ? moment(this.state.endDate).format("YYYY-MM-DD")
        : "";
      const payload = {
        value: this.state?.searchValue,
        Fromdate: startDate,
        Todate: endDate,
        Page: 1,
        PageSize: PAGE_SIZE,
        EXPORT_EXCEL_ALL,
      };
      const resultAll = await GetAllDataDowload(
        payload,
        this.props.searchInputFuelManagementPerPage,
      );
      this.props.exportExcel({
        data: this.mapData(resultAll),
        displayColumnInfos: this.props.displayColumnInfos,
        sheetName: `Thông tin quản lý nhập nhiên liệu`,
        title: `Thông tin quản lý nhập nhiên liệu`,
        companyInfo: this.props.dataItems,
        formulas: ["Quantity", "Price", "TotalAmount"].reduce((prev, next) => {
          return { ...prev, [next]: "sum" };
        }, {}),
      });
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      toast.error("Tạo file thất bại", {
        position: toast.POSITION.TOP_CENTER,
        autoClose: TIME_SHOW_ALERT_MESS,
      });
    }
    // downloadExcel(
    //   `${SCREEN_NAME}TableData`,
    //   `Thông tin quản lý nhập nhiên liệu.xlsx`,
    //   'Data',
    //   this.props.displayColumnInfos,
    //   `Quản lý nhập nhiên liệu`,
    //   this.props.dataItems
    // );
  };

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Quản lý nhập nhiên liệu" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create", {})}
              >
                <PlusOutlined/> Thêm mới
              </Button>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExcel();
                }}
              />
              <Tooltip title="Cài đặt">
                <Button
                  className="second-btn"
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

  handleCloseModal() {
    this.setState({
      isShowModal: false,
    });
  }

  onTextSearchChange = (event) => {
    const value = event.target.value;
    this.setState({
      searchValue: value,
    });
  };

  async onHandleDateChange(startDate, endDate) {
    await this.setState({
      startDate: startDate,
      endDate: endDate,
    });
    this.handleSearch(1);
  }

  renderSearchAddForm() {
    const remainingOil = this.props.totalOilRemaining;
    return (
      <Row className="align-items-center">
        <Col lg={8} md={8} sm={12}>
          <InputGroup>
            <InputGroupAddon addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"></i>
                <span style={{ fontStyle: "italic", marginLeft: "5px" }}>
                  Ngày nhập
                </span>
              </InputGroupText>
            </InputGroupAddon>
            <DateRangePicker
              startDate={this.state.startDate}
              startDatePlaceholderText="Từ ngày"
              endDatePlaceholderText="Đến ngày"
              startDateId="startDate"
              endDate={this.state.endDate}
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
              showClearDates
            />
          </InputGroup>
        </Col>
        <Col lg={4} md={4} sm={12}>
          <InputGroup style={{display: 'flex', justifyContent: 'flex-end', paddingRight: '8px'}}>
            <InputGroupAddon addonType="prepend">
              <InputGroupText>
                <span style={{ fontStyle: "italic", marginLeft: "5px" }}>
                  Dầu trong kho
                </span>
              </InputGroupText>
            </InputGroupAddon>
            <div className="oil-value-label"><span>{fommatCurrency(remainingOil)} lít</span></div>
          </InputGroup>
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
              onChange={(page, pageSize) => this.handleOnChangePage(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.handleOnChangePage(page, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  onClickDetail = (item) => {
    this.setState({
      modalDetailUD: item,
      isShowModelDetail: !this.state.isShowModelDetail,
    });
  };

  onClickEdit(item) {
    this.setState({
      modalStatus: "edit",
      modalUD: item,
      isShowModal: !this.state.isShowModal,
    });
  }

  toggleDetail = () => {
    this.setState({ isShowModelDetail: !this.state.isShowModelDetail });
  };

  handleOnChangePage = (pageNo, pageSize) => {
    this.handleSearch(pageNo, pageSize);
  };

  renderModelDetail(item) {
    return (
      <div>
        <Modal
          backdrop="static"
          isOpen={this.state.isShowModelDetail}
          className={"modal-primary modal-lg " + this.props.className}
          toggle={this.toggleDetail}
        >
          <ModalHeader>Chi tiết nhập dầu</ModalHeader>
          <ModalBody>
            <DetailForm value={item} />
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" onClick={this.toggleDetail}>
              Đóng
            </Button>{" "}
          </ModalFooter>
        </Modal>
      </div>
    );
  }
  onClickDelete(id) {
    this.props
      .deleteInputFuelManagement(id)
      .then((res) => {
        this.clearSearchCondition();
        this.props.getInputFuelManagementPerPage(1, PAGE_SIZE);
      })
      .catch((err) => {
        // do nothing
      });
  }

  renderActions(item) {
    return (
      <React.Fragment>
        <div className="action-btn">
          <Button
            className="button-action"
            onClick={() => this.onClickDetail(item)}
          >
            <InfoCircleOutlined/>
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
  mapData(dataSources, pageNo) {
    return dataSources.map((item, index) => {
      return {
        STT: pageNo ? index + 1 + (pageNo - 1) * PAGE_SIZE : index + 1,
        ...item,
        OilCategoryName:
          item.OilCategory && item.OilCategory.OilCategoryName
            ? item.OilCategory.OilCategoryName
            : "",
        ReceivingDate: item.ReceivingDate
          ? formmatDateToDDMMYYYYY(item.ReceivingDate)
          : "",
        PersonInCharge:
          item.Employee && item.Employee.FirstName && item.Employee.LastName
            ? `${item.Employee.FirstName} ${item.Employee.LastName}`
            : "",
        Price: item.Price ? fommatCurrency(item.Price) : "",
        TotalAmount: item.TotalAmount ? fommatCurrency(item.TotalAmount) : "",
        actions: this.renderActions(item),
        Supplier: item.ProviderInfo ? item.ProviderInfo.CustomerName : null,
        Note: item.Description ? item.Description : null,
      };
    });
  }

  renderTableData() {
    const pageNo = this.props.pagination.pageNo ?? 0;
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME}TableData`}
          hover
          bordered
          striped
          responsive
          loading={this.state.isLoading}
          ref={this.table}
          dataSource={this.mapData(this.props.dataSources, pageNo)}
          pageSize={PAGE_SIZE}
          column={this.props.displayColumns}
          className={`${styleWithScrollTable("max-content-carmanage")} custom-table-v2`}
          pagination={{
            // customizable: this.state.isLoading || this.props.pagination.totalPage <= 1,
            customizable: true,
            onChange: (pageNo) => this.handleOnChangePage(pageNo),
            total: this.props.pagination.totalRecord ?? 0,
            current: pageNo,
          }}
          allowSelection
          filterBy={{
            Supplier: "input",
            onSearch: this.handleFilter,
          }}
          summaryBy={{
            label: "Tổng",
            aggregations: ["Quantity", "Price", "TotalAmount"].map((field) => ({
              index: field,
              func: "sum",
            })),
          }}
        />
      </React.Fragment>
    );
  }

  formattedStringToNumber(stringValue) {
    const value = stringValue + "";
    return Number(parseFloat(value.replace(/,/g, "")).toFixed(2));
  }

  clearSearchCondition() {
    this.setState({
      searchValue: "",
      startDate: null,
      endDate: null,
    });
  }

  handleSubmit(payload) {
    const pushedData = {
      Id: payload.Id,
      OilCategoryId:
        payload.OilCategoryId && payload.OilCategoryId.Id
          ? payload.OilCategoryId.Id
          : payload.OilCategoryId,
      ReceivingDate: payload.ReceivingDate,
      Quantity: this.formattedStringToNumber(payload.Quantity),
      Price: this.formattedStringToNumber(payload.Price),
      TotalAmount: this.formattedStringToNumber(payload.TotalAmount),
      EmployeeId:
        payload.Employee && payload.Employee.Id
          ? payload.Employee.Id
          : payload.Employee,
      Description: payload.Description,
      ProviderId: getValue(payload.ProviderId),
      WastageRate: Number(payload.WastageRate),
    };
    let action = null;
    if (this.state.modalStatus === "create") {
      delete pushedData.Id;
      action = this.props.createInputFuelManagement(pushedData);
    }
    if (this.state.modalStatus === "edit") {
      action = this.props.updateInputFuelManagement(pushedData);
    }
    action
      .then((res) => {
        this.handleCloseModal();
        this.clearSearchCondition();
        this.props.getInputFuelManagementPerPage(1, PAGE_SIZE);
        this.props.getTotalOilRemaining();
      })
      .catch((err) => {
        // do nothing
      });
  }

  renderEditModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal()}
                className={"modal-primary modal-lg "}
              >
                <ModalHeader toggle={() => this.handleOpenModal()}>
                  {this.state.modalStatus === "create"
                    ? "Nhập nhiên liệu"
                    : "Sửa nhập nhiên liệu"}
                </ModalHeader>
                <ModalBody>
                  <InputFuelEditForm
                    //productData={productData}
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalUD}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload) => this.handleSubmit(payload)}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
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
                {/* setup */}
                {this.renderSetupDialog()}
                {this.renderModelDetail(this.state.modalDetailUD)}
                {this.renderSearchAddForm()}
                {this.renderEditModal()}
                {this.renderTableData()}
                {this.renderPagination()}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

const mapStateToProps = (state) => ({
  ...state,
  loading: state.setupDialogStore.loading,
  // || state.fuelUsageStore.loading,
  displayColumns: state.setupDialogStore.displayColumns,
  setupDialogAlertMessage: state.setupDialogStore.alertMessage,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
  dataSources: state.inputFuelManagementStore.listPerPage,
  pagination: state.inputFuelManagementStore.pagination,
  totalOilRemaining: state.inputFuelManagementStore.totalOilRemaining,
  dataItems: state.settingInfoStore.dataItems,
});

const mapDispatchToProps = (dispatch) => {
  return {
    exportExcel: (data) => dispatch(exportExcel(data)),

    getSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getInputFuelManagementPerPage: (pageNo, pageSize) =>
      dispatch(actionGetInputFuelManagementPerPage(pageNo, pageSize)),
    searchInputFuelManagementPerPage: (payload) =>
      dispatch(actionSearchInputFuelManagementPerPage(payload)),
    updateInputFuelManagement: (payload) =>
      dispatch(actionUpdateInputFuelManagement(payload)),
    createInputFuelManagement: (payload) =>
      dispatch(actionCreateInputFuelManagement(payload)),
    updateShowAlert: (payload) => dispatch(updateShowAlert()),
    deleteInputFuelManagement: (id) =>
      dispatch(actionDeleteInputFuelManagement(id)),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    getTotalOilRemaining: () => dispatch(actionGetTotalOilRemaining()),
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(InputFuelManagement);
