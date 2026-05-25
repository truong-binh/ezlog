import React from "react";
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
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
} from "reactstrap";
import {
  actionGetAllCustomersByType,
  actionGetAllRouters,
  updateShowAlert,
  actionGetContCategory,
  actionGetRoutes,
} from "actions";
import {
  actionCreateSeaNormManagement,
  actionCreateSeaNormManagementV2,
  actionDeleteSeaNormManagement,
  actionGetSeaNormManagementPerPage,
  actionSearchSeaNormManagement,
  actionUpdateSeaNormManagement,
} from "actions/seaNormManagement";
import {
  getAllSettingInfo,
  getSettingInfoByGroupId,
} from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { fetchSetupDialogColumnsFormulas } from "actions/setupDialogFormularAction";
import { actionGetTransportCustomer } from "actions/transportCompanyInfo";
import { actionGetAllVehicles } from "actions/vehicleInfoManagementActions";
import { downloadExcel } from "commons/exportUtils";
// import { OverlayWrapper } from "../../commons/ConditionalWrapper";
import { formatNumberToReadableString } from "commons/MathUtils";
import { normalizeToOptions } from "commons/SelectUtils";
import { combinePlateNo, parseFormulasStringToArray } from "commons/utils";
import {
  BTN_SAVE_AND_CONTINUE,
  CUSTOMER_TYPE,
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  FIELD_NORM_DISTANCE,
  FIELD_NORM_HEIGHT,
  FIELD_NORM_LENGTH,
  FIELD_NORM_WEIGHT,
  FIELD_NORM_WEIGHT_PER_PACKAGE,
  FIELD_NORM_WIDTH,
  SCREEN_NAME,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import { headerPaging } from "const/styleConstant";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import { toastError, toastInfo } from "views/renderToast";
import SetupDialog from "views/SetupDialog";
import SetupDialogFomular from "views/SetupDialogFomular";

import DetailForm from "./form/detail";
import MyForm from "./form/form";
import {
  checkStatusPromise,
  convertDataSubmit,
  filterDataArrayEmpty,
  mapDataWithUnitPriceValue,
} from "./utils";

import "react-toastify/dist/ReactToastify.css";

const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);

const TITLE_EDIT_FORM = "Cập nhật thông tin cước vận tải biển";
const TITLE_CREATE_FORM = "Thêm mới thông tin cước vận tải biển";
const TITLE_CREATE_DETAIL = "Thông tin cước vận tải biển";
class SeaNormManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      currentPage: 1,
      total: 10,
      isToggleDown: true,
      isShowModal: false,
      modalStatus: "create",
      modalData: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false,
      listPerPage: [],
      searchValue: "",
      isShowModalSetup: false,
      isShowModalSetupFomular: false,
      CustomerId: null,
      settingNorm: [],
      dataItems: [],
      search: { RouteId: "" },
    };

    this.table = React.createRef();
  }

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns("SeaNormManagement")
      .then((res) => {
        this.onSearchData();
      })
      .catch((err) => {
        // console.log(err);
      });
    this.props.getAllSettingInfo();
    this.props.actionGetContCategory();
    this.props.actionGetCustomers(CUSTOMER_TYPE.TRANSPORT_COMPANY);
    this.props.actionGetRoutes();
    this.props.fetchSetupDialogColumnsFormulas("SeaNormManagement");
    // this.props.getSettingInfoByGroupId(1);
    this.props.getAllVehicles();
    this.props.getTransportCustomer();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.listPerPage !== nextProps.listPerPage) {
      this.setState({ listPerPage: nextProps.listPerPage });
      // if (this.props.isCloseModal) {
      //   this.handleCloseModal();
      // }
    }
    if (this.props.dataSettings !== nextProps.dataSettings) {
      this.setState({
        dataItems: nextProps.dataSettings.filter(
          (item) => item.OptionGroupId === 2,
        ),
        settingNorm: nextProps.dataSettings.filter(
          (item) => item.OptionGroupId === 1,
        ),
      });
    }
  }

  changePageData = (pageNo) => {
    this.onSearchData(pageNo);
  };

  onClickDetail = (item) => {
    this.setState({
      modelDetail: item,
      isShowModelDetail: !this.state.isShowModelDetail,
    });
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

  onSearchData = (page = 1, search = this.state.search) => {
    this.props
      .actionSearchSeaNorm(
        search,
        page,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      )
      .then()
      .catch((err) => {
        toast.error("Không thể lấy được dữ liệu !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  };

  handelOnPress = (event) => {
    if (event.keyCode === 13) {
      this.onSearchData();
    } else {
      return;
    }
  };

  onClickDeleteCont = (item) => {
    this.props
      .actionDeleteSeaNorm(item?.Id)
      .then((res) => {
        const statusRes = checkStatusPromise(res);
        const { status, indexErr } = statusRes;
        if (status) {
          let pageNo = parseInt(this.props.pagination.pageNo);
          if (this.state.listPerPage.length === 1 && pageNo !== 1) {
            pageNo--;
          }
          this.onSearchData();
          toast.info("Xoá dữ liệu thành công !", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        } else {
          toast.error("Xoá dữ liệu thất bại !", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        }
      })
      .catch((error) => {
        return error;
      });
  };

  onClickDelete(item) {
    const transportFee = item.OceanFreights;
    const promises = transportFee.map((el) => {
      return this.props.actionDeleteSeaNorm(el.Id);
    });
    Promise.allSettled(promises)
      .then((res) => {
        const statusRes = checkStatusPromise(res);
        const { status, indexErr } = statusRes;
        if (status) {
          let pageNo = parseInt(this.props.pagination.pageNo);
          if (this.state.listPerPage.length === 1 && pageNo !== 1) {
            pageNo--;
          }
          this.onSearchData();
          toast.info("Xoá dữ liệu thành công !", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        } else {
          toast.error("Xoá dữ liệu thất bại !", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        }
      })
      .catch((error) => {
        return error;
      });
  }

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, "");
  };

  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, "");
  };

  onHandleSubmit(payload) {
    const payloadSubmit = convertDataSubmit(payload);
    const { modalStatus } = this.state;
    let promise = null;
    if (modalStatus === "create") {
      promise = payloadSubmit.map((el) => {
        return this.props.actionCreateSeaNorm(el).then((res) => {
          return res;
        });
      });
    } else {
      promise = payloadSubmit.map((el) => {
        return this.props.actionUpdateSeaNorm(el).then((res) => {
          return res;
        });
      });
    }
    Promise.allSettled(promise)
      .then((res) => {
        const statusRes = checkStatusPromise(res);
        const { status, errors } = statusRes;
        if (status) {
          this.onSearchData();
          if (payload.BTN_SAVE_AND_CONTINUE !== BTN_SAVE_AND_CONTINUE) {
            this.handleCloseModal();
          }
          toast.info("Cập nhật dữ liệu thành công !", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        } else {
          // this.handleCloseModal();
          const messErr =
            errors && errors[0] ? errors[0]?.response?.data?.message : null;
          if (messErr) {
            toast.error(messErr, {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS,
            });
          } else {
            toast.error("Cập nhật dữ liệu thất bại !", {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS,
            });
          }
        }
      })
      .catch();
  }

  onClickSetupFomular = () => {
    this.setState({
      isShowModalSetupFomular: !this.state.isShowModalSetupFomular,
    });
  };

  handleOpenModal(status, modalData) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalData: modalData,
    });
  }

  handleCloseModalSetupFomular() {
    this.setState({
      isShowModalSetupFomular: false,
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

  renderActions(item) {
    return (
      <React.Fragment>
        {}
        <Button
          className="button-action mr-1"
          onClick={() => this.onClickEdit(item)}
          color="warning"
        >
          {" "}
          <i className="fa fa-edit" aria-hidden="true"></i>{" "}
        </Button>

        <DeletePopConfirm
          onOk={() => this.onClickDelete(item)}
          onCancel={() => {}}
          button={{
            color: "danger",
          }}
          confirmTitle={"Thông báo"}
          okText={"Xóa"}
          cancelText={"Hủy"}
          okIcon={"fa fa-check"}
          cancelIcon={"fa fa-times"}
          className="button-action"
        />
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
            <DetailForm
              value={item}
              columsFomurlasProps={this.props.columnsFormulas}
            />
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

  renderSetupDialogFomular() {
    return (
      <div>
        <SetupDialogFomular
          isShowModal={this.state.isShowModalSetupFomular}
          screenName="SeaNormManagement"
          handleCloseModal={() => this.handleCloseModalSetupFomular()}
        />
      </div>
    );
  }

  normSettingButtonVisible() {
    let visible = false;
    const options = this.state.settingNorm || [];
    let normChangeOption =
      options && Array.isArray(options)
        ? options.find((option) => option.Name === "Norm_Change")
        : null;
    if (normChangeOption && normChangeOption.CurrentValue == 1) {
      visible = true;
    }
    return visible;
  }

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <HeaderCardTitleAndZoom title=" Quản lý cước vận tải biển" />
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                color="secondary"
                className="btn"
                disabled={this.props.loading}
                onClick={this.onClickSetup}
              >
                <i className="fa fa-cog" aria-hidden="true"></i> Cài đặt
              </Button>
            </div>
            {this.normSettingButtonVisible() ? (
              <div style={{ float: "right" }}>
                <Button
                  color="secondary"
                  className="btn"
                  disabled={this.props.loading}
                  onClick={this.onClickSetupFomular}
                >
                  <i className="fa fa-cogs" aria-hidden="true"></i> Cài đặt ĐM
                </Button>
              </div>
            ) : (
              ""
            )}
            <div style={{ float: "right" }}></div>
          </Col>
        </Row>
      </div>
    );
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

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName="SeaNormManagement"
          handleCloseModal={() => this.handleCloseModalSetup()}
        />
      </div>
    );
  }

  renderSearchAddForm() {
    let { listPerPage } = this.props;
    return (
      <Row>
        <Col style={{ justifyContent: "flex-end" }}>
          <InputGroup className={headerPaging}>
            <InputGroupAddon addonType="prepend" className="ml-2">
              <Button
                className="float-right"
                color="success"
                onClick={() => this.handleOpenModal("create")}
                disabled={
                  listPerPage !== undefined || listPerPage.length > 0
                    ? false
                    : true
                }
                style={{ marginBottom: 5 }}
              >
                <i className="fa fa-plus" /> Thêm mới
              </Button>
            </InputGroupAddon>
            <CustomizePaginationNew
              onChange={(page) => this.changePageData(page)}
              {...this.props.pagination}
            />{" "}
          </InputGroup>
        </Col>
      </Row>
    );
  }

  renderHeaderTable() {
    const { listContCategory, listCustomer, listRoute } = this.props;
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
                className={"modal-primary modal-lg"}
              >
                <ModalHeader toggle={() => this.handleOpenModal("create")}>
                  {this.state.modalStatus === "create"
                    ? TITLE_CREATE_FORM
                    : TITLE_EDIT_FORM}
                </ModalHeader>
                <ModalBody>
                  <MyForm
                    listContCategory={listContCategory}
                    listCustomer={listCustomer}
                    listRoute={listRoute}
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalData}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
                    columsFomurlasProps={this.props.columnsFormulas}
                    onClickDeleteCont={this.onClickDeleteCont}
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
    const search = {
      RouteId: data.Route?.Id || "",
    };
    this.setState({
      ...search,
    });
    const pageNo = 1;
    this.onSearchData(pageNo, search);
  };

  exportExel = () => {
    downloadExcel(
      `${SCREEN_NAME.OUT_SOURCE_TRANSPORT_COST_MANAGEMENT.key}TableData`,
      `${SCREEN_NAME.OUT_SOURCE_TRANSPORT_COST_MANAGEMENT.value}.xlsx`,
      "Data",
      this.props.displayColumnInfos,
      `Quản lý cước vận tải biển`,
      this.state.dataItems,
    );
  };

  onClickImportExcel = () => {
    return this.onClickOpenImportExcelModal();
  };

  onClickOpenImportExcelModal = () => {
    return Promise.all([
      this.props.getAllVehicles(),
      this.props.getAllCustomers(CUSTOMER_TYPE.FUEL_PROVIDER),
      this.props.getAllRouters,
    ]);
  };

  renderTableData() {
    const { loading } = this.props;
    const { listPerPage } = this.state;
    const filterEmptyData = filterDataArrayEmpty(listPerPage);
    const dataRender = mapDataWithUnitPriceValue(
      filterEmptyData,
      this.props.columns,
      this.props.columnsRenderSettingDialog,
    );
    const listRoute = normalizeToOptions(this.props.listRoute, "RouteName");
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.OUT_SOURCE_TRANSPORT_COST_MANAGEMENT.key}TableData`}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={dataRender.map((item, i) => {
            const transportFeeInfos = item?.OceanFreights[0] ?? [];
            const cont1 = transportFeeInfos.ContainerInfo
              ? transportFeeInfos.ContainerInfo.Abbr
              : "";
            return {
              ...item,
              ShippingLine: item.ShippingLine?.ShippingLine ?? "",
              CreatedBy: transportFeeInfos?.CreatedBy ?? "",
              ModifiedBy: transportFeeInfos?.ModifiedBy ?? "",
              STT:
                i +
                1 +
                this.props.pagination.pageSize *
                  (this.props.pagination.pageNo - 1),
              Customer: transportFeeInfos?.Customer?.CustomerName ?? "",
              Route: item?.Route?.RouteName ?? "",
              Car: transportFeeInfos.TractorTrailerInfo
                ? transportFeeInfos.TractorTrailerInfo.PrePlateNo +
                  "-" +
                  transportFeeInfos.TractorTrailerInfo.PlateNo
                : "",
              GoodType: item?.GoodsCategoryInfo?.GoodsCategoryName ?? "",
              UnitContType: cont1,
              Distance: transportFeeInfos.Formula
                ? parseFormulasStringToArray(
                    transportFeeInfos.Formula,
                    FIELD_NORM_DISTANCE,
                  ).join(",")
                : "",
              Length: transportFeeInfos.Formula
                ? parseFormulasStringToArray(
                    transportFeeInfos.Formula,
                    FIELD_NORM_LENGTH,
                  ).join(",")
                : "",
              WeightPerPackage: transportFeeInfos.Formula
                ? parseFormulasStringToArray(
                    transportFeeInfos.Formula,
                    FIELD_NORM_WEIGHT_PER_PACKAGE,
                  ).join(",")
                : "",
              Weight: transportFeeInfos.Formula
                ? parseFormulasStringToArray(
                    transportFeeInfos.Formula,
                    FIELD_NORM_WEIGHT,
                  ).join(",")
                : "",
              Height: transportFeeInfos.Formula
                ? parseFormulasStringToArray(
                    transportFeeInfos.Formula,
                    FIELD_NORM_HEIGHT,
                  ).join(",")
                : "",
              Width: transportFeeInfos.Formula
                ? parseFormulasStringToArray(
                    transportFeeInfos.Formula,
                    FIELD_NORM_WIDTH,
                  ).join(",")
                : "",
              MoocType: transportFeeInfos.SemiTrailerCategory
                ? transportFeeInfos.SemiTrailerCategory.SemiTrailerCategoryName
                : "",
              Port: transportFeeInfos.PortDepotInfo
                ? transportFeeInfos.PortDepotInfo.PortDepotName
                : "",
              IsLoadStandardOil:
                transportFeeInfos.IsLoad !== null &&
                transportFeeInfos.IsLoad !== undefined
                  ? transportFeeInfos.IsLoad === true
                    ? "Chở hàng"
                    : "Không hàng"
                  : null,
              actions: this.renderActions(item),
            };
          })}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.columns}
          className="max-content-carmanage tableScroll"
          loading={loading}
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          pagination={{
            // customizable: listPerPage.length === 0 || loading || this.props.pagination.totalPage === 1 ? true : false,
            customizable: true,
            total: this.props.pagination.totalRecord,
            current: this.props.pagination.pageNo,
            // onChange: (e) => this.changePageData(e)
          }}
          allowSelection
          filterBy={{
            Route: { options: listRoute, isNotMulti: true },
            onSearch: this.setSearchParamsAndSearch,
          }}
          columnsFixed={3}
        />
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        <Row>
          {this.renderShowAlert()}
          <Col>
            <Card>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderSearchAddForm()}
                {this.renderTableData()}
              </CardBody>
            </Card>
          </Col>
        </Row>
        {this.renderSetupDialog()}
        {this.renderSetupDialogFomular()}
        {this.renderHeaderTable()}
      </div>
    );
  }
}

function getVehicleOptions(originalVehicles) {
  const vehicleOptions = normalizeToOptions(originalVehicles, (item) =>
    combinePlateNo(item),
  );
  return vehicleOptions;
}

const mapStateToProps = (state) => ({
  ...state,
  listPerPage: state.seaNormManagementStore.listPerPage.map((item) => ({
    ...item,
    UnitPrice: formatNumberToReadableString(item.UnitPrice),
  })),
  listContCategory: state.seaNormManagementStore.listContCategory,
  listCustomer: state.customerStore.allCustomersByType,
  listRoute: state.seaNormManagementStore.listRoute,
  loading: state.seaNormManagementStore.loading,
  pagination: state.seaNormManagementStore.pagination,
  typeMessage: state.seaNormManagementStore.typeMessage,
  message: state.seaNormManagementStore.message,
  isShowMessage: state.seaNormManagementStore.isShowMessage,
  isCloseModal: state.seaNormManagementStore.isCloseModal,
  isSearch: state.seaNormManagementStore.isSearch,
  columns: state.setupDialogStore.displayColumns,
  columnsFormulas: state.setupDialogFormularStore.columns,
  flattedColumns: state.setupDialogFormularStore.flattedColumns,
  reload: state.setupDialogFormularStore.reload,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
  dataSettings: state.settingInfoStore.dataSettings,
  columnsRenderSettingDialog: state.setupDialogStore.columns,
  options: {
    customers: normalizeToOptions(
      state.customerStore?.allCustomersByType?.data ?? [],
      "CustomerName",
    ),
    vehicles: getVehicleOptions(state.vehicleInfoStore?.allData?.data ?? []),
    routes: normalizeToOptions(state.seaNormManagementStore?.listRoute ?? []),
  },
});

const mapDispatchToProps = (dispatch) => {
  return {
    getAllVehicles: () => dispatch(actionGetAllVehicles()),
    getAllCustomers: (payload) =>
      dispatch(actionGetAllCustomersByType(payload)),
    getAllRouters: (payload) => dispatch(actionGetAllRouters(payload)),
    actionGetSeaNormPerPage: (pageNo, pageSize) =>
      dispatch(actionGetSeaNormManagementPerPage(pageNo, pageSize)),
    actionCreateSeaNorm: (params) =>
      dispatch(actionCreateSeaNormManagement(params)),
    actionUpdateSeaNorm: (params) =>
      dispatch(actionUpdateSeaNormManagement(params)),
    actionDeleteSeaNorm: (id) => dispatch(actionDeleteSeaNormManagement(id)),
    actionGetRoutes: () => {
      dispatch(actionGetRoutes());
    },
    actionGetContCategory: () => {
      dispatch(actionGetContCategory());
    },
    actionGetCustomers: (type) => {
      dispatch(actionGetAllCustomersByType(type));
    },
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    actionSearchSeaNorm: (params, pageNo, pageSize) =>
      dispatch(actionSearchSeaNormManagement(params, pageNo, pageSize)),
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    fetchSetupDialogColumnsFormulas: (screenName) =>
      dispatch(fetchSetupDialogColumnsFormulas(screenName)),

    deleteSeaNormManagement: (id, payload) =>
      dispatch(actionCreateSeaNormManagement(id, payload)),
    updateSeaNormManagement: (payload) =>
      dispatch(actionUpdateSeaNormManagement(payload)),
    createSeaNormManagement: (payload) =>
      dispatch(actionCreateSeaNormManagement(payload)),

    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    getTransportCustomer: () => dispatch(actionGetTransportCustomer()),
    createSeaNormManagementV2: (payload) =>
      dispatch(actionCreateSeaNormManagementV2(payload)),
    getAllSettingInfo: () => dispatch(getAllSettingInfo()),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(SeaNormManagement);
