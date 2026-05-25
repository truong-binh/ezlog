import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-toastify/dist/ReactToastify.css";
import "./react_dates_overrides.css";
import "./style.css";

import {
  fetchAdvanceReports,
  fetchReports,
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
import * as MyMath from "commons/MathUtils";
import { formatNumberToReadableString } from "commons/MathUtils";
import {
  formatDateToDDMMYYHHmm,
  formmatDateToDDMMYYYYY,
  getMathByFomule,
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
import moment from "moment";
import {
  columnsRenderDataDriverAdvanceReportt,
  mapDataDriverAdvanceReport,
  mapDataReport,
  renderAddingRow,
} from "Pages/DriverAdvanceManagement/utils";
import { checkAddPropertiesColumns } from "Pages/Report/Insurrance/Form/utils";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import React, { Fragment } from "react";
import ContentEditable from "react-contenteditable";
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
import SetupDialog from "views/SetupDialog";
import { FileExcelTwoTone, FilePdfTwoTone, PrinterOutlined, SettingOutlined } from '@ant-design/icons';
import { Tooltip } from "antd";

const CustomizeTable = React.lazy(
  () => import("../../../views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../../views/DeletePopConfirm/DeletePopConfirm"),
);
pdfMake.vfs = pdfFonts;
const mapName = (report) => {
  let name = "";
  const receiver =
    report.Receiver && report.Receiver.FirstName && report.Receiver.LastName
      ? `${report.Receiver.FirstName} ${report.Receiver.LastName}`
      : "";
  if (report.TravelType === 1) {
    name = `Chi - ${report.Content ? report.Content : ""} - ${receiver}`;
  }
  return name;
};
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
      currentPage: 1,
      selections: {},
      columns: [],
    };
    this.table = React.createRef();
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
    if (this.reports && this.reports?.length > 0) {
      data = reports.map((report) => {
        return displayColumnInfos.map((column) => {
          return {
            value: report[column.index],
          };
        });
      });
    } else {
      data = [
        displayColumnInfos.map((column) => ({
          value: "",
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
      `${this.props.exportTitle ?? this.props.title}`,
      this.props.dataItems,
    );
  }

  createPdfDataDataSet(displayColumnInfos, reports) {
    let data = [[]];
    const mapReport = this.props.mapReport;
    if (reports && reports?.length > 0) {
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
        },
        author: {
          italics: true,
          alignment: "right",
        },
      },
      defaultStyle: {},
    };
    return docDefinition;
  }

  createTableLayouts() {
    const tableLayouts = {
      exampleLayout: {
        hLineWidth: function (i, node) {
          if (i === 0 || i === node.table.body?.length) {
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
          return i === node.table.widths?.length - 1 ? 0 : 8;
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
    const advanceReportsData = (
      this.props.screenName === "DriverAdvanceReport"
        ? preprocessingReports[0]
        : this.props.reports
    ).map((report, index) => {
      return {
        ...report,
        STT: index + 1,
        Date: report.DateImport
          ? moment(report.DateImport).format("DD/MM/yyyy")
          : null,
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
        Note: report.Description ?? "",
        PlateNo: `${report.PrePlateNo ?? ""} - ${report.PlateNo ?? ""}`,
        FeeType:
          this.props.screenName === "DriverAdvanceReport"
            ? report.TravelType === 2
              ? "Hoàn ứng"
              : "Chi tạm ứng"
            : report.TravelType
              ? report.TravelType === 2
                ? "Phí chi"
                : "Phí thu"
              : "",
      };
    });
    if (this.props.preprocessingReportsFunc) {
      preprocessingReports = this.props.preprocessingReportsFunc(
        this.props.reports,
        this.props.pagination,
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
              {this.props.customHeaderBtn() ?? null}
              <Button
                className="second-btn"
                disabled={this.props.loading}
                onClick={(event) => this.onClickDownloadExcel()}
              >
                <FileExcelTwoTone/>
              </Button>
              <Button
                className="second-btn"
                disabled={this.props.loading}
                onClick={(event) => this.onClickDownloadPdf("Pdf")}
              >
                <FilePdfTwoTone/>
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

  handleOnChangePage = (page) => {
    this.setState({ currentPage: page });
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

  mapDataAdvance = (preprocessingReports, unitTypes) => {
    let advanceReportsData = [];
    advanceReportsData = Array.isArray(preprocessingReports)
      ? this.props.screenName === "DriverAdvancePayment"
        ? preprocessingReports?.map((report, index) => {
            return {
              ...report,
              STT: index + 1,
              Date: formmatDateToDDMMYYYYY(report.DateImport),
              IsConfirmDate: formatDateToDDMMYYHHmm(report.IsConfirmDate),
              FeeName: report.Content ?? "",
              FeeType: report.TravelType
                ? report.TravelType === 2
                  ? "Phí chi"
                  : "Phí thu"
                : "",
              PlateNo: `${report.PrePlateNo ?? ""} - ${report.PlateNo ?? ""}`,
              Quantity: report.InsideData ? report.Amount : 1,
              UnitPrice: (
                <ContentEditable
                  className="payment_color"
                  html={String(
                    report.Price
                      ? formatNumberToReadableString(report.Price)
                      : 0,
                  )}
                  onBlur={(e) =>
                    this.props.advanceFunction.onChangePrice(e, report, index)
                  }
                />
              ),
              TotalMoney: report.TotalMoney
                ? formatNumberToReadableString(report.TotalMoney)
                : 0,
              Changing:
                formatNumberToReadableString(
                  (report.TotalMoney ?? 0) - (report.OriginalMoney ?? 0),
                ) ?? 0,
              Unit:
                this.props.screenName === "DriverAdvanceReport" ? (
                  <div
                    className={
                      report.TravelType === 1
                        ? "payment_color"
                        : "fomat_currency"
                    }
                  >
                    {report.Unit ? report.Unit.UnitName : ""}
                  </div>
                ) : (
                  <div className={"fomat_currency"}>
                    {report.Unit ? report.Unit.UnitName : ""}
                  </div>
                ),
              OrderNum: (
                <ContentEditable
                  className="payment_color"
                  html={report.OrderNum ? report.OrderNum : ""}
                  onBlur={(e) => {
                    this.props.advanceFunction.onUpdateOrderNum(
                      e,
                      report,
                      index,
                    );
                  }}
                />
              ),
              DeliveryDate: report.OrderDate
                ? moment(report.OrderDate).format("DD/MM/yyyy")
                : null,
              AdvanceDate: report.AdvanceDate
                ? moment(report.AdvanceDate).format("DD/MM/yyyy")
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
              ResidualMoney: report.CurrentMoney
                ? formatNumberToReadableString(report.CurrentMoney)
                : 0,
              Note: (
                <ContentEditable
                  className="payment_color"
                  html={String(report.Description ? report.Description : "")}
                  onBlur={(e) =>
                    this.props.advanceFunction.onUpdateNote(e, report, index)
                  }
                />
              ),
              Selection: (
                <div style={{ textAlign: "center" }}>
                  <input
                    className={"size_checkbox"}
                    disabled={this.props.isEmployee === ""}
                    type="checkbox"
                    id={report.Id}
                    onChange={(e) => {
                      const selections = {
                        ...this.state.selections,
                        [`${report.Id}`]: e.target.checked,
                      };
                      this.setState({ selections });
                      this.props.advanceFunction.onChangeCheckbox(
                        report.Id,
                        report,
                        "Selection",
                        e,
                      );
                    }}
                  />
                </div>
              ),
              IsLicense: (
                <div style={{ textAlign: "center" }}>
                  <input
                    className={"size_checkbox"}
                    disabled={!this.state.selections[`${report.Id}`]}
                    type="checkbox"
                    id={report.Id}
                    onChange={(e) =>
                      this.props.advanceFunction.onChangeCheckbox(
                        report.Id,
                        report,
                        "IsLicense",
                        e,
                      )
                    }
                  />
                </div>
              ),
              Actions: (
                <React.Fragment>
                  {/* <Button
                    className="button-action mr-1"
                    onClick={() => this.props.advanceFunction.onEditAdvance(report)}
                    color="warning"
                  >
                    {' '}
                    <i className="fa fa-edit" aria-hidden="true"></i>{' '}
                  </Button> */}

                  <DeletePopConfirm
                    onOk={() =>
                      this.props.advanceFunction.onClickDeleteAdvance(report.Id)
                    }
                    onCancel={() => {}}
                    button={{ color: "danger" }}
                    confirmTitle={"Xóa dữ liệu?"}
                    okText={"Xác nhận"}
                    cancelText={"Hủy"}
                    okIcon={"fa fa-check"}
                    cancelIcon={"fa fa-times"}
                    className="button-action"
                  />
                </React.Fragment>
              ),
            };
          })
        : mapDataReport(preprocessingReports, this.props, this.state)
      : [];
    return advanceReportsData;
  };
  // do not delete this function
  triggerTableChangePage = (page, pageSize) => {
    if (this?.table?.current) {
      this.table.current.onChangePage(page);
      if (pageSize && this.table.current.onUpdatePageSize) {
        this.table.current.onUpdatePageSize({ target: { value: pageSize } });
      }
    }
  };

  renderTableData() {
    const mapReport = this.props.mapReport;
    const preprocessingReports = this.props.reports;
    const reportsWithAdditionalData = Array.isArray(preprocessingReports)
      ? preprocessingReports.map((item, i) => {
          const mappedItem = {};
          this.mapCurrentItemWithCustomMap(mappedItem, item, mapReport);
          const additionalData = this.props.makeAdditionalDataFunc
            ? this.props.makeAdditionalDataFunc(item, i, this.props.pagination)
            : {};
          return {
            ...mappedItem,
            ...additionalData,
          };
        })
      : [];
    const unitTypes = this.props.unitTypes.map((item) => {
      return {
        ...item,
        value: item.Id,
        label: item.UnitName,
      };
    });
    let advanceReportsData = [];
    let sumItem = "";
    advanceReportsData =
      this.props.screenName === "DriverAdvanceReport"
        ? this.mapDataAdvance(preprocessingReports[0], unitTypes)
        : this.mapDataAdvance(reportsWithAdditionalData, unitTypes);
    sumItem = preprocessingReports[1];
    return (
      <div>
        <CustomizeTable
          {...this.props}
          id={`${this.props.screenName}TableData`}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          lazyLoading={false}
          dataSource={
            this.props.isAdvance && Array.isArray(advanceReportsData)
              ? advanceReportsData
              : reportsWithAdditionalData
          }
          isBulkData={true}
          //isPageable={true}
          loading={this.props.loading}
          pageSize={50}
          column={this.state.displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          pagination={{
            customizable: advanceReportsData?.length <= 50,
            onChange: (e) => this.handleOnChangePage(e),
            total: advanceReportsData?.length,
            current: this.props.currentPage,
          }}
          allowSelection={true}
          summaryBy={{
            label: "Tổng",
            aggregations: [
              ...getMathByFomule(this.state.displayColumns, "sum"),
              {
                index: "TotalMoney",
                func: "sum",
                maskIndex: "TotalMoneyText",
              },
            ],
          }}
        >
          {/* Thanh toán */}
          {this.props.screenName === "DriverAdvancePayment" ? (
            <tr className="total-td">
              <td colSpan="6"></td>
              <td colSpan="2">Tổng:</td>
              <td className="fomat_currency">
                {this.props.sumSelectedPayment
                  ? MyMath.formatNumberToReadableString(
                      this.props.sumSelectedPayment,
                    )
                  : 0}
              </td>
              <td colSpan="4"></td>
            </tr>
          ) : null}
          {/* Tạm ứng */}
          {this.props.screenName === "DriverAdvanceReport" &&
          Array.isArray(sumItem)
            ? sumItem?.map((item, index) => {
                const startIndex = advanceReportsData?.length + 1;
                return renderAddingRow(
                  item,
                  index,
                  startIndex,
                  columnsRenderDataDriverAdvanceReportt,
                  this.props.displayColumnInfos,
                  mapDataDriverAdvanceReport,
                );
              })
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
            {this.state.aggregateColumns?.length > 0 ? (
              <Table bordered>
                <tbody>
                  {this.state.aggregateColumns.map((aggregateColumn, index) => {
                    const aggregateResults = aggregateColumn.aggregateResults;
                    return (
                      <Fragment key={index}>
                        <tr>
                          <th
                            rowSpan={aggregateResults?.length}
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
    return (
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
                {this.renderTableExtend()}
                {this.renderTotal()}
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
    alertMessage: state.advanceManagementStore.alertMessage,
    unitTypes: state.unitTypeStore.unitType.data,
    columnsRenderSettingDialog: state.setupDialogStore.columns,
  };
}

export default connect(
  mapStateToProps,
  {
    fetchSetupDialogColumns,
    fetchReports,
    resetReport,
    setReportSearchParams,
    getSettingInfoByGroupId,
    fetchAdvanceReports,
    actionGetAllUnitType,
  },
  null,
  { forwardRef: true },
)(ReportForm);
