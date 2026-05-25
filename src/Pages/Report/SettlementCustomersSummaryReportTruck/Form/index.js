import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-toastify/dist/ReactToastify.css";
import "./react_dates_overrides.css";
import "./style.css";

import { exportExcel } from "actions";
import {
  fetchAdvanceReports,
  fetchReports,
  fetchReportsAll,
  resetReport,
  setReportSearchParams,
} from "actions/ReportAction";
import {
  getAllSettingInfo,
  getSettingInfoByGroupId,
} from "actions/settingInfo";
import {
  fetchSetupDialogColumns,
  setValueColumnsSetupDialog,
} from "actions/setupDialogAction";
import { actionGetAllUnitType } from "actions/unittype";
import { aggregationsSummaryByDisplayColumnInfos } from "commons/aggregationsSummaryByDisplayColumnInfos";
import {
  addAlignmentStyleForDisplayColumns,
  addProperty,
  extractAggregateColumns,
  extractDataForAggregateColumns,
  extractDisplayColumnInfo,
} from "commons/columnTreeUtils";
import { convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import * as MyMath from "commons/MathUtils";
import { readNumber } from "commons/MathUtils";
import {
  checkRedirectDownpaymentTheFirst,
  createTableDocToPdfCustomer,
  getDefaultBrowserDateFormatString,
  getModeSettings,
  removeSpecialCharacterUrl,
  renderHeaderReportPrint,
} from "commons/utils";
import {
  AGGREGATE_FUNC_NAMES,
  AGGREGATE_FUNCS,
  GROUP_SETTING_INFOS,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import moment from "moment";
import { downloadExcel } from "Pages/Report/SettlementCustomersSummary/exportUtils";
import {
  renderGeneralSignBill,
  renderSignBillInternal,
} from "Pages/Report/SettlementCustomersSummary/utils";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import React, { Fragment } from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import Select from "react-select";
import { toast, ToastContainer } from "react-toastify";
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
  Label,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
  Table,
} from "reactstrap";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";
import { Link } from "react-router-dom";
import { fommatCurrency } from "commons/ValidateEditable";

const CustomizeTable = React.lazy(
  () => import("../../../../views/CustomizeTable/CustomizeTable"),
);
pdfMake.vfs = pdfFonts;
class ReportForm extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      isShowModal: false,
      displayColumns: [],
      displayColumnInfos: [],
      aggregateColumns: [],
      showSearch: false,
      searching: false,
      showOptionPdf: false,
      disableExcel: false,
      pdfTemplateSelected: null,
      typePdf: null,
    };
  }

  onHandleDateChange(startDate, endDate) {
    this.props.setReportSearchParams({
      startDate: startDate,
      endDate: endDate,
    });
  }

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns(this.props.screenName)
      .then(() => {
        if (this.props.reportUrl) {
          if (this.props.isAdvance) {
            this.props.fetchAdvanceReports(
              this.props.reportUrl,
              this.props.searchParams,
            );
          } else {
            this.fetchReports(
              this.props.reportUrl,
              1,
              this.props.pagination.pageSize,
              this.props.initializeFetchParams,
            );
          }
        }
      })
      .catch(() => {
        toast.error(this.props.setupDialogAlertMessage, {
          containerId: "reportNotificationToast",
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
    // this.props.getSettingInfoByGroupId(2);
    if (this.props.isAdvance) {
      this.props.actionGetAllUnitType();
    }
    this.props.getAllSettingInfo();
  }

  componentWillUnmount() {
    this.props.resetReport();
  }

  static getDerivedStateFromProps(props, state) {
    let resultState = state;
    const displayColumns = addAlignmentStyleForDisplayColumns(
      props,
      props.displayColumns,
    );
    const displayColumnInfos = props.displayColumnInfos;
    const columnsRenderSetupDialogAfterAddprorerty = props.customSettings
      ? addProperty(props.columnsRenderSettingDialog, props.customSettings)
      : props.columnsRenderSettingDialog;
    const aggregateColumns = extractAggregateColumns(displayColumnInfos);
    const preprocessingReports = props.preprocessingReportsFunc
      ? props.preprocessingReportsFunc(
          props.reports,
          props.pagination,
          props.allSettingInfos,
        )
      : props.reports;
    extractDataForAggregateColumns(aggregateColumns, preprocessingReports);
    if (props.columns !== state.columns) {
      props.setValueColumnsSetupDialog(
        props.displayColumns,
        columnsRenderSetupDialogAfterAddprorerty,
      );
      resultState = {
        ...state,
        reports: props.reports,
        columns: props.columns,
        displayColumns: displayColumns,
        displayColumnInfos: displayColumnInfos,
        aggregateColumns: aggregateColumns,
      };
    } else if (props.reports !== state.reports) {
      props.setValueColumnsSetupDialog(
        props.displayColumns,
        columnsRenderSetupDialogAfterAddprorerty,
      );

      resultState = {
        ...state,
        reports: props.reports,
        aggregateColumns: aggregateColumns,
      };
    }
    if (
      props.showSearch !== undefined &&
      props.showSearch !== null &&
      props.showSearch !== state.showSearch
    ) {
      resultState = {
        ...state,
        showSearch: props.showSearch,
      };
    }
    return resultState;
  }

  createExcelColumnsDataSet(displayColumnInfos) {
    return displayColumnInfos.map((column) => {
      return {
        title: column.label,
        width: { wpx: column.Size },
      };
    });
  }

  createExcelDataDataSet(displayColumnInfos, reports) {
    let data = [[]];
    if (this.reports && this.reports.length > 0) {
      data = reports.map((report) => {
        return displayColumnInfos.map((column) => {
          return {
            value: report[column.index],
            // style: {font: {sz: "24", bold: true}}
          };
        });
      });
    } else {
      data = [
        displayColumnInfos.map(() => ({
          value: "",
          // style: {font: {sz: "24", bold: true}}
        })),
      ];
    }
    return data;
  }

  createExcelDataSet(displayColumnInfos, reports) {
    const columns = this.createExcelColumnsDataSet(displayColumnInfos);
    const data = this.createExcelDataDataSet(displayColumnInfos, reports);
    const dataSet = {
      columns: columns,
      data: data,
    };
    return dataSet;
  }

  async onClickDownloadExcel() {
    const { screenName } = this.props;
    const {
      extendsInfoExportDoc: { header },
    } = this.props;
    const titleReport = header.title ? `${header.title}` : header.title;

    // this.setState({ disableExcel: true });
    let searchParams = {};
    if (this.props.customSearch && this.props.customSearch.render) {
      searchParams = this.props?.customSearch?.extractSearchParams(
        this.props?.search,
      );
    } else {
      searchParams = {
        value: this.props.search.textSearch,
        fromdate: this.props.search.startDate.format("YYYY-MM-DD"),
        todate: this.props.search.endDate.format("YYYY-MM-DD"),
      };
    }

    const page = 1;
    const pageSize = 100;
    const params = {
      ...searchParams,
      page,
      pageSize,
      reportUrl: this.props.searchUrl,
    };
    const { allSettingInfos } = this.props;
    try {
      const resultsAll = await GetAllDataDowload(
        params,
        this.props?.fetchReportsAll,
      );
      const preprocessingReports = this.props.preprocessingReportsFunc
        ? this.props.preprocessingReportsFunc(
            resultsAll,
            this.props.pagination,
            allSettingInfos,
          )
        : resultsAll;

      this.props.exportExcel({
        data: this.mapData(preprocessingReports),
        displayColumnInfos: this.props.displayColumns,
        sheetName: `${titleReport}`,
        title: `${titleReport}`,
        companyInfo: this.props.dataItems,
        // dear: this.props.customSearch.customerName,
        seachTime: {
          fromDate: searchParams.startDate,
          toDate: searchParams.endDate,
        },
      });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
    }
  }

  findAggregateResults(aggregateColumns, index) {
    const totalValue =
      aggregateColumns && Array.isArray(aggregateColumns)
        ? aggregateColumns.find((el) => {
            return el.ColumnName === index;
          })
        : {};
    const total = totalValue?.aggregateResults[0] ?? 0;
    return total;
  }

  renderTotalMoneyForExportDoc() {
    const { aggregateColumns } = this.state;
    const total = this.findAggregateResults(aggregateColumns, "Total");
    const totalVAT = (total * 10) / 100;
    const totalAmount = total + parseInt(totalVAT);
    return totalAmount;
  }

  createDocDefinition(idTable) {
    const {
      extendsInfoExportDoc: { header, customer, contentPayment, sign },
      customSearch: { customerName, monthReport },
      dataItems,
    } = this.props;
    const defaultStyles = {
      PageType: { pageSize: "A4", pageOrientation: "landscape" },
      th: {
        bold: true,
        fillColor: "#EEEEEE",
        color: "black",
        background: "#EEEEEE",
      },
      table: {
        fontSize: 10,
      },
      // PageType: { pageSize: 'A4', pageOrientation: 'landscape' }
    };
    const debitDataInfo = this.props.debitData
      ? [
          {
            columns: [
              {
                text:
                  "Mã lô: " +
                  `${this.props.debitData.ConsignmentCode ? this.props.debitData.ConsignmentCode : ""}`,
                alignment: "left",
                width: "100%",
                fontSize: 10,
              },
            ],
            // optional space between columns
            columnGap: 10,
          },
          {
            columns: [
              {
                text:
                  "Số tờ khai: " +
                  `${this.props.debitData.CustomsDeclarationNo ? this.props.debitData.CustomsDeclarationNo : ""}`,
                alignment: "left",
                width: "100%",
                fontSize: 10,
              },
            ],
            // optional space between columns
            columnGap: 10,
          },
          {
            columns: [
              {
                text:
                  "Tên tàu: " +
                  `${this.props.debitData.VesselNo ? this.props.debitData.VesselNo : ""}`,
                alignment: "left",
                width: "50%",
                fontSize: 10,
              },
            ],
            // optional space between columns
            columnGap: 10,
          },
          {
            columns: [
              {
                text: `${
                  "Số bill/ Vận đơn: " +
                  `${this.props.debitData.BillBookingNo ? this.props.debitData.BillBookingNo : ""}`
                }`,
                alignment: "left",
                width: "50%",
                fontSize: 10,
              },
            ],
            // optional space between columns
            columnGap: 10,
          },
          {
            columns: [
              {
                text:
                  "Nơi giữ hàng: " +
                  `${this.props.debitData.PortDeport ? this.props.debitData.PortDeport : ""}`,
                alignment: "left",
                width: "100%",
                fontSize: 10,
              },
            ],
            // optional space between columns
            columnGap: 10,
          },
          {
            columns: [
              {
                text:
                  "Điểm giao hàng: " +
                  `${this.props.debitData.Destination ? this.props.debitData.Destination : ""}`,
                alignment: "left",
                width: "100%",
                fontSize: 10,
              },
            ],
            // optional space between columns
            columnGap: 10,
          },
          {
            columns: [
              {
                text: "Ngày đi: ",
                alignment: "left",
                width: "50%",
                fontSize: 10,
              },
            ],
            // optional space between columns
            columnGap: 10,
          },
          {
            columns: [
              {
                text: "Ngày trả hàng: ",
                alignment: "left",
                width: "50%",
                fontSize: 10,
              },
            ],
            // optional space between columns
            columnGap: 10,
          },
          {
            columns: [
              {
                text:
                  "Số lượng cont: " +
                  `${this.props.debitData.TruckingTypeId === 2 ? this.props.debitData.ContQuantity : 0}`,
                alignment: "left",
                width: "100%",
                fontSize: 10,
              },
            ],
            // optional space between columns
            columnGap: 10,
          },
        ]
      : [];
    const table = createTableDocToPdfCustomer(idTable, defaultStyles, "auto");
    table[0]._maxWidth = 1446.8583984375;
    const month = monthReport || moment().format("MM-yyyy");
    const titleReport = header.isRenderMonthTitle
      ? `${header.title}`
      : header.title;
    const indexTitle = header.isRenderMonthIndex
      ? month
      : header.index
        ? header.index
        : null;
    const contractTitle = header.contractTitle ? header.contractTitle : null;
    const customerTitle = `${customer.title} : ${customerName.name || ""}`;
    const desCutomer = customer.des ? customer.des.replace("***", month) : null;
    const addressCutomer = customer.address
      ? `${customer.address} : ${customerName?.address ?? ""}`
      : null;
    const taxCutomer = customer.tax
      ? `${customer.tax} : ${customerName?.taxIdNo ?? ""}`
      : null;
    const contentPaymentContent = contentPayment.title
      ? contentPayment.title
      : null;
    const transportCompany = localStorage.getItem("companyName");
    const DefaultValue = getModeSettings(
      dataItems,
      GROUP_SETTING_INFOS.Settlemet_Report_Footer.GroupId,
      GROUP_SETTING_INFOS.Settlemet_Report_Footer.Name,
    );

    const inforBank = DefaultValue ? JSON.parse(DefaultValue) : null;
    //TODO: 2021/05/25 Chinhnv - convert total money to string
    const totalMoney = this.renderTotalMoneyForExportDoc();
    const moneyString =
      "Số tiền bằng chữ : " + readNumber(totalMoney) + " đồng";
    const docDefinition = {
      ...defaultStyles.PageType,
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        { text: titleReport.toUpperCase(), style: "header" },
        indexTitle ? { text: indexTitle, style: "subtitle" } : "",
        contractTitle ? { text: contractTitle, style: "contract" } : "",
        customerTitle ? { text: customerTitle, style: "customer" } : "",
        [...debitDataInfo],
        addressCutomer ? { text: addressCutomer, style: "customerSub" } : "",
        desCutomer ? { text: desCutomer, style: "customer" } : "",
        taxCutomer ? { text: taxCutomer, style: "customerSub" } : "",
        ...table,
        totalMoney ? { text: moneyString, style: "money" } : "",
        contentPaymentContent
          ? {
              text: contentPaymentContent,
              alignment: "left",
              italics: true,
              fontSize: 10,
            }
          : "",
        sign.isInternal
          ? renderSignBillInternal()
          : renderGeneralSignBill(customerName.name, transportCompany),
        inforBank ? this.getBankInfor(inforBank) : null,
      ],
      styles: {
        title: {
          fontSize: 18,
          bold: true,
          margin: [100, 0, 0, 5],
          alignment: "left",
        },
        subtitle: {
          fontSize: 12,
          bold: true,
          alignment: "center",
          margin: [0, 0, 0, 5],
        },
        contract: {
          fontSize: 11,
          bold: true,
          alignment: "center",
          margin: [0, 0, 0, 5],
          italics: true,
        },
        customer: {
          fontSize: 11,
          bold: true,
          alignment: "left",
          margin: [0, 0, 0, 5],
        },
        customerSub: {
          fontSize: 11,
          alignment: "left",
          margin: [0, 0, 0, 5],
        },
        header: {
          fontSize: 15,
          bold: true,
          margin: [0, 15, 5, 10],
          alignment: "center",
        },
        subheader: {
          fontSize: 14,
          bold: true,
          margin: [60, 10, 0, 5],
          alignment: "left",
        },
        subheader2: {
          fontSize: 10,
          bold: true,
          margin: [60, 0, 0, 5],
          alignment: "left",
        },
        tableExample: {
          margin: [0, 0, 0, 5],
          // fontSize: 9
        },
        money: {
          italics: true,
          alignment: "center",
          margin: [0, 5, 0, 5],
          bold: true,
          fontSize: 11,
        },
        "header-extends-table": {
          bold: true,
          fontSize: 12,
        },
        "row-header-value": {
          bold: true,
          fontSize: 12,
          alignment: "right",
        },
        "row-header": {
          bold: true,
          fontSize: 12,
        },
        "summary-value": {
          alignment: "right",
        },
      },
    };
    // console.log('docDefinition', docDefinition);
    return docDefinition;
  }

  createDocDefinitionExtend(idTable) {
    const {
      extendsInfoExportDoc: { header, customer, contentPayment, sign },
      customSearch: { customerName, monthReport },
    } = this.props;
    const defaultStyles = {
      PageType: { pageSize: "A4", pageOrientation: "landscape" },
      th: {
        bold: true,
        fillColor: "#EEEEEE",
        color: "black",
        background: "#EEEEEE",
      },
      table: { fontSize: 10, widths: [10] },
      tr: { alignment: "center" },
      // PageType: { pageSize: 'A4', pageOrientation: 'landscape' }
    };
    const table = createTableDocToPdfCustomer(idTable, defaultStyles, "auto");
    const month = monthReport;
    const titleReport = header.isRenderMonthTitle
      ? `${header.title}`
      : header.title;
    const indexTitle = header.isRenderMonthIndex
      ? month
      : header.index
        ? header.index
        : null;
    const contractTitle = header.contractTitle ? header.contractTitle : null;
    const customerTitle = `${customer.title} : ${customerName.name}`;
    const desCutomer = customer.des ? customer.des.replace("***", month) : null;
    const addressCutomer = customer.address
      ? `${customer.address} : ${customerName?.address ?? ""}`
      : null;
    const taxCutomer = customer.tax
      ? `${customer.tax} : ${customerName?.taxIdNo ?? ""}`
      : null;
    const contentPaymentContent = contentPayment.title
      ? contentPayment.title
      : null;
    const transportCompany = localStorage.getItem("companyName");
    //TODO: 2021/05/25 Chinhnv - convert total money to string
    const totalMoney = this.renderTotalMoneyForExportDoc();
    const moneyString =
      "Số tiền bằng chữ : " + readNumber(totalMoney) + " đồng";
    const docDefinition = {
      pageSize: "A4",
      pageOrientation: "portrait",
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        { text: titleReport.toUpperCase(), style: "header" },
        indexTitle ? { text: indexTitle, style: "subtitle" } : "",
        contractTitle ? { text: contractTitle, style: "contract" } : "",
        customerTitle ? { text: customerTitle, style: "customer" } : "",
        addressCutomer ? { text: addressCutomer, style: "customerSub" } : "",
        desCutomer ? { text: desCutomer, style: "customer" } : "",
        taxCutomer ? { text: taxCutomer, style: "customerSub" } : "",
        ...table,
        totalMoney ? { text: moneyString, style: "money" } : "",
        contentPaymentContent
          ? {
              text: contentPaymentContent,
              alignment: "left",
              italics: true,
              fontSize: 10,
            }
          : "",
        sign.isInternal
          ? renderSignBillInternal()
          : renderGeneralSignBill(customerName.name, transportCompany),
      ],
      styles: {
        title: {
          fontSize: 18,
          bold: true,
          margin: [100, 0, 0, 5],
          alignment: "left",
        },
        subtitle: {
          fontSize: 12,
          bold: true,
          alignment: "center",
          margin: [0, 0, 0, 5],
        },
        contract: {
          fontSize: 11,
          bold: true,
          alignment: "center",
          margin: [0, 0, 0, 5],
          italics: true,
        },
        customer: {
          fontSize: 11,
          bold: true,
          alignment: "left",
          margin: [0, 0, 0, 5],
        },
        customerSub: {
          fontSize: 11,
          alignment: "left",
          margin: [0, 0, 0, 5],
        },
        header: {
          fontSize: 15,
          bold: true,
          margin: [0, 15, 5, 10],
          alignment: "center",
        },
        subheader: {
          fontSize: 14,
          bold: true,
          margin: [60, 0, 0, 5],
          alignment: "left",
        },
        subheader2: {
          fontSize: 10,
          bold: true,
          margin: [60, 0, 0, 5],
          alignment: "left",
        },
        tableExample: {
          margin: [0, 0, 0, 5],
          // fontSize: 9
        },
        money: {
          italics: true,
          alignment: "center",
          margin: [0, 5, 0, 5],
          bold: true,
          fontSize: 11,
        },
        "header-extends-table": {
          bold: true,
          fontSize: 12,
        },
        "row-header-value": {
          bold: true,
          fontSize: 12,
          alignment: "right",
        },
        "row-header": {
          bold: true,
          fontSize: 12,
        },
        "summary-value": {
          alignment: "right",
        },
      },
    };
    // console.log('docDefinition', docDefinition);
    return docDefinition;
  }

  onClickDownloadPdf(type, idTable = `${this.props.screenName}TableData`) {
    if (idTable !== `${this.props.screenName}TableData`) {
      const docDefinition = this.createDocDefinitionExtend(idTable);
      // const docDefinitionExtendTable = this.createDocDefinition(this.props.extendTableId)
      if (type === "Pdf")
        pdfMake
          .createPdf(docDefinition)
          .download(`${this.props?.exportTitle}.pdf`);
      else pdfMake.createPdf(docDefinition).print();
    } else {
      const docDefinition = this.createDocDefinition(idTable);
      // const docDefinitionExtendTable = this.createDocDefinition(this.props.extendTableId)
      if (type === "Pdf")
        pdfMake
          .createPdf(docDefinition)
          .download(`${this.props?.exportTitle}.pdf`);
      else pdfMake.createPdf(docDefinition).print();
    }
  }

  onHandleClickDownloadPdf() {
    if (!this.props.extendTableId) {
      this.onClickDownloadPdf("Pdf");
    } else {
      this.setState({ showOptionPdf: true, typePdf: "Pdf" });
    }
  }

  onClickPrintPdf() {
    if (!this.props.extendTableId) {
      this.onClickDownloadPdf("In");
    } else {
      this.setState({ showOptionPdf: true, typePdf: "In" });
    }
  }

  handleCloseModalPrintPdf = () => {
    this.setState({ showOptionPdf: false, typePdf: null });
  };

  changeValuePdfTemplate = (value) => {
    // console.log(value);
    this.setState({
      pdfTemplateSelected: value,
    });
  };
  onClickBtnPrint = (type) => {
    this.onClickDownloadPdf(type, this.state.pdfTemplateSelected.value);
  };

  renderModalSelectTemplatePdf() {
    const options = [
      {
        label: "Mẫu báo cáo chi tiết",
        value: `${this.props?.screenName}TableData`,
      },
      { label: "Mẫu báo cáo tổng hợp", value: this.props?.extendTableId },
    ];
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.showOptionPdf}
                toggle={() => this.handleCloseModalPrintPdf()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleCloseModalPrintPdf()}>
                  Chọn nhân mẫu báo cáo
                </ModalHeader>
                <ModalBody>
                  <Row>
                    <Col md="3" className="text-center">
                      <p>Mẫu in :</p>
                    </Col>
                    <Col md="9">
                      <Select
                        options={options}
                        onChange={this.changeValuePdfTemplate}
                        placeholder="Chọn mẫu báo cáo"
                      />
                    </Col>
                  </Row>
                  <Button
                    color="success"
                    className="float-right mt-2"
                    onClick={() => this.onClickBtnPrint(this.state.typePdf)}
                    disabled={!this.state.pdfTemplateSelected}
                  >
                    {this.state.typePdf === "Download" ? "Tải xuống" : "In"}
                  </Button>
                  <Button
                    color="secondary"
                    className="float-right mt-2"
                    onClick={() => this.handleCloseModalPrintPdf()}
                  >
                    Thoát
                  </Button>
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  onClickSetup = () => {
    this.setState({
      isShowModal: !this.state.isShowModal,
    });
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
          screenName={this.props.screenName}
          handleCloseModal={() => this.handleCloseModal()}
        />
      </div>
    );
  }

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col lg={6} md={6} xs={6}>
            <HearderCardTitleAndZoom
              title={this.props.title ? this.props.title : ""}
            />
          </Col>
          <Col lg={6} md={6} xs={6}>
            <div style={{ float: "right" }}>
              <CustomBtn
                icon={"fa fa-file-excel"}
                name={"Excel"}
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.onClickDownloadExcel();
                }}
              />
              <Button
                className="btn"
                disabled={this.props.loading}
                onClick={() => this.onClickDownloadPdf("Pdf")}
              >
                <i className="fa fa-file-pdf" style={{ color: "red" }}></i> Pdf
              </Button>
              <Button
                className="btn"
                disabled={this.props.loading}
                onClick={() => this.onClickPrintPdf()}
              >
                <i className="fa fa-print"></i> In
              </Button>
              <Button
                color="secondary"
                className="btn"
                disabled={this.props.loading}
                onClick={this.onClickSetup}
              >
                <i className="fa fa-cog" aria-hidden="true"></i> Cài đặt
              </Button>
            </div>
          </Col>
        </Row>
      </div>
    );
  }
  getBankInfor(inforBank) {
    return [
      {
        text: "Kính đề nghị quý khách hàng kiểm tra, đối chiếu và thanh toán cho chúng tôi theo số tài khoản sau:",
        style: "",
        bold: true,
        fontSize: 11,
        marginTop: 60,
        italics: true,
      },
      {
        text: inforBank.title,
        fontSize: 11,
        color: "red",
        bold: true,
      },
      {
        text: inforBank.accountNumber,
        fontSize: 11,
      },
      {
        text: inforBank.accountHolder,
        fontSize: 11,
      },
      {
        text: inforBank.Bank,
        fontSize: 11,
      },

      {
        text: inforBank.title2,
        fontSize: 11,
        marginTop: 10,
        color: "red",
        bold: true,
      },
      {
        text: inforBank.accountNumber2,
        fontSize: 11,
      },
      {
        text: inforBank.accountHolder2,
        fontSize: 11,
      },
      {
        text: inforBank.Bank2,
        fontSize: 11,
      },
    ];
  }

  onTextSearchChange = (event) => {
    const value = event.target.value;
    this.props.setReportSearchParams({
      textSearch: value,
    });
  };

  onTextSearchKeyUp = (event) => {
    if (event.key === "Enter") {
      this.handleSearch(1);
    }
  };

  handleSearch = (page) => {
    let searchParams = {};
    if (this.props.customSearch && this.props.customSearch.render) {
      searchParams = this.props.customSearch.extractSearchParams(
        this.props.search,
      );
    } else {
      searchParams = {
        value: this.props.search.textSearch,
        fromdate: this.props.search.startDate.format("YYYY-MM-DD"),
        todate: this.props.search.endDate.format("YYYY-MM-DD"),
      };
    }

    this.fetchReports(
      this.props.searchUrl,
      page,
      this.props.pagination.pageSize,
      searchParams,
    );
    this.setState({ searching: true });
  };

  fetchReports(url, page, size, searchParams) {
    this.props
      .fetchReports(url, page, size, searchParams)
      .then(() => {})
      .catch(() => {
        toast.error(this.props.reportAlertMessage, {
          containerId: "reportNotificationToast",
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  }

  onShowHideSearch = () => {
    const currentValue = !this.state.showSearch;
    this.setState({ showSearch: currentValue });
  };

  renderSearchAddForm() {
    const cardBorderStyle = this.state.showSearch
      ? {
          border: "1px solid #c8ced3",
          borderRadius: 5,
        }
      : {
          borderTop: "1px solid #c8ced3",
          borderLeft: "none",
          borderRight: "none",
          borderBottom: "none",
          borderRadius: 0,
        };

    return (
      // <Row className={`align-items-center mb-3 ${this.state.showSearch ? 'search-expand' : 'search-collapsed'}`}>
      <Row>
        <Col lg={12} md={12} sm={12}>
          <Card style={{ ...cardBorderStyle }}>
            <CardBody
              className="card-color"
              style={{ paddingBottom: 5, paddingTop: 15, marginTop: -27 }}
            >
              <span
                style={{
                  width: 200,
                  backgroundColor: "#fff",
                  padding: 5,
                  borderRadius: 5,
                  marginLeft: this.state.showSearch ? -15 : -20,
                }}
                disabled={this.props.loading}
                onClick={this.onShowHideSearch}
              >
                <b>
                  {this.state.showSearch ? (
                    <Fragment>
                      <i className="fa fa-angle-down" /> Ẩn tìm kiếm
                    </Fragment>
                  ) : (
                    <Fragment>
                      <i className="fa fa-angle-right" /> Hiển thị tìm kiếm
                    </Fragment>
                  )}
                </b>
              </span>
              {this.state.showSearch ? (
                <div style={{ marginTop: this.state.showSearch ? 16 : 0 }}>
                  <Row>
                    <Col lg={6} md={7} sm={9}>
                      <InputGroup>
                        <InputGroupAddon addonType="prepend">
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
                          onDatesChange={({ startDate, endDate }) =>
                            this.onHandleDateChange(startDate, endDate)
                          }
                          focusedInput={this.state.focusedInput}
                          onFocusChange={(focusedInput) =>
                            this.setState({ focusedInput })
                          }
                          isOutsideRange={(day) => {
                            const now = moment();
                            const oneYearAgo = moment().subtract(1, "years");
                            const isFutureDay = day.isAfter(now, "day");
                            const isPastOfOneYearAgo = day.isBefore(
                              oneYearAgo,
                              "day",
                            );
                            return isFutureDay || isPastOfOneYearAgo;
                          }}
                          displayFormat={() =>
                            getDefaultBrowserDateFormatString()
                          }
                          enableOutsideDays
                        />
                      </InputGroup>
                    </Col>
                    <Col lg={6} md={5} sm={9}>
                      <FormGroup>
                        <InputGroup>
                          <InputGroupAddon
                            addonType="prepend"
                            id="searchTextIcon"
                          >
                            <InputGroupText>
                              <i className="fa fa-text-width"></i>
                            </InputGroupText>
                          </InputGroupAddon>
                          <Input
                            type="text"
                            placeholder={
                              this.props.searchPlaceHolder
                                ? this.props.searchPlaceHolder
                                : "Nhập thông tin tìm kiếm"
                            }
                            value={this.props.search.textSearch}
                            onChange={this.onTextSearchChange}
                            onKeyUp={this.onTextSearchKeyUp}
                          />
                          <InputGroupAddon addonType="prepend">
                            <Button
                              type="button"
                              color="primary"
                              onClick={() => this.handleSearch(1)}
                            >
                              <i className="fa fa-search" /> Tìm kiếm
                            </Button>
                          </InputGroupAddon>
                        </InputGroup>
                      </FormGroup>
                    </Col>
                  </Row>
                </div>
              ) : null}
            </CardBody>
          </Card>
        </Col>
      </Row>
    );
  }

  handleOnChangePage = (page) => {
    if (
      this.state.searching ||
      (this.props.customSearch && this.props.customSearch.searching)
    ) {
      this.handleSearch(page);
    } else {
      if (this.props.reportUrl) {
        this.fetchReports(
          this.props.reportUrl,
          page,
          this.props.pagination.pageSize,
        );
      }
    }
  };

  mapCurrentItemWithCustomMap = (item, mapReport) => {
    const mappedItem = {};
    for (let field of Object.keys(item)) {
      if (Object.prototype.hasOwnProperty.call(item, field)) {
        const value = item[field];
        if (mapReport && mapReport[field]) {
          if (Array.isArray(value)) {
            const mappedArrayValue = value.map((element) => {
              if (!element) return element;
              return mapReport[field](element);
            });
            mappedItem[field] = mappedArrayValue;
          } else {
            mappedItem[field] = mapReport[field](value);
          }
        } else {
          mappedItem[field] = value;
        }
      }
    }
    return mappedItem;
  };

  onClickLinkPaymentBehaft = (value) => {
    localStorage.setItem("statusPaymentBehaft", value);
  };

  mapData(data) {
    const mapReport = this.props.mapReport;
    // console.log(data);
    const newData = data.map((item, i) => {
      const vat = item.Consignment?.Vat || 0;
      const aftvat = item?.Total + (vat / 100) * item?.Total;
      const abbr = item?.AdvanceOnConsignments?.reduce((total, curr) => {
        if (total[curr.Abbr]?.length > 0) {
          total[curr.Abbr].push(curr.ActualTotalAmount);
          return total;
        } else {
          return { ...total, [curr.Abbr]: [curr.ActualTotalAmount] };
        }
      }, {});
      const { Total, SpendTotal } = item?.AdvanceOnConsignments?.reduce(
        (total, curr) =>
          curr?.FeeCategoryId === 16
            ? { ...total, Total: (total.Total += curr.ActualTotalAmount) }
            : curr?.FeeCategoryId === 17
              ? {
                  ...total,
                  SpendTotal: (total.SpendTotal += curr.ActualTotalAmount),
                }
              : total,
        {
          Total: item?.TruckingFee || 0,
          SpendTotal: item?.RentedTruckingFee || 0,
        },
      );
      const Diff = Total - SpendTotal - item?.OilMoney;

      const isRedirectDownpaymentFirst = checkRedirectDownpaymentTheFirst(
        item.InstalmentsNumber,
        item.PaymentOnBehalfStatusId,
      );

      const pathListDownpayment = `/accounting/down-payment-order-list/${
        item.ConsignmentId
      }/${removeSpecialCharacterUrl(item.ConsignmentCode)}`;

      const pathDownpaymentTheFirst = `/accounting/down-payment-order/${item.ConsignmentId}/${removeSpecialCharacterUrl(
        item.ConsignmentCode,
      )}/first/0`;

      const mappedItem = {
        ...item,
        TruckingFee: +item?.TruckingFee?.toFixed(0) || 0,
        RentedTruckingFee: +item?.RentedTruckingFee?.toFixed(0) || 0,
        "%VAT": vat,
        AfterVAT: aftvat,
        ...abbr,
        // Diff: Diff?.toFixed(0),
        Diff: (
          <React.Fragment>
            <Link
              className="link"
              onClick={(e) =>
                this.onClickLinkPaymentBehaft(item.PaymentOnBehalfStatusId)
              }
              to={
                isRedirectDownpaymentFirst === true
                  ? pathDownpaymentTheFirst
                  : pathListDownpayment
              }
            >
              {fommatCurrency(Diff)}
            </Link>
          </React.Fragment>
        ),
        Total: +Total?.toFixed(0),
        SpendTotal: +SpendTotal?.toFixed(0),
      };

      const additionalData = this.props.makeAdditionalDataFunc
        ? this.props.makeAdditionalDataFunc(item, i, this.props.pagination)
        : {};
      // console.log(item);

      return {
        ...mappedItem,
        ...additionalData,
        // '%VAT': vat,
        // AfterVAT: toFloat(+aftvat?.toFixed(0))
        // stt: (this.props.pagination.pageNo - 1) * this.props.pagination.pageSize + i + 1
      };
    });
    if (this.props.mapGrupData) {
      return this.props
        .mapGrupData(newData)
        ?.map((item) => this.mapCurrentItemWithCustomMap(item, mapReport));
    } else {
      return newData?.map((item) =>
        this.mapCurrentItemWithCustomMap(item, mapReport),
      );
    }
  }
  getSumValue = (value) => {
    if (Array.isArray(value))
      return value.reduce((total, item) => {
        total += convertToNumber(item);
        return total;
      }, 0);

    return value;
  };
  renderTableData() {
    const { allSettingInfos } = this.props;
    const preprocessingReports = this.props.preprocessingReportsFunc
      ? this.props.preprocessingReportsFunc(
          this.props.reports,
          this.props.pagination,
          allSettingInfos,
        )
      : this.props.reports;
    const reportsWithAdditionalData = this.mapData(preprocessingReports);
    const aggregationsSummary2 = aggregationsSummaryByDisplayColumnInfos(
      this.props?.displayColumnInfos,
      "sum",
    );
    return (
      <div id={`${this.props.screenName}TableDataExcel`}>
        <CustomizeTable
          {...this.props}
          id={`${this.props.screenName}TableData`}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          lazyLoading
          dataSource={
            Array.isArray(reportsWithAdditionalData)
              ? reportsWithAdditionalData
              : []
          }
          loading={this.props.loading}
          pageSize={this.props.pagination.pageSize}
          column={this.state.displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          pagination={{
            customizable: true,
            onChange: this.handleOnChangePage,
            total:
              this.props.pagination && this.props.pagination.totalRecord
                ? this.props.pagination.totalRecord
                : 0,
            current: this.props.pagination.pageNo,
          }}
          summaryBy={{
            label: "Tổng",
            aggregations: aggregationsSummary2,
          }}
          allowSelection
          filterBy={this.props.filterBy}
        >
          {this.props.extendRow ? this.renderSummaryRowExtends() : null}
          {/* {this.props.extendTable ? this.props.extendTable(reportsWithAdditionalData, 'excel') : null} */}
        </CustomizeTable>
        {this.props.extendTable
          ? this.props.extendTable(reportsWithAdditionalData, "render")
          : null}
      </div>
    );
  }

  renderColumnsIsNotLable(displayColumns, value, indexColumn, colSpan) {
    const columnsDisplay = displayColumns.splice(colSpan);
    return columnsDisplay.map((el, i) => {
      return (
        <td className="summary-value" key={i}>
          {el.ColumnName === indexColumn ? value : ""}
        </td>
      );
    });
  }

  renderRowSummaryInTable(displayColumns, propsSummary) {
    return propsSummary.map((el, i) => {
      const initDisplayColumns = [...displayColumns];
      return (
        <tr key={i} className="header-extends-table">
          <td colSpan={el.colSpan}>{el.label}</td>
          {this.renderColumnsIsNotLable(
            initDisplayColumns,
            el.value,
            el.indexColumn,
            el.colSpan,
          )}
        </tr>
      );
    });
  }

  renderSummaryRowExtends() {
    const { displayColumns } = this.props;
    const { aggregateColumns } = this.state;
    const totalValue =
      aggregateColumns && Array.isArray(aggregateColumns)
        ? aggregateColumns.find((el) => {
            return el.ColumnName === "Total";
          })
        : {};
    const Vat = this.props?.debitData?.Vat ?? 0;
    const total = totalValue?.aggregateResults[0] ?? 0;
    const totalVAT = (total * Vat) / 100;
    const propsSummary = [
      // { label: `Thuế VAT (${Vat}%)`, value: fommatCurrency(parseInt(totalVAT)), colSpan: '4', indexColumn: 'Total' },
      // { label: 'Số tiền trên hóa đơn', value: fommatCurrency(totalAmount), colSpan: '4', indexColumn: 'Total' }
    ];
    return this.renderRowSummaryInTable(
      extractDisplayColumnInfo(displayColumns),
      propsSummary,
    );
  }

  renderTotal() {
    return (
      <div>
        <hr />
        <br />
        <Label style={{ fontWeight: "bold", fontSize: 18, marginBottom: 20 }}>
          Tổng kết trang
        </Label>
        <Row>
          <Col md={6}>
            {this.state.aggregateColumns.length > 0 ? (
              <Table bordered>
                <tbody>
                  {this.state.aggregateColumns.map((aggregateColumn, index) => {
                    const aggregateResults = aggregateColumn.aggregateResults;
                    return (
                      <Fragment key={index}>
                        <tr>
                          <th
                            rowSpan={aggregateResults.length}
                            style={{ verticalAlign: "center" }}
                          >
                            {aggregateColumn.label}
                          </th>
                          <td style={{ verticalAlign: "center" }}>
                            {AGGREGATE_FUNC_NAMES[AGGREGATE_FUNCS[0]]}
                          </td>
                          <td
                            style={{ verticalAlign: "center" }}
                            className="text-right"
                          >
                            {MyMath.formatNumberToReadableString(
                              aggregateResults[0],
                            )}
                          </td>
                        </tr>
                        {aggregateResults
                          .slice(1)
                          .map((aggregateResult, aggregateIndex) => {
                            return (
                              <tr key={aggregateIndex}>
                                <td style={{ verticalAlign: "center" }}>
                                  {
                                    AGGREGATE_FUNC_NAMES[
                                      AGGREGATE_FUNCS[aggregateIndex + 1]
                                    ]
                                  }
                                </td>
                                <td
                                  style={{ verticalAlign: "center" }}
                                  className="text-right"
                                >
                                  {MyMath.formatNumberToReadableString(
                                    aggregateResult,
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                      </Fragment>
                    );
                  })}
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
      // <OverlayWrapper active={this.props.fetchColumnsLoading}>
      <div>
        <Row>
          <Col>
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderSetupDialog()}
                {this.props.customSearch && this.props.customSearch.render
                  ? this.props.customSearch.render()
                  : this.renderSearchAddForm()}
                {this.props.customNav && this.props.customNav.render
                  ? this.props.customNav.render()
                  : null}
                {this.renderTableData()}
                {this.renderModalSelectTemplatePdf()}
                {/*this.renderTotal()*/}
              </CardBody>
            </Card>
          </Col>
        </Row>
        <ToastContainer
          enableMultiContainer
          containerId={"reportNotificationToast"}
          position={toast.POSITION.TOP_CENTER}
        />
      </div>
      // </OverlayWrapper>
    );
  }
}

function mapStateToProps(state) {
  return {
    ...state.reportStore,
    loading: state.reportStore.loading || state.setupDialogStore.loading,
    // fetchColumnsLoading: state.setupDialogStore.fetchColumnsLoading,
    reportAlertMessage: state.reportStore.alertMessage,
    setupDialogAlertMessage: state.setupDialogStore.alertMessage,
    columns: state.setupDialogStore.originalColumns,
    displayColumns: state.setupDialogStore.displayColumns,
    displayColumnInfos: state.setupDialogStore.displayColumnInfos,
    // flattedColumns: state.setupDialogStore.flattedColumns
    dataItems: state.settingInfoStore.dataItems,
    alertMessage: state.advanceManagementStore.alertMessage,
    unitTypes: state.unitTypeStore.unitType.data,
    columnsRenderSettingDialog: state.setupDialogStore.columns,
    allSettingInfos: state.settingInfoStore.dataSettings,
  };
}

export default connect(mapStateToProps, {
  fetchSetupDialogColumns,
  exportExcel,
  fetchReportsAll,
  fetchReports,
  resetReport,
  setReportSearchParams,
  getSettingInfoByGroupId,
  fetchAdvanceReports,
  actionGetAllUnitType,
  setValueColumnsSetupDialog,
  getAllSettingInfo: getAllSettingInfo,
})(ReportForm);
