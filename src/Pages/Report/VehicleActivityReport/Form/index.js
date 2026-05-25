// React DateRangePicker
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
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { actionGetAllUnitType } from "actions/unittype";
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
import { formatNumberToReadableString, numberOf } from "commons/MathUtils";
import {
  createTableDocToPdfCustomer,
  getDefaultBrowserDateFormatString,
  renderHeaderReportPrint,
  renderSignPaymentSettlement,
} from "commons/utils";
import {
  AGGREGATE_FUNC_NAMES,
  AGGREGATE_FUNCS,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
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
  Label,
  Row,
  Table,
} from "reactstrap";
// import FileDownload from 'js-file-download';
// import FileSaver from 'file-saver';
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

// import httpClient from '../../../../HttpClient';
//----------------------------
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
      .catch((err) => {
        toast.error(this.props.setupDialogAlertMessage, {
          containerId: "reportNotificationToast",
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
    this.props.getSettingInfoByGroupId(2);
    if (this.props.isAdvance) {
      this.props.actionGetAllUnitType();
    }
  }

  componentWillUnmount() {
    this.props.resetReport();
  }

  static getDerivedStateFromProps(props, state) {
    let resultState = state;
    if (props.columns !== state.columns) {
      const displayColumns = addAlignmentStyleForDisplayColumns(
        props,
        props.displayColumns,
      );
      const displayColumnInfos = props.displayColumnInfos;
      const aggregateColumns = extractAggregateColumns(displayColumnInfos);
      const preprocessingReports = props.preprocessingReportsFunc
        ? props.preprocessingReportsFunc(
            props.reports,
            props.pagination,
            props.activeTab,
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
            props.activeTab,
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

  onClickDownloadExcel = async () => {
    // downloadExcel(
    //   `${this.props.screenName}TableData`,
    //   `${this.props.exportTitle}.xlsx`,
    //   'Data',
    //   this.state.displayColumnInfos,
    //   `${this.props.exportTitle ?? this.props.title}`,
    //   this.props.dataItems
    // );
    this.setState({ disableExcel: true });
    const reportUrl = this.props.searchUrl;
    const { pageNo, pageSize } = this.props.pagination;
    const date = this.props.customSearch.extractSearchParams(this.props.search);
    const fromDate = date.fromDate;
    const toDate = date.toDate;
    const params = { fromDate, toDate, pageNo, pageSize, reportUrl };
    try {
      const resultsAll = await GetAllDataDowload(
        params,
        this.props?.fetchReportsAll,
      );
      const preprocessingReports = this.props.preprocessingReportsFunc
        ? this.props.preprocessingReportsFunc(
            resultsAll,
            this.props.pagination,
            this.props.activeTab,
          )
        : resultsAll;
      this.props.exportExcel({
        data: this.mapData(preprocessingReports),
        displayColumnInfos: this.state.displayColumnInfos,
        sheetName: `${this.props.exportTitle}`,
        title: `${this.props.exportTitle}`,
        companyInfo: this.props.dataItems,
        formulas: this.props.summaryBy.aggregations.reduce(
          (a, v) => ({ ...a, [v.index]: "sum" }),
          {},
        ),
      });
      this.setState({ disableExcel: false });
    } catch (error) {
      console.log(error);
    }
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
          bold: true,
          fillColor: "#EEEEEE",
          color: "black",
          background: "#EEEEEE",
          width: { wpx: column.Size },
          ...span,
        };
      });
    });
  }

  createDocDefinition(displayColumnInfos, displayColumnsHierachy, reports) {
    // const columns = this.createPdfColumnsDataSet(displayColumnsHierachy);
    // const data = this.createPdfDataDataSet(displayColumnInfos, reports);
    // const totalWidth = displayColumnInfos.reduce((acc, element) => {
    //   return acc + element.Size;
    // }, 0);
    // console.log('totalWidth = ', totalWidth);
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
      PageType: { pageSize: "A4", pageOrientation: "portrait" },
    };
    const size = "auto";
    const table = createTableDocToPdfCustomer(
      `${this.props.screenName}TableData`,
      defaultStyle,
      size,
    );
    const docDefinition = {
      pageSize: "A4",
      pageOrientation: "portrait",
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        { text: this.props.reportTitle.toUpperCase(), style: "header" },
        "",
        { text: this.props.tableTitle, style: "subtitle" },
        "",
        // {
        //   style: 'tableExample',
        //   table: {
        //     widths: displayColumnInfos.map((column, index) => {
        //       let size = (column.Size / totalWidth) * 900;
        //       if (index === displayColumnInfos.length - 1) {
        //         size = '*';
        //       }
        //       // console.log(`size of ${column.ColumnName} = ${size}`);
        //       return size;
        //     }),
        //     body: [...columns, ...data]
        //   }
        // },
        table,
        {
          text: ".........., ngày ..... tháng ..... năm 20.....",
          style: "author",
        },
        // {
        //   text: 'Người lập phiếu\u200B\t\u200B\t\u200B\t\u200B\t\u200B\t',
        //   style: 'author'
        // },
        renderSignPaymentSettlement(),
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
        tableExample: {
          margin: [0, 0, 0, 5],
          // fontSize: 9
        },
        author: {
          italics: true,
          alignment: "right",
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
    // const displayColumnInfos = extractDisplayColumnInfo(this.state.displayColumns);
    const { fixedPdfColumns } = this.props;
    const displayColumnInfos = fixedPdfColumns
      ? extractDisplayColumnInfo(fixedPdfColumns)
      : this.state.displayColumnInfos;
    const displayColumnsHierachy = decodeColumnsTree(
      fixedPdfColumns ? fixedPdfColumns : this.state.displayColumns,
    );
    let preprocessingReports = this.props.reports;
    const advanceReportsData = (
      this.props.screenName === "AdvanceReport"
        ? preprocessingReports[0]
        : this.props.reports
    ).map((report, index) => {
      return {
        ...report,
        STT: index + 1,
        Date: report.DateImport
          ? moment(report.DateImport).format("DD/MM/yyyy")
          : null,
        ConsignmentCode: report.Consignment
          ? report.Consignment.ConsignmentCode
          : "",
        FeeName: report.Content ? report.Content : "",
        Unit: report.Unit ? report.Unit.UnitName : "",
        TotalMoney: report.TotalMoney
          ? formatNumberToReadableString(report.TotalMoney)
          : 0,
        DeliveryDate: report.OrderDate
          ? moment(report.OrderDate).format("DD/MM/yyyy")
          : null,
        RemainMoney: report.PreMonthMoneyExists
          ? formatNumberToReadableString(report.PreMonthMoneyExists)
          : 0,
        Accountant:
          report.Accountant &&
          report.Accountant.FirstName &&
          report.Accountant.LastName
            ? `${report.Accountant.FirstName} ${report.Accountant.LastName}`
            : "",
        ReceivedName:
          report.Receiver &&
          report.Receiver.FirstName &&
          report.Receiver.LastName
            ? `${report.Receiver.FirstName} ${report.Receiver.LastName}`
            : "",
        Quantity: report.Amount ? report.Amount : 0,
        UnitPrice: report.Price
          ? formatNumberToReadableString(report.Price)
          : 0,
        ResidualMoney: report.CurrentMoney
          ? formatNumberToReadableString(report.CurrentMoney)
          : 0,
        Note: report.Description ? report.Description : "",
      };
    });
    if (
      this.props.preprocessingReportsFunc
      // this.props.preprocessingReportsFunc.name ===
      //   preprocessingReportsForSummary.name
    ) {
      preprocessingReports = this.props.preprocessingReportsFunc(
        this.props.reports,
        this.props.pagination,
        this.props.activeTab,
      );
    }
    const docDefinition = this.createDocDefinition(
      displayColumnInfos,
      displayColumnsHierachy,
      this.props.isAdvance ? advanceReportsData : preprocessingReports,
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
          <Card
            style={{ ...cardBorderStyle }}
            className={styleWithScrollTable("max-content-carmanage")}
          >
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

  calculateSummaryRevenue = (reports) => {
    return {
      TotalTruckingFee:
        reports?.length > 0
          ? reports.reduce((a, b) => ({
              TruckingFee: numberOf(a.TruckingFee) + numberOf(b.TruckingFee),
            }))
          : 0,
      TotalOverTimeMoney:
        reports?.length > 0
          ? reports.reduce((a, b) => ({
              OverTimeMoney:
                numberOf(a.OverTimeMoney) + numberOf(b.OverTimeMoney),
            }))
          : 0,
      TotalOilMoney:
        reports?.length > 0
          ? reports.reduce((a, b) => ({
              OilMoney: numberOf(a.OilMoney) + numberOf(b.OilMoney),
            }))
          : 0,
      TotalTravelAllowance:
        reports?.length > 0
          ? reports.reduce((a, b) => ({
              TravelAllowance:
                numberOf(a.TravelAllowance) + numberOf(b.TravelAllowance),
            }))
          : 0,
      TotalBasicSalary:
        reports?.length > 0
          ? reports.reduce((a, b) => ({
              BasicSalary: numberOf(a.BasicSalary) + numberOf(b.BasicSalary),
            }))
          : 0,
      TotalRepairingFee:
        reports?.length > 0
          ? reports.reduce((a, b) => ({
              RepairingFee: numberOf(a.RepairingFee) + numberOf(b.RepairingFee),
            }))
          : 0,
      TotalRegistrationFee:
        reports?.length > 0
          ? reports.reduce((a, b) => ({
              RegistrationFee:
                numberOf(a.RegistrationFee) + numberOf(b.RegistrationFee),
            }))
          : 0,
      TotalInsurance:
        reports?.length > 0
          ? reports.reduce((a, b) => ({
              Insurance: numberOf(a.Insurance) + numberOf(b.Insurance),
            }))
          : 0,
      TotalBankingFee:
        reports?.length > 0
          ? reports.reduce((a, b) => ({
              BankingFee: numberOf(a.BankingFee) + numberOf(b.BankingFee),
            }))
          : 0,
      TotalLocationFee:
        reports?.length > 0
          ? reports.reduce((a, b) => ({
              LocationFee: numberOf(a.LocationFee) + numberOf(b.LocationFee),
            }))
          : 0,
      TotalOtherFee:
        reports?.length > 0
          ? reports.reduce((a, b) => ({
              OtherFee: numberOf(a.OtherFee) + numberOf(b.OtherFee),
            }))
          : 0,
      TotalTotal:
        reports?.length > 0
          ? reports.reduce((a, b) => ({
              Total: numberOf(a.Total) + numberOf(b.Total),
            }))
          : 0,
    };
  };

  renderSummaryRevenue = (report) => {
    return (
      <tr className="total-td">
        <td colSpan="3"></td>
        <td>Tổng:</td>
        <td className="fomat_currency">
          {MyMath.formatNumberToReadableString(
            report.TotalTruckingFee.TruckingFee,
          )}
        </td>
        <td className="fomat_currency">
          {MyMath.formatNumberToReadableString(
            report.TotalOverTimeMoney.OverTimeMoney,
          )}
        </td>
        <td className="fomat_currency">
          {MyMath.formatNumberToReadableString(report.TotalOilMoney.OilMoney)}
        </td>
        <td className="fomat_currency">
          {MyMath.formatNumberToReadableString(
            report.TotalTravelAllowance.TravelAllowance,
          )}
        </td>
        <td className="fomat_currency">
          {MyMath.formatNumberToReadableString(
            report.TotalBasicSalary.BasicSalary,
          )}
        </td>
        <td className="fomat_currency">
          {MyMath.formatNumberToReadableString(
            report.TotalRepairingFee.RepairingFee,
          )}
        </td>
        <td className="fomat_currency">
          {MyMath.formatNumberToReadableString(
            report.TotalRegistrationFee.RegistrationFee,
          )}
        </td>
        <td className="fomat_currency">
          {MyMath.formatNumberToReadableString(report.TotalInsurance.Insurance)}
        </td>
        <td className="fomat_currency">
          {MyMath.formatNumberToReadableString(
            report.TotalBankingFee.BankingFee,
          )}
        </td>
        <td className="fomat_currency">
          {MyMath.formatNumberToReadableString(
            report.TotalLocationFee.LocationFee,
          )}
        </td>
        <td className="fomat_currency">
          {MyMath.formatNumberToReadableString(report.TotalOtherFee.OtherFee)}
        </td>
        <td className="fomat_currency">
          {MyMath.formatNumberToReadableString(report.TotalTotal.Total)}
        </td>
      </tr>
    );
  };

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
          this.props.activeTab,
        )
      : this.props.reports;
    const reportsWithAdditionalData = this.mapData(preprocessingReports);
    const sumReport = this.calculateSummaryRevenue(reportsWithAdditionalData);
    return (
      <div>
        <CustomizeTable
          id={`${this.props.screenName}TableData`}
          hover
          bordered
          keepPositionWhenChangeData
          striped
          isColumnFixed={
            this.props.screenName === "RevenueCostFollowCarSummary" ||
            this.props.screenName === "TruckingFeeReportByCustomer"
              ? true
              : false
          }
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
            customizable:
              this.props.loading || this.props.pagination.totalPage <= 1,
            onChange: this.handleOnChangePage,
            total:
              this.props.pagination && this.props.pagination.totalRecord
                ? this.props.pagination.totalRecord
                : 0,
            current: this.props.pagination.pageNo,
          }}
          allowSelection={true}
          filterBy={this.props?.filterBy}
          summaryBy={this.props?.summaryBy}
        >
          {this.props.screenName === "RevenueCostFollowCarSummary"
            ? this.renderSummaryRevenue(sumReport)
            : null}
        </CustomizeTable>
      </div>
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

  renderTableExtend() {
    const { tableExtends } = this.props;
    return tableExtends ? (
      <Row>
        <Col>{tableExtends()}</Col>
        <Col></Col>
      </Row>
    ) : null;
  }

  render() {
    // const displayColumnInfos = extractDisplayColumnInfo(this.props.displayColumns);
    // const columnSizes = displayColumnInfos.map((column) => column.Size + 2);
    // const columnTotalSize = MyMath.sum(...columnSizes);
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
                {this.renderTableExtend()}
                {/* {this.renderTotal()} */}
                {this.props.isTotalByMonth ? this.renderTotalByMonths() : null}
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
  };
}

export default connect(mapStateToProps, {
  fetchSetupDialogColumns,
  exportExcel,
  fetchReports,
  fetchReportsAll,
  resetReport,
  setReportSearchParams,
  getSettingInfoByGroupId,
  fetchAdvanceReports,
  actionGetAllUnitType,
})(ReportForm);
