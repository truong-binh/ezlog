import React from "react";
import { connect } from "react-redux";
import { toast } from "react-toastify";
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
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
} from "reactstrap";
import {
  actionGetAllCustomersByType,
  actionGetAllRouters,
  exportExcel,
  actionGetRoutes,
  actionGetContCategory,
  updateShowAlert,
} from "actions";
import {
  actionCreateOutSourceTransportCost,
  actionCreateOutSourceTransportCostV2,
  actionDeleteOutSourceTransportCost,
  actionGetOutSourceTransportCostPerPage,
  actionSearchOutSourceTransportCost,
  actionSearchOutSourceTransportCostAll,
  actionUpdateOutSourceTransportCost,
} from "actions/outSourceTransportCost";
import {
  getAllSettingInfo,
  getSettingInfoByGroupId,
} from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { fetchSetupDialogColumnsFormulas } from "actions/setupDialogFormularAction";
import { actionGetTransportCustomer } from "actions/transportCompanyInfo";
import { actionGetAllVehicles } from "actions/vehicleInfoManagementActions";
import { Tooltip } from "antd";
import { downloadExcel } from "commons/exportUtils";
import { downloadExcelAll } from "commons/exportUtilsAll";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
// import { OverlayWrapper } from "../../commons/ConditionalWrapper";
import { formatNumberToReadableString } from "commons/MathUtils";
import { normalizeToOptions } from "commons/SelectUtils";
import {
  combinePlateNo,
  getModeSettings,
  isEmptyArray,
  parseFormulasStringToArray,
} from "commons/utils";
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
  GROUP_SETTING_INFOS,
  PHASE_CATEGORY_ID,
  Phase_Mode,
  SCREEN_NAME,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import { headerPaging } from "const/styleConstant";
import moment from "moment";
import TransportFeePhase from "Pages/TranportFeePhase";
import readXlsxFile from "read-excel-file";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import { toastError, toastInfo } from "views/renderToast";
import SetupDialog from "views/SetupDialog";
import SetupDialogFomular from "views/SetupDialogFomular";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import FileUploaderButton from "./FIleUploaderButton";
import DetailForm from "./form/detail";
import MyForm from "./form/form";
import { getModels } from "./importExcel";
import OutSourceTable from "./OutSourceTable";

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
import { InfoCircleOutlined, EditOutlined, PlusOutlined, SettingOutlined, CopyOutlined } from '@ant-design/icons';

const TITLE_EDIT_FORM = "Cập nhật thông tin cước thuê ngoài";
const TITLE_CREATE_FORM = "Thêm mới thông tin cước thuê ngoài";
const TITLE_COPY_FORM = "Nhân bản thông tin cước thuê ngoài";
const TITLE_CREATE_DETAIL = "Thông tin cước thuê ngoài";
class OutSourceTransportCostManagement extends React.Component {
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
      search: {
        PhaseStartDate: moment().format("YYYY-MM-DD"),
      },
    };

    this.table = React.createRef();
  }

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns("OutSourceTransportCost")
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
    this.props.fetchSetupDialogColumnsFormulas("OutSourceTransportCost");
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

  changePageData = (pageNo, pageSize) => {
    const ps = pageSize || parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    this.onSearchData(pageNo, this.state.search, ps);
  };

  onClickDetail = (item) => {
    this.setState({
      modelDetail: item,
      isShowModelDetail: !this.state.isShowModelDetail,
    });
  };

  onClickEdit(item, title) {
    this.setState({
      modalData: item,
      isShowModal: true,
      modalStatus: "edit",
      title: title,
    });
  }

  onClickSetup = () => {
    this.setState({
      isShowModalSetup: !this.state.isShowModalSetup,
    });
  };

  changeValueSearch = (event) => {
    this.setState({ searchValue: event.target.value });
  };

  onSearchData = (page = 1, search = this.state.search, pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)) => {
    const params = {
      customerId: search?.customerId ?? null,
      PhaseName: search?.Phase,
      RouteName: search?.RouteName ?? null,
      GoodsCategoryName: search?.GoodsCategoryName ?? null,
      PlateNo: search?.PlateNo ?? null,
      PhaseStartDate: search.PhaseStartDate ?? null,
    };
    this.props
      .actionSearchTransportCost(
        params,
        page,
        pageSize,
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

  onClickDelete(item) {
    const transportFee = item.TransportFeeInfos;
    const promises = transportFee.map((el) => {
      return this.props.actionDeleteTransportCost(el.Id);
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

  onHandleSubmit = (payload) => {
    const payloadSubmit = convertDataSubmit(payload);
    const { title } = this.state;
    let promise = null;
    if (title === TITLE_EDIT_FORM) {
      promise = payloadSubmit.map((el) => {
        return this.props.actionUpdateTransportCost(el).then((res) => {
          return res;
        });
      });
    } else {
      promise = payloadSubmit.map((el) => {
        return this.props.actionCreateTransportCost(el).then((res) => {
          return res;
        });
      });
    }
    Promise.allSettled(promise)
      .then((res) => {
        // console.log('res', res);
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
          if (payload.BTN_SAVE_AND_CONTINUE !== BTN_SAVE_AND_CONTINUE) {
            this.handleCloseModal();
          }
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
  };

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
      title: TITLE_CREATE_FORM,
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
        <div className="action-btn">
        <Tooltip title="Cập nhật cước thuê ngoài">
          <Button
            className="button-action"
            onClick={() => this.onClickEdit(item, TITLE_EDIT_FORM)}
          >
            <EditOutlined/>
          </Button>
        </Tooltip>
        <Tooltip placement="leftTop" title="Nhân bản cước thuê ngoài">
          <Button
            className="button-action"
            onClick={() =>
              this.onClickEdit(
                { ...item, Phase: null, PhaseId: null },
                TITLE_COPY_FORM,
              )
            }
          >
            <CopyOutlined/>
          </Button>
        </Tooltip>
        <Tooltip title="Xóa cước cước thuê ngoài">
          <DeletePopConfirm
            onOk={() => this.onClickDelete(item)}
            onCancel={() => {}}
            confirmTitle={"Thông báo"}
            okText={"Xóa"}
            cancelText={"Hủy"}
            okIcon={"fa fa-check"}
            cancelIcon={"fa fa-times"}
            className="button-action"
          />
        </Tooltip>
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
          screenName="OutSourceTransportCost"
          handleCloseModal={() => this.handleCloseModalSetupFomular()}
        />
      </div>
    );
  }
  exportExelAll = async () => {
    try {
      this.setState({ disableExcel: true });
      const search = this.state.search;
      const params = {
        customerId: search.customerId ?? null,
        RouteName: search.RouteName ?? null,
        GoodsCategoryName: search.GoodsCategoryName ?? null,
        PlateNo: search.PlateNo ?? null,
        PhaseViewMode: search?.Phase ?? null,
        PhaseStartDate: search.PhaseStartDate ?? null,
      };
      const payload = { ...params, Page: 1, PageSize: 200 };
      const resultsAll = await GetAllDataDowload(
        payload,
        this.props?.actionSearchTransportCostAll,
      );

      // this.props.exportExcel({
      //   data: this.mapData(resultsAll),
      //   displayColumnInfos: this.props.columns,
      //   sheetName: `${SCREEN_NAME.OUT_SOURCE_TRANSPORT_COST_MANAGEMENT.value}`,
      //   title: `${SCREEN_NAME.OUT_SOURCE_TRANSPORT_COST_MANAGEMENT.value}`,
      //   companyInfo: this.state.dataItems
      //   // formulas: aggregations
      // });

      const newDisplayColumnInfos = [];
      this.props.columns.forEach((item) => {
        if (isEmptyArray(item.SysSettingGrids)) {
          newDisplayColumnInfos.push(item);
        } else {
          item.SysSettingGrids.forEach((it) => {
            newDisplayColumnInfos.push({
              ...it,
              label: `${it.label} (${item.label})`,
            });
          });
        }
      });

      downloadExcelAll(
        this.mapData(resultsAll),
        `${SCREEN_NAME.OUT_SOURCE_TRANSPORT_COST_MANAGEMENT.value}.xlsx`,
        "Data",
        newDisplayColumnInfos,
        `Quản lý cước vận chuyển`,
        this.state.dataItems,
        `${SCREEN_NAME.OUT_SOURCE_TRANSPORT_COST_MANAGEMENT.key}TableData`,
      );
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      this.toastError("Tạo file thất bại");
    }
  };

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
          <Col md="6" xs="6" style={{display: 'flex'}}>
            <span className="title_span"> Quản lý cước thuê ngoài</span>
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              {/* <FileUploaderButton
                onChangeFile={this.onChangeFile}
                onClickRaiseButton={this.onClickImportExcel}
                tooltip="Nhập từ excel"
              /> */}
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExelAll();
                }}
              />
              <Tooltip title="Cài đặt">
                <Button
                  className="second-btn"
                  disabled={this.props.loading}
                  onClick={this.onClickSetup}
                >
                  <SettingOutlined />
                </Button>
              </Tooltip>
            </div>
            {this.normSettingButtonVisible() && (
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
          screenName="OutSourceTransportCost"
          handleCloseModal={() => this.handleCloseModalSetup()}
        />
      </div>
    );
  }

  handleOpenModalState(status, modalData) {
    this.setState({
      isShowModalState: !this.state.isShowModalState,
    });
  }

  henderModalState() {
    return (
      <Row className="align-items-center">
        <Modal
          backdrop="static"
          isOpen={this.state.isShowModalState}
          toggle={() => this.handleOpenModalState("create")}
          className={"modal-primary modal-lg"}
        >
          <ModalHeader toggle={() => this.handleOpenModalState("create")}>
            Giai đoạn
          </ModalHeader>
          <ModalBody>
            <TransportFeePhase
              PHASE_CATEGORY_ID_PROPS={PHASE_CATEGORY_ID.OUTSIDE_RENTAL_FEES}
            />
          </ModalBody>
        </Modal>
      </Row>
    );
  }

  handleSearchPhaseStartDate = (value) => {
    const date = value?.target?.value ?? null;
    this.setState(
      {
        search: { ...this.state.search, PhaseStartDate: date },
      },
      () => {
        this.onSearchData();
      },
    );
  };

  renderSearchAddForm() {
    let { listPerPage } = this.props;
    const screenPhaseMode = getModeSettings(
      this.props.allSettingInfos,
      GROUP_SETTING_INFOS.Phase_Mode.GroupId,
      GROUP_SETTING_INFOS.Phase_Mode.Name,
    );
    const screenPhase = screenPhaseMode === Phase_Mode.Enable;
    return (
      <Row>
        <Col md="3" xs="3">
          <FormGroup style={{ display: "flex" }}>
            {/* <InputGroup> */}
            <InputGroupAddon className="searchTextIcon" addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"> Ngày áp dụng</i>
              </InputGroupText>
            </InputGroupAddon>
            <Input
              color="success"
              type="date"
              className="rounded-0"
              onChange={this.handleSearchPhaseStartDate}
              value={this.state.search.PhaseStartDate}
            ></Input>
          </FormGroup>
        </Col>
        <Col>
          <InputGroup className={headerPaging}>
            <InputGroupAddon addonType="prepend" className="ml-2">
              {screenPhase ? (
                <Button
                  className="float-right"
                  color="success"
                  onClick={() => this.handleOpenModalState("create")}
                  disabled={
                    listPerPage !== undefined || listPerPage.length > 0
                      ? false
                      : true
                  }
                >
                  <i className="fa fa-plus" /> Giai đoạn
                </Button>
              ) : null}
              <Button
                color="success"
                onClick={() => this.handleOpenModal("create")}
                disabled={
                  listPerPage !== undefined || listPerPage.length > 0
                    ? false
                    : true
                }
              >
                <i className="fa fa-plus" /> Thêm mới
              </Button>
            </InputGroupAddon>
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
                  {this.state.title}
                </ModalHeader>
                <ModalBody>
                  <MyForm
                    listContCategory={listContCategory}
                    listCustomer={listCustomer}
                    PHASE_CATEGORY_ID_PROPS={
                      PHASE_CATEGORY_ID.OUTSIDE_RENTAL_FEES
                    }
                    listRoute={listRoute}
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalData}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={this.onHandleSubmit}
                    columsFomurlasProps={this.props.columnsFormulas}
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
      ...this.state.search,
      customerId: data.Customer?.Id || "",
      Phase: data?.Phase || "",
      RouteName: data.Route || "",
      GoodsCategoryName: data.GoodType ?? "",
      PlateNo: data.Car ?? "",
    };
    this.setState({
      search: { ...search },
    });
    const pageNo = 1;
    this.onSearchData(pageNo, search);
  };

  exportExel = () => {
    // if(this.props.columns[this.props.columns.length - 3]){
    //   var realColumns = this.props.columns[this.props.columns.length - 3];
    //   realColumns.SysSettingGrids[0].UserId = 1;
    //   realColumns.SysSettingGrids[0].DisplayText = realColumns.SysSettingGrids[0].ColumnName ;
    //   realColumns.SysSettingGrids[0].LastIndex = false ;
    //   this.props.displayColumnInfos.splice(7, 0, realColumns.SysSettingGrids[0]);
    // }

    // if(this.props.columns[this.props.columns.length - 2]){
    //   var contractColumns = this.props.columns[this.props.columns.length - 2];
    //   contractColumns.SysSettingGrids[0].UserId = 1;
    //   contractColumns.SysSettingGrids[0].DisplayText = contractColumns.SysSettingGrids[0].ColumnName ;
    //   contractColumns.SysSettingGrids[0].LastIndex = false ;
    //   this.props.displayColumnInfos.splice(10, 0, contractColumns.SysSettingGrids[0]);
    // }
    downloadExcel(
      `${SCREEN_NAME.OUT_SOURCE_TRANSPORT_COST_MANAGEMENT.key}TableData`,
      `${SCREEN_NAME.OUT_SOURCE_TRANSPORT_COST_MANAGEMENT.value}.xlsx`,
      "Data",
      this.props.displayColumnInfos,
      `Quản lý cước vận chuyển`,
      this.state.dataItems,
    );
  };

  onClickImportExcel = () => {
    return this.onClickOpenImportExcelModal();
  };

  onChangeFile = (file) => {
    return this.onChangeUploadFile(file);
  };

  onClickOpenImportExcelModal = () => {
    return Promise.all([
      this.props.getAllVehicles(),
      this.props.getAllCustomers(CUSTOMER_TYPE.FUEL_PROVIDER),
      this.props.getAllRouters,
    ]);
  };

  onChangeUploadFile = (file) => {
    return new Promise((resolve, reject) => {
      this.setState({ isLoadingPromise: true });
      readXlsxFile(file).then((rows) => {
        this.handleImporExcel(rows);
      });
    });
  };

  handleImporExcel = (rows) => {
    const transportCostModels = getModels(rows, this.props.columns) ?? [];
    if (transportCostModels.length === 0) {
      this.toastError("Dữ liệu trống.");
    } else {
      this.props
        .createTransportCostManagementV2(transportCostModels)
        .then((res) => {
          this.toastSuccess("Nhập dữ liệu thành công!");
          this.onSearchData();
        })
        .catch((err) => {
          this.toastError("Không thể thêm dữ liệu!");
        });
    }
  };
  mapData = (data) => {
    const { listPerPage } = this.state;
    const filterEmptyData = filterDataArrayEmpty(data);

    const dataRender = mapDataWithUnitPriceValue(
      filterEmptyData,
      this.props.columns,
      this.props.columnsRenderSettingDialog,
    );
    // console.log(data, dataRender, listPerPage);

    const newData = dataRender.map((item, i) => {
      const transportFeeInfos = item?.TransportFeeInfos[0] ?? [];
      const cont1 =
        transportFeeInfos.ListTransportFeeContCategory &&
        transportFeeInfos.ListTransportFeeContCategory.length > 0
          ? transportFeeInfos.ListTransportFeeContCategory[0].Abbr
          : "";
      const cont2 =
        transportFeeInfos.ListTransportFeeContCategory &&
        transportFeeInfos.ListTransportFeeContCategory.length === 2
          ? " ," + transportFeeInfos.ListTransportFeeContCategory[1].Abbr
          : "";
      return {
        ...item,
        STT:
          i +
          1 +
          this.props.pagination.pageSize * (this.props.pagination.pageNo - 1),
        Customer: transportFeeInfos?.Customer?.CustomerName ?? "",
        CreatedBy: transportFeeInfos?.CreatedBy ?? "",
        ModifiedBy: transportFeeInfos?.ModifiedBy ?? "",
        Route: item?.RouteInfo?.RouteName ?? "",
        Phase: transportFeeInfos?.Phase?.PhaseName,
        ApplicableDate: transportFeeInfos.Phase?.StartDate
          ? moment(transportFeeInfos?.Phase?.StartDate).format("DD-MM-YYYY")
          : null,
        Car: transportFeeInfos.TractorTrailerInfo
          ? transportFeeInfos.TractorTrailerInfo.PrePlateNo +
            "-" +
            transportFeeInfos.TractorTrailerInfo.PlateNo
          : "",
        GoodType: item?.GoodsCategoryInfo?.GoodsCategoryName ?? "",
        UnitContType: cont1 + "" + cont2,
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
        Note:
          transportFeeInfos.Note !== null && transportFeeInfos.Note?.length > 50
            ? transportFeeInfos.Note.slice(0, 50) + " ..."
            : transportFeeInfos.Note,

        actions: this.renderActions(item),
        CalculatingCategoryId: transportFeeInfos.CalculatingCategory?.Name,
        VehicleCategoryId: transportFeeInfos.VehicleCategory?.VehicleName,
      };
    });
    return newData;
  };

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.changePageData(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.changePageData(page, pageSize)}
              {...this.props.pagination} 
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  render() {
    const listCustomer = normalizeToOptions(
      this.props.listCustomer.data,
      "CustomerName",
    );
    return (
      <div>
        <Row>
          {this.renderShowAlert()}
          <Col>
            <Card>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderSearchAddForm()}
                <OutSourceTable
                  id={`${SCREEN_NAME.OUT_SOURCE_TRANSPORT_COST_MANAGEMENT.key}TableData`}
                  hover
                  bordered
                  striped
                  responsive
                  ref={this.table}
                  mapData={this.mapData}
                  dataSource={this.state?.listPerPage || []}
                  pageSize={parseInt(
                    import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE,
                  )}
                  column={this.props.columns}
                  className="max-content-carmanage tableScroll"
                  loading={this.props?.loading}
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
                    onChange: (e) => this.changePageData(e),
                  }}
                  allowSelection
                  filterBy={{
                    Route: "input",
                    Customer: { options: listCustomer, isNotMulti: true },
                    Phase: "input",
                    Car: "input",
                    GoodType: "input",
                    onSearch: this.setSearchParamsAndSearch,
                  }}
                  columnsFixed={3}
                />
                {this.renderPagination()}
              </CardBody>
            </Card>
          </Col>
        </Row>
        {this.renderSetupDialog()}
        {this.renderSetupDialogFomular()}
        {this.renderHeaderTable()}
        {this.henderModalState()}
        <table
          id={`${SCREEN_NAME.OUT_SOURCE_TRANSPORT_COST_MANAGEMENT.key}TableData visible-table-export`}
          style={{ display: "none" }}
        ></table>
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
  listPerPage: state.outSourceTransportFeeStore.listPerPage.map((item) => ({
    ...item,
    UnitPrice: formatNumberToReadableString(item.UnitPrice),
  })),
  listContCategory: state.outSourceTransportFeeStore.listContCategory,
  listCustomer: state.customerStore.allCustomersByType,
  listRoute: state.outSourceTransportFeeStore.listRoute,
  loading:
    state.outSourceTransportFeeStore.loading || state.customerStore.isLoading,
  pagination: state.outSourceTransportFeeStore.pagination,
  typeMessage: state.outSourceTransportFeeStore.typeMessage,
  message: state.outSourceTransportFeeStore.message,
  isShowMessage: state.outSourceTransportFeeStore.isShowMessage,
  isCloseModal: state.outSourceTransportFeeStore.isCloseModal,
  isSearch: state.outSourceTransportFeeStore.isSearch,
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
    routes: normalizeToOptions(
      state.outSourceTransportFeeStore?.listRoute ?? [],
    ),
  },
  allSettingInfos: state.settingInfoStore.dataSettings,
});

const mapDispatchToProps = (dispatch) => {
  return {
    getAllVehicles: () => dispatch(actionGetAllVehicles()),
    getAllCustomers: (payload) =>
      dispatch(actionGetAllCustomersByType(payload)),
    getAllRouters: (payload) => dispatch(actionGetAllRouters(payload)),
    actionGetTransportCostPerPage: (pageNo, pageSize) =>
      dispatch(actionGetOutSourceTransportCostPerPage(pageNo, pageSize)),
    actionCreateTransportCost: (params) =>
      dispatch(actionCreateOutSourceTransportCost(params)),
    actionUpdateTransportCost: (params) =>
      dispatch(actionUpdateOutSourceTransportCost(params)),
    actionDeleteTransportCost: (id) =>
      dispatch(actionDeleteOutSourceTransportCost(id)),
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
    actionSearchTransportCost: (params, pageNo, pageSize) =>
      dispatch(actionSearchOutSourceTransportCost(params, pageNo, pageSize)),
    actionSearchTransportCostAll: (params, pageNo, pageSize) =>
      dispatch(actionSearchOutSourceTransportCostAll(params, pageNo, pageSize)),
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    fetchSetupDialogColumnsFormulas: (screenName) =>
      dispatch(fetchSetupDialogColumnsFormulas(screenName)),

    deleteTransportCostManagement: (id, payload) =>
      dispatch(actionCreateOutSourceTransportCost(id, payload)),
    updateTransportCostManagement: (payload) =>
      dispatch(actionUpdateOutSourceTransportCost(payload)),
    createTransportCostManagement: (payload) =>
      dispatch(actionCreateOutSourceTransportCost(payload)),
    exportExcel: (data) => dispatch(exportExcel(data)),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    getTransportCustomer: () => dispatch(actionGetTransportCustomer()),
    createTransportCostManagementV2: (payload) =>
      dispatch(actionCreateOutSourceTransportCostV2(payload)),
    getAllSettingInfo: () => dispatch(getAllSettingInfo()),
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(OutSourceTransportCostManagement);
