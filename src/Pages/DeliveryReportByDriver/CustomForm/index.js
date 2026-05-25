// React DateRangePicker
import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-toastify/dist/ReactToastify.css";
import "./react_dates_overrides.css";
import "./style.css";
import 'moment/locale/vi';

import {
  fetchReports,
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
import { createPdfTableData, downloadExcel } from "commons/exportUtils";
import * as MyMath from "commons/MathUtils";
import {
  getDefaultBrowserDateFormatString,
  renderHeaderReportPrint,
} from "commons/utils";
import { TIME_SHOW_ALERT_MESS } from "const/common";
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

import { checkAddPropertiesColumns, findIndexColumnsInArray } from "./utils";

const CustomizeTable = React.lazy(
  () => import("../../../views/CustomizeTable/CustomizeTable"),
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
    };
  }

  onHandleDateChange(startDate, endDate) {
    this.props.setReportSearchParams({
      startDate: startDate,
      endDate: endDate,
    });
  }

  componentDidMount() {
        moment.locale('vi');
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
    const onChangeFunc = props.onChangeFunc;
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
            onChangeFunc,
          )
        : props.reports;
      extractDataForAggregateColumns(aggregateColumns, preprocessingReports);
      // console.log('getDerivedStateFromProps column change', aggregateColumns);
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
            onChangeFunc,
          )
        : props.reports;
      extractDataForAggregateColumns(aggregateColumns, preprocessingReports);
      // console.log('getDerivedStateFromProps report change', aggregateColumns);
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

  onClickDownloadExcel() {
    downloadExcel(
      `${this.props.screenName}TableData`,
      `${this.props.exportTitle}.xlsx`,
      "Data",
      this.state.displayColumnInfos,
      `${this.props.title}`,
      this.props.dataItems,
    );
  }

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
    const columns = this.createPdfColumnsDataSet(displayColumnsHierachy);
    const data = this.createPdfDataDataSet(displayColumnInfos, reports);
    const dataTotalResult = this.addRowTotalChildrenDocument();
    const totalWidth = displayColumnInfos.reduce((acc, element) => {
      return acc + element.Size;
    }, 0);
    // console.log('totalWidth = ', totalWidth);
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
        {
          style: "tableExample",
          table: {
            widths: displayColumnInfos.map((column, index) => {
              let size = (column.Size / totalWidth) * 900;
              if (index === displayColumnInfos.length - 1) {
                size = "*";
              }
              // console.log(`size of ${column.ColumnName} = ${size}`);
              return size;
            }),
            body: [...columns, ...data, dataTotalResult],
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
    // console.log('docDefinition', docDefinition);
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
    const { fixedPdfColumns } = this.props;
    const displayColumnInfos = fixedPdfColumns
      ? extractDisplayColumnInfo(fixedPdfColumns)
      : this.state.displayColumnInfos;
    const displayColumnsHierachy = decodeColumnsTree(
      fixedPdfColumns ? fixedPdfColumns : this.state.displayColumns,
    );
    let preprocessingReports = this.props.reports;
    if (this.props.preprocessingReportsFunc) {
      preprocessingReports = this.props.preprocessingReportsFunc(
        this.props.reports,
        this.props.pagination,
        this.props.search,
        this.props.onChangeFunc,
      );
    }
    const docDefinition = this.createDocDefinition(
      displayColumnInfos,
      displayColumnsHierachy,
      preprocessingReports,
    );
    if (type === "Pdf")
      pdfMake
        .createPdf(docDefinition)
        .download(`${this.props?.exportTitle}.pdf`);
    else pdfMake.createPdf(docDefinition).print();
  }

  onClickPrintPdf() {
    // const displayColumnInfos = this.state.displayColumnInfos;
    // const displayColumnInfos = extractDisplayColumnInfo(this.state.displayColumns);
    // const displayColumnsHierachy = decodeColumnsTree(this.state.displayColumns);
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
            <div style={{ float: "right" }}>
              {/* {this.renderPdfDownload()} */}

              <Button
                className="btn"
                disabled={this.props.loading}
                onClick={(event) => this.onClickDownloadExcel()}
              >
                <i className="fa fa-file-excel" style={{ color: "green" }}></i>{" "}
                Excel
              </Button>
              <Button
                className="btn"
                disabled={this.props.loading}
                onClick={(event) => this.onClickDownloadPdf("Pdf")}
              >
                <i className="fa fa-file-pdf" style={{ color: "red" }}></i> Pdf
              </Button>
              <Button
                className="btn"
                disabled={this.props.loading}
                onClick={(event) => this.onClickPrintPdf()}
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
            text: `${this.renderResult(aggregateResults[0])}`,
          };
        },
      );
      columns = columns.concat(mapValueaggregateColumns);
    }
    return columns;
  };

  renderResult = (number) => {
    if (!number) {
      if (number === 0) return 0;
      return "";
    } else {
      return MyMath.formatNumberToReadableString(number);
    }
  };

  addRowTotalChildrenDocument() {
    let dataRowTotal = [];
    const { displayColumnInfos } = this.props;
    const indexInArrayWithColumnsNameIsQuantity = findIndexColumnsInArray(
      displayColumnInfos,
      "Quantity",
    );
    const columnsArrayTotalTheFirst = this.renderColumnsAfterColumnsHasColspan(
      indexInArrayWithColumnsNameIsQuantity,
      "Tổng",
      "total",
    );
    const arrayColumnsWithTotalResult = this.renderColumnsHasTotalResult();
    dataRowTotal = columnsArrayTotalTheFirst.concat(
      arrayColumnsWithTotalResult,
    );
    return dataRowTotal;
  }

  addRowTotalChildrenTable() {
    const { displayColumnInfos } = this.props;
    const indexInArrayWithColumnsNameIsQuantity = findIndexColumnsInArray(
      displayColumnInfos,
      "Quantity",
    );
    return (
      <React.Fragment>
        <tr>
          <td
            colSpan={indexInArrayWithColumnsNameIsQuantity}
            className="text-center col-span-total"
          >
            Tổng
          </td>
          {this.state.aggregateColumns.length > 0
            ? this.state.aggregateColumns.map((aggregateColumn, index) => {
                const aggregateResults = aggregateColumn.aggregateResults;
                return (
                  <Fragment key={index}>
                    <td
                      style={{ verticalAlign: "center" }}
                      className="text-right"
                    >
                      {MyMath.formatNumberToReadableString(aggregateResults[0])}
                    </td>
                  </Fragment>
                );
              })
            : null}
        </tr>
      </React.Fragment>
    );
  }

  renderTableData() {
    const mapReport = this.props.mapReport;
    const preprocessingReports = this.props.preprocessingReportsFunc
      ? this.props.preprocessingReportsFunc(
          this.state.reports,
          this.props.pagination,
          this.props.search,
          this.props.onChangeFunc,
        )
      : this.state.reports;
    const reportsWithAdditionalData = preprocessingReports.map((item, i) => {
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
    console.log("render item", this.state.reports);
    // console.log(reportsWithAdditionalData);
    return (
      <div>
        <CustomizeTable
          id={`${this.props.screenName}TableData`}
          hover
          bordered
          // striped
          responsive
          ref={this.table}
          lazyLoading
          dataSource={reportsWithAdditionalData}
          loading={this.props.loading}
          pageSize={this.props.pagination.pageSize}
          column={this.state.displayColumns}
          className="max-content-carmanage"
          pagination={{
            customizable:
              this.props.loading ||
              this.props.pagination.totalPage <= 1 ||
              this.props.isDisablePagination,
            onChange: this.handleOnChangePage,
            total:
              this.props.pagination && this.props.pagination.totalRecord
                ? this.props.pagination.totalRecord
                : 0,
            current: this.props.pagination.pageNo,
          }}
          allowSelection={true}
        >
          {this.addRowTotalChildrenTable()}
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
            <Card>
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
  const settings = {
    Status: {
      bodyStyle: {
        textAlign: "center",
      },
    },
  };
  return {
    ...state.reportStore,
    loading: state.reportStore.loading || state.setupDialogStore.loading,
    // fetchColumnsLoading: state.setupDialogStore.fetchColumnsLoading,
    reportAlertMessage: state.reportStore.alertMessage,
    setupDialogAlertMessage: state.setupDialogStore.alertMessage,
    columns: state.setupDialogStore.originalColumns,
    displayColumns: addProperty(
      state.setupDialogStore.displayColumns,
      settings,
    ),
    displayColumnInfos: state.setupDialogStore.displayColumnInfos,
    // flattedColumns: state.setupDialogStore.flattedColumns
    dataItems: state.settingInfoStore.dataItems,
    search: state.reportStore.search,
    columnsRenderSettingDialog: state.setupDialogStore.columns,
  };
}

export default connect(mapStateToProps, {
  fetchSetupDialogColumns,
  fetchReports,
  resetReport,
  setReportSearchParams,
  getSettingInfoByGroupId,
  setValueColumnsSetupDialog,
})(ReportForm);
