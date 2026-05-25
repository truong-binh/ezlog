import React from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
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
import { exportExcel } from "actions";
import { actionGetAllOilCategory } from "actions/oilcategory";
import {
  actionCreateOilPricesManagement,
  actionDeleteOilPricesManagement,
  actionGetOilPricesManagementPerPage,
  actionGetOilPricesManagementPerPageAll,
  actionSearchData,
  actionSearchDataAll,
  actionUpdateOilPricesManagement,
  actionUpdateOilPricesTruckingPlan,
  actionUpdateShowAlert,
} from "actions/oilpricesmanagement";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { actionGetUnitTypeByCategory } from "actions/unittype";
import { convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  formatDateToDDMMYYHHmm,
  getDefaultBrowserDateFormatString,
} from "commons/utils";
import {
  BTN_SAVE_AND_CONTINUE,
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  PHASE_CATEGORY_ID,
  SCREEN_NAME,
  TIME_SHOW_ALERT_MESS,
  UNIT_TYPE_CATEGORY,
} from "const/common";
import {
  headerPaging,
  styleWithCard,
  styleWithScrollTable,
} from "const/styleConstant.js";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import moment from "moment";
import ScriptTool from "Pages/ScriptTool.js";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import DetailForm from "./form/detail";
import MyForm from "./form/form";
import UpdateOilPrice from "./form/UpdateOilPrice";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./react_dates_overrides.css";
import { Tooltip } from "antd";
import { InfoCircleOutlined, EditOutlined, PlusOutlined, SettingOutlined, SlidersOutlined } from '@ant-design/icons';

const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);

const TITLE_EDIT_FORM = "Cập nhật thông tin giá xăng dầu";
const TITLE_CREATE_FORM = "Thêm mới thông tin giá xăng dầu";
const TITLE_CREATE_DETAIL = "Thông tin giá xăng dầu";
const TITLE_UPDATE_OIL_PRICE_FORM = "Cập nhật giá xăng dầu";

class OilPriceManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      dataSources: [],
      currentPage: 1,
      totalRecord: 1,
      isAlert: false,
      pagination: {
        customizable: true,
      },
      typeMessage: "",
      paramsSearch: {
        startDate: moment().startOf("years").format("yyyy-MM-DD"),
        endDate: moment().format("yyyy-MM-DD"),
        OilCategoryId: "",
      },
      startDate: moment().startOf("years"),
      endDate: moment(),

      renderAlert: false,
      total: 10,
      isToggleDown: true,
      isShowModal: false,
      modalStatus: "create",
      modalUD: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false,
      isSearch: false,
      isShowUpdateOilPriceModal: false,
      disableExcel: false,
    };

    this.table = React.createRef();
  }

  onClickDetail = (item) => {
    this.setState({
      modelDetail: item,
      isShowModelDetail: !this.state.isShowModelDetail,
    });
  };

  onClickEdit(item) {
    this.setState({
      modalUD: item,
      isShowModal: true,
      modalStatus: "edit",
    });
  }

  onClickDelete(id) {
    this.props.deleteOilPricesManagement(id).then((res) => {
      this.onSearchData();
    });
  }

  handleSubmit(payload) {
    let unitPrice =
      payload.UnitPrice !== undefined
        ? payload.UnitPrice.replaceAll(/,/g, "")
        : null;
    payload.OilCategoryId = parseInt(payload.OilCategoryId);
    payload.UnitId = parseInt(payload.UnitId);
    payload.UnitPrice = convertToNumber(unitPrice);
    payload.StatusId = parseInt(payload.StatusId);
    payload.PhaseId = getValue(payload.PhaseId);
    let promise = null;
    if (this.state.modalStatus === "create") {
      promise = this.props.createOilPricesManagement(payload);
    } else {
      promise = this.props.updateOilPricesManagement(payload);
    }
    promise.then((res) => {
      this.onSearchData();
      if (payload.BTN_SAVE_AND_CONTINUE !== BTN_SAVE_AND_CONTINUE) {
        this.handleCloseModal();
      }
    });
  }

  handleOpenModal(status, modalUD) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalUD: modalUD,
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false,
    });
  }

  toggleAlert = () => {
    this.setState({
      renderAlert: !this.state.renderAlert,
    });
  };

  toggleDetail = () => {
    this.setState({ isShowModelDetail: !this.state.isShowModelDetail });
  };

  exportDropDownToggle() {
    this.setState({
      exportDropDownOpen: !this.state.exportDropDownOpen,
    });
  }

  exportExcel = async () => {
    try {
      let { paramsSearch } = this.state;
      this.setState({ disableExcel: true });
      const Page = 1;
      const PageSize = 500;
      const { OilCategoryId, startDate, endDate } = paramsSearch;
      const fromDate = startDate;
      const toDate = endDate;
      const params = { fromDate, toDate, Page, PageSize, OilCategoryId };
      const objectEmpty = Object.keys(params).every((field) => !params[field]);
      const resultsAll = await GetAllDataDowload(
        params,
        objectEmpty
          ? this.props?.getOilPricesManagementPerPageAll
          : this.props?.searchDataAll,
      );
      this.props.exportExcel({
        data: this.mapData(resultsAll),
        displayColumnInfos: this.props.displayColumnInfos,
        sheetName: `${SCREEN_NAME.OIL_PRICE_MANAGEMENT.value}`,
        title: `${SCREEN_NAME.OIL_PRICE_MANAGEMENT.value}`,
        companyInfo: this.props.dataItems,
        // formulas: aggregations
      });
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
    }
  };

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns(SCREEN_NAME.OIL_PRICE_MANAGEMENT.key)
      .then((res) => {
        // this.props.getOilPricesManagementPerPage(1, parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE));
        this.onSearchData();
        this.props.getSettingInfoByGroupId(2);
      });
    this.props.getUnitTypeByCategory(UNIT_TYPE_CATEGORY.OIL);
    this.props.getAllOilCategory();
  }

  isShowMessage(props) {
    this.setState({
      isAlert: props.isMsg === undefined ? false : props.isMsg,
      message: props.msg,
      typeMessage: props.typeMessage,
    });
    setTimeout(() => {
      this.setState({
        isAlert: false,
      });
    }, TIME_SHOW_ALERT_MESS);
  }

  onChangePage(e) {
    this.setState({
      currentPage: e,
    });
    this.props.getProductCategoryPerPage(
      e,
      parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
    );
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isEmpty =
      nextProps.pritateState.oilPricesManagement !== undefined ? false : true;

    let newIsLoading = nextProps.pritateState.isLoading ?? false;

    let newIsMsg = nextProps.pritateState?.isMsg ?? false;

    let dataSources = isEmpty ? [] : nextProps.pritateState.oilPricesManagement;

    // // update state
    this.setState({
      isLoading: newIsLoading,
      dataSources: dataSources,
    });

    // show message
    if (newIsMsg) {
      this.isShowMessage(nextProps.pritateState);
      this.props.updateShowAlert();
    }
  }

  changePageData = (pageNo, size) => {
    this.props.getOilPricesManagementPerPage(
      pageNo,
      size ?? parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
    );
  };

  //search data
  handleChangeDate = async (startDate, endDate) => {
    let paramsSearch = { ...this.state.paramsSearch };
    paramsSearch.startDate = startDate
      ? moment(startDate).format("yyyy-MM-DD")
      : "";
    paramsSearch.endDate = endDate ? moment(endDate).format("yyyy-MM-DD") : "";
    await this.setState({
      paramsSearch: paramsSearch,
      startDate: startDate,
      endDate: endDate,
    });
    this.onSearchData();
  };

  onSearchData = () => {
    let { paramsSearch } = this.state;
    // let { startDate, endDate } = this.state.paramsSearch;
    this.setState({ isSearch: true });
    const objectEmpty = Object.keys(paramsSearch).every(
      (field) => !paramsSearch[field],
    );
    if (objectEmpty) {
      this.props.getOilPricesManagementPerPage(
        1,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      );
    } else {
      this.props.searchData(
        paramsSearch,
        1,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      );
    }
  };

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

  renderModelDetail(item) {
    return (
      <div>
        <Modal
          backdrop="static"
          isOpen={this.state.isShowModelDetail}
          className={"modal-primary modal-lg " + this.props.className}
        >
          <ModalHeader>{TITLE_CREATE_DETAIL}</ModalHeader>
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

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Quản lý giá xăng dầu" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              {/* <Link to={{ pathname: '/management/extends-function', query: {activeTab: "1"} }} target="_blank">
                <Button
                  color="secondary"
                  //onClick={() => this.onClickOpenScriptTool()}
                >
                  <i className="fa fa-plus" /> Tiện ích bổ sung
                </Button>
              </Link> */}


              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create")}
              >
                <PlusOutlined /> Thêm mới
              </Button>
              <Tooltip title="Cập nhật giá dầu">
                <Button
                  className="btn-primary"
                  onClick={() => this.handleOpenUpdateOilPriceModal()}
                  style={{minWidth: 0, padding: 0, width: 36}}
                >
                  <SlidersOutlined />
                </Button>
              </Tooltip>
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
                  <SettingOutlined />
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
          isShowModal={this.state.isShowSetupModal}
          screenName={SCREEN_NAME.OIL_PRICE_MANAGEMENT.key}
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
  }

  renderSearchAddForm() {
    return (
      <>
        <Col md={6} className="mb-2">
          <InputGroup>
            <InputGroupAddon addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"></i>
                <span style={{ fontStyle: "italic", marginLeft: "5px" }}>
                  Ngày áp dụng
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
                this.handleChangeDate(startDate, endDate)
              }
              focusedInput={this.state.focusedInput}
              onFocusChange={(focusedInput) => this.setState({ focusedInput })}
              isOutsideRange={(day) => false}
              displayFormat={() => getDefaultBrowserDateFormatString()}
              enableOutsideDays
              showClearDates
            />
          </InputGroup>
          {/* <Label className="label-text">Từ ngày</Label>
                    <Input type="date" onChange={(e) => this.handleChangeDate(e, 'startDate')} />
                  </Col>
                  <Col md={3}>
                    <Label className="label-text">Đến ngày</Label>
                    <Input type="date" onChange={(e) => this.handleChangeDate(e, 'endDate')} /> */}
        </Col>
      </>
    );
  }

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.changePageData(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.changePageData(page, pageSize)}
              {...this.props?.pritateState?.oilPricesManagement?.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  handleOpenUpdateOilPriceModal() {
    this.setState({
      isShowUpdateOilPriceModal: !this.state.isShowUpdateOilPriceModal,
    });
  }

  handleCloseUpdateOilPriceModal() {
    this.setState({
      isShowUpdateOilPriceModal: false,
    });
  }

  handleSubmitUpdateOilPrice(values) {
    const payload = {
      OilCategoryId: parseInt(values.OilCategoryId),
      OilPrice: convertToNumber(values.OilPrice) ?? 0,
      StartDate: values.StartDate,
      EndDate: values.EndDate,
    };
    this.props.updateOilPricesTruckingPlan(payload).then((res) => {
      this.handleCloseUpdateOilPriceModal();
    });
  }

  renderHeaderTable() {
    let unitType = this.props.unitType !== undefined ? this.props.unitType : {};
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row>
            <Col sm={12} md={12} lg={12} xl={4}>
              {this.renderModelDetail(this.state.modelDetail)}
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
                    unitType={unitType}
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalUD}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload) => this.handleSubmit(payload)}
                    PHASE_CATEGORY_ID={PHASE_CATEGORY_ID.PHASE_CATEGORY_ID}
                  />
                </ModalBody>
              </Modal>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowUpdateOilPriceModal}
                toggle={() => this.handleOpenUpdateOilPriceModal()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader
                  toggle={() => this.handleOpenUpdateOilPriceModal()}
                >
                  {TITLE_UPDATE_OIL_PRICE_FORM}
                </ModalHeader>
                <ModalBody>
                  <UpdateOilPrice
                    handleCloseModal={() =>
                      this.handleCloseUpdateOilPriceModal()
                    }
                    onHandleSubmit={(payload) =>
                      this.handleSubmitUpdateOilPrice(payload)
                    }
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderScriptToolModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.openScripTool}
                toggle={() => this.onClickCloseScriptTool()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseScriptTool()}>
                  Tiện ích bổ sung
                </ModalHeader>
                <ModalBody>
                  <ScriptTool onSearchOilPriceManagement={this.onSearchData} />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  onClickOpenScriptTool() {
    this.setState({
      openScripTool: true,
    });
  }
  onClickCloseScriptTool() {
    this.setState({
      openScripTool: false,
    });
  }

  setSearchParamsAndSearch = (data) => {
    this.setState(
      {
        paramsSearch: {
          ...this.state.paramsSearch,
          OilCategoryId: getValue(data.oilCatgegoryTxt) ?? "",
        },
      },
      () => {
        this.onSearchData();
      },
    );
  };

  mapData = (data, pagination) => {
    const newData = data?.map((item, i) => {
      return {
        index:
          i +
          1 +
          (pagination
            ? parseInt(pagination.pageSize) * (pagination.pageNo - 1)
            : 0),
        oilCatgegoryTxt: !item.OilCategory
          ? ""
          : item.OilCategory.OilCategoryName,
        // unitTxt: item.Unit === undefined ? "" : item.Unit.UnitName,
        statusTxt: item.StatusId === 1 ? "Áp dụng" : "Hết hạn",
        ...item,
        // UnitPrice: item.UnitPrice.toLocaleString("it-IT"),
        activeDate: formatDateToDDMMYYHHmm(item.EffectiveDate),
        Phase: item?.Phase?.PhaseName,
        Note:
          item.Note && item.Note.length > 50
            ? item.Note.slice(0, 50) + " ..."
            : item.Note,
        actions: this.renderActions(item),
      };
    });
    return newData;
  };

  renderTableData() {
    let { dataSources, isLoading } = this.state;
    let pagination = dataSources ? dataSources.pagination : "";
    // let lengthData =
    //   dataSources && dataSources.data ? dataSources.data.length : "";
    let dataRender =
      dataSources !== undefined && dataSources.data !== undefined
        ? dataSources.data.map((el, i) => ({
            ...el,
            UnitPrice: formatNumberToReadableString(el.UnitPrice),
          }))
        : [];

    return (
      <React.Fragment>
        {dataSources && pagination ? (
          <CustomizeTable
            id={`${SCREEN_NAME.OIL_PRICE_MANAGEMENT.key}TableData`}
            hover
            bordered
            striped
            responsive
            refs={this.table}
            loading={isLoading}
            dataSource={this.mapData(dataRender, pagination)}
            pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
            column={this.props.displayColumns}
            className={styleWithScrollTable("max-content-carmanage")}
            messageOnEmpty={
              this.state.isSearch
                ? EMPTY_SEARCH_RESULT_MSG
                : EMPTY_PAGING_RESULT_MSG
            }
            pagination={{
              // customizable: isLoading || pagination.totalPage <= 1 ? true : false,
              customizable: true,
              total: pagination.totalRecord,
              current: pagination.pageNo,
              onChange: (e) => this.changePageData(e),
            }}
            allowSelection
            filterBy={{
              oilCatgegoryTxt: {
                options: this.props.oilCategoryState,
                isNotMulti: true,
              },
              onSearch: this.setSearchParamsAndSearch,
            }}
            columnsFixed={2}
          />
        ) : null}
      </React.Fragment>
    );
  }

  renderAlert() {
    return (
      <React.Fragment>
        {this.state.isAlert ? (
          <CustomAlert
            type={this.state.typeMessage}
            message={this.state.message}
          />
        ) : null}
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        {this.renderAlert()}
        <Row>
          <Col>
            <Card className={styleWithCard()}>
              {this.renderSetupDialog()}
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                <Row className="align-items-center">
                  {this.renderSearchAddForm()}
                </Row>
                {this.renderHeaderTable()}
                {this.renderTableData()}
                {this.renderPagination()}
              </CardBody>
            </Card>
          </Col>
        </Row>
        {this.renderScriptToolModal()}
      </div>
    );
  }
}

const mapStateToProps = (state) => ({
  ...state,
  pritateState: state.oilPricesManagementStore,
  unitType: state.unitTypeStore.unitType,
  dataItems: state.settingInfoStore.dataItems,
  displayColumns: state.setupDialogStore.displayColumns,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
  oilCategoryState: normalizeToOptions(
    state.oilCategoryStore?.oilCatefgory?.data,
    "OilCategoryName",
  ),
  allSettingInfos: state.settingInfoStore.dataSettings,
});

const mapDispatchToProps = (dispatch) => {
  return {
    getOilPricesManagementPerPage: (pageNo, pageSize) =>
      dispatch(actionGetOilPricesManagementPerPage(pageNo, pageSize)),
    getOilPricesManagementPerPageAll: (params) =>
      dispatch(actionGetOilPricesManagementPerPageAll(params)),
    deleteOilPricesManagement: (id) =>
      dispatch(actionDeleteOilPricesManagement(id)),
    updateOilPricesManagement: (payload) =>
      dispatch(actionUpdateOilPricesManagement(payload)),
    createOilPricesManagement: (payload) =>
      dispatch(actionCreateOilPricesManagement(payload)),
    searchData: (paramsSearch, pageNo, pageSize) =>
      dispatch(actionSearchData(paramsSearch, pageNo, pageSize)),
    searchDataAll: (params) => dispatch(actionSearchDataAll(params)),
    getUnitTypeByCategory: (id) => dispatch(actionGetUnitTypeByCategory(id)),
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    updateOilPricesTruckingPlan: (payload) =>
      dispatch(actionUpdateOilPricesTruckingPlan(payload)),
    updateShowAlert: () => dispatch(actionUpdateShowAlert()),
    exportExcel: (data) => dispatch(exportExcel(data)),
    getAllOilCategory: () => dispatch(actionGetAllOilCategory()),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(OilPriceManagement);
