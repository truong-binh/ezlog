import React, { Fragment } from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import Select from "react-select";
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
import { actionGetAllCustomersByType, exportExcel } from "actions";
import {
  actionClearSummaryFillUpFuelManagementByID,
  actionCreateFillUpFuelManagement,
  actionDeleteFillUpFuelManagement,
  actionGetFillUpFuelManagementPerPage,
  actionGetSummaryFillUpFuelManagementByID,
  actionSearchFillUpFuelManagementPerPage,
  actionUpdateFillUpFuelManagement,
  actionupdateIsPrinted,
  getImagesFueling,
} from "actions/fillupfuelmanagement";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { actionGetTransportCustomer } from "actions/transportCompanyInfo";
import { actionGetAllVehicles } from "actions/vehicleInfoManagementActions";
import { Tooltip } from "antd";
// import exportExcel from 'commons/export/exportExcel';
import { convertToNumber, formatedNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  combinePlateNo,
  composeDriverName,
  formmatDateToDDMMYYYYY,
  getContainerSerialNo,
  renderHeaderReportPrint,
} from "commons/utils";
import { fommatCurrency } from "commons/ValidateEditable";
import { PRINT_STANDARD_OIL_SUCCESS } from "const/colors";
import {
  CUSTOMER_TYPE,
  EXPORT_EXCEL_ALL,
  SCREEN_NAME,
  SHOW_ALERT,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import {
  headerPaging,
  styleWithCard,
  styleWithScrollTable,
} from "const/styleConstant.js";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import moment from "moment";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import readXlsxFile from "read-excel-file";
import Emitter from "services/emitter";
import { OverlayWrapper } from "views/ConditionalWrapper";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import GalleryImage from "views/GalleryImage";
import OverlayLayer from "views/OverlayLayer/OverlayLayer";
import { toastError, toastInfo } from "views/renderToast";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import FileUploaderButton from "./FIleUploaderButton";
import DetailForm from "./form/detail";
import MyForm from "./form/form";
import {
  createFillUpFuelImportingPayloads,
  FILL_UP_FUEL_COST_NOTIFICATION_TOAST,
  getModels,
  handleDriverPlanImporting,
  showErrors,
  validateModels,
} from "./importExcel";
import { styleExportFile } from "./utils";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./react_dates_overrides.css";
import { EditOutlined, FileImageOutlined, InfoCircleOutlined, PlusOutlined, PrinterOutlined, SettingOutlined } from '@ant-design/icons';

pdfMake.vfs = pdfFonts;
const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);
const TITLE_EDIT_FORM = "Cập nhật thông tin cấp phát";
const TITLE_CREATE_FORM = "Thêm mới thông tin cấp phát";
const TITLE_CREATE_DETAIL = "Thông tin cấp phát";

// const modes = [
//   { value: 0, label: 'Số xe' },
//   { value: 1, label: 'Số phiếu xuất' },
//   { value: 2, label: 'Nơi cấp' },
//   { value: 3, label: 'Chủ xe' }
// ];

// const SEARCH_FIELD_TYPE = {
//   LICENSE_PLATE: 1,
//   FROM_DATE: 2,
//   TO_DATE: 3
// };
const formatDateTime = (value) => {
  return (
    moment(value).format("DD/MM/YYYY") + "\n" + moment(value).format("HH:mm:ss")
  );
};

const OPTION_DATE_MODE = [
  { value: 6, label: "Ngày xe đi" },
  { value: 5, label: "Ngày điều xe" },
  { value: 4, label: " Ngày đóng hàng" },
  { value: 7, label: " Ngày giờ cấp" },
];

class FillUpFuelManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isOpenGalleryImage: false,
      dataEquipmentInterchangeReceipt: [],
      isLoading: false,
      dataSources: [],
      currentPage: 1,
      totalRecord: 1,
      pagination: {
        customizable: true,
      },
      isAlert: false,
      typeMessage: "",

      // default
      renderAlert: false,
      total: 10,
      isToggleDown: true,
      isShowModal: false,
      modalStatus: "create",
      modalUD: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false,

      cars: [],
      // search
      searchPayload: {
        tractorTrailerID: "",
        fromDate: moment(),
        toDate: moment(),
        tractorTrailerSelected: null,
        searchMode: null,
        dateMode: OPTION_DATE_MODE[3],
        TransportCompany: 1,
      },
      summary: null,
      isSearch: false,

      // setup
      isShowSetupModal: false,
      isLoadingPromise: false,
      pageSize: 100,
      defaultFilter: {
        TransportCompany: {
          value: 1,
          label: localStorage.getItem("companyName"),
        },
      },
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
    this.props.deleteFillUpFuelManagement(id, currentPage).then((res) => {
      this.getDataPerPage(1);
    });
  }

  isNull(value) {
    if (value === null || value === undefined || value === "") {
      return true;
    }
    return false;
  }

  isObject(val) {
    if (val === null || val === undefined) {
      return false;
    }
    return typeof val === "object";
  }

  toFloat(number) {
    const result = Number(parseFloat(number).toFixed(2));
    return !isNaN(result) ? result : null;
  }

  handleSubmit(payload) {
    payload.FuelAmount = this.toFloat(payload.FuelAmount);

    payload.TractorTrailerId = !(
      this.isNull(payload.TractorTrailerId) &&
      this.isNull(payload.TractorTrailer)
    )
      ? this.isObject(payload.TractorTrailerId)
        ? payload.TractorTrailerId.Id
        : this.isNull(payload.TractorTrailer)
          ? payload.TractorTrailerId
          : payload.TractorTrailer.Id
      : null;

    payload.ProviderId = payload.ProviderId?.Id
      ? payload.ProviderId.Id
      : payload.ProviderId;
    payload.OilMoney = convertToNumber(payload.OilMoney) ?? 0;
    payload.OilPrice = convertToNumber(payload.OilPrice) ?? 0;

    // const ContCategoryId = this.isObject(payload.ContCategoryId)
    //   ? parseInt(payload.ContCategoryId.Id)
    //   : this.isObject(payload.ContCategory)
    //   ? parseInt(payload.ContCategory.Id)
    //   : payload.ContCategory ?? payload.ContCategoryId ?? null;

    // payload.ContCategoryId = ContCategoryId ? parseInt(ContCategoryId) : null;

    // payload.RouteId = this.isObject(payload.RouteId)
    //   ? payload.RouteId.Id
    //   : this.isNull(payload.Route)
    //   ? payload.RouteId
    //   : payload.Route.Id;

    payload.currentPage = this.state.currentPage;
    if (payload.IsOuter) {
      payload.IsOuter = true;
    } else {
      payload.IsOuter = false;
    }
    payload.OilPlantNum = convertToNumber(payload.OilPlantNum);

    if (this.state.modalStatus === "create") {
      this.props
        .createFillUpFuelManagement(payload)
        .then(() => {
          this.onClickSearch();
          this.setState({
            isShowModal: false,
            // searchPayload: {
            //   tractorTrailerID: '',
            //   fromDate: null,
            //   toDate: null,
            //   tractorTrailerSelected: null
            // }
          });
        })
        .catch(() => {
          // do nothing
        });
    } else {
      this.props
        .updateFillUpFuelManagement(payload)
        .then(() => {
          this.onClickSearch();
          this.setState({
            isShowModal: false,
            // searchPayload: {
            //   tractorTrailerID: '',
            //   fromDate: null,
            //   toDate: null,
            //   tractorTrailerSelected: null
            // }
          });
        })
        .catch(() => {
          // do nothing
        });
    }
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

  componentDidMount() {
    const linkManageOilSupplyForVehicles = localStorage.getItem(
      "linkManageOilSupplyForVehicles",
    );
    if (linkManageOilSupplyForVehicles) {
      const { PlateNo, monthYear } = JSON.parse(linkManageOilSupplyForVehicles);
      const currentSearchPayload = this.state.searchPayload;
      this.setState(
        {
          searchPayload: {
            ...currentSearchPayload,
            fromDate: moment(monthYear, "YYYY-MM-DD").startOf("month"),
            toDate: moment(monthYear, "YYYY-MM-DD").endOf("month"),
          },
          // defaultFilter: {
          //   // licensePlateTxt: [
          //   //   {
          //   //     value: PlateNo,
          //   //     label: PlateNo
          //   //   }
          //   // ]

          // }
        },
        () => {
          this.getDataPerPage(1);
        },
      );
      localStorage.removeItem("linkManageOilSupplyForVehicles");
    } else {
      this.getDataPerPage(1);
    }
    this.props.getAllVehicles();
    this.props.getSettingInfoByGroupId(2).then((res) => {
      const companyInfo = res?.value?.data?.data ?? [];
      this.setState({ companyInfo });
    });
    this.props.getTransportCustomer();
    // get data setting
    this.props.getSetupDialogColumns(SCREEN_NAME.FILL_UP_FUEL_MANAGEMENT.key);

    // listen show alert
    Emitter.on(SHOW_ALERT, (payload) => {
      this.setState({
        ...payload,
        isEdit: payload.typeMessage === "success" ? false : true,
      });
      // refresh state to default after show alert:)
      setTimeout(() => {
        this.setState({
          isAlert: false,
        });
      }, TIME_SHOW_ALERT_MESS);
    });
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isEmpty =
      nextProps.pritateState.fillUpFuelManagement !== undefined ? false : true;

    let newIsLoading =
      nextProps.pritateState !== undefined
        ? nextProps.pritateState.isLoading
        : false;
    let dataSources = isEmpty
      ? []
      : nextProps.pritateState.fillUpFuelManagement.data;
    let totalRecord = isEmpty
      ? 0
      : nextProps.pritateState.fillUpFuelManagement.pagination === undefined
        ? 0
        : nextProps.pritateState.fillUpFuelManagement.pagination.totalRecord ||
          0;

    let currentPage = isEmpty
      ? 0
      : nextProps.pritateState.fillUpFuelManagement.pagination === undefined
        ? 0
        : nextProps.pritateState.fillUpFuelManagement.pagination.pageNo || 0;
    let pagination = {
      customizable: true,
    };
    if (totalRecord > this.state.pageSize) {
      pagination = {
        customizable: false,
        total: totalRecord,
        current: currentPage,
        onChange: (e) => this.onChangePage(e),
      };
    }

    // cars
    let isVerhiclesEmpty =
      nextProps.vehicleInfoState.allData !== undefined ? false : true;

    let cars = isVerhiclesEmpty ? [] : nextProps.vehicleInfoState.allData.data;
    cars = cars.map((e) => {
      e.value = e.Id;
      e.label = e.PrePlateNo + "-" + e.PlateNo;
      return e;
    });

    let summary =
      nextProps.pritateState && nextProps.pritateState.summaryData
        ? nextProps.pritateState.summaryData[0]
        : null;
    // // update state
    this.setState({
      isLoading: newIsLoading,
      dataSources: dataSources,
      currentPage: currentPage,
      totalRecord: totalRecord,
      pagination: pagination,
      cars: this.state.cars.length === 0 ? cars : this.state.cars,
      summary: summary,
    });
  }

  getDataPerPage = (pageNo = 1, pageSize = this.state.pageSize) => {
    const searchPayload = {
      ...this.state.searchPayload,
      fromDate: this.state.searchPayload.fromDate
        ? moment(this.state.searchPayload.fromDate).format("YYYY-MM-DD") +
          "T00:00:00"
        : "",
      toDate: this.state.searchPayload.toDate
        ? moment(this.state.searchPayload.toDate).format("YYYY-MM-DD") +
          "T23:59:59"
        : "",
      searchMode: getValue(this.state.searchPayload?.dateMode),
      Page: pageNo,
      PageSize: pageSize,
    };
    this.props.searchFillUpFuelManagementPerPage(searchPayload);
  };

  onChangePage(e, size) {
    this.setState({
      currentPage: e,
    });
    this.getDataPerPage(e, size);
  }

  onClickSearch() {
    this.getDataPerPage(1);
  }

  handelOnPress(e) {
    if (e.key === "Enter") {
      this.onClickSearch();
    } else {
      return;
    }
  }

  onChangeFieldSearch = (e) => {
    let value = e ? e.value : "";
    let searchPayload = { ...this.state.searchPayload };
    searchPayload.tractorTrailerID = value;
    searchPayload.tractorTrailerSelected = e;
    if (this.state.searchPayload.searchMode === 0) {
      this.setState({ carId: e });
    } else if (this.state.searchPayload.searchMode === 3) {
      this.setState({ customerId: e });
    }
    this.setState({
      searchPayload: searchPayload,
    });
  };

  onChangeText = (e) => {
    this.setState({
      searchPayload: {
        ...this.state.searchPayload,
        tractorTrailerID: e?.target?.value,
      },
    });
  };

  onChangeSearchMode = (e) => {
    const searchPayload = {
      ...this.state.searchPayload,
      searchMode: e?.value ?? null,
    };
    if (e === null) {
      searchPayload.tractorTrailerID = null;
      this.setState({ carId: null, customerId: null });
    }
    this.setState({ searchPayload: searchPayload });
  };

  // setup
  onClickSetup = () => {
    this.setState({
      isShowSetupModal: true,
    });
  };

  async onHandleDateChange(
    fromDate = this.state.searchPayload.fromDate,
    toDate = this.state.searchPayload.toDate,
  ) {
    const currentSearchPayload = this.state.searchPayload;
    await this.setState({
      searchPayload: {
        ...currentSearchPayload,
        fromDate: fromDate,
        toDate: toDate,
      },
    });
    this.onClickSearch();
  }

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, FILL_UP_FUEL_COST_NOTIFICATION_TOAST);
  };

  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, FILL_UP_FUEL_COST_NOTIFICATION_TOAST);
  };

  handleCloseSetupModal = () => {
    this.setState({
      isShowSetupModal: false,
    });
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
    ]);
  };

  onChangeUploadFile = (file) => {
    return new Promise((resolve, reject) => {
      this.setState({ isLoadingPromise: true });
      readXlsxFile(file, { dateFormat: "dd-mm-yyyy" }).then((rows) => {
        this.handleImporExcel(rows)
          .then((responses) => {
            this.onClickSearch();
            this.setState({ isLoadingPromise: false });
            resolve(responses);
          })
          .catch((err) => {
            this.setState({ isLoadingPromise: false });
            reject(err);
          });
      });
    });
  };

  handleImporExcel = (rows) => {
    const fillUpFuelModels = getModels(rows);
    const errors = validateModels(fillUpFuelModels, this.props);
    let promise = null;
    if (errors.length > 0) {
      showErrors(errors);
      promise = Promise.reject(errors);
    } else {
      const payloads = createFillUpFuelImportingPayloads(
        fillUpFuelModels,
        this.props,
      );
      //   console.log(payloads);
      promise = handleDriverPlanImporting(
        payloads,
        this.props.createFillUpFuelManagement,
        this.toastError,
        this.toastSuccess,
      );
    }
    return promise;
  };

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={SCREEN_NAME.FILL_UP_FUEL_MANAGEMENT.key}
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
  }
  // end setup
  onClickPrint(item) {
    this.props
      .actionupdateIsPrinted({ Id: item.Id, IsPrinted: true })
      .then((res) => {
        this.getDataPerPage();
      });
    const docDefinition = this.createDocDefinition(item);
    pdfMake.createPdf(docDefinition).print();
  }
  createDocDefinition(item) {
    // const oilField = `OilAmount${item.indexItem}`;
    const fuelValue = item["FuelAmount"];

    const vehicle =
      combinePlateNo(item?.TractorTrailer) ??
      "................................................................................................................................";
    const driver =
      composeDriverName(item?.TractorTrailer?.Driver) ??
      "..................................................................................................................................";
    const driverPlanCode = item?.BillCode ?? "";
    // const code = driverPlanCode + '-' + item.indexItem ?? '............................................................................................';
    const code =
      driverPlanCode ??
      "............................................................................................";
    const cont =
      item?.TruckingPlan?.ContSerialNo1?.ContSerialNo ??
      "....................................................................................................................................";
    const CustomerName =
      item?.TruckingPlan?.Consignment?.Customer?.PreConsignmentCode ??
      "..............................................................................................................................";
    const DriverPlanCode =
      item?.TruckingPlan?.DriverPlanCode ??
      ".............................................................................................................................";
    const routes = item?.TruckingPlan?.Routes?.reduce((total, item, index) => {
      if (index === 0)
        return (total += `${
          item?.StartingPoint?.Address ??
          "..................................................................................................................................... "
        } - ${
          item?.Destination?.Address ??
          "............................................................................................................................... "
        }`);
      return (total += ` - ${
        item?.Destination?.Address ??
        "............................................................................................................................... "
      }`);
    }, []);

    const docDefinition = {
      pageSize: "A4",
      //   pageOrientation: 'landscape',
      content: [
        renderHeaderReportPrint(this.state.companyInfo, dataImg),
        { text: `PHIẾU CẤP XĂNG DẦU`, style: "header" },
        { text: `Số :${code}`, style: "code" },
        { text: `Biển số xe : ${vehicle}`, style: "item" },
        { text: `Tên lái xe : ${driver}`, style: "item" },
        { text: `Số cont : ${cont}`, style: "item" },
        { text: `Khách hàng : ${CustomerName}`, style: "item" },
        { text: `Mã điều vận : ${DriverPlanCode}`, style: "item" },
        {
          text: `Tuyến đường : ${
            routes ??
            "............................................................................................................................"
          } `,
          style: "item",
        },
        {
          text: `Số Continue : ..............................................................................................................................`,
          style: "item",
        },
        {
          text: `Số Lít : ${
            fuelValue ??
            "........................................................................................................................................."
          }`,
          style: "item",
        },
        {
          text: `Số km tại thời điểm đổ xăng dầu :............................................................................................`,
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
        {
          text: "(Phiếu dầu có giá trị trong 5 ngày kể từ ngày cấp phiếu)",
          alignment: "center",
          italics: true,
          margin: [0, 20, 0, 0],
          absolutePosition: { x: 0, y: 760 },
        },
      ],
      styles: styleExportFile,
      defaultStyle: {},
    };
    return docDefinition;
  }
  openLightBox = (item) => {
    this.props.getImagesFueling(item?.Id);
    this.setState({ isOpenGalleryImage: true });
  };

  renderEquipmentInterchangeReceipt = () => {
    const { fuelingImages } = this.props;
    const isEmpty = !fuelingImages.length;
    return (
      <>
        <Row className="align-items-center">
          <Col sm={12}>
            <Row className="mt-1">
              <Col sm={12} md={12} lg={12} xl={4}>
                <Modal
                  isOpen={this.state.isOpenGalleryImage}
                  toggle={() => this.setState({ isOpenGalleryImage: false })}
                  className={"modal-primary modal-lg " + this.props.className}
                  style={{ minWidth: "800px" }}
                >
                  <ModalBody>
                    <div
                      style={{ minHeight: 200 }}
                      className="d-flex justify-content-center align-items-center"
                    >
                      {this.props.fuelingImagesLoading ? (
                        <OverlayLayer></OverlayLayer>
                      ) : !this.props.fuelingImagesLoading && isEmpty ? (
                        <div className="gallery-empty">Không có phiếu nào</div>
                      ) : (
                        <GalleryImage
                          onClose={() =>
                            this.setState({ isOpenGalleryImage: false })
                          }
                          images={fuelingImages?.map((img) => ({
                            ...img,
                            src: `${import.meta.env.REACT_APP_HOST_URL}/${img.ImageUrl}`,
                          }))}
                        />
                      )}
                      {}
                    </div>
                  </ModalBody>
                </Modal>
              </Col>
            </Row>
          </Col>
        </Row>
      </>
    );
  };

  renderActions(item) {
    const isPushOilByCard = item?.TractorTrailer?.OilSupplyForm;
    return (
      <div className="d-flex justify-content-between flex-wrap">
        <Tooltip
          title={
            isPushOilByCard
              ? "In phiếu cấp dầu (Lưu ý: Xe cấp dầu bằng thẻ)"
              : "In phiếu cấp dầu"
          }
        >
          <Button
            className="button-action"
            onClick={() => this.onClickPrint(item)}
            color="warning"
          >
            <PrinterOutlined className={`${isPushOilByCard ? "text-danger" : ""}`}/>
          </Button>
        </Tooltip>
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

        <Button
          className="button-action"
          onClick={() => this.openLightBox(item)}
        >
          <FileImageOutlined/>
        </Button>

        <DeletePopConfirm
          onOk={() => this.onClickDelete(item.Id)}
          onCancel={() => {}}
          confirmTitle={"Thông báo"}
          okText={"Xóa"}
          cancelText={"Hủy"}
          okIcon={"fa fa-check"}
          cancelIcon={"fa fa-times"}
          className="button-action short"
        />
      </div>
    );
  }

  renderModelDetail(item) {
    return (
      <div>
        <Modal
          backdrop="static"
          isOpen={this.state.isShowModelDetail}
          className={"modal-primary modal-lg " + this.props.className}
          toggle={this.toggleDetail}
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

  exportExcel = async () => {
    try {
      this.setState({ disableExcel: true });

      const searchPayload = {
        fromDate: this.state.searchPayload.fromDate
          ? moment(this.state.searchPayload.fromDate).format("YYYY-MM-DD") +
            "T00:00:00"
          : "",
        toDate: this.state.searchPayload.toDate
          ? moment(this.state.searchPayload.toDate).format("YYYY-MM-DD") +
            "T23:59:59"
          : "",
        Page: 1,
        PageSize: this.state.pageSize,
        searchMode: getValue(this.state.searchPayload?.dateMode),
        EXPORT_EXCEL_ALL,
      };

      const resultAll = await GetAllDataDowload(
        searchPayload,
        this.props.searchFillUpFuelManagementPerPage,
      );
      await this.props.exportExcel({
        data: this.mapData(resultAll),
        formatRow: this.formatRow(),
        displayColumnInfos: this.props.displayColumnInfos,
        sheetName: `${SCREEN_NAME.FILL_UP_FUEL_MANAGEMENT.value}`,
        title: `Quản lý dầu cấp cho xe`,
        companyInfo: this.props.dataItems,
        formulas: ["OilPrice", "FuelAmount", "OilPlantNum", "OilMoney"].reduce(
          (prev, next) => {
            return { ...prev, [next]: "sum" };
          },
          {},
        ),
      });
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      this.toastError("Tạo file thất bại");
    }
    // downloadExcel(
    //   `${SCREEN_NAME.FILL_UP_FUEL_MANAGEMENT.key}TableData`,
    //   `${SCREEN_NAME.FILL_UP_FUEL_MANAGEMENT.value}.xlsx`,
    //   'Data',
    //   this.props.displayColumnInfos,
    //   `Quản lý dầu cấp cho xe`,
    //   this.props.dataItems
    // );
  };

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Quản lý dầu cấp cho xe" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create")}
              >
                <PlusOutlined/> Thêm mới
              </Button>
              {/* <FileUploaderButton
                onChangeFile={this.onChangeFile}
                onClickRaiseButton={this.onClickImportExcel}
                tooltip='Tải lên file Excel'
              /> */}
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

  changeModeDate(value) {
    this.setState(
      {
        searchPayload: { ...this.state.searchPayload, dateMode: value },
      },
      () => {
        this.onClickSearch();
      },
    );
  }

  renderSearchAddForm() {
    // const transportCustomer = this.props.transportCustomer
    //   ? this.props.transportCustomer.map((e) => {
    //       return { value: e.Id, label: e.CustomerName ?? '' };
    //     })
    //   : [];
    return (
      <div>
        <Row className="align-items-center" form>
          <Col lg={4} md={4} sm={12}>
            <Select
              placeholder="Chọn ngày tìm kiếm"
              value={this.state.searchPayload.dateMode}
              onChange={(value) => this.changeModeDate(value)}
              options={OPTION_DATE_MODE}
              isClearable={false}
            />
          </Col>
          <Col>
            <InputGroup>
              <InputGroupAddon addonType="prepend">
                <InputGroupText>
                  <i className="fa fa-calendar"></i>
                </InputGroupText>
              </InputGroupAddon>
              <DateRangePicker
                startDate={this.state.searchPayload.fromDate}
                startDatePlaceholderText="Từ ngày"
                startDateId="fromDate"
                endDate={this.state.searchPayload.toDate}
                endDatePlaceholderText="Đến ngày"
                endDateId="toDate"
                onDatesChange={({ startDate, endDate }) =>
                  this.onHandleDateChange(startDate, endDate)
                }
                focusedInput={this.state.focusedInput}
                onFocusChange={(focusedInput) =>
                  this.setState({ focusedInput })
                }
                isOutsideRange={(day) => false}
                displayFormat="DD/MM/YYYY"
                enableOutsideDays
                minimumNights={0}
                showClearDates
              />
            </InputGroup>
          </Col>
        </Row>
      </div>
    );
  }

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className="header-table-actions-and-paging">
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.onChangePage(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.onChangePage(page, pageSize)}
              {...this.props.pritateState?.fillUpFuelManagement?.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  renderHeaderTable() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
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

  onChangePageSize = (value) => {
    this.setState({ pageSize: value });
    this.getDataPerPage(1, value);
  };

  mapData(dataSources, pageSize) {
    return dataSources.map((item, i) => {
      return {
        index: pageSize
          ? i + 1 + (this.state.currentPage - 1) * pageSize
          : i + 1,
        ...item,
        licensePlateTxt:
          item.TractorTrailer === undefined || item.TractorTrailer === null
            ? ""
            : item.TractorTrailer.PrePlateNo +
              "-" +
              item.TractorTrailer.PlateNo,
        // EffectiveDate: formmatDateToDDMMYYYYY(item.FuelingDate.slice(0, 10)),
        EffectiveDate: formatDateTime(item.FuelingDate),
        // customerTxt:
        //   item.CustomerId === undefined || item.CustomerId === null
        //     ? ""
        //     : item.Customer.CustomerName,
        // contCategoryTxt:
        //   item.ContCategoryId === undefined ||
        //     item.ContCategoryId === null
        //     ? ""
        //     : item.ContCategory.Abbr,
        // routeTxt:
        //   item.RouteId === undefined || item.RouteId === null
        //     ? ""
        //     : item.Route.RouteName,
        IsOuterCar:
          item.IsOuterCar === false
            ? "Xe trong"
            : item.IsOuterCar === true
              ? "Xe ngoài"
              : null,
        IsOuter:
          item.IsOuter === false
            ? "Dầu trong"
            : item.IsOuter === true
              ? "Dầu ngoài"
              : null,
        Customer: item?.Provider?.CustomerName,
        actions: this.renderActions(item),
        OilPlantNum: item.OilPlantNum ? formatedNumber(item.OilPlantNum) : null,
        OilMoney: item.OilMoney ? fommatCurrency(item.OilMoney) : 0,
        OilPrice: item.OilPrice ? fommatCurrency(item.OilPrice) : 0,
        FuelAmount: item.FuelAmount ? fommatCurrency(item.FuelAmount) : 0,
        TransportCompany:
          item.TractorTrailer?.TransportCompany?.CustomerName ?? "",
        CustomerName: item?.TruckingPlan?.CustomerInfo?.CustomerName ?? "",
        SerialNo: getContainerSerialNo(item?.TruckingPlan),
        ConfirmedDateByDriver: formmatDateToDDMMYYYYY(
          item.ConfirmedDateByDriver,
        ),
        TruckingDate: item?.TruckingPlan?.TruckingDate
          ? moment(item.TruckingPlan.TruckingDate).format("DD/MM/YYYY")
          : null,
        DepartureDate: item?.TruckingPlan?.DepartureDate
          ? moment(item.TruckingPlan.DepartureDate).format("DD/MM/YYYY")
          : null,
        GoodsTakingDate: item?.TruckingPlan?.GoodsTakingDate
          ? moment(item.TruckingPlan.GoodsTakingDate).format("DD/MM/YYYY")
          : null,
      };
    });
  }
  formatRow = () => [
    {
      condition: (item, index) => {
        return item?.IsPrinted;
      },
      style: {
        backgroundColor: PRINT_STANDARD_OIL_SUCCESS,
        fontWeight: 500,
      },
    },
    {
      condition: (item, index) => {
        return item?.TruckingPlan?.IsSupplied;
      },
      style: {
        backgroundColor: "#70e838",
        fontWeight: 500,
      },
    },
  ];

  onSearchWithParam = (v) => {
    console.log("🚀 ~ FillUpFuelManagement ~ v:", v);
    this.setState(
      {
        searchPayload: {
          ...this.state.searchPayload,
          plateNo: v?.licensePlateTxt ?? null,
          Provider: v?.Customer ?? null,
          IsOuter: getValue(v?.IsOuter),
          IsOuterCar: getValue(v?.IsOuterCar),
          Description: v?.Description ?? null,
          BillCode: v?.BillCode ?? null,
          EffectiveDate: v?.EffectiveDate ?? null,
          TransportCompany: getValue(v?.TransportCompany),
        },
      },
      () => {
        this.onClickSearch();
      },
    );
  };

  renderTableData() {
    const { pageSize } = this.state;
    return (
      <React.Fragment>
        {this.renderEquipmentInterchangeReceipt()}
        <CustomizeTable
          id={`${SCREEN_NAME.FILL_UP_FUEL_MANAGEMENT.key}TableData`}
          hover
          bordered
          keepPositionWhenChangeData
          striped
          responsive
          loading={this.state.isLoading}
          className={styleWithScrollTable("max-content-carmanage")}
          //   ref={this.table}
          dataSource={this.mapData(this.state.dataSources, pageSize)}
          pageSize={this.state.pageSize}
          column={this.props.displayColumns}
          pagination={{
            ...this.state.pagination,
            onChangePageSize: this.onChangePageSize,
            customizable: true,
          }}
          defaultFilters={this.state.defaultFilter}
          summaryBy={{
            label: "Tổng",
            aggregations: [
              "OilPrice",
              "FuelAmount",
              "OilPlantNum",
              "OilMoney",
            ].map((field) => ({
              index: field,
              func: "sum",
            })),
          }}
          filterBy={{
            TransportCompany: {
              options: normalizeToOptions(
                this.props?.transportCustomer,
                "CustomerName",
              ),
              isNotMulti: true,
            },
            licensePlateTxt: "input",
            IsOuter: {
              options: [
                { label: "Dầu trong", value: false },
                { label: "Dầu ngoài", value: true },
              ],
              isNotMulti: true,
            },
            EffectiveDate: "date",
            Customer: "input",
            BillCode: "input",
            IsOuterCar: {
              options: [
                { label: "Xe trong", value: false },
                { label: "Xe ngoài", value: true },
              ],
              isNotMulti: true,
            },
            Description: "input",
            onSearch: this.onSearchWithParam,
          }}
          formatRow={this.formatRow()}
          allowSelection
          columnsFixed={2}
        />
        {/* )} */}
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
  renderSummary() {
    return (
      this.state.summary &&
      this.props.pritateState?.isSearch && (
        <Fragment>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div>
              <h4>Tổng dầu đổ trong: {this.state.summary.InternalOil} lít</h4>
            </div>
            <div>
              <h4>Tổng dầu đổ ngoài: {this.state.summary.ExternalOil} lít</h4>
            </div>
          </div>
        </Fragment>
      )
    );
  }

  render() {
    return (
      <div>
        <OverlayWrapper
          active={this.props.loading || this.state.isLoadingPromise}
        >
          {this.renderAlert()}
          <Row>
            <Col>
              <Card className={styleWithCard()}>
                <CardHeader>{this.renderExportFile()}</CardHeader>

                <CardBody>
                  {/* setup */}
                  {this.renderSetupDialog()}

                  {this.renderSearchAddForm()}
                  {this.renderSummary()}
                  {this.renderHeaderTable()}
                  {this.renderTableData()}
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

function getVehicleOptions(originalVehicles) {
  const vehicleOptions = normalizeToOptions(originalVehicles, (item) =>
    combinePlateNo(item),
  );
  return vehicleOptions;
}

const mapStateToProps = (state) => ({
  ...state,
  fuelingImages: state.fillUpFuelManagementStore.fuelingImages,
  fuelingImagesLoading: state.fillUpFuelManagementStore.fuelingImagesLoading,
  loading: state.fillUpFuelManagementStore.isLoading,
  pritateState: state.fillUpFuelManagementStore,
  vehicleInfoState: state.vehicleInfoStore,
  displayColumns: state.setupDialogStore.displayColumns,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
  dataItems: state.settingInfoStore.dataItems,
  options: {
    customers: normalizeToOptions(
      state.customerStore?.allCustomersByType?.data ?? [],
      "CustomerName",
    ),
    vehicles: getVehicleOptions(state.vehicleInfoStore?.allData?.data ?? []),
  },
  transportCustomer: state.transportCompanyStore.transportCompany.data,
});

const mapDispatchToProps = (dispatch) => {
  return {
    exportExcel: (data) => dispatch(exportExcel(data)),
    getImagesFueling: (data) => dispatch(getImagesFueling(data)),
    getAllVehicles: () => dispatch(actionGetAllVehicles()),
    searchFillUpFuelManagementPerPage: (payload) =>
      dispatch(actionSearchFillUpFuelManagementPerPage(payload)),
    getSummaryFillUpFuelManagementByID: (id, fromDate, toDate) =>
      dispatch(actionGetSummaryFillUpFuelManagementByID(id, fromDate, toDate)),
    clearSummaryFillUpFuelManagementByID: () =>
      dispatch(actionClearSummaryFillUpFuelManagementByID()),

    getFillUpFuelManagementPerPage: (pageNo, pageSize) =>
      dispatch(actionGetFillUpFuelManagementPerPage(pageNo, pageSize)),
    deleteFillUpFuelManagement: (id, payload) =>
      dispatch(actionDeleteFillUpFuelManagement(id, payload)),
    updateFillUpFuelManagement: (payload) =>
      dispatch(actionUpdateFillUpFuelManagement(payload)),
    createFillUpFuelManagement: (payload) =>
      dispatch(actionCreateFillUpFuelManagement(payload)),
    actionupdateIsPrinted: (payload) =>
      dispatch(actionupdateIsPrinted(payload)),

    getSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    getAllCustomers: (payload) =>
      dispatch(actionGetAllCustomersByType(payload)),
    getTransportCustomer: () => dispatch(actionGetTransportCustomer()),
  };
};

// export default connect(
//   mapStateToProps,
//   mapDispatchToProps
// )(FillUpFuelManagement);

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(FillUpFuelManagement);
