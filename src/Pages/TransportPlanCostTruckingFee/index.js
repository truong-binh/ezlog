import React from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import Select from "react-select";
import { toast } from "react-toastify";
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
  actionCreateRouters,
  actionCreateRealTransportCost,
  actionUpdateRealTransportCost,
  exportExcel,
  updateRouteAddress,
  updateShowAlert,
} from "actions";

import { getDataNormSetting } from "actions/norm/NormSetting";
import {
  actionCheckExistContractTransportFeeInfo,
  actionCheckExistExternalTransportFeeInfo,
  actionCreateOutSourceTransportCost,
  actionUpdateOutSourceTransportCost,
} from "actions/outSourceTransportCost";
import { getAllSettingInfo } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { fetchSetupDialogColumnsFormulas } from "actions/setupDialogFormularAction";
import {
  actionGetAllTruckingFee,
  actionSearchAbnormalByFieldTruckingFeeTruckingFee,
  actionSearchByFieldTruckingFeeAllNew,
  actionSearchByFieldTruckingFeeNew,
  actionUpdateAddingTruckingFee,
  actionUpdateEditableFee,
  actionUpdateTransportFeeAndExternalTransportFeeWithPhaseActive,
  updateLocksListEditTableTruckingFee,
  updateUnLocksListEditTableTruckingFee,
} from "actions/truckingfee";
import { Button as AntdBtn, message, Space, Tooltip, Typography } from "antd";
import Axios from "axios";
import { convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload.js";
import { numberOf } from "commons/MathUtils";
import {
  concatenateContCategory,
  convertMapToList,
} from "commons/NormFormulaUtils";
import { makeReselectState } from "commons/selectorUtils.js";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  checkStatusRejectPromise,
  getAddressCalculateNorm,
  getModeSettings,
  isEmptyArray,
  isNull,
  isNullOrEmpty,
  isTrue,
  onSearchByPagination,
  retrieveFormValues,
} from "commons/utils";
import {
  BACKGROUND_DISABLE_ACTIONS,
  CALCULATE_BY_TRANSPORT_COST,
  DRIVER_PLAN_HIGHLIGHT_COLORS,
  GROUP_SETTING_INFOS,
  INTERRUPT_API,
  IS_PRIMARY_COMPANY,
  LOCK_EDITABLE_TRANSPORT_PLAN_COST,
  OUT_SOURCE_TRANSPORT_FEE_KEY,
  OUT_SOURCE_TRANSPORT_FEE_SCREEN,
  SCREEN_NAME,
  TIME_SHOW_ALERT_MESS,
  TRANSPORT_FEE_KEY,
  TRANSPORT_FEE_SCREEN,
  TRUCKING_TYPE,
  TYPE_OF_EDIT_TRUCKING_FEE,
  UPDATE_NORM_VALUES_WITH_ROUTE,
} from "const/common";
import httpClient from "HttpClient";
import moment from "moment";
import { findTruckingPlanMerge } from "Pages/DriverPlan/utils.js";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import qs from "query-string";
import { change } from "redux-form";
import { OverlayWrapper } from "views/ConditionalWrapper";
import { CustomBtn } from "views/UtitButton/CustomBtn.js";

import { fieldFormRefreshNorm } from "./Form/confirmRefreshNorm.js";
import {
  convertSubmitDataCommons,
  getColumnsRequiredFomular,
  getPayloadCreateRoute,
  getRoutePointCalculateTransportFee,
  getRoutesHasFee,
  parseBodyByFomular,
} from "./Form/utils";
import { mapTableNotEditData, TableData } from "./tableData";
import { CloudUploadOutlined, LockOutlined, PrinterOutlined, SearchOutlined, SettingOutlined, UnlockOutlined, UploadOutlined } from '@ant-design/icons';

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./Form/react_dates_overrides.css";
import "./style.css";

const CustomAlert = React.lazy(() => import("views/CustomAlert"));
const CustomizePaginationNew = React.lazy(
  () => import("views/CustomizePaginationNew"),
);
const SetupDialog = React.lazy(() => import("views/SetupDialog"));
const HearderCardTitleAndZoom = React.lazy(
  () => import("containers/HeaderCardTitleAndZoom"),
);
const ConfirmRefreshNormForm = React.lazy(
  () => import("./Form/confirmRefreshNorm"),
);
const MyForm = React.lazy(() => import("./Form/updateCommonNorm"));

pdfMake.vfs = pdfFonts;
const SEARCH_MODE_VALUES = {
  CUSTOMER: 1,
  CAR: 2,
  CONSIGNMENT: 3,
  CONT: 4,
  BILL_BOOKING_NO: 5,
};
const SEARCH_MODES_DATE = [
  { value: 0, label: "Ngày điều xe" },
  { value: 4, label: "Ngày xe đi" },
  { value: 1, label: "Ngày xe đi (Sắp xếp theo chuyến kết hợp)" },
  { value: 3, label: "ngày xe đi (Sắp xếp theo Xe ngoài)" },
  { value: 2, label: "Ngày đóng/trả hàng" },
];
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

const TYPE_CREATE_FUNC = "create";
const TYPE_UPDATE_FUNC = "update";

class TransportPlanCostTruckingFee extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      isShowModal: false,
      truckingFee: [],
      isShowSetupModal: false,
      fromDate: moment(),
      toDate: moment(),
      value: "",
      isDisplaySearchField: true,
      currentPage: 1,
      searchField: {
        value: SEARCH_MODE_VALUES.CONSIGNMENT,
        label: "Mã lô",
        field: "ConsignmentCode",
      },
      truckingFeeLoading: false,
      loadingSubmitFetchNorm: false,
      routesForUpdateNorm: [],
      itemWillUpdate: {},
      isLoadingGetRouteExisted: false,
      focusedInput: null,
      valueSearch: {
        ConsignmentCode: "",
        LicencePlate: "",
        ContSerialNo: "",
        BillBookingNo: "",
        Customer: "",
      },
      isShowModalRefreshNorm: false,
      itemUpdateRefreshNorm: {},
      selectedDriverPLan: [],
      isMultiRefresh: false,
      AbnormalData: false,
      disableExcel: false,
      modeSearchDate: SEARCH_MODES_DATE[1],
      isShowUploadFileModal: false,
      isLoadingDownloadTemplate: false,
    };
    this.table = React.createRef();
    this.cancelToken = React.createRef();

    // this.throttle = throttle(this.handleChangeValueSearch, 10);
  }
  componentDidMount() {
    // this.onSearch(1);
    this.setDefaultUrlParams();
    this.props.getAllSettingInfo();
    this.props.getSetupDialogColumns(
      SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRUCKING_FEE.key,
    );

    //TODO: fetch norm props
    this.props.fetchSetupDialogColumnsFormulas(TRANSPORT_FEE_SCREEN);
    this.props.fetchSetupDialogColumnsFormulas(OUT_SOURCE_TRANSPORT_FEE_SCREEN);
    this.props.getDataNormSetting();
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

  setUrlParams(payload, pageNo) {
    const pathname = this.props.location.pathname;
    this.props.history.push({
      pathname: pathname,
      search:
        "?" + new URLSearchParams({ ...payload, page: pageNo }).toString(),
    });
  }

  setDefaultUrlParams() {
    // set default search params
    const search = this.props.location.search;
    const {
      value = "",
      page = 1,
      fromDate = moment().format("YYYY-MM-DD"),
      toDate = moment().format("YYYY-MM-DD"),
      searchField = SEARCH_MODE_VALUES.CONSIGNMENT,
    } = qs.parse(search);
    const field = SEARCH_MODES.find((item) => item.value == searchField);
    const LinkTransportPlanCostTruckingFee = localStorage.getItem(
      "LinkTransportPlanCostTruckingFee",
    );
    const defaultSearch = JSON.parse(LinkTransportPlanCostTruckingFee);
    localStorage.removeItem("LinkTransportPlanCostTruckingFee");
    this.setState(
      {
        value,
        fromDate: defaultSearch?.fromDate
          ? moment(defaultSearch?.fromDate)
          : moment(fromDate),
        toDate: defaultSearch?.fromDate
          ? moment(defaultSearch?.fromDate)
          : moment(toDate),
        searchField: field,
        valueSearch: {
          ...this.state.valueSearch,
          ConsignmentCode: defaultSearch?.ConsignmentCode
            ? defaultSearch.ConsignmentCode
            : null,
          DriverPlanCode: defaultSearch?.DriverPlanCode
            ? defaultSearch.DriverPlanCode
            : null,
        },
      },
      () => this.onSearch(page, undefined),
    );
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.truckingFee !== nextProps.truckingFee) {
      this.setState({
        truckingFee: nextProps.truckingFee,
      });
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

  componentWillUnmount() {
    this.setState({
      truckingFee: {
        ...this.state.truckingFee,
        data: [],
      },
    });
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

  onClickUploadFile = () => {
    this.setState({ isShowUploadFileModal: true });
  };

  handleCloseUploadFile = () => {
    this.setState({ isShowUploadFileModal: false });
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

  handleOpenModal() {
    this.setState({
      isShowModal: !this.state.isShowModal,
    });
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
          isShowModal={this.state.isShowSetupModal}
          screenName={SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRUCKING_FEE.key}
          handleCloseModal={this.handleCloseSetupModal}
        />
      </div>
    );
  }

  onClickDownloadFileTemplate() {
    this.setState({ isLoadingDownloadTemplate: true });
    httpClient
      .get("/TruckingFee/TruckingFee/ExportExcel", {
        params: {
          startDate: this.state.fromDate?.format("YYYY-MM-DD"),
          endDate: this.state.toDate?.format("YYYY-MM-DD"),
        },
        responseType: "blob",
      })
      .then((response) => {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute(
          "download",
          "QL_CVC" + "_" + moment().unix() + ".xlsx",
        ); //or any other extension
        document.body.appendChild(link);
        link.click();
        this.setState({ isLoadingDownloadTemplate: false });
      })
      .catch(() => {
        message.error("Có lỗi xảy ra. Vui lòng thử lại sau");
        this.setState({ isLoadingDownloadTemplate: false });
      });
  }

  handleImportFile = () => {
    document.getElementById("exFileInput").click();
  };

  handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) {
      message.warning("Chưa có file được chọn");
      return;
    }
    let formData = new FormData();
    formData.append("file", file);
    httpClient
      .post("/AddingTruckingFee/TruckingFee/ImportAndUpdateAddingFee", formData)
      .then(() => {
        message.success("Thành công!");
        this.handleCloseUploadFile();
        this.onSearch(1);
      })
      .catch((err) => {
        message.error("Có lỗi xảy ra. Vui lòng thử lại sau");
      });
  };

  renderUploadFileModal() {
    return (
      <Modal
        backdrop="static"
        isOpen={this.state.isShowUploadFileModal}
        toggle={() => this.handleCloseUploadFile()}
        className={"modal-primary modal-lg " + this.props.className}
      >
        <ModalHeader toggle={() => this.handleCloseUploadFile()}>
          Tải file lên
        </ModalHeader>
        <ModalBody>
          <Space direction="vertical">
            <Typography.Text italic type="danger">
              Vui lòng tải file Excel bên dưới để dùng cho dữ liệu Upload
            </Typography.Text>
            <Space>
              <AntdBtn
                loading={this.state.isLoadingDownloadTemplate}
                onClick={() => this.onClickDownloadFileTemplate()}
                type="primary"
                size="large"
              >
                Tải file Excel
              </AntdBtn>
              <AntdBtn
                type="primary"
                onClick={() => this.handleImportFile()}
                ghost
                size="large"
              >
                Upload file
              </AntdBtn>
            </Space>
          </Space>

          <input
            id="exFileInput"
            type="file"
            accept=".xlsx, .xls"
            style={{ display: "none" }}
            onChange={this.handleFileUpload}
          />
        </ModalBody>
      </Modal>
    );
  }

  renderFormUpdateCommonNormInfos(showLoader) {
    const { allSettingInfos } = this.props;
    const modeUpdateNormWithRoute = getModeSettings(
      allSettingInfos,
      GROUP_SETTING_INFOS.Store_Contrary_Trucking_Fee_By_Extension_Direction
        .GroupId,
      GROUP_SETTING_INFOS.Store_Contrary_Trucking_Fee_By_Extension_Direction
        .Name,
    );
    const isUpdateNormWithExtendsRoute =
      modeUpdateNormWithRoute === UPDATE_NORM_VALUES_WITH_ROUTE.EXTENDS;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal()}>
                  Cập nhật định mức - Thông tin chung
                </ModalHeader>
                <ModalBody>
                  <MyForm
                    defaultValue={this.state.itemWillUpdate}
                    normalizeRoutes={this.state.routesForUpdateNorm}
                    handleCloseModal={this.handleCloseModal}
                    onHandleSubmit={(payload) =>
                      this.onHandleSubmitUpdateNorm(payload)
                    }
                    loadingStatus={showLoader}
                    storeContraryTruckingFee={isUpdateNormWithExtendsRoute}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  exportExel = async () => {
    this.setState({ disableExcel: true });
    const pageNo = 1;
    const pageSize = 500;
    const params = this.payload(pageNo, pageSize);

    const aggregations = {
      StandardOilTotal: "sum",
      TravelAllowanceFeeTotal: "sum",
      RentedTruckingFeeTotal: "sum",
      TruckingFeeTotal: "sum",
      TruckingFeeContractTotal: "sum",
      ScaledOverallReceiveWeight: "sum",
      ScaledOverallDeliveryWeight: "sum",
      NetWeight: "sum",
      ReceiveWeight: "sum",
      DeliveryWeight: "sum",
      CostIncurred: "sum",
      OverTimePrice: "sum",
      OverTime: "sum",
      OverTimeFee: "sum",
      Distance: "sum",
      RentedTruckingFee: "sum",
      TruckingFee: "sum",
      TruckingFeeContract: "sum",
      StandardOil: "sum",
      TicketFee: "sum",
      MealAllowance: "sum",
      LawFee: "sum",
      TyreFee: "sum",
      OtherFee: "sum",
      TravelAllowance: "sum",
      LiftOnPayment: "sum",
      LiftOffPayment: "sum",
      LawPayment: "sum",
      IncurredPayment: "sum",
      OtherPayment: "sum",
      CustomerAdvance: "sum",
      TravelAllowanceWithoutOtherFee: "sum",
      AdditionalOil: "sum",
      RentedIncurredFee: "sum",
      DiscountMoney: "sum",
      LossWeight: "sum",
      CompanyPaidWeightLoss: "sum",
      DriverPaidWeightLoss: "sum",
      DriverPaidLoss: "sum",
      IncurredFee: "sum",
    };
    try {
      const resultsAll = await GetAllDataDowload(
        params,
        this.props?.searchByFieldTruckingFeeAll,
      );
      const tableDataValues = mapTableNotEditData(resultsAll);
      await this.props.exportExcel({
        data: tableDataValues,
        displayColumnInfos: this.props.displayColumns,
        sheetName: "THÔNG TIN CƯỚC VẬN CHUYỂN",
        title: "THÔNG TIN CƯỚC VẬN CHUYỂN",
        companyInfo: this.props.dataItems,
        formulas: aggregations,
        formatRow: [
          ...this.formatRow(),
          {
            condition: (record, i) =>
              findTruckingPlanMerge(record?.Id, tableDataValues),
            style: {
              backgroundColor: DRIVER_PLAN_HIGHLIGHT_COLORS.JOINING_DRIVER_PLAN,
              fontWeight: 500,
            },
          },
        ],
      });
      this.setState({ disableExcel: false });
    } catch (error) {
      console.log(error);
    }
  };
  formatRow = () => [
    {
      condition: (record, index) => true,
      style: {
        backgroundColor: "#ffffff",
      },
    },
    {
      condition: (record, i) =>
        !record.EditableTruckingFee && record.EditableTruckingFee !== null,
      style: {
        backgroundColor: BACKGROUND_DISABLE_ACTIONS,
        fontWeight: 500,
      },
    },
    {
      condition: (record) => !isNull(record?.JoiningTruckingPlanId),
      style: {
        backgroundColor: DRIVER_PLAN_HIGHLIGHT_COLORS.JOINING_DRIVER_PLAN,
        fontWeight: 500,
      },
    },

    {
      condition: (record, i) => {
        return record?.IsConfirmUpdatePlan === false;
      },
      style: {
        backgroundColor: DRIVER_PLAN_HIGHLIGHT_COLORS.CONFIRM_UPDATE_PLAN,
        fontWeight: 500,
      },
    },
  ];
  onClickMultiRefresh = () => {
    this.setState({
      isMultiRefresh: !this.state.isMultiRefresh,
      isShowModalRefreshNorm: !this.state.isShowModalRefreshNorm,
      itemUpdateRefreshNorm: null,
    });
  };

  onClickGetAll = () => {
    // const { fromDate, toDate, value, searchField } = this.state;
    // const startDate = fromDate?.format('YYYY-MM-DD');
    // const endDate = toDate?.format('YYYY-MM-DD');
    // const field = searchField?.field || '';
    // const params = {
    //   startDate,
    //   endDate,
    //   field,
    //   value
    // };
    // this.props.actionGetAllTruckingFee(params);
    const search = window.location.search;
    this.props.history.push(`/transport-plan-cost-normal${search}`);
  };

  checkEditableFieldWithAllActions = (item) => {
    const isEditableTruckingFee =
      item.EditableTruckingFee === LOCK_EDITABLE_TRANSPORT_PLAN_COST.Enable ||
      item.EditableTruckingFee === null;
    return isEditableTruckingFee;
  };

  multiNormUpdate() {
    //lấy data find với selectedDriverPLan và check xem nó có khóa hay k , nếu có và chưa khóa thì mới được cập nhật
    const truckingFee = this.state?.truckingFee?.data ?? [];
    const payload = truckingFee
      .filter((item) => {
        return (
          this.state.selectedDriverPLan.find((it) => it.Id === item.Id) &&
          this.checkEditableFieldWithAllActions(item)
        );
      })
      .map((item) => ({ Id: item.Id }));

    this.props
      .actionUpdateTransportFeeAndExternalTransportFeeWithPhaseActive(payload)
      .then((res) => {
        toast.info("Cập nhật định mức thành công !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
        this.onSearch(this.state.currentPage ?? 1);
      })
      .catch((er) => {
        toast.error("Cập nhật thất bại", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  }

  handleLocksListEditTableTruckingFee() {
    const payload = this.state.selectedDriverPLan.map((item) => ({
      Id: item.Id,
    }));
    this.props
      .updateLocksListEditTableTruckingFee(payload)
      .then((res) => {
        toast.info("Khóa nhiều thành công !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
        this.onSearch(this.state.currentPage ?? 1);
      })
      .catch((er) => {
        toast.error("Khóa nhiều thất bại", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  }
  handleUnLocksListEditTableTruckingFee = () => {
    const payload = this.state.selectedDriverPLan.map((item) => ({
      Id: item.Id,
    }));
    this.props
      .updateUnLocksListEditTableTruckingFee(payload)
      .then((res) => {
        toast.info("Đã mở khóa tất cả !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
        this.onSearch(this.state.currentPage ?? 1);
      })
      .catch((er) => {
        toast.error("Mở khóa tất cả thất bại", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  };

  renderCarHeader() {
    const search = window.location.search;
    return (
      <div>
        <Row>
          <Col md="5" xs="5">
            <HearderCardTitleAndZoom title="Quản lý cước vận chuyển" />
          </Col>
          <Col md="7" xs="7">
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <Button
                className="btn-primary"
                type="button"
                onClick={() => this.onSearchAbnormal(1)}
              >
                <SearchOutlined/> Kiểm tra cước
              </Button>

              <Tooltip title="Cập nhật ĐM">
                <Button
                className="second-btn"
                disabled={
                  !this.state.selectedDriverPLan ||
                  !this.state.selectedDriverPLan.length
                }
                onClick={(event) => {
                  this.multiNormUpdate();
                }}
              >
                <PrinterOutlined/>
              </Button>
              </Tooltip>
              <Tooltip title="Khóa nhiều">
                <Button
                className="second-btn"
                disabled={
                  !this.state.selectedDriverPLan ||
                  !this.state.selectedDriverPLan.length
                }
                onClick={(event) => {
                  this.handleLocksListEditTableTruckingFee();
                }}
              >
                <LockOutlined/>
              </Button>
              </Tooltip>
              <Tooltip title="Mở khóa tất cả">
                <Button
                color="warning"
                className="second-btn text-white"
                disabled={
                  !this.state.selectedDriverPLan ||
                  !this.state.selectedDriverPLan.length
                }
                onClick={(event) => {
                  this.handleUnLocksListEditTableTruckingFee();
                }}
              >
                <UnlockOutlined/>
              </Button>
              </Tooltip>
              {/* <Tooltip title="Upload file">
                <Button
                className="second-btn"
                onClick={this.onClickUploadFile}
              >
                <CloudUploadOutlined/>
              </Button>
              </Tooltip> */}
              {/* <Link to={`/management/transport-plan-cost-trucking-fee-normal${search}`} target="_blank">
                <Button className="btn">
                  <i className="fas fa-list"></i> 1 trang
                </Button>
              </Link> */}

              {/* <Button color="secondary" className="btn" onClick={() => this.exportExel()}>
                <i className="fa fa-file-excel text-success" aria-hidden="true"></i> Excel
              </Button> */}
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExel();
                }}
              />

              <Tooltip title="Cài đặt">
                <Button
                color="secondary"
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

  payload(pageNo, pageSize) {
    if (pageNo) {
      this.setState({
        currentPage: pageNo,
      });
    }
    this.setState({
      AbnormalData: false,
    });
    const page = pageNo || this.state.currentPage;
    const { fromDate, toDate, valueSearch } = this.state;
    const startDate = fromDate?.format("YYYY-MM-DD");
    const endDate = toDate?.format("YYYY-MM-DD");
    const ModeDate = getValue(this.state.modeSearchDate);
    const params = {
      ...valueSearch,
      startDate,
      endDate,
      Page: page,
      PageSize: pageSize,
      ModeDate,
    };
    // const payload = this.getSearchPayload();
    this.setUrlParams(params, pageNo);
    return params;
  }
  onSearch = (pageNo, pageSize = 50) => {
    const params = this.payload(pageNo, pageSize);
    if (this.cancelToken.current) {
      this.cancelToken.current.cancel(INTERRUPT_API);
    }
    this.cancelToken.current = Axios.CancelToken.source();
    this.props
      .searchByFieldTruckingFee(params, this.cancelToken.current)
      .then()
      .catch((err) => {
        console.log(err);
      });
  };

  onSearchPagination = (pageNo, pageSize = 50) => {
    const params = this.payload(pageNo, pageSize);
    return this.props.searchByFieldTruckingFee(params);
  };

  onChangePage = (e) => {
    onSearchByPagination(
      e,
      this.props.pagination.pageNo,
      this.onSearchPagination,
    );
  };

  setValueSearchAndSearch = (data) => {
    this.setState(
      {
        valueSearch: {
          ...this.state.valueSearch,
          ConsignmentCode: data.ConsignmentCode || "",
          DriverPlanCode: data.DriverPlanCode || "",
          // LicencePlate: data.LicencePlate || '',
          LicencePlate: getValue(data.LicencePlate?.[0] ?? {}) || "",

          ContSerialNo: data.ContSerialNo || "",
          BillBookingNo: data.BillBookingNo || "",
          Customer: data.Customer || "",
          StartingPoint: data.StartingPoint || "",
          Destination: data.Destination || "",
          DepartureDate: data.DepartureDate || "",
          TransportCompany: data.TransportCompany || "",
          VehicleName: data.VehicleName || "",
          ContAbbr: data.ContCategory || "",
          CalculatingCategory: data.CalculatingCategory || "",
          Note: data.Note || "",
          DestinationTxt: data.DestinationTxt || "",
          GoodType: data.ConsignmentGoodsType || "",
        },
      },
      () => {
        this.onSearch(1);
      },
    );
  };

  onSearchAbnormal = (page = 1, pageSize = 1000000) => {
    this.setState({
      AbnormalData: true,
    });
    const payload = this.getSearchPayload();
    return this.props.searchAbnormalByFieldTruckingFee(
      payload.fromDate,
      payload.toDate,
      page,
      pageSize,
    );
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

  checkExistRoute(obj) {
    const { startingPointValue, destinationValue } = obj;
    if (getValue(startingPointValue) && getValue(destinationValue)) {
      return httpClient.get(
        `RouteInfo/getByStartAndEnd?startingPointId=${getValue(startingPointValue)}&destinationId=${getValue(
          destinationValue,
        )}&truckingPlanId=&isMatching=true`,
      );
    }
  }

  convertSubmitDataOutSourceTransportFee(
    payload,
    dataCommons,
    point,
    routeId,
    isOutSourceFee,
  ) {
    const UnitPrice = convertToNumber(payload.RentedBulkUnitPrice);
    const results = {
      UnitPrice: UnitPrice ?? 0,
      ContractUnitPrice: 0,
      RealTransportFeePrice: UnitPrice ?? 0,
      ContractTransportFeePrice: 0,
      TransportFeeTypeId: 0,
      ...dataCommons,
      RouteId: routeId?.Id ?? null,
      StartingPointId: point?.startingPointValue ?? null,
      DestinationId: point?.destinationValue ?? null,
      RouteNameForCreateRoute: dataCommons?.RouteCreateWithTransportFee ?? null,
      CustomerId: isOutSourceFee
        ? (payload.TransportCompanyId ?? null)
        : (dataCommons.customerId ?? null),
      DepartureDate: payload?.DepartureDateOutTransportFee,
      PhaseId: getValue(payload?.PhaseIdOutTransportFee),
    };
    return results;
  }

  convertSubmitDataTransportFee(payload, dataCommons, point, routeId) {
    const UnitPrice = convertToNumber(payload.RealTransportFeePrice);
    const ContractUnitPrice = convertToNumber(
      payload.ContractTransportFeePrice,
    );
    const results = {
      UnitPrice: UnitPrice ?? 0,
      ContractUnitPrice: ContractUnitPrice ?? 0,
      RealTransportFeePrice: UnitPrice ?? 0,
      ContractTransportFeePrice: ContractUnitPrice ?? 0,
      TransportFeeTypeId: 0,
      ...dataCommons,
      RouteId: routeId?.Id ?? null,
      StartingPointId: point?.startingPointValue ?? null,
      DestinationId: point?.destinationValue ?? null,
      RouteNameForCreateRoute: dataCommons?.RouteCreateWithTransportFee ?? null,
      DepartureDate: payload?.DepartureDateTransportFee,
      PhaseId: getValue(payload?.PhaseIdTransportFee),
    };
    return results;
  }

  returnValueRouteExisted(res) {
    const routesExisted = res?.data?.data ?? null;
    const hasExistRoute = routesExisted ? true : false;
    return { hasExistRoute: hasExistRoute, routesExisted: routesExisted };
  }

  onHandleSubmitUpdateNorm = async (payload) => {
    // TODO: get point id check existed route
    const pointForCalculateTransportFee =
      getRoutePointCalculateTransportFee(payload);
    // TODO: check existed route
    const getExistedRouteWithTransportFee = await this.checkExistRoute(
      pointForCalculateTransportFee,
    );
    const hasRouteWithTransportFee = this.returnValueRouteExisted(
      getExistedRouteWithTransportFee,
    );
    // TODO: get setting required formula
    const settingFieldTransportFee = getColumnsRequiredFomular(
      this.props.settingFields[TRANSPORT_FEE_SCREEN].flattedColumns,
    );
    const settingFieldOutSourceFee = getColumnsRequiredFomular(
      this.props.settingFields[OUT_SOURCE_TRANSPORT_FEE_SCREEN].flattedColumns,
    );
    // TODO: convert data commons for norm
    const data = convertSubmitDataCommons(
      payload,
      hasRouteWithTransportFee.hasExistRoute,
    );

    //TODO: convert data follow by norm setting
    const normDataTransportFee = parseBodyByFomular(
      settingFieldTransportFee,
      data,
    );
    const normDataOutSourceFee = parseBodyByFomular(
      settingFieldOutSourceFee,
      data,
    );

    const convertDataTransportFee = this.convertSubmitDataTransportFee(
      payload,
      {
        ...normDataTransportFee,
        StoreContraryTruckingFee: payload?.StoreContraryTruckingFee,
      },
      pointForCalculateTransportFee,
      hasRouteWithTransportFee.routesExisted,
      false,
    );

    const convertDataOutSourceFee = this.convertSubmitDataOutSourceTransportFee(
      payload,
      {
        ...normDataOutSourceFee,
        StoreContraryTruckingFee: payload?.StoreContraryTruckingFee,
      },
      pointForCalculateTransportFee,
      hasRouteWithTransportFee.routesExisted,
      true,
    );

    this.processingUpdateNormCommons(
      payload,
      convertDataTransportFee,
      convertDataOutSourceFee,
      hasRouteWithTransportFee.hasExistRoute,
    );
  };

  getExistedNormValue = async (payload, transportCosts, outSourceFee) => {
    // TODO: check has norm value in item
    // const getDataNorm = await this.checkExistNormValue(this.state.itemWillUpdate, payload);
    const getDataNorm2 = await this.checkExistNormValueV2(
      transportCosts,
      outSourceFee,
    );
    const itemExistedTransportFee =
      getDataNorm2 && getDataNorm2[0]
        ? getDataNorm2[0]?.value?.value?.data?.data
        : null;
    const itemExistedOutTransportCost =
      getDataNorm2 && getDataNorm2[1]
        ? getDataNorm2[1]?.value?.value?.data?.data
        : null;
    const isExistedTransportFee = itemExistedTransportFee ? true : false;
    const isExistedOutTransportCost = itemExistedOutTransportCost
      ? true
      : false;
    const results = {
      itemExistedTransportFee: itemExistedTransportFee,
      itemExistedOutTransportCost: itemExistedOutTransportCost,
      isExistedTransportFee: isExistedTransportFee,
      isExistedOutTransportCost: isExistedOutTransportCost,
    };
    return results;
  };

  processingUpdateNormCommons = async (
    payload,
    convertDataTransportFee,
    convertDataOutSourceFee,
    hasRouteWithTransportFee,
  ) => {
    let promiseActions = null;
    // TODO: check ton tai tuyen duong them dia chi mo rong
    if (
      !hasRouteWithTransportFee &&
      (payload.SelectedTransportFee || payload.SelectedOutSourceTransportFee)
    ) {
      const payloadCreateForTransportFee = getPayloadCreateRoute(
        convertDataTransportFee,
      );
      const routeCreatedWithTransportFee = await this.props.createRouters(
        payloadCreateForTransportFee,
      );
      const routeIdWithTransportFee =
        routeCreatedWithTransportFee?.value?.data?.data?.Id ?? null;
      if (payload.SelectedOutSourceTransportFee) {
        convertDataOutSourceFee.RouteId = routeIdWithTransportFee;
      }
      if (payload.SelectedTransportFee) {
        convertDataTransportFee.RouteId = routeIdWithTransportFee;
      }
    }

    promiseActions = this.findPropFuncCreateUpdateNorm(
      payload,
      convertDataTransportFee,
      convertDataOutSourceFee,
    );

    const promiseAlls = [promiseActions];
    // const promiseAlls = [promiseActions, promiseUpdateRelatedAddress];
    Promise.all(promiseAlls)
      .then((res) => {
        this.handleCloseModal();
        this.onSearch(this.state.currentPage ?? 1);
        toast.info("Cập nhật định mức thành công !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      })
      .catch((err) => {
        toast.error("Cập nhật thất bại", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  };

  //   getDataSubmitRelatedAddress(payload, convertDataTravelFee) {
  //     const routesRoot = this.state.itemWillUpdate.ListAddingFee;
  //     const routeIndexFormValue = payload.RouteName.index;
  //     const routesFormValue = payload.RouteName;
  //     const routesRootForSubmit = routesRoot[routeIndexFormValue];
  //     const fields = ['StartingPointId', 'DestinationId'];
  //     const obj = ['StartingPoint', 'Destination'];
  //     let payloads = [];
  //     let promise = null;
  //     fields.forEach((el, i) => {
  //       const objectInIndex = obj[i];
  //       const payload = {
  //         ...routesRootForSubmit[objectInIndex],
  //         Id: routesRootForSubmit[el],
  //         Address: routesRootForSubmit[objectInIndex]?.Address ?? '',
  //         RelatedAddressId: getValue(convertDataTravelFee[el]),
  //         RelatedAddress: this.getAddressNamePayload(routesRootForSubmit, routesFormValue, obj[i])
  //       };
  //       payloads.push(payload);
  //     });
  //     promise = payloads.map((el) => {
  //       return this.props.updateRouteAddress(el);
  //     });
  //     return promise;
  //   }

  getAddressNamePayload(routes, routesFormData, obj) {
    if (getValue(routesFormData[obj])) {
      return routesFormData[obj]?.Address ?? "";
    } else if (routes[obj]?.RelatedAddressId) {
      return routes[obj]?.RelatedAddress ?? "";
    } else {
      return routes[obj]?.Address ?? "";
    }
  }

  getItemWillUpdate(formValue, resItem) {
    const isExist = resItem.Id ? true : false;
    if (!isExist) {
      return formValue;
    } else {
      return {
        ...formValue,
        Id: resItem.Id,
        DestinationId: resItem?.DestinationId ?? formValue?.DestinationId,
        StartingPointId: resItem?.StartingPointId ?? formValue?.StartingPointId,
      };
    }
  }

  findTypePropsFunc(normId) {
    const isExist = normId ? true : false;
    if (!isExist) {
      return TYPE_CREATE_FUNC;
    } else {
      return TYPE_UPDATE_FUNC;
    }
  }

  findPropsFuncs(isCreateFunction, createFunc, updateFunc, formData, selected) {
    if (!selected) {
      return null;
    } else {
      if (!isCreateFunction) {
        return createFunc(formData);
      } else {
        return updateFunc(formData);
      }
    }
  }

  findPropFuncCreateUpdateNorm = async (
    selected,
    transportCosts,
    outSourceFee,
  ) => {
    transportCosts.CalculatingCategoryId = selected.CalculatingCategoryId;
    outSourceFee.CalculatingCategoryId = selected.CalculatingCategoryId;
    const existedNormValue = await this.getExistedNormValue(
      selected,
      transportCosts,
      outSourceFee,
    );
    let actionPromise = [];

    // TODO: covert Data submit props func by type
    const itemWillUpdateTransportCosts = this.getItemWillUpdate(
      transportCosts,
      existedNormValue?.itemExistedTransportFee ?? {},
    );
    const itemWillUpdateOutSourceTransportCosts = this.getItemWillUpdate(
      outSourceFee,
      existedNormValue?.itemExistedOutTransportCost ?? {},
    );

    // TODO: get type props funcs
    // const typePropsFuncTransportCosts = this.findTypePropsFunc(truckingFeeId);
    // const typePropsFuncOutSourceTransportCosts = this.findTypePropsFunc(outSourceTruckingFeeId);
    // const typePropsFuncTransportCostsIsCreate = typePropsFuncTransportCosts === TYPE_CREATE_FUNC;
    // const typePropsFuncOutSourceTransportCostsIsCreate = typePropsFuncOutSourceTransportCosts === TYPE_CREATE_FUNC;

    // TODO:  define action props
    const transportFeeFuncCreate = this.props.actionCreateTransportCost;
    const transportFeeFuncUpdate = this.props.actionUpdateTransportCost;
    const outSourceFeeFuncCreate =
      this.props.actionCreateOutSourceTransportCost;
    const outSourceFeeFuncUpdate =
      this.props.actionUpdateOutSourceTransportCost;

    // TODO: find props with type
    const transportFeeFunc = this.findPropsFuncs(
      existedNormValue.isExistedTransportFee,
      transportFeeFuncCreate,
      transportFeeFuncUpdate,
      itemWillUpdateTransportCosts,
      selected.SelectedTransportFee,
    );

    const outSourceFeeFunc = this.findPropsFuncs(
      existedNormValue.isExistedOutTransportCost,
      outSourceFeeFuncCreate,
      outSourceFeeFuncUpdate,
      itemWillUpdateOutSourceTransportCosts,
      selected.SelectedOutSourceTransportFee,
    );
    // TODO: get props by change value checkbox selected form
    if (
      selected.SelectedTransportFee &&
      selected.SelectedOutSourceTransportFee
    ) {
      actionPromise = [transportFeeFunc, outSourceFeeFunc];
    } else {
      if (selected.SelectedTransportFee) {
        actionPromise = [transportFeeFunc];
      } else {
        actionPromise = [outSourceFeeFunc];
      }
    }

    return actionPromise;
  };

  // checkExistNormValue(item, payload) {
  //   // TODO: update routes by form change
  //   let itemUpdated = { ...item };
  //   const routeSelected = item.ListAddingFee[payload.indexRouteSelected];
  //   const payloadTransportFee = this.convertDataCalculateNorm({ ...item, ListAddingFee: [routeSelected] });
  //   return Promise.allSettled([
  //     this.calculatingTruckingFee(payloadTransportFee, itemUpdated, true),
  //     this.calculatingOutSourceTruckingFee(payloadTransportFee, itemUpdated, true)
  //   ]);
  // }

  checkExistNormValueV2(transportCosts, outSourceFee) {
    return Promise.allSettled([
      this.props.actionCheckExistContractTransportFeeInfo(transportCosts),
      this.props.actionCheckExistExternalTransportFeeInfo(outSourceFee),
    ]);
  }

  isUpdateTyreFee = (fee) => {
    if (isNullOrEmpty(fee)) return true;
    if (!isNullOrEmpty(fee)) {
      if (fee === 0) {
        return true;
      } else {
        return false;
      }
    }
  };

  submitDataRefetchNorm(
    payload,
    itemUpdateRefreshNorm = this.state.itemUpdateRefreshNorm,
  ) {
    const { routes } = payload;
    // let results = routes.map((el) => {
    //   return this.props.updateAddingTruckingFee(el);
    // });
    let statusRes = [];
    const results = routes
      .reduce((prevPromise, currentRoute, currentIndex) => {
        const tyreFee = currentRoute?.TypeFee ?? 0;
        return prevPromise.then((res) => {
          const payloadRefreshNorm = {
            ...currentRoute,
            AdditionalOil:
              itemUpdateRefreshNorm.ListAddingFee[currentIndex].AdditionalOil,
            TyreFee: this.isUpdateTyreFee(
              itemUpdateRefreshNorm.ListAddingFee[currentIndex].TyreFee,
            )
              ? tyreFee
              : itemUpdateRefreshNorm.ListAddingFee[currentIndex].TyreFee,
            ChangesType: TYPE_OF_EDIT_TRUCKING_FEE.FROM_REFRESH_NORM,
          };
          return this.props.updateAddingTruckingFee(payloadRefreshNorm);
        });
      }, Promise.resolve())
      .then((resultResponse) => {
        statusRes.push(resultResponse?.value?.data?.status);
        const isSuccess = !checkStatusRejectPromise(statusRes);
        if (isSuccess) {
          this.setState({ loadingSubmitFetchNorm: false });
          toast.info("Cập nhật định mức thành công !", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
          this.onSearch(this.state.currentPage ?? 1);
        } else {
          this.setState({ loadingSubmitFetchNorm: false });
          toast.error("Cập nhật thất bại", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        }
        this.setState({ truckingFeeLoading: false });
      });
  }

  submitDataRefetchMultiNorm(
    payload,
    itemUpdateRefreshNorm = this.state.itemUpdateRefreshNorm,
  ) {
    const { routes } = payload;
    // let results = routes.map((el) => {
    //   return this.props.updateAddingTruckingFee(el);
    // });
    // let statusRes = [];
    const results = routes.reduce((prevPromise, currentRoute, currentIndex) => {
      return prevPromise.then((res) => {
        return this.props.updateAddingTruckingFee({
          ...currentRoute,
          AdditionalOil:
            itemUpdateRefreshNorm.ListAddingFee[currentIndex].AdditionalOil,
          ChangesType: TYPE_OF_EDIT_TRUCKING_FEE.FROM_REFRESH_NORM,
        });
      });
    }, Promise.resolve());
    // .then((resultResponse) => {
    //   statusRes.push(resultResponse?.value?.data?.status);
    //   const isSuccess = !checkStatusRejectPromise(statusRes);
    //   if (isSuccess) {
    //     this.setState({ loadingSubmitFetchNorm: false });
    //     this.onSearch(this.state.currentPage ?? 1);
    //     toast.info('Cập nhật định mức thành công !', {
    //       position: toast.POSITION.TOP_CENTER,
    //       autoClose: TIME_SHOW_ALERT_MESS
    //     });
    //   } else {
    //     this.setState({ loadingSubmitFetchNorm: false });
    //     toast.error('Cập nhật thất bại', {
    //       position: toast.POSITION.TOP_CENTER,
    //       autoClose: TIME_SHOW_ALERT_MESS
    //     });
    //   }
    //   this.setState({ truckingFeeLoading: false });
    // });
  }

  refetchNorm = (payload) => {
    const { itemUpdateRefreshNorm, selectedDriverPLan } = this.state;
    const params = itemUpdateRefreshNorm
      ? this.convertDataCalculateNorm(itemUpdateRefreshNorm)
      : selectedDriverPLan.map((item) => this.convertDataCalculateNorm(item));
    // Debounce processing for wait = 300ms START
    clearTimeout(this.timeout);
    this.timeout = setTimeout(() => {
      if (Array.isArray(params)) {
        this.trackingMultiNorm(params, selectedDriverPLan, payload);
      } else {
        this.trackingNorm(params, itemUpdateRefreshNorm, payload);
      }
    }, 1000);
  };

  onClickRefreshNorm = (item) => {
    this.setState({
      isShowModalRefreshNorm: !this.state.isShowModalRefreshNorm,
      itemUpdateRefreshNorm: item,
    });
  };

  openModalRefreshNorm() {
    this.setState({
      isShowModalRefreshNorm: !this.state.isShowModalRefreshNorm,
    });
  }

  closeModalRefreshNorm = () => {
    this.setState({ isShowModalRefreshNorm: false });
  };

  calculateNorm(item) {
    const params = this.convertDataCalculateNorm(item);
    // Debounce processing for wait = 300ms START
    clearTimeout(this.timeout);
    this.timeout = setTimeout(() => {
      this.trackingNorm(params, item);
    }, 1000);
    // Debounce processing for wait = 300ms END
  }

  trackingNorm = async (params, item, payload) => {
    // let promiseAll = [];
    let itemUpdated = { ...item };
    if (isTrue(payload.SelectedTransportFee)) {
      await this.calculatingTruckingFee(params, itemUpdated);
    }
    if (isTrue(payload.SelectedOutSourceTransportFee)) {
      await this.calculatingOutSourceTruckingFee(params, itemUpdated);
    }
    // Promise.allSettled(promiseAll)
    //   .then((res) => {})
    //   .catch((err) => {
    //     // do something
    //   })
    //   .finally(() => {
    this.setState({ loadingSubmitFetchNorm: true });
    clearTimeout(this.timeout);
    this.timeout = setTimeout(() => {
      this.submitDataRefetchNorm(params);
    }, 1000);
    this.closeModalRefreshNorm();
    // });
  };

  trackingMultiNorm = async (allParams, selectedDriverPLan, payload) => {
    await Promise.allSettled(
      allParams.map(async (params, index) => {
        const transportCompanyId =
          selectedDriverPLan[index].TransportCompany?.Id ?? null;
        const isOuterVehicle = transportCompanyId !== IS_PRIMARY_COMPANY;
        const field = isOuterVehicle
          ? fieldFormRefreshNorm.multiOuterCarForm
          : fieldFormRefreshNorm.multiInternalCarForm;
        const { SelectedTransportFee, SelectedOutSourceTransportFee } = field;
        let itemUpdated = { ...selectedDriverPLan[index] };
        if (isTrue(payload[SelectedTransportFee])) {
          await this.calculatingTruckingFee(params, itemUpdated);
        }
        if (isTrue(payload[SelectedOutSourceTransportFee])) {
          await this.calculatingOutSourceTruckingFee(params, itemUpdated);
        }
        // return Promise.resolve(params);
        return params;
      }),
    )
      .then((res) => {
        const payloads = res.map((item) => item.value);

        const routeOrigin = selectedDriverPLan?.reduce(
          (arr, plan) => [...arr, ...plan.ListAddingFee],
          [],
        );
        const routesPayload = payloads.reduce(
          (arr, plan) => [...arr, ...plan.routes],
          [],
        );

        let statusRes = [];
        const results = routesPayload
          .reduce((prevPromise, currentRoute, currentIndex) => {
            return prevPromise.then((res) => {
              return this.props.updateAddingTruckingFee({
                ...currentRoute,
                AdditionalOil: routeOrigin[currentIndex].AdditionalOil,
                ChangesType: TYPE_OF_EDIT_TRUCKING_FEE.FROM_REFRESH_NORM,
              });
            });
          }, Promise.resolve())
          .then((resultResponse) => {
            this.setState({
              truckingFeeLoading: false,
              isLoadingGetRouteExisted: false,
              loadingSubmitFetchNorm: false,
            });
            clearTimeout(this.timeout);
            this.closeModalRefreshNorm();
            // this.timeout = setTimeout(() => {
            this.onSearch();
            // }, 1000);
            statusRes.push(resultResponse?.value?.data?.status);
            const isSuccess = !checkStatusRejectPromise(statusRes);
            if (isSuccess) {
              toast.info("Cập nhật định mức thành công !", {
                position: toast.POSITION.TOP_CENTER,
                autoClose: TIME_SHOW_ALERT_MESS,
              });
            } else {
              toast.error("Cập nhật thất bại", {
                position: toast.POSITION.TOP_CENTER,
                autoClose: TIME_SHOW_ALERT_MESS,
              });
            }
          });
      })
      .finally(() => {});
  };

  // isFirstRoute: check có phải tuyến đầu tiên trong chuyến (index = 0), sử dụng để tính ĐM đối với 1 số KH
  createInputParams(route, params, type, isFirstRoute, isOutSourceFee) {
    // //TODO: check has RelatedAddressId to fetch norm
    const address = getAddressCalculateNorm(route, type);
    const startingPointId = address.startingPoint;
    const destinationId = address.destinationPoint;
    // const startingPointId = getValue(route.StartingPointId);
    // const destinationId = getValue(route.DestinationId);
    const isLoad = !!route.IsLoad;
    const distance = route.Distance;
    const {
      weight = 0,
      weightPerPackage = 0,
      length = 0,
      width = 0,
      height = 0,
    } = params;
    const inputParams = {
      ...params,
      startingPointId,
      destinationId,
      isLoad,
      distance,
      weight: isLoad ? weight : 0,
      weightPerPackage: isLoad ? weightPerPackage : 0,
      length: isLoad ? length : 0,
      width: isLoad ? width : 0,
      height: isLoad ? height : 0,
      calculatingNormFirstRoute: isFirstRoute,
      customerId: isOutSourceFee
        ? (params.transportCompanyId ?? null)
        : (params.customerId ?? null),
      routeIndex: route?.routeIndex,
      routeDefault: params.routes,
    };

    delete inputParams["routes"];
    return inputParams;
  }

  //TODO: Add outsource transport fee 18/10/2021 Chinhnv
  calculatingOutSourceTruckingFee(params, item, isCreate) {
    const { routes } = params;
    const calFunction = this.props.functions[OUT_SOURCE_TRANSPORT_FEE_KEY];
    const settingField =
      this.props.settingFields[OUT_SOURCE_TRANSPORT_FEE_SCREEN].flattedColumns;
    return Promise.allSettled(
      routes.map((route, index) => {
        const inputParams = this.createInputParams(
          { ...route, routeIndex: index },
          params,
          CALCULATE_BY_TRANSPORT_COST,
          !index,
          true,
        );
        // const convertedInputParams = convertMapToList(inputParams);
        return calFunction
          ? calFunction(inputParams)(httpClient, {
              convertMapToList,
              settingField,
              TRUCKING_TYPE,
            }).then((res) => {
              Object.keys(res).forEach((field) => {
                route[field] = res[field];
                if (isCreate) {
                  this.props.change(
                    "updateCommonsNormInfos",
                    "OutSourceTruckingFeeNormId",
                    res.ItemNormId,
                  );
                }
              });
              return route;
            })
          : Promise.resolve(route);
      }),
    ).finally((res) => {
      const currentRoutes = routes.map((route) => {
        const newRoute = {
          ...route,
        };
        const TRUCKING_FEE_FIELDS = [
          "RentedBulkUnitPrice",
          "RentedTruckingFee",
        ];
        TRUCKING_FEE_FIELDS.forEach((field) => {
          newRoute[field] = route[field];
        });
        return newRoute;
      });
      item.ListAddingFee = currentRoutes;
      this.setState({ outSourceTruckingFeeLoading: false });
    });
  }

  calculatingTruckingFee(params, item, isCreate) {
    const { routes } = params;
    const calFunction = this.props.functions[TRANSPORT_FEE_KEY];
    const settingField =
      this.props.settingFields[TRANSPORT_FEE_SCREEN].flattedColumns;
    return Promise.allSettled(
      routes.map((route, index) => {
        const inputParams = this.createInputParams(
          { ...route, routeIndex: index },
          params,
          CALCULATE_BY_TRANSPORT_COST,
          !index,
        );
        // const convertedInputParams = convertMapToList(inputParams);
        return calFunction
          ? calFunction(inputParams)(httpClient, {
              convertMapToList,
              settingField,
              TRUCKING_TYPE,
            }).then((res) => {
              Object.keys(res).forEach((field) => {
                route[field] = res[field];
                if (isCreate) {
                  this.props.change(
                    "updateCommonsNormInfos",
                    "TruckingFeeNormId",
                    res.ItemNormId,
                  );
                }
              });
              return route;
            })
          : Promise.resolve(route);
      }),
    ).finally((res) => {
      const currentRoutes = routes.map((route) => {
        const newRoute = {
          ...route,
        };
        const TRUCKING_FEE_FIELDS = [
          "RealTransportFeePrice",
          "ContractTransportFeePrice",
          "TruckingFee",
          "TruckingFeeContract",
        ];
        TRUCKING_FEE_FIELDS.forEach((field) => {
          newRoute[field] = route[field];
        });
        const DiscountMoney = item?.Consignment?.Customer?.DiscountMoney;
        newRoute.DiscountMoney = DiscountMoney;
        newRoute.TruckingFee = DiscountMoney
          ? newRoute.TruckingFee - DiscountMoney
          : newRoute.TruckingFee;
        return newRoute;
      });
      item.ListAddingFee = currentRoutes;
      params.routes = currentRoutes;
      this.setState({ truckingFeeLoading: false });
    });
  }

  getRelatedAddressRoute(routes) {
    if (!routes || isEmptyArray(routes)) return [];
    const results = routes.map((el, i) => {
      return {
        ...el,
        StartingPointRelatedAddressId:
          el?.StartingPoint?.RelatedAddressId ?? null,
        DestinationRelatedAddressId: el?.Destination?.RelatedAddressId ?? null,
      };
    });
    return results;
  }

  convertDataCalculateNorm(item) {
    const nextRoutes = this.getRelatedAddressRoute(item.ListAddingFee);
    const nextTractorTrailerId = item?.TractorTrailerId;
    const nextVehicleCategoryId =
      item?.TractorTrailer?.VehicleCategoryId ?? null;
    const nextTransportCompanyId = item?.TransportCompanyId;
    const nextCalculatingCategoryId = item?.CalculatingCategoryId;
    const contCategory1 = item?.ContSerialNo1?.ContCategoryId ?? null;
    const contCategory2 = item?.ContSerialNo2?.ContCategoryId ?? null;
    const fullContCategoryId1 = item?.FullContCategoryId1 ?? null;
    const fullContCategoryId2 = item?.FullContCategoryId2 ?? null;

    const contCategoryUnit1 = item?.ContSerialNo1?.ContCategory?.UnitId ?? null;
    const contCategoryUnit2 = item?.ContSerialNo2?.ContCategory?.UnitId ?? null;
    // const nextConsignmentId = item?.ConsignmentId;
    const nextDeliveryWeight = numberOf(item.DeliveryWeight);
    const nextReceiveWeight = numberOf(item.ReceiveWeight);
    const nextWeight = item.IsDeliveryWeightCalculating
      ? nextDeliveryWeight
      : nextReceiveWeight;
    const nextSemiTrailerCategoryId = getValue(
      item.TransformedSemiTrailerCategoryId,
    );
    const nextIsGoodConsolidation = item?.TractorFilter;
    const nextCalculateByWeight = item?.CalculateByWeight;
    const selectedConsignment = item?.Consignment;
    const GoodsCategoryId =
      selectedConsignment && selectedConsignment.GoodsCategoryId
        ? selectedConsignment.GoodsCategoryId
        : null;
    const truckingTypeId = selectedConsignment
      ? selectedConsignment.TruckingTypeId
      : null;
    const customerId =
      selectedConsignment &&
      selectedConsignment.Customer &&
      selectedConsignment.Customer.Id
        ? selectedConsignment.Customer.Id
        : null;
    const length = selectedConsignment ? selectedConsignment.Length : 0;
    const width = selectedConsignment ? selectedConsignment.Width : 0;
    const height = selectedConsignment ? selectedConsignment.Height : 0;
    const packageQuantity = numberOf(item?.PackageQuantity);
    const weightPerPackage =
      packageQuantity === 0 ? 0 : nextWeight / packageQuantity;
    const isDeliveryWeightCalculating = item?.IsDeliveryWeightCalculating;
    // TODO: 2021/06/02 Chinhnv check mooc type category
    const nextMoocTypeCategoryId =
      item?.TransformedSemiTrailerCategoryId ?? null;

    this.setState({ truckingFeeLoading: true });

    const totalDistance = nextRoutes?.reduce(
      (distance, route) => distance + (route.Distance ?? 0),
      0,
    );

    // điểm bắt đầu chuyến
    const TruckingPlanStartingPointId = nextRoutes[0]?.StartingPointId;
    // điểm kết thúc chuyến
    const lastRouteIndex = nextRoutes?.length ? nextRoutes.length - 1 : 0;
    const TruckingPlanDestinationPointId =
      nextRoutes[lastRouteIndex]?.DestinationId;
    const EditableTruckingFee = !!item?.EditableTruckingFee;
    const params = {
      routes: nextRoutes,
      truckingTypeId,
      contCategory: concatenateContCategory(
        contCategory1 ?? fullContCategoryId1,
        contCategory2 ?? fullContCategoryId2,
      ),
      contCategoryId1: contCategory1 ?? fullContCategoryId1,
      contCategoryId2: contCategory2 ?? fullContCategoryId2,
      contUnitId1: contCategoryUnit1,
      contUnitId2: contCategoryUnit2,
      goodsCategoryId: GoodsCategoryId,
      tractorTrailerId: nextTractorTrailerId,
      customerId,
      deliveryWeight: nextDeliveryWeight,
      receiveWeight: nextReceiveWeight,
      weight: nextWeight,
      weightPerPackage,
      isDeliveryWeightCalculating,
      moocId: nextMoocTypeCategoryId
        ? nextMoocTypeCategoryId
        : nextSemiTrailerCategoryId,
      packageQuantity,
      length,
      width,
      height,
      isGoodConsolidation: nextIsGoodConsolidation,
      calculateByWeight: nextCalculateByWeight,
      totalDistance,
      TruckingPlanStartingPointId,
      TruckingPlanDestinationPointId,
      transportCompanyId: nextTransportCompanyId,
      editableTruckingFee: EditableTruckingFee,
      vehicleCategoryId: nextVehicleCategoryId,
      calculatingCategoryId: nextCalculatingCategoryId,
      joiningTruckingPlanId: item?.JoiningTruckingPlanId,
      consignmentGoodsTypeId:
        selectedConsignment?.ConsignmentGoodsTypeId ?? null,
      DepartureDate: item?.DepartureDate ?? null,
    };
    return params;
  }

  lockActions = (payload) => {
    let request = null;
    if (payload.EditableTruckingFee || payload.EditableTruckingFee === null) {
      request = 0;
    } else {
      request = 1;
    }
    // const payloadSubmit = preSubmitTransportPlanCost({
    //   ...payload,
    //   EditableTruckingFee: request,
    //   ScreenSetting: this.props.originalSettings
    // });
    // this.props.actionUpdateEditableFee(payload.Id, request);
    this.props
      .actionUpdateEditableFee(payload.Id, request)
      .then((res) => {
        this.onSearch(1);
        toast.info("Cập nhật thành công", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      })
      .catch((err) => {
        toast.error("Cập nhật thất bại", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  };

  updateCommonNormInfo = (payload) => {
    const initRoutes = getRoutesHasFee(payload?.ListAddingFee ?? []);
    const normalizeRoutes = normalizeToOptions(initRoutes, "routeName");
    this.setState({
      isShowModal: !this.state.isShowModal,
      routesForUpdateNorm: normalizeRoutes,
      itemWillUpdate: payload,
    });
  };

  renderModelRefreshNorm() {
    return (
      <Modal
        isOpen={this.state.isShowModalRefreshNorm}
        className={"modal-primary modal-lg " + this.props.className}
        toggle={() => this.openModalRefreshNorm()}
      >
        <ModalHeader>Lựa chọn cập nhật định mức</ModalHeader>
        <ModalBody>
          <ConfirmRefreshNormForm
            defaultValues={this.state.itemUpdateRefreshNorm}
            confirmRefreshNorm={this.refetchNorm}
            handleCloseModal={this.closeModalRefreshNorm}
          />
        </ModalBody>
      </Modal>
    );
  }

  onChangeModeSearchDate(item) {
    if (item) {
      this.setState({ modeSearchDate: item }, () => {
        this.onSearch(1);
      });
    }
  }

  renderSearch() {
    const showLoader =
      this.props.loading ||
      this.state.truckingFeeLoading ||
      this.state.loadingSubmitFetchNorm ||
      this.state.isLoadingGetRouteExisted;
    return (
      <Row form style={{ display: "flex", justifyContent: "flex-start" }}>
        <Col lg={12} md={12} xs="12">
          <FormGroup>
            <InputGroup>
              <Col xs="4" style={{ zIndex: 2, paddingLeft: 0 }}>
                <Select
                  placeholder="Chọn ngày tìm kiếm"
                  options={SEARCH_MODES_DATE}
                  onChange={(e) => this.onChangeModeSearchDate(e)}
                  value={this.state.modeSearchDate}
                />
              </Col>
              <InputGroupAddon
                style={{ height: "36px" }}
                className="searchTextIcon"
                addonType="prepend"
              >
                <InputGroupText>
                  <i className="fa fa-calendar"></i>
                </InputGroupText>
              </InputGroupAddon>
              <DateRangePicker
                className="date-picker-custom"
                startDate={this.state.fromDate}
                startDatePlaceholderText="Từ ngày"
                endDatePlaceholderText="Đến ngày"
                startDateId="startDate"
                endDate={this.state.toDate}
                endDateId="endDate"
                onDatesChange={({ startDate, endDate }) => {
                  this.onHandleDateChange(startDate, endDate);
                  // this.onSearch(1);
                }}
                onClose={({ startDate, endDate }) => {
                  setTimeout(() => {
                    this.onSearch(1);
                  }, 200);
                }}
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
      </Row>
    );
  }

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className="header-table-actions-and-paging">
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.onSearch(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.onSearch(page, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  handleOnChangePageSize = (pageSize) => {
    this.onSearch(1, pageSize);
  };

  setSelectedDriverPLan = (selectedDriverPLan) => {
    this.setState({ selectedDriverPLan });
  };

  render() {
    const showLoader =
      this.props.loading ||
      this.state.truckingFeeLoading ||
      this.state.loadingSubmitFetchNorm ||
      this.state.isLoadingGetRouteExisted;
    return (
      <div>
        <OverlayWrapper active={showLoader}>
          <Row>
            {this.renderShowAlert()}
            {this.renderUploadFileModal()}
            <Col>
              <Card>
                <CardHeader>{this.renderCarHeader()}</CardHeader>
                {this.renderSetupDialog()}
                {this.renderFormUpdateCommonNormInfos(showLoader)}
                {this.renderModelRefreshNorm()}
                <CardBody>
                  {this.renderSearch()}
                  <TableData
                    formatRow={this.formatRow()}
                    defaultSearch={this.state.valueSearch}
                    onChangePage={this.onSearch}
                    refetchNorm={this.onClickRefreshNorm}
                    lockActions={this.lockActions}
                    allSettingInfos={this.props.allSettingInfos}
                    loading={showLoader}
                    updateCommonNormInfo={this.updateCommonNormInfo}
                    truckingFee={this.state.truckingFee}
                    pagination={this.props.pagination}
                    isOpenForm={this.state.isShowModal}
                    setValueSearchAndSearch={this.setValueSearchAndSearch}
                    handleOnChangePageSize={this.handleOnChangePageSize}
                    setSelectedDriverPLan={this.setSelectedDriverPLan}
                    setCurrentPage={(currentPage) =>
                      this.setState({ currentPage })
                    }
                    // displayColumns={this.props.displayColumns}
                    disableRenderActions={!this.state.AbnormalData}
                    onSearch={this.onSearch}
                    classNameTable="custom-table-v2"
                  />
                  {this.renderPagination()}
                </CardBody>
              </Card>
            </Col>
          </Row>
        </OverlayWrapper>
      </div>
    );
  }
}

const mapColumn = (state) =>
  state.setupDialogStore.displayColumnInfos.map((column) => {
    const styledColumn = column;
    if (column.index === "Status") {
      styledColumn.bodyClassName = "text-center";
    }
    return styledColumn;
  });

const mapStateToProps = (state) => ({
  //   ...state,
  isLoadingFetchList: state?.truckingFeeStore?.isLoadingFetchList,
  pagination: state?.truckingFeeStore?.truckingFee?.pagination,
  loading:
    state.settingInfoStore.loading || state.settingInfoStore.loadingFetchAll,
  message: state.settingInfoStore.message,
  isShowMessage: state.settingInfoStore.isShowMessage,
  dataItems: state.settingInfoStore.dataItems,
  allSettingInfos: state.settingInfoStore.dataSettings,
  truckingFee: state.truckingFeeStore.truckingFee,
  displayColumns: state.setupDialogStore.displayColumns,
  originalSettings: state.fieldSettingStore.originalSettings,
  displayColumnInfos: makeReselectState(mapColumn)(state),
  formulas: state.normSettingStore.formulas,
  functions: state.normSettingStore.functions,
  settingFields: state.setupDialogFormularStore.settingFields,
  formData: retrieveFormValues(state, "updateCommonsNormInfos"),
});

const mapDispatchToProps = {
  updateShowAlert: updateShowAlert,
  exportExcel: exportExcel,
  getAllSettingInfo: getAllSettingInfo,
  getSetupDialogColumns: fetchSetupDialogColumns,
  searchByFieldTruckingFee: actionSearchByFieldTruckingFeeNew,
  searchByFieldTruckingFeeAll: actionSearchByFieldTruckingFeeAllNew,
  fetchSetupDialogColumnsFormulas: fetchSetupDialogColumnsFormulas,
  getDataNormSetting: getDataNormSetting,
  updateAddingTruckingFee: actionUpdateAddingTruckingFee,
  actionUpdateEditableFee: actionUpdateEditableFee,
  actionCreateTransportCost: actionCreateRealTransportCost,
  actionUpdateTransportCost: actionUpdateRealTransportCost,
  updateRouteAddress: updateRouteAddress,
  change: change,
  actionCreateOutSourceTransportCost: actionCreateOutSourceTransportCost,
  actionUpdateOutSourceTransportCost: actionUpdateOutSourceTransportCost,
  actionGetAllTruckingFee: actionGetAllTruckingFee,
  searchAbnormalByFieldTruckingFee:
    actionSearchAbnormalByFieldTruckingFeeTruckingFee,
  actionUpdateTransportFeeAndExternalTransportFeeWithPhaseActive:
    actionUpdateTransportFeeAndExternalTransportFeeWithPhaseActive,
  actionCheckExistContractTransportFeeInfo:
    actionCheckExistContractTransportFeeInfo,
  actionCheckExistExternalTransportFeeInfo:
    actionCheckExistExternalTransportFeeInfo,
  updateLocksListEditTableTruckingFee: updateLocksListEditTableTruckingFee,
  updateUnLocksListEditTableTruckingFee: updateUnLocksListEditTableTruckingFee,
  createRouters: actionCreateRouters,
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(TransportPlanCostTruckingFee);
