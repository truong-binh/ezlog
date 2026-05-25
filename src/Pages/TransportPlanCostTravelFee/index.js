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
  actionCreateRoadFee,
  actionCreateRouters,
  actionCreateRealTransportCost,
  actionUpdateRoadFee,
  actionUpdateRealTransportCost,
  updateShowAlert,
} from "actions";

import { getDataNormSetting } from "actions/norm/NormSetting";
import {
  actionCreateOutSourceTransportCost,
  actionUpdateOutSourceTransportCost,
} from "actions/outSourceTransportCost";
import { getAllSettingInfo } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { fetchSetupDialogColumnsFormulas } from "actions/setupDialogFormularAction";
import {
  actionGetAllTruckingFee,
  actionGetTruckingFeePerPage,
  actionSearchAbnormalByFieldTruckingFeeTravelFee,
  actionSearchByFieldTravelFee,
  actionSearchByFieldTravelFeeAll,
  actionSearchByFieldTruckingFee,
  actionSearchByFieldTruckingFeeAll,
  actionSearchTruckingFee,
  actionUpdateAddingTruckingFee,
  actionUpdateEditableTravelFee,
  actionUpdateTruckingFee,
  updateLocksListEditTableTravelFee,
  updateStandardOil,
  updateTravelFee,
  updateUnLocksListEditTableTravelFee,
} from "actions/truckingfee";
import { getAll as getEmployeesAll } from "actions/employees";
import { actionGetAllCustomersByType } from "actions/customerAction";
import Axios from "axios";
import exportExcel from 'commons/export/exportExcel.js';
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
  isNullOrEmpty,
  isTrue,
  onSearchByPagination,
  retrieveFormValues,
} from "commons/utils";
import {
  BACKGROUND_DISABLE_ACTIONS,
  CALCULATE_BY_EXTENDS_ADDRESS,
  CALCULATE_BY_ROOT_ADDRESS,
  CALCULATE_FROM_DETAIL_TO_EXTEND_ADDRESS,
  CALCULATE_OIL_NORM_MODE,
  DRIVER_PLAN_HIGHLIGHT_COLORS,
  GROUP_SETTING_INFOS,
  INTERRUPT_API,
  IS_PRIMARY_COMPANY,
  LOCK_EDITABLE_TRANSPORT_PLAN_COST,
  OIL_NORM_KEY,
  OIL_NORM_SCREEN,
  SCREEN_NAME,
  TIME_SHOW_ALERT_MESS,
  TRAVEL_FEE_KEY,
  TRAVEL_FEE_SCREEN,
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
import MyForm from "./Form/updateCommonNorm";
import {
  convertSubmitDataCommons,
  getColumnsRequiredFomular,
  getPayloadCreateRoute,
  getRoutePointCalculateTravelFee,
  getRoutesHasFee,
  parseBodyByFomular,
} from "./Form/utils";
import { mapTableNotEditData, TableData } from "./tableData";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./Form/react_dates_overrides.css";
import "./style.css";
import { LockOutlined, PrinterOutlined, SearchOutlined, SettingOutlined, UnlockOutlined } from '@ant-design/icons';
import { Tooltip } from "antd";
import { min } from "date-fns";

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

class TransportPlanCostTravelFee extends React.Component {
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
      oilNormLoading: false,
      travelFeeLoading: false,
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
      SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRAVEL_FEE.key,
    );
    //TODO: fetch norm props
    this.props.fetchSetupDialogColumnsFormulas(OIL_NORM_SCREEN);
    this.props.fetchSetupDialogColumnsFormulas(TRAVEL_FEE_SCREEN);
    this.props.getDataNormSetting();
    // Fetch all employees for OpsFeeByEmp dropdown
    this.props.getEmployeesAll();
    // Fetch partners (customer type 2) for PartnerForWho dropdown
    this.props.getPartnersByType(2);
  }

  getSearchPayload() {
    const searchField = this.state.searchField?.field || "";
    const startDate = moment(this.state.fromDate).format("YYYY-MM-DD");
    const endDate = moment(this.state.toDate).format("YYYY-MM-DD");
    const searchPayload = {
      startDate,
      endDate,
      searchField,
      value: this.state.value,
      IsPrimaryCompany: true,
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
      //   fromDate = moment().subtract(15, 'days').format('YYYY-MM-DD'),
      fromDate = moment().format("YYYY-MM-DD"),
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
      () => this.onSearch(page, undefined),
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

  //   shouldComponentUpdate(nextProps, nextStates) {
  //     const propsChange = ['isShowMessage', 'isShowModal', 'loading'].some(
  //       (field) => this.props[field] !== nextProps[field]
  //     );
  //     const stateChange = Object.keys(this.state).some((field) => this.state[field] !== nextStates[field]);
  //     return propsChange || stateChange;
  //   }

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
          screenName={SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRAVEL_FEE.key}
          handleCloseModal={this.handleCloseSetupModal}
        />
      </div>
    );
  }
  // end setup

  renderFormUpdateCommonNormInfos(showLoader) {
    const { allSettingInfos } = this.props;
    const modeUpdateNormWithRoute = getModeSettings(
      allSettingInfos,
      GROUP_SETTING_INFOS.Store_Contrary_Travel_Fee_By_Extension_Direction
        .GroupId,
      GROUP_SETTING_INFOS.Store_Contrary_Travel_Fee_By_Extension_Direction.Name,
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
                    onHandleSubmit={this.onHandleSubmitUpdateNorm}
                    loadingStatus={showLoader}
                    storeContraryTravelFee={isUpdateNormWithExtendsRoute}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  // exportExel() {
  //   this.setState({ disableExcel: true });
  //   const pageNo = 1;
  //   const pageSize = 500;
  //   const params = this.payload(pageNo, pageSize);
  //   const aggregations = {
  //     StandardOilTotal: 'sum',
  //     TravelAllowanceFeeTotal: 'sum',
  //     RentedTruckingFeeTotal: 'sum',
  //     TruckingFeeTotal: 'sum',
  //     TruckingFeeContractTotal: 'sum',
  //     ScaledOverallReceiveWeight: 'sum',
  //     ScaledOverallDeliveryWeight: 'sum',
  //     NetWeight: 'sum',
  //     ReceiveWeight: 'sum',
  //     DeliveryWeight: 'sum',
  //     CostIncurred: 'sum',
  //     OverTimePrice: 'sum',
  //     OverTime: 'sum',
  //     OverTimeFee: 'sum',
  //     Distance: 'sum',
  //     RentedTruckingFee: 'sum',
  //     TruckingFee: 'sum',
  //     TruckingFeeContract: 'sum',
  //     StandardOil: 'sum',
  //     TicketFee: 'sum',
  //     MealAllowance: 'sum',
  //     LawFee: 'sum',
  //     TyreFee: 'sum',
  //     OtherFee: 'sum',
  //     TravelAllowance: 'sum',
  //     LiftOnPayment: 'sum',
  //     LiftOffPayment: 'sum',
  //     LawPayment: 'sum',
  //     IncurredPayment: 'sum',
  //     OtherPayment: 'sum',
  //     CustomerAdvance: 'sum',
  //     TravelAllowanceWithoutOtherFee: 'sum',
  //     AdditionalOil: 'sum',
  //     RentedIncurredFee: 'sum',
  //     DiscountMoney: 'sum',
  //     LossWeight: 'sum',
  //     CompanyPaidWeightLoss: 'sum',
  //     DriverPaidWeightLoss: 'sum',
  //     DriverPaidLoss: 'sum'
  //   };
  //   const summaryBy = aggregations;
  //   const resultsAll = GetAllDataDowload(params, this.props?.searchByFieldTruckingFeeAll).then((res) => {
  //     exportExcel({
  //       data: mapTableNotEditData(res),
  //       displayColumnInfos: this.props.displayColumns,
  //       sheetName: 'THÔNG TIN CHI PHÍ VẬN CHUYỂN',
  //       title: 'THÔNG TIN CHI PHÍ VẬN CHUYỂN',
  //       companyInfo: this.props.dataItems,
  //       formulas: aggregations
  //     }).then(() => {
  //       this.setState({ disableExcel: false });
  //     });
  //     // downloadExcelAll(
  //     //   mapTableNotEditData(res),
  //     //   `${SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRAVEL_FEE.value}.xlsx`,
  //     //   'Data',
  //     //   this.props.displayColumnInfos,
  //     //   'THÔNG TIN CHI PHÍ VẬN CHUYỂN',
  //     //   this.props.dataItems
  //     // ).then(() => {
  //     //   this.setState({ disableExcel: false });
  //     // });
  //   });

  //   // downloadExcel(
  //   //   `${SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRAVEL_FEE.key}TableData`,
  //   //   `${SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRAVEL_FEE.value}.xlsx`,
  //   //   'Data',
  //   //   this.props.displayColumnInfos,
  //   //   'THÔNG TIN CƯỚC VẬN CHUYỂN',
  //   //   this.props.dataItems
  //   // );
  // }

  exportExel = async () => {
    try {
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
      };
      const resultsAll = await GetAllDataDowload(
        params,
        this.props?.searchByFieldTruckingFeeAll,
      );
      const newData = mapTableNotEditData(resultsAll, null, null, this.props.employees, this.props.partners);
      
      if (!newData || newData.length === 0) {
        toast.warning("Không có dữ liệu để xuất Excel", {
          position: toast.POSITION.TOP_CENTER,
        });
        this.setState({ disableExcel: false });
        return;
      }
      
      await exportExcel({
        formatRow: this.formatRow(newData),
        data: newData,
        displayColumnInfos: this.props.displayColumns,
        sheetName: "THÔNG TIN CHI PHÍ VẬN CHUYỂN",
        title: "THÔNG TIN CHI PHÍ VẬN CHUYỂN",
        seachTime: {
          fromDate: moment(params.startDate).format("l"),
          toDate: moment(params.endDate).format("l"),
        },
        companyInfo: this.props.dataItems,
        formulas: aggregations,
      });
      
      toast.success("Xuất Excel thành công!", {
        position: toast.POSITION.TOP_CENTER,
      });
      this.setState({ disableExcel: false });

      // downloadExcelAll(
      //   mapTableNotEditData(res),
      //   `${SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRAVEL_FEE.value}.xlsx`,
      //   'Data',
      //   this.props.displayColumnInfos,
      //   'THÔNG TIN CHI PHÍ VẬN CHUYỂN',
      //   this.props.dataItems
      // ).then(() => {
      //   this.setState({ disableExcel: false });
      // });

      // downloadExcel(
      //   `${SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRAVEL_FEE.key}TableData`,
      //   `${SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRAVEL_FEE.value}.xlsx`,
      //   'Data',
      //   this.props.displayColumnInfos,
      //   'THÔNG TIN CƯỚC VẬN CHUYỂN',
      //   this.props.dataItems
      // );
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
    }
  };

  onClickMultiRefresh = () => {
    this.setState({
      isMultiRefresh: true,
      isShowModalRefreshNorm: !this.state.isShowModalRefreshNorm,
      itemUpdateRefreshNorm: null,
    });
  };

  handleLocksListEditTableTruckingFee() {
    const payload = this.state.selectedDriverPLan.map((item) => ({
      Id: item.Id,
    }));
    this.props
      .updateLocksListEditTableTravelFee(payload)
      .then((res) => {
        toast.info("Khóa nhiều thành công !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
        this.onSearch();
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
      .updateUnLocksListEditTableTravelFee(payload)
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

  renderCarHeader() {
    const search = window.location.search;
    return (
      <div>
        <Row>
          <Col md="5" xs="5">
            <HearderCardTitleAndZoom title="Quản lý chi phí vận chuyển" />
          </Col>
          <Col md="7" xs="7">
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <Button
                className="btn-primary"
                onClick={() => this.onSearchAbnormal(1)}
              >
                <SearchOutlined/> Kiểm tra chí phí
              </Button>
              {/* <Tooltip title="Cập nhật định mức">
                <Button
                  className="second-btn"
                  disabled={
                    !this.state.selectedDriverPLan ||
                    !this.state.selectedDriverPLan.length
                  }
                  onClick={(event) => this.onClickMultiRefresh()}
                >
                  <PrinterOutlined/>
                </Button>
              </Tooltip> */}
              <Tooltip title="Khóa">
                <Button
                  className="text-white"
                  style={{ width: "36px", minWidth: "36px", height: "36px", padding: "0", backgroundColor:"#0066ff" }}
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
              <Tooltip title="Mở khóa">
                <Button
                  color="warning"
                  //className="second-btn text-white"
                  className="text-white"
                  style={{ width: "36px", minWidth: "36px", height: "36px", padding: "0" }}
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
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExel();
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
  handelOnPress(e) {
    if (e.key === "Enter") {
      this.onSearch(this.state.currentPage ?? 1);
    }
  }
  onSearch = (pageNo = 1, pageSize = 50) => {
    const params = this.payload(pageNo, pageSize);
    //ngắt api cũ khi gọi một api tương tự
    if (this.cancelToken.current) {
      this.cancelToken.current.cancel(INTERRUPT_API);
    }
    this.cancelToken.current = Axios.CancelToken.source();
    //
    return this.props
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
      IsPrimaryCompany: true,
      ModeDate,
    };
    // const payload = this.getSearchPayload();
    this.setUrlParams(params, pageNo);
    return params;
  }
  setValueSearchAndSearch = (data) => {
    this.setState(
      {
        valueSearch: {
          ...this.state.valueSearch,
          ConsignmentCode: data.ConsignmentCode || "",
          LicencePlate: getValue(data.LicencePlate?.[0] ?? {}) || "",
          ContSerialNo: data.ContSerialNo || "",
          BillBookingNo: data.BillBookingNo || "",
          Customer: data.Customer || "",
          DepartureDate: data.DepartureDate || "",
          StartingPoint: data.StartingPoint || "",
          CalculatingCategory: data.CalculateCategory || "",
          Destination: data.Destination || "",
          Employee: data.Employee || "",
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

  convertSubmitDataTravelFee(payload, dataCommons, point, routeId) {
    const ticketFee = payload.TicketFee
      ? convertToNumber(payload.TicketFee)
      : 0;
    const mealAllowance = payload.MealAllowance
      ? convertToNumber(payload.MealAllowance)
      : 0;
    const lawFee = payload.LawFee ? convertToNumber(payload.LawFee) : 0;
    const tyreFee = payload.TyreFee ? convertToNumber(payload.TyreFee) : 0;
    const otherFee = payload.OtherFee ? convertToNumber(payload.OtherFee) : 0;

    let travelAllowance =
      ticketFee + mealAllowance + lawFee + tyreFee + otherFee;
    const results = {
      TicketFee: ticketFee,
      LawFee: lawFee,
      MealAllowance: mealAllowance,
      TyreFee: tyreFee,
      OtherFee: otherFee,
      TravelAllowance: travelAllowance,
      ...dataCommons,
      ListTravelFeeContUnit: dataCommons.ListTransportFeeContCategory ?? [],
      RouteId: routeId?.Id ?? null,
      StartingPointId: point?.startingPointValue ?? null,
      DestinationId: point?.destinationValue ?? null,
      RouteNameForCreateRoute: dataCommons?.RouteCreateWithTravelFee ?? null,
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
    const pointForCalculateTravelFee = getRoutePointCalculateTravelFee(payload);
    // TODO: check existed route
    const getExistedRouteWithTravelFee = await this.checkExistRoute(
      pointForCalculateTravelFee,
    );
    const hasRouteWithTravelFee = this.returnValueRouteExisted(
      getExistedRouteWithTravelFee,
    );
    // TODO: get setting required formula
    const settingFieldTravelFee = getColumnsRequiredFomular(
      this.props.settingFields[TRAVEL_FEE_SCREEN].flattedColumns,
    );
    // TODO: convert data commons for norm
    const data = convertSubmitDataCommons(
      payload,
      hasRouteWithTravelFee.hasExistRoute,
    );

    //TODO: convert data follow by norm setting
    const normDataTravelFee = parseBodyByFomular(settingFieldTravelFee, data);

    const convertDataTravelFee = this.convertSubmitDataTravelFee(
      payload,
      {
        ...normDataTravelFee,
        StoreContraryTravelFee: payload?.StoreContraryTravelFee,
      },
      pointForCalculateTravelFee,
      hasRouteWithTravelFee.routesExisted,
    );

    this.processingUpdateNormCommons(
      payload,
      convertDataTravelFee,
      hasRouteWithTravelFee.hasExistRoute,
    );
  };

  getExistedNormValue = async (payload, travelFees) => {
    // TODO: check has norm value in item
    const getDataNorm = await this.checkExistNormValue(
      this.state.itemWillUpdate,
      payload,
      travelFees,
    );
    const itemExistedTravelFee =
      getDataNorm && getDataNorm[0] ? getDataNorm[0]?.value[0]?.value : null;
    const isExistedTravelFee = itemExistedTravelFee ? true : false;
    const results = {
      itemExistedTravelFee: itemExistedTravelFee,
      isExistedTravelFee: isExistedTravelFee,
    };
    return results;
  };

  processingUpdateNormCommons = async (
    payload,
    convertDataTravelFee,
    hasRouteWithTravelFee,
  ) => {
    let promiseActions = null;
    // let promiseUpdateRelatedAddress = this.getDataSubmitRelatedAddress(payload, convertDataTravelFee);
    // TODO: check ton tai tuyen duong them dia chi mo rong
    if (!hasRouteWithTravelFee && payload.SelectedTravelFee) {
      const payloadCreateForTravelFee =
        getPayloadCreateRoute(convertDataTravelFee);
      const routeCreatedWithTravelFee = await this.props.createRouters(
        payloadCreateForTravelFee,
      );
      const routeIdWithTravelFee =
        routeCreatedWithTravelFee?.value?.data?.data?.Id ?? null;
      convertDataTravelFee.RouteId = routeIdWithTravelFee;
    }

    // convertDataTransportFee.RouteId = routeId;
    promiseActions = this.findPropFuncCreateUpdateNorm(
      payload,
      convertDataTravelFee,
    );

    const promiseAlls = [promiseActions];
    Promise.all(promiseAlls)
      .then((res) => {
        this.handleCloseModal();
        this.onSearch(this.state.currentPage ?? 1);
        this.setState({ oilNormLoading: false });
        toast.info("Cập nhật định mức thành công !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      })
      .catch((err) => {
        this.setState({ oilNormLoading: false });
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

  getItemWillUpdate(formValue, normId, resItem) {
    const isExist = normId ? true : false;
    if (!isExist) {
      return formValue;
    } else {
      return {
        ...formValue,
        Id: normId,
        DestinationId: resItem?.DestinationIdRes,
        StartingPointId: resItem?.StartingPointIdRes,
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

  findPropsFuncs(
    isCreateFunction,
    createFunc,
    updateFunc,
    formData,
    normId,
    selected,
  ) {
    if (!selected) {
      return null;
    } else {
      if (isCreateFunction) {
        const formCreate = { ...formData };
        delete formCreate.Id;
        return createFunc(formCreate);
      } else {
        return updateFunc(formData);
      }
    }
  }

  findPropFuncCreateUpdateNorm = async (selected, travelFees) => {
    travelFees.CalculatingCategoryId = selected.CalculatingCategoryId;
    const existedNormValue = await this.getExistedNormValue(
      selected,
      travelFees,
    );
    let actionPromise = [];
    const travelFeeId = this?.props?.formData?.TravelFeeNormId ?? 0;

    // TODO: covert Data submit props func by type
    const itemWillUpdateTravelFees = this.getItemWillUpdate(
      travelFees,
      travelFeeId,
      existedNormValue?.itemExistedTravelFee ?? {},
    );

    // TODO: get type props funcs
    const typePropsFuncTravelFees = this.findTypePropsFunc(travelFeeId);
    const typePropsFuncTravelFeesIsCreate =
      typePropsFuncTravelFees === TYPE_CREATE_FUNC;

    // TODO:  define action props
    const travelFeeFuncCreate = this.props.createRoadFee;
    const travelFeeFuncUpdate = this.props.updateRoadFee;

    // TODO: find props with type
    const travelFeeFunc = this.findPropsFuncs(
      typePropsFuncTravelFeesIsCreate,
      travelFeeFuncCreate,
      travelFeeFuncUpdate,
      itemWillUpdateTravelFees,
      travelFeeId,
      selected.SelectedTravelFee,
    );

    // TODO: get props by change value checkbox selected form
    if (selected.SelectedTravelFee) {
      actionPromise = [travelFeeFunc];
    }
    return actionPromise;
  };

  checkExistNormValue(item, payload, travelFees) {
    // TODO: update routes by form change
    let itemUpdated = { ...item };
    const routeSelected = item.ListAddingFee[payload.indexRouteSelected];
    const payloadTravelFee = this.convertDataCalculateNorm({
      ...item,
      ListAddingFee: [
        {
          ...routeSelected,
          StartingPoint: {
            ...routeSelected,
            RelatedAddressId: travelFees.StartingPointId,
          },
          Destination: {
            ...routeSelected,
            RelatedAddressId: travelFees.DestinationId,
          },
        },
      ],
    });
    return Promise.allSettled([
      this.calculatingTravelFee(payloadTravelFee, itemUpdated, true),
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
            // AdditionalOil: itemUpdateRefreshNorm.ListAddingFee[currentIndex].AdditionalOil
            // TyreFee: this.isUpdateTyreFee(itemUpdateRefreshNorm.ListAddingFee[currentIndex].TyreFee)
            //   ? tyreFee
            //   : itemUpdateRefreshNorm.ListAddingFee[currentIndex].TyreFee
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
          this.onSearch(this.state.currentPage ?? 1);
          toast.info("Cập nhật định mức thành công !", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        } else {
          this.setState({ loadingSubmitFetchNorm: false });
          toast.error("Cập nhật thất bại", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        }
        this.setState({ oilNormLoading: false, travelFeeLoading: false });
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
    let statusRes = [];
    const results = routes.reduce((prevPromise, currentRoute, currentIndex) => {
      return prevPromise.then((res) => {
        return this.props.updateAddingTruckingFee({
          ...currentRoute,
          ChangesType: TYPE_OF_EDIT_TRUCKING_FEE.FROM_REFRESH_NORM,
          //   AdditionalOil: itemUpdateRefreshNorm.ListAddingFee[currentIndex].AdditionalOil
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
    //   this.setState({ oilNormLoading: false });
    //   this.setState({ travelFeeLoading: false });
    // });
  }
  checkEditableFieldWithAllActions = (item) => {
    const isEditableTravelFee =
      item.EditableTravelFee === LOCK_EDITABLE_TRANSPORT_PLAN_COST.Enable ||
      item.EditableTravelFee === null;
    return isEditableTravelFee;
  };

  refetchNorm = (value) => {
    const {
      itemUpdateRefreshNorm,
      isMultiRefresh,
      selectedDriverPLan,
      truckingFee,
    } = this.state;
    const dataMultiple =
      truckingFee?.data?.filter((item) => {
        return (
          selectedDriverPLan.find((it) => it.Id === item.Id) &&
          this.checkEditableFieldWithAllActions(item)
        );
      }) ?? [];
    const data = isMultiRefresh ? dataMultiple : [itemUpdateRefreshNorm];
    const { SelectedTravelFee, SelectedOilNorm } = value;
    const payload = data.map((item) => ({ Id: item.Id }));
    const promise = [];
    if (SelectedOilNorm) promise.push(this.props.updateStandardOil(payload));
    if (SelectedTravelFee) promise.push(this.props.updateTravelFee(payload));

    Promise.all(promise)
      .then((res) => {
        this.onSearch();
        this.closeModalRefreshNorm();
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
        console.log(err);
      });
    // } else {
    //   const params = itemUpdateRefreshNorm
    //     ? this.convertDataCalculateNorm(itemUpdateRefreshNorm)
    //     : selectedDriverPLan.map((item) => this.convertDataCalculateNorm(item));
    //   // Debounce processing for wait = 300ms START
    //   clearTimeout(this.timeout);
    //   this.timeout = setTimeout(() => {
    //     if (Array.isArray(params)) {
    //       this.trackingMultiNorm(params, selectedDriverPLan, value);
    //     } else {
    //       this.trackingNorm(params, itemUpdateRefreshNorm, value);
    //     }
    //   }, 1000);
    // }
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
    this.setState({ isShowModalRefreshNorm: false, isMultiRefresh: false });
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
    if (isTrue(payload.SelectedOilNorm)) {
      await this.calculatingOilNorm(params, itemUpdated);
    }
    if (isTrue(payload.SelectedTravelFee)) {
      await this.calculatingTravelFee(params, itemUpdated);
    }
    this.setState({ loadingSubmitFetchNorm: true });
    clearTimeout(this.timeout);
    this.timeout = setTimeout(() => {
      this.submitDataRefetchNorm(params, itemUpdated);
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
        const { SelectedOilNorm, SelectedTravelFee } = field;
        let itemUpdated = { ...selectedDriverPLan[index] };
        if (isTrue(payload[SelectedOilNorm])) {
          await this.calculatingOilNorm(params, itemUpdated);
        }
        if (isTrue(payload[SelectedTravelFee])) {
          await this.calculatingTravelFee(params, itemUpdated);
        }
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
                ChangesType: TYPE_OF_EDIT_TRUCKING_FEE.FROM_REFRESH_NORM,
                // AdditionalOil: routeOrigin[currentIndex].AdditionalOil
              });
            });
          }, Promise.resolve())
          .then((resultResponse) => {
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
            this.setState({
              oilNormLoading: false,
              travelFeeLoading: false,
              isLoadingGetRouteExisted: false,
              loadingSubmitFetchNorm: false,
            });
          });
      })
      .then((resultResponse) => {})
      .finally(() => {
        this.setState({ loadingSubmitFetchNorm: false });
        clearTimeout(this.timeout);
        this.closeModalRefreshNorm();
        this.timeout = setTimeout(() => {
          this.onSearch();
        }, 1000);
      });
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

  calculatingTravelFee(params, item, isCreate) {
    const { routes } = params;
    const calFunction = this.props.functions[TRAVEL_FEE_KEY];
    const settingField =
      this.props.settingFields[TRAVEL_FEE_SCREEN].flattedColumns;
    return Promise.allSettled(
      routes.map((route, routeIndex) => {
        const inputParams = this.createInputParams(
          { ...route, routeIndex: routeIndex },
          params,
          CALCULATE_BY_EXTENDS_ADDRESS,
          !routeIndex,
        );
        // const convertedInputParams = convertMapToList(inputParams);
        return calFunction
          ? calFunction(inputParams)(httpClient, {
              convertMapToList,
              settingField,
            }).then((res) => {
              //   const FIELDS = ['TicketFee', 'MealAllowance', 'LawFee', 'TyreFee', 'OtherFee', 'TravelAllowance'];
              const currentRoute = routes[routeIndex];
              Object.keys(res).forEach((field) => {
                currentRoute[field] = res[field];
                if (isCreate) {
                  this.props.change(
                    "updateCommonsNormInfos",
                    "TravelFeeNormId",
                    res.ItemNormId,
                  );
                }
              });
              return currentRoute;
            })
          : Promise.resolve(route);
      }),
    )
      .then((res) => {
        return res;
      })
      .finally(() => {
        item.ListAddingFee = routes;
        this.setState({ travelFeeLoading: false });
      });
  }

  calculatingOilNorm(params, item) {
    //TODO: check calculate norm mode
    const calculateOilNormMode = getModeSettings(
      this.props.allSettingInfos,
      GROUP_SETTING_INFOS.Calculate_oil_norm.GroupId,
      GROUP_SETTING_INFOS.Calculate_oil_norm.Name,
    );
    const calculateOilNormByRoute =
      calculateOilNormMode === CALCULATE_OIL_NORM_MODE.ByRoute;
    const addressType = !calculateOilNormByRoute
      ? CALCULATE_BY_ROOT_ADDRESS
      : CALCULATE_FROM_DETAIL_TO_EXTEND_ADDRESS;
    const { routes } = params;
    const calFunction = this.props.functions[OIL_NORM_KEY];
    const settingField =
      this.props.settingFields[OIL_NORM_SCREEN].flattedColumns;
    return Promise.allSettled(
      routes?.map((route, index) => {
        const inputParams = this.createInputParams(
          { ...route, routeIndex: index },
          params,
          addressType,
          !index,
        );
        return calFunction
          ? calFunction(inputParams)(httpClient, {
              convertMapToList,
              settingField,
            }).then((res) => {
              Object.keys(res).forEach((field) => {
                route[field] = res[field];
              });

              return route;
            })
          : Promise.resolve(route);
      }),
    )
      .then((res) => {
        item.ListAddingFee = routes;
        return res;
      })
      .finally(() => {
        this.setState({ oilNormLoading: false });
      });
  }

  // const startingPointId = getValue(route?.StartingPointRelatedAddressId ?? route.StartingPointId);
  // const destinationId = getValue(route?.DestinationRelatedAddressId ?? route.DestinationId);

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

    this.setState({ oilNormLoading: true, travelFeeLoading: true });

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
      calculatingCategoryId: item.CalculatingCategoryId,
      vehicleCategoryId: nextVehicleCategoryId,
      joiningTruckingPlanId: item?.JoiningTruckingPlanId,
      consignmentGoodsTypeId:
        selectedConsignment?.ConsignmentGoodsTypeId ?? null,
    };
    return params;
  }

  lockActions = (payload) => {
    let request = null;
    if (payload.EditableTravelFee || payload.EditableTravelFee === null) {
      request = 0;
    } else {
      request = 1;
    }
    // const payloadSubmit = preSubmitTransportPlanCost({
    //   ...payload,
    //   EditableTruckingFee: request,
    //   ScreenSetting: this.props.originalSettings
    // });
    // this.props.actionUpdateEditableTravelFee(payload.Id, request);
    this.props
      .actionUpdateEditableTravelFee(payload.Id, request)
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
        // toggle={() => this.openModalRefreshNorm()}
      >
        <ModalHeader toggle={this.closeModalRefreshNorm}>
          Lựa chọn cập nhật định mức
        </ModalHeader>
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
              <InputGroupAddon style={{ height: "36px" }} addonType="prepend">
                <InputGroupText>
                  <i className="fa fa-calendar"></i>
                  {/* <span style={{ fontStyle: 'italic', marginLeft: '5px' }}>Ngày điều xe</span> */}
                </InputGroupText>
              </InputGroupAddon>
              <DateRangePicker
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
  formatRow = (tableEditDataValues) => [
    {
      condition: (record, index) => true,
      style: {
        backgroundColor: "#ffffff",
      },
    },
    {
      condition: (record, i) =>
        !record.EditableTravelFee && record.EditableTravelFee !== null,
      style: {
        backgroundColor: BACKGROUND_DISABLE_ACTIONS,
        fontWeight: 500,
      },
    },
    // {
    //   condition: (record) => !isNull(record?.JoiningTruckingPlanId),
    //   style: {
    //     backgroundColor: DRIVER_PLAN_HIGHLIGHT_COLORS.JOINING_DRIVER_PLAN,
    //     fontWeight: 500
    //   }
    // },
    {
      condition: (record, i) => {
        return findTruckingPlanMerge(record?.Id, tableEditDataValues);
      },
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

  handleOnChangePageSize = (pageSize) => {
    this.onSearch(1, pageSize);
  };

  setSelectedDriverPLan = (selectedDriverPLan) => {
    this.setState({ selectedDriverPLan });
  };

  render() {
    const showLoader =
      this.props.loading ||
      this.state.oilNormLoading ||
      this.state.travelFeeLoading ||
      this.state.loadingSubmitFetchNorm ||
      this.state.isLoadingGetRouteExisted;
    return (
      <div>
        <OverlayWrapper active={showLoader}>
          <Row>
            {this.renderShowAlert()}
            <Col>
              <Card>
                <CardHeader>{this.renderCarHeader()}</CardHeader>
                {this.renderSetupDialog()}
                {this.renderFormUpdateCommonNormInfos(showLoader)}
                {this.renderModelRefreshNorm()}
                <CardBody>
                  {this.renderSearch()}
                  <TableData
                    formatRow={this.formatRow}
                    onChangePage={this.onSearch}
                    refetchNorm={this.onClickRefreshNorm}
                    lockActions={this.lockActions}
                    allSettingInfos={this.props.allSettingInfos}
                    updateCommonNormInfo={this.updateCommonNormInfo}
                    truckingFee={this.state.truckingFee}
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
                    loading={showLoader}
                    pagination={this.props.pagination}
                    employees={this.props.employees}
                    partners={this.props.partners}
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

const mapColumn = (state) => {
  const columns = state.setupDialogStore.displayColumnInfos;
  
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
  
  const allGroupedColumns = [
    ...paymentColumns,
    ...opsEmployeeFeeColumns,
    ...partnerFeeColumns,
    ...commissionBaseColumns
  ];
  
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
  employees: state.employeesReducer.listAll,
  partners: state.customerStore?.allCustomersByType?.data || [],
});

const mapDispatchToProps = {
  updateShowAlert: updateShowAlert,
  getTruckingFeePerPage: actionGetTruckingFeePerPage,
  searchTruckingFee: actionSearchTruckingFee,
  updateTruckingFee: actionUpdateTruckingFee,
  getAllSettingInfo: getAllSettingInfo,
  getSetupDialogColumns: fetchSetupDialogColumns,
  searchByFieldTruckingFee: actionSearchByFieldTravelFee,
  searchByFieldTruckingFeeAll: actionSearchByFieldTravelFeeAll,
  fetchSetupDialogColumnsFormulas: fetchSetupDialogColumnsFormulas,
  getDataNormSetting: getDataNormSetting,
  updateAddingTruckingFee: actionUpdateAddingTruckingFee,
  actionUpdateEditableTravelFee: actionUpdateEditableTravelFee,
  actionCreateTransportCost: actionCreateRealTransportCost,
  actionUpdateTransportCost: actionUpdateRealTransportCost,
  createRoadFee: actionCreateRoadFee,
  updateRoadFee: actionUpdateRoadFee,
  createRouters: actionCreateRouters,
  change: change,
  actionCreateOutSourceTransportCost: actionCreateOutSourceTransportCost,
  actionUpdateOutSourceTransportCost: actionUpdateOutSourceTransportCost,
  actionGetAllTruckingFee: actionGetAllTruckingFee,
  searchAbnormalByFieldTruckingFee:
    actionSearchAbnormalByFieldTruckingFeeTravelFee,
  updateStandardOil: updateStandardOil,
  updateTravelFee: updateTravelFee,
  updateLocksListEditTableTravelFee: updateLocksListEditTableTravelFee,
  updateUnLocksListEditTableTravelFee: updateUnLocksListEditTableTravelFee,
  getEmployeesAll: getEmployeesAll,
  getPartnersByType: actionGetAllCustomersByType,
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(TransportPlanCostTravelFee);
