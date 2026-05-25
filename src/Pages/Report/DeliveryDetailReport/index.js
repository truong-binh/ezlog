import React from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import Select, { createFilter } from "react-select";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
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
  actionGetDriverByTransportCompany,
  actionSearchDriverPlanPerPage,
  actionSearchDriverPlanPerPageAll,
  exportExcel,
  getConsignmentByDay,
  getSettingInfoByGroupId,
  updateShowAlert,
} from "actions";
import {
  getConsimentCodeDeliveryDetailReport,
  getDeliveryDetailDate,
  getDeliveryDetailDateAlls,
} from "actions/report/deliveryDetailReport";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import {
  decodeColumnsTree,
  extractDisplayColumnInfo,
} from "commons/columnTreeUtils";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { getRouteNameIsLoadUtils } from "commons/routesUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  caculatorTotalColumns,
  combinePlateNo,
  composeDriverName,
  createTableDocToPdfCustomer,
  detectPointsOnRoutes,
  formatDateToDDMMYYHHmm,
  formmatDateToDDMMYYYYY,
  mapAddressNameWithPointType,
  renderHeaderReportPrint,
} from "commons/utils.js";
import { fommatCurrency } from "commons/ValidateEditable";
import {
  IS_DELIVERY_POINT,
  IS_PACKING_POINT,
  IS_PRIMARY_COMPANY,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import {
  styleWithCard,
  styleWithScrollTable,
  styleWithScrollTableV2,
} from "const/styleConstant";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { parse } from "date-fns/esm";
import { dataImg } from "file/logo-image";
import _ from "lodash";
import moment from "moment";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import CustomAlert from "views/CustomAlert";
import SetupDialog from "views/SetupDialog/index.js";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import {
  TITLE_COLUMNS_IS_CONT_TYPE,
  TITLE_COLUMNS_IS_NOT_CONT_TYPE,
} from "./column";
import { downloadExcel } from "./exportUtils.js";
import {
  convertDataDeliveryIsCont,
  createTableDataDataSet,
  extractContNo,
  feeRowGroup,
  getDebitNote,
  GOOD_TYPE_IS_CONT,
  GOOD_TYPE_IS_NOT_CONT,
  styleExportFile,
} from "./utils";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./style.css";
import { FilePdfOutlined, PrinterOutlined, SettingOutlined } from '@ant-design/icons';
import { Tooltip } from "antd";
pdfMake.vfs = pdfFonts;
const TITLE_TOTAL_ROW_DELIVERY_IS_CONT = "Tổng hàng theo điểm";
const fieldsToCalculatorTotalTypeIsNotCont = [
  "ReceiveWeight",
  "DeliveryWeight",
  "Diff",
];
const DELIVERY_DETAIL_TAB = 0;
const DELIVERY_TIMELINE_TAB = 1;
const TAB_INFO = [
  {
    activeTab: DELIVERY_DETAIL_TAB,
    screenTitle: "Báo cáo chi tiết giao hàng",
  },
  {
    activeTab: DELIVERY_TIMELINE_TAB,
    screenTitle: "Báo cáo giao nhận hàng",
  },
];
const CustomizeTable = React.lazy(
  () => import("../../../views/CustomizeTable/CustomizeTable"),
);

class DeliveryDetailReport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      ...TAB_INFO[DELIVERY_DETAIL_TAB],
      renderAlert: false,
      listPerPage: [],
      searchValue: "",
      showSearch: true,
      month: moment().format("YYYY-MM"),
      startDate: moment().startOf("month"),
      endDate: moment(),
      idParams: "",
      isShowModal: false,
      modalStatus: "create",
      modalData: [],
      isShowModalSetup: false,
      dataSource: [],
      active: 0,
      columnsTable: TITLE_COLUMNS_IS_CONT_TYPE,
      truckingType: "",
      consignmentCode: "",
      renderTableType: "",
      screenName: "DeliveryTimeLineReport",
      searchValues: {},
      ListContCategoryByConsignment: [],
    };
    this.table = React.createRef();
  }

  componentDidMount() {
    this.resetDataResponse();
    this.props.getSettingInfoByGroupId(2);
    this.setState({ columnsTable: [], renderTableType: "" });
    this.props.fetchSetupDialogColumns(this.state.screenName);
    this.props.getDriverByTransportCompany(IS_PRIMARY_COMPANY);
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.deliveryData != nextProps.deliveryData) {
      if (this.props.isCloseModal) {
        this.handleCloseModal();
      }
      const GoodsCategoryName = nextProps.deliveryData.length
        ? nextProps.deliveryData[0].GoodsCategoryName
        : "";
      const TruckingPlans = nextProps.deliveryData.length
        ? nextProps.deliveryData.reduce(
            (arr, item) => [...arr, ...item.TruckingPlans],
            [],
          )
        : [];
      const ConsignmentContainers = TruckingPlans.length
        ? TruckingPlans.reduce(
            (arr, item) => [...arr, ...item.ConsignmentContainers],
            [],
          )
        : [];
      const ContCategory = ConsignmentContainers.length
        ? ConsignmentContainers.reduce(
            (arr, item) =>
              item.ContCategory ? [...arr, item.ContCategory] : arr,
            [],
          )
        : [];
      let ContCategoryShort = [];
      ContCategory.forEach((item) => {
        const index = ContCategoryShort.findIndex(
          (cont) => cont.Id === item.Id,
        );
        if (index === -1) {
          ContCategoryShort.push({ ...item, Quantity: 1 });
        } else {
          ContCategoryShort[index].Quantity =
            ContCategoryShort[index].Quantity || 0 + 1;
        }
      });
      this.setState({
        ListContCategoryByConsignment: ContCategoryShort,
        GoodsCategoryName: GoodsCategoryName,
        deliveryData: nextProps.deliveryData,
      });
    }
    if (!this.state.renderTableType) {
      this.setState({
        deliveryData: [],
      });
    }
  }

  resetDataResponse() {
    const fromDate = this.state.startDate
      ? moment(this.state.startDate).format("yyyy-MM-DD")
      : "";
    const toDate = this.state.endDate
      ? moment(this.state.endDate).format("yyyy-MM-DD")
      : "";
    this.props.getConsignmentByDay(fromDate, toDate);
    // this.props.getDeliveryDetailDate(0, selectMonth);
  }

  onClickSetup = () => {
    this.setState({
      isShowModalSetup: !this.state.isShowModalSetup,
    });
  };

  onClickEdit(item) {
    this.setState({
      modalData: item,
      isShowModal: true,
      modalStatus: "edit",
    });
  }

  handleOpenModal(status, modalData) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalData: modalData,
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

  handleSearch = (pageNo = 1) => {
    if (
      this.state.activeTab === DELIVERY_DETAIL_TAB &&
      this.state.searchValue
    ) {
      const { truckingType } = this.state;
      let idParams = this?.state?.searchValue?.value ?? "";
      this.setState({ idParams: idParams });
      const startOfMonth = moment().startOf("month").format("yyyy-MM-DD");
      const today = moment().format("yyyy-MM-DD");
      const params = {
        fromDate: this.state.startDate
          ? moment(this.state.startDate).format("yyyy-MM-DD")
          : startOfMonth,
        toDate: this.state.endDate
          ? moment(this.state.endDate).format("yyyy-MM-DD")
          : today,
      };
      this.setState(
        {
          startDate: moment(params.fromDate, "yyyy-MM-DD"),
          endDate: moment(params.toDate, "yyyy-MM-DD"),
        },
        () => {
          this.resetDataResponse();
        },
      );

      if (!idParams) return;
      this.props.getDeliveryDetailDate(idParams, params);
      this.setColumnsTableHeader(truckingType);
    } else if (this.state.activeTab === DELIVERY_TIMELINE_TAB) {
      // do st
      //date?fromDate=2022-05-13&toDate=2022-05-13&modeDate=0&Page=1&PageSize=100
      const pageSize = import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE;
      const searchPayload = {
        ...this.state.searchValues,
        fromDate: this.state.startDate
          ? this.state.startDate.format("YYYY-MM-DD")
          : null,
        toDate: this.state.endDate
          ? this.state.endDate.format("YYYY-MM-DD")
          : null,
        modeDate: 2,
      };
      this.props.searchDriverPlanPerPage(searchPayload, pageNo, pageSize);
    }
  };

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

  exportExcel = async () => {
    const { activeTab } = this.state;

    if (activeTab === DELIVERY_TIMELINE_TAB) {
      // downloadExcel(
      //   `${this.state.screenName}TableData`,
      //   `Báo cáo giao nhận hàng.xlsx`,
      //   'Data',
      //   this.props.displayColumns,
      //   `BÁO CÁO GIAO NHẬN HÀNG`,
      //   this.props.dataItems
      // );

      try {
        this.setState({ disableExcel: true });
        const pageNo = 1;
        const pageSize = import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE;
        const params = {
          ...this.state.searchValues,
          fromDate: this.state.startDate
            ? this.state.startDate.format("YYYY-MM-DD")
            : null,
          toDate: this.state.endDate
            ? this.state.endDate.format("YYYY-MM-DD")
            : null,
          modeDate: 2,
          pageNo,
          pageSize: parseInt(pageSize),
        };
        // searchDriverPlanPerPage func

        const resultsAll = await GetAllDataDowload(
          params,
          this.props?.searchDriverPlanPerPageAll,
        );
        this.props.exportExcel({
          data: this.mapData(resultsAll),
          displayColumnInfos: this.props.displayColumns,
          sheetName: `Báo cáo giao nhận hàng`,
          title: `Báo cáo giao nhận hàng`,
          companyInfo: this.props.dataItems,
          // formulas: aggregations
        });
        this.setState({ disableExcel: false });
      } catch (error) {
        console.log(error);
      }
    } else {
      const month = moment(this.state.month).format("MM.YYYY");
      const Cont = this.state?.ListContCategoryByConsignment?.reduce(
        (string, item) => string + item.Quantity + "x" + item.Abbr,
        "",
      );
      downloadExcel(
        `deliveryIsCont`,
        `Báo cáo chi tiết vận chuyển ${this.state.consignmentCode} ${moment().format("YYYY-MM")}.xlsx`,
        "Data",
        this.getColumnsRenderFile(this.state.truckingType),
        `BẢNG KÊ CHI TIẾT GIAO HÀNG THÁNG ${month}`,
        this.props.dataItems,
        false,
        getDebitNote(this.state),
        `${this.state.consignmentCode}_ ${this.state.GoodsCategoryName || ""}_ ${Cont}_ ${
          this.state.BillBookingNo || ""
        }`,
      );

      //   let idParams = this?.state?.searchValue?.value ?? '';
      //   // this.setState({ idParams: idParams });
      //   const startOfMonth = moment().startOf('month').format('yyyy-MM-DD');
      //   const today = moment().format('yyyy-MM-DD');
      //   const params = {
      //     idParams,
      //     fromDate: this.state.startDate ? moment(this.state.startDate).format('yyyy-MM-DD') : startOfMonth,
      //     toDate: this.state.endDate ? moment(this.state.endDate).format('yyyy-MM-DD') : today
      //   };
      //   //getDeliveryDetailDate func
      //   const resultsAll = GetAllDataDowload(params, this.props?.getDeliveryDetailDateAlls).then((res) => {
      //     exportExcel({
      //       data: this.mapData(res),
      //       displayColumnInfos: this.getColumnsRenderFile(this.state.truckingType),
      //       sheetName: `Báo cáo chi tiết vận chuyển ${this.state.consignmentCode} ${moment().format('YYYY-MM')}`,
      //       title: `Báo cáo chi tiết vận chuyển ${this.state.consignmentCode} ${moment().format('YYYY-MM')}`,
      //       companyInfo: this.props.dataItems
      //       // formulas: aggregations
      //     }).then(() => {
      //       this.setState({ disableExcel: false });
      //     });
      //   });
    }
  };

  onClickPrintPdf() {
    const { activeTab } = this.state;
    let docDefinition = null;
    if (activeTab === DELIVERY_TIMELINE_TAB) {
      docDefinition = this.createDocDefinitionDeliveryTimeReport();
    } else {
      docDefinition = this.createDocDefinition();
    }

    pdfMake.createPdf(docDefinition).print();
  }

  onClickDownloadPdf() {
    const { activeTab } = this.state;
    let docDefinition = null;
    let titleReportExport = null;
    if (activeTab === DELIVERY_TIMELINE_TAB) {
      docDefinition = this.createDocDefinitionDeliveryTimeReport();
      titleReportExport = "Báo cáo giao nhận hàng.pdf";
    } else {
      docDefinition = this.createDocDefinition();
      let date = new Date();
      titleReportExport = `Báo cáo chi tiết vận chuyển_${this.state.consignmentCode}_ ${
        parseInt(date.getDate()) < 10 ? "0" + date.getDate() : date.getDate()
      }${
        parseInt(date.getMonth() + 1) < 10
          ? "0" + parseInt(date.getMonth() + 1) + ""
          : date.getMonth() + 1
      }${date.getFullYear()}.pdf`;
    }
    pdfMake.createPdf(docDefinition).download(titleReportExport);
  }

  onTextSearchChange(value) {
    const truckingType = value.truckingTypeId;
    this.setState({
      searchValue: value,
      truckingType: truckingType,
      consignmentCode: value.label,
      BillBookingNo: value.BillBookingNo,
      DemurrageDeadline: value.DemurrageDeadline,
      StorageDeadline: value.StorageDeadline,
    });
  }

  onHandleDateChange(startDate, endDate) {
    this.setState(
      {
        startDate: startDate,
        endDate: endDate,
      },
      () => {
        this.handleSearch();
      },
    );
    this.resetDataResponse();
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName="DeliveryTimeLineReport"
          handleCloseModal={() => this.handleCloseModalSetup()}
        />
      </div>
    );
  }

  checkEnableBtnPrintExport() {
    const { deliveryData, activeTab } = this.state;
    if (activeTab === DELIVERY_TIMELINE_TAB) {
      return true;
    } else {
      const enableBtn = deliveryData && deliveryData.length > 0;
      return enableBtn;
    }
  }

  renderExportFile() {
    const enableBtn = this.checkEnableBtnPrintExport();
    return (
      <div>
        <Row>
          <Col md="5" xs="5">
            <HeaderCardTitleAndZoom title="Báo cáo chi tiết giao hàng" />
          </Col>
          <Col md="7" xs="7">
            <div className="d-flex" style={{ float: "right" }}>
              <CustomBtn
                disabled={this.state.disableExcel || !enableBtn}
                onHandleClick={() => {
                  this.exportExcel();
                }}
              />

              <Button
                className="second-btn"
                onClick={(event) => this.onClickDownloadPdf()}
                disabled={!enableBtn}
              >
                <FilePdfOutlined style={{ color: 'red'}}/>
              </Button>
              <Tooltip title="In">
                <Button
                  className="second-btn"
                  onClick={(event) => this.onClickPrintPdf()}
                  disabled={!enableBtn}
                >
                  <PrinterOutlined/>
                </Button>
              </Tooltip>
              <Tooltip title="Cài đặt">
                <Button
                  className="second-btn"
                  disabled={this.props.loading}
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

  createPdfColumnsDataSet(displayColumnsHierachy) {
    return displayColumnsHierachy.map((displayColumns) => {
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
          style: "header_table",
          ...span,
        };
      });
    });
  }

  getColumnsRenderFile(type) {
    switch (type) {
      case GOOD_TYPE_IS_CONT:
        return TITLE_COLUMNS_IS_CONT_TYPE;
      case GOOD_TYPE_IS_NOT_CONT:
        return TITLE_COLUMNS_IS_NOT_CONT_TYPE;
      default:
        return [];
    }
  }

  createDataToExportFilePdf = () => {
    const { deliveryData } = this.state;
    const dataResponses = convertDataDeliveryIsCont(deliveryData);
    let resultData = [];
    const columnsRender = this.getColumnsRenderFile(this.state.truckingType);
    const columnDisplayColumns = extractDisplayColumnInfo(columnsRender);
    dataResponses.forEach((el, index) => {
      const totalResultColumnsTypeIsCont = caculatorTotalColumns(
        el.field,
        "Quantity",
      );
      const totalResultColumnsTypeIsNotCont = this.caculatorTotalArray(
        el.field,
        fieldsToCalculatorTotalTypeIsNotCont,
      );
      const dataTheFirst = dataResponses[0].field ? dataResponses[0].field : [];
      const dataSet = createTableDataDataSet(
        el.field,
        columnDisplayColumns,
        this.state.truckingType,
        index,
        dataTheFirst,
      );
      let totalRow = [];
      if (this.state.truckingType === GOOD_TYPE_IS_CONT) {
        totalRow = feeRowGroup("Tổng hàng theo điểm", 8, [
          totalResultColumnsTypeIsCont,
        ]);
        resultData = [...resultData, ...dataSet, totalRow];
      } else {
        // totalRow = feeRowGroup(el.field[0].Address, 6, totalResultColumnsTypeIsNotCont);
        resultData = [...resultData, ...dataSet];
      }
    });
    return resultData;
  };

  createRowTotalFollowByPoint = (title, colSpan, totals) => {
    const totalRow = feeRowGroup(title, colSpan, totals);
    return totalRow;
  };

  // TODO: print pdf doc for delivery time report
  createDocDefinitionDeliveryTimeReport() {
    const defaultStyle = {
      th: {
        bold: true,
        fillColor: "#EEEEEE",
        color: "black",
        background: "#EEEEEE",
      },
      table: { fontSize: 10 },
      "row-header": {
        bold: true,
        fillColor: "#EEEEEE",
        color: "black",
        background: "#EEEEEE",
      },
      PageType: { pageSize: "A3", pageOrientation: "landscape" },
    };
    const table = createTableDocToPdfCustomer(
      `${this.state.screenName}TableData`,
      defaultStyle,
    );
    const docDefinition = {
      pageSize: this.props?.settingPdf?.paperSize || "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        { text: "BÁO CÁO GIAO NHẬN HÀNG", style: "header" },
        { text: "", margin: [0, 0, 0, 15] },
        table,
        {
          text: ".........., ngày ..... tháng ..... năm 20.....",
          style: "author",
        },
      ],
      styles: {
        title: {
          fontSize: 18,
          bold: true,
          margin: [100, 0, 0, 5],
          alignment: "left",
        },
        subtitle: {
          fontSize: 14,
          bold: false,
          alignment: "center",
        },
        header: {
          fontSize: 15,
          bold: true,
          margin: [0, 50, 5, 10],
          alignment: "center",
        },
        subheader: {
          fontSize: 14,
          bold: true,
          margin: [100, 0, 0, 5],
          alignment: "left",
        },
        tableExample: {
          margin: [0, 0, 0, 5],
          // fontSize: 9
        },
        author: {
          italics: true,
          alignment: "right",
        },
      },
    };
    // console.log('docDefinition', docDefinition);
    return docDefinition;
  }

  // TODO: print pdf doc
  createDocDefinition() {
    let { dataItems } = this.props;
    let { deliveryData } = this.state;
    const { truckingType } = this.state;
    const columsHeaderByType = this.getColumnsRenderFile(truckingType);
    const displayColumnsHierachy = decodeColumnsTree(columsHeaderByType);
    const columns = this.createPdfColumnsDataSet(displayColumnsHierachy);
    const resultData = this.createDataToExportFilePdf();
    const dataResponses = convertDataDeliveryIsCont(deliveryData);
    const dataTheFirst = dataResponses[0].field ? dataResponses[0].field : [];

    const totalResult =
      dataTheFirst.length > 0 ? dataTheFirst[0].TotalQuantityDelivery : 0;
    const quantityNeedDelivery =
      dataTheFirst && dataTheFirst[0]
        ? dataTheFirst[0].QuantityNeedDelivery
        : 0;
    const diffQuantity = quantityNeedDelivery - totalResult;

    //TODO: tinh tong cho hang cont
    const totalRowDelivery = this.createRowTotalFollowByPoint(
      "Tổng hàng đã giao",
      8,
      [fommatCurrency(totalResult)],
    );
    const totalRowWillDelivery = this.createRowTotalFollowByPoint(
      "Tổng hàng cần giao",
      8,
      [fommatCurrency(quantityNeedDelivery)],
    );
    const totalRowDiff = this.createRowTotalFollowByPoint("Còn lại", 8, [
      fommatCurrency(diffQuantity),
    ]);

    //TODO: tinh tong cho hang roi
    const totalRowDeliveryTypeIsNotCont = this.createRowTotalFollowByPoint(
      "Tổng hàng đã giao",
      9,
      [fommatCurrency(totalResult)],
    );
    const totalRowWillDeliveryTypeIsNotCont = this.createRowTotalFollowByPoint(
      "Tổng hàng cần giao",
      9,
      [fommatCurrency(quantityNeedDelivery)],
    );
    const totalRowDiffTypeIsNotCont = this.createRowTotalFollowByPoint(
      "Còn lại",
      9,
      [fommatCurrency(diffQuantity)],
    );
    const dataDeliveryTypeIsCont = [
      ...columns,
      ...resultData,
      totalRowDelivery,
      totalRowWillDelivery,
      totalRowDiff,
    ];
    const dataDeliveryTypeIsNotCont = [
      ...columns,
      ...resultData,
      totalRowDeliveryTypeIsNotCont,
      totalRowWillDeliveryTypeIsNotCont,
      totalRowDiffTypeIsNotCont,
    ];
    const widthsTableTypeIsCont = [
      30,
      "*",
      "*",
      "*",
      "*",
      "*",
      "*",
      "*",
      50,
      "*",
    ];
    const widthsTableTypeIsNotCont = [
      30,
      30,
      "*",
      60,
      60,
      60,
      40,
      70,
      70,
      70,
      "*",
    ];
    const widthsTable =
      truckingType === GOOD_TYPE_IS_CONT
        ? widthsTableTypeIsCont
        : widthsTableTypeIsNotCont;

    const dataRenderFile =
      truckingType === GOOD_TYPE_IS_CONT
        ? dataDeliveryTypeIsCont
        : dataDeliveryTypeIsNotCont;
    const Cont = this.state.ListContCategoryByConsignment?.reduce(
      (string, item) => string + item.Quantity + "x" + item.Abbr,
      "",
    );
    const month = moment(this.state.month).format("MM.YYYY");
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        { text: `BẢNG KÊ CHI TIẾT GIAO HÀNG THÁNG ${month}`, style: "header" },
        {
          text: `${this.state.consignmentCode}_ ${this.state.GoodsCategoryName || ""}_ ${Cont}_ ${
            this.state.BillBookingNo || ""
          }`,
          style: "subtitle",
        },
        // {
        //   text: `${this.state.month}`,
        //   alignment: 'center',
        //   margin: [0, 0, 0, 5],
        //   italics: true
        // },
        {
          text: `Hạn lưu cont: ${this.state.DemurrageDeadline || ""}`,
          alignment: "left",
          margin: [0, 0, 0, 5],
        },
        {
          text: `Hạn lưu bãi: ${this.state.StorageDeadline || ""}`,
          alignment: "left",
          margin: [0, 0, 0, 5],
        },
        {
          style: "tableExample",
          table: {
            widths: widthsTable,
            body: dataRenderFile,
          },
        },
        {
          text: ".........., ngày ..... tháng ..... năm 20.....",
          style: "author",
        },
        { text: "Người lập phiếu", style: "author" },
      ],
      styles: styleExportFile,
      defaultStyle: {},
    };
    return docDefinition;
  }

  renderSearchAddForm() {
    const { consignmentByDay } = this.props;
    const { activeTab } = this.state;
    const consignmentsRender = consignmentByDay
      ? consignmentByDay.map((item) => {
          return {
            label: `${item.ConsignmentCode}`,
            value: item.Id,
            truckingTypeId: item.TruckingTypeId,
          };
        })
      : [];

    return (
      <Row className="pb-3">
        {activeTab !== DELIVERY_TIMELINE_TAB && (
          <Col lg={4} md={4} sm={12}>
            <Select
              placeholder={"Tìm kiếm theo mã lô"}
              value={this.state.searchValue}
              onChange={(values) => this.onTextSearchChange(values)}
              options={consignmentsRender}
              onBlur={() => this.handleSearch()}
              filterOption={createFilter({ ignoreAccents: false })}
              // isMulti
            />
          </Col>
        )}
        <Col lg={8} md={8} sm={12}>
          <InputGroup>
            <InputGroupAddon addonType="prepend">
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
              onFocusChange={(focusedInput) => this.setState({ focusedInput })}
              isOutsideRange={(day) => false}
              displayFormat="DD/MM/YYYY"
              enableOutsideDays
              showClearDates
              minimumNights={0}
            />
          </InputGroup>
        </Col>
      </Row>
    );
  }

  // TODO: set columns data header table
  setColumnsTableHeader = (idx) => {
    const deliveryType =
      idx === GOOD_TYPE_IS_CONT
        ? TITLE_COLUMNS_IS_CONT_TYPE
        : TITLE_COLUMNS_IS_NOT_CONT_TYPE;
    this.setState({ columnsTable: deliveryType, renderTableType: idx });
    // this.refetchAccountingRepairList(1, this.props.pagination.pageSize, settlementStatusId, idx);
  };

  //   renderTableDataByType() {
  //     return (
  //       <React.Fragment>
  //         <CTabs activeTab={this.state.active} onActiveTabChange={(idx) => this.setActive(idx)}>
  //           <CNav variant="tabs">
  //             <CNavItem>
  //               <CNavLink>Hàng Cont</CNavLink>
  //             </CNavItem>
  //             <CNavItem>
  //               <CNavLink>Hàng rời</CNavLink>
  //             </CNavItem>
  //           </CNav>
  //           <CTabContent>
  //             <CTabPane>{this.renderTable()}</CTabPane>
  //             <CTabPane>{this.renderTable()}</CTabPane>
  //           </CTabContent>
  //         </CTabs>
  //       </React.Fragment>
  //     );
  //   }

  extractColumnsHeaderTable = (columns) => {
    let subColumnsHeader = this.getSubHeaderColumns(columns);
    const hasChild = columns.some((column) => {
      return column.SysSettingGrids;
    });
    const columnsMerged = [columns, subColumnsHeader];
    const columnsRender = hasChild ? columnsMerged : [[...columns]];
    return this.mapTitleColumnsTable(columnsRender);
  };

  mapTitleColumnsTable = (columns) => {
    return (
      <React.Fragment>
        {columns.map((row, rowIndex) => {
          return (
            <tr key={rowIndex} className="text-center">
              {row.map((el, index) => {
                return (
                  <th
                    className="align-middle"
                    key={index}
                    colSpan={el?.colSpan ?? null}
                    rowSpan={el?.rowSpan ?? null}
                  >
                    {el.label}
                  </th>
                );
              })}
            </tr>
          );
        })}
      </React.Fragment>
    );
  };

  getSubHeaderColumns = (columns) => {
    if (columns && columns.length === 0) return [];
    let subColumns = [];
    columns.forEach((item) => {
      if (item.SysSettingGrids) {
        subColumns.push(...item.SysSettingGrids);
      }
    });

    return subColumns;
  };

  renderTitleColumnsTable() {
    const { columnsTable } = this.state;
    return <thead>{this.extractColumnsHeaderTable(columnsTable)}</thead>;
  }

  caculatorTotalArray = (array, keyCaculatorTotals) => {
    let totalArray = [];
    if (keyCaculatorTotals && keyCaculatorTotals.length > 0) {
      keyCaculatorTotals.forEach((item) => {
        const totalResultColumns = caculatorTotalColumns(array, item);
        totalArray.push(fommatCurrency(totalResultColumns));
      });
    }
    return totalArray;
  };

  renderTotalRow = (title, colSpan, array, totalValue, keyCaculatorTotals) => {
    let totalArray = this.caculatorTotalArray(array, keyCaculatorTotals);
    const renderManyColumnsTotal = () => {
      if (totalValue === null) {
        return keyCaculatorTotals.map((el, i) => {
          const totalResult = totalArray[i];
          return (
            <td key={i} className="total-result">
              {totalResult}
            </td>
          );
        });
      }
    };
    return (
      <React.Fragment>
        <tr>
          <td className="total-title" colSpan={colSpan}>
            {title}
          </td>
          {totalValue ? (
            <td className="total-result">{totalValue}</td>
          ) : (
            renderManyColumnsTotal()
          )}
          <td></td>
        </tr>
      </React.Fragment>
    );
  };

  renderConts(el, index, length) {
    const contNoTheFirst = extractContNo(
      el?.ConsignmentContainers[0]?.ContSerialNo,
    );
    const contNoTheSecond = extractContNo(
      el?.ConsignmentContainers[1]?.ContSerialNo,
    );
    const preContNoTheFirst = contNoTheFirst.preNo;
    const contNoNumberTheFirst = contNoTheFirst.no;
    const preContNoTheSecond = contNoTheSecond.preNo;
    const contNoNumberTheSecond = contNoTheSecond.no;
    const deliveryDate = formmatDateToDDMMYYYYY(
      el.DeliveryDate?.slice(0, 10) ?? null,
    );
    const contCategoryTheFirst =
      el?.ConsignmentContainers[0]?.ContCategory?.Abbr ?? "";
    const contCategoryTheSecond =
      el?.ConsignmentContainers[1]?.ContCategory?.Abbr ?? "";
    const prePlateNo = el?.TractorTrailer?.PrePlateNo ?? "";
    const platNo = el?.TractorTrailer?.PlateNo ?? "";
    return (
      <React.Fragment>
        <tr>
          <th scope="row" rowSpan={length}>
            {index}
          </th>
          <td rowSpan={length}>{deliveryDate}</td>
          <td rowSpan={length}>{el?.ConsignmentCode ?? ""}</td>
          <td rowSpan={length}>{el.Address}</td>
          <td>{preContNoTheFirst}</td>
          <td>{contNoNumberTheFirst}</td>
          <td>{contCategoryTheFirst}</td>
          <td rowSpan={length}>
            {el?.TractorTrailer?.TransportCompany?.PreConsignmentCode ?? ""}
          </td>
          <td rowSpan={length}>{prePlateNo}</td>
          <td rowSpan={length}>{platNo}</td>
          <td rowSpan={length}>{el.Quantity}</td>
          <td rowSpan={length}>{el?.Note ?? ""}</td>
        </tr>
        <tr>
          <td>{preContNoTheSecond}</td>
          <td>{contNoNumberTheSecond}</td>
          <td>{contCategoryTheSecond}</td>
        </tr>
      </React.Fragment>
    );
  }

  renderTableBodyDeliveryTypeIsCont = (dataResponse) => {
    return (
      <React.Fragment>
        {dataResponse.map((el, i) => {
          const contNo = extractContNo(
            el?.ConsignmentContainers[0]?.ContSerialNo,
          );
          const preContNo = contNo.preNo;
          const contNoNumber = contNo.no;
          const deliveryDate = formmatDateToDDMMYYYYY(el.DeliveryDate);
          const contCategory =
            el?.ConsignmentContainers[0]?.ContCategory?.Abbr ?? "";
          const prePlateNo = el?.TractorTrailer?.PrePlateNo ?? "";
          const platNo = el?.TractorTrailer?.PlateNo ?? "";
          const contNums = el.ConsignmentContainers.length;
          return contNums > 1 ? (
            this.renderConts(el, i + 1, contNums)
          ) : (
            <tr key={i}>
              <th scope="row">{i + 1}</th>
              <td>{deliveryDate}</td>
              <td>{el?.ConsignmentCode ?? ""}</td>
              <td>{el.Address}</td>
              <td>{preContNo}</td>
              <td>{contNoNumber}</td>
              <td>{contCategory}</td>
              <td>
                {el?.TractorTrailer?.TransportCompany?.PreConsignmentCode ?? ""}
              </td>
              <td>{prePlateNo}</td>
              <td>{platNo}</td>
              <td>{el.Quantity}</td>
              <td>{el?.Note ?? ""}</td>
            </tr>
          );
        })}
        {this.renderTotalRow(
          TITLE_TOTAL_ROW_DELIVERY_IS_CONT,
          10,
          dataResponse,
          null,
          ["Quantity"],
        )}
      </React.Fragment>
    );
  };

  renderTableBodyDeliveryTypeIsNotCont = (
    dataResponse,
    index,
    dataTheFirst,
  ) => {
    const titleTotalRow =
      dataResponse && dataResponse[0] ? dataResponse[0].Address : "-";
    return (
      <React.Fragment>
        {dataResponse.map((el, i) => {
          const deliveryDate = formmatDateToDDMMYYYYY(el.DeliveryDate);
          // const returnTruckingFeeDate = formmatDateToDDMMYYYYY(el.ReturnTruckingFeeDate);
          const prePlateNo =
            el.TractorTrailer && el.TractorTrailer.PrePlateNo
              ? el.TractorTrailer.PrePlateNo + "-"
              : "";
          const platNo = el?.TractorTrailer?.PlateNo ?? "";
          const tractorTrailer = prePlateNo + "" + platNo;
          const indexNo = index === 0 ? i + 1 : dataTheFirst.length + i + 1;
          return (
            <tr key={i}>
              <th scope="row">{indexNo}</th>
              <td>{deliveryDate}</td>
              {/*<td>{deliveryDate}</td>*/}
              <td>{el?.ConsignmentCode ?? ""}</td>
              <td>{el.Address}</td>
              <td>{el.GoodsCategoryName}</td>
              <td>{tractorTrailer}</td>
              <td>
                {el?.TractorTrailer?.TransportCompany?.PreConsignmentCode ?? ""}
              </td>
              <td>{fommatCurrency(el.ReceiveWeight)}</td>
              <td>{fommatCurrency(el.DeliveryWeight)}</td>
              <td>{fommatCurrency(el.Diff)}</td>
              <td>{el.Note}</td>
            </tr>
          );
        })}
        {/*this.renderTotalRow(titleTotalRow, 6, dataResponse, null, fieldsToCalculatorTotalTypeIsNotCont)*/}
      </React.Fragment>
    );
  };

  renderDataTableDeliveryTypeIsCont() {
    const { deliveryData } = this.props;
    const data = convertDataDeliveryIsCont(deliveryData);
    const dataTheFirst = data[0].field ? data[0].field : [];
    const quantityNeedDelivery =
      dataTheFirst && dataTheFirst[0]
        ? dataTheFirst[0].QuantityNeedDelivery
        : 0;
    const totalQuantityDelivery =
      dataTheFirst && dataTheFirst[0]
        ? dataTheFirst[0].TotalQuantityDelivery
        : 0;
    const diffQuantity = quantityNeedDelivery - totalQuantityDelivery;

    // const data = convertObjectToArrayInObject(EXMAPLE_DATA_TEST_IS_CONT, 'Address');
    return (
      <React.Fragment>
        {data.map((el, i) => {
          return (
            <React.Fragment key={i}>
              {this.renderTableBodyDeliveryTypeIsCont(el.field)}
            </React.Fragment>
          );
        })}
        {this.renderTotalRow(
          "Tổng hàng đã giao",
          10,
          [],
          fommatCurrency(totalQuantityDelivery),
        )}
        {this.renderTotalRow(
          "Tổng hàng cần giao",
          10,
          [],
          fommatCurrency(quantityNeedDelivery),
        )}
        {this.renderTotalRow("Còn lại", 10, [], fommatCurrency(diffQuantity))}
      </React.Fragment>
    );
  }

  renderDataTableDeliveryTypeIsNotCont() {
    // const data = convertObjectToArrayInObject(EXMAPLE_DATA_TEST_IS_NOT_CONT, 'Address');
    const { deliveryData } = this.props;
    const data = convertDataDeliveryIsCont(deliveryData);
    const dataTheFirst = data[0].field ? data[0].field : [];
    const totalQuantityDelivery =
      dataTheFirst && dataTheFirst[0]
        ? dataTheFirst[0].TotalQuantityDelivery
        : 0;
    const quantityNeedDelivery =
      dataTheFirst && dataTheFirst[0]
        ? dataTheFirst[0].QuantityNeedDelivery
        : 0;
    const diffQuantity = quantityNeedDelivery - totalQuantityDelivery;
    return (
      <React.Fragment>
        {data.map((el, i) => {
          return (
            <React.Fragment key={i}>
              {this.renderTableBodyDeliveryTypeIsNotCont(
                el.field,
                i,
                dataTheFirst,
              )}
            </React.Fragment>
          );
        })}
        {this.renderTotalRow(
          "Tổng hàng đã giao",
          9,
          [],
          fommatCurrency(totalQuantityDelivery),
        )}
        {this.renderTotalRow(
          "Tổng hàng cần giao",
          9,
          [],
          fommatCurrency(quantityNeedDelivery),
        )}
        {this.renderTotalRow("Còn lại", 9, [], fommatCurrency(diffQuantity))}
      </React.Fragment>
    );
  }

  renderTableData() {
    const { renderTableType } = this.state;
    const tabIsDevliveryTypeIsCont = renderTableType === GOOD_TYPE_IS_CONT;
    return (
      <tbody>
        {tabIsDevliveryTypeIsCont
          ? this.renderDataTableDeliveryTypeIsCont()
          : this.renderDataTableDeliveryTypeIsNotCont()}
      </tbody>
    );
  }

  renderTable() {
    const { deliveryData } = this.state;
    return deliveryData && deliveryData.length > 0 ? (
      <div id="deliveryIsCont">
        <Table bordered>
          {this.renderTitleColumnsTable()}
          {this.renderTableData()}
        </Table>
      </div>
    ) : (
      <React.Fragment>
        <Table bordered id="empty">
          <tbody>
            <tr>
              <td className="text-danger text-center">Không có dữ liệu</td>
            </tr>
          </tbody>
        </Table>
      </React.Fragment>
    );
  }

  changeActiveTab = (idx) => {
    this.setState(
      {
        ...TAB_INFO[idx],
      },
      () => {
        this.handleSearch();
      },
    );
  };

  setValueSearchAndSearch = (data) => {
    console.log(
      "🚀 ~ file: index.js ~ line 994 ~ DeliveryDetailReport ~ data",
      data,
    );
    this.setState(
      {
        searchValues: {
          ...this.state.searchValues,
          ConsignmentCode: data.Consignment || null,
          // ContSerialNo: data.contSerialNo1Txt || null,
          PlateNo: data.PlateNo || null,
          TransportCompany: data.transportCompanyAbbr || null,
          CustomerName: data.Customer || null,
          DriverId: getValue(data.Driver),
          // TruckingStatusId: getValue(data.TruckingStatus),
          // BillBookingNo: data.BillBookingNo || null
        },
      },
      () => {
        this.handleSearch(1);
      },
    );
  };
  getContSerialNo = (item) => {
    const contSerials = [];
    const contSerialNo1Txt =
      item.ContSerialNo1?.ContSerialNo || item?.FullContSerialNo1;
    // const contCategory1Txt =
    //   item.ContSerialNo1?.ContCategory?.Abbr ||
    //   (item?.FullContCategoryId1 ? containersById[item.FullContCategoryId1]?.Abbr : '') ||
    //   '';
    const contSerialNo2Txt =
      item?.ContSerialNo2?.ContSerialNo || item?.FullContSerialNo2 || "";
    // const contCategory2Txt =
    //   item.ContSerialNo2?.ContCategory?.Abbr ||
    //   (item?.FullContCategoryId2 ? containersById[item.FullContCategoryId2]?.Abbr : '') ||
    //   '';
    if (contSerialNo1Txt) contSerials.push(contSerialNo1Txt);
    if (contSerialNo2Txt) contSerials.push(contSerialNo2Txt);
    return contSerials;
  };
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

  getDiffTime(item) {
    if (item && (!item.DeliveryDate || !item.GoodsTakingDate)) {
      return "Chưa xác định";
    }
    const deliveryDate = moment(item.DeliveryDate);
    const goodsTakingDate = moment(item.GoodsTakingDate);
    const diffTime = deliveryDate.diff(goodsTakingDate, "hours");
    return diffTime;
  }

  mapData = (data, pagination) => {
    const pageSize =
      this.props.pagination?.pageSize ||
      import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE;
    const pageNo = this.props.pagination?.pageNo || 1;
    const newData = data?.map((item, index) => {
      const firstRoute = _.minBy(item?.Routes);
      const pointDetected = detectPointsOnRoutes(item?.Routes, {
        consignmentGoodTypeId: item?.ConsignmentGoodsType?.Id,
      });
      return {
        ...item,
        PlateNo: combinePlateNo(item.TractorTrailer),
        Driver: composeDriverName(item.Driver),
        index: (pagination ? pageSize * (pageNo - 1) : 0) + index + 1,
        Customer: item?.Consignment?.Customer?.CustomerName,
        Consignment: item?.Consignment?.ConsignmentCode,
        ContSerialNo: this.getContSerialNo(item),
        DeliveryDate: formatDateToDDMMYYHHmm(item.DeliveryDate),
        // Route: composeRouteName(firstRoute?.StartingPoint, firstRoute?.Destination),
        Route: getRouteNameIsLoadUtils(item?.Routes),
        DestinationPoint: mapAddressNameWithPointType(
          pointDetected,
          IS_DELIVERY_POINT,
        ),
        StartingPoint: mapAddressNameWithPointType(
          pointDetected,
          IS_PACKING_POINT,
        ),
        ReceiveDate: item.GoodsTakingDate
          ? formatDateToDDMMYYHHmm(item.GoodsTakingDate)
          : "",
        TotalTime: this.getDiffTime(item),
      };
    });
    return newData;
  };

  renderDeliveryTimeline = () => {
    return (
      <>
        <CustomizeTable
          id={`${this.state.screenName}TableData`}
          hover
          bordered
          keepPositionWhenChangeData
          striped
          responsive
          ref={this.table}
          lazyLoading
          dataSource={this.mapData(
            this.props?.driverPlan,
            this.props?.pagination,
          )}
          loading={this.props.loadingDriverPlan}
          pageSize={this.props?.pageSize ?? this.props?.pagination?.pageSize}
          column={this.props.displayColumns}
          className={styleWithScrollTableV2("max-content-carmanage")}
          pagination={{
            // customizable: this.props.loading,
            customizable: true,
            onChange: this.handleOnChangePage,
            total:
              this.props?.pagination && this.props.pagination?.totalRecord
                ? this.props.pagination?.totalRecord
                : 0,
            current: this.props?.pagination?.pageNo,
            onChangePageSize: this.props.allowChangePageSize
              ? this.handleOnChangePageSize
              : null,
          }}
          allowSelection={true}
          filterBy={{
            PlateNo: "input",
            Customer: "input",
            Consignment: "input",
            Driver: { options: this.props.drivers, isNotMulti: true },
            onSearch: this.setValueSearchAndSearch,
          }}
        />
      </>
    );
  };

  renderTabData() {
    return (
      <React.Fragment>
        <CTabs
          activeTab={this.state.active}
          onActiveTabChange={(idx) => this.changeActiveTab(idx)}
        >
          <CNav variant="tabs">
            {TAB_INFO.map((tab, index) => (
              <CNavItem key={index}>
                <CNavLink>{tab.screenTitle}</CNavLink>
              </CNavItem>
            ))}
          </CNav>
          <CTabContent>
            <CTabPane>{this.renderTable()}</CTabPane>
            <CTabPane>{this.renderDeliveryTimeline()}</CTabPane>
          </CTabContent>
        </CTabs>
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
              {this.renderSetupDialog()}
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderSearchAddForm()}
                {this.renderTabData()}
                {/* {this.renderTable()} */}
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
  deliveryData: state.deliveryDetailReportStore.details,
  consiments: state.deliveryDetailReportStore.consiments,
  loading:
    state.deliveryDetailReportStore.loading ||
    state.consignmentReportStore.loading,
  typeMessage:
    state.deliveryDetailReportStore.typeMessage ||
    state.consignmentReportStore.typeMessage,
  message:
    state.deliveryDetailReportStore.message ||
    state.consignmentReportStore.message,
  isShowMessage:
    state.deliveryDetailReportStore.isShowMessage ||
    state.consignmentReportStore.isShowMessage,
  consignmentByDay: state.consignmentReportStore.consignmentByDay,
  dataItems: state.settingInfoStore.dataItems,
  displayColumns: state.setupDialogStore.displayColumns,
  driverPlan: state.driverPlanStore.data,
  loadingDriverPlan: state.driverPlanStore.isLoading,
  pagination: state.driverPlanStore.pagination,
  drivers: normalizeToOptions(
    state.transportCompanyStore.drivers,
    composeDriverName,
  ),
});

const mapDispatchToProps = (dispatch) => {
  return {
    getDeliveryDetailDate: (consignmentId, date) =>
      dispatch(getDeliveryDetailDate(consignmentId, date)),
    getDeliveryDetailDateAlls: (payload) =>
      dispatch(getDeliveryDetailDateAlls(payload)),
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    getConsimentCodeDeliveryDetailReport: () =>
      dispatch(getConsimentCodeDeliveryDetailReport()),
    getConsignmentByDay: (fromDate, toDate) =>
      dispatch(getConsignmentByDay(fromDate, toDate)),
    getSettingInfoByGroupId: (id) => {
      dispatch(getSettingInfoByGroupId(id));
    },
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    searchDriverPlanPerPage: (searchPayload, pageNo, pageSize) =>
      dispatch(
        actionSearchDriverPlanPerPage(
          searchPayload,
          undefined,
          pageNo,
          pageSize,
        ),
      ),
    searchDriverPlanPerPageAll: (payload) =>
      dispatch(actionSearchDriverPlanPerPageAll(payload)),
    exportExcel: (data) => dispatch(exportExcel(data)),
    getDriverByTransportCompany: (id) =>
      dispatch(actionGetDriverByTransportCompany(id)),
  };
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(DeliveryDetailReport);
