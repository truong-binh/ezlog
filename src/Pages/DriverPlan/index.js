import React, { Fragment } from "react";
import ContentEditable from "react-contenteditable";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import Select from "react-select";
import { toast, ToastContainer } from "react-toastify";
import 'moment/locale/vi';
import {
  Button,
  ButtonDropdown,
  Card,
  CardBody,
  CardHeader,
  Col,
  DropdownItem,
  DropdownMenu,
  DropdownToggle,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Label,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
  Table,
} from "reactstrap";
import {
  CNav,
  CNavItem,
  CNavLink,
  CTabContent,
  CTabPane,
  CTabs,
} from "@coreui/react";
import {
  actionGetAllContainers,
  actionGetAllCustomersByType,
  actionGetAllTransportCompany,
  actionGetCalculatingCategory,
  actionGetConsignmentGoodsTypeById,
  actionGetDepartmentWithTractorTrailer,
  actionGetEmployeesByTransportCompanyID,
  actionGetGoodCategory,
  actionGetRouteByStartAndEnd,
  actionGetTractorTrailerByPrimaryCompany,
  actionGetUnitTypeByCategory,
  exportExcel,
  fetchAllRouteAddresses,
  fetchSetting,
  getEmployeesAll,
  updateFullStandard,
  updateShowAlert,
} from "actions";
import { resetTruckingFees } from "actions/adddriverplan";
import {
  changeCustomers,
  creatPlan,
  getFirstDataNotCont,
  getFirstDataProductOther,
  getScreenSetting,
  resetContInfo,
} from "actions/driverManyPlan";
import {
  actionConfirmUpdatePlan,
  actionCreateDriverPlan,
  actionDeleteDriverPlan,
  actionGetDriverPlanPerPage,
  actionGetSummaryCarInDay,
  actionSearchDriverPlanPerPage,
  actionSearchDriverPlanPerPageAll,
  actionUpdateDriverPlan,
  actionUpdateTractorTrailer,
  deletePhotoTruckingPlan,
  getTruckingPlanCommand,
  saveFastDispatcherForm,
  setContInfo,
  setSearchParams,
  updateInfoVAT,
  updatePhotoTruckingPlan,
  updatetruckingStatus,
  uploadFileTruckingPlan,
} from "actions/driverplan";
import { actionGetAllMoocs, getTypeRomooc } from "actions/mooc";
import { getDataNormSetting } from "actions/norm/NormSetting";
import {
  actionGetCustomsClearanceCompletedByOrderManagementID,
  actionGetOrderManagementByCustomsClearanceCompleted,
  actionGetOrderManagementInputByID,
} from "actions/ordermanagement";
import {
  getAllSettingInfo,
  getSettingInfoByGroupId,
} from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { actionGetStatusInfoOfDriverPlan } from "actions/statusinfo";
import {
  actionCreateVehicleDriver,
  actionFiltersCarByDepartment,
  actionGetVehiclesByTransportCompany,
} from "actions/vehicleInfoManagementActions";
import { Tooltip } from "antd";
import Axios from "axios";
import { decodeColumnsTree } from "commons/columnTreeUtils";
import { formatDateToDDMMYYYYString } from "commons/dateUtils";
// import exportExcel from 'commons/export/exportExcel';
import { convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { numberOf } from "commons/MathUtils";
import {
  NOTIFICATION_WS_URLS,
  pushNotification,
} from "commons/notificationConfigUtils";
import { makeReselectState, reselectGetOptions } from "commons/selectorUtils";
import { normalizeToOptions } from "commons/SelectUtils";
import { TriangleBadges } from "commons/triangleBadges";
import {
  combinePlateNo,
  composeDriverName,
  composeTransportCompanyAbbr,
  convertValue,
  debounce,
  detectPointsOnRoutes,
  dispatchFunctionMap,
  formatDateToDDMMYYHHmm,
  formmatDateToDDMMYYYYY,
  formmatDateToYYYYMMDD,
  generateStyleTruckingStatus,
  getCustomerAndAbbrName,
  getDefaultBrowserDateFormatString,
  getModeSettings,
  isEmptyArray,
  isNull,
  isTrue,
  mapAddressNameWithPointType,
  onSearchByPagination,
  renderHeaderReportPrint,
  retrieveFormValues,
} from "commons/utils";
import {
  BTN_SAVE_AND_CONTINUE,
  BTN_SAVE_AND_NO_NOTIFICATION,
  CALCULATING_CATEGORY_NORMAL_TYPE_ID,
  CUSTOMER_TYPE,
  DEFAULT_PAGE_SIZE as PAGE_SIZE,
  DISPLAY_BTN_CREATE_TRUCKING_PLAN_SHORT,
  DRIVER_PLAN_CONTEXT_MENU,
  DRIVER_PLAN_HIGHLIGHT_COLORS,
  DRIVER_PLAN_TYPE,
  DRIVER_SCREEN_INDEX,
  DRIVER_SCREEN_URLs,
  FILL_ROW_NOTES,
  GOOD_TYPE,
  GROUP_SETTING_INFOS,
  INTERRUPT_API,
  IS_DELIVERY_POINT,
  IS_PACKING_POINT,
  IS_PICK_CONTAINER_POINT,
  SCREEN_NAME,
  SHOW_ALERT,
  TIME_SHOW_ALERT_MESS,
  TRANSPORT_BY_TRUCK,
  TRUCKING_STATUS,
  TRUCKING_STATUS_OPTIONS_FILTER,
  UNIT_TYPE_CATEGORY,
} from "const/common";
import { styleWithScrollTableV2 } from "const/styleConstant";
import { dataImg } from "file/logo-image";
import moment from "moment";
import CarDetail from "Pages/CarDetail";
import { commandTruckingPdf } from "Pages/DriverPlan/printComponent/antin/printPdfUtils";
import { HISTORY_TYPE } from "Pages/History/const";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { change } from "redux-form";
import Emitter from "services/emitter";
import { OverlayWrapper } from "views/ConditionalWrapper";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import { columns, styleExportFile } from "./columRenderFile";
import DriverPlanTable from "./DriverPlanTable";
import AddManyPlan from "./form/addManyPlan";
import CreateFee from "./form/CreateFee";
import EditDriverPlan from "./form/edit";
import EditCar from "./form/editCar";
import FastDispatcherForm from "./form/FastDispatcherForm";
import FormCombine from "./form/formCombine";
import FormConfirmUpdatePlan from "./form/formConfirmUpdatePlan";
import { Icon } from "./form/styled_components";
import TransportPlanForTheTruck from "./form/TransportPlanForTheTruck";
import UpdatePhoto from "./form/UpdatePhoto";
import EditStatus from "./formEditStatus/form";
import PrintDriverPlan, {
  createDocDefinitionDriverPlan,
  createPdfTableData,
  findTruckingPlanMerge,
  removeColumnAction,
} from "./utils";
import { CopyOutlined, DollarOutlined, EditOutlined, FileImageOutlined, FilePdfOutlined, HistoryOutlined, PrinterOutlined, SettingOutlined } from '@ant-design/icons';

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./react_dates_overrides.css";
import "./style.css";
pdfMake.vfs = pdfFonts;
const DeletePopConfirm = React.lazy(
  () => import("views/DeletePopConfirm/DeletePopConfirm"),
);
// const FormCombine = React.lazy(() => import('./form/formCombine'));
const AddCar = React.lazy(() => import("./form/addcar"));
const CustomAlert = React.lazy(() => import("views/CustomAlert"));
const CustomizePaginationNew = React.lazy(
  () => import("views/CustomizePaginationNew"),
);
const FillColorOfRowNote = React.lazy(() => import("views/FillColorOfRowNote"));
const SetupDialog = React.lazy(() => import("views/SetupDialog"));
const HeaderCardTitleAndZoom = React.lazy(
  () => import("containers/HeaderCardTitleAndZoom"),
);
const SchedulerGroupByDriver = React.lazy(
  () => import("Pages/SchedulerDriverPlan/GroupByDriver"),
);
import {} from '@ant-design/icons';
// const DEPARTMENT_BAI_ID = 2;
const DEBOUNCE_TIME = 750; // đơn vị ms
const TITLE_EDIT_FORM = "Sửa thông tin kế hoạch điều xe";
const TITLE_COMBINE_FORM = "Điều xe kết hợp";
const TITLE_CREATE_FORM = "Thêm kế hoạch điều xe";
const TITLE_CREATE_FORM_TRANSPORT_PLAN_FOR_THE_TRUCK =
  "Thêm kế hoạch điều xe tải";
const DRIVER_PLAN_SCREEN_NAME = "DriverPlan";
const SEARCH_MODES_DATE = [
  { value: 0, label: "Ngày tạo chuyến/Điều xe" },
  { value: 4, label: "Ngày xe đi" },
  { value: 1, label: "Ngày xe đi (Sắp xếp theo chuyến kết hợp)" },
  { value: 3, label: "ngày xe đi (Sắp xếp theo Xe ngoài)" },
];

const TRACTOR_TRAILER_INFO = [
  { value: true, label: "Xe Trong" },
  { value: false, label: "Xe ngoài" },
];

const SEARCH_MODES_INPUT = [
  { value: 0, label: "Trạng thái điều xe " },
  { value: 1, label: "Mã lô" },
  { value: 2, label: "Số xe" },
  { value: 3, label: "Số Cont" },
  // { value: 5, label: 'Hãng tàu' },
  { value: 6, label: "Chủ xe" },
  // { value: 7, label: 'Số Vỏ Cont' },
  { value: 8, label: "Hình thức vận chuyển" },
  { value: 9, label: "Khách hàng" },
];

const TYPE_XE_TRONG_CTY = 1;
// const TYPE_XE_NGOAI = 2;

const MyDropDownItem = ({ children, ...props }) => {
  return (
    <DropdownItem
      style={{ border: "solid 1px #eaeaea" }}
      className="pt-1 pb-1"
      {...props}
    >
      {children}
    </DropdownItem>
  );
};

class DriverPlan extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      editTitle: "",
      isDetail: false,
      isEdit: false,
      editType: "create",
      modalUD: {},
      formState: null,

      // add car
      isAddCar: false,
      //add many car
      isAddManyPlan: false,
      renderAlert: false,

      // defined data
      isLoading: false,
      dataSources: [],
      listChecked: [],
      currentPage: 1,
      totalRecord: 1,
      pagination: {
        customizable: true,
      },

      searchPayload: {
        value: "",
      },
      transportId: "",

      // setup
      isShowSetupModal: false,
      showSearch: false,
      openDispatchModal: false,
      active: 1,
      isSelectedItemScheduler: false,
      isPrint: false,
      itemPrint: {},
      isShowModalEditStatus: false,
      dataRoute: [],
      modeSearchDate: SEARCH_MODES_DATE[1],
      tractorTrailerInfo: TRACTOR_TRAILER_INFO[0],
      searchValues: {
        ConsignmentCode: null,
        ContSerialNo: null,
        PlateNo: null,
        TransportCompany: null,
        CustomerName: null,
        TruckingStatusId: null,
      },
      containersById: {},
      typeMoocById: {},
      moocsById: {},
      ConsignmentGoodsTypesById: {},
      invalidContShell: {},
      openCreateFee: false,
      CreateFeeData: [],
      isOpenformConfirnUpdatePlan: false,
      isOpenModalPhoto: false,
      itemformConfirnUpdatePlan: {},
      listEmployees: [],
    };

    // initial table
    this.table = React.createRef();
    this.cancelToken = React.createRef();

    this.formValues = null;
    this.formState = null;
    this.editDriverPlanRef = React.createRef();
  }
  // componentWillUnmount() {
  //   console.log(Object.keys(this.props), Object.keys(this.state));
  // }
  // shouldComponentUpdate(nextProps, nextState) {
  //   const objP = [
  //     'containers',
  //     'typeMooc',
  //     'isShowMessage',
  //     'originalSettings',
  //     'importationConsignments',
  //     'data',
  //     'formData',
  //     'dataItems',
  //     'itemTruckingPlanCommand',
  //     'moocs',
  //     'className',
  //     'search',
  //     'pagination',
  //     'transportationPlan',
  //     'pritateState',
  //     'listCustomers',
  //     'listDataCont',
  //     'listDataNotCont',
  //     'listDataForProductOther',
  //     'screenSettings',
  //     'displayColumnInfos',
  //     'displayColumns',
  //     'allCar',
  //     'alertMessage',
  //     'summaryCars'
  //   ];
  //   const isUpdateState = _.isEqual(nextState, this.state);
  //   const isUpdateProps = objP.some((e) => {
  //     return !_.isEqual(nextProps[e], this.props[e]);
  //   });

  //   return !isUpdateState || !isUpdateProps;
  // }

  searchConSignmentCode = () => {
    if (this.props?.pritateState?.screenConsignment) {
      this.setState(
        {
          searchValues: {
            ...this.state.searchValues,
            ConsignmentCode: this.props?.pritateState?.screenConsignment,
          },
        },
        () => {
          this.onSearch(1);
        },
      );
    } else {
      this.onSearch(1);
      if (this.state.active === 0) {
        this.getDataScheduler();
      }
    }
  };

  componentDidMount = () => {
        moment.locale('vi');
    const screenType = this.getScreenType();
    const payloadSearch = this.extractSearchParams();

    this.setScreenTypeToState(screenType);
    this.props.getEmployeesAll().then((employ) => {
      this.setState({ listEmployees: employ?.value?.data?.data || [] });
    });
    Promise.allSettled([
      this.props.getSetupDialogColumns(SCREEN_NAME.DRIVER_PLAN.key),
      // this.onSearch(1),
      this.searchConSignmentCode(),
      this.getTractorTrailerByPrimaryCompany(),
      this.props.getStatusInfoOfDriverPlan(),
      this.props.getAllMoocs(),
      this.props.getTypeRomooc(),
      this.props.actionGetAllContainers(),
      this.getSummaryDataCar(payloadSearch),
      this.props.getScreenSetting(),

      //tuan chuyển từ formCombine ra index
      this.props.fetchAllRouteAddresses(),
      this.props.getAllTransportCompany(),
      this.props.actionGetDepartmentWithTractorTrailer(),
      this.props.getUnitTypeByCategory(UNIT_TYPE_CATEGORY.WEIGHT_UNIT),
      this.props.getAllCustomers(CUSTOMER_TYPE.CUSTOMER),
      this.props.getConsignmentGoodsTypeById(GOOD_TYPE.RETAIL_ODR_MNG),
      this.props.getAllGoodCategories(GOOD_TYPE.RETAIL_ODR_MNG),
      this.props.actionGetCalculatingCategory(),
      this.props.fetchSetting(DRIVER_PLAN_SCREEN_NAME),
      this.props.getDataNormSetting(),
      this.props.getAllSettingInfo(),
      // đóng
    ]);

    // listen show alert
    Emitter.on(SHOW_ALERT, (payload) => {
      //   let isAddCar = payload.isDisableAddCars === undefined ? false : !payload.isDisableAddCars;
      // this.setState({
      //   ...payload,
      //   isAddCar: isAddCar
      // });
      // refresh state to default after show alert:)
      setTimeout(() => {
        this.setState({
          isAlert: false,
        });
      }, TIME_SHOW_ALERT_MESS);
    });

    Emitter.on("UPDATE_FORM_VALUES_OF_ADD_DRIVER_PLAN", (payload) => {
      this.formValues = payload.formValues;
      this.formState = payload.formState;
    });
  };

  getSummaryDataCar(payload) {
    this.props.actionGetSummaryCarInDay(
      payload,
      this.state.screenType,
      1,
      1000,
    );
  }

  getDataScheduler(value) {
    const today = new Date();
    const firstDayOfWeek = new Date(
      today.setDate(today.getDate() - today.getDay() + 1),
    );
    const lastDayOfWeek = new Date(
      today.setDate(today.getDate() - today.getDay() + 7),
    );
    const searchPayload = {
      fromDate: value?.startDate ?? formmatDateToYYYYMMDD(firstDayOfWeek),
      toDate: value?.endDate ?? formmatDateToYYYYMMDD(lastDayOfWeek),
    };
    this.props.searchDriverPlanPerPage(
      searchPayload,
      this.state.screenType,
      1,
      2000,
    );
  }

  getScreenType() {
    const {
      match: { url },
    } = this.props;
    const index = DRIVER_SCREEN_URLs.indexOf(url);
    return index;
  }

  setScreenTypeToState(screenType) {
    this.setState({ screenType });
  }

  // comment cause update state in component will update without good condition = infinite loop(crash)
  // UNSAFE_componentWillUpdate(nextProps) {
  //   if (nextProps.loading) {
  //     return;
  //   }
  //   if (nextProps.isShowMessage) {
  //     if (nextProps.typeMessage == 'error') {
  //       toast.error(nextProps.message, {
  //         position: toast.POSITION.TOP_CENTER,
  //         autoClose: TIME_SHOW_ALERT_MESS
  //       });
  //     } else if (nextProps.typeMessage == 'success') {
  //       toast.info(nextProps.message, {
  //         position: toast.POSITION.TOP_CENTER,
  //         autoClose: TIME_SHOW_ALERT_MESS
  //       });
  //     }
  //     this.props.updateShowAlert();
  //     /*
  //     if (this.state.renderAlert) {
  //       return;
  //     }
  //     this.setState({ renderAlert: nextProps.isShowMessage });
  //     this.props.updateShowAlert();
  //     setTimeout(() => {
  //       this.setState({ renderAlert: false });
  //     }, 3000);
  //     */
  //   }
  // }

  exportExcel = async () => {
    try {
      this.setState({ disableExcel: true });
      const searchPayload = this.extractSearchParams();
      const params = { ...searchPayload, Page: 1, PageSize: 100 };
      const resultAll = await GetAllDataDowload(
        params,
        this.props?.searchDriverPlanPerPageAll,
      );
      const newdata = this.mapData(resultAll, true);
      await this.props.exportExcel({
        data: newdata,
        displayColumnInfos: this.props.displayColumns,
        seachTime: {
          fromDate: moment(params.fromDate).format("l"),
          toDate: moment(params.toDate).format("l"),
        },
        sheetName: `${SCREEN_NAME.DRIVER_PLAN.value}`,
        title: "Chi tiết kế hoạch điều xe",
        companyInfo: this.props.dataItems,
        formatRow: this.formatRow(resultAll),
        // formulas: aggregations
      });

      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      this.toastError("Tạo file thất bại");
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

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={SCREEN_NAME.DRIVER_PLAN.key}
          handleCloseModal={this.handleCloseSetupModal}
        />
      </div>
    );
  }

  //   isNull(value) {
  //     if (value === null || value === undefined || value === '') {
  //       return true;
  //     }
  //     return false;
  //   }

  onChangePage(e, pageSize) {
    this.setState({
      currentPage: e,
    });
    onSearchByPagination(e, this.state.currentPage, this.onSearchPage, pageSize);
  }

  isObject(val) {
    if (val === null || val === undefined) {
      return false;
    }
    return typeof val === "object";
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isInputEmpty =
      nextProps.pritateState.input !== undefined ? false : true;

    let newIsLoading =
      nextProps.pritateState !== undefined
        ? nextProps.pritateState.isLoading
        : false;
    let dataSources = isInputEmpty ? [] : nextProps.pritateState.input.data;
    const containersById = this.state.containersById;
    if (
      this.props.containers !== nextProps.containers &&
      nextProps.containers.length
    ) {
      nextProps.containers.forEach((item) => {
        containersById[item.Id] = item;
      });
    }

    const typeMoocById = this.state.typeMoocById;
    if (
      this.props.typeMooc !== nextProps.typeMooc &&
      nextProps.typeMooc.length
    ) {
      nextProps.typeMooc.forEach((item) => {
        typeMoocById[item.Id] = item;
      });
    }

    const moocsById = this.state.moocsById;
    if (this.props.moocs !== nextProps.moocs && nextProps.moocs.length) {
      nextProps.moocs.forEach((item) => {
        moocsById[item.Id] = item;
      });
    }

    let totalRecord = isInputEmpty
      ? 0
      : nextProps.pritateState.input.pagination === undefined
        ? 0
        : nextProps.pritateState.input.pagination.totalRecord || 0;
    let currentPage = isInputEmpty
      ? 0
      : nextProps.pritateState.input.pagination === undefined
        ? 0
        : nextProps.pritateState.input.pagination.pageNo || 0;
    let pagination = {
      customizable: true,
    };

    if (totalRecord > PAGE_SIZE) {
      pagination = {
        total: totalRecord,
        current: currentPage,
        onChange: (e) => this.onChangePage(e),
      };
    }

    // // update state
    this.setState({
      isLoading: newIsLoading,
      dataSources: dataSources,
      currentPage: currentPage,
      totalRecord: totalRecord,
      pagination: pagination,
      containersById,
      typeMoocById,
      moocsById,
      // currentPage:
      //   !newIsLoading && dataSources.length === 0 ? 1 : this.state.currentPage
    });

    /*if (this.props.pritateState.input !== nextProps.pritateState.input) {
    }*/
    if (this.props.isShowMessage !== nextProps.isShowMessage) {
      this.onSearch(1);
    }

    if (nextProps.isShowMessage) {
      if (nextProps.typeMessage == "error") {
        toast.error(nextProps.message, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      } else if (nextProps.typeMessage == "success") {
        toast.info(nextProps.message, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      }
      this.props.updateShowAlert();
    }
  }

  convertFormValues(values) {
    const payload = { ...values };
    const SELECT_FIELDS = [
      "AssistantDriverId",
      "ConsignmentId",
      "ContSerialNoId1",
      "ContSerialNoId2",
      "FullContCategoryId1",
      "FullContCategoryId2",
      "EmployeeId",
      "SemiTrailerId",
      "TractorTrailerId",
      "groupcarsID",
      "TransportCompanyId",
      "ReceiveStatusId",
      "JoiningTruckingPlanId",
    ];
    convertValue(values, payload, SELECT_FIELDS, getValue);
    const NUMBER_FIELDS = [
      "ScaledOverallReceiveWeight",
      "ScaledOverallDeliveryWeight",
      "NetWeight",
      "DeliveryWeight",
      "ReceiveWeight",
      "PackageQuantity",
      "TrunckingStatusId",
      "TruckingFee",
      "RentedTruckingFee",
      "TravelAllowance",
      "StandardOil",
      "OverTime",
      "OverTimePrice",
      "OverTimeMoney",
      "OdometerIndex",
      "ContractTransportFeePrice",
      "TruckingFeeContract",
      "RealTransportFeePrice",
      "RentedBulkUnitPrice",
      "TicketFee",
    ];
    const truckingType = values?.Consignment?.TruckingTypeId;
    const weight = parseFloat(
      numberOf(
        truckingType != 2 && values?.IsDeliveryWeightCalculating
          ? values.DeliveryWeight
          : values.ReceiveWeight,
      ),
    ).toFixed(2);
    convertValue(values, payload, NUMBER_FIELDS, numberOf);
    /* 2020/07/15 LyLV Update TruckingFee START */
    payload.Routes = payload.Routes.map((route) => ({
      ...route,
      StartingPointId: getValue(route.StartingPointId),
      DestinationId: getValue(route.DestinationId),
      Distance: numberOf(route.Distance),
      IsLoad: getValue(route.IsLoad) ?? false,
      TruckingFee:
        truckingType != 2 && values.HasInputedOnTransportCostScreen
          ? Number(
              parseFloat(
                (weight ?? 0) * (numberOf(route.RealTransportFeePrice) ?? 0),
              ).toFixed(2),
            )
          : numberOf(route.TruckingFee),
      TruckingFeeContract:
        truckingType != 2 && values.HasInputedOnTransportCostScreen
          ? Number(
              parseFloat(
                (weight ?? 0) *
                  (numberOf(route.ContractTransportFeePrice) ?? 0),
              ).toFixed(2),
            )
          : numberOf(route.TruckingFeeContract),
    }));
    payload.ScreenSetting = this.props.originalSettings;
    /* 2020/07/15 LyLV Update TruckingFee END */
    return payload;
  }

  sendNotification = (driverIds, message) => {
    const payload = {
      title: "Thông báo vận chuyển",
      message,
      data: {},
      send_user_ids: driverIds,
    };
    pushNotification(payload, NOTIFICATION_WS_URLS.SEND_TO_USER);
  };

  onSubmitEdit = debounce((payload, type) => {
    // console.log(payload);
    let payloadData = this.convertFormValues(payload);
    payloadData.RentedBulkUnitPrice = payloadData.RentedTruckingFee;
    payloadData.RealTransportFeePrice = payloadData.TruckingFee;
    payloadData.ContractTransportFeePrice = payloadData.TruckingFee;
    // payloadData.TruckingFeeContract = payloadData.TruckingFee;
    payloadData.ContShellSerialNo = payloadData.ContShellSerialNo
      ? payloadData.ContShellSerialNo
      : null;
    payloadData.ContShellCategoryId = this.isObject(payload.ContShellCategoryId)
      ? payloadData.ContShellCategoryId
        ? payloadData.ContShellCategoryId.Id
        : null
      : payload.ContShellCategoryId;
    payloadData.CalculatingCategoryId = getValue(
      payloadData.CalculatingCategoryId,
    );
    payloadData.CalculateByWeight = getValue(payloadData.CalculateByWeight);
    payloadData.TransformedSemiTrailerCategoryId = getValue(
      payloadData.TransformedSemiTrailerCategoryId,
    );
    payloadData.DepartureDate =
      payloadData?.DepartureDateJoiningTruckingPlan ??
      payloadData.DepartureDate;
    if (payloadData.ContSerialNoId1 && !payloadData.FullContCategoryId1) {
      payloadData.IsContainerList = true;
    }
    // call api
    let actionPromise = null;
    payloadData.currentPage = this.state.currentPage;
    if (this.state.editType === "create") {
      actionPromise = this.props.createDriverPlan(payloadData);
    } else {
      payloadData.Id = payloadData.idOld;
      actionPromise = this.props.updateDriverPlan(payloadData);
    }

    actionPromise
      .then((res) => {
        if (type === undefined) {
          this.onClickCloseEditModal();
          this.onClickCloseModalTransportPlanForTheTruck();
        } else if (type === BTN_SAVE_AND_CONTINUE) {
          this.props.changeCont("EditDriverPlan", "ContSerialNoId1", null);
          this.props.changeCont("EditDriverPlan", "ContSerialNoId2", null);
          // this.props.changeCont('EditDriverPlan', 'TractorTrailerId', null);
          this.props.changeCont("EditDriverPlan", "EmployeeId", null);
          const defaultDateTime = moment();
          const newDateTime = defaultDateTime.format("YYYY-MM-DDTHH:mm:ss.SSS");
          const newDate = defaultDateTime.format("YYYY-MM-DD");
          const RENEW_TIME_FIELDS = {
            DepartureDate: moment().format("YYYY-MM-DDTHH:mm:ss.SSS"),
            ReturnDate: newDateTime,
            TruckingDate: newDateTime,
            DeliveryDate: newDate,
          };
          Object.keys(RENEW_TIME_FIELDS).forEach((key) => {
            this.props.change("EditDriverPlan", key, RENEW_TIME_FIELDS[key]);
          });
          this.props.resetTruckingFees();
          const consignmentId = payloadData.ConsignmentId;
          const importationConsignments = this.props.importationConsignments;
          const selectedImportationConsignment = importationConsignments.find(
            (consignment) => consignment.Id === consignmentId,
          );
          const selectedImportationConsignmentTruckingTypeId =
            selectedImportationConsignment?.TruckingType?.Id;
          if (selectedImportationConsignmentTruckingTypeId === 2) {
            this.props.getCustomsClearanceCompletedByOrderManagementID(
              consignmentId,
            );
          }
        }
        if (
          payload.BTN_SAVE_AND_NO_NOTIFICATION !== BTN_SAVE_AND_NO_NOTIFICATION
        ) {
          const mes =
            this.state.editType === "create"
              ? " Tạo mới dữ liệu thành công"
              : "Cập nhật dữ liệu thành công";
          toast.info(mes, {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
          this.onSearch(1);
        }
        console.log(
          "🚀 ~ DriverPlan ~ .then ~ this.formData?.EmployeeId:",
          payloadData,
        );

        if (this.state.editType === "create" && payloadData?.EmployeeId) {
          this.sendNotification(
            [payloadData?.EmployeeId],
            "Xe bạn đã được gán chuyến mới",
          );
        } else if (
          this.state.editType === "update" &&
          payloadData?.EmployeeId
        ) {
          this.sendNotification(
            [payloadData?.EmployeeId],
            "Bạn có một chuyến xe mới được cập nhật",
          );
        }
        // this.onSearch(1);
      })
      .catch((err) => {
        let error = "Đã xảy ra lỗi";
        const resError = err?.response?.data?.message;
        const status = err?.response?.data?.status;
        if (status === "403") {
          error = resError ?? error;
        }
        toast.error(error, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  }, DEBOUNCE_TIME);

  onClickDelete = (item) => {
    let id = item.Id;
    let msg = null;
    // check by status of consignments and truckingstatus
    // ConsignmentStatusId=7: lô đã vận chuyển
    // TrunckingStatus=11: đã giao hàng
    // TrunckingStatus=28: Về bãi
    // getConsignmentCodeAT_ = AT_ thì tùy ý xóa
    const ConsignmentCode = item?.Consignment?.ConsignmentCode ?? "";
    const getConsignmentCodeAT_ = ConsignmentCode.slice(0, 3) === "AT_";
    if (
      !getConsignmentCodeAT_ &&
      (item?.Consignment?.ConsignmentStatusId === 7 ||
        item?.TrunckingStatus?.Id === 11 ||
        item?.TrunckingStatus?.Id === 28)
    ) {
      msg = "Không xóa được lô hàng đã giao";
    }
    if (msg) {
      this.setState({
        isAlert: true,
        message: msg,
        typeMessage: "error",
      });
      setTimeout(() => {
        this.setState({
          isAlert: false,
        });
      }, 2000);
      return;
    }

    let currentPage =
      this.state.dataSources.length > 1
        ? this.state.currentPage
        : this.state.currentPage === 1
          ? this.state.currentPage
          : this.state.currentPage - 1;
    let pagination = { ...this.state.pagination };
    pagination.current = currentPage;
    this.setState({
      pagination: pagination,
      currentPage: currentPage,
    });
    this.props.deleteDriverPlan(id, currentPage).then((res) => {
      let pageNo = this.props.pagination.pageNo;
      if (this.props.data.length === 1 && pageNo !== 1) {
        pageNo--;
      }
      if (item.Driver) {
        this.sendNotification(
          [item?.Driver?.Id],
          `Chuyến xe ngày ${formatDateToDDMMYYYYString(item?.DeliveryDate)} của bạn đã bị hủy`,
        );
      }
      this.onSearch(1);
    });
  };

  onClickDetail = (item) => {
    let urlLink = `/management/driver-plan/detail/${item.Id}`;
    // return <Link to={{ pathName: urlLink }}></Link>;
    this.props.history.push(urlLink);
  };
  //onCLick to order-management-retail/detail
  onClickDetailOrder = (item) => {
    let urlLink = `/management/order-management-retail/detail/${item?.Id}/${item?.Consignment?.ConsignmentCode}`;
    this.props.history.push(urlLink);
  };

  onClickEdit = (item) => {
    this.setState({
      editTitle: TITLE_EDIT_FORM,
      isEdit: !this.state.isEdit,
      editType: "update",
      modalUD: item,
    });
  };

  onClickCombine = (item) => {
    this.setState({
      editTitle: TITLE_COMBINE_FORM,
      isOpenCombine: !this.state.isOpenCombine,
      editType: "update",
      modalUD: item,
    });
  };

  onClickStatus = (item) => {
    this.setState({
      isShowModalEditStatus: true,
      modalUD: item,
      editType: "edit",
    });
  };

  handleOpenModalEditStatus() {
    this.setState({
      isShowModalEditStatus: !this.state.isShowModalEditStatus,
    });
  }

  handleCloseModalEditStatus() {
    this.setState({
      isShowModalEditStatus: false,
    });
  }

  handleChangeContShell(e, item) {
    const ContShellSerialNo = e.target.textContent;
    if (
      ContShellSerialNo === item.ContShellSerialNo ||
      (!item.ContShellSerialNo && !ContShellSerialNo)
    )
      return;
    this.onHandleSubmitEditStatus({ ...item, ContShellSerialNo });
  }

  copyRecord(record) {
    const today = moment().format("YYYY-MM-DDTHH:mm:ss.SSS");
    const copiedRecord = {
      ...record,
      ContSerialNoId1: null,
      ContSerialNoId2: null,
      FullContSerialNo1: null,
      FullContSerialNo2: null,
      JoiningTruckingPlanId: null,
      TruckingDate: today,
    };
    // delete copiedRecord.Id;
    // delete copiedRecord.DriverPlanCode;
    return copiedRecord;
  }

  onClickCopy = (item) => {
    const copiedItem = this.copyRecord(item);
    this.setState({
      editTitle: TITLE_CREATE_FORM,
      isEdit: true,
      editType: "create",
      modalUD: copiedItem,
    });
  };

  onClickAdd = () => {
    const today = moment().format("YYYY-MM-DDTHH:mm:ss.SSS");
    const DeliveryDate = moment().format("YYYY-MM-DDTHH:mm:ss.SSS");
    this.setState({
      editTitle: TITLE_CREATE_FORM,
      isEdit: true,
      editType: "create",
      modalUD: {
        TruckingDate: today,
        DeliveryDate: DeliveryDate,
        Routes: [{}, {}],
      },
    });
  };

  openDispatchModalTransportPlanForTheTruck = () => {
    const today = moment().format("YYYY-MM-DDTHH:mm:ss.SSS");
    const DeliveryDate = moment().format("YYYY-MM-DDTHH:mm:ss.SSS");
    this.setState({
      editTitle: TITLE_CREATE_FORM_TRANSPORT_PLAN_FOR_THE_TRUCK,
      isEditTransportPlanForTheTruck: true,
      editType: "create",
      modalUD: {
        TruckingDate: today,
        DeliveryDate: DeliveryDate,
        Routes: [{}, {}],
      },
    });
  };
  onClickCloseModalTransportPlanForTheTruck = () => {
    this.setState({
      isEditTransportPlanForTheTruck: false,
    });
  };

  onSubmitAddCar = debounce((payload) => {
    payload.TransportCompanyId = getValue(payload.TransportCompanyId);
    payload.DriverFirstName = payload.DriverFirstName
      ? payload.DriverFirstName
      : null;
    payload.DriverLastName = payload.DriverLastName
      ? payload.DriverLastName
      : null;
    payload.DriverPhoneNumber = payload.DriverPhoneNumber
      ? payload.DriverPhoneNumber
      : null;
    this.props.createVehicleDriver(payload).then((res) => {
      const newCarId = res.action.payload.data.data?.Id;
      const newDriverId = res.action.payload.data.data?.Driver?.Id ?? null;
      const newAssistantDriverId =
        res.action.payload.data.data?.AssistantDriver?.Id ?? null;
      const newDriverPhoneNumber =
        res.action.payload.data.data?.Driver?.PhoneNumber ?? null;
      const newAssistantDriverPhoneNumber =
        res.action.payload.data.data?.AssistantDriver?.PhoneNumber ?? null;
      const notInputAssistantDriver =
        newDriverId &&
        newAssistantDriverId &&
        newAssistantDriverId === newDriverId;
      this.setState({ isEdit: true, isAddCar: false });
      const {
        TractorFilter,
        TransportCompanyId,
        groupcarsID,
        TruckingDate = moment().format("YYYY-MM-DDTHH:mm:ss.SSS"),
      } = this.props.formData;
      const TransportCompanyIdValue = getValue(TransportCompanyId);
      const carFilters = {
        transportCompanyID: TransportCompanyIdValue,
        departmentsID: getValue(groupcarsID),
        truckingDate: TruckingDate,
      };
      Promise.allSettled([
        this.props.getVehiclesByDepartment(carFilters, TractorFilter),
        this.props.getEmployeesByTransportCompanyID(TransportCompanyIdValue),
      ]).then((res1) => {
        this.props.change("EditDriverPlan", "TractorTrailerId", newCarId);
        this.props.change("EditDriverPlan", "EmployeeId", newDriverId);
        this.props.change(
          "EditDriverPlan",
          "driverPhone",
          newDriverPhoneNumber,
        );
        this.props.change(
          "EditDriverPlan",
          "AssistantDriverId",
          notInputAssistantDriver ? null : newAssistantDriverId,
        );
        this.props.change(
          "EditDriverPlan",
          "assistantDriverPhone",
          notInputAssistantDriver ? null : newAssistantDriverPhoneNumber,
        );
      });
    });
  }, DEBOUNCE_TIME);

  onClickCloseEditModal = () => {
    this.setState({
      isEdit: false,
      formState: null,
    });
    this.props.resetTruckingFees();
    this.formState = null;
    this.formValues = null;
  };
  onClickCloseCombineModal = () => {
    this.setState({
      isOpenCombine: false,
      formState: null,
    });
  };

  onClickOpenAddCarModal = (transportId, fromScreen) => {
    let formData = this.convertFormValues(this.formValues);
    this.setState({
      isAddCar: true,
      // isEdit: false,
      modalUD: formData,
      formState: this.formState,
      transportId: transportId,
      fromScreen: fromScreen,
    });
  };

  onClickCloseAddCarModal = () => {
    this.setState({
      isAddCar: false,
      // isEdit: true
    });
  };

  onClickOpenAddManyPlanModal = () => {
    this.setState({
      isAddManyPlan: !this.state.isAddManyPlan,
    });
  };

  onClickCloseAddManyPlanModal = () => {
    this.setState({
      isAddManyPlan: false,
    });
  };

  onClickCloseDetailModal = () => {
    this.setState({
      isDetail: false,
    });
  };
  onPrintDriverPlan = (payload) => {
    if (payload.typePrint) {
      const { itemPrint, dataRoute } = this.state;
      const { dataItems, itemTruckingPlanCommand, moocs } = this.props;
      const docDefinition = createDocDefinitionDriverPlan(
        itemPrint,
        dataItems,
        moocs,
        payload,
        itemTruckingPlanCommand,
        dataRoute,
      );
      pdfMake.createPdf(docDefinition).print();
      this.setState({ isPrint: false });
    } else {
      payload.ChargeNorm = convertToNumber(payload.ChargeNorm);
      payload.OilNormMore = convertToNumber(payload.OilNormMore);
      this.props
        .updateInfoVAT(payload)
        .then(() => {
          this.setState({ isPrint: false });
          toast.info("Cập nhật dữ liệu thành công", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        })
        .catch((err) => {
          toast.error("Đã xảy ra lỗi", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        });
    }
  };

  handlePrintCommandTrucking = (item) => {
    const template =
      this.props?.headerFooter?.find((t) => t.URL === "PDFTemplate")?.HTML ??
      "";
    this.props.getSettingInfoByGroupId(2).then((res) => {
      pdfMake
        .createPdf(
          commandTruckingPdf(
            { ...item, dataHeader: this.props.dataItems },
            template,
          ),
        )
        .print();
    });
  };

  renderPrintDriverPlanModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isPrint}
                toggle={() => this.onClickClosePrintModal()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickClosePrintModal()}>
                  In lệnh điều xe
                </ModalHeader>
                <ModalBody>
                  <PrintDriverPlan
                    moocs={this.props.moocs}
                    // record = {this.state.itemPrint}
                    handleCloseModal={() => this.onClickClosePrintModal()}
                    onHandleSubmit={(payload) =>
                      this.onPrintDriverPlan(payload)
                    }
                    defaultValue={this.state.itemPrint}
                  />
                  {/* {PrintDriverPlan()} */}
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  openTabHistory(item) {
    const DriverPlanCode = item?.DriverPlanCode.replaceAll("/", "|");
    window.open(
      `/history/${HISTORY_TYPE.DRIVER_PLAN}/${item?.Id}/${DriverPlanCode}`,
    );
  }

  openModalUpdatePhoto(item) {
    this.setState({
      isOpenModalPhoto: true,
      itemModalPhoto: item,
    });
  }

  closeModalUpdatePhoto = (item) => {
    this.setState({
      isOpenModalPhoto: false,
      itemModalPhoto: {},
    });
  };

  renderActions = (item) => {
    // let urlLink = `/management/driver-plan/detail/${item.Id}`;
    // const statusIsDelivered = item.TrunckingStatusId === TRUCKING_STATUS.DA_GIAO_HANG;
    // const statusIsReturnYard = item.TrunckingStatusId === TRUCKING_STATUS.VE_BAI;
    const EditableTruckingFee = item.EditableTruckingFee;
    let editableTruckingFee = false;
    if (EditableTruckingFee === null || EditableTruckingFee === true) {
      editableTruckingFee = false;
    } else {
      editableTruckingFee = true;
    }
    const isDisableBtnEdit =
      // statusIsDelivered ||
      // statusIsReturnYard ||
      editableTruckingFee ||
      item.EditableTruckingFee === false ||
      item.EditableTravelFee === false;
    const Show_Button_Add_Fee_Driver_Plan = this.props?.allSettingInfos?.some(
      (item) =>
        item.Name === "Show_Button_Add_Fee_Driver_Plan" &&
        item.DefaultValue === "1",
    );

    const checkColorImg = isEmptyArray(item.Resource);
    return (
      <div className="d-flex flex-wrap justify-content-between align-items-center ">
        <Tooltip title="In lệnh vận chuyển">
          <Button
            className="button-action"
            onClick={(event) => this.handlePrintCommandTrucking(item)}
            //   disabled={!item.TractorTrailerId}
          >
            <PrinterOutlined/>
          </Button>
        </Tooltip>
        <Tooltip title="Cập nhật">
          <Button
            className="button-action"
            onClick={() => this.onClickEdit(item)}
            disabled={isDisableBtnEdit}
          >
            <EditOutlined/>
          </Button>
        </Tooltip>
        <Tooltip title="Tạo chuyến kết hợp">
          <Button
            className="button-action"
            onClick={() => this.onClickCombine(item)}
            disabled={isDisableBtnEdit || !item.TractorTrailer}
          >
            <CopyOutlined/>
          </Button>
        </Tooltip>
        <Tooltip title="Xem lịch sử chỉnh sửa">
          <Button
            onClick={() => this.openTabHistory(item)}
            className="button-action"
          >
            <HistoryOutlined/>
          </Button>
        </Tooltip>
        <Tooltip title="Ảnh">
          <Button
            onClick={() => this.openModalUpdatePhoto(item)}
            className="button-action"
          >
            <FileImageOutlined/>
          </Button>
        </Tooltip>
        <Tooltip title="Xóa">
          <DeletePopConfirm
            onOk={() => this.onClickDelete(item)}
            onCancel={() => {}}
            confirmTitle={"Thông báo"}
            okText={"Xóa"}
            cancelText={"Hủy"}
            okIcon={"fa fa-check"}
            cancelIcon={"fa fa-times"}
            className="button-action"
            disabled={
              item.EditableTruckingFee === false ||
              item.EditableTravelFee === false
            }
          />
        </Tooltip>
        {Show_Button_Add_Fee_Driver_Plan ? (
          <Tooltip title="Tạo phí">
            <Button
              onClick={() => this.openopenCreateFeeModule(item)}
              className="button-action"
            >
              <DollarOutlined />
            </Button>
          </Tooltip>
        ) : null}
      </div>
    );
  };
  openopenCreateFeeModule(item = []) {
    this.setState({ CreateFeeData: item });
    this.setState({ openCreateFee: !this.state.openCreateFee });
  }
  getModeAndValueSearch() {
    const { modeSearchDate } = this.state;
    const payload = {
      modeDate: getValue(modeSearchDate),
    };
    return payload;
  }

  extractSearchParams() {
    const { searchValues } = this.state;
    const modeSearch = this.getModeAndValueSearch();
    const searchPayload = {
      fromDate: this.props.search.startDate
        ? this.props.search.startDate.format("YYYY-MM-DD")
        : null,
      toDate: this.props.search.endDate
        ? this.props.search.endDate.format("YYYY-MM-DD")
        : null,
      // value:
      //   modeSearch.searchMode !== getValue(SEARCH_MODES_INPUT[0])
      //     ? this.props.search.value
      //     : this.props.search.TruckingStatusId,
      // TruckingStatusId: this.props.search.TruckingStatusId,
      ...modeSearch,
      ...searchValues,
    };
    return searchPayload;
  }

  onSearch = (pageNo, screenType = this.state.screenType) => {
    const searchPayload = this.extractSearchParams();
    if (this.cancelToken.current) {
      this.cancelToken.current.cancel(INTERRUPT_API);
    }
    this.cancelToken.current = Axios.CancelToken.source();
    this.props
      .searchDriverPlanPerPage(
        searchPayload,
        screenType,
        pageNo,
        PAGE_SIZE,
        this.cancelToken.current,
      )
      .then()
      .catch((err) => {
        console.log(err);
      });
    this.getSummaryDataCar(searchPayload);
  };

  getTractorTrailerByPrimaryCompany = (value) => {
    const isPrimaryCompany = value ?? this?.state?.tractorTrailerInfo;
    const params = { isPrimaryCompany: getValue(isPrimaryCompany) };
    this.props.actionGetTractorTrailerByPrimaryCompany(params);
    this.setState({
      tractorTrailerInfo: isPrimaryCompany,
    });
  };

  onSearchPage = (pageNo, pageSize = PAGE_SIZE ) => {
    const searchPayload = this.extractSearchParams();
    return this.props.searchDriverPlanPerPage(
      searchPayload,
      this.state.screenType,
      pageNo,
      pageSize,
    );
  };

  onTextSearchKeyUp = (event) => {
    if (event.key === "Enter") {
      this.onSearch(1);
    }
  };

  onHandleDateChange(startDate, endDate) {
    this.props.setSearchParams({
      startDate: startDate,
      endDate: endDate,
    });
  }

  openDispatchModalWithNoConsignment() {
    this.setState({ openDispatchModal: true });
  }

  renderDispatchButton() {
    return (
      <ButtonDropdown
        isOpen={!!this.state.dropdownOpen}
        toggle={() => this.setState({ dropdownOpen: !this.state.dropdownOpen })}
      >
        <DropdownToggle caret color="success">
          <i className="fa fa-plus" /> Điều xe
        </DropdownToggle>
        <DropdownMenu>
          <MyDropDownItem onClick={() => this.onClickAdd()}>
            <Icon color="primary" size="sm">
              <i className="fa fa-plus" />
            </Icon>
            <span> 1 xe</span>
          </MyDropDownItem>
          <MyDropDownItem onClick={() => this.onClickOpenAddManyPlanModal()}>
            <Icon color="primary" size="sm">
              <i className="fa fa-cart-plus" />
            </Icon>
            <span> n xe</span>
          </MyDropDownItem>
          <MyDropDownItem
            onClick={() => this.openDispatchModalWithNoConsignment()}
          >
            <Icon color="primary" size="sm">
              <i className="fa fa-truck" />
            </Icon>
            <span> không cần lô</span>
          </MyDropDownItem>
          <MyDropDownItem
            onClick={() => this.openDispatchModalTransportPlanForTheTruck()}
          >
            <Icon color="primary" size="sm">
              <i className="fa fa-truck" />
            </Icon>
            <span> Xe tải</span>
          </MyDropDownItem>
        </DropdownMenu>
      </ButtonDropdown>
    );
  }

  onChangeModeSearchDate(item) {
    if (item) {
      this.setState({ modeSearchDate: item }, () => {
        this.onSearch(1);
      });
    }
  }

  setValueSearchAndSearch = debounce((data) => {
    this.setState(
      {
        searchValues: {
          ...this.state.searchValues,
          DispatchPersonnelId: data?.DispatchPersonnel?.Id || null,
          ConsignmentCode: data.consignmentTxt || null,
          ContSerialNo: data.contSerialNo1Txt || null,
          PlateNo: data.licencePlate || null,
          TransportCompany: data.transportCompanyAbbr || null,
          CustomerName: data.customerTxt || null,
          TruckingStatusId: getValue(data.TruckingStatus),
          BillBookingNo: data.BillBookingNo || null,

          Destination: data.DestinationTxt || null,
          ConsignmentGoodsType: data.ConsignmentGoodsTypeTxt || null,
          calculatingCategory: data.CalculateCategory || null,
          StartingPoint: data.StartingPointTxt || null,
          containerReturnYard: data.ContainterReturnYard || null,
          deliveryDate: data.deliveryDateTxt || null,
          CreatedBy: data.CreatedBy || null,
          Note: data.Note || null,
          ShippingLine: data.ShippingLine || null,
        },
      },
      () => {
        this.onSearch(1);
      },
    );
  });

  renderHeaderTable = () => {
    const calculateOilNormMode = getModeSettings(
      this.props.allSettingInfos,
      GROUP_SETTING_INFOS.Display_Btn_Create_Trucking_Plan_Short.GroupId,
      GROUP_SETTING_INFOS.Display_Btn_Create_Trucking_Plan_Short.Name,
    );
    const TransportByTruck = getModeSettings(
      this.props.allSettingInfos,
      GROUP_SETTING_INFOS.Transport_By_Truck.GroupId,
      GROUP_SETTING_INFOS.Transport_By_Truck.Name,
    );
    const calculateOilNormByRoute =
      calculateOilNormMode ===
      DISPLAY_BTN_CREATE_TRUCKING_PLAN_SHORT.VINAHONGPHAT;
    const screenIsDriverPlanTransportCost =
      this.state.screenType === DRIVER_SCREEN_INDEX.INCLUDING_COST;
    const screenTransportByTruck =
      TransportByTruck === TRANSPORT_BY_TRUCK.Enable;
    return (
      <Row
        className="pb-3"
        style={{ display: "flex", justifyContent: "space-between" }}
      >
        <Col
          xs={12}
          md={8}
          lg={8}
          style={{ display: "flex", justifyContent: "flex-start" }}
        >
          {this.state.active === 0 ? (
            <Col lg={3} md={6} xs={12} style={{ zIndex: 2 }}>
              <Select
                placeholder="Chọn loại xe"
                options={TRACTOR_TRAILER_INFO}
                onChange={(e) => this.getTractorTrailerByPrimaryCompany(e)}
                value={this.state.tractorTrailerInfo}
              />
            </Col>
          ) : (
            <>
              <Col lg={3} md={6} xs={12} style={{ zIndex: 2 }}>
                <Select
                  placeholder="Chọn ngày tìm kiếm"
                  options={SEARCH_MODES_DATE}
                  onChange={(e) => this.onChangeModeSearchDate(e)}
                  value={this.state.modeSearchDate}
                />
              </Col>
              <Col lg={6} md={6} xs={12}>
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
                    startDate={this.props.search.startDate}
                    startDatePlaceholderText="Từ ngày"
                    endDatePlaceholderText="Đến ngày"
                    startDateId="startDate"
                    endDate={this.props.search.endDate}
                    endDateId="endDate"
                    onDatesChange={({ startDate, endDate }) => {
                      this.onHandleDateChange(startDate, endDate);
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
                    displayFormat={() => getDefaultBrowserDateFormatString()}
                    enableOutsideDays
                    minimumNights={0}
                  />
                </InputGroup>
              </Col>
            </>
          )}
        </Col>

        <Col lg={4} md={4} xs={12}>
          <InputGroup className="header-table-actions-and-paging">
            <InputGroupAddon addonType="prepend" style={{ marginLeft: 5 }}>
              <Link to="/trucking-plan/map" className="btn btn-info">
                <i className="fa fa-map-marker" /> Bản đồ
              </Link>
            </InputGroupAddon>
            {screenTransportByTruck ? (
              <InputGroupAddon addonType="prepend">
                <Button
                  color="success"
                  onClick={() =>
                    this.openDispatchModalTransportPlanForTheTruck()
                  }
                >
                  <i className="fa fa-truck" />
                  Điều xe tải
                </Button>
              </InputGroupAddon>
            ) : null}
            {screenIsDriverPlanTransportCost || calculateOilNormByRoute ? (
              <InputGroupAddon addonType="prepend">
                <Button color="success" onClick={() => this.onClickAdd()}>
                  <i className="fa fa-plus" /> Điều xe
                </Button>
              </InputGroupAddon>
            ) : (
              this.renderDispatchButton()
            )}
          </InputGroup>
        </Col>
      </Row>
    );
  };

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className="header-table-actions-and-paging">
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.onChangePage(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.onChangePage(page, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  composeTransportCompany(item) {
    const TransportCompany = item.TransportCompany;
    if (!TransportCompany) return "";
    return TransportCompany.CustomerName;
  }

  getAddressTxt(item, field, index = 0) {
    // console.log('getAddressTxt', item, field, index);
    const Routes = item.Routes;
    if (!Routes || Routes.length === 0 || index < 0 || index >= Routes.length)
      return "";
    const indexRoute = Routes[index];
    const indexRouteField = indexRoute[field];
    if (!indexRouteField) return "";
    return indexRouteField.Address;
  }

  //   handleOnChangePageSize = (pageSize) => {
  //     if (this.props.searchUrl) {
  //       let searchParams = {};
  //       if (this.props.customSearch && this.props.customSearch.render) {
  //         searchParams = this.props.customSearch.extractSearchParams(this.props.search);
  //       } else {
  //         searchParams = {
  //           value: this.props.search.textSearch,
  //           fromdate: this.props.search.startDate.format('YYYY-MM-DD'),
  //           todate: this.props.search.endDate.format('YYYY-MM-DD')
  //         };
  //       }
  //       this.fetchReports(this.props.searchUrl, this.props.pagination.page, pageSize, searchParams);
  //     }
  //   };

  handleClickContextMenu = (event, action) => {
    const {
      type,
      payload: { recordId },
    } = action;
    const record = this.state.dataSources.find((item) => item.Id === recordId);
    // const statusIsDelivered = record.TrunckingStatusId === TRUCKING_STATUS.DA_GIAO_HANG;
    // const statusIsReturnYard = record.TrunckingStatusId === TRUCKING_STATUS.VE_BAI;
    const EditableTruckingFee = record.EditableTruckingFee;
    let editableTruckingFee = false;
    if (EditableTruckingFee === null || EditableTruckingFee === true) {
      editableTruckingFee = false;
    } else {
      editableTruckingFee = true;
    }
    const isDisableBtnEdit =
      // statusIsDelivered ||
      // statusIsReturnYard ||
      editableTruckingFee ||
      record.EditableTruckingFee === false ||
      record.EditableTravelFee === false;

    if (type === DRIVER_PLAN_CONTEXT_MENU.EDIT) {
      if (isDisableBtnEdit) {
        toast.error("Chức năng không dùng cho tuyến này", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      } else {
        this.onClickEdit(record);
      }
    } else if (type === DRIVER_PLAN_CONTEXT_MENU.DELETE) {
      if (
        record.EditableTruckingFee === false ||
        record.EditableTravelFee === false
      ) {
        toast.error("Chức năng không dùng cho tuyến này", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      } else {
        let isAgreed = window.confirm("Bạn có chắc muốn xóa dòng này không?");
        if (isAgreed) {
          this.onClickDelete(record);
        }
      }
    } else if (type === DRIVER_PLAN_CONTEXT_MENU.COPY) {
      this.onClickCopy(record);
    } else if (type === DRIVER_PLAN_CONTEXT_MENU.COMBINE) {
      if (record.TractorTrailer) {
        this.onClickCombine(record);
      } else {
        toast.error("Chức năng không dùng cho tuyến này", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      }
    }
  };
  mapData = (data, mapExcel) => {
    const { containersById, moocsById, typeMoocById } = this.state;
    // console.log(1382);
    return data.map((item, i) => {
      const statusId = item?.TrunckingStatus?.Id ?? null;
      const statusIsCancel = statusId === TRUCKING_STATUS.CANCEL;
      const note = item?.TruckingNote ?? "";
      const noteDriver = item.EIRNotice ? item.EIRNotice + "( Lái xe )" : "";
      const contSerialNo1Txt = item.ContSerialNo1?.ContSerialNo || "";
      const SealNo1Txt = item.ContSerialNo1?.SealNo || "";
      const SealNo2Txt = item.ContSerialNo2?.SealNo || "";
      const PlaceOfLifting = item?.PlaceOfLifting?.Address || "";
      const PlaceOfDropping = item?.PlaceOfDropping?.Address || "";

      const contCategory1Txt =
        item.ContSerialNo1?.ContCategory?.Abbr ||
        (item?.FullContCategoryId1
          ? containersById[item.FullContCategoryId1]?.Abbr
          : "") ||
        "";
      const contSerialNo2Txt = item?.ContSerialNo2?.ContSerialNo || "";
      const contCategory2Txt =
        item.ContSerialNo2?.ContCategory?.Abbr ||
        (item?.FullContCategoryId2
          ? containersById[item.FullContCategoryId2]?.Abbr
          : "") ||
        "";
      const typeMoocId =
        item?.TransformedSemiTrailerCategoryId || item.SemiTrailerId
          ? moocsById[item.SemiTrailerId]?.SemiTrailerCategoryId
          : null;
      item.backgroundWarning = item.IsAddingDestination ? true : "";
      item.departureDateTxt = item.DepartureDate
        ? moment(item.DepartureDate).format("DD/MM/YYYY hh:mm:ss")
        : null;
      item.returnDateTxt = item.ReturnDate
        ? moment(item.ReturnDate).format("DD/MM/YYYY hh:mm:ss")
        : null;
      item.routerTxt = item?.Route?.RouteName || "";
      item.unitTxt = item?.Unit?.UnitName || "";
      item.semiTrailerTxt = item?.SemiTrailerId
        ? moocsById[item.SemiTrailerId]?.SemiTrailerNo
        : "";
      item.createdDateTxt = formmatDateToDDMMYYYYY(item.CreatedDate);
      item.modifiedDateTxt = formmatDateToDDMMYYYYY(item.ModifiedDate);
      item.truckingDateTxt = formmatDateToDDMMYYYYY(item.TruckingDate);
      item.transportCompanyAbbr =
        item?.TransportCompany?.PreConsignmentCode || "";
      const { Consignment } = item;
      const pointDetected = detectPointsOnRoutes(item?.Routes, {
        consignmentGoodTypeId: item?.ConsignmentGoodsType?.Id,
      });
      const disableConfirmUpdate = this.disableConfirmUpdate(item);
      const Capacity =
        item?.Consignment?.Height *
        item?.Consignment?.Length *
        item?.Consignment?.Width;

      return {
        ...item,
        //index: mapExcel ? i + 1 : i + 1 + (this.state.currentPage - 1) * PAGE_SIZE,
        index: i + 1,
        deliveryDateTxt: formatDateToDDMMYYHHmm(item.DeliveryDate),
        consignmentTxt: Consignment?.ConsignmentCode ? (
          Consignment.ConsignmentCode[0] === "A" &&
          Consignment.ConsignmentCode[1] === "T" ? (
            <div style={{ position: "sticky" }}>
              <Link
                className="position-relative link"
                // onClick={() => this.onClickDetail(item)}
                to={`/management/order-management-retail/detail/${item?.Consignment?.Id}/${item?.Consignment?.ConsignmentCode}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {" "}
                {Consignment.ConsignmentCode}
              </Link>
              <TriangleBadges deg="137" top="-25px" right="-19px" />
            </div>
          ) : (
            <Link
              className="link"
              // onClick={() => this.onClickDetailOrder(item)}
              to={`/management/order-management-retail/detail/${item?.Consignment?.Id}/${item?.Consignment?.ConsignmentCode}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {Consignment.ConsignmentCode}
            </Link>
          )
        ) : (
          ""
        ),
        SealNo2Txt,
        SealNo1Txt,
        customerTxt: getCustomerAndAbbrName(Consignment?.Customer),
        contSerialNo1Txt,
        contCategory1Txt,
        contSerialNo2Txt,
        contCategory2Txt,
        Capacity,
        tractorTrailerTxt: item?.TractorTrailer?.VehicleCategory?.VehicleName,
        // transportCompanyAbbr: composeTransportCompanyAbbr(item.TransportCompany, item.TractorTrailer),
        transportCompanyAbbr: item?.transportCompanyAbbr,
        transportCompanyTxt: this.composeTransportCompany(item),
        licencePlate: item?.TractorTrailer ? (
          <div
            style={{ cursor: "pointer", color: "#0075ff" }}
            onClick={() => this.onClickOpenModalCarDetail(item)}
          >
            {combinePlateNo(item?.TractorTrailer)}
          </div>
        ) : (
          <div
            style={{ cursor: "pointer" }}
            className="text-danger"
            onClick={() => {
              this.onClickOpenModalEditCar(item);
            }}
          >
            {" "}
            Chọn xe
          </div>
        ),
        driverTxt: composeDriverName(item?.TractorTrailer?.Driver),
        driverPhone: item?.TractorTrailer?.Driver?.PhoneNumber,
        assistantDriverTxt: composeDriverName(
          item?.TractorTrailer?.AssistantDriver,
        ),
        assistantDriverPhone:
          item?.TractorTrailer?.AssistantDriver?.PhoneNumber,
        StartingPointTxt: mapAddressNameWithPointType(
          pointDetected,
          IS_PACKING_POINT,
        ),
        DestinationTxt: mapAddressNameWithPointType(
          pointDetected,
          IS_DELIVERY_POINT,
        ),
        ContainterReturnYard: mapAddressNameWithPointType(
          pointDetected,
          IS_PICK_CONTAINER_POINT,
        ),
        BillBookingNo: Consignment?.BillBookingNo || "",
        ShippingLine: Consignment?.ShippingLine?.ShippingLine || "",
        TruckingStatus:
          item.TrunckingStatus && item.TrunckingStatus.StatusName ? (
            mapExcel ? (
              item.TrunckingStatus.StatusName
            ) : (
              <Button
                className="btn"
                style={generateStyleTruckingStatus(item?.TrunckingStatusId)}
                onClick={() => this.onClickStatus(item)}
                disabled={statusIsCancel}
              >
                {item.TrunckingStatus.StatusName}
              </Button>
            )
          ) : null,
        actions: this.renderActions(item),
        isCalculatingBy: item.IsDeliveryWeightCalculating
          ? "Lượng giao"
          : "Lượng nhận",
        ContShell: (
          <ContentEditable
            className="edit-content"
            onBlur={(e) => this.handleChangeContShell(e, item)}
            html={item?.ContShellSerialNo || ""}
          />
        ),

        JoiningTruckingPlan: item?.JoiningTruckingPlan?.DriverPlanCode || "",
        Note: mapExcel ? (
          note
        ) : (
          <React.Fragment>
            <p>{note}</p>
            <p>{noteDriver}</p>
          </React.Fragment>
        ),
        IsConfirmUpdatePlan: mapExcel ? (
          item?.IsConfirmUpdatePlan ? (
            "V"
          ) : null
        ) : item?.IsConfirmUpdatePlan === null ? null : (
          <React.Fragment>
            <div className="w-100 text-center">
              <input
                // onChange={(e) => this.handleChangeConfirmUpdatePlan(e, item)}
                onChange={(e) => {
                  this.onOpenformConfirnUpdatePlan(item);
                }}
                type="checkbox"
                name="IsConfirmUpdatePlan"
                checked={
                  this.state.listChecked.find((it) => it.Id === item.Id)
                    ?.checked
                }
                defaultChecked={item?.IsConfirmUpdatePlan}
                // disabled={() => this.disableConfirmUpdate(item)}
                disabled={disableConfirmUpdate}
                style={{ width: "50%", height: 20, zIndex: 2 }}
              ></input>
            </div>
          </React.Fragment>
        ),
        // TransformedSemiTrailerCategoryTxt: this.props.typeMooc.find((el) => {
        //   if (item.TransformedSemiTrailerCategoryId) {
        //     return el.value == item.TransformedSemiTrailerCategoryId;
        //   }
        //   if (item.SemiTrailerId) {
        //     const semiTrailer = this.props.moocs?.find((mooc) => mooc.Id === item.SemiTrailerId);
        //     return el.value == semiTrailer?.SemiTrailerCategoryId;
        //   }
        //   return false;
        // })?.label
        TransformedSemiTrailerCategoryTxt: typeMoocId
          ? typeMoocById[typeMoocId]?.label
          : "",
        ShellTakingDate: formatDateToDDMMYYHHmm(item?.ShellTakingDate),
        ShellReturningDate: formatDateToDDMMYYHHmm(item?.ShellReturningDate),
        GoodsTakingDate: formatDateToDDMMYYHHmm(
          item?.GoodsTakingDate ?? item.DeliveryDate,
        ),
        GoodsTakingDatePlan: formatDateToDDMMYYHHmm(
          item?.GoodsTakingDatePlan ?? item.DeliveryDate,
        ),
        GoodsReturningDate: formatDateToDDMMYYHHmm(item?.GoodsReturningDate),
        GoodsReturningDatePlan: formatDateToDDMMYYHHmm(
          item?.GoodsReturningDatePlan,
        ),
        ConsignmentGoodsTypeTxt:
          item?.ConsignmentGoodsType?.ConsignmentGoodsType,
        PortExport: item?.PortExport?.Address ?? "",
        CalculateCategory: item?.CaculatingCategory?.Name ?? "",
        DispatchPersonnel: composeDriverName(item?.DispatchPersonnel),
        IsConfirmUpdate: item?.IsConfirmUpdatePlan,
        TotalWeight: item?.Consignment?.TotalWeight,
        PlaceOfLifting,
        PlaceOfDropping,
      };
    });
  };

  handleChangeConfirmUpdatePlan = (e, item, isCaculate) => {
    // e.persist();
    // const checked = e?.target?.checked;
    const checked = e;
    const listChecked = [...this.state.listChecked];
    const checkList = listChecked.find((it) => it.Id === item.Id);
    const payload = {};
    if (checkList) {
      payload.IsConfirmUpdatePlan = !checkList.checked;
      payload.Id = item.Id;
    } else {
      payload.IsConfirmUpdatePlan = checked;
      payload.Id = item.Id;
    }

    this.props
      .confirmUpdatePlan(payload)
      .then((res) => {
        this.toastSuccess("Xác nhận thay đổi thành công");
        if (checkList) {
          const index = listChecked.findIndex((it) => it.Id === item.Id);
          listChecked[index] = { Id: item.Id, checked: !checkList.checked };
        } else {
          listChecked.push({ Id: item.Id, checked });
        }

        this.setState({
          listChecked: listChecked,
        });
        const payloadUpdateFullStandard = [
          {
            Id: item.Id,
          },
        ];
        if (isCaculate) {
          this.props.updateFullStandard(payloadUpdateFullStandard);
        }
        this.onCloseformConfirnUpdatePlan();
      })
      .catch((err) => {
        this.toastError("Xác nhận thay đổi thất bại");
      });
  };

  disableConfirmUpdate(item) {
    if (this.state.listChecked) {
      const checkList = this.state.listChecked.find((it) => it.Id === item.Id);
      if (checkList) {
        return checkList?.checked === true;
      }
    }
    return item?.IsConfirmUpdatePlan === true;
  }
  formatRow = (dataSources = this.state?.dataSources) => [
    {
      condition: (item, index) =>
        !isNull(item.JoiningTruckingPlanId) ||
        findTruckingPlanMerge(item?.Id, dataSources),
      style: {
        backgroundColor: DRIVER_PLAN_HIGHLIGHT_COLORS.JOINING_DRIVER_PLAN,
        fontWeight: 500,
      },
    },
    {
      condition: (item) => isNull(item.TractorTrailer),
      style: {
        backgroundColor:
          DRIVER_PLAN_HIGHLIGHT_COLORS.TRUCKING_DRIVER_PLAN_DEFAULT_WARNING_COLOR,
        fontWeight: 500,
      },
    },
    {
      condition: (item, index) => {
        if (this.state.listChecked) {
          const checkList = this.state.listChecked.find(
            (it) => it.Id === item.Id,
          );
          if (checkList) {
            return checkList?.checked === false;
          }
        }
        return item?.IsConfirmUpdate === false;
      },
      style: {
        backgroundColor: DRIVER_PLAN_HIGHLIGHT_COLORS.CONFIRM_UPDATE_PLAN,
        fontWeight: 500,
      },
    },
  ];
  filterBy = () => {
    return {
      consignmentTxt: "input",
      contSerialNo1Txt: "input",
      licencePlate: "input",
      transportCompanyAbbr: "input",
      customerTxt: "input",
      TruckingStatus: {
        options: TRUCKING_STATUS_OPTIONS_FILTER,
        isNotMulti: true,
      },
      BillBookingNo: "input",
      DestinationTxt: "input",

      ConsignmentGoodsTypeTxt: "input",
      CalculateCategory: "input",
      DriverPlan: "input",
      StartingPointTxt: "input",
      deliveryDateTxt: "datetime",
      DispatchPersonnel: {
        options: normalizeToOptions(
          this.state.listEmployees.map((i) => ({
            ...i,
            fullName: `${i.FirstName || ""} ${i.LastName || ""}`,
          })),
          "fullName",
        ),
        isNotMulti: true,
      },
      ContainterReturnYard: "input",
      CreatedBy: "input",
      Note: "input",
      ShippingLine: "input",

      onSearch: this.setValueSearchAndSearch,
    };
  };

  fetchMoreData = async () => {
    setTimeout(() => {
      if (this.props.pagination.pageNo < this.props.pagination.totalPage) {
        this.onSearch(this.props.pagination.pageNo + 1, 100);
      } else return;
    }, 200);
  };

  renderTableContent() {
    const paginationSummaryTab =
      this?.props?.pritateState?.input?.pagination ?? null;
    const paginationDetailTab =
      this?.props?.transportationPlan?.pagination ?? null;
    const pagination =
      this.state.activeTab === 0 ? paginationSummaryTab : paginationDetailTab;
    return (
      <React.Fragment>
        <CreateFee
          data={this.state.CreateFeeData}
          handleCancel={() => this.openopenCreateFeeModule()}
          isModalOpen={this.state.openCreateFee}
        />
        <OverlayWrapper
          active={
            this.props.pritateState.isLoading ||
            this.props.pritateState.isLoadingSummary
          }
        >
          <DriverPlanTable
            id={`${SCREEN_NAME.DRIVER_PLAN.key}TableData`}
            defaultSearch={{
              consignmentTxt: this.state.searchValues.ConsignmentCode,
            }}
            //loading={this.props.pritateState.isLoading || this.props.pritateState.isLoadingSummary}
            hover
            bordered
            striped
            responsive
            columnsFixed={3}
            ref={this.table}
            mapData={this.mapData}
            dataSource={this.state.dataSources || []}
            listChecked={this.state.listChecked}
            pageSize={PAGE_SIZE}
            // column={TABLE_COLUMNS}
            column={this.props.displayColumns}
            className={styleWithScrollTableV2("max-content-carmanage")}
            pagination={{
              // customizable: this.state.isLoading,
              customizable: true,
              total:
                pagination && pagination.totalRecord
                  ? pagination.totalRecord
                  : 0,
              current: pagination && pagination.pageNo ? pagination.pageNo : 1,
              // onChange: (e) => this.onChangePage(e),
              // onChangePageSize: this.props.allowChangePageSize ? this.handleOnChangePageSize : null
            }}
            allowSelection
            formatRow={this.formatRow()}
            contextMenuProps={{
              showContextMenu: true,
              contextMenus: [
                {
                  icon: "fa fa-edit",
                  color: "warning",
                  text: "Sửa",
                },
                {
                  icon: "fa fa-trash",
                  color: "danger",
                  text: "Xóa",
                },
                {
                  icon: "fa fa-copy",
                  color: "success",
                  text: "Nhân bản",
                },
                {
                  icon: "fa fa-clone",
                  color: "success",
                  text: "Điều xe kết hợp",
                },
              ],
              handleClick: this.handleClickContextMenu,
            }}
            filterBy={this.filterBy()}
            fetchMoreData={this.fetchMoreData}
            useVirtualize
          />
        </OverlayWrapper>
      </React.Fragment>
    );
  }

  renderEditModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isEdit}
                toggle={() => this.onClickCloseEditModal()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseEditModal()}>
                  {this.state.editTitle}
                </ModalHeader>
                <ModalBody>
                  <EditDriverPlan
                    defaultValue={this.state.modalUD}
                    formState={this.state.formState}
                    onSubmitEdit={this.onSubmitEdit}
                    onCloseModal={() => this.onClickCloseEditModal()}
                    onClickAddCar={(transportId, fromScreen) =>
                      this.onClickOpenAddCarModal(transportId, fromScreen)
                    }
                    editType={this.state.editType}
                    screenType={this.state.screenType}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }
  renderEditModalTransportPlanForTheTruck() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isEditTransportPlanForTheTruck}
                toggle={() => this.onClickCloseModalTransportPlanForTheTruck()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader
                  toggle={() =>
                    this.onClickCloseModalTransportPlanForTheTruck()
                  }
                >
                  {this.state.editTitle}
                </ModalHeader>
                <ModalBody>
                  <TransportPlanForTheTruck
                    defaultValue={this.state.modalUD}
                    formState={this.state.formState}
                    onSubmitEdit={this.onSubmitEdit}
                    onSubmitFastDispatcherForm={this.onSubmitFastDispatcherForm}
                    onCloseModal={() =>
                      this.onClickCloseModalTransportPlanForTheTruck()
                    }
                    onClickAddCar={(transportId, fromScreen) =>
                      this.onClickOpenAddCarModal(transportId, fromScreen)
                    }
                    editType={this.state.editType}
                    screenType={this.state.screenType}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  onOpenformConfirnUpdatePlan(item) {
    this.setState({
      isOpenformConfirnUpdatePlan: true,
      itemformConfirnUpdatePlan: item,
    });
  }
  onCloseformConfirnUpdatePlan = () => {
    this.setState({
      isOpenformConfirnUpdatePlan: false,
    });
  };
  renderModalConfirnUpdatePlan() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isOpenformConfirnUpdatePlan}
                toggle={() => this.onCloseformConfirnUpdatePlan()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.onCloseformConfirnUpdatePlan()}>
                  Xác nhận thay đổi KHVC
                </ModalHeader>
                <ModalBody>
                  <FormConfirmUpdatePlan
                    item={this.state.itemformConfirnUpdatePlan}
                    handleChangeConfirmUpdatePlan={
                      this.handleChangeConfirmUpdatePlan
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
  onSubmitFormCombine = debounce((payload) => {
    const dataCreate = this.getDataSubmitCombine(payload);

    if (dataCreate.ConsignmentId) {
      this.props
        .createDriverPlan(dataCreate)
        .then((res) => {
          this.onSearch(1);
          this.onClickCloseCombineModal();
          this.toastSuccess("Tạo dữ liệu thành công");
        })
        .catch((err) => {
          this.toastError("Tạo dữ mới dữ liệu thất bại");
        });
    } else {
      delete dataCreate.ConsignmentId;
      const NUMBER_FIELDS = [
        "TotalWeight",
        "VehicleWeight",
        "VehicleQuantity",
        "PackageQuantity",
        "Length",
        "Width",
        "Height",
        "CalculateByWeight",
        "FullContCategoryId1",
        "TripNumbers",
      ];
      NUMBER_FIELDS.forEach((key) => {
        dataCreate[key] = numberOf(dataCreate[key]) ?? 0;
      });
      this.onSubmitFastDispatcherForm(dataCreate);
    }
  }, DEBOUNCE_TIME);

  getDataSubmitCombine = (payload, type, editType) => {
    let payloadData = this.convertFormValues(payload);
    payloadData.RentedBulkUnitPrice = payloadData.RentedTruckingFee;
    payloadData.RealTransportFeePrice = payloadData.TruckingFee;
    payloadData.ContractTransportFeePrice = payloadData.TruckingFee;
    // payloadData.TruckingFeeContract = payloadData.TruckingFee;
    payloadData.ContShellSerialNo = payloadData.ContShellSerialNo
      ? payloadData.ContShellSerialNo
      : null;
    payloadData.ContShellCategoryId = this.isObject(payload.ContShellCategoryId)
      ? payloadData.ContShellCategoryId
        ? payloadData.ContShellCategoryId.Id
        : null
      : payload.ContShellCategoryId;
    payloadData.CalculatingCategoryId = getValue(
      payloadData.CalculatingCategoryId,
    );
    payloadData.CalculateByWeight = getValue(payloadData.CalculateByWeight);
    payloadData.TransformedSemiTrailerCategoryId = getValue(
      payloadData.TransformedSemiTrailerCategoryId,
    );
    payloadData.DepartureDate =
      payloadData?.DepartureDateJoiningTruckingPlan ??
      payloadData.DepartureDate;
    payloadData.currentPage = this.state.currentPage;

    return payloadData;
  };

  renderCombineModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isOpenCombine}
                toggle={() => this.onClickCloseCombineModal()}
                className={"modal-primary modal-xl " + this.props.className}
                style={{ maxWidth: "80%" }}
              >
                <ModalHeader toggle={() => this.onClickCloseCombineModal()}>
                  {this.state.editTitle}
                </ModalHeader>
                <ModalBody>
                  <FormCombine
                    defaultValue={this.state.modalUD}
                    formState={this.state.formState}
                    onSubmitEdit={(payload) => this.onSubmitEdit(payload)}
                    onSubmitFormCombine={(payload) =>
                      this.onSubmitFormCombine(payload)
                    }
                    onCloseModal={() => this.onClickCloseCombineModal()}
                    onClickAddCar={(transportId, fromScreen) =>
                      this.onClickOpenAddCarModal(transportId, fromScreen)
                    }
                    editType={this.state.editType}
                    screenType={this.state.screenType}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  onClickCloseDispatchModal() {
    this.setState({ openDispatchModal: false });
  }

  onSubmitFastDispatcherForm = debounce((payload, isContinue) => {
    const result = { ...payload };
    const SELECT_FIELDS = [
      "CustomerId",
      "ConsignmentGoodsType",
      "GoodsCategoryId",
      "GoodsId",
    ];
    const NUMBER_FIELDS = [
      "TotalWeight",
      "VehicleWeight",
      "VehicleQuantity",
      "PackageQuantity",
      "Length",
      "Width",
      "Height",
    ];
    SELECT_FIELDS.forEach(
      (field) => (result[field] = getValue(payload[field])),
    );
    NUMBER_FIELDS.forEach(
      (field) => (result[field] = numberOf(payload[field])),
    );
    result.tractorTrailers = [];
    payload.VehicleContGroups.forEach((group) => {
      const TractorTrailerId = group.TractorTrailerId;
      const contInfo = group.FullContCategoryId1;
      const TripNumbers = group.TripNumbers;
      const DepartureDate = group.TruckingDate;
      const DeliveryDate = group.DeliveryDate ?? group.TruckingDate;
      const TruckingDate = moment().format("YYYY-MM-DDTHH:mm:ss.SSS");
      if (contInfo || TripNumbers) {
        const fullContCategoryId1 = group.FullContCategoryId1
          ? group.FullContCategoryId1
          : null;
        const CONT_TYPE = 2;
        const data = {
          ...group,
          TractorTrailerId: getValue(group.TractorTrailerId) || null,
          JoiningTruckingPlanId: getValue(group.JoiningTruckingPlanId) || null,
          TransportCompanyId:
            group.TractorTrailerId && group.TractorTrailerId.TransportCompanyId
              ? group.TractorTrailerId.TransportCompanyId
              : null,
          FullContSerialNo1: group.FullContSerialNo1
            ? group.FullContSerialNo1
            : null,
          FullContSerialNo2: group.FullContSerialNo2
            ? group.FullContSerialNo2
            : null,
          FullContCategoryId1:
            result?.TruckingTypeId === CONT_TYPE ? fullContCategoryId1 : null,
          FullContCategoryId2: group.FullContCategoryId2
            ? group.FullContCategoryId2
            : null,
          routes: group.routes.map((route) => {
            const copiedRoute = {
              ...route,
              StartingPointId: getValue(route.StartingPointId),
              DestinationId: getValue(route.DestinationId),
              Distance: numberOf(route.Distance),
            };
            return copiedRoute;
          }),
          DepartureDate: moment(DepartureDate, "YYYY-MM-DDTHHmmss").format(
            "YYYY-MM-DDTHH:mm:ss.SSS",
          ),
          TruckingDate,
          DeliveryDate: moment(DeliveryDate, "YYYY-MM-DDTHHmmss").format(
            "YYYY-MM-DDTHH:mm:ss.SSS",
          ),
          MoocId: TractorTrailerId?.MoocId ?? null,
          SemiTrailer: TractorTrailerId?.SemiTrailer ?? null,
          EmployeeId: TractorTrailerId?.EmployeeId ?? null,
          AssistantDriverId: TractorTrailerId?.AssistantDriverId ?? null,
          DeliveryWeight: group?.routes[0]?.DeliveryWeight ?? 0,
          ReceiveWeight: group?.routes[0]?.ReceiveWeight ?? 0,
          CalculatingCategoryId:
            getValue(group?.CalculatingCategoryId) ??
            CALCULATING_CATEGORY_NORMAL_TYPE_ID,
          TruckingNote: payload?.TruckingNote ?? null,
          GoodsTakingDate: payload?.GoodsTakingDate
            ? group.GoodsTakingDate
            : moment(DepartureDate, "YYYY-MM-DDTHHmmss").format(
                "YYYY-MM-DDTHH:mm:ss.SSS",
              ),
          GoodsTakingDatePlan:
            payload?.GoodsTakingDatePlan ?? group.GoodsTakingDate ?? null,
          GoodsReturningDatePlan: payload?.GoodsReturningDatePlan ?? null,
          GoodsReturningDate: payload?.GoodsReturningDate ?? null,
        };
        result.tractorTrailers.push(data);
      }
    });
    result.PreConsignmentCode = payload?.CustomerId?.PreConsignmentCode;
    // add ConsignmentGoodsTypeId and GoodTypeId
    result.ConsignmentGoodsTypeId = result?.ConsignmentGoodsType ?? 0;
    result.GoodTypeId = payload?.ConsignmentGoodsType?.GoodTypeId ?? 0;
    result.CalculateByWeight = getValue(payload.CalculateByWeight);
    result.Vat = payload.Vat ? parseInt(payload.Vat) : null;

    const DELETE_FIELDS = ["Routes", "VehicleContGroups"];
    DELETE_FIELDS.forEach((field) => delete result[field]);

    // console.log('result', result);
    this.props
      .saveFastDispatcherForm(result)
      .then((res) => {
        if (isContinue !== BTN_SAVE_AND_CONTINUE) {
          this.onClickCloseDispatchModal();
          this.onClickCloseCombineModal();
          this.onClickCloseModalTransportPlanForTheTruck();
          this.toastSuccess("Tạo dữ liệu thành công");
        } else {
          this.toastSuccess("Tạo dữ liệu thành công");
        }
        this.onSearch(1);
      })
      .catch((err) => {
        this.toastError(err);
      });
  }, DEBOUNCE_TIME);

  renderDispatchWithNoConsignmentModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.openDispatchModal}
                toggle={() => this.onClickCloseDispatchModal()}
                className={"modal-primary modal-xl " + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseDispatchModal()}>
                  Điều xe nhanh không lô
                </ModalHeader>
                <ModalBody>
                  <FastDispatcherForm
                    defaultValue={this.state.modalUD}
                    onSubmitEdit={this.onSubmitFastDispatcherForm}
                    onCloseModal={() => this.onClickCloseDispatchModal()}
                    editType={this.state.editType}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderAddCarModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isAddCar}
                toggle={() => this.onClickCloseAddCarModal()}
                className={"modal-primary modal-lg "}
              >
                <ModalHeader toggle={() => this.onClickCloseAddCarModal()}>
                  Thêm xe
                </ModalHeader>
                <ModalBody>
                  <AddCar
                    formData={this.state.editData}
                    transportId={this.state.transportId}
                    onSubmitEdit={(payload) => this.onSubmitAddCar(payload)}
                    onCloseModal={() => this.onClickCloseAddCarModal()}
                    fromScreen={this.state.fromScreen}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  onClickOpenModalCarDetail(item) {
    this.setState({ isOpenModalCarDetail: true, editData: item });
  }
  onClickCloseModalCarDetail() {
    this.setState({ isOpenModalCarDetail: false });
  }

  renderModalCarDetail() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isOpenModalCarDetail}
                toggle={() => this.onClickCloseModalCarDetail()}
                className={"modal-primary modal-lg "}
                style={{ maxWidth: "80%" }}
              >
                <ModalHeader toggle={() => this.onClickCloseModalCarDetail()}>
                  Chi tiết xe
                </ModalHeader>
                <ModalBody>
                  <CarDetail
                    item={this.state.editData}
                    onClickAdd={() => this.onClickAdd()}
                    onClickEdit={(item) => this.onClickEdit(item)}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  onClickOpenModalEditCar = (item) => {
    this.setState({ isOpenModalEditCar: true, editData: item });
  };
  onClickCloseModalEditCar = () => {
    this.setState({ isOpenModalEditCar: false });
  };

  handleSubmitEditCar = (value) => {
    const payload = {
      Id: value.Id,
      JoiningTruckingPlanId: getValue(value.JoiningTruckingPlanId),
      TransportCompanyId: getValue(value.TransportCompanyId),
      groupcarsID: getValue(value.groupcarsID),
      TractorTrailerId: getValue(value.TractorTrailerId),
      SemiTrailerId: getValue(value.SemiTrailerId),
      CalculatingCategoryId: getValue(value.CalculatingCategoryId),
      TransformedSemiTrailerCategoryId: getValue(
        value.TransformedSemiTrailerCategoryId,
      ),
    };
    this.props
      .UpdateTractorTrailer(payload)
      .then((res) => {
        this.onClickCloseModalEditCar();
        this.toastSuccess("Cập nhật chọn xe thành công");

        //gọi định mức
        const payloadUpdateFullStandard = [
          {
            Id: value.Id,
          },
        ];
        const {
          EditableTruckingFee,
          EditableTravelFee,
          DriverPlanTypeId,
          TractorTrailerId,
        } = value;
        const isEditableTruckingFee =
          EditableTruckingFee === null || isTrue(EditableTruckingFee);
        const isEditableTravelFee =
          EditableTravelFee === null || isTrue(EditableTravelFee);
        const isEditableNorm = isEditableTruckingFee && isEditableTravelFee;
        const screenTypeIsDriverPlanNormal =
          DriverPlanTypeId !== DRIVER_PLAN_TYPE.INCLUDING_COST;
        if (
          isEditableNorm &&
          screenTypeIsDriverPlanNormal &&
          TractorTrailerId
        ) {
          this.props
            .updateFullStandard(payloadUpdateFullStandard)
            .then((res) => {
              this.onSearch(1);
            });
        } else {
          this.onSearch(1);
        }
        this.sendNotification(
          [value.TractorTrailerId?.EmployeeId],
          "Xe bạn đã được gán chuyến mới",
        );
      })
      .catch((err) => {
        this.toastError("Cập nhật chọn xe Thất bại");
      });
  };
  renderModalEditCar() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isOpenModalEditCar}
                toggle={() => this.onClickCloseModalEditCar()}
                className={"modal-primary modal-lg "}
              >
                <ModalHeader toggle={() => this.onClickCloseModalEditCar()}>
                  Chọn xe
                </ModalHeader>
                <ModalBody>
                  <EditCar
                    onClickCloseModalEditCar={this.onClickCloseModalEditCar}
                    handleSubmitEditCar={this.handleSubmitEditCar}
                    defaultValue={this.state.editData}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  handleSubmitUpdatePhoto = async (value) => {
    const itemModalPhoto = this.state.itemModalPhoto;

    let promiseUploadFileTruckingPlan = null;
    if (value.IsUploadVehicleCommand) {
      const template =
        this.props?.headerFooter?.find((t) => t.URL === "PDFTemplate")?.HTML ??
        "";
      const pdfDocGenerator = pdfMake.createPdf(
        commandTruckingPdf(
          { ...itemModalPhoto, dataHeader: this.props.dataItems },
          template,
        ),
      );
      const wait = async (pdfData) => {
        let fileBlob = null;
        const formDataUploadFile = new FormData();
        await new Promise((resolve) => {
          pdfData.getBlob((blob) => {
            const file = new File([blob], `Lệnh điều xe ${Date.now()}.pdf`, {
              type: "application/pdf",
            });
            fileBlob = file;
            resolve();
          });
        });
        formDataUploadFile.append("file", fileBlob);
        return formDataUploadFile;
      };
      const formDataUploadFile = await wait(pdfDocGenerator);
      promiseUploadFileTruckingPlan = this.props.uploadFileTruckingPlan(
        itemModalPhoto?.Id,
        formDataUploadFile,
      );
    }

    const deleteFile = itemModalPhoto?.Resource?.filter((item) => {
      return !value.imageFiles
        .filter((it) => it.Id)
        .find((it) => {
          return it.Id === item.Id;
        });
    });
    const promiseDelete = deleteFile.map((file) => {
      return this.props.deletePhotoTruckingPlan(file?.Id);
    });

    const createFile = value?.imageFiles?.filter((item) => !item.Id);
    const promiseCreate = createFile.map((file) => {
      let formData = new FormData();
      formData.append("file", file.file);
      return this.props.updatePhotoTruckingPlan(itemModalPhoto?.Id, formData);
    });

    Promise.all([
      ...promiseCreate,
      ...promiseDelete,
      promiseUploadFileTruckingPlan && promiseUploadFileTruckingPlan,
    ]).then((res) => {
      this.onSearch(1);
      this.closeModalUpdatePhoto();
      this.toastSuccess("Cập nhật ảnh thành công");
    });
  };

  renderModalUpdatePhoto() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isOpenModalPhoto}
                toggle={() => this.closeModalUpdatePhoto()}
                className={"modal-primary modal-lg "}
              >
                <ModalHeader toggle={() => this.closeModalUpdatePhoto()}>
                  Cập nhật ảnh
                </ModalHeader>
                <ModalBody>
                  <UpdatePhoto
                    itemModalPhoto={this.state.itemModalPhoto}
                    handleSubmitUpdatePhoto={this.handleSubmitUpdatePhoto}
                    closeModalUpdatePhoto={this.closeModalUpdatePhoto}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  mapValueDataContSubmit = (payload) => {
    const listCustomers = this.props.listCustomers;
    const dataContSubmit = this.props.listDataCont
      ? this.props.listDataCont.map((el, i) => {
          const routes = el.routes.map((r) => {
            if (typeof r.Distance === "string") {
              r.Distance = parseFloat(r.Distance);
            }
            return r;
          });
          return {
            TractorTrailerId: el.car ? el.car.value : null,
            ContSerialNoId1: el.cont.length > 0 ? el.cont[0].value : null,
            ContSerialNoId2:
              el.cont.length > 0 && el.cont.length === 2
                ? el.cont[1].value
                : null,
            DeliveryDate: el.transportDate,
            DepartureDate: el.transportDate,
            TruckingDate: moment().format("YYYY-MM-DDTHH:mm:ss.SSS"),
            EmployeeId: el?.car?.EmployeeId ?? null,
            // AssistantDriverId: el?.car?.AssistantDriverId ?? null,
            TransportCompanyId: el.car
              ? el.car.TransportCompanyId
              : listCustomers && listCustomers.length && listCustomers[i]
                ? listCustomers[i].Id
                : null,
            DepartmentId: el.car ? el.car.DepartmentId : null,
            TripNumbers: null,
            routes,
            Note: payload?.NoteOfListData,
            MoocId: el.TractorTrailerId?.MoocId ?? null,
            SemiTrailer: el.TractorTrailerId?.SemiTrailer ?? null,
            AssistantDriverId: el.TractorTrailerId?.AssistantDriverId ?? null,
            CalculatingCategoryId: CALCULATING_CATEGORY_NORMAL_TYPE_ID,
          };
        })
      : [];
    const dataContSubmitHasCont = dataContSubmit.filter((el) => {
      return el.ContSerialNoId1 !== null;
    });

    return dataContSubmitHasCont;
  };

  mapValueDataTripNumberSubmit = (payload) => {
    const dataNotContSubmit = this.props.listDataNotCont
      ? this.props.listDataNotCont.map((el, i) => {
          const routes = el.routes.map((r) => {
            if (typeof r.Distance === "string") {
              r.Distance = parseFloat(r.Distance);
            }
            return r;
          });
          return {
            TractorTrailerId: el.TractorTrailerId
              ? el.TractorTrailerId.value
              : null,
            ContSerialNoId1: null,
            ContSerialNoId2: null,
            DeliveryDate: el.DeliveryDate.slice(0, 10),
            // Điều xe chỉ quan tâm đến ngày điều xe
            // Mặc định cho điều nhiều xe thì ngày điều và ngày giao là = nhau
            TruckingDate: moment().format("YYYY-MM-DDTHH:mm:ss.SSS"),
            DepartureDate: el.DeliveryDate,
            EmployeeId: el?.TractorTrailerId?.EmployeeId ?? null,
            AssistantDriverId: el?.TractorTrailerId?.AssistantDriverId ?? null,
            TransportCompanyId: el.TractorTrailerId
              ? el.TractorTrailerId.TransportCompanyId
              : null,
            DepartmentId: el.TractorTrailerId
              ? el.TractorTrailerId.DepartmentId
              : null,
            TripNumbers: el.TripNumbers !== "" ? parseInt(el.TripNumbers) : "",
            routes,
            Note: payload?.NoteOfListData,
            MoocId: el.TractorTrailerId?.MoocId ?? null,
            SemiTrailer: el.TractorTrailerId?.SemiTrailer ?? null,
            DeliveryWeight: el?.routes[0]?.DeliveryWeight ?? 0,
            ReceiveWeight: el?.routes[0]?.ReceiveWeight ?? 0,
            CalculatingCategoryId: CALCULATING_CATEGORY_NORMAL_TYPE_ID,
          };
        })
      : [];

    const dataNotContHasTripNumber = dataNotContSubmit.filter((el) => {
      return el.TripNumbers !== "";
    });
    return dataNotContHasTripNumber;
  };

  mapValueGoodOtherSubmit = (payload) => {
    const listCustomers = this.props.listCustomers;
    const dataProductOther = this.props.listDataForProductOther
      ? this.props.listDataForProductOther.map((el, i) => {
          const routes = el.routes.map((r) => {
            if (typeof r.Distance === "string") {
              r.Distance = parseFloat(r.Distance);
            }
            return r;
          });
          return {
            TractorTrailerId: el.TractorTrailerId
              ? el.TractorTrailerId.value
              : null,
            ContSerialNoId1: null,
            ContSerialNoId2: null,
            DeliveryDate: el.DeliveryDate.slice(0, 10),
            // Điều xe chỉ quan tâm đến ngày điều xe
            // Mặc định cho điều nhiều xe thì ngày điều và ngày giao là = nhau
            TruckingDate: moment().format("YYYY-MM-DDTHH:mm:ss.SSS"),
            DepartureDate: el.DeliveryDate,
            EmployeeId: el?.TractorTrailerId?.EmployeeId ?? null,
            AssistantDriverId: el?.TractorTrailerId?.AssistantDriverId ?? null,
            TransportCompanyId: el.TractorTrailerId
              ? el.TractorTrailerId.TransportCompanyId
              : listCustomers && listCustomers.length && listCustomers[i]
                ? listCustomers[i].Id
                : null,
            DepartmentId: el.TractorTrailerId
              ? el.TractorTrailerId.DepartmentId
              : null,
            TripNumbers: null,
            FullContSerialNo1:
              el.FullContSerialNo1 !== "" ? el.FullContSerialNo1 : null,
            FullContCategoryId1:
              el.FullContCategoryId1 !== ""
                ? parseInt(el.FullContCategoryId1)
                : null,
            FullContSerialNo2:
              el.FullContSerialNo2 !== "" ? el.FullContSerialNo2 : null,
            FullContCategoryId2:
              el.FullContCategoryId2 !== ""
                ? parseInt(el.FullContCategoryId2)
                : null,
            routes,
            Note: payload?.NoteOfListData,
            MoocId: el.TractorTrailerId?.MoocId ?? null,
            SemiTrailer: el.TractorTrailerId?.SemiTrailer ?? null,
            CalculatingCategoryId: CALCULATING_CATEGORY_NORMAL_TYPE_ID,

            // AssistantDriverId: el.TractorTrailerId?.AssistantDriverId ?? null
          };
        })
      : [];

    const dataProductOtherHasCont = dataProductOther.filter((el) => {
      return el.FullContCategoryId1 !== null;
    });
    return dataProductOtherHasCont;
  };

  mapValueContAndTripsNumberSubmit = (goodTypeId, truckingTypeId, payload) => {
    // goodTypeId = 2: hàng đủ
    if (goodTypeId === 2) {
      // truckingTypeId = 1: hàng rời; truckingTypeId = 3: hàng kiện
      if (truckingTypeId === 1 || truckingTypeId === 3) {
        const data = this.mapValueDataTripNumberSubmit(payload);
        const result = data.map((el) => {
          return {
            ...el,
            FullContCategoryId1: null,
            FullContCategoryId2: null,
            FullContSerialNo1: null,
            FullContSerialNo2: null,
          };
        });
        return result;
      } else {
        if (
          payload.isSelectFromListCont === undefined ||
          payload.isSelectFromListCont === false
        ) {
          const data = this.mapValueGoodOtherSubmit(payload);
          return data;
        } else {
          const data = this.mapValueDataContSubmit(payload);
          const result = data.map((el) => {
            return {
              ...el,
              FullContCategoryId1: el.ContSerialNoId1,
              FullContCategoryId2: el.ContSerialNoId2,
              FullContSerialNo1: null,
              FullContSerialNo2: null,
            };
          });
          return result;
        }
      }
      // goodTypeId = 1: hàng rút gọn
    } else {
      // truckingTypeId = 1: hàng rời; truckingTypeId = 3: hàng kiện
      if (truckingTypeId === 1 || truckingTypeId === 3) {
        const data = this.mapValueDataTripNumberSubmit(payload);
        return data;
      } else {
        const data = this.mapValueDataContSubmit(payload);
        return data;
      }
    }
  };

  onSubmitAddManyPlan = debounce((payload, type, callback) => {
    const { screenSettings } = this.props;
    const consignmentId = payload.ConsignmentId.value;
    const truckingTypeId =
      payload.ConsignmentId.truckingTypeId ||
      payload.ConsignmentId.TruckingTypeId;
    const goodTypeId = payload.ConsignmentId.GoodTypeId;
    const defaultRoute = payload.Routes;
    const defaultRouteSubmit = defaultRoute.map((el) => {
      return {
        StartingPointId: el.StartingPointId
          ? typeof el.StartingPointId === "object"
            ? el.StartingPointId.Id
            : el.StartingPointId
          : null,
        DestinationId: el.DestinationId
          ? typeof el.DestinationId === "object"
            ? el.DestinationId.Id
            : el.DestinationId
          : null,
        Distance: numberOf(el.Distance),
        IsLoad: el.IsLoad,
      };
    });
    const dataSubmit = {
      ConsignmentId: consignmentId,
      TruckingTypeId: truckingTypeId,
      tractorTrailers: this.mapValueContAndTripsNumberSubmit(
        goodTypeId,
        truckingTypeId,
        payload,
      ),
      ScreenSetting: screenSettings,
      DefaultRoute: defaultRouteSubmit,
      //   IsReferenceRoute: false,
      //   ReferenceRouteId: null,
      GoodTypeId: goodTypeId,
      IsContainerList:
        goodTypeId === 2
          ? truckingTypeId === 2
            ? payload.isSelectFromListCont === false ||
              payload.isSelectFromListCont === undefined
              ? false
              : true
            : null
          : null,
      CalculateByWeight: getValue(payload.CalculateByWeight),
    };
    this.props.creatPlan(dataSubmit).then((res) => {
      callback();
      if (type !== BTN_SAVE_AND_CONTINUE) {
        this.onClickCloseAddManyPlanModal();
      } else {
        this.changeConsignmentCode(payload);
        // updateCustomers();
      }
    });
  }, DEBOUNCE_TIME);

  changeConsignmentCode = (payload) => {
    this.props
      .actionGetOrderManagementByCustomsClearanceCompleted()
      .then((res) => {
        const ConsignmentId = payload.ConsignmentId.Id;
        const Consignments = res.action.payload.data.data;
        let Consignment = Consignments.find(
          (item) => item.Id === ConsignmentId,
        );
        Consignment = Consignment
          ? {
              ...Consignment,
              label: Consignment?.ConsignmentCode,
              value: Consignment?.Id,
            }
          : null;
        this.props.change("AddManyPlan", "ConsignmentId", Consignment);
        this.props.change(
          "AddManyPlan",
          "CustomerName",
          Consignment?.Customer?.CustomerName,
        );
        const routes = this.getRelatedAddressRoute(Consignment?.DefaultRoute);
        this.props.change("AddManyPlan", "Routes", routes);
        this.props.getCustomsClearanceCompletedByOrderManagementID(
          ConsignmentId,
        );
        this.props.resetContInfo();
        this.props.getFirstDataProductOther();
        this.props.getFirstDataNotCont();
        this.props.actionGetVehiclesByTransportCompany(1);
        this.props.changeCustomers([null]);
      });
  };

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

  renderAddManyDriverPlanModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isAddManyPlan}
                toggle={() => this.onClickOpenAddManyPlanModal()}
                className={"modal-primary modal-lg "}
                size="lg"
                style={{ width: "50%", maxWidth: "1600px" }}
              >
                <ModalHeader toggle={() => this.onClickOpenAddManyPlanModal()}>
                  Thêm mới điều nhiều chuyến
                </ModalHeader>
                <ModalBody>
                  <AddManyPlan
                    onSubmitAddManyPlan={(payload, type, callback) =>
                      this.onSubmitAddManyPlan(payload, type, callback)
                    }
                    onCloseModal={() => this.onClickCloseAddManyPlanModal()}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  onHandleSubmitEditStatus(payload) {
    const trunckingStatusId = getValue(payload.TrunckingStatusId);
    this.props
      .updatetruckingStatus({
        Id: payload.Id,
        TrunckingStatusId: trunckingStatusId,
        ContShellSerialNo: payload.ContShellSerialNo,
        ContShellCategoryId: getValue(payload.ContShellCategoryId),
      })
      .then(() => {
        this.handleCloseModalEditStatus();
        this.onSearch(1);
        this.toastSuccess("Cập nhật thành công");
        if (payload.Driver && trunckingStatusId === TRUCKING_STATUS.CANCEL) {
          this.sendNotification(
            [payload?.Driver?.Id],
            `Chuyến xe ngày ${formatDateToDDMMYYYYString(payload?.DeliveryDate)} của bạn đã bị hủy`,
          );
        }
      })
      .catch(() => {
        this.toastError("Cập nhật thất bại");
        // do nothing
      });
  }

  renderEditStatusModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModalEditStatus}
                toggle={() => this.handleOpenModalEditStatus()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModalEditStatus()}>
                  Cập nhật trạng thái điều xe
                </ModalHeader>
                <ModalBody style={{ "overflow-x": "clip" }}>
                  <EditStatus
                    defaultValue={this.state.modalUD}
                    handleCloseModal={() => this.handleCloseModalEditStatus()}
                    onHandleSubmit={(payload) =>
                      this.onHandleSubmitEditStatus(payload)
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

  mapValueDisplayDocument = (value, indexValue, i, data) => {
    switch (indexValue) {
      case "no":
        return i + 1;
      case "Consignment":
        return data.Consignment ? data.Consignment.ConsignmentCode : "";
      case "DeliveryDate":
        return data.DeliveryDate
          ? formmatDateToDDMMYYYYY(data.DeliveryDate)
          : "";
      case "ShipmentAddress":
        return data.Routes && data.Routes[0] && data.Routes[0].Destination
          ? data.Routes[0].Destination.Address
          : "";
      case "ContSerialNo1": {
        let contNo1 =
          data.ContSerialNo1 !== null ? data.ContSerialNo1.ContSerialNo : "()";
        let contNo2 =
          data.ContSerialNo2 !== null ? data.ContSerialNo2.ContSerialNo : "()";
        return contNo1 + " , " + contNo2;
      }

      case "ContCategory1": {
        let contNoCategory1 =
          data.ContSerialNo1 !== null &&
          data.ContSerialNo1.ContCategory !== null
            ? data.ContSerialNo1.ContCategory.Abbr
            : "()";
        let contNoCategory2 =
          data.ContSerialNo2 !== null &&
          data.ContSerialNo2.ContCategory !== null
            ? data.ContSerialNo2.ContCategory.Abbr
            : "()";
        return contNoCategory1 + " , " + contNoCategory2;
      }

      case "ContEndAddress":
        return data.Routes &&
          data.Routes.length > 0 &&
          data.Routes[data.Routes.length - 1].Destination
          ? data.Routes[data.Routes.length - 1].Destination.Address
          : "";
      case "TransportCompany":
        return data.TransportCompany
          ? data.TransportCompany.PreConsignmentCode
          : "";
      case "TractorTrailer":
        return data.TractorTrailer
          ? data.TractorTrailer.PrePlateNo + "-" + data.TractorTrailer.PlateNo
          : "";
      case "Driver":
        return data.Driver
          ? data.Driver.FirstName + " " + data.Driver.LastName
          : "";
      default:
        return value;
    }
  };

  // filter data by field note
  findDataFilter = (array) => {
    let findNoteContent = array.map((el) => {
      return el.Note;
    });
    let results = Array.from(new Set(findNoteContent));
    let newArrays = [];
    for (let i = 0; i < results.length; i++) {
      let data = array.filter(function (el) {
        return el.Note === results[i];
      });
      let addRowSpanToItem = data.map((el, i) => {
        let rowSpan = i === 0 ? data.length : "";
        return { ...el, rowSpan: rowSpan };
      });
      newArrays = newArrays.concat(addRowSpanToItem);
    }
    return newArrays;
  };

  createTableDataDataSet(arr) {
    const fieldFomatCurrency = ["Note"];
    let arrayRender = this.findDataFilter(arr);
    return arrayRender.map((data, index) => {
      return columns.map((column) => {
        return {
          text: this.mapValueDisplayDocument(
            data[column.index],
            column.index,
            index,
            data,
          ),
          style: fieldFomatCurrency.includes(column.index)
            ? "fomat_currency"
            : "",
          rowSpan: fieldFomatCurrency.includes(column.index)
            ? data.rowSpan !== ""
              ? data.rowSpan
              : 1
            : 1,
          fontSize: "11",
        };
      });
    });
  }

  createPdfColumnsDataSet(displayColumnsHierachy) {
    const columns = [removeColumnAction(...displayColumnsHierachy)];
    return columns.map((displayColumns) => {
      return displayColumns.map((column, index) => {
        const span = {};
        if (column.colSpan) {
          span.colSpan = column.colSpan;
        }
        if (column.rowSpan) {
          span.rowSpan = column.rowSpan;
        }
        return {
          text: column.label,
          alignment: "center",
          width: { wpx: column.Size },
          ...span,
        };
      });
    });
  }

  createPdfDataDataSet(displayColumnInfos, reports) {
    let data = [[]];
    const mapReport = null;
    if (reports && reports.length > 0) {
      const { pageNo, pageSize } = this.props.pagination;
      const { containersById, moocsById, typeMoocById } = this.state;

      const exportReports = reports.map((report, index) => {
        const contSerialNo1Txt = report.ContSerialNo1?.ContSerialNo || "";
        const contCategory1Txt =
          report.ContSerialNo1?.ContCategory?.Abbr ||
          (report?.FullContCategoryId1
            ? containersById[report.FullContCategoryId1]?.Abbr
            : "") ||
          "";
        const contSerialNo2Txt = report?.ContSerialNo2?.ContSerialNo || "";
        const contCategory2Txt =
          report.ContSerialNo2?.ContCategory?.Abbr ||
          (report?.FullContCategoryId2
            ? containersById[report.FullContCategoryId2]?.Abbr
            : "") ||
          "";
        const typeMoocId =
          report?.TransformedSemiTrailerCategoryId || report.SemiTrailerId
            ? moocsById[report.SemiTrailerId]?.SemiTrailerCategoryId
            : null;
        report.backgroundWarning = report.IsAddingDestination ? true : "";
        report.departureDateTxt = report.DepartureDate
          ? moment(report.DepartureDate).format("DD/MM/YYYY hh:mm:ss")
          : null;
        report.returnDateTxt = report.ReturnDate
          ? moment(report.ReturnDate).format("DD/MM/YYYY hh:mm:ss")
          : null;
        report.routerTxt = report?.Route?.RouteName || "";
        report.unitTxt = report?.Unit?.UnitName || "";
        report.semiTrailerTxt = report?.SemiTrailerId
          ? moocsById[report.SemiTrailerId]?.SemiTrailerNo
          : "";
        report.createdDateTxt = formmatDateToDDMMYYYYY(report.CreatedDate);
        report.modifiedDateTxt = formmatDateToDDMMYYYYY(report.ModifiedDate);
        report.truckingDateTxt = formmatDateToDDMMYYYYY(report.TruckingDate);
        report.transportCompanyAbbr =
          report?.TransportCompany?.PreConsignmentCode || "";

        return {
          ...report,
          STT: (pageNo - 1) * pageSize + index + 1,
          consignmentTxt: report?.Consignment?.ConsignmentCode || "",
          deliveryDateTxt: formmatDateToDDMMYYYYY(report.DeliveryDate),
          customerTxt: getCustomerAndAbbrName(report?.Consignment?.Customer),
          contSerialNo1Txt,
          contCategory1Txt,
          contSerialNo2Txt,
          contCategory2Txt,
          tractorTrailerTxt:
            report?.TractorTrailer?.VehicleCategory?.VehicleName,

          transportCompanyAbbr: composeTransportCompanyAbbr(
            report.TransportCompany,
            report.TractorTrailer,
          ),
          transportCompanyTxt: this.composeTransportCompany(report),
          licencePlate: report?.TractorTrailer
            ? report.TractorTrailer?.PrePlateNo +
              "-" +
              report.TractorTrailer?.PlateNo
            : "",

          driverTxt: report?.TractorTrailer?.Driver
            ? report.TractorTrailer.Driver?.FirstName +
              " " +
              report.TractorTrailer.Driver?.LastName
            : "",

          driverPhone: report?.TractorTrailer?.Driver?.PhoneNumber,

          assistantDriverTxt: report?.TractorTrailer?.AssistantDriver
            ? report.TractorTrailer.AssistantDriver?.LastName +
              " " +
              report.TractorTrailer.AssistantDriver?.FirstName
            : "",

          assistantDriverPhone:
            report?.TractorTrailer?.AssistantDriver?.PhoneNumber,
          StartingPointTxt: this.getAddressTxt(report, "StartingPoint"),
          DestinationTxt: this.getAddressTxt(report, "Destination"),
          ContainterReturnYard: this.getAddressTxt(
            report,
            "Destination",
            report.Routes.length - 1,
          ),
          BillBookingNo: report?.Consignment?.BillBookingNo || "",
          ShippingLine: report.Consignment?.ShippingLine?.ShippingLine || "",
          actions: this.renderActions(report),
          isCalculatingBy: report.IsDeliveryWeightCalculating
            ? "Lượng giao"
            : "Lượng nhận",
          ContShell: report?.ContShellSerialNo || "",
          JoiningTruckingPlan:
            report?.JoiningTruckingPlan?.DriverPlanCode || "",
          TransformedSemiTrailerCategoryTxt: typeMoocId
            ? typeMoocById[typeMoocId]?.label
            : "",
          ShellTakingDate: formatDateToDDMMYYHHmm(report?.ShellTakingDate),
          ShellReturningDate: formatDateToDDMMYYHHmm(
            report?.ShellReturningDate,
          ),
          GoodsTakingDate: formatDateToDDMMYYHHmm(
            report?.GoodsTakingDate ?? report.DeliveryDate,
          ),
          GoodsTakingDatePlan: formatDateToDDMMYYHHmm(
            report?.GoodsTakingDatePlan ?? report.DeliveryDate,
          ),
          GoodsReturningDate: formatDateToDDMMYYHHmm(
            report?.GoodsReturningDate,
          ),
          GoodsReturningDatePlan: formatDateToDDMMYYHHmm(
            report?.GoodsReturningDatePlan,
          ),
          ConsignmentGoodsTypeTxt:
            report?.ConsignmentGoodsType?.ConsignmentGoodsType,
          CalculateCategory: report?.CaculatingCategory?.Name ?? "",
        };
      });
      data = createPdfTableData(displayColumnInfos, exportReports, mapReport);
    } else {
      data = [displayColumnInfos.map((column) => "")];
    }
    return data;
  }

  createDocDefinition(displayColumnInfos, displayColumnsHierachy, reports) {
    let { dataItems } = this.props;
    let arrayRender = this.findDataFilter(reports);
    const columns = this.createPdfColumnsDataSet(displayColumnsHierachy);

    const data = this.createPdfDataDataSet(displayColumnInfos, arrayRender);
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        { text: "THÔNG TIN KẾ HOẠCH ĐIỀU XE ", style: "header" },
        {
          style: "tableExample",
          table: {
            // widths: [30, 100, 50, "*", "*", 70, 70, 100, "*"],
            // widths: [30, 80, 80, 150, '*', 100, '*', 50, 70, 110, 150],
            body: [...columns, ...data],
          },
        },
        {
          text: ".........., ngày ..... tháng ..... năm 20.....",
          style: "author",
        },
        { text: "Người lập phiếu", style: "author" },
      ],
      styles: styleExportFile,
      defaultStyle: {
        // alignment: 'justify'
      },
    };
    return docDefinition;
  }

  onClickDownloadPdf = () => {
    let date = new Date();
    const displayColumnInfos = this.props.displayColumnInfos;
    const displayColumnsHierachy = decodeColumnsTree(this.props.displayColumns);
    const docDefinition = this.createDocDefinition(
      removeColumnAction(displayColumnInfos),
      displayColumnsHierachy,
      this.state.dataSources,
    );
    // const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Chi tiết kế hoạch điều xe_ ${parseInt(date.getDate()) < 10 ? "0" + date.getDate() : date.getDate()}${
          parseInt(date.getMonth() + 1) < 10
            ? "0" + parseInt(date.getMonth() + 1) + ""
            : date.getMonth() + 1
        }${date.getFullYear()}.pdf`,
      );
  };

  setActive = (idx, isFindItemScheduler) => {
    this.setState({ active: idx });
    if (idx === 0) {
      this.getDataScheduler();
      this.setState({ showSearch: false, isSelectedItemScheduler: false });
    } else {
      this.setState({ isSelectedItemScheduler: true });
      if (!isFindItemScheduler) {
        const date = moment().format("YYYY-MM-DD");
        this.props.setSearchParams({
          startDate: moment(),
          endDate: moment(),
          value: null,
        });
        const searchPayload = {
          fromDate: date,
          toDate: date,
          value: null,
          ...this.getModeAndValueSearch(),
        };
        this.props.searchDriverPlanPerPage(
          searchPayload,
          this.state.screenType,
          1,
          PAGE_SIZE,
        );
      }
      this.setState({ showSearch: true });
    }
  };

  findTruckingItem = (schedulerData, event) => {
    const startDate = moment(event.startDate);
    const endDate = moment(event.endDate);
    const PlateNo = event?.plateNo ?? null;
    const ConsignmentCode = event?.consignmentCode ?? null;
    this.setActive(1, true);
    this.props.setSearchParams({
      startDate: startDate,
      endDate: endDate,
      PlateNo: PlateNo,
      ConsignmentCode,
    });
    const searchPayload = {
      fromDate: startDate ? startDate.format("YYYY-MM-DD") : null,
      toDate: endDate ? endDate.format("YYYY-MM-DD") : null,
      PlateNo: PlateNo,
      ConsignmentCode,
      ...this.getModeAndValueSearch(),
    };
    this.setState({ isSelectedItemScheduler: true });
    this.props.searchDriverPlanPerPage(
      searchPayload,
      this.state.screenType,
      1,
      PAGE_SIZE,
    );
  };

  renderTabData() {
    const { data, allCar } = this.props;
    return (
      <React.Fragment>
        <CTabs
          activeTab={this.state.active}
          onActiveTabChange={(idx) => this.setActive(idx)}
        >
          <CNav variant="tabs">
            <CNavItem>
              <CNavLink>Lịch điều xe</CNavLink>
            </CNavItem>
            <CNavItem>
              <CNavLink>Chi tiết kế hoạch điều xe</CNavLink>
            </CNavItem>
          </CNav>
          <CTabContent>
            <CTabPane>
              <OverlayWrapper active={this.props.loading}>
                {/* {data && data.length > 0 && allCar && allCar.data.length > 0 ? (
                  <SchedulerGroupByDriver
                    dataValue={data}
                    cars={this.props.allCar.data}
                    getDataScheduler={(value) => this.getDataScheduler(value)}
                    findTruckingItem={(schedulerData, event) => this.findTruckingItem(schedulerData, event)}
                  />
                  ) : null} */}
                {this.state.active === 0 ? (
                  <SchedulerGroupByDriver
                    dataValue={data}
                    cars={this.props.allCar.data}
                    getDataScheduler={(value) => this.getDataScheduler(value)}
                    findTruckingItem={(schedulerData, event) =>
                      this.findTruckingItem(schedulerData, event)
                    }
                  />
                ) : null}
              </OverlayWrapper>
            </CTabPane>
            <CTabPane>{this.renderTableContent()}</CTabPane>
          </CTabContent>
        </CTabs>
      </React.Fragment>
    );
  }

  renderCarHeader() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Chi tiết kế hoạch điều xe" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExcel();
                }}
              />
              <Button
                className="second-btn"
                onClick={this.onClickDownloadPdf}
                disabled={this.state.dataSources ? false : true}
              >
                <FilePdfOutlined style={{ color: 'red'}}/>
              </Button>

              <Tooltip title='Cài đặt'>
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

  toastError = (message) => {
    const displayMessage = message ? message : this.props.alertMessage;
    if (this.toast) {
      toast.dismiss(this.toast);
    }
    this.toast = toast.error(displayMessage, {
      containerId: "DriverPlanFormNotificationToast",
      autoClose: TIME_SHOW_ALERT_MESS,
    });
  };

  toastSuccess = (message) => {
    const displayMessage = message ? message : this.props.alertMessage;
    if (this.toast) {
      toast.dismiss(this.toast);
    }
    this.toast = toast.info(displayMessage, {
      containerId: "DriverPlanFormNotificationToast",
    });
  };

  renderAlert() {
    return (
      <React.Fragment>
        {this.state.isAlert ? (
          <CustomAlert
            type={this.state.typeMessage}
            message={this.state.message}
          />
        ) : null}
        <ToastContainer
          enableMultiContainer={false}
          containerId={"DriverPlanFormNotificationToast"}
          position={toast.POSITION.TOP_CENTER}
        />
      </React.Fragment>
    );
  }

  //   filterDataHasCar(summaryCars) {
  //     if (isNull(summaryCars) || isEmptyArray(summaryCars)) return [];
  //     const datas = summaryCars.filter((el) => {
  //       return el.TractorTrailer;
  //     });
  //     return datas;
  //   }

  findCarWithType(cars, type) {
    if (isNull(cars) || isEmptyArray(cars)) return [];
    const list = cars.filter((el) => {
      const isPrimaryCompany = el?.TransportCompany?.IsPrimaryCompany ?? null;
      if (type === TYPE_XE_TRONG_CTY) {
        return isPrimaryCompany;
      } else {
        return !isPrimaryCompany;
      }
    });
    return list;
  }

  renderTotal() {
    const { summaryCars } = this.props;
    // console.log(summaryCars);
    // const cars = this.filterDataHasCar(summaryCars);
    // const length = cars ? cars.length : 0;
    // const carOfCompany = this.findCarWithType(cars, TYPE_XE_TRONG_CTY);
    // const carOutOfCompany = this.findCarWithType(cars, TYPE_XE_NGOAI);
    // const lengthCarOfCompany = carOfCompany ? carOfCompany.length : 0;
    // const lengthCarOutOfCompany = carOutOfCompany ? carOutOfCompany.length : 0;

    return (
      <div>
        <hr />
        <br />
        <Label style={{ fontWeight: "bold", fontSize: 18, marginBottom: 20 }}>
          Thống kê kế hoạch điều xe
        </Label>
        <Row>
          <Col md={4}>
            {summaryCars ? (
              <Table bordered>
                <tbody>
                  <tr>
                    <td>Tổng số chuyến</td>
                    <td>{summaryCars.TruckingCountWithTractorTrailer}</td>
                  </tr>
                  <tr>
                    <td>Xe công ty</td>
                    <td>{summaryCars.TransportCompanyTruckingCount}</td>
                  </tr>
                  <tr>
                    <td>Xe ngoài</td>
                    <td>{summaryCars.RentedTruckingCount}</td>
                  </tr>
                </tbody>
              </Table>
            ) : (
              <Fragment>Không có dữ liệu cần tổng kết</Fragment>
            )}
          </Col>
        </Row>
        <hr />
      </div>
    );
  }

  render() {
    return (
      <div>
        {this.renderAlert()}
        {/* {this.renderShowAlert()} */}
        <Row>
          <Col xl={12}>
            <Card>
              <div>
                <CardHeader>{this.renderCarHeader()}</CardHeader>
              </div>
              <CardBody>
                {/* header table */}
                {this.renderHeaderTable()}

                {/* content table */}
                <FillColorOfRowNote data={FILL_ROW_NOTES.DRIVER_PLAN} />
                {this.renderTabData()}
                {this.state.active === 1 && this.renderPagination()}

                {/* render edit modal */}
                {this.renderEditModal()}
                {this.renderCombineModal()}
                {this.renderDispatchWithNoConsignmentModal()}

                {/* render add car modal */}
                {this.renderAddCarModal()}

                {this.renderAddManyDriverPlanModal()}
                {this.renderTotal()}
                {this.renderEditModalTransportPlanForTheTruck()}
                {this.renderModalConfirnUpdatePlan()}
                {this.renderModalCarDetail()}
                {this.renderModalEditCar()}
                {this.renderModalUpdatePhoto()}
              </CardBody>
            </Card>
          </Col>
        </Row>
        {/* setup */}
        {this.renderSetupDialog()}

        {/* render detail modal */}
        {/* {this.renderDetailModal()} */}
        {this.renderEditStatusModal()}
        {this.renderPrintDriverPlanModal()}
      </div>
    );
  }
}

function getValue(value) {
  if (value === undefined || value === null) return null;
  let result = value;
  if (typeof value === "object") {
    result = value.value;
  }
  return result;
}

const mapColumn = (state) => {
  return state.setupDialogStore.displayColumns.map((column) => {
    const styledColumn = column;
    if (column.index === "TruckingStatus") {
      styledColumn.bodyClassName = "text-center";
    }
    return styledColumn;
  });
};
const getMoocOptions = (state) => state.moocStore?.moocData?.data ?? [];
const getMoocTypeOptions = (state) => state?.moocStore?.typeMooc?.data ?? [];

const mapStateToProps = (state) => {
  const formData = retrieveFormValues(state, "EditDriverPlan");
  return {
    ...state,
    headerFooter: state.excelStore.headerFooter,
    pritateState: state.driverPlanStore,
    displayColumns: makeReselectState(mapColumn)(state),
    displayColumnInfos: state.setupDialogStore.displayColumnInfos,
    dataItems: state.settingInfoStore.dataItems,
    search: state.driverPlanStore.search,
    pagination: state.driverPlanStore.pagination,
    data: state.driverPlanStore.data,
    TruckingFees: state.addDriverPlanStore.trackingFee.data,
    loading: state.driverPlanStore.isLoading,
    importationConsignments: state.orderManagementStore.input.data,
    originalSettings: state.fieldSettingStore.originalSettings,
    listDataCont: state.driverManyPlanReducers.listDataCont,
    screenSettings: state.driverManyPlanReducers.screenSettings,
    listDataNotCont: state.driverManyPlanReducers.listDataNotCont,
    listDataForProductOther:
      state.driverManyPlanReducers.listDataForProductOther,
    typeMessage:
      state.driverManyPlanReducers.typeMessage ||
      state.driverManyPlanReducers.typeMessage,
    message:
      state.driverManyPlanReducers.message || state.settingInfoStore.message,
    isShowMessage:
      state.driverManyPlanReducers.isShowMessage ||
      state.settingInfoStore.isShowMessage,
    isCloseModal: state.driverManyPlanReducers.isCloseModal,
    alertMessage: state.driverPlanStore.msg,
    formData,
    moocs: reselectGetOptions(getMoocOptions)(state, "SemiTrailerNo"),
    allCar: state.vehicleInfoStore.allData,
    itemTruckingPlanCommand: state.driverPlanStore.itemTruckingPlanCommand,
    statusList: state.statusInfoStore.statusInfoDriverPlan.data,
    summaryCars: state.driverPlanStore.summaryCars,
    containers: state.containerStore.containersData.data,
    typeMooc: reselectGetOptions(getMoocTypeOptions)(
      state,
      "SemiTrailerCategoryName",
    ),
    listCustomers: state.driverManyPlanReducers.listCustomers,
    allSettingInfos: state.settingInfoStore.dataSettings,
  };
};

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    getEmployeesAll,
    deleteDriverPlan: actionDeleteDriverPlan,
    updateDriverPlan: actionUpdateDriverPlan,
    createDriverPlan: actionCreateDriverPlan,
    UpdateTractorTrailer: actionUpdateTractorTrailer,
    createVehicleDriver: actionCreateVehicleDriver,
    getDriverPlanPerPage: actionGetDriverPlanPerPage,
    searchDriverPlanPerPage: actionSearchDriverPlanPerPage,
    searchDriverPlanPerPageAll: actionSearchDriverPlanPerPageAll,
    getSetupDialogColumns: fetchSetupDialogColumns,
    getSettingInfoByGroupId: getSettingInfoByGroupId,
    confirmUpdatePlan: actionConfirmUpdatePlan,
    setSearchParams,
    resetTruckingFees,
    getCustomsClearanceCompletedByOrderManagementID:
      actionGetCustomsClearanceCompletedByOrderManagementID,
    changeCont: change,
    getScreenSetting,
    creatPlan,
    exportExcel,
    updateShowAlert,
    saveFastDispatcherForm,
    getVehiclesByDepartment: actionFiltersCarByDepartment,
    change,
    getEmployeesByTransportCompanyID: actionGetEmployeesByTransportCompanyID,
    getAllMoocs: actionGetAllMoocs,
    actionGetTractorTrailerByPrimaryCompany,
    getTruckingPlanCommand,
    updatetruckingStatus: updatetruckingStatus,
    getStatusInfoOfDriverPlan: actionGetStatusInfoOfDriverPlan,
    actionGetOrderManagementInputByID,
    updateInfoVAT,
    actionGetRouteByStartAndEnd,
    actionGetSummaryCarInDay: actionGetSummaryCarInDay,
    setContInfo,
    actionGetOrderManagementByCustomsClearanceCompleted,
    resetContInfo,
    getFirstDataProductOther,
    getFirstDataNotCont,
    actionGetAllContainers,
    actionGetVehiclesByTransportCompany,
    changeCustomers,
    getTypeRomooc: getTypeRomooc,
    //tuan chuyển ra index
    fetchAllRouteAddresses,
    getAllTransportCompany: actionGetAllTransportCompany,
    actionGetDepartmentWithTractorTrailer:
      actionGetDepartmentWithTractorTrailer,
    getUnitTypeByCategory: actionGetUnitTypeByCategory,
    getAllCustomers: actionGetAllCustomersByType,
    getConsignmentGoodsTypeById: actionGetConsignmentGoodsTypeById,
    getAllGoodCategories: actionGetGoodCategory,
    actionGetCalculatingCategory: actionGetCalculatingCategory,
    fetchSetting,
    getDataNormSetting,
    getAllSettingInfo: getAllSettingInfo,
    updateFullStandard: updateFullStandard,
    //đóng
    updatePhotoTruckingPlan: updatePhotoTruckingPlan,
    uploadFileTruckingPlan: uploadFileTruckingPlan,
    deletePhotoTruckingPlan: deletePhotoTruckingPlan,
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};
export default connect(mapStateToProps, mapDispatchToProps)(DriverPlan);
