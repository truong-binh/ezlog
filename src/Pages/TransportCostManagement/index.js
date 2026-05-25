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
  actionGetAllVehicleCategory,
  actionGetCalculatingCategory,
  actionGetCars,
  actionGetGoodCategory,
  actionGetTruckingType,
  exportExcel,
  actionGetContCategory,
  getTypeRomooc,
  actionGetRoutes,
  updateShowAlert,
} from "actions";
import {
  getAllSettingInfo,
  getSettingInfoByGroupId,
} from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { fetchSetupDialogColumnsFormulas } from "actions/setupDialogFormularAction";
import { actionGetTransportCustomer } from "actions/transportCompanyInfo";
import {
  actionCreateContractTransportCost,
  actionCreateTransportCostV2,
  actionDeleteTransportCost,
  actionGetContractTransportCostPerPage,
  actionSearchContractTransportCost,
  actionSearchTransportCostExcel,
  actionSearchTransportCostHistory,
  actionUpdateContractTransportCost,
  getTransportFeePhase,
} from "actions/transportCost";
import { actionGetAllVehicles } from "actions/vehicleInfoManagementActions";
import { getAll } from "actions/warehouseInfo";
import { Tooltip } from "antd";
import { downloadExcelAll } from "commons/exportUtilsAll";
import filterNullValues from "commons/filterNullValus";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString } from "commons/MathUtils";
import { normalizeToOptions } from "commons/SelectUtils";
import {
  combinePlateNo,
  getModeSettings,
  isEmptyArray,
  isNullOrEmpty,
  parseFormulasStringToArray,
} from "commons/utils";
import {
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
import {
  headerPaging,
  styleWithCard,
  styleWithScrollTable,
} from "const/styleConstant.js";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { isEqual, pullAllBy } from "lodash";
import moment from "moment";
// import TransportFeePhase from 'Pages/TranportFeePhase';
import TranportFeePhase from "Pages/TranportFeePhase";
import readXlsxFile from "read-excel-file";
import { change } from "redux-form";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import { toastError, toastInfo } from "views/renderToast";
import SetupDialog from "views/SetupDialog";
import SetupDialogFomular from "views/SetupDialogFomular";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import FileUploaderButton from "./FIleUploaderButton";
import DetailForm from "./form/detail";
import DetailHistory from "./form/detailHistory";
import MyForm from "./form/form";
import { getModels } from "./importExcel";
import {
  checkStatusPromise,
  convertDataSubmit,
  filterDataArrayEmpty,
  mapDataWithUnitPriceValue,
} from "./utils";
import { InfoCircleOutlined, EditOutlined, PlusOutlined, SettingOutlined, CopyOutlined } from '@ant-design/icons';

import "react-toastify/dist/ReactToastify.css";

const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);

const TITLE_EDIT_FORM = "Cập nhật thông tin cước vận chuyển";
const TITLE_CREATE_FORM = "Thêm mới thông tin cước vận chuyển";
const TITLE_COPY_FORM = "Nhân bản thông tin cước vận chuyển";
const TITLE_CREATE_DETAIL = "Thông tin cước vận chuyển";
const COLUMN_REMOVE_EXCEL = [
  { ColumnName: "actions" },
  { ColumnName: "ModifiedBy" },
  { ColumnName: "CreatedBy" },
  { ColumnName: "TruckingType" },
  { ColumnName: "CalculatingCategoryId" },
  { ColumnName: "STT" },
  { ColumnName: "GoodsTakingDate" },
  { ColumnName: "Customer" },
];
const COST_COLUMN = [
  "20'DCRealTransportFeePrice",
  "20'DC,20'DCRealTransportFeePrice",
  "40'DCRealTransportFeePrice",
  "bulkRealTransportFeePrice",
  "packageRealTransportFeePrice",
  "20'DCContractTransportFeePrice",
  "20'DC,20'DCContractTransportFeePrice",
  "40'DCContractTransportFeePrice",
  "bulkContractTransportFeePrice",
  "packageContractTransportFeePrice",
];

class TransportCostManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      currentPage: 1,
      total: 10,
      isToggleDown: true,
      isShowModal: false,
      isShowModalState: false,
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
      isOpenDetailHistory: false,
      itemDetailHistory: {},
      search: {
        PhaseStartDate: moment().format("YYYY-MM-DD"),
      },
      customer: {},
    };

    this.table = React.createRef();
  }

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns("TransportCost")
      .then((res) => {
        this.onSearchData();
      })
      .catch((err) => {
        // console.log(err);
      });
    this.props.getAllSettingInfo();
    this.props.actionGetContCategory();
    this.props.actionGetCustomers(CUSTOMER_TYPE.CUSTOMER);
    this.props.actionGetRoutes();
    this.props.fetchSetupDialogColumnsFormulas("TransportCost");
    // this.props.getSettingInfoByGroupId(1);
    this.props.getAllVehicles();
    this.props.getTransportCustomer();

    ////
    this.props.getAllPortCategory();
    this.props.getTypeRomooc();
    this.props.actionGetGoodCategory();
    this.props.actionGetTruckingType();
    this.props.actionGetCars();
    this.props.actionGetCalculatingCategory();
    this.props.getAllVehicleCategory();
  }
  getGoodsCategory = () => {
    this.props.actionGetGoodCategory();
  };
  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.listPerPage !== nextProps.listPerPage) {
      this.setState({ listPerPage: nextProps.listPerPage });
      // if (this.props.isCloseModal) {
      //   this.handleCloseModal();
      // }
    }
    if (this.props.dataSettings !== nextProps.dataSettings) {
      if (nextProps.dataSettings) {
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
  }

  changePageData = (pageNo, pageSize) => {
    this.onSearchData(pageNo, this.state.search, pageSize);
  };

  onClickDetail = (item) => {
    this.setState({
      modelDetail: item,
      isShowModelDetail: !this.state.isShowModelDetail,
    });
  };

  onClickEdit(item, title) {
    this.setState({
      modalData:
        title === TITLE_EDIT_FORM
          ? item
          : { ...item, Phase: null, PhaseId: null },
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

  onSearchData = (page = 1, search = this.state.search, pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)) => {
    const params = {
      Page: search.Page,
      PageSize: search.PageSize,
      customerId: search.customerId || undefined,
      PhaseName: search?.PhaseName || undefined,
      RouteName: search.RouteName || undefined,
      GoodsCategoryName: search.GoodsCategoryName ?? undefined,
      PlateNo: search.PlateNo ?? undefined,
      PhaseStartDate: search.PhaseStartDate ?? undefined,
    };
    this.props
      .actionSearchTransportCost({
        ...params,
        page,
        PageSize: pageSize,
      })
      .then()
      .catch((err) => {
        toast.error("Không thể lấy được dữ liệu !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
    this.setState({ search: params });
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
        const { status } = statusRes;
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

  onHandleSubmit = (payload, saveAndContinue) => {
    // console.log('PAYLOAD1111', payload);
    const payloadSubmit = convertDataSubmit(payload)?.map((arr) =>
      filterNullValues(arr),
    );
    // console.log('PAYLOAD', payloadSubmit);
    const { title } = this.state;
    const { deleteIds } = payload;
    let promise = [];

    if (!isNullOrEmpty(deleteIds)) {
      deleteIds.forEach((id) => {
        promise.push(this.props.actionDeleteTransportCost(id));
      });
    }

    switch (title) {
      case TITLE_CREATE_FORM:
        promise = payloadSubmit.map((el) => {
          return this.props.actionCreateTransportCost(el).then((res) => {
            return res;
          });
        });
        break;
      case TITLE_EDIT_FORM:
        payloadSubmit.forEach((item) => {
          if (!isNullOrEmpty(item?.Id)) {
            promise.push(this.props.actionUpdateTransportCost(item));
          } else {
            const newItemCreate = { ...item };
            delete newItemCreate.Id;
            promise.push(this.props.actionCreateTransportCost(newItemCreate));
          }
        });
        break;
      case TITLE_COPY_FORM:
        payloadSubmit.forEach((item) => {
          const newItemCreate = { ...item };
          delete newItemCreate.Id;
          promise.push(this.props.actionCreateTransportCost(newItemCreate));
        });
        break;

      default:
        break;
    }

    Promise.allSettled(promise)
      .then((res) => {
        const statusRes = checkStatusPromise(res);
        const { status, errors } = statusRes;
        if (status) {
          this.onSearchData();
          toast.info("Cập nhật dữ liệu thành công !", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
          if (!saveAndContinue) {
            this.handleCloseModal();
          }
        } else {
          const messErr =
            errors && errors[0] ? errors[0]?.response?.data?.message : null;
          if (!saveAndContinue) {
            this.handleCloseModal();
          }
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
  handleOpenModalState(status, modalData) {
    this.setState({
      isShowModalState: !this.state.isShowModalState,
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

  onClickDetailHistory(item) {
    this.setState({
      isOpenDetailHistory: true,
      itemDetailHistory: item,
    });
  }

  handleCloseDetailHistory() {
    this.setState({
      isOpenDetailHistory: false,
    });
  }

  renderModalHistory() {
    return (
      <Row className="align-items-center">
        <Modal
          backdrop="static"
          isOpen={this.state.isOpenDetailHistory}
          toggle={() => this.handleCloseDetailHistory()}
          className={"modal-primary modal-lg"}
          style={{ maxWidth: "50%" }}
        >
          <ModalHeader toggle={() => this.handleCloseDetailHistory()}>
            Lịch sử
          </ModalHeader>
          <ModalBody>
            <DetailHistory itemDetailHistory={this.state.itemDetailHistory} />
          </ModalBody>
        </Modal>
      </Row>
    );
  }

  renderActions(item) {
    return (
      <React.Fragment>
        <div className="action-btn">
          <Tooltip title="Lịch sử giai đoạn">
          <Button
            className="button-action"
            onClick={() => this.onClickDetailHistory(item)}
          >
            <InfoCircleOutlined/>
          </Button>
        </Tooltip>
        <Tooltip title="Cập nhật cước vận chuyển">
          <Button
            className="button-action"
            onClick={() => this.onClickEdit(item, TITLE_EDIT_FORM)}
          >
            <EditOutlined/>
          </Button>
        </Tooltip>
        <Tooltip placement="leftTop" title="Nhân bản cước vận chuyển">
          <Button
            className="button-action"
            onClick={() => this.onClickEdit(item, TITLE_COPY_FORM)}
          >
            <CopyOutlined/>
          </Button>
        </Tooltip>
        <Tooltip title="Xóa cước vận chuyển">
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
              columnsFormulasProps={this.props.columnsFormulas}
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
          screenName="TransportCost"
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
          <Col className="d-flex" md="6" xs="6">
            <HearderCardTitleAndZoom title="Quản lý cước vận chuyển" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <InputGroupAddon addonType="prepend" className="float-right">
                <FileUploaderButton
                  onChangeFile={this.onChangeFile}
                  onClickRaiseButton={this.onClickImportExcel}
                  tooltip='Tải lên excel'
                />
              </InputGroupAddon>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExelALl();
                }}
              />
              {this.normSettingButtonVisible() && (
                <Tooltip title="Cài đặt DM">
                  <Button
                    className="second-btn"
                    disabled={this.props.loading}
                    onClick={this.onClickSetupFomular}
                  >
                    <SettingOutlined />
                  </Button>
                </Tooltip>
              )}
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
          screenName="TransportCost"
          handleCloseModal={() => this.handleCloseModalSetup()}
        />
      </div>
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
            {screenPhase ? (
              <Button
                className="float-left"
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
              className="float-right"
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
          </InputGroup>
        </Col>
      </Row>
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
              {...this.props.pagination} 
            />
          </InputGroup>
        </Col>
      </Row>
    )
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
                  {/* {this.state.modalStatus === 'create' ? TITLE_CREATE_FORM : TITLE_EDIT_FORM} */}
                </ModalHeader>
                <ModalBody>
                  <MyForm
                    TransportFeePhase={this.props.TransportFeePhase}
                    getTransportFeePhase={this.props.getTransportFeePhase}
                    PHASE_CATEGORY_ID_PROPS={PHASE_CATEGORY_ID.TRANSPORT_FEE}
                    getGoodsCategory={this.getGoodsCategory}
                    listContCategory={listContCategory}
                    listCustomer={listCustomer}
                    listRoute={listRoute}
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalData}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={this.onHandleSubmit}
                    columnsFormulasProps={this.props.columnsFormulas}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderModalState() {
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
            <TranportFeePhase
              PHASE_CATEGORY_ID_PROPS={PHASE_CATEGORY_ID.TRANSPORT_FEE}
            />
          </ModalBody>
        </Modal>
      </Row>
    );
  }

  setSearchParamsAndSearch = (data) => {
    const search = {
      ...this.state.search,
      customerId: data.Customer?.Id || "",
      PhaseName: data.Phase || "",
      RouteName: data.Route || "",
      GoodsCategoryName: data.GoodType ?? "",
      PlateNo: data.Car ?? "",
    };
    this.setState({
      search: { ...search },
      customer: data.Customer,
    });
    const pageNo = 1;
    this.onSearchData(pageNo, search);
  };

  // exportExel = async () => {
  //   downloadExcel(
  //     `${SCREEN_NAME.TRANSPORT_COST_MANAGEMENT.key}TableData`,
  //     `${SCREEN_NAME.TRANSPORT_COST_MANAGEMENT.value}.xlsx`,
  //     'Data',
  //     this.props.displayColumnInfos,
  //     `Quản lý cước vận chuyển`,
  //     this.state.dataItems
  //   );
  // };

  exportExelALl = async () => {
    try {
      this.setState({ disableExcel: true });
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
      const payload = { ...this.state.search, Page: 1, PageSize: 200 };
      const resultsAll = await GetAllDataDowload(
        payload,
        this.props?.actionSearchTransportCostExcel,
      );
      const data = this.mapData(resultsAll);
      let columRemoveExcel = COLUMN_REMOVE_EXCEL;
      COST_COLUMN.forEach((col) => {
        const isEmptyValue = data.every((item) => !item[col]);
        if (isEmptyValue) {
          columRemoveExcel.push({ ColumnName: col });
        }
      });
      if (this.state.search.customerId) {
        pullAllBy(newDisplayColumnInfos, columRemoveExcel, "ColumnName");
        this.props.exportExcel({
          data,
          displayColumnInfos: newDisplayColumnInfos,
          sheetName: `Quản lý cước vận chuyển`,
          title: `Quản lý cước vận chuyển`,
          companyInfo: this.state.dataItems,
          dear: {
            name: `Công ty ${this.state.customer?.CustomerName ?? ""}`,
          },
          footerSideTable: [
            {
              title:
                "* Ghi chú: chi phí phát sinh chạy vào Chủ Nhật (Trừ ngày lễ tết): ........ đồng sẽ được cộng thêm vào báo giá này",
              tableId: "footerTable",
            },
          ],
          // formulas: aggregations
        });
      } else {
        //đừng xóa nha a tuấn
        downloadExcelAll(
          this.mapData(resultsAll),
          `Quản lý cước vận chuyển.xlsx`,
          "Data",
          newDisplayColumnInfos,
          `Quản lý cước vận chuyển`,
          this.state.dataItems,
          `${SCREEN_NAME.TRANSPORT_COST_MANAGEMENT.key}TableData`,
        );
      }
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      this.toastError("Tạo file thất bại");
    }
    // downloadExcel(
    //   `${SCREEN_NAME.TRANSPORT_COST_MANAGEMENT.key}TableData`,
    //   `${SCREEN_NAME.TRANSPORT_COST_MANAGEMENT.value}.xlsx`,
    //   'Data',
    //   this.props.displayColumnInfos,
    //   `Quản lý cước vận chuyển`,
    //   this.state.dataItems
    // );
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
  mapData(listPerPage) {
    const filterEmptyData = filterDataArrayEmpty(listPerPage);

    const dataRender = mapDataWithUnitPriceValue(
      filterEmptyData,
      this.props.columns,
      this.props.columnsRenderSettingDialog,
    );
    return dataRender.map((item, i) => {
      const transportFeeInfos = item?.TransportFeeInfos[0] ?? [];
      const PhaseName = transportFeeInfos?.Phase?.PhaseName ?? "";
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
        Phase: transportFeeInfos?.Phase?.PhaseName,
        ApplicableDate: transportFeeInfos?.Phase?.StartDate
          ? moment(transportFeeInfos?.Phase?.StartDate).format("YYYY-MM-DD")
          : null,
        Route: item?.RouteInfo?.RouteName ?? "",
        CreatedBy: transportFeeInfos?.CreatedBy ?? "",
        ModifiedBy: transportFeeInfos?.ModifiedBy ?? "",
        Car: transportFeeInfos.TractorTrailerInfo
          ? transportFeeInfos.TractorTrailerInfo.PrePlateNo +
            "-" +
            transportFeeInfos.TractorTrailerInfo.PlateNo
          : "",
        CalculatingCategoryId: transportFeeInfos.CalculatingCategory?.Name,
        VehicleCategoryId: transportFeeInfos.VehicleCategory?.VehicleName,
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
        PhaseName,
        actions: this.renderActions(item),
      };
    });
  }

  shouldComponentUpdate(nextProps, nextState) {
    return !isEqual(nextProps, this.props) || !isEqual(nextState, this.state);
  }

  caculateColumms = () => {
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
    pullAllBy(newDisplayColumnInfos, COLUMN_REMOVE_EXCEL, "ColumnName");
    return newDisplayColumnInfos.length ?? 0;
  };

  getValueOptionSetting = (field) => {
    const result = this.props.dataItems.find(
      (setting) => setting.Name === field,
    )?.CurrentValue;
    return result;
  };

  renderTableData() {
    const { loading } = this.props;
    const { listPerPage } = this.state;

    // const filterEmptyData = filterDataArrayEmpty(listPerPage);

    // const dataRender = mapDataWithUnitPriceValue(
    //   filterEmptyData,
    //   this.props.columns,
    //   this.props.columnsRenderSettingDialog
    // );
    const listCustomer = normalizeToOptions(
      this.props.listCustomer.data,
      "CustomerName",
    );
    const colSpan = this.caculateColumms() / 2;
    const defaultVat = this.getValueOptionSetting("Defaut_VAT");
    const phoneNumber = this.getValueOptionSetting("Report_Company_Phone");
    const email = this.getValueOptionSetting("Report_Company_Email");
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.TRANSPORT_COST_MANAGEMENT.key}TableData`}
          hover
          bordered
          striped
          responsive
          default
          // groupBy={{
          //   columnIndex: 'PhaseName'
          // }}
          ref={this.table}
          dataSource={this.mapData(listPerPage)}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.columns}
          className={styleWithScrollTable("max-content-carmanage")}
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
            Route: "input",
            Customer: { options: listCustomer, isNotMulti: true },
            Phase: "input",
            Car: "input",
            GoodType: "input",
            onSearch: this.setSearchParamsAndSearch,
          }}
          columnsFixed={2}
        />
        <div id="footerTable" style={{ display: "none" }}>
          <table>
            <tbody>
              <tr>
                <td colSpan={colSpan} rowSpan={2}>
                  GIÁ TRÊN CHƯA BAO GỒM
                </td>
                <td colSpan={colSpan} rowSpan={2}>
                  GIÁ TRÊN ĐÃ BAO GỒM
                </td>
              </tr>
              <tr></tr>
              <tr>
                <td colSpan={colSpan}>- {`Thuế VAT ${defaultVat}%`}</td>
                <td colSpan={colSpan}>
                  - Phí vận tải từ địa chỉ kho đến cảng Hải Phòng
                </td>
              </tr>
              <tr>
                <td colSpan={colSpan}>
                  - Phí phát sinh cont tại cảng Lạch Huyện: .........../cont
                  (Chưa VAT)
                </td>
                <td colSpan={colSpan}>- Phí dịch vụ như bảng trên</td>
              </tr>
              <tr>
                <td colSpan={colSpan}>- Phí bốc xêp tại hai đầu kho hàng</td>
                <td colSpan={colSpan}>
                  - Khi giá xăng dầu tăng, giảm 8% thì giá vận tải sẽ tăng giảm
                  theo tỷ lệ quy đổi
                </td>
              </tr>
              <tr>
                <td colSpan={colSpan}>- Phí ra vào đường cấm</td>
                <td colSpan={colSpan}>
                  Báo giá này là một phần không thể tách rời theo Hợp đồng số
                  .............................. Đã ký ngày .................
                </td>
              </tr>
              <tr>
                <td colSpan={colSpan}>
                  - Phí chi trả hộ do bên thứ 3 phát hành trực tiếp cho quý công
                  ty
                </td>
                <td colSpan={colSpan} rowSpan={2}></td>
              </tr>
              <tr>
                <td colSpan={colSpan}>
                  <span>
                    - Phí lưu ca xe (....h tính từ thời điểm nhà máy yêu cầu xe
                    có mặt)
                  </span>{" "}
                  <br />
                  <span>- Phí lưu: ............ đ/ca xe</span>
                </td>
              </tr>
              <tr>
                <td colSpan={colSpan * 2} rowSpan={2}>
                  {`* Mọi thắc mắc xin liên hệ: ${phoneNumber ?? ""} ${email ?? ""}`}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        <Row>
          {this.renderShowAlert()}
          <Col>
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderSearchAddForm()}
                {this.renderTableData()}
                {this.renderPagination()}
              </CardBody>
            </Card>
          </Col>
        </Row>
        {this.renderSetupDialog()}
        {this.renderSetupDialogFomular()}
        {this.renderHeaderTable()}
        {this.renderModalHistory()}
        <table
          id={`${SCREEN_NAME.TRANSPORT_COST_MANAGEMENT.key}TableData visible-table-export`}
          style={{ display: "none" }}
        ></table>
        {this.renderModalState()}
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
  listPerPage: state.transportCostReducers.listPerPage.map((item) => ({
    ...item,
    UnitPrice: formatNumberToReadableString(item.UnitPrice),
  })),
  listContCategory: state.transportCostReducers.listContCategory,
  listCustomer: state.customerStore.allCustomersByType,
  listRoute: state.transportCostReducers.listRoute,
  loading: state.transportCostReducers.loading || state.customerStore.isLoading,
  pagination: state.transportCostReducers.pagination,
  typeMessage: state.transportCostReducers.typeMessage,
  message: state.transportCostReducers.message,
  isShowMessage: state.transportCostReducers.isShowMessage,
  isCloseModal: state.transportCostReducers.isCloseModal,
  isSearch: state.transportCostReducers.isSearch,
  TransportFeePhase: state.transportCostReducers.TransportFeePhase,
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
    routes: normalizeToOptions(state.transportCostReducers?.listRoute ?? []),
  },
  dataItems: state.settingInfoStore.dataItems,
  allSettingInfos: state.settingInfoStore.dataSettings,
});

const mapDispatchToProps = (dispatch) => {
  return {
    actionGetGoodCategory: () => dispatch(actionGetGoodCategory()),
    getTypeRomooc: () => dispatch(getTypeRomooc()),
    getAllPortCategory: () => dispatch(getAll()),

    actionGetTruckingType: () => dispatch(actionGetTruckingType()),
    actionGetCars: () => {
      dispatch(actionGetCars());
    },
    actionGetCalculatingCategory: () =>
      dispatch(actionGetCalculatingCategory()),
    getAllVehicleCategory: () => dispatch(actionGetAllVehicleCategory()),

    getAllVehicles: () => dispatch(actionGetAllVehicles()),
    getAllCustomers: (payload) =>
      dispatch(actionGetAllCustomersByType(payload)),
    getAllRouters: (payload) => dispatch(actionGetAllRouters(payload)),
    actionGetTransportCostPerPage: (pageNo, pageSize) =>
      dispatch(actionGetContractTransportCostPerPage(pageNo, pageSize)),
    actionCreateTransportCost: (params) =>
      dispatch(actionCreateContractTransportCost(params)),
    actionUpdateTransportCost: (params) =>
      dispatch(actionUpdateContractTransportCost(params)),
    actionDeleteTransportCost: (id) => dispatch(actionDeleteTransportCost(id)),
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
      dispatch(actionSearchContractTransportCost(params, pageNo, pageSize)),
    actionSearchTransportCostHistory: (params) =>
      dispatch(actionSearchTransportCostHistory(params)),
    actionSearchTransportCostExcel: (params) =>
      dispatch(actionSearchTransportCostExcel(params)),
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    fetchSetupDialogColumnsFormulas: (screenName) =>
      dispatch(fetchSetupDialogColumnsFormulas(screenName)),

    deleteTransportCostManagement: (id, payload) =>
      dispatch(actionCreateContractTransportCost(id, payload)),
    updateTransportCostManagement: (payload) =>
      dispatch(actionUpdateContractTransportCost(payload)),
    createTransportCostManagement: (payload) =>
      dispatch(actionCreateContractTransportCost(payload)),

    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    getTransportCustomer: () => dispatch(actionGetTransportCustomer()),
    createTransportCostManagementV2: (payload) =>
      dispatch(actionCreateTransportCostV2(payload)),
    getTransportFeePhase: (Id) => dispatch(getTransportFeePhase(Id)),
    getAllSettingInfo: () => dispatch(getAllSettingInfo()),
    change: (...params) => dispatch(change(...params)),
    exportExcel: (params) => dispatch(exportExcel(params)),
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(TransportCostManagement);
