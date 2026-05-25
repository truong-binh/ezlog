import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-toastify/dist/ReactToastify.css";
import "./react_dates_overrides.css";
import "./style.css";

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
  addProperty,
  decodeColumnsTree,
  extractAggregateColumns,
  extractDataForAggregateColumns,
  extractDisplayColumnInfo,
} from "commons/columnTreeUtils";
import exportExcel from "commons/export/exportExcel";
import { createPdfTableData, downloadExcel } from "commons/exportUtils";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import {
  createTableDocToPdfCustomer,
  getDefaultBrowserDateFormatString,
  renderHeaderReportPrint,
} from "commons/utils";
import { fommatCurrency } from "commons/ValidateEditable";
import { TIME_SHOW_ALERT_MESS } from "const/common";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import moment from "moment";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import React, { Fragment } from "react";
import { DateRangePicker } from "react-dates";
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
  Row,
} from "reactstrap";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";
import { FilePdfOutlined, PrinterOutlined, SettingOutlined } from '@ant-design/icons';

import {
  COLUMN_NAME_IS_OIL_EXIST,
  findIndexColumnsInArray,
  mapCurrentItemWithCustomMap,
  mapDataResponseWithColumnsIndex,
  mapReportAdditionalData,
  updateColumnsFollowDataChange,
} from "./utils";
import { Tooltip } from "antd";

const CustomizeTable = React.lazy(
  () => import("../../../../views/CustomizeTable/CustomizeTable"),
);
pdfMake.vfs = pdfFonts;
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
      disableExcel: false,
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
          this.fetchReports(
            this.props.reportUrl,
            1,
            this.props.pagination.pageSize,
            this.props.initializeFetchParams,
          );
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
    const reportsWithAdditionalData = mapReportAdditionalData(props);
    const displayColumnsAfterAddprorerty = updateColumnsFollowDataChange(
      props,
      reportsWithAdditionalData,
    );
    const columnsRenderSetupDialogAfterAddprorerty = props.customSettings
      ? addProperty(props.columnsRenderSettingDialog, props.customSettings)
      : props.columnsRenderSettingDialog;
    const displayColumnsInfoAfterAddedColumns = extractDisplayColumnInfo(
      displayColumnsAfterAddprorerty,
    );
    const aggregateColumns = extractAggregateColumns(
      displayColumnsInfoAfterAddedColumns,
    );
    const reportDataValueMapWithIndexColumns = mapDataResponseWithColumnsIndex(
      reportsWithAdditionalData,
    );
    const displayColumnInfos = displayColumnsInfoAfterAddedColumns;
    // const preprocessingReports = props.preprocessingReportsFunc
    //   ? props.preprocessingReportsFunc(reportDataValueMapWithIndexColumns, 'hello')
    //   : reportDataValueMapWithIndexColumns;
    const preprocessingReports = reportDataValueMapWithIndexColumns;
    const displayColumns = addAlignmentStyleForDisplayColumns(
      props,
      displayColumnsAfterAddprorerty,
    );
    extractDataForAggregateColumns(aggregateColumns, preprocessingReports);
    resultState = {
      ...state,
      aggregateColumns: aggregateColumns,
    };

    if (props.columns !== state.columns) {
      props.setValueColumnsSetupDialog(
        displayColumnsAfterAddprorerty,
        columnsRenderSetupDialogAfterAddprorerty,
      );
      resultState = {
        ...resultState,
        reports: props.reports,
        columns: props.columns,
        displayColumns: displayColumns,
        displayColumnInfos: displayColumnInfos,
      };
    } else if (props.reports !== state.reports) {
      //   const displayColumns = addAlignmentStyleForDisplayColumns(props, displayColumnsAfterAddprorerty);
      props.setValueColumnsSetupDialog(
        displayColumnsAfterAddprorerty,
        columnsRenderSetupDialogAfterAddprorerty,
      );
      resultState = {
        ...resultState,
        reports: props.reports,
        displayColumns: displayColumns,
        displayColumnInfos: displayColumnInfos,
      };
    }
    if (
      props.showSearch !== undefined &&
      props.showSearch !== null &&
      props.showSearch !== state.showSearch
    ) {
      resultState = {
        ...resultState,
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

  onClickDownloadExcel = async (date = this.props.excelPayload) => {
    downloadExcel(
      `${this.props.screenName}TableData`,
      `${this.props.exportTitle}.xlsx`,
      "Data",
      this.state.displayColumnInfos,
      `${this.props.title}`,
      this.props.dataItems,
      null,
      null,
      1,
    );
    // this.setState({ disableExcel: true });
    // const reportUrl = this.props.searchUrl;
    // const { pageNo, pageSize } = this.props.pagination;
    // const fromDate = date.fromDate;
    // const toDate = date.toDate;
    // const params = { fromDate, toDate, page: pageNo, pageSize: pageSize, reportUrl };
    // try {
    //   const resultsAll = await GetAllDataDowload(params, this.props?.fetchReportsAll);
    //   const reportsWithAdditionalData = mapReportAdditionalData(this.props);
    //   const reportDataValueMapWithIndexColumns = mapDataResponseWithColumnsIndex(reportsWithAdditionalData);
    //   exportExcel({
    //     data: this.rerendingReport(reportDataValueMapWithIndexColumns, resultsAll),
    //     displayColumnInfos: this.state.displayColumns,
    //     sheetName: `${this.props.reportTitle}`,
    //     title: `${this.props.reportTitle}`,
    //     companyInfo: this.props.dataItems
    //   });
    //   this.setState({ disableExcel: false });
    // } catch (err) {
    //   console.log(err);
    // }
  };

  createPdfDataDataSet(displayColumnInfos, reports) {
    let data = [[]];
    const mapReport = this.props.mapReport;
    if (reports && reports.length > 0) {
      const { pageNo, pageSize } = this.props.pagination;
      const exportReports = reports.map((report, index) => ({
        ...report,
        STT: (pageNo - 1) * pageSize + index + 1,
      }));
      data = createPdfTableData(displayColumnInfos, exportReports, mapReport);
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
          ...span,
        };
      });
    });
  }

  createDocDefinition(displayColumnInfos, displayColumnsHierachy, reports) {
    // const columns = this.createPdfColumnsDataSet(displayColumnsHierachy);
    // const data = this.createPdfDataDataSet(displayColumnInfos, reports);
    const defaultStyle = {
      th: {
        bold: true,
        fillColor: "#EEEEEE",
        color: "black",
        background: "#EEEEEE",
      },
      table: { fontSize: 10 },
      span: { bold: false, fontSize: 10, color: "black" },
      a: "",
      PageType: { pageSize: "A3", pageOrientation: "landscape" },
    };
    const table = createTableDocToPdfCustomer(
      `${this.props.screenName}TableData`,
      defaultStyle,
    );
    // const reportsWithAdditionalData = mapReportAdditionalData(this.props);
    // const prevRemain =
    //   reportsWithAdditionalData && reportsWithAdditionalData[0] ? reportsWithAdditionalData[0].PrevRemain : 0;
    // const totalWastageRate =
    //   reportsWithAdditionalData && reportsWithAdditionalData[0]
    //     ? reportsWithAdditionalData[0].TotalWastageRateImport
    //     : 0;

    // const totalOilExist = this.getTotalField(COLUMN_NAME_IS_OIL_EXIST);
    // const diff = parseFloat(totalOilExist) - parseFloat(totalWastageRate);
    // const dataTotalResult = this.addRowTotalHasAggregateColumnsDocument();
    // const dataTotalOilExist = this.addRowTotalColumnsDocument('Kỳ trước chuyển sang', prevRemain);
    // const dataTotalWastageRate = this.addRowTotalColumnsDocument('Tổng khấu hao', totalWastageRate);
    // const dataTotalDiff = this.addRowTotalColumnsDocument('Còn lại', diff.toFixed(2));

    // const totalWidth = displayColumnInfos.reduce((acc, element) => {
    //   return acc + element.Size;
    // }, 0);
    console.log(table);
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        { text: this.props.reportTitle.toUpperCase(), style: "header" },
        "",
        { text: this.props.subTitle.toUpperCase(), style: "subHeaderTitle" },
        "",
        { text: this.props.tableTitle, style: "subtitle" },
        "",
        table,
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
          alignment: "left",
          bold: true,
        },
      },
      defaultStyle: {
        // alignment: 'justify'
      },
    };
    return docDefinition;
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
        this.props.columns,
      );
    }
    const reportDataValueMapWithIndexColumns =
      mapDataResponseWithColumnsIndex(preprocessingReports);
    const docDefinition = this.createDocDefinition(
      displayColumnInfos,
      displayColumnsHierachy,
      reportDataValueMapWithIndexColumns,
    );
    if (type === "Pdf")
      pdfMake
        .createPdf(docDefinition)
        .download(`${this.props?.exportTitle}.pdf`);
    else pdfMake.createPdf(docDefinition).print();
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
              {/* {this.renderPdfDownload()} */}

              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.onClickDownloadExcel();
                }}
              />

              <Tooltip title="Pdf">
                <Button
                  className="second-btn"
                  disabled={this.props.loading}
                  onClick={(event) => this.onClickDownloadPdf("Pdf")}
                >
                  <FilePdfOutlined style={{ color: "red" }}/>
                </Button>
              </Tooltip>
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
      .then((res) => {})
      .catch((err) => {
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
          if (aggregateColumn.ColumnName === COLUMN_NAME_IS_OIL_EXIST) {
            return {
              text: `${fommatCurrency(aggregateResults[0]?.toFixed(2) ?? 0)}`,
            };
          } else {
            return {
              text: `${fommatCurrency(aggregateResults[0])}`,
            };
          }
        },
      );
      columns = columns.concat(mapValueaggregateColumns);
    }
    return columns;
  };

  // TODO: add total row has aggreate columns for print pdf
  addRowTotalHasAggregateColumnsDocument() {
    let dataRowTotal = [];
    const { displayColumnInfos } = this.state;
    const indexInArrayWithColumnsNameIsLoss = findIndexColumnsInArray(
      displayColumnInfos,
      "BillCode",
    );
    const indexInArrayWithColumnsNameIsStatus = findIndexColumnsInArray(
      displayColumnInfos,
      "OliStationIndex",
    );
    const colSpanNumberFromStatusColumnsToLast =
      displayColumnInfos && indexInArrayWithColumnsNameIsStatus
        ? displayColumnInfos.length - indexInArrayWithColumnsNameIsStatus
        : 0;
    const columnsArrayTotalTheFirst = this.renderColumnsAfterColumnsHasColspan(
      indexInArrayWithColumnsNameIsLoss + 1,
      "Tổng",
      "total",
    );
    const arrayColumnsWithTotalResult = this.renderColumnsHasTotalResult();
    const columnsWithNotColSpanTheLast =
      this.renderColumnsAfterColumnsHasColspan(
        colSpanNumberFromStatusColumnsToLast,
        "",
        "",
      );
    dataRowTotal = columnsArrayTotalTheFirst.concat(
      arrayColumnsWithTotalResult,
      columnsWithNotColSpanTheLast,
    );
    return dataRowTotal;
  }

  // TODO: add total columns for print pdf
  addRowTotalColumnsDocument = (field, value) => {
    let dataRowTotal = [];
    const { displayColumnInfos } = this.state;
    const indexInArrayWithColumnsNameIsOutOilImport = findIndexColumnsInArray(
      displayColumnInfos,
      "OutOilImport",
    );
    const indexInArrayWithColumnsNameIsStatus = findIndexColumnsInArray(
      displayColumnInfos,
      "OliStationIndex",
    );
    const colSpanNumberFromStatusColumnsToLast =
      displayColumnInfos && indexInArrayWithColumnsNameIsStatus
        ? displayColumnInfos.length - indexInArrayWithColumnsNameIsStatus
        : 0;
    const columnsArrayTotalTheFirst = this.renderColumnsAfterColumnsHasColspan(
      indexInArrayWithColumnsNameIsOutOilImport + 1,
      field,
      "total",
    );
    const arrayColumnsWithTotalResult = [{ text: `${value}` }];
    const columnsWithNotColSpanTheLast =
      this.renderColumnsAfterColumnsHasColspan(
        colSpanNumberFromStatusColumnsToLast,
        "",
        "",
      );
    dataRowTotal = columnsArrayTotalTheFirst.concat(
      arrayColumnsWithTotalResult,
      columnsWithNotColSpanTheLast,
    );
    return dataRowTotal;
  };

  // TODO: add total row has aggreate columns for customizeTable
  addRowTotalHasAggregateColumns() {
    const { displayColumnInfos } = this.state;
    // calculating row-span for Summary row
    const indexInArrayWithColumnsNameIsLoss = findIndexColumnsInArray(
      displayColumnInfos,
      "BillCode",
    );
    const indexInArrayWithColumnsNameIsOliStationIndex =
      findIndexColumnsInArray(displayColumnInfos, "OliStationIndex");
    const colSpanNumberFromStatusColumnsToLast =
      displayColumnInfos && indexInArrayWithColumnsNameIsOliStationIndex
        ? displayColumnInfos.length -
          indexInArrayWithColumnsNameIsOliStationIndex
        : 0;

    return (
      <React.Fragment>
        <tr>
          <td
            colSpan={indexInArrayWithColumnsNameIsLoss + 1}
            className="text-left col-span-total"
          >
            Tổng
          </td>
          {this.state.aggregateColumns.length > 0
            ? this.state.aggregateColumns.map((aggregateColumn, index) => {
                const aggregateResults = aggregateColumn.aggregateResults;
                // console.log('aggregateResults', aggregateColumn, aggregateResults);
                return (
                  <Fragment key={index}>
                    <td
                      style={{ verticalAlign: "center" }}
                      className="text-right"
                    >
                      {fommatCurrency(aggregateResults[0])}
                    </td>
                  </Fragment>
                );
              })
            : null}
          <td colSpan={colSpanNumberFromStatusColumnsToLast}></td>
        </tr>
      </React.Fragment>
    );
  }

  // TODO: add total row for customizeTable
  addRowTotalResult = (contentRow, value) => {
    const { displayColumnInfos } = this.state;
    const indexInArrayWithColumnsNameIsLoss = findIndexColumnsInArray(
      displayColumnInfos,
      "OutOilImport",
    );
    const indexInArrayWithColumnsNameIsOliStationIndex =
      findIndexColumnsInArray(displayColumnInfos, "OliStationIndex");
    const colSpanNumberFromStatusColumnsToLast =
      displayColumnInfos && indexInArrayWithColumnsNameIsOliStationIndex
        ? displayColumnInfos.length -
          indexInArrayWithColumnsNameIsOliStationIndex
        : 0;
    return (
      <React.Fragment>
        <tr>
          <td
            colSpan={indexInArrayWithColumnsNameIsLoss + 1}
            className="text-left col-span-total"
          >
            {contentRow}
          </td>
          <td className="text-right">{fommatCurrency(value)}</td>
          <td colSpan={colSpanNumberFromStatusColumnsToLast}></td>
        </tr>
      </React.Fragment>
    );
  };

  getTotalField = (field) => {
    const { aggregateColumns } = this.state;
    const indexColumn = findIndexColumnsInArray(aggregateColumns, field);
    const item = aggregateColumns[indexColumn];
    const total = aggregateColumns && item ? item.aggregateResults[0] : 0;
    return total;
  };

  rerendingReport(reportDataValueMapWithIndexColumns) {
    let renderingReports = reportDataValueMapWithIndexColumns.map((item) => {
      const mappedItem = {};
      mapCurrentItemWithCustomMap(mappedItem, item, this.props.mapReport);
      return {
        ...mappedItem,
      };
    });
    return renderingReports;
  }

  renderTableData() {
    const reportsWithAdditionalData = mapReportAdditionalData(this.props);
    const reportDataValueMapWithIndexColumns = mapDataResponseWithColumnsIndex(
      reportsWithAdditionalData,
    );
    const prevRemain =
      reportsWithAdditionalData && reportsWithAdditionalData[0]
        ? reportsWithAdditionalData[0].PrevRemain
        : 0;
    const totalWastageRate =
      reportsWithAdditionalData && reportsWithAdditionalData[0]
        ? reportsWithAdditionalData[0].TotalWastageRateImport
        : 0;
    let renderingReports = this.rerendingReport(
      reportDataValueMapWithIndexColumns,
    );

    const totalOilExist = this.getTotalField(COLUMN_NAME_IS_OIL_EXIST);
    const diff = parseFloat(totalOilExist) - parseFloat(totalWastageRate);

    this.addRowTotalHasAggregateColumnsDocument();
    return (
      <div>
        <CustomizeTable
          {...this.props}
          id={`${this.props.screenName}TableData`}
          hover
          bordered
          // striped
          responsive
          ref={this.table}
          lazyLoading
          dataSource={renderingReports}
          loading={this.props.loading}
          pageSize={this.props.pagination.pageSize}
          column={this.state.displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          pagination={{
            // customizable: this.props.loading || this.props.pagination.totalPage <= 1 || this.props.isDisablePagination,
            customizable: true,
            onChange: this.handleOnChangePage,
            total:
              this.props.pagination && this.props.pagination.totalRecord
                ? this.props.pagination.totalRecord
                : 0,
            current: this.props.pagination.pageNo,
          }}
          allowSelection={true}
          dataCustomColumnsAndRow={this.addRowTotalResult(
            "Kỳ trước chuyển sang",
            prevRemain,
          )}
        >
          {this.addRowTotalHasAggregateColumns()}
          {this.addRowTotalResult(
            "Tổng lượng hao hụt",
            fommatCurrency(totalWastageRate),
          )}
          {this.addRowTotalResult("Còn lại", fommatCurrency(diff))}
        </CustomizeTable>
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
                {this.props.renderPagination}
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
    reportAlertMessage: state.reportStore.alertMessage,
    setupDialogAlertMessage: state.setupDialogStore.alertMessage,
    columns: state.setupDialogStore.originalColumns,
    displayColumns: state.setupDialogStore.displayColumns,
    displayColumnInfos: state.setupDialogStore.displayColumnInfos,
    dataItems: state.settingInfoStore.dataItems,
    columnsRenderSettingDialog: state.setupDialogStore.columns,
  };
}

export default connect(mapStateToProps, {
  fetchSetupDialogColumns,
  fetchReports,
  fetchReportsAll,
  resetReport,
  setReportSearchParams,
  getSettingInfoByGroupId,
  setValueColumnsSetupDialog,
})(ReportForm);
