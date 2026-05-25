import React from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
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
  exportExcel,
  updateRouteAddress,
  updateShowAlert,
} from "actions";
import { getDataNormSetting } from "actions/norm/NormSetting";
import {
  actionCreateOutSourceTransportCost,
  actionUpdateOutSourceTransportCost,
} from "actions/outSourceTransportCost";
import {
  getAllSettingInfo,
  getSettingInfoByGroupId,
} from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { fetchSetupDialogColumnsFormulas } from "actions/setupDialogFormularAction";
import {
  actionGetAllTruckingFee,
  actionGetTruckingFeePerPage,
  actionSearchAbnormalByFieldTruckingFee,
  actionSearchByFieldTruckingFee,
  actionSearchByFieldTruckingFeeAll,
  actionSearchTruckingFee,
  actionUpdateAddingTruckingFee,
  actionUpdateEditableFee,
  actionUpdateTruckingFee,
} from "actions/truckingfee";
import { downloadExcel } from "commons/exportUtils";
import { convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload.js";
import { numberOf } from "commons/MathUtils";
import {
  concatenateContCategory,
  convertMapToList,
} from "commons/NormFormulaUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  checkStatusRejectPromise,
  getAddressCalculateNorm,
  isEmptyArray,
  isNullOrEmpty,
  isTrue,
  retrieveFormValues,
} from "commons/utils";
import {
  CALCULATE_BY_EXTENDS_ADDRESS,
  CALCULATE_BY_ROOT_ADDRESS,
  CALCULATE_BY_TRANSPORT_COST,
  IS_PRIMARY_COMPANY,
  OIL_NORM_KEY,
  OIL_NORM_SCREEN,
  OUT_SOURCE_TRANSPORT_FEE_KEY,
  OUT_SOURCE_TRANSPORT_FEE_SCREEN,
  SCREEN_NAME,
  TIME_SHOW_ALERT_MESS,
  TRANSPORT_FEE_KEY,
  TRANSPORT_FEE_SCREEN,
  TRAVEL_FEE_KEY,
  TRAVEL_FEE_SCREEN,
  TRUCKING_TYPE,
} from "const/common";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import httpClient from "HttpClient";
import moment from "moment";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import qs from "query-string";
import { change } from "redux-form";
import { OverlayWrapper } from "views/ConditionalWrapper";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn.js";

import ConfirmRefreshNormForm, {
  fieldFormRefreshNorm,
} from "./Form/confirmRefreshNorm.js";
import MyForm from "./Form/updateCommonNorm";
import {
  convertSubmitDataCommons,
  getColumnsRequiredFomular,
  getPayloadCreateRoute,
  getRoutePointCalculateTransportFee,
  getRoutePointCalculateTravelFee,
  getRoutesHasFee,
  parseBodyByFomular,
} from "./Form/utils";
import { mapTableNotEditData, TableData } from "./tableData";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./Form/react_dates_overrides.css";
import "./style.css";
import { PrinterOutlined, SearchOutlined, SettingOutlined, UnorderedListOutlined } from '@ant-design/icons';
import { Tooltip } from "antd";

pdfMake.vfs = pdfFonts;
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

const TYPE_CREATE_FUNC = "create";
const TYPE_UPDATE_FUNC = "update";

class TransportCostPlan extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      isShowModal: false,
      modalStatus: "create",
      modalUD: [],
      isDisplayBtnChangeEdit: false,
      isUpdateSubmit: false,
      truckingFee: [],
      html: {},
      dataCustom: [],
      dataBehaft: [],
      searchText: "",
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
      oilNormLoading: false,
      travelFeeLoading: false,
      truckingFeeLoading: false,
      loadingSubmitFetchNorm: false,
      routesForUpdateNorm: [],
      itemWillUpdate: {},
      isLoadingGetRouteExisted: false,
      focusedInput: null,
      value1: "",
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
    };
    this.table = React.createRef();
    // this.throttle = throttle(this.handleChangeValueSearch, 10);
  }
  componentDidMount() {
    // this.onSearch(1);
    this.setDefaultUrlParams();
    this.props.getSettingInfoByGroupId(2);
    this.props.getAllSettingInfo();
    this.props.getSetupDialogColumns(
      SCREEN_NAME.TRANSPORTATION_PLAN_COST_MANAGEMENT_INTEGRATION.key,
    );

    //TODO: fetch norm props
    this.props.fetchSetupDialogColumnsFormulas(OIL_NORM_SCREEN);
    this.props.fetchSetupDialogColumnsFormulas(TRAVEL_FEE_SCREEN);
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

  setDefaultUrlParams = () => {
    // set default search params
    const search = this.props.location.search;
    const {
      value = "",
      page = 1,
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
      () => this.onSearch(page, undefined),
    );
  };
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
          screenName={
            SCREEN_NAME.TRANSPORTATION_PLAN_COST_MANAGEMENT_INTEGRATION.key
          }
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
  }
  // end setup

  renderFormUpdateCommonNormInfos(showLoader) {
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
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload) =>
                      this.onHandleSubmitUpdateNorm(payload)
                    }
                    loadingStatus={showLoader}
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
  //   downloadExcel(
  //     `${SCREEN_NAME.TRANSPORTATION_PLAN_COST_MANAGEMENT_INTEGRATION.key}TableData`,
  //     `${SCREEN_NAME.TRANSPORTATION_PLAN_COST_MANAGEMENT_INTEGRATION.value}.xlsx`,
  //     'Data',
  //     this.props.displayColumnInfos,
  //     'THÔNG TIN CƯỚC VẬN CHUYỂN',
  //     this.props.dataItems
  //   );
  // }

  exportExel = async () => {
    try {
      this.setState({ disableExcel: true });
      const page = 1;
      const pageSize = 500;
      const { fromDate, toDate, valueSearch } = this.state;
      const startDate = fromDate?.format("YYYY-MM-DD");
      const endDate = toDate?.format("YYYY-MM-DD");
      const params = {
        ...valueSearch,
        startDate,
        endDate,
        Page: page,
        PageSize: pageSize,
      };
      const resultsAll = await GetAllDataDowload(
        params,
        this.props.searchByFieldTruckingFeeAll,
      );
      this.props.exportExcel({
        data: mapTableNotEditData(resultsAll),
        displayColumnInfos: this.props.displayColumns,
        sheetName: `${SCREEN_NAME.TRANSPORTATION_PLAN_COST_MANAGEMENT_INTEGRATION.value}`,
        title: `${SCREEN_NAME.TRANSPORTATION_PLAN_COST_MANAGEMENT_INTEGRATION.value}`,
        companyInfo: this.props.dataItems,
        formulas: this.state?.aggregations?.reduce(
          (a, v) => ({ ...a, [v]: "sum" }),
          {},
        ),
      });
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
    }
  };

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

  renderCarHeader() {
    const search = window.location.search;
    return (
      <div>
        <Row>
          <Col md="5" xs="12">
            <HearderCardTitleAndZoom title="Quản lý cước vận chuyển" />
          </Col>
          <Col md="7" xs="12">
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <Button
                className="btn-primary"
                onClick={() => this.onSearchAbnormal(1)}
              >
                <SearchOutlined/> Kiểm tra cước
              </Button>
              <Tooltip title="Cập nhật định mức">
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
              </Tooltip>
              <Link
                to={`/management/transport-plan-cost-normal${search}`}
                target="_blank"
              >
                <Tooltip>
                  <Button className="second-btn">
                    <UnorderedListOutlined />
                  </Button>
                </Tooltip>
              </Link>

              {/* <Button color="secondary" className="btn" onClick={() => this.exportExel()}>
                <i className="fa fa-file-excel text-success" aria-hidden="true"></i> Excel
              </Button> */}

              <CustomBtn
                // disabled={this.state.disableExcel}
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
  onSearch = (pageNo, pageSize = 50) => {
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
    const params = {
      ...valueSearch,
      startDate,
      endDate,
      Page: page,
      PageSize: pageSize,
    };
    // const payload = this.getSearchPayload();
    this.setUrlParams(params, pageNo);
    return this.props.searchByFieldTruckingFee(params);
  };

  setValueSearchAndSearch = (data) => {
    this.setState(
      {
        valueSearch: {
          ...this.state.valueSearch,
          ConsignmentCode: data.ConsignmentCode || null,
          LicencePlate: data.LicencePlate || null,
          ContSerialNo: data.ContSerialNo || null,
          BillBookingNo: data.BillBookingNo || null,
          Customer: data.Customer || null,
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
    this.setState(
      {
        fromDate: startDate,
        toDate: endDate,
      },
      () => this.onSearch(1),
    );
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
    };
    return results;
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
      ListTravelFeeContUnit: dataCommons.ListTransportFeeContCategory,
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
    const pointForCalculateTransportFee =
      getRoutePointCalculateTransportFee(payload);
    const pointForCalculateTravelFee = getRoutePointCalculateTravelFee(payload);
    // TODO: check existed route
    const getExistedRouteWithTransportFee = await this.checkExistRoute(
      pointForCalculateTransportFee,
    );
    const getExistedRouteWithTravelFee = await this.checkExistRoute(
      pointForCalculateTravelFee,
    );
    const hasRouteWithTransportFee = this.returnValueRouteExisted(
      getExistedRouteWithTransportFee,
    );
    const hasRouteWithTravelFee = this.returnValueRouteExisted(
      getExistedRouteWithTravelFee,
    );
    // TODO: get setting required formula
    const settingFieldTransportFee = getColumnsRequiredFomular(
      this.props.settingFields[TRANSPORT_FEE_SCREEN].flattedColumns,
    );
    const settingFieldTravelFee = getColumnsRequiredFomular(
      this.props.settingFields[TRAVEL_FEE_SCREEN].flattedColumns,
    );
    const settingFieldOutSourceFee = getColumnsRequiredFomular(
      this.props.settingFields[OUT_SOURCE_TRANSPORT_FEE_SCREEN].flattedColumns,
    );
    // TODO: convert data commons for norm
    const data = convertSubmitDataCommons(
      payload,
      hasRouteWithTransportFee.hasExistRoute,
      hasRouteWithTravelFee.hasExistRoute,
    );

    //TODO: convert data follow by norm setting
    const normDataTransportFee = parseBodyByFomular(
      settingFieldTransportFee,
      data,
    );
    const normDataTravelFee = parseBodyByFomular(settingFieldTravelFee, data);
    const normDataOutSourceFee = parseBodyByFomular(
      settingFieldOutSourceFee,
      data,
    );

    const convertDataTransportFee = this.convertSubmitDataTransportFee(
      payload,
      normDataTransportFee,
      pointForCalculateTransportFee,
      hasRouteWithTransportFee.routesExisted,
      false,
    );
    const convertDataTravelFee = this.convertSubmitDataTravelFee(
      payload,
      normDataTravelFee,
      pointForCalculateTravelFee,
      hasRouteWithTravelFee.routesExisted,
    );

    const convertDataOutSourceFee = this.convertSubmitDataOutSourceTransportFee(
      payload,
      normDataOutSourceFee,
      pointForCalculateTransportFee,
      hasRouteWithTransportFee.routesExisted,
      true,
    );
    this.processingUpdateNormCommons(
      payload,
      convertDataTransportFee,
      convertDataTravelFee,
      convertDataOutSourceFee,
      hasRouteWithTransportFee.hasExistRoute,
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
    const itemExistedRouteCost =
      getDataNorm && getDataNorm[0] ? getDataNorm[0]?.value[0]?.value : null;
    const itemExistedTransportCost =
      getDataNorm && getDataNorm[1] ? getDataNorm[1]?.value[0]?.value : null;
    const itemExistedOutTransportCost =
      getDataNorm && getDataNorm[2] ? getDataNorm[2]?.value[0]?.value : null;
    const isExistedRouteCost = itemExistedRouteCost ? true : false;
    const isExistedTransportCost = itemExistedTransportCost ? true : false;
    const isExistedOutTransportCost = itemExistedOutTransportCost
      ? true
      : false;
    const results = {
      itemExistedRouteCost: itemExistedRouteCost,
      itemExistedTransportCost: itemExistedTransportCost,
      itemExistedOutTransportCost: itemExistedTransportCost,
      isExistedRouteCost: isExistedRouteCost,
      isExistedTransportCost: isExistedTransportCost,
      isExistedOutTransportCost: isExistedOutTransportCost,
    };
    return results;
  };

  processingUpdateNormCommons = async (
    payload,
    convertDataTransportFee,
    convertDataTravelFee,
    convertDataOutSourceFee,
    hasRouteWithTransportFee,
    hasRouteWithTravelFee,
  ) => {
    let promiseActions = null;
    let promiseUpdateRelatedAddress = this.getDataSubmitRelatedAddress(
      payload,
      convertDataTravelFee,
    );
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
      convertDataTransportFee,
      convertDataTravelFee,
      convertDataOutSourceFee,
    );

    const promiseAlls = [promiseActions, promiseUpdateRelatedAddress];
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

  getDataSubmitRelatedAddress(payload, convertDataTravelFee) {
    const routesRoot = this.state.itemWillUpdate.ListAddingFee;
    const routeIndexFormValue = payload.RouteName.index;
    const routesFormValue = payload.RouteName;
    const routesRootForSubmit = routesRoot[routeIndexFormValue];
    const fields = ["StartingPointId", "DestinationId"];
    const obj = ["StartingPoint", "Destination"];
    let payloads = [];
    let promise = null;
    fields.forEach((el, i) => {
      const objectInIndex = obj[i];
      const payload = {
        ...routesRootForSubmit[objectInIndex],
        Id: routesRootForSubmit[el],
        Address: routesRootForSubmit[objectInIndex]?.Address ?? "",
        RelatedAddressId: getValue(convertDataTravelFee[el]),
        RelatedAddress: this.getAddressNamePayload(
          routesRootForSubmit,
          routesFormValue,
          obj[i],
        ),
      };
      payloads.push(payload);
    });
    promise = payloads.map((el) => {
      return this.props.updateRouteAddress(el);
    });
    return promise;
  }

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
        return createFunc(formData);
      } else {
        return updateFunc(formData);
      }
    }
  }

  findPropFuncCreateUpdateNorm = async (
    selected,
    transportCosts,
    travelFees,
    outSourceFee,
  ) => {
    const existedNormValue = await this.getExistedNormValue(
      selected,
      travelFees,
    );
    let actionPromise = [];
    const truckingFeeId = this?.props?.formData?.TruckingFeeNormId ?? 0;
    const outSourceTruckingFeeId =
      this?.props?.formData?.OutSourceTruckingFeeNormId ?? 0;
    const travelFeeId = this?.props?.formData?.TravelFeeNormId ?? 0;

    // TODO: covert Data submit props func by type
    const itemWillUpdateTransportCosts = this.getItemWillUpdate(
      transportCosts,
      truckingFeeId,
      existedNormValue?.itemExistedTransportCost ?? {},
    );
    const itemWillUpdateTravelFees = this.getItemWillUpdate(
      travelFees,
      travelFeeId,
      existedNormValue?.itemExistedRouteCost ?? {},
    );
    const itemWillUpdateOutSourceTransportCosts = this.getItemWillUpdate(
      outSourceFee,
      outSourceTruckingFeeId,
      existedNormValue?.itemExistedOutTransportCost ?? {},
    );

    // TODO: get type props funcs
    const typePropsFuncTransportCosts = this.findTypePropsFunc(truckingFeeId);
    const typePropsFuncOutSourceTransportCosts = this.findTypePropsFunc(
      outSourceTruckingFeeId,
    );
    const typePropsFuncTravelFees = this.findTypePropsFunc(travelFeeId);
    const typePropsFuncTransportCostsIsCreate =
      typePropsFuncTransportCosts === TYPE_CREATE_FUNC;
    const typePropsFuncOutSourceTransportCostsIsCreate =
      typePropsFuncOutSourceTransportCosts === TYPE_CREATE_FUNC;
    const typePropsFuncTravelFeesIsCreate =
      typePropsFuncTravelFees === TYPE_CREATE_FUNC;

    // TODO:  define action props
    const transportFeeFuncCreate = this.props.actionCreateTransportCost;
    const transportFeeFuncUpdate = this.props.actionUpdateTransportCost;
    const outSourceFeeFuncCreate =
      this.props.actionCreateOutSourceTransportCost;
    const outSourceFeeFuncUpdate =
      this.props.actionUpdateOutSourceTransportCost;
    const travelFeeFuncCreate = this.props.createRoadFee;
    const travelFeeFuncUpdate = this.props.updateRoadFee;

    // TODO: find props with type
    const transportFeeFunc = this.findPropsFuncs(
      typePropsFuncTransportCostsIsCreate,
      transportFeeFuncCreate,
      transportFeeFuncUpdate,
      itemWillUpdateTransportCosts,
      truckingFeeId,
      selected.SelectedTransportFee,
    );

    const travelFeeFunc = this.findPropsFuncs(
      typePropsFuncTravelFeesIsCreate,
      travelFeeFuncCreate,
      travelFeeFuncUpdate,
      itemWillUpdateTravelFees,
      travelFeeId,
      selected.SelectedTravelFee,
    );

    const outSourceFeeFunc = this.findPropsFuncs(
      typePropsFuncOutSourceTransportCostsIsCreate,
      outSourceFeeFuncCreate,
      outSourceFeeFuncUpdate,
      itemWillUpdateOutSourceTransportCosts,
      outSourceTruckingFeeId,
      selected.SelectedOutSourceTransportFee,
    );

    // TODO: get props by change value checkbox selected form
    if (
      selected.SelectedTransportFee &&
      selected.SelectedTravelFee &&
      selected.SelectedOutSourceTransportFee
    ) {
      actionPromise = [transportFeeFunc, travelFeeFunc, outSourceFeeFunc];
    } else {
      if (selected.SelectedTravelFee) {
        actionPromise = [travelFeeFunc];
      } else if (selected.SelectedTransportFee) {
        actionPromise = [transportFeeFunc];
      } else {
        actionPromise = [outSourceFeeFunc];
      }
    }

    return actionPromise;
  };

  checkExistNormValue(item, payload, travelFees) {
    // TODO: update routes by form change
    let itemUpdated = { ...item };
    const routeSelected = item.ListAddingFee[payload.indexRouteSelected];
    const payloadTransportFee = this.convertDataCalculateNorm({
      ...item,
      ListAddingFee: [routeSelected],
    });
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
      this.calculatingTruckingFee(payloadTransportFee, itemUpdated, true),
      this.calculatingOutSourceTruckingFee(
        payloadTransportFee,
        itemUpdated,
        true,
      ),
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
        this.setState({ oilNormLoading: false });
        this.setState({ travelFeeLoading: false });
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
    let statusRes = [];
    const results = routes.reduce((prevPromise, currentRoute, currentIndex) => {
      return prevPromise.then((res) => {
        return this.props.updateAddingTruckingFee({
          ...currentRoute,
          AdditionalOil:
            itemUpdateRefreshNorm.ListAddingFee[currentIndex].AdditionalOil,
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
    //   this.setState({ truckingFeeLoading: false });
    // });
  }

  refetchNorm(payload) {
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
  }

  onClickRefreshNorm(item) {
    this.setState({
      isShowModalRefreshNorm: !this.state.isShowModalRefreshNorm,
      itemUpdateRefreshNorm: item,
    });
  }

  openModalRefreshNorm() {
    this.setState({
      isShowModalRefreshNorm: !this.state.isShowModalRefreshNorm,
    });
  }

  closeModalRefreshNorm() {
    this.setState({ isShowModalRefreshNorm: false });
  }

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
        const {
          SelectedOilNorm,
          SelectedTravelFee,
          SelectedTransportFee,
          SelectedOutSourceTransportFee,
        } = field;
        let itemUpdated = { ...selectedDriverPLan[index] };
        if (isTrue(payload[SelectedOilNorm])) {
          await this.calculatingOilNorm(params, itemUpdated);
        }
        if (isTrue(payload[SelectedTravelFee])) {
          await this.calculatingTravelFee(params, itemUpdated);
        }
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
              truckingFeeLoading: false,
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

  //TODO: Add outsource transport fee 18/10/2021 Chinhnv
  async calculatingOutSourceTruckingFee(params, item, isCreate) {
    const { routes } = params;
    const calFunction = this.props.functions[OUT_SOURCE_TRANSPORT_FEE_KEY];
    const settingField =
      this.props.settingFields[OUT_SOURCE_TRANSPORT_FEE_SCREEN].flattedColumns;
    try {
      return await Promise.allSettled(
        routes.map((route, index) => {
          const inputParams = this.createInputParams(
            route,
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
      );
    } finally {
      const currentRoutes = routes.map((route_2) => {
        const newRoute = {
          ...route_2,
        };
        const TRUCKING_FEE_FIELDS = [
          "RentedBulkUnitPrice",
          "RentedTruckingFee",
        ];
        TRUCKING_FEE_FIELDS.forEach((field_1) => {
          newRoute[field_1] = route_2[field_1];
        });
        return newRoute;
      });
      item.ListAddingFee = currentRoutes;
      this.setState({ outSourceTruckingFeeLoading: false });
    }
  }

  async calculatingTruckingFee(params, item, isCreate) {
    const { routes } = params;
    const calFunction = this.props.functions[TRANSPORT_FEE_KEY];
    const settingField =
      this.props.settingFields[TRANSPORT_FEE_SCREEN].flattedColumns;
    try {
      return await Promise.allSettled(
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
      );
    } finally {
      const currentRoutes = routes.map((route_2) => {
        const newRoute = {
          ...route_2,
        };
        const TRUCKING_FEE_FIELDS = [
          "RealTransportFeePrice",
          "ContractTransportFeePrice",
          "TruckingFee",
          "TruckingFeeContract",
        ];
        TRUCKING_FEE_FIELDS.forEach((field_1) => {
          newRoute[field_1] = route_2[field_1];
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
    }
  }

  async calculatingTravelFee(params, item, isCreate) {
    const { routes } = params;
    const calFunction = this.props.functions[TRAVEL_FEE_KEY];
    const settingField =
      this.props.settingFields[TRAVEL_FEE_SCREEN].flattedColumns;
    try {
      const res_1 = await Promise.allSettled(
        routes.map((route, routeIndex) => {
          const inputParams = this.createInputParams(
            route,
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
                // const FIELDS = ['TicketFee', 'MealAllowance', 'LawFee', 'TyreFee', 'OtherFee', 'TravelAllowance'];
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
      );
      return res_1;
    } finally {
      item.ListAddingFee = routes;
      this.setState({ travelFeeLoading: false });
    }
  }

  async calculatingOilNorm(params, item) {
    const { routes } = params;
    const calFunction = this.props.functions[OIL_NORM_KEY];
    const settingField =
      this.props.settingFields[OIL_NORM_SCREEN].flattedColumns;
    try {
      const res_1 = await Promise.allSettled(
        routes?.map((route, index) => {
          const inputParams = this.createInputParams(
            { ...route, routeIndex: index },
            params,
            CALCULATE_BY_ROOT_ADDRESS,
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
      );
      item.ListAddingFee = routes;
      return res_1;
    } finally {
      this.setState({ oilNormLoading: false });
    }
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
    const nextTransportCompanyId = item?.TransportCompanyId;
    const calculatingCategoryId = item.CalculatingCategoryId ?? null;
    const contCategory1 = item?.ContSerialNo1?.ContCategoryId ?? null;
    const contCategory2 = item?.ContSerialNo2?.ContCategoryId ?? null;
    const fullContCategoryId1 = item?.FullContCategoryId1 ?? null;
    const fullContCategoryId2 = item?.FullContCategoryId2 ?? null;
    const nextVehicleCategoryId =
      item?.TractorTrailer?.VehicleCategoryId ?? null;
    const contCategoryUnit1 = item?.ContSerialNo1?.ContCategory?.UnitId ?? null;
    const contCategoryUnit2 = item?.ContSerialNo2?.ContCategory?.UnitId ?? null;
    const nextConsignmentId = item?.ConsignmentId;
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

    this.setState({ oilNormLoading: true });
    this.setState({ travelFeeLoading: true });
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
      calculatingCategoryId,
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
      joiningTruckingPlanId: item?.JoiningTruckingPlanId,
      consignmentGoodsTypeId:
        selectedConsignment?.ConsignmentGoodsTypeId ?? null,
    };
    return params;
  }

  lockActions(payload) {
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
        this.onSearch(this.state.currentPage ?? 1);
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
  }

  updateCommonNormInfo(payload) {
    const initRoutes = getRoutesHasFee(payload?.ListAddingFee ?? []);
    const normalizeRoutes = normalizeToOptions(initRoutes, "routeName");
    this.setState({
      isShowModal: !this.state.isShowModal,
      routesForUpdateNorm: normalizeRoutes,
      itemWillUpdate: payload,
    });
  }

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
            confirmRefreshNorm={(payload) => this.refetchNorm(payload)}
            handleCloseModal={() => this.closeModalRefreshNorm()}
          />
        </ModalBody>
      </Modal>
    );
  }

  renderSearch() {
    return (
      <Row form style={{ display: "flex", justifyContent: "flex-start" }}>
        <Col lg={12} md={12} xs="12">
          <FormGroup>
            <InputGroup>
              <InputGroupAddon addonType="prepend">
                <InputGroupText>
                  <i className="fa fa-calendar"></i>
                  <span style={{ fontStyle: "italic", marginLeft: "5px" }}>
                    Ngày điều xe
                  </span>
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
        {/* <Col>
          <InputGroup className="header-table-actions-and-paging">
            <InputGroupAddon addonType="prepend" style={{ marginLeft: 5 }}>
              <CustomizePaginationNew
                {...this.props.pagination}
                onChange={(page) => this.onSearch(page)}
              />{" "}
            </InputGroupAddon>
          </InputGroup>
        </Col> */}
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
              <Card>
                <CardHeader>{this.renderCarHeader()}</CardHeader>
                {this.renderSetupDialog()}
                {this.renderFormUpdateCommonNormInfos(showLoader)}
                {this.renderModelRefreshNorm()}
                <CardBody>
                  {this.renderSearch()}
                  <TableData
                    onChangePage={this.onSearch}
                    refetchNorm={(item) => this.onClickRefreshNorm(item)}
                    lockActions={(item) => this.lockActions(item)}
                    allSettingInfos={this.props.allSettingInfos}
                    loading={showLoader}
                    updateCommonNormInfo={(item) =>
                      this.updateCommonNormInfo(item)
                    }
                    truckingFee={this.state.truckingFee}
                    isOpenForm={this.state.isShowModal}
                    setValueSearchAndSearch={(data) =>
                      this.setValueSearchAndSearch(data)
                    }
                    handleOnChangePageSize={this.handleOnChangePageSize}
                    setSelectedDriverPLan={(list) =>
                      this.setSelectedDriverPLan(list)
                    }
                    setCurrentPage={(currentPage) =>
                      this.setState({ currentPage })
                    }
                    // displayColumns={this.props.displayColumns}
                    disableRenderActions={!this.state.AbnormalData}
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
const mapStateToProps = (state) => ({
  ...state,
  pagination: state?.truckingFeeStore?.truckingFee?.pagination,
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
  isUpdateSubmit: state.downPaymentOrder.isUpdateSubmit,
  statusDownPayment: state.downPaymentOrder.statusDownPayment,
  dataItems: state.settingInfoStore.dataItems,
  allSettingInfos: state.settingInfoStore.dataSettings,
  extension: state.downPaymentOrder.extension,
  isReload: state.downPaymentOrder.isReload,
  listInstalmentFees: state.listPaymentOrderStore.listInstalmentFees,
  listFeesByInstalments: state.listPaymentOrderStore.listFeesByInstalments,

  truckingFee: state.truckingFeeStore.truckingFee,
  displayColumns: state.setupDialogStore.displayColumns,
  originalSettings: state.fieldSettingStore.originalSettings,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos.map(
    (column) => {
      const styledColumn = column;
      if (column.index === "Status") {
        styledColumn.bodyClassName = "text-center";
      }
      return styledColumn;
    },
  ),

  //TODO: props for fomular
  formulas: state.normSettingStore.formulas,
  functions: state.normSettingStore.functions,
  settingFields: state.setupDialogFormularStore.settingFields,
  formData: retrieveFormValues(state, "updateCommonsNormInfos"),
});

const mapDispatchToProps = {
  exportExcel: exportExcel,
  updateShowAlert: updateShowAlert,
  getTruckingFeePerPage: actionGetTruckingFeePerPage,
  searchTruckingFee: actionSearchTruckingFee,
  updateTruckingFee: actionUpdateTruckingFee,
  getSettingInfoByGroupId: getSettingInfoByGroupId,
  getAllSettingInfo: getAllSettingInfo,
  getSetupDialogColumns: fetchSetupDialogColumns,
  searchByFieldTruckingFee: actionSearchByFieldTruckingFee,
  searchByFieldTruckingFeeAll: actionSearchByFieldTruckingFeeAll,
  fetchSetupDialogColumnsFormulas: fetchSetupDialogColumnsFormulas,
  getDataNormSetting: getDataNormSetting,
  updateAddingTruckingFee: actionUpdateAddingTruckingFee,
  actionUpdateEditableFee: actionUpdateEditableFee,
  actionCreateTransportCost: actionCreateRealTransportCost,
  actionUpdateTransportCost: actionUpdateRealTransportCost,
  createRoadFee: actionCreateRoadFee,
  updateRoadFee: actionUpdateRoadFee,
  createRouters: actionCreateRouters,
  updateRouteAddress: updateRouteAddress,
  change: change,
  actionCreateOutSourceTransportCost: actionCreateOutSourceTransportCost,
  actionUpdateOutSourceTransportCost: actionUpdateOutSourceTransportCost,
  actionGetAllTruckingFee: actionGetAllTruckingFee,
  searchAbnormalByFieldTruckingFee: actionSearchAbnormalByFieldTruckingFee,
};

export default connect(mapStateToProps, mapDispatchToProps)(TransportCostPlan);
