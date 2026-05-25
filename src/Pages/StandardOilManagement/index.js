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
import FormGroup from "reactstrap/lib/FormGroup";
import {
  actionCreateFillUpFuelManagement,
  actionUpdateDriverPlan,
  exportExcel,
  updateShowAlert,
} from "actions";
import { getDataNormSetting } from "actions/norm/NormSetting";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { fetchSetupDialogColumnsFormulas } from "actions/setupDialogFormularAction";
import {
  getDataPerPage,
  getDataPerPageAll,
  updateStandardOil,
  updateStandardOilv2,
} from "actions/standardOilManagement";
import {
  actionGetTruckingFeeByID,
  actionUpdateTruckingFee,
} from "actions/truckingfee";
import { Dropdown, Tooltip } from "antd";
import { convertToNumber } from "commons/formatedNumber";
import {
  formatNumberToReadableString,
  normalizeInputToReadableString,
  numberOf,
} from "commons/MathUtils";
import {
  concatenateContCategory,
  convertMapToList,
} from "commons/NormFormulaUtils";
import { getAddress } from "commons/routesUtils";
import { getValue } from "commons/SelectUtils";
import {
  combinePlateNo,
  composeDriverName,
  dispatchFunctionMap,
  formmatDateToDDMMYYYYY,
  getAddressCalculateNorm,
  getContainerSerialNo,
  getDefaultBrowserDateFormatString,
  getMathByFomule,
  isNull,
  isNullOrEmpty,
  onSearchByPagination,
  renderHeaderReportPrint,
} from "commons/utils";
import { fommatCurrency } from "commons/ValidateEditable";
import { PRINT_STANDARD_OIL_SUCCESS } from "const/colors";
import {
  CALCULATE_BY_ROOT_ADDRESS,
  DEFAULT_PAGE_SIZE as PAGE_SIZE,
  DRIVER_PLAN_HIGHLIGHT_COLORS,
  FILL_ROW_NOTES,
  MSG_ADD_FAILURE,
  MSG_ADD_SUCCESS,
  OIL_NORM_KEY,
  OIL_NORM_SCREEN,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import httpClient from "HttpClient";
import moment from "moment";
import { QUOTATION_LIST_NOTIFICATION_TOAST } from "Pages/Repair/PurchasingAndQuotation/components";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { OverlayWrapper } from "views/ConditionalWrapper";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import FillColorOfRowNote from "views/FillColorOfRowNote";
import { toastError } from "views/renderToast";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";
import { PrinterOutlined, SettingOutlined } from '@ant-design/icons';

import FormPrint from "./form";
import { styleExportFile } from "./utils.js";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-toastify/dist/ReactToastify.css";
import "./react_dates_overrides.css";
require("moment/locale/vi");
pdfMake.vfs = pdfFonts;
const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTable"),
);

const SEARCH_MODES_DATE = [
  { value: 0, label: "Ngày tạo chuyến/Điều xe" },
  { value: 4, label: "Ngày xe đi" },
  { value: 2, label: "Ngày đóng hàng" },
  { value: 1, label: "Ngày xe đi (Sắp xếp theo chuyến kết hợp)" },
];
const FUEL_CACULATOR_TYPE = "Fuel_Caculator_Type";
const TRUCKING_PLAN_FIELDS = [
  "Id",
  "OilPrice",
  "StandardOil",
  "LoadStandardOil",
  "NonLoadStandardOil",
  "AdditionalOil",
  "Note",
];
const TRUCKING_PLAN_ROUTE_FIELDS = [
  "Id",
  "RouteId",
  "TractorTrailerId",
  "IsLoad",
  "LoadStandardOil",
  "OilNorm",
  "NonLoadStandardOil",
  "StandardOil",
  "Distance",
  "AdditionalOil",
  "AllocationOil",
  "TaxOil",
];
const ColumnNames = [
  {
    index: "STT",
    text: "STT",
    style: "tableHeaderFont",
    width: 25,
  },
  {
    index: "DepartureDate",
    text: "Ngày xe đi",
    style: "tableHeaderFont",
    width: "*",
  },
  {
    index: "LicensePlate",
    text: "Biển số xe",
    style: "tableHeaderFont",
    width: "*",
  },
  {
    index: "EmployeeName",
    text: "Tên lái xe",
    style: "tableHeaderFont",
    width: 100,
  },
  {
    index: "BillNoId",
    text: "Số phiếu cấp",
    style: "tableHeaderFont",
    width: "*",
  },
  {
    index: "OilPrice",
    text: "Đơn giá",
    style: "tableHeaderFont",
    width: "*",
  },
  {
    index: "AllowOil",
    text: "Lượng được đổ",
    style: "tableHeaderFont",
    width: "*",
  },

  {
    index: "OilMoney",
    text: "Tổng tiền",
    style: "tableHeaderFont",
    width: "*",
  },
];
class StandardOilManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      screenName: "StandardOilManagement",
      isShowModal: false,
      startDate: moment(),
      endDate: moment(),
      showSearch: true,
      standardOils: [],
      originStandardOils: [],
      dataSources: [],
      value: "",
      GoodsName: "",
      RouteName: "",
      PlateNo: "",
      isShowModalPrint: false,
      disableExcel: false,
      modeSearchDate: SEARCH_MODES_DATE[3],
      prinOil: false,
      error: undefined,
      errorAddOil: undefined,
    };
    this.timeout = {};

    this.table = React.createRef();
  }

  componentDidMount = () => {
    // get column
    const urlParams = this.props.match.params;
    const PlateNo = urlParams?.PlateNo ?? "";
    const monthYear = urlParams?.monthYear;

    this.props
      .getSetupDialogColumns(this.state.screenName)
      .then((data) => {})
      .catch((err) => {
        toast.error(this.props.setupDialogAlertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
    if (urlParams)
      this.setState(
        {
          startDate: monthYear ? moment(monthYear).startOf("month") : moment(),
          endDate: monthYear ? moment(monthYear).endOf("month") : moment(),
          value: {
            ...this.state.value,
            LicensePlate: PlateNo ?? "",
          },
        },
        () => this.handleSearch(),
      );
    else this.handleSearch();

    this.props.fetchSetupDialogColumnsFormulas(OIL_NORM_SCREEN);
    this.props.getDataNormSetting();
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps != this.props) {
      const standardOilManagementStore = nextProps.standardOilManagementStore;
      // show msg
      if (
        standardOilManagementStore.isShowMessage &&
        standardOilManagementStore.message
      ) {
        if (standardOilManagementStore.typeMessage === "error") {
          toast.error(standardOilManagementStore.message, {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        } else {
          toast.info(standardOilManagementStore.message, {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        }
        this.props.updateShowAlert();
      }
      // update data source

      const standardOils = standardOilManagementStore.listPerPage.map(
        (item, i) => {
          return {
            Id: item.Id,
            OilPrice: item.OilPrice,
            StandardOil: item.StandardOil,
            LoadStandardOil: item.LoadStandardOil,
            NonLoadStandardOil: item.NonLoadStandardOil,
            StandardOilDetails: item.Routes
              ? item.Routes.map((route, index) => {
                  return {
                    ...route,
                    Id: route.Id,
                    RouteId: route.RouteId,
                    TractorTrailerId: item.TractorTrailerId,
                    IsLoad: route.IsLoad,
                    StandardOil: route.StandardOil,
                    Distance: route.Distance,
                  };
                })
              : null,
          };
        },
      );
      this.setState({
        dataSources: nextProps.dataSource,
        standardOils: standardOils,
        originStandardOils: standardOils,
      });
    }
  }

  updateStandardOilOfDataSouce(oilNorm, truckingPlanRoute, truckingId) {
    const dataSources = [...this.state.dataSources];
    this.setTruckingPlanRoute(truckingPlanRoute, {
      ...truckingPlanRoute,
      OilNorm: oilNorm,
    });
    const truckingPlan = this.getTruckingPlan(dataSources, truckingId);
    truckingPlan.Routes = this.applyChangeRoutesForTruckingPlan(
      truckingPlan,
      truckingPlanRoute,
    );

    this.setState({ dataSources: dataSources });
  }

  updateNoteOfDataSource(note, truckingId) {
    const dataSources = [...this.state.dataSources];
    const truckingPlan = this.getTruckingPlan(dataSources, truckingId);
    truckingPlan.Note = note;

    this.setState({ dataSources: dataSources });
  }

  updateAdditionalOilOfDataSouce(AdditionalOil, truckingPlanRoute, truckingId) {
    const dataSources = [...this.state.dataSources];
    this.setTruckingPlanRoute1(truckingPlanRoute, {
      ...truckingPlanRoute,
      AdditionalOil: AdditionalOil,
    });
    const truckingPlan = this.getTruckingPlan(dataSources, truckingId);
    truckingPlan.Routes = this.applyChangeRoutesForTruckingPlan(
      truckingPlan,
      truckingPlanRoute,
    );
    this.setState({ dataSources: dataSources });
  }

  createInputParams(route, params, type) {
    const address = getAddressCalculateNorm(route, type);
    const startingPointId = address.startingPoint;
    const destinationId = address.destinationPoint;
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
    };
    return inputParams;
  }

  calculatingTotalStandardOil(truckingPlan) {
    const standardOil = truckingPlan.Routes.reduce((acc, route) => {
      const StandardOil = route.StandardOil;
      const sumOfStandardOil = acc + StandardOil;
      return sumOfStandardOil;
    }, 0);
    return standardOil;
  }

  setTruckingPlanRoute(truckingPlanRoute, res) {
    truckingPlanRoute.OilNorm = normalizeInputToReadableString(res.OilNorm);
    truckingPlanRoute.StandardOil = res.StandardOil;
    truckingPlanRoute.AdditionalOil = res.AdditionalOil;
    truckingPlanRoute.AllocationOil = res.AllocationOil;
    truckingPlanRoute.TaxOil = res.TaxOil;
  }
  setTruckingPlanRoute1(truckingPlanRoute, res) {
    truckingPlanRoute.AdditionalOil = res.AdditionalOil;
    truckingPlanRoute.StandardOil = res.StandardOil;
    truckingPlanRoute.OilNorm = res.OilNorm;
    truckingPlanRoute.AllocationOil = res.AllocationOil;
    truckingPlanRoute.TaxOil = res.TaxOil;
  }

  getTruckingPlan(dataSources, truckingId) {
    const truckingPlan = dataSources.find((row) => row.Id === truckingId);
    return truckingPlan;
  }

  applyChangeRoutesForTruckingPlan(truckingPlan, truckingPlanRoute) {
    const routes = truckingPlan.Routes.map((route) => {
      if (route.Id === truckingPlanRoute.Id) {
        return truckingPlanRoute;
      } else {
        return route;
      }
    });
    return routes;
  }

  createPayloadForUpdate(truckingPlan) {
    const payload = {};
    TRUCKING_PLAN_FIELDS.forEach((field) => {
      payload[field] = truckingPlan[field];
    });

    payload.StandardOilDetails = truckingPlan.Routes.map((route) => {
      const standardOilDetail = {};
      TRUCKING_PLAN_ROUTE_FIELDS.forEach((field) => {
        let fieldValue = route[field] === undefined ? null : route[field];
        if (
          field === "OilNorm" ||
          field === "AdditionalOil" ||
          field === "AllocationOil" ||
          field === "TaxOil"
        ) {
          fieldValue = numberOf(fieldValue);
        }
        standardOilDetail[field] = fieldValue;
      });
      standardOilDetail.TractorTrailerId = truckingPlan.TractorTrailerId;
      return standardOilDetail;
    });
    return payload;
  }

  calculatingOilNorm(oilNorm, truckingPlanRoute, truckingId, trucking) {
    const routesCount = trucking?.Routes?.length ?? 0;
    const contCategory1 = trucking?.ContSerialNo1?.ContCategoryId ?? null;
    const contCategory2 = trucking?.ContSerialNo2?.ContCategoryId ?? null;
    const fullContCategoryId1 = trucking?.FullContCategoryId1 ?? null;
    const fullContCategoryId2 = trucking?.FullContCategoryId2 ?? null;
    const contCategoryUnit1 =
      trucking?.ContSerialNo1?.ContCategory?.UnitId ?? null;
    const contCategoryUnit2 =
      trucking?.ContSerialNo2?.ContCategory?.UnitId ?? null;
    const weight = trucking?.IsDeliveryWeightCalculating
      ? trucking?.DeliveryWeight
      : trucking?.ReceiveWeight;
    const length = trucking?.Consignment?.Length;
    const height = trucking?.Consignment?.Height;
    const truckingTypeId = trucking?.Consignment?.TruckingTypeId;
    const goodsCategoryId = trucking?.GoodsCategoryId;
    const tractorTrailerId = trucking?.TractorTrailerId;
    const totalDistance = trucking?.Routes?.reduce(
      (distance, route) => distance + (route.Distance ?? 0),
      0,
    );

    const params = {
      distance: truckingPlanRoute.Distance,
      driverPlanTypeId: oilNorm.driverPlanTypeId,
      TruckingPlanDestinationPointId:
        trucking?.Routes[routesCount - 1]?.DestinationId,
      TruckingPlanStartingPointId: trucking?.Routes[0]?.StartingPointId,
      calculateByWeight: trucking.CalculateByWeight,
      calculatingNormFirstRoute:
        truckingPlanRoute?.Id === trucking?.Routes[0]?.Id,
      contCategory: concatenateContCategory(
        contCategory1 ?? fullContCategoryId1,
        contCategory2 ?? fullContCategoryId2,
      ),
      contCategoryId1: contCategory1,
      contCategoryId2: contCategory2,
      contUnitId1: contCategoryUnit1,
      contUnitId2: contCategoryUnit2,
      customerId: trucking?.Consignment?.CustomerId,
      deliveryWeight: trucking?.DeliveryWeight,
      goodsCategoryId: goodsCategoryId,
      isDeliveryWeightCalculating: trucking?.IsDeliveryWeightCalculating,
      isGoodConsolidation: trucking?.TractorFilter,
      moocId: trucking?.TransformedSemiTrailerCategoryId,
      packageQuantity: trucking?.PackageQuantity,
      receiveWeight: trucking?.receiveWeight,
      totalDistance: totalDistance,
      tractorTrailerId: tractorTrailerId,
      transportCompanyId: trucking?.TransportCompanyId,
      truckingTypeId: truckingTypeId,
      weight: weight,
      weightPerPackage:
        trucking?.packageQuantity === 0
          ? 0
          : weight / trucking?.PackageQuantity,
      width: trucking?.Consignment?.Width,
      length: length,
      height: height,
    };
    const calFunction = this.props.functions[OIL_NORM_KEY];
    const settingField =
      this.props.settingFields[OIL_NORM_SCREEN].flattedColumns;
    if (calFunction) {
      this.setState({ oilNormLoading: true });
      const inputParams = this.createInputParams(
        truckingPlanRoute,
        params,
        CALCULATE_BY_ROOT_ADDRESS,
      );
      calFunction(inputParams, oilNorm)(httpClient, {
        convertMapToList,
        settingField,
      })
        .then((res) => {
          const dataSources = [...this.state.dataSources];
          this.setTruckingPlanRoute(truckingPlanRoute, res);
          const truckingPlan = this.getTruckingPlan(dataSources, truckingId);
          truckingPlan.Routes = this.applyChangeRoutesForTruckingPlan(
            truckingPlan,
            truckingPlanRoute,
          );
          truckingPlan.StandardOil =
            this.calculatingTotalStandardOil(truckingPlan);
          const payloadForUpdate = this.createPayloadForUpdate(truckingPlan);
          this.setState({ oilNormUpdateLoading: true });
          this.props.updateStandardOilv2(payloadForUpdate, true).finally(() => {
            this.setState({
              oilNormUpdateLoading: false,
              dataSources: dataSources,
            });
          });

          return truckingPlanRoute;
        })
        .finally(() => {
          this.setState({ oilNormLoading: false });
        });
    }
  }

  handleError = (value, index, indexParent) => {
    const valueRaw = value?.replaceAll(",", "");
    if (valueRaw.length > 6) {
      return {
        index,
        indexParent,
        text: "Không phải là số!",
      };
    }
    return undefined;
  };

  handleChangeStandardOil(
    event,
    truckingPlanRoute,
    trucking,
    index,
    indexParent,
  ) {
    const oilNormText = event.target.value;
    const error = this.handleError(oilNormText, index, indexParent);
    this.setState({
      error,
    });
    const displayOilNorm = normalizeInputToReadableString(oilNormText);
    const OilNorm = numberOf(oilNormText);
    const truckingId = trucking.Id;
    const key = `${truckingId}-${truckingPlanRoute.Id}`;
    const AdditionalOil = truckingPlanRoute.AdditionalOil;

    this.updateStandardOilOfDataSouce(
      displayOilNorm,
      truckingPlanRoute,
      truckingId,
    );
  }

  handleChangeNote(event, trucking) {
    const note = event.target.value;
    const truckingId = trucking.Id;
    this.updateNoteOfDataSource(note, truckingId);
  }

  handleSubmit(event, truckingPlanRoute, trucking) {
    // const OilNorm = numberOf(truckingPlanRoute.OilNorm);
    if (this.state.error) return;
    const OilNorm = numberOf(event.target.value) ?? 0;
    const AdditionalOil = truckingPlanRoute.AdditionalOil;
    const driverPlanTypeId = trucking.DriverPlanTypeId;
    const oilNormObj = { OilNorm, AdditionalOil, driverPlanTypeId };
    if (
      OilNorm !== truckingPlanRoute.OilNorm ||
      (OilNorm === 0 && OilNorm !== truckingPlanRoute.OilNorm)
    ) {
      this.calculatingOilNorm(
        oilNormObj,
        truckingPlanRoute,
        trucking.Id,
        trucking,
      );
    }
  }

  handleSubmitNote(trucking) {
    const dataSources = [...this.state.dataSources];
    const truckingPlan = this.getTruckingPlan(dataSources, trucking.Id);
    truckingPlan.StandardOil = this.calculatingTotalStandardOil(truckingPlan);

    const payloadForUpdate = this.createPayloadForUpdate(truckingPlan);
    this.props.updateStandardOilv2(payloadForUpdate, true);
  }

  getByField(truckingPlan, field) {
    let results = [];
    truckingPlan.forEach((plan) => {
      if (plan?.[field]) results.push(this.toFloat(plan?.[field]));
      else results.push("");
    });
    return results;
  }

  handleSubmitField(item) {
    const payloadForUpdate = this.createPayloadForUpdate(item);
    this.props.updateStandardOilv2(payloadForUpdate, true);
  }

  updateFieldOfDataSource(value, route, truckingId, field) {
    const dataSources = [...this.state.dataSources];
    this.setTruckingPlanRoute1(route, {
      ...route,
      [field]: value,
    });
    const truckingPlan = this.getTruckingPlan(dataSources, truckingId);
    truckingPlan.Routes = this.applyChangeRoutesForTruckingPlan(
      truckingPlan,
      route,
    );
    this.setState({ dataSources: dataSources });
  }

  handleChangeField(event, field, route, item) {
    const { value } = event.target;
    const truckingId = item.Id;
    this.updateFieldOfDataSource(
      normalizeInputToReadableString(value),
      route,
      truckingId,
      field,
    );
  }

  getInputByField(Routes, field, item, pageNo) {
    let results = [];
    Routes.forEach((route, i) => {
      const isFieldsFulFilled =
        route.IsLoad !== null &&
        route.Destination &&
        route.StartingPoint &&
        item.TractorTrailer &&
        item.TractorTrailer.PlateNo &&
        item.TractorTrailer.PrePlateNo;
      const { oilNormLoading, oilNormUpdateLoading } = this.state;
      const disabled =
        !isFieldsFulFilled ||
        oilNormLoading ||
        oilNormUpdateLoading ||
        (!item.EditableTravelFee && item.EditableTravelFee !== null);

      pageNo
        ? results.push(
            <div style={{ display: "flex" }} key={route?.Id}>
              <Input
                style={{
                  paddingLeft: "0.175rem",
                  paddingRight: "0.175rem",
                  textAlign: "right",
                }}
                type="text"
                name={field}
                onBlur={(event) => this.handleSubmitField(item)}
                onChange={(event) =>
                  this.handleChangeField(event, field, route, item)
                }
                value={route?.[field]}
                key={route?.Id}
                // defaultValue={defaultValue ? defaultValue : null}
                placeholder="0"
                disabled={disabled}
              ></Input>
            </div>,
          )
        : results.push(route?.[field]);
    });
    return results;
  }

  getRouteAddress = (truckingPlan, field) => {
    if (isNullOrEmpty(truckingPlan)) return [];
    const routes = truckingPlan.map((plan) => {
      return getAddress(plan, field) ?? "";
    });
    return routes;
  };

  handleSubmitAdditionalOil(event, truckingPlanRoute, trucking) {
    const OilNorm = trucking.OilNorm;
    const AdditionalOil = event.target.value ?? 0;
    const driverPlanTypeId = trucking.DriverPlanTypeId;
    const oilNormObj = { OilNorm, AdditionalOil, driverPlanTypeId };
    const payloadForUpdate = this.createPayloadForUpdate(trucking);
    this.props.updateStandardOilv2(payloadForUpdate, true);
  }

  handleChangeAdditionalOil(
    event,
    truckingPlanRoute,
    trucking,
    index,
    indexParent,
  ) {
    const AdditionalOil = event.target.value;
    const errorAddOil = this.handleError(AdditionalOil, index, indexParent);
    this.setState({
      errorAddOil,
    });
    const displayAdditionalOil = normalizeInputToReadableString(AdditionalOil);
    const truckingId = trucking.Id;

    this.updateAdditionalOilOfDataSouce(
      displayAdditionalOil,
      truckingPlanRoute,
      truckingId,
    );
  }

  getAdditionalOil(truckingPlan, trucking, pageNo, indexParent) {
    let results = [];
    truckingPlan.forEach((route, i) => {
      let defaultValue = isNull(route.AdditionalOil) ? 0 : route.AdditionalOil;
      //disabled input when have no car or have not enough route info
      const isFieldsFulFilled =
        route.IsLoad !== null &&
        route.Destination &&
        route.StartingPoint &&
        trucking.TractorTrailer &&
        trucking.TractorTrailer.PlateNo &&
        trucking.TractorTrailer.PrePlateNo;
      const { oilNormLoading, oilNormUpdateLoading } = this.state;
      const disabled =
        !isFieldsFulFilled ||
        oilNormLoading ||
        oilNormUpdateLoading ||
        (!trucking.EditableTravelFee && trucking.EditableTravelFee !== null);
      pageNo
        ? results.push(
            <>
              <div style={{ display: "flex" }} key={route?.Id}>
                <Input
                  key={route?.Id}
                  style={{
                    paddingLeft: "0.175rem",
                    paddingRight: "0.175rem",
                    textAlign: "right",
                  }}
                  type="text"
                  onBlur={(event) =>
                    this.handleSubmitAdditionalOil(event, route, trucking)
                  }
                  onChange={(event) =>
                    this.handleChangeAdditionalOil(
                      event,
                      route,
                      trucking,
                      i,
                      indexParent,
                    )
                  }
                  value={defaultValue ? defaultValue : null}
                  // defaultValue={defaultValue ? defaultValue : null}
                  placeholder="0"
                  disabled={disabled}
                ></Input>
              </div>
              <div>
                {this.state.errorAddOil &&
                this.state.errorAddOil.indexParent === indexParent &&
                this.state.errorAddOil.index === i ? (
                  <span className="error">{this.state.errorAddOil.text}</span>
                ) : null}
              </div>
            </>,
          )
        : results.push(defaultValue);
    });
    return results;
  }

  getShipmentAddress(truckingPlan) {
    let shipmentAddresses = [];
    truckingPlan.forEach((plan) => {
      if (plan.Destination && plan.Destination.Address)
        shipmentAddresses.push(plan.Destination.Address);
      else shipmentAddresses.push("");
    });
    return shipmentAddresses;
  }

  handleOnChangePage(pageNo, pageSize) {
    onSearchByPagination(
      pageNo,
      this.props.pagination.pageNo,
      this.handleSearchChangePage,
      pageSize,
    );
  }

  extractRoute(fees) {
    const DefaultRoute = fees.map((fee) => ({
      StartingPointId: fee.StartingPointId,
      Distance: fee.Distance,
      DestinationId: fee.DestinationId,
      IsLoad: fee.IsLoad,
    }));
    return DefaultRoute;
  }

  getStandardOil(routes, trucking, pageNo, indexParent) {
    let standardOils = [];
    routes.forEach((route, i) => {
      let defaultValue = isNull(route.OilNorm) ? "" : route.OilNorm;
      //disabled input when have no car or have not enough route info
      const isFieldsFulFilled =
        route.IsLoad !== null &&
        route.Destination &&
        route.StartingPoint &&
        trucking.TractorTrailer &&
        trucking.TractorTrailer.PlateNo &&
        trucking.TractorTrailer.PrePlateNo;
      const { oilNormLoading, oilNormUpdateLoading } = this.state;

      const disabled =
        !isFieldsFulFilled ||
        oilNormLoading ||
        oilNormUpdateLoading ||
        (!trucking.EditableTravelFee && trucking.EditableTravelFee !== null);

      pageNo
        ? standardOils.push(
            <>
              <div style={{ display: "flex" }} key={route?.Id}>
                <Input
                  key={route?.Id}
                  style={{
                    paddingLeft: "0.175rem",
                    paddingRight: "0.175rem",
                    textAlign: "right",
                  }}
                  type="text"
                  onBlur={(event) => this.handleSubmit(event, route, trucking)}
                  onChange={(event) =>
                    this.handleChangeStandardOil(
                      event,
                      route,
                      trucking,
                      i,
                      indexParent,
                    )
                  }
                  value={defaultValue ? defaultValue : null}
                  // defaultValue={defaultValue ? defaultValue : ''}
                  placeholder="0"
                  disabled={disabled}
                ></Input>
              </div>
              <div>
                {this.state.error &&
                this.state.error.indexParent === indexParent &&
                this.state.error.index === i ? (
                  <span className="error">{this.state.error.text}</span>
                ) : null}
              </div>
            </>,
          )
        : standardOils.push(defaultValue);
    });
    return standardOils;
  }

  getNotes(item) {
    return (
      <div style={{ display: "flex" }}>
        <Input
          style={{
            paddingLeft: "0.175rem",
            paddingRight: "0.175rem",
            textAlign: "right",
          }}
          type="textarea"
          onBlur={(event) => this.handleSubmitNote(item)}
          onChange={(event) => this.handleChangeNote(event, item)}
          value={item?.Note ?? ""}
        ></Input>
      </div>
    );
  }

  toFloat(number) {
    const result = Number(parseFloat(number).toFixed(2));
    return !isNaN(result) ? result : null;
  }

  getTotalStandardOil(truckingPlan) {
    let totalStandardOil = 0;
    if (truckingPlan.Routes && Array.isArray(truckingPlan.Routes)) {
      truckingPlan.Routes.forEach((route, index) => {
        if (!route.IsCancel) {
          const AdditionalOil = convertToNumber(route.AdditionalOil ?? 0);
          const StandardOil = route.StandardOil ?? 0;
          totalStandardOil = totalStandardOil + AdditionalOil + StandardOil;
        }
      });
    }
    const roundedStandardOil = Math.round(totalStandardOil * 100) / 100;
    // const roundedStandardOil = Math.round(totalStandardOil);

    return roundedStandardOil;
  }

  getIsLoad(truckingPlan) {
    let isLoads = [];
    truckingPlan.forEach((plan) => {
      const loadStatus =
        plan.IsLoad === true
          ? "Có tải"
          : plan.IsLoad === false
            ? "Không tải"
            : null;
      isLoads.push(loadStatus);
    });
    return isLoads;
  }

  exportExel = async (
    customerColumns = this.state.customerColumns,
    prinOil = this.state.prinOil,
  ) => {
    try {
      this.setState({ disableExcel: true });
      const params = { ...this.getPayloand(1), Page: 1, PageSize: 500 };
      // const resultsAll = await GetAllDataDowload(params, this.props?.getDataPerPageAll);

      this.props.exportExcel({
        params,
        fucnGetAll: this.props?.getDataPerPageAll,
        // data: this.mapData(resultsAll),
        formatRow: this.formatRow(),
        fucnMapData: this.mapData,
        displayColumnInfos: prinOil
          ? customerColumns
          : this.props.displayColumnInfos,
        sheetName: "Quản lý định mức dầu",
        title: prinOil ? "ĐỊNH MỨC DẦU CẤP CHO XE" : "Thông tin định mức dầu",
        companyInfo: this.props.dataItems,
        // formulas: ['TotalStandardOilForSum', 'OilAmount1', 'OilAmount2', 'AdditionalOil'].reduce(
        //   (a, v) => ({ ...a, [v]: 'sum' }),
        //   {}
        // ),
        addLeftColumn: 1,
      });

      // downloadExcelAll(
      //   this.mapData(resultsAll),
      //   'Quản lý định mức dầu.xlsx',
      //   'Data',
      //   this.props.displayColumnInfos,
      //   'Thông tin định mức dầu',
      //   this.props.dataItems
      // );
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      this.toastError("Tạo file thất bại");
    }
  };
  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, QUOTATION_LIST_NOTIFICATION_TOAST);
  };
  toggle = () => {
    this.setState({ isShowModalPrint: !this.state.isShowModalPrint });
  };

  onClickPrint = (item) => {
    this.setState({
      isShowModalPrint: true,
      itemUpdate: {
        ...item,
        totalOilDefault: item.Routes ? this.getTotalStandardOil(item) : 0,
      },
    });
  };

  handlePrint = (item) => {
    const payload = {
      ...item,
      GoodTypeId: item?.Consignment?.GoodTypeId,
      GoodsCategoryId: item?.Consignment?.GoodsCategoryId,
      CustomerId: item?.Consignment?.CustomerId,
      HasInputedOnTransportCostScreen:
        item?.HasInputedOnTransportCostScreen ?? false,
    };
    payload.OilAmount1 = convertToNumber(payload.OilAmount1);
    payload.OilAmount2 = convertToNumber(payload.OilAmount2);
    this.props
      .updateDriverPlan(payload)
      .then(() => {
        if (!item.noPrint) {
          const docDefinition = this.createDocDefinition(item);
          pdfMake.createPdf(docDefinition).print();
          this.toggle();
        }
        this.handleSearch();
      })
      .catch();
  };

  createFillUpFuel = (payload) => {
    const payloadForSubmit = { ...payload };
    payloadForSubmit.FuelAmount = convertToNumber(payloadForSubmit.FuelAmount);
    payloadForSubmit.TractorTrailerId = getValue(
      payloadForSubmit.TractorTrailerId,
    );
    payloadForSubmit.ProviderId = getValue(payloadForSubmit.ProviderId);
    payloadForSubmit.OilMoney = convertToNumber(payloadForSubmit.OilMoney) ?? 0;
    payloadForSubmit.OilPrice = convertToNumber(payloadForSubmit.OilPrice) ?? 0;
    payloadForSubmit.currentPage = this.state.currentPage;
    if (payloadForSubmit.IsOuter) {
      payloadForSubmit.IsOuter = true;
    } else {
      payloadForSubmit.IsOuter = false;
    }
    this.props
      .createFillUpFuelManagement(payloadForSubmit)
      .then(() => {
        this.handleSearch();
        toast.info(MSG_ADD_SUCCESS, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      })
      .catch(() => {
        toast.error(MSG_ADD_FAILURE, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  };

  createDocDefinition(item) {
    const oilField = `OilAmount${item.indexItem}`;
    const fuelValue = item[oilField];
    const vehicle =
      combinePlateNo(item?.TractorTrailer) ?? ".......................";
    const driver = composeDriverName(item?.Driver) ?? ".......................";
    const driverPlanCode = item?.Id ?? "";
    // const code = driverPlanCode + '-' + item.indexItem ?? '.......................';
    const code = driverPlanCode ?? ".......................";
    const cont = item?.ContSerialNo1?.ContSerialNo ?? ".......................";
    const CustomerName =
      item.Consignment?.Customer?.PreConsignmentCode ??
      ".......................";
    const DriverPlanCode = item?.DriverPlanCode ?? ".......................";
    const routes = item?.Routes?.reduce((total, item, index) => {
      if (index === 0)
        return (total += `${item?.StartingPoint?.Address ?? "......................."} - ${
          item?.Destination?.Address ?? "......................."
        }`);
      return (total += ` - ${item?.Destination?.Address ?? "......................."}`);
    }, []);

    const docDefinition = {
      pageSize: "A4",
      //   pageOrientation: 'landscape',
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        { text: `PHIẾU CẤP XĂNG DẦU`, style: "header" },
        { text: `Số :${code}`, style: "code" },
        { text: `Biển số xe : ${vehicle}`, style: "item" },
        { text: `Tên lái xe : ${driver}`, style: "item" },
        { text: `Số cont : ${cont}`, style: "item" },
        { text: `Khách hàng : ${CustomerName}`, style: "item" },
        { text: `Mã điều vận : ${DriverPlanCode}`, style: "item" },
        {
          text: `Tuyến đường : ${routes ?? "......................."} `,
          style: "item",
        },
        { text: `Số Continue : .......................`, style: "item" },
        { text: `Số Lít : ${fuelValue}`, style: "item" },
        {
          text: `Số km tại thời điểm đổ xăng dầu :.......................`,
          style: "item",
        },

        {
          text: `Ngày ${moment().format("DD")} tháng ${moment().format("MM")} năm ${moment().format("YYYY")}`,
          style: "date",
        },
        {
          margin: [0, 0, 0, 3],
          style: "sign",
          columns: [
            {
              width: "33%",
              text: "Người đề nghị",
              alignment: "center",
            },
            {
              width: "33%",
              text: "Người lập phiếu",
              alignment: "center",
            },
            {
              width: "33%",
              text: "Thủ trưởng đơn vị",
              alignment: "center",
            },
            // {
            //   width: '33%',
            //   text: 'Người nhận hàng',
            //   alignment: 'center'
            // }
          ],
          columnGap: 10,
        },
        {
          margin: [0, 0, 0, 130],
          style: "sign_extend",
          columns: [
            {
              width: "33%",
              text: "(Ký, ghi rõ họ tên)",
              alignment: "center",
              italics: true,
            },
            {
              width: "33%",
              text: "(Ký, ghi rõ họ tên)",
              alignment: "center",
              italics: true,
            },

            {
              width: "33%",
              text: "(Ký, đóng dấu)",
              alignment: "center",
              italics: true,
            },
          ],
          columnGap: 10,
        },
        // {
        //   margin: [0, 0, 0, 3],
        //   style: 'sign',
        //   columns: [
        //     {
        //       width: '33%',
        //       text: 'Thủ kho',
        //       alignment: 'center'
        //     },
        //     {
        //       width: '33%',
        //       text: 'Kế toán trưởng',
        //       alignment: 'center'
        //     },
        //     {
        //       width: '33%',
        //       text: 'Thủ trưởng đơn vị',
        //       alignment: 'center'
        //     }
        //   ],
        //   columnGap: 10
        // },
        // {
        //   margin: [0, 0, 0, 130],
        //   style: 'sign_extend',
        //   columns: [
        //     {
        //       width: '33%',
        //       text: '(Ký, ghi rõ họ tên)',
        //       alignment: 'center',
        //       italics: true
        //     },
        //     {
        //       width: '33%',
        //       text: '(Ký, ghi rõ họ tên)',
        //       alignment: 'center',
        //       italics: true
        //     },
        //     {
        //       width: '33%',
        //       text: '(Ký, đóng dấu)',
        //       alignment: 'center',
        //       italics: true
        //     }
        //   ],
        //   columnGap: 10
        // }
        /*{
          text: '(Phiếu dầu có giá trị trong 5 ngày kể từ ngày cấp phiếu)',
          alignment: 'center',
          italics: true
        }*/
      ],
      styles: styleExportFile,
      defaultStyle: {},
    };
    return docDefinition;
  }
  formatRow = () => [
    {
      condition: (item, index) => {
        return true;
      },
      style: {
        backgroundColor: "#f2f2f2",
        fontWeight: 500,
      },
    },
    {
      condition: (item) =>
        !isNull(item.JoiningTruckingPlanId) || item.truckingPlanMerge,
      style: {
        backgroundColor: DRIVER_PLAN_HIGHLIGHT_COLORS.JOINING_DRIVER_PLAN,
        fontWeight: 500,
      },
    },
    {
      condition: (item) => {
        return !isNull(item.OilAmount1) || !isNull(item.OilAmount2);
      },
      style: {
        backgroundColor: PRINT_STANDARD_OIL_SUCCESS,
        fontWeight: 500,
      },
    },
    {
      condition: (item, index) => {
        return item.IsSupplied;
      },
      style: {
        backgroundColor: "#70e838",
        fontWeight: 500,
      },
    },
    // {
    //   condition: (item) => !item.EditableTruckingFee,
    //   style: {
    //     backgroundColor: 'rgb(239, 227, 175)'
    //   }
    // }
  ];

  renderModalPrint() {
    return (
      <div>
        <Modal
          backdrop="static"
          isOpen={this.state.isShowModalPrint}
          className={"modal-primary modal-lg " + this.props.className}
          toggle={this.toggle}
        >
          <ModalHeader>Tạo phiếu cấp dầu</ModalHeader>
          <ModalBody>
            <FormPrint
              defaultValues={this.state.itemUpdate}
              handlePrint={(values) => this.handlePrint(values)}
              createFillUpFuel={this.createFillUpFuel}
            />
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" onClick={this.toggle}>
              Đóng
            </Button>{" "}
          </ModalFooter>
        </Modal>
      </div>
    );
  }

  renderActions(item) {
    const disabled = item?.TractorTrailer?.OilSupplyForm;
    return (
      <React.Fragment>
        <Tooltip
          title={
            disabled
              ? "In phiếu cấp dầu (Lưu ý: Xe cấp dầu bằng thẻ)"
              : "In phiếu cấp dầu"
          }
        >
          <Button
            className="button-action"
            onClick={() => this.onClickPrint(item)}
            color="secondary"
          >
            <PrinterOutlined className={`${disabled ? "text-danger" : ""}`}/>
          </Button>
        </Tooltip>
      </React.Fragment>
    );
  }
  mapData = (dataSources, pageNo) => {
    const newData = dataSources?.map((item, i) => {
      const TotalStandardOil = item.Routes ? this.getTotalStandardOil(item) : 0;
      return {
        ...item,
        BillNoId: item.Id,
        EmployeeName: item?.Driver?.FirstName + item?.Driver?.LastName || "",
        AllowOil: item.Routes
          ? `${formatNumberToReadableString(this.getTotalStandardOil(item))} `
          : null,
        //STT: pageNo ? i + 1 + (pageNo - 1) * PAGE_SIZE : i + 1,
        STT: i + 1,
        LicensePlate:
          item.TractorTrailer &&
          item.TractorTrailer.PlateNo &&
          item.TractorTrailer.PrePlateNo
            ? `${item.TractorTrailer.PrePlateNo}-${item.TractorTrailer.PlateNo}`
            : "",
        TransportCompany: item.TransportCompany?.PreConsignmentCode ?? "",
        CustomerName: item.Consignment?.Customer?.PreConsignmentCode ?? "",
        IsLoad: item.Routes ? this.getIsLoad(item.Routes) : null,
        ShipmentAddress: item.Routes
          ? this.getShipmentAddress(item.Routes)
          : null,
        Distance: item.Routes ? this.getByField(item.Routes, "Distance") : null,
        AllocationOil: item.Routes
          ? this.getInputByField(item.Routes, "AllocationOil", item, pageNo)
          : null,
        TaxOil: item.Routes
          ? this.getInputByField(item.Routes, "TaxOil", item, pageNo)
          : null,
        DeliveryDate: item.DeliveryDate
          ? formmatDateToDDMMYYYYY(item.DeliveryDate)
          : "",
        StandardOil: item.Routes
          ? this.getStandardOil(item.Routes, item, pageNo, i)
          : "",
        TotalStandardOil: pageNo
          ? `${formatNumberToReadableString(TotalStandardOil)} lít`
          : formatNumberToReadableString(TotalStandardOil),
        TotalStandardOil2: formatNumberToReadableString(TotalStandardOil),
        OilMoney: formatNumberToReadableString(
          TotalStandardOil * item?.OilPrice,
        ),
        OilPrice: formatNumberToReadableString(item?.OilPrice),
        TotalStandardOilForSum: item.Routes
          ? this.getTotalStandardOil(item)
          : 0,
        AdditionalOil: item.Routes
          ? this.getAdditionalOil(item.Routes, item, pageNo, i)
          : null,
        TruckingType: item.Consignment?.TruckingType?.TruckingType || "",
        TruckingDate: formmatDateToDDMMYYYYY(item.TruckingDate),
        DepartureDate: formmatDateToDDMMYYYYY(item.DepartureDate),
        ConsignmentCode: item?.Consignment?.ConsignmentCode ?? "",
        OilAmount1: formatNumberToReadableString(item?.OilAmount1 ?? null),
        OilAmount2: formatNumberToReadableString(item?.OilAmount2 ?? null),
        actions: this.renderActions(item),
        SerialNo: getContainerSerialNo(item),
        JoiningTruckingPlan: item?.JoiningTruckingPlan?.DriverPlanCode || "",
        StartingPoint: this.getRouteAddress(item?.Routes, "StartingPoint"),
        Destination: this.getRouteAddress(item?.Routes, "Destination"),
        ConsignmentGoodsType:
          item?.ConsignmentGoodsType?.ConsignmentGoodsType ?? null,
        Note: item.TruckingNote,
      };
    });
    return newData;
  };
  fetchMoreData = () => {
    setTimeout(() => {
      if (this.props?.pagination?.pageNo < this.props?.pagination?.totalPage) {
        this.handleSearch(this.props?.pagination?.pageNo + 1);
      } else return;
    }, 200);
  };
  renderTableData() {
    const pageNo = this.props.pagination.pageNo ?? 1;
    return (
      <div className="mt-2">
        <OverlayWrapper active={this.props.loading || this.props.loadingData}>
          <CustomizeTable
            defaultSearch={this.state.value}
            id={`${this.state.screenName}TableData`}
            hover
            bordered
            striped
            responsive
            refs={this.table}
            keepPositionWhenChangeData
            dataSource={this.mapData(this.state.dataSources, pageNo)}
            pageSize={PAGE_SIZE}
            column={this.props.displayColumns}
            //loading={this.props.loading || this.props.loadingData}
            className={`${styleWithScrollTable("max-content-carmanage")} custom-table-v2`}
            pagination={{
              // customizable: this.props.loading || this.props.pagination.totalPage <= 1,
              customizable: true,
              onChange: (pageNo) => this.handleOnChangePage(pageNo),
              total: this.props.pagination.totalRecord ?? 0,
              current: pageNo,
            }}
            allowSelection
            formatRow={this.formatRow()}
            filterBy={{
              //DriverPlanCode: 'input',
              CustomerName: "input",
              LicensePlate: "input",
              // SerialNo: 'input',
              // BillNoId: 'input',
              StartingPoint: "input",
              Destination: "input",
              ShipmentAddress: "input",
              // TransportCompany: 'input',
              // VehicleName: 'input',
              // ContCategory: 'input',
              // CalculatingCategory: 'input',
              // Note: 'input',
              onSearch: this.handleFilter,
            }}
            summaryBy={{
              label: "Tổng",
              aggregations: [
                ...getMathByFomule(this.props.displayColumnInfos),
                {
                  index: "TotalStandardOil",
                  func: "sum",
                  maskIndex: "TotalStandardOil2",
                },
              ],
            }}
            // filterBy={{
            //   TruckingType: 'select'
            // }}
            fetchMoreData={this.fetchMoreData}
            useVirtualize
          ></CustomizeTable>
        </OverlayWrapper>
      </div>
    );
  }

  handleSearch(pageNo = 1) {
    const params = this.getPayloand(pageNo);
    this.setState({ isSearch: true });
    this.props.getDataPerPage(params);
  }
  handleSearchChangePage(pageNo = 1, pageSize) {
    const params = this.getPayloand(pageNo, pageSize);
    return this.props.getDataPerPage(params);
  }
  getModeAndValueSearch() {
    const { modeSearchDate } = this.state;
    const payload = {
      modeDate: getValue(modeSearchDate),
    };
    return payload;
  }
  getPayloand = (pageNo, pageSize = PAGE_SIZE) => {
    const startDate = this.state.startDate
      ? moment(this.state.startDate).format("YYYY-MM-DD")
      : "";
    const endDate = this.state.endDate
      ? moment(this.state.endDate).format("YYYY-MM-DD")
      : "";
    const modeSearch = this.getModeAndValueSearch();
    const params = {
      ...this.state.value,
      ...modeSearch,
      fromDate: startDate,
      toDate: endDate,
      Page: pageNo ? pageNo : 1,
      PageSize: pageSize,
    };
    return params;
  };
  async onHandleDateChange(startDate, endDate) {
    await this.setState({
      startDate: startDate,
      endDate: endDate,
    });
    this.handleSearch(1);
  }

  handleFilter = async (data) => {
    await this.setState({
      value: {
        LicensePlate: data.LicensePlate ?? "",
        CustomerCode: data.CustomerName ?? "",
        StartingPoint: data.StartingPoint ?? "",
        Destination: data.Destination ?? "",
        ShipmentAddress: data.ShipmentAddress ?? "",
        // DriverPlanCode: data.DriverPlanCode ?? '',
        // ConsignmentCode: data.ConsignmentCode ?? '',
        // Customer: data.Customer ?? '',
        // Note: data.Note ?? '',
        // DepartureDate: data.DepartureDate ?? '',
        // TransportCompany: data.TransportCompany ?? ''
      },
    });
    this.handleSearch(1);
  };

  handleKeyUp = (e) => {
    if (e.key === "Enter") {
      this.handleSearch();
    }
  };

  onChangeModeSearchDate(item) {
    if (item) {
      this.setState({ modeSearchDate: item }, () => {
        this.handleSearch(1);
      });
    }
  }

  renderSearchAddForm() {
    return (
      <Row>
        <Col className="align-items-center">
          <div>
            <Row style={{ display: "flex", justifyContent: "flex-start" }}>
                <Col lg={3} md={6} xs={12} style={{ zIndex: 2 }}>
                  <Select
                    placeholder="Chọn ngày tìm kiếm"
                    options={SEARCH_MODES_DATE}
                    onChange={(e) => this.onChangeModeSearchDate(e)}
                    value={this.state.modeSearchDate}
                  />
                </Col>
                <Col lg={6} md={6} xs={12}>
                  <FormGroup>
                    <InputGroup>
                      <InputGroupAddon
                        className="searchTextIcon"
                        addonType="prepend"
                      >
                        <InputGroupText>
                          <i className="fa fa-calendar"></i>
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
                        displayFormat={() =>
                          getDefaultBrowserDateFormatString()
                        }
                        enableOutsideDays
                        showClearDates
                        minimumNights={0}
                        isOutsideRange={(day) => false}
                      />
                    </InputGroup>
                  </FormGroup>
                </Col>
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
              onChange={(page, pageSize) => this.handleOnChangePage(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.handleOnChangePage(page, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  onClickSetup = () => {
    this.setState({
      isShowModal: !this.state.isShowModal,
    });
  };
  prinOil = (e) => {
    // const customerColumns = ColumnNames.reduce((total, item) => {
    //   const colums = [...this.props.displayColumnInfos, DEFAULT_COLUMN].filter((c) => c.ColumnName === item);
    //   return [...total, ...colums];
    // }, []);
    // console.log(customerColumns);
    // this.setState({ ColumnNames, customerColumns, prinOil: e.target.checked });
    const docDefinition = this.createDocOil();
    pdfMake.createPdf(docDefinition).print();
  };
  prinExcelOil = (e) => {
    const ColumnNames = [
      "STT",
      "DepartureDate",
      "LicensePlate",
      "EmployeeName",
      "BillNoId",
      "OilPrice",
      "TotalStandardOil",
      "OilMoney",
    ];
    const customerColumns = this.props.displayColumnInfos.filter((item) => {
      return ColumnNames.some((c) => c === item.ColumnName);
    }, []);
    this.setState({ ColumnNames, customerColumns, prinOil: true });
    this.exportExel(customerColumns, true).then(() =>
      this.setState({ prinOil: false }),
    );
  };

  //
  createDocOil = () => {
    const data = this.mapData(this.props.dataSource || []).filter(
      (ol, i) => ol.AllowOil > 0,
    );
    const OilMoney = [
      {
        text: "Tổng",
        colSpan: 6,
        fontSize: 8,
        alignment: "left",
      },
      {},
      {},
      {},
      {},
      {},
      {
        text: fommatCurrency(
          data.reduce((total, item) => total + +item.AllowOil, 0),
        ),
        colSpan: 1,
        fontSize: 8,
        alignment: "right",
      },
      {
        text: fommatCurrency(
          data.reduce(
            (total, item) => total + convertToNumber(item.OilMoney),
            0,
          ),
        ),
        colSpan: 1,
        fontSize: 8,
        alignment: "right",
      },
    ];

    // );

    const dataSheet = this.createTableDocOil(data);
    const valueData =
      dataSheet.length > 0
        ? [...dataSheet, OilMoney]
        : [
            [
              {
                text: "Không có định mức dầu",
                colSpan: ColumnNames.length,
                fontSize: 10,
                alignment: "center",
              },
              {},
              {},
              {},
              {},
              {},
              {},
            ],
          ];
    const docDefinition = {
      pageSize: "A4",
      //   pageOrientation: 'landscape',
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        { text: `ĐỊNH MỨC DẦU CẤP CHO XE`, style: "header" },
        {
          text: "Giờ in " + moment().format("LTS"),
          style: { alignment: "right", fontSize: 10 },
        },

        {
          style: "tableExample",
          table: {
            widths: ColumnNames.map((i, d) => i.width),
            body: [ColumnNames, ...valueData],
          },
        },
        {
          margin: [0, 0, 0, 3],
          style: "sign",
          columns: [
            {
              text: "",
              width: "33%",
            },
            {
              text: "",
              width: "33%",
            },
            {
              width: "33%",
              text:
                `Ngày ` +
                moment().format("DD") +
                `tháng ` +
                moment().format("MM") +
                ` năm ` +
                moment().format("YYYY"),
              alignment: "center",
            },
          ],
          columnGap: 10,
        },
        {
          margin: [0, 0, 0, 130],
          style: "sign_extend",
          columns: [
            { text: "", width: "33%" },
            {
              text: "",
              width: "33%",
            },
            {
              width: "33%",
              text: "Người lập phiếu",
              alignment: "center",
              italics: true,
            },
          ],
          columnGap: 10,
        },
      ],
      styles: styleExportFile,
      defaultStyle: {},
    };
    return docDefinition;
  };
  createTableDocOil = (arr = this.props.dataSource, isFeeOut) => {
    return arr.map((data, index) => {
      return ColumnNames.map((column) => {
        const values = this.mapValueDisplayDocument(
          data[column.index],
          column.index,
          index,
        );
        return {
          text: values?.text || "",
          //   width: { wpx: 300 },
          fontSize: 8,
          alignment: values?.style || "left",
        };
      });
    });
  };
  mapValueDisplayDocument = (value, indexValue, i) => {
    switch (indexValue) {
      case "STT":
        return { text: i + 1 };
      case "OilMoney":
        return { text: fommatCurrency(value), style: "right" };

      case "BillNoId":
        return { text: fommatCurrency(value), style: "right" };
      case "AllowOil":
        return { text: fommatCurrency(value), style: "right" };
      case "OilPrice":
        return { text: fommatCurrency(value), style: "right" };

      default:
        return { text: value };
    }
  };
  renderExportFile = () => {
    const items = [
      {
        key: "1",
        label: (
          <div
            onClick={(e) => {
              this.prinExcelOil(e);
            }}
          >
            <i className="fa fa-excel"></i>
            Excel
          </div>
        ),
      },
      {
        key: "2",
        label: (
          <div onClick={(event) => this.prinOil()}>
            <i className="fa fa-pfd"></i>
            PDF
          </div>
        ),
      },
    ];
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HearderCardTitleAndZoom title="Quản lý định mức dầu" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExel();
                }}
              />

              <Tooltip title="In phiếu dầu">
                <Dropdown
                  menu={{items}}
                  placement="bottom"
                >
                  <Button className="second-btn">
                    <PrinterOutlined/>
                  </Button>
                </Dropdown>
              </Tooltip>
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
  };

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
                {this.renderModalPrint()}
                {this.renderSearchAddForm()}
                {/* {this.renderEditModal()} */}
                <FillColorOfRowNote data={FILL_ROW_NOTES.STANDARD_OIL} />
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
  pagination: state.standardOilManagementStore.pagination,
  dataSource: state.standardOilManagementStore.listPerPage,
  loadingData: state.standardOilManagementStore.loading,
  truckingFeeByID: state.truckingFeeStore.truckingFeeByID,
  dataItems: state.settingInfoStore.dataItems,
  settingInfoMessage: state.settingInfoStore.message,
  formulas: state.normSettingStore.formulas,
  functions: state.normSettingStore.functions,
  settingFields: state.setupDialogFormularStore.settingFields,
});

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    getSetupDialogColumns: fetchSetupDialogColumns,
    exportExcel: exportExcel,
    updateShowAlert,
    getDataPerPage,
    getDataPerPageAll,
    updateStandardOil,
    updateTruckingFee: actionUpdateTruckingFee,
    getTruckingFeeByID: actionGetTruckingFeeByID,
    updateStandardOilv2,

    getDataNormSetting,
    fetchSetupDialogColumnsFormulas,
    updateDriverPlan: actionUpdateDriverPlan,
    createFillUpFuelManagement: actionCreateFillUpFuelManagement,
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(StandardOilManagement);
function getValueToSum(value) {
  return value?.props?.children?.props?.value || 0;
}
