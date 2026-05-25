// React DateRangePicker
import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-image-gallery/styles/css/image-gallery.css";
import "react-toastify/dist/ReactToastify.css";
import "./react_dates_overrides.css";
import "./style.css";

import { exportExcel } from "actions";
import {
  fetchReports,
  fetchReportsAll,
  resetReport,
  setReportSearchParams,
} from "actions/ReportAction";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import {
  fetchSetupDialogColumns,
  setValueColumnsSetupDialog,
} from "actions/setupDialogAction";
import {
  addAlignmentStyleForDisplayColumns,
  decodeColumnsTree,
  extractAggregateColumns,
  extractDataForAggregateColumns,
  extractDisplayColumnInfo,
} from "commons/columnTreeUtils";
import { createPdfTableData, downloadExcel } from "commons/exportUtils";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import * as MyMath from "commons/MathUtils";
import {
  getDefaultBrowserDateFormatString,
  getMathByFomule,
  renderHeaderReportPrint,
} from "commons/utils";
import {
  AGGREGATE_FUNC_NAMES,
  AGGREGATE_FUNCS,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import {
  styleWithCard,
  styleWithScrollTable,
  styleWithScrollTableV2,
} from "const/styleConstant";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import moment from "moment";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import React, { Fragment } from "react";
import { DateRangePicker } from "react-dates";
import ImageGallery from "react-image-gallery";
import { connect } from "react-redux";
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
  Row,
  Table,
} from "reactstrap";
// import FileDownload from 'js-file-download';
// import FileSaver from 'file-saver';
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import { checkAddPropertiesColumns, findIndexColumnsInArray } from "./utils";
import { OverlayWrapper } from "views/ConditionalWrapper";
import { FilePdfOutlined, PrinterOutlined, SettingOutlined, UnorderedListOutlined } from '@ant-design/icons';
import { Tooltip } from "antd";

const CustomizeTable = React.lazy(
  () => import("../../../../views/CustomizeTable/CustomizeTable"),
);
// const ExcelColumn = ReactExport.ExcelFile.ExcelColumn;
pdfMake.vfs = pdfFonts;
const searchAllPageSize = 1000000;
class ReportForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isShowModal: false,
      displayColumns: [],
      displayColumnInfos: [],
      aggregateColumns: [],
      showSearch: false,
      searching: false,
      isOpen: false,
      aggregations: getMathByFomule(this.props.displayColumns),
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
      .then((res) => {
        if (this.props.reportUrl) {
          // this.fetchReports(this.props.reportUrl, 1, this.props.pagination.pageSize, this.props.initializeFetchParams);
        }
      })
      .catch((err) => {
        toast.error(this.props.setupDialogAlertMessage, {
          containerId: "reportNotificationToast",
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
    this.props.getSettingInfoByGroupId(2);
  }

  componentWillUnmount() {
    this.props.resetReport();
  }

  static getDerivedStateFromProps(props, state) {
    let resultState = state;
    if (props.columns !== state.columns) {
      const displayColumnsAfterAddprorerty = checkAddPropertiesColumns(
        props.displayColumns,
        props.customSettings,
      );
      const columnsRenderSetupDialogAfterAddprorerty =
        checkAddPropertiesColumns(
          props.columnsRenderSettingDialog,
          props.customSettings,
        );
      // if (props.customSettings) {
      //   props.setValueColumnsSetupDialog(displayColumnsAfterAddprorerty, columnsRenderSetupDialogAfterAddprorerty);
      // }
      const displayColumns = addAlignmentStyleForDisplayColumns(
        props,
        displayColumnsAfterAddprorerty,
      );
      const displayColumnInfos = props.displayColumnInfos;
      const aggregateColumns = extractAggregateColumns(displayColumnInfos);
      const preprocessingReports = props.preprocessingReportsFunc
        ? props.preprocessingReportsFunc(
            props.reports,
            props.pagination,
            props.search,
          )
        : props.reports;
      extractDataForAggregateColumns(aggregateColumns, preprocessingReports);
      resultState = {
        ...state,
        reports: props.reports,
        columns: props.columns,
        displayColumns: displayColumns,
        displayColumnInfos: displayColumnInfos,
        aggregateColumns: aggregateColumns,
      };
    } else if (props.reports !== state.reports) {
      const aggregateColumns = state.aggregateColumns;
      const preprocessingReports = props.preprocessingReportsFunc
        ? props.preprocessingReportsFunc(
            props.reports,
            props.pagination,
            props.search,
          )
        : props.reports;
      extractDataForAggregateColumns(aggregateColumns, preprocessingReports);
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
        displayColumnInfos.map((column) => ({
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

  onClickDownloadExcel = async () => {
    try {
      const page = 1;
      const pageSize = 500;
      console.log(this.props.searchParams);
      const params = {
        ...this.props.searchParams,
        page,
        pageSize,
        reportUrl: this.props.reportUrl,
      };
      const resultsAll = await GetAllDataDowload(
        params,
        this.props?.fetchReportsAll,
      );
      const preprocessingReports = this.props.preprocessingReportsFunc(
        resultsAll,
        this.props.pagination,
      );
      this.props.exportExcel({
        data: this.mapData(preprocessingReports),
        displayColumnInfos: this.props.displayColumns,
        sheetName: "THÔNG TIN CHI PHÍ VẬN CHUYỂN",
        title: "THÔNG TIN CHI PHÍ VẬN CHUYỂN",
        companyInfo: this.props.dataItems,
        formulas: this.state.aggregations.reduce(
          (a, v) => ({ ...a, [v]: "sum" }),
          {},
        ),
      });
    } catch (err) {
      console.log(err);
    }
  };

  createPdfDataDataSet(displayColumnInfos, reports) {
    let data = [[]];
    const mapReport = this.props.mapReport;
    if (reports && reports.length > 0) {
      const { pageNo, pageSize } = this.props.pagination;
      let exportReports = reports.map((report, index) => ({
        ...report,
        STT: (pageNo - 1) * pageSize + index + 1,
      }));
      exportReports =
        this.props.screenName === "VendorReport"
          ? exportReports
          : exportReports.map((item) => ({
              ...item,
              EquipmentInterchangeReceipt: null,
            }));
      data = createPdfTableData(displayColumnInfos, exportReports, mapReport);
      // exportReports.map((report) => {
      //   return displayColumnInfos.map((column) => {
      //     const text = (mapReport && mapReport[column.index] && mapReport[column.index].name !== splitByComma.name) ?
      //                mapReport[column.index](report[column.index]) :
      //                report[column.index];
      //     if (!text) {
      //       return { text: "" };
      //     }
      //     return text;
      //   });
      // });
    } else {
      data = [displayColumnInfos.map((column) => "")];
    }
    return data;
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
        // if (index !== displayColumns.length - 1) {
        //   span.width = '%';
        // }
        // else {
        //   span.width = {wpx: column.Size}
        // }

        return {
          text: column.label,
          alignment: "center",
          width: { wpx: column.Size },
          bold: true,
          fillColor: "#EEEEEE",
          color: "black",
          background: "#EEEEEE",
          ...span,
        };
      });
    });
  }

  createDocDefinition(displayColumnInfos, displayColumnsHierachy, reports) {
    const columns = this.createPdfColumnsDataSet(displayColumnsHierachy);
    let data = this.createPdfDataDataSet(displayColumnInfos, reports);
    const dataTotalResult = this.addRowTotalChildrenDocument();
    const totalWidth = displayColumnInfos.reduce((acc, element) => {
      return acc + element.Size;
    }, 0);
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        { text: this.props.reportTitle.toUpperCase(), style: "header" },
        "",
        { text: this.props.subTitle.toUpperCase(), style: "subHeaderTitle" },
        "",
        // { text: this.props.tableTitle, style: 'subtitle' },
        "",
        {
          style: "tableExample",
          table: {
            widths: displayColumnInfos.map((column, index) => {
              let size = (column.Size / totalWidth) * 900;
              if (index === displayColumnInfos.length - 1) {
                size = "*";
              }
              return size;
            }),
            body:
              this.props.screenName === "VendorReport"
                ? [...columns, ...data, dataTotalResult]
                : [...columns, ...data],
          },
        },
        {
          text: ".........., ngày ..... tháng ..... năm 20.....",
          style: "author",
        },
        {
          text: "Người lập phiếu\u200B\t\u200B\t\u200B\t\u200B\t\u200B\t",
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
          bold: true,
          alignment: "left",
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
        subHeaderTitle: {
          fontSize: 12,
          margin: [0, 0, 0, 5],
          alignment: "center",
        },
        tableExample: {
          margin: [0, 0, 0, 5],
          // fontSize: 9
        },
        author: {
          italics: true,
          alignment: "right",
        },
        total: {
          italics: true,
          alignment: "center",
          bold: true,
        },
      },
      defaultStyle: {
        // alignment: 'justify'
      },
    };
    const companyInfo = {
      companyName: this.props.dataItems[1]?.DefaultValue,
      address: this.props.dataItems[3]?.DefaultValue,
      taxCode: this.props.dataItems[2]?.DefaultValue,
    };
    const docDefinitionVendor = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        {
          text: `Bảng kê chi tiết vận chuyển ${this.props.subTitle}`.toUpperCase(),
          style: "header",
        },
        "",
        {
          text: `Số           Ngày ${moment().format("DD")} tháng ${moment().format("MM")} năm ${moment().format(
            "yyyy",
          )}`,
          style: "subHeaderTitle",
        },
        "",
        {
          text: `Kèm theo hóa đơn Số               .Ngày ${moment().format("DD")} tháng ${moment().format(
            "MM",
          )} năm ${moment().format("yyyy")}`,
          style: "subHeaderTitle",
        },
        "",
        {
          columns: [
            {
              text:
                "Đơn vị Bán hàng: " +
                `${this.props.salesCompany?.CustomerName ? this.props.salesCompany.CustomerName : ""}`,
              alignment: "left",
              width: "100%",
              fontSize: 10,
              bold: true,
            },
          ],
          columnGap: 10,
        },
        {
          columns: [
            {
              text:
                "Địa chỉ: " +
                `${this.props.salesCompany?.Address ? this.props.salesCompany.Address : ""}`,
              alignment: "left",
              width: "100%",
              fontSize: 10,
            },
          ],
          columnGap: 10,
        },

        {
          columns: [
            {
              text:
                "Mã số thuế: " +
                `${this.props.salesCompany?.TaxIdNo ? this.props.salesCompany.TaxIdNo : ""}`,
              alignment: "left",
              width: "100%",
              fontSize: 10,
            },
          ],
          columnGap: 10,
        },
        {
          columns: [
            {
              text: "Đơn vị Mua hàng: " + `${companyInfo.companyName}`,
              alignment: "left",
              width: "100%",
              fontSize: 10,
              bold: true,
            },
          ],
          columnGap: 10,
        },
        {
          columns: [
            {
              text: "Địa chỉ: " + `${companyInfo.address}`,
              alignment: "left",
              width: "100%",
              fontSize: 10,
            },
          ],
          columnGap: 10,
        },

        {
          columns: [
            {
              text: "Mã số thuế: " + `${companyInfo.taxCode}`,
              alignment: "left",
              width: "100%",
              fontSize: 10,
            },
          ],
          columnGap: 10,
        },
        {
          style: "tableExample",
          table: {
            widths: displayColumnInfos.map((column, index) => {
              let size = (column.Size / totalWidth) * 900;
              if (index === displayColumnInfos.length - 1) {
                size = "*";
              }
              return size;
            }),
            body: [...columns, ...data, dataTotalResult],
          },
        },
        {
          text: " ",
        },
        {
          columns: [
            {
              text: companyInfo.companyName.toUpperCase(),
              alignment: "center",
              width: "50%",
              fontSize: 10,
            },
            {
              text: (this.props.salesCompany?.CustomerName
                ? this.props.salesCompany.CustomerName
                : ""
              ).toUpperCase(),
              alignment: "center",
              width: "50%",
              fontSize: 10,
            },
          ],
          columnGap: 10,
        },
        {
          columns: [
            {
              text: "(Người mua hàng)",
              alignment: "center",
              width: "50%",
              fontSize: 10,
            },
            {
              text: "(Người bán hàng)         (Thủ trưởng đơn vị)",
              alignment: "center",
              width: "50%",
              fontSize: 10,
            },
          ],
          columnGap: 10,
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
          bold: true,
          alignment: "left",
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
        subHeaderTitle: {
          fontSize: 12,
          margin: [0, 0, 0, 5],
          alignment: "center",
        },
        tableExample: {
          margin: [0, 0, 0, 5],
        },
        author: {
          italics: true,
          alignment: "right",
        },
        total: {
          italics: true,
          alignment: "center",
          bold: true,
        },
      },
      defaultStyle: {},
    };
    return this.props.screenName === "VendorReport"
      ? docDefinitionVendor
      : docDefinition;
  }

  createTableLayouts() {
    const tableLayouts = {
      exampleLayout: {
        hLineWidth: function (i, node) {
          if (i === 0 || i === node.table.body.length) {
            return 0;
          }
          return i === node.table.headerRows ? 2 : 1;
        },
        vLineWidth: function (i) {
          return 0;
        },
        hLineColor: function (i) {
          return i === 1 ? "black" : "#aaa";
        },
        paddingLeft: function (i) {
          return i === 0 ? 0 : 8;
        },
        paddingRight: function (i, node) {
          return i === node.table.widths.length - 1 ? 0 : 8;
        },
      },
    };
    return tableLayouts;
  }

  onClickDownloadPdf(type) {
    // const displayColumnInfos = extractDisplayColumnInfo(this.state.displayColumns);
    const { fixedPdfColumns } = this.props;
    const displayColumnInfos = fixedPdfColumns
      ? extractDisplayColumnInfo(fixedPdfColumns)
      : this.state.displayColumnInfos;
    const displayColumnsHierachy = decodeColumnsTree(
      fixedPdfColumns ? fixedPdfColumns : this.state.displayColumns,
    );
    let preprocessingReports = this.props.reports;
    if (
      this.props.preprocessingReportsFunc
      // this.props.preprocessingReportsFunc.name ===
      //   preprocessingReportsForSummary.name
    ) {
      preprocessingReports = this.props.preprocessingReportsFunc(
        this.props.reports,
        this.props.pagination,
        this.props.search,
      );
    }
    const docDefinition = this.createDocDefinition(
      displayColumnInfos,
      displayColumnsHierachy,
      preprocessingReports,
    );
    if (type === "Pdf") {
      const title =
        this.props.screenName === "VendorReport"
          ? `Bảng kê chi tiết vận chuyển ${this.props.subTitle}`.toUpperCase()
          : this.props?.exportTitle;
      pdfMake.createPdf(docDefinition).download(title);
    } else pdfMake.createPdf(docDefinition).print();
  }

  onClickPrintPdf() {
    const displayColumnInfos = this.state.displayColumnInfos;
    // const displayColumnInfos = extractDisplayColumnInfo(this.state.displayColumns);
    const displayColumnsHierachy = decodeColumnsTree(this.state.displayColumns);
    this.onClickDownloadPdf("In");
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

  // onClickDownloadExcelFullData() {
  //   httpClient.get('/File/revenueCostFollowCar?format=xlsx', {responseType: 'arraybuffer'})
  //   .then((response) => {
  //     // FileDownload(response.data, 'report.xlsx');
  //     // console.log('download file', response.data)
  //     // FileSaver.saveAs(response.data, 'report.xlsx');
  //     // let blob = new Blob([response.data], {type: "application/vnd.ms-excel"});
  //     // FileSaver.saveAs(blob, 'report.xlsx');
  //     // let url = window.URL.createObjectURL(blob);
  //     // window.location.href = url;

  //     var blob = new Blob([response.data], { type: "application/octet-stream" });
  //     var link = document.createElement('a');
  //     link.href = window.URL.createObjectURL(blob);
  //     link.download = "report.xlsx";
  //     link.click();
  //   });
  // }
  handleSearchAll = () => {
    if (this.props.handleSearchAll) {
      this.props.handleSearchAll();
    } else {
      this.handleSearch(1, searchAllPageSize);
    }
  };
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
            <div className="d-flex" style={{ float: "right" }}>
              {this.props?.acceptGetAll ? (
                <Tooltip title="1 trang">
                  <Button
                    className="second-btn"
                    onClick={() => this.handleSearchAll()}
                  >
                    <UnorderedListOutlined/>
                  </Button>
                </Tooltip>
              ) : null}

              <CustomBtn
                onHandleClick={() => {
                  this.onClickDownloadExcel();
                }}
              />

              <Button
                className="second-btn"
                disabled={this.props.loading}
                onClick={(event) => this.onClickDownloadPdf("Pdf")}
              >
                <FilePdfOutlined style={{color: 'red'}}/>
              </Button>
              <Tooltip title="In">
                <Button
                  className="second-btn"
                  disabled={this.props.loading}
                  onClick={(event) => this.onClickPrintPdf()}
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
              {/* <PrintView ref={el => (this.componentRef = el)} /> */}
            </div>
          </Col>
        </Row>
      </div>
    );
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

    if (this.props.screenName === "TransportReport") {
      this.props.onSearch({ pageNo: page });
    } else {
      this.props.onSearch({
        pageNo: page,
        pageSize: this.props.pagination.pageSize,
        searchParams,
      });
    }
    this.setState({ searching: true });
  };

  // fetchReports(url, page, size, searchParams) {
  //   this.props
  //     .fetchReports(url, page, size, searchParams)
  //     .then((res) => {})
  //     .catch((err) => {
  //       toast.error(this.props.reportAlertMessage, {
  //         containerId: 'reportNotificationToast',
  //         autoClose: TIME_SHOW_ALERT_MESS
  //       });
  //     });
  // }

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
                              onClick={(event) => this.handleSearch(1)}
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
    if (this.props.customSearch && this.props.customSearch.searching) {
      this.handleSearch(page);
    } else {
      if (this.props.reportUrl) {
        this.props.onSearch({
          pageNo: page,
          pageSize: this.props.pagination.pageSize,
        });
        // this.fetchReports(this.props.reportUrl, page, this.props.pagination.pageSize);
      }
    }
  };

  mapCurrentItemWithCustomMap(mappedItem, item, mapReport) {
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
    this.mapSpecialCol(mappedItem, item);
  }

  mapSpecialCol(mappedItem, item) {
    mappedItem.EquipmentInterchangeReceipt =
      item.EquipmentInterchangeReceipt ? (
        <div className="button-receipt">
          <Button color="success" onClick={() => this.openLightBox(item)}>
            <i className="far fa-images"></i>
          </Button>
        </div>
      ) : null;
  }

  openLightBox(item) {
    const dataImages = item.EquipmentInterchangeReceipt
      ? item.EquipmentInterchangeReceipt.split(",")
      : [];
    const preUrrl = import.meta.env.REACT_APP_HOST_URL + "/";
    const dataImagesGallety = (dataImages || []).map((item) => {
      return {
        original: `${preUrrl + item}`,
        thumbnail: `${preUrrl + item}`,
      };
    });
    this.setState({
      isOpen: true,
      dataModal: item,
      dataEquipmentInterchangeReceipt: dataImagesGallety,
    });
  }

  closeBox() {
    this.setState({
      isOpen: false,
    });
  }

  renderEquipmentInterchangeReceipt() {
    const { isOpen, photoIndex, dataModal, dataEquipmentInterchangeReceipt } =
      this.state;
    const isEmpty = !dataEquipmentInterchangeReceipt?.length;
    return (
      <>
        <Row className="align-items-center">
          <Col sm={12}>
            <Row className="mt-1">
              <Col sm={12} md={12} lg={12} xl={4}>
                <Modal
                  isOpen={this.state.isOpen}
                  toggle={() => this.closeBox()}
                  className={"modal-primary modal-lg " + this.props.className}
                >
                  <ModalBody>
                    <div style={{ minHeight: 200 }}>
                      <ImageGallery
                        items={dataEquipmentInterchangeReceipt}
                        showPlayButton={false}
                        showFullscreenButton={false}
                        showBullets={true}
                        showIndex={!isEmpty}
                      />
                      {isEmpty ? (
                        <div className="gallery-empty">
                          Không có phơi phiếu nào
                        </div>
                      ) : null}
                    </div>
                  </ModalBody>
                </Modal>
              </Col>
            </Row>
          </Col>
        </Row>
      </>
    );
  }

  renderColumnsAfterColumnsHasColspan = (colSpanNumber, content, styleName) => {
    let columns = [
      {
        text: `${content}`,
        colSpan: `${colSpanNumber}`,
        style: `${styleName}`,
      },
    ];
    for (let i = 0; i < colSpanNumber - 1; i++) {
      columns.push({ text: "" });
    }
    return columns;
  };

  renderColumnsHasTotalResult = () => {
    let columns = [];
    if (this.state.aggregateColumns.length > 0) {
      const mapValueaggregateColumns = this.state.aggregateColumns.map(
        (aggregateColumn, index) => {
          const aggregateResults = aggregateColumn.aggregateResults;
          return {
            text: `${MyMath.formatNumberToReadableString(aggregateResults[0])}`,
          };
        },
      );
      columns = columns.concat(mapValueaggregateColumns);
    }
    return columns;
  };

  addRowTotalChildrenDocument() {
    let dataRowTotal = [];
    const { displayColumnInfos } = this.props;
    const indexInArrayWithColumnsNameIsTotalAmount = findIndexColumnsInArray(
      displayColumnInfos,
      "TotalAmount",
    );
    const columnsArrayTotalTheFirst = this.renderColumnsAfterColumnsHasColspan(
      indexInArrayWithColumnsNameIsTotalAmount,
      "Tổng",
      "total",
    );

    const indexInArrayWithColumnsNameIsNote = findIndexColumnsInArray(
      displayColumnInfos,
      "Note",
    );
    const colSpanNumberFromNoteColumnsToLast =
      displayColumnInfos && indexInArrayWithColumnsNameIsNote
        ? displayColumnInfos.length - indexInArrayWithColumnsNameIsNote
        : 0;
    const columnsWithNotColSpanLast = this.renderColumnsAfterColumnsHasColspan(
      colSpanNumberFromNoteColumnsToLast,
      "",
      "",
    );
    const arrayColumnsWithTotalResult = this.renderColumnsHasTotalResult();
    dataRowTotal = columnsArrayTotalTheFirst.concat(
      arrayColumnsWithTotalResult,
      columnsWithNotColSpanLast,
    );
    return dataRowTotal;
  }

  addRowTotalChildrenTable() {
    const { displayColumnInfos } = this.props;
    const { aggregateColumns } = this.state;
    const indexInArrayWithColumnsNameIsTotalAmount = findIndexColumnsInArray(
      displayColumnInfos,
      aggregateColumns?.[0]?.index,
    );
    return (
      <React.Fragment>
        <tr>
          <td
            colSpan={indexInArrayWithColumnsNameIsTotalAmount}
            className="text-center col-span-total"
          >
            Tổng
          </td>
          {aggregateColumns.length > 0
            ? aggregateColumns.map((aggregateColumn, index) => {
                const aggregateResults = aggregateColumn.aggregateResults;
                const dataRound = Math.round(aggregateResults[0] / 1000) * 1000;
                const refCol = findIndexColumnsInArray(
                  displayColumnInfos,
                  aggregateColumn.index,
                );
                const nexCol = findIndexColumnsInArray(
                  displayColumnInfos,
                  aggregateColumns?.[index + 1]?.index,
                );
                let ArrayColFake = [];
                const col = nexCol - refCol;
                if (col > 1) {
                  ArrayColFake = Array(col - 1).fill(null);
                }
                return (
                  <Fragment key={index}>
                    <td
                      style={{ verticalAlign: "center" }}
                      className="text-right"
                    >
                      {MyMath.formatNumberToReadableString(dataRound)}
                    </td>
                    {/* fake col */}
                    {ArrayColFake.map((item, i) => {
                      return (
                        <td
                          key={i}
                          style={{ verticalAlign: "center" }}
                          className="text-right"
                        ></td>
                      );
                    })}
                  </Fragment>
                );
              })
            : null}
          <td></td>
        </tr>
        <tr>
          <td
            colSpan={indexInArrayWithColumnsNameIsTotalAmount}
            className="text-center col-span-total"
          >
            Vat 10%
          </td>
          {aggregateColumns.length > 0
            ? aggregateColumns.map((aggregateColumn, index) => {
                const aggregateResults = aggregateColumn.aggregateResults;
                const vatRound =
                  Math.round((aggregateResults[0] * 0.1) / 1000) * 1000;
                const refCol = findIndexColumnsInArray(
                  displayColumnInfos,
                  aggregateColumn.index,
                );
                const nexCol = findIndexColumnsInArray(
                  displayColumnInfos,
                  aggregateColumns?.[index + 1]?.index,
                );
                let ArrayColFake = [];
                const col = nexCol - refCol;
                if (col > 1) {
                  ArrayColFake = Array(col - 1).fill(null);
                }
                return (
                  <Fragment key={index}>
                    <td
                      style={{ verticalAlign: "center" }}
                      className="text-right"
                    >
                      {MyMath.formatNumberToReadableString(vatRound)}
                    </td>
                    {ArrayColFake.map((item, i) => {
                      return (
                        <td
                          key={i}
                          style={{ verticalAlign: "center" }}
                          className="text-right"
                        ></td>
                      );
                    })}
                  </Fragment>
                );
              })
            : null}
          <td></td>
        </tr>
        <tr>
          <td
            colSpan={indexInArrayWithColumnsNameIsTotalAmount}
            className="text-center col-span-total"
          >
            Tổng cộng
          </td>
          {aggregateColumns.length > 0
            ? aggregateColumns.map((aggregateColumn, index) => {
                const aggregateResults = aggregateColumn.aggregateResults;
                const totalRound =
                  Math.round((aggregateResults[0] * 1.1) / 1000) * 1000;
                const refCol = findIndexColumnsInArray(
                  displayColumnInfos,
                  aggregateColumn.index,
                );
                const nexCol = findIndexColumnsInArray(
                  displayColumnInfos,
                  aggregateColumns?.[index + 1]?.index,
                );
                let ArrayColFake = [];
                const col = nexCol - refCol;
                if (col > 1) {
                  ArrayColFake = Array(col - 1).fill(null);
                }
                return (
                  <Fragment key={index}>
                    <td
                      style={{ verticalAlign: "center" }}
                      className="text-right"
                    >
                      {MyMath.formatNumberToReadableString(totalRound)}
                    </td>
                    {ArrayColFake.map((item, i) => {
                      return (
                        <td
                          key={i}
                          style={{ verticalAlign: "center" }}
                          className="text-right"
                        ></td>
                      );
                    })}
                  </Fragment>
                );
              })
            : null}
          <td></td>
        </tr>
      </React.Fragment>
    );
  }

  mapData = (data) => {
    const mapReport = this.props.mapReport;

    const newData = data?.map((item, i) => {
      const mappedItem = {};
      this.mapCurrentItemWithCustomMap(mappedItem, item, mapReport);
      const additionalData = this.props.makeAdditionalDataFunc
        ? this.props.makeAdditionalDataFunc(item, i, this.props.pagination)
        : {};
      return {
        ...mappedItem,
        ...additionalData,
        // stt: (this.props.pagination.pageNo - 1) * this.props.pagination.pageSize + i + 1
      };
    });
    return newData;
  };

  renderTableData() {
    const preprocessingReports = this.props.preprocessingReportsFunc
      ? this.props.preprocessingReportsFunc(
          this.props.reports,
          this.props.pagination,
          this.props.search,
        )
      : this.props.reports;
    let tempIndex = 0;
    const reportsWithAdditionalData = this.mapData(preprocessingReports);
    this.addRowTotalChildrenDocument();
    return (
      <OverlayWrapper active={this.props.loading}>
        <CustomizeTable
          {...this.props}
          id={`${this.props.screenName}TableData`}
          hover
          bordered
          // striped
          responsive
          ref={this.table}
          keepPositionWhenChangeData
          lazyLoading
          dataSource={reportsWithAdditionalData}
          // loading={this.props.loading}
          pageSize={this.props.pageSize ?? this.props.pagination.pageSize}
          column={this.state.displayColumns}
          className={`${styleWithScrollTableV2("max-content-carmanage")} tableScroll_maxV3`}
          pagination={{
            customizable: true,
            // onChange: this.handleOnChangePage,
            total:
              this.props.pagination && this.props.pagination.totalRecord
                ? this.props.pagination.totalRecord
                : 0,
            current: this.props.pagination.pageNo,
          }}
          allowSelection={true}
          summaryBy={{
            label: "Tổng",
            aggregations: getMathByFomule(this.props.displayColumns),
          }}
        >
          {this.props.screenName === "VendorReport"
            ? this.addRowTotalChildrenTable()
            : null}
        </CustomizeTable>
      </OverlayWrapper>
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

  renderTotalByMonths() {
    return (
      <div>
        <Label style={{ fontWeight: "bold", fontSize: 18, marginBottom: 20 }}>
          Tổng kết{" "}
        </Label>
        <Row>
          <Col md={6}>
            {this.props.reports?.length > 0 ? (
              <Table bordered>
                <tbody>
                  <tr>
                    <td style={{ verticalAlign: "center", fontWeight: "bold" }}>
                      Tổng cước phí thực thu
                    </td>
                    <td
                      style={{ verticalAlign: "center" }}
                      className="text-right"
                    >
                      {this.props.tabName === "Báo cáo cước phí theo khách hàng"
                        ? MyMath.formatNumberToReadableString(
                            this.props.sumByCustomer,
                          )
                        : MyMath.formatNumberToReadableString(
                            this.props.sumByTransportCompany,
                          )}
                    </td>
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
      // <OverlayWrapper active={this.props.fetchColumnsLoading}>
      <div>
        {this.renderEquipmentInterchangeReceipt()}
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
                {this.props.paginationTable}
                {/*this.renderTotal()*/}
                {/*this.props.isTotalByMonth ? this.renderTotalByMonths() : null*/}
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
    search: state.reportStore.search,
  };
}

export default connect(mapStateToProps, {
  fetchSetupDialogColumns,
  exportExcel,
  fetchReports,
  resetReport,
  fetchReportsAll,
  setReportSearchParams,
  getSettingInfoByGroupId,
  setValueColumnsSetupDialog,
})(ReportForm);
