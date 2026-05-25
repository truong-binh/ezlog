import "react-toastify/dist/ReactToastify.css";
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
import {
  capNhatNgayAction,
  dailyTimekeepingAction,
  monthlySalaryTimekeeping,
} from "actions/TimeSheetAction";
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
import { formatNumberToReadableString } from "commons/MathUtils";
import {
  renderHeaderReportPrint,
  renderSignPaymentSettlement,
} from "commons/utils";
import {
  AGGREGATE_FUNC_NAMES,
  AGGREGATE_FUNCS,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import _ from "lodash";
import moment from "moment";
import { mapColumns } from "Pages/Report/TimeSheet/utils";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import React, { Fragment, useEffect } from "react";
import { connect } from "react-redux";
import { toast, ToastContainer } from "react-toastify";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Label,
  Row,
  Table,
} from "reactstrap";
// import FileDownload from 'js-file-download';
// import FileSaver from 'file-saver';
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";
import { Tooltip } from "antd";
import { SettingOutlined, PrinterOutlined, FilePdfTwoTone } from '@ant-design/icons';

// import httpClient from '../../../HttpClient';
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
      disableExcel: false,
      excelData: [],
    };
  }

  // shouldComponentUpdate(nextprops, nextState) {
  //   const propsList = [
  //     'title',
  //     'exportTitle',
  //     'searchUrl',
  //     'reportTitle',
  //     'subTitle',
  //     'searchPlaceHolder',
  //     'screenName',
  //     'preprocessingReportsFunc',
  //     'makeAdditionalDataFunc',
  //     'customSearch',
  //     'filterBy',
  //     'data',
  //     'columns',
  //     'displayColumns',
  //     'displayColumnInfos',
  //     'dataItems'
  //   ];
  //   const isChangeProps = propsList.some((e) => {
  //     return !_.isEqual(this.props[e], nextprops[e]);
  //   });
  //   return isChangeProps;
  // }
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

    const date = new Date();
    const moth = moment(date).format("YYYY-MM");
    this.props.monthlySalaryTimekeeping(moth);
    const day = moment(date).format("YYYY-MM-DD");
    this.props.dailyTimekeepingAction(day);
    this.props.capNhatNgayAction(day);
  }

  componentWillUnmount() {
    this.props.resetReport();
  }

  static getDerivedStateFromProps(props, state) {
    // console.log(props);
    let resultState = state;
    if (
      props.columns !== state.columns ||
      props.monthYear !== state.monthYear
    ) {
      const displayColumns = addAlignmentStyleForDisplayColumns(
        props,
        props.displayColumns,
      );
      const newDisplayColumns = mapColumns(displayColumns, props.monthYear);
      const displayColumnInfos = mapColumns(
        props.displayColumnInfos,
        props.monthYear,
      );
      const aggregateColumns = extractAggregateColumns(displayColumnInfos);
      const preprocessingReports = props.preprocessingReportsFunc
        ? props.preprocessingReportsFunc(props.reports, props.pagination)
        : props.reports;
      extractDataForAggregateColumns(aggregateColumns, preprocessingReports);
      resultState = {
        ...state,
        reports: props.reports,
        columns: props.columns,
        displayColumns: newDisplayColumns,
        displayColumnInfos: displayColumnInfos,
        aggregateColumns: aggregateColumns,
      };
    } else if (props.reports !== state.reports) {
      const aggregateColumns = state.aggregateColumns;
      const preprocessingReports = props.preprocessingReportsFunc
        ? props.preprocessingReportsFunc(props.reports, props.pagination)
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

  onClickDownloadExcel = async (
    searchParams = this.props,
    reportUrl = searchParams.searchUrl,
  ) => {
    // downloadExcel(
    //   `${this.props.screenName}TableData`,
    //   `${this.props.exportTitle}.xlsx`,
    //   'Data',
    //   this.state.displayColumnInfos,
    //   `${this.props.exportTitle ?? this.props.title}`,
    //   this.props.dataItems
    // );
    try {
      const { pageNo, pageSize } = searchParams.pagination;
      const month = searchParams.monthYear;
      const fromDate = searchParams.search.fromDate.format("YYYY-MM-DD");
      const toDate = searchParams.search.endDate.format("YYYY-MM-DD");
      const params = { reportUrl, pageNo, pageSize, month };
      const resultsAll = await GetAllDataDowload(
        params,
        this.props?.fetchReportsAll,
      );

      this.props.exportExcel({
        data: this.mapData(this.props.data),
        displayColumnInfos: this.state.displayColumnInfos,
        sheetName: `${this.props.exportTitle}`,
        title: `${this.props.exportTitle}`,
        companyInfo: this.props.dataItems,
        // formulas: aggregations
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
    const data = this.createPdfDataDataSet(displayColumnInfos, reports);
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
        { text: this.props.tableTitle, style: "subtitle" },
        "",
        {
          style: "tableExample",
          table: {
            widths: displayColumnInfos.map((column, index) => {
              let size = (column.Size / totalWidth) * 650;
              if (index === displayColumnInfos.length - 1) {
                size = "*";
              }
              return size;
            }),
            body: [...columns, ...data],
          },
        },
        {
          text: ".........., ngày ..... tháng ..... năm 20.....",
          style: "author",
        },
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
    //fix print
    const displayColumnInfos = this.state.displayColumns
      ? extractDisplayColumnInfo(this.state.displayColumns)
      : this.state.displayColumnInfos;
    const displayColumnsHierachy = decodeColumnsTree(this.state.displayColumns);

    const formartData = this.props.data.map((item, index) => {
      let dailyTimeSheets = item?.timeSheetDailyByMonth?.map((item, index) => {
        if (index >= 10) {
          return { ...item, day: moment(item.date).format("MMDD") };
        } else {
          return { ...item, day: moment(item.date).format("MMD") };
        }
      });

      let dayIndex = {};
      if (dailyTimeSheets) {
        dailyTimeSheets.forEach((el) => {
          dayIndex[el.day] = el.WorkingTypeAbbr;
        });
      }

      const monthlyTimeSheet = {
        ...item.timeSheetMonthlyByMonth,
        index: index + 1,
        fullName:
          item.timeSheetMonthlyByMonth?.FirstName +
          " " +
          item.timeSheetMonthlyByMonth?.LastName,
        holiday: item.timeSheetMonthlyByMonth?.workingHoliday,
        totalWorking: item?.timeSheetMonthlyByMonth?.Total?.toFixed(2),
        employeeCode: item.timeSheetMonthlyByMonth?.EmployeeCode,
        product: item.timeSheetMonthlyByMonth?.workingDay,
        department: item?.timeSheetMonthlyByMonth?.DepartmentName,
        position: item?.timeSheetMonthlyByMonth?.JobPositionName,
        selfLeave: item?.timeSheetMonthlyByMonth?.absence,
        reparing: item?.timeSheetMonthlyByMonth?.repairDay,
        ...dayIndex,
      };
      const newData = { ...monthlyTimeSheet, ...dayIndex };
      return newData;
    });

    const docDefinition = this.createDocDefinition(
      displayColumnInfos,
      displayColumnsHierachy,
      formartData,
    );
    if (type === "Pdf")
      pdfMake
        .createPdf(docDefinition)
        .download(`${this.props?.exportTitle}.pdf`);
    else pdfMake.createPdf(docDefinition).print();
  }

  onClickPrintPdf() {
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
            <HeaderCardTitleAndZoom
              title={this.props.title ? this.props.title : ""}
            />
          </Col>
          <Col lg={6} md={6} xs={6}>
            <div className="d-flex" style={{ float: "right" }}>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.onClickDownloadExcel();
                }}
              />

              <Button
                className="second-btn"
                disabled={this.props.loading}
                onClick={(event) => this.onClickDownloadPdf("Pdf")}
              >
                <FilePdfTwoTone />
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

  handleOnChangePageSize = (pageSize) => {
    if (this.props.searchUrl) {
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
        this.props.pagination.page,
        pageSize,
        searchParams,
      );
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

  mapData = (data) => {
    const newData = data?.map((item, index) => {
      let dailyTimeSheets = item?.timeSheetDailyByMonth?.map((item, index) => {
        if (index >= 10) {
          return { ...item, day: moment(item.date).format("MMDD") };
        } else {
          return { ...item, day: moment(item.date).format("MMD") };
        }
      });

      let dayIndex = {};
      if (dailyTimeSheets) {
        dailyTimeSheets.forEach((el) => {
          dayIndex[el.day] = el.WorkingTypeAbbr;
        });
      }

      const monthlyTimeSheet = {
        ...item.timeSheetMonthlyByMonth,
        index: index + 1,
        fullName:
          item.timeSheetMonthlyByMonth?.FirstName +
          " " +
          item.timeSheetMonthlyByMonth?.LastName,
        holiday: item.timeSheetMonthlyByMonth?.workingHoliday,
        totalWorking: item?.timeSheetMonthlyByMonth?.Total?.toFixed(2),
        employeeCode: item.timeSheetMonthlyByMonth?.EmployeeCode,
        product: item.timeSheetMonthlyByMonth?.workingDay,
        department: item?.timeSheetMonthlyByMonth?.DepartmentName,
        position: item?.timeSheetMonthlyByMonth?.JobPositionName,
        selfLeave: item?.timeSheetMonthlyByMonth?.absence,
        reparing: item?.timeSheetMonthlyByMonth?.repairDay,
        ...dayIndex,
      };
      return monthlyTimeSheet;
    });
    return newData;
  };

  renderTableData(data) {
    const mapReport = this.props.mapReport;
    const preprocessingReports = this.props.preprocessingReportsFunc
      ? this.props.preprocessingReportsFunc(
          this.props.reports,
          this.props.pagination,
        )
      : this.props.reports;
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
    const summaryBys = {
      label: "Tổng",
      aggregations: (this.props.summaryBy ?? []).map((field) => ({
        index: field,
        func: "sum",
      })),
    };

    const formatData = this.mapData(this.props.data);

    // const formartData = this.props.data.map((item, index) => {
    //   let dailyTimeSheets = item?.timeSheetDailyByMonth?.map((item, index) => {
    //     if (index >= 10) {
    //       return { ...item, day: moment(item.date).format('MMDD') };
    //     } else {
    //       return { ...item, day: moment(item.date).format('MMD') };
    //     }
    //   });

    //   let dayIndex = {};
    //   if (dailyTimeSheets) {
    //     dailyTimeSheets.forEach((el) => {
    //       dayIndex[el.day] = el.WorkingTypeAbbr;
    //     });
    //   }

    //   const monthlyTimeSheet = {
    //     ...item.timeSheetMonthlyByMonth,
    //     index: index + 1,
    //     fullName: item.timeSheetMonthlyByMonth?.FirstName + ' ' + item.timeSheetMonthlyByMonth?.LastName,
    //     holiday: item.timeSheetMonthlyByMonth?.workingHoliday,
    //     totalWorking: item?.timeSheetMonthlyByMonth?.Total?.toFixed(2),
    //     employeeCode: item.timeSheetMonthlyByMonth?.EmployeeCode,
    //     product: item.timeSheetMonthlyByMonth?.workingDay,
    //     department: item?.timeSheetMonthlyByMonth?.DepartmentName,
    //     position: item?.timeSheetMonthlyByMonth?.JobPositionName,
    //     selfLeave: item?.timeSheetMonthlyByMonth?.absence,
    //     reparing: item?.timeSheetMonthlyByMonth?.repairDay,
    //     ...dayIndex
    //   };
    //   const newData = { ...monthlyTimeSheet, ...dayIndex };
    //   return newData;
    // });
    return (
      <div>
        <CustomizeTable
          id={`${this.props.screenName}TableData`}
          hover
          bordered
          keepPositionWhenChangeData
          striped
          responsive
          ref={this.table}
          lazyLoading
          // dataSource={Array.isArray(formartData) ? formartData : []}
          dataSource={formatData}
          loading={this.props.loading}
          pageSize={this.props.pagination.pageSize}
          column={this.state.displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          pagination={{
            customizable: true,
            // onChange: this.handleOnChangePage,
            // total: this.props.pagination && this.props.pagination.totalRecord ? this.props.pagination.totalRecord : 0,
            // current: this.props.pagination.pageNo,
            // onChangePageSize: this.props.allowChangePageSize ? this.handleOnChangePageSize : null
          }}
          allowSelection={true}
          summaryBy={{
            label: "Tổng",
            aggregations: [
              "reparing",
              "holiday",
              "product",
              "studyLeave",
              "covidLeave",
              "selfLeave",
              "sickLeave",
              "legalLeave",
              "totalWorking",
            ].map((field) => ({
              index: field,
              func: "sum",
            })),
          }}
          filterBy={{
            fullName: "input",
            employeeCode: "input",
            department: "input",
            position: "input",
          }}
          // summaryBy={}
        ></CustomizeTable>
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
                  : null}

                {this.props.customNav && this.props.customNav.render
                  ? this.props.customNav.render()
                  : null}
                {this.renderTableData()}
                {/* {this.props.isNotRenderTotal ? null : this.renderTotal()} */}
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
    data: state.TimeSheetReducer.data2,
    monthYear: state.TimeSheetReducer.monthYear,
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
  monthlySalaryTimekeeping,
  dailyTimekeepingAction,
  capNhatNgayAction,
})(ReportForm);
