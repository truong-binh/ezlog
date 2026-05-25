import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-toastify/dist/ReactToastify.css";
import "./react_dates_overrides.css";
import "./style.css";

import { exportExcel } from "actions";
import { actionUpdateLockFundsAccounting } from "actions/accounting/advanceManagement";
import {
  fetchAdvanceReports,
  fetchAdvanceReportsExcel,
  fetchReports,
  resetReport,
  setReportSearchParams,
} from "actions/ReportAction";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { actionGetAllUnitType } from "actions/unittype";
import { InputNumber, Popover, Tooltip } from "antd";
import {
  addAlignmentStyleForDisplayColumns,
  decodeColumnsTree,
  extractAggregateColumns,
  extractDataForAggregateColumns,
  extractDisplayColumnInfo,
} from "commons/columnTreeUtils";
import { createPdfTableData } from "commons/exportUtils";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import * as MyMath from "commons/MathUtils";
import { formatNumberToReadableString } from "commons/MathUtils";
import {
  composeDriverName,
  renderHeaderReportPrint,
  renderSignPaymentSettlement,
} from "commons/utils";
import {
  AGGREGATE_FUNC_NAMES,
  AGGREGATE_FUNCS,
  CLOSED_INTERNAL_SETTLEMENT_STATUS_ID,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant.js";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import moment from "moment";
import {
  checkAddPropertiesColumns,
  findIndexColumnsInArray,
} from "Pages/Report/Insurrance/Form/utils";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import React, { Fragment } from "react";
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
import DeletePopConfirm from "views/DeletePopConfirm/DeletePopConfirm";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import {
  ADVANCE_TAB,
  DISABLE_SETTING,
  FUND_MANAGEMENT,
  FUNDS_TAB,
  REPORT_TAB,
} from "..";
import {
  columnsRenderDataDownPayment,
  columnsRenderDataFund,
  createDocDefinitionAdvance,
  createDocDefinitionsAdvance,
  FeeCategory,
  mapAdvancePaymentReport,
  mapAdvanceReportReport,
  mapDataDownPayment,
  mapDataFund,
  mapFundsManagementReport,
  renderAddingRow,
} from "./utils";
import { FilePdfOutlined, PrinterOutlined, SettingOutlined, UnorderedListOutlined } from '@ant-design/icons';

const CustomizeTable = React.lazy(
  () => import("../../../../views/CustomizeTable/CustomizeTable"),
);

pdfMake.vfs = pdfFonts;
export const mapName = (report) => {
  let name = "";
  const spender =
    report.Accountant &&
    report.Accountant.FirstName &&
    report.Accountant.LastName
      ? `${report.Accountant.FirstName} ${report.Accountant.LastName}`
      : "";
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
      pageSize: 50,
      selections: {},
      disableExcel: false,
      advancePayment: [],
      addRowPdf: 0,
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
      // console.log(preprocessingReports);
      let newPreprocessingReports = [];
      if (
        !Array.isArray(preprocessingReports) &&
        typeof preprocessingReports === "object"
      ) {
        const newReport = [];
        Object.keys(preprocessingReports).forEach((key) => {
          newReport.push(preprocessingReports[key]);
        });
        newPreprocessingReports = newReport;
      } else {
        newPreprocessingReports = preprocessingReports;
      }

      extractDataForAggregateColumns(aggregateColumns, newPreprocessingReports);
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

      let newPreprocessingReports = [];
      if (
        !Array.isArray(preprocessingReports) &&
        typeof preprocessingReports === "object"
      ) {
        const newReport = [];
        Object.keys(preprocessingReports).forEach((key) => {
          newReport.push(preprocessingReports[key]);
        });
        newPreprocessingReports = newReport;
      } else {
        newPreprocessingReports = preprocessingReports;
      }
      extractDataForAggregateColumns(aggregateColumns, newPreprocessingReports);
      // console.log('getDerivedStateFromProps report change', aggregateColumns);
      resultState = {
        ...state,
        reports: props.reports,
        aggregateColumns: aggregateColumns,
        pageSize: 50,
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
  // do not delete this function
  triggerTableChangePage = (page) => {
    if (this?.table?.current) {
      this.table.current.onChangePage(page);
    }
  };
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

  async onClickDownloadExcel() {
    const {
      activeTab,
      reportUrl,
      searchParams,
      searchPayment,
      searchAccounting,
    } = this.props;
    let sumItem = "";
    let resultsAll = [];
    let data = [];
    let params = {};
    try {
      this.setState({ disableExcel: true });
      switch (activeTab) {
        case REPORT_TAB:
          params = { ...searchParams, reportUrl };
          resultsAll = await GetAllDataDowload(
            params,
            this?.props?.fetchAdvanceReportsExcel,
          );
          sumItem = resultsAll[1].map((item, index) => {
            return {
              STT: index + 1,
              Date: item.Month + "/" + item.Year,
              ConsignmentCode: "Tính tồn:",
              ReceivedName: composeDriverName(item.Receiver),
              ResidualMoney: item.TotalMoney,
            };
          });
          data = this.mapDataAdvance(resultsAll[0]);
          this.onClickDownloadExcelAll([...data, ...sumItem]);
          break;
        case ADVANCE_TAB:
          params = { ...searchPayment, reportUrl };
          resultsAll = await GetAllDataDowload(
            params,
            this?.props?.fetchAdvanceReportsExcel,
          );
          data = this.mapDataAdvance(resultsAll, true);
          this.onClickDownloadExcelAll(data);
          break;
        case FUNDS_TAB:
          params = { ...searchAccounting, reportUrl };
          resultsAll = await GetAllDataDowload(
            params,
            this?.props?.fetchAdvanceReportsExcel,
          );
          sumItem = resultsAll?.[0]?.AdvanceMoneyByMonth.map((item, index) => {
            return {
              STT: index + 1,
              Date: item.Month + "/" + item.Year,
              ConsignmentCode: "Tính tồn:",
              Receiver: composeDriverName(item.Receiver),
              ResidualMoney: item.TotalMoney,
            };
          });
          data = this.mapDataAdvance(resultsAll?.[0].AdvanceMoney);
          this.onClickDownloadExcelAll([...data, ...sumItem]);
          break;

        default:
          break;
      }
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      this.toastError("Tạo file thất bại");
    }

    // downloadExcel(
    //   `${this.props.screenName}TableData`,
    //   `${this.props.exportTitle}.xlsx`,
    //   'Data',
    //   this.state.displayColumnInfos,
    //   `${this.props.exportTitle ?? this.props.title}`,
    //   this.props.dataItems
    // );
  }

  onClickDownloadExcelAll = async (resultsAll) => {
    this.props.exportExcel({
      formatRow: this.formatRow(),
      data: resultsAll,
      displayColumnInfos: this.state.displayColumnInfos,
      sheetName: this.props.exportTitle,
      title: `${this.props.exportTitle ?? this.props.title}`,
      companyInfo: this.props.dataItems,
      formulas:
        this.props.screenName === "AdvancePayment"
          ? {
              TotalMoney: "sum",
            }
          : null,

      //  this.props?.summaryBy?.reduce((a, v) => ({ ...a, [v]: 'sum' }), {})
    });

    // downloadExcelAll(
    //   resultsAll,
    //   `${this.props.exportTitle}.xlsx`,
    //   'Data',
    //   this.state.displayColumnInfos,
    //   `${this.props.exportTitle ?? this.props.title}`,
    //   this.props.dataItems
    // );
  };
  createPdfDataDataSet(displayColumnInfos, reports) {
    let data = [[]];
    const mapReport = this.props.mapReport;
    if (reports && reports.length > 0) {
      const { pageNo, pageSize } = this.props.pagination;
      const exportReports = reports.map((report, index) => ({
        ...report,
        STT: (pageNo - 1) * pageSize + index + 1,
        ConsignmentCodePayment: report?.ConsignmentCode ?? "",
        FeeCategory: FeeCategory[report.FeeCategoryId] ?? "",
      }));
      data = createPdfTableData(displayColumnInfos, exportReports, mapReport);
    } else {
      data = [displayColumnInfos.map((column) => "")];
    }
    return data;
  }

  totalPdfDataDataSet(displayColumnInfos, reports) {
    let data = [[]];
    const mapReport = this.props.mapReport;
    if (reports && reports.length > 0) {
      const TotalMoney = reports.reduce(
        (prev, next) => {
          prev.TotalMoney += MyMath.numberOf(next?.TotalMoney ?? 0);
          prev.ResidualMoney += MyMath.numberOf(next?.ResidualMoney ?? 0);
          return prev;
        },
        { TotalMoney: 0, ResidualMoney: 0 },
      );
      data = createPdfTableData(
        displayColumnInfos,
        [
          {
            STT: "Tổng",
            TotalMoney: formatNumberToReadableString(TotalMoney.TotalMoney),
            ResidualMoney: formatNumberToReadableString(
              TotalMoney.ResidualMoney,
            ),
          },
        ],
        mapReport,
      );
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
    const total = this.totalPdfDataDataSet(displayColumnInfos, reports);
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
            body: [...columns, ...data, ...total],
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
      defaultStyle: {},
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
    const { fixedPdfColumns } = this.props;
    const displayColumnInfos = fixedPdfColumns
      ? extractDisplayColumnInfo(fixedPdfColumns)
      : this.state.displayColumnInfos;
    const displayColumnsHierachy = decodeColumnsTree(
      fixedPdfColumns ? fixedPdfColumns : this.state.displayColumns,
    );
    let preprocessingReports = this.props.reports;
    const AdvanceMoney = this.props.reports?.AdvanceMoney
      ? this.props.reports.AdvanceMoney
      : [];
    const AdvanceMoneyByMonth = this.props.reports?.AdvanceMoneyByMonth
      ? this.props.reports.AdvanceMoneyByMonth
      : [];
    const accountingData = AdvanceMoney.concat(AdvanceMoneyByMonth).map(
      (item) => {
        return {
          ...item,
          Changing:
            item.TravelType === 1
              ? item.DifferingMoney
                ? formatNumberToReadableString(item.DifferingMoney)
                : 0
              : 0,
          Content:
            item.TravelType === 1
              ? mapName(item)
              : item.Content
                ? item.Content
                : "",
          Receiver:
            item.Receiver && item.Receiver.FirstName && item.Receiver.LastName
              ? `${item.Receiver.FirstName} ${item.Receiver.LastName}`
              : "",
        };
      },
    );
    const data =
      this.props.screenName === "AdvanceReport"
        ? preprocessingReports[0]
        : this.props.screenName === "AdvancePayment"
          ? this.props.reports
          : accountingData;
    const advanceReportsData = data
      ? data?.map((report, index) => {
          return {
            ...report,
            STT: index + 1,
            Date: report.DateImport
              ? moment(report.DateImport).format("DD/MM/yyyy")
              : null,
            DateBill: report?.SettlementDate
              ? moment(report.SettlementDate).format("DD/MM/yyyy")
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
            BillBookingNo: report?.Consignment?.BillBookingNo,
            ContSerialNo:
              this.props.screenName === "AdvancePayment"
                ? report?.ConsignmentContainers?.map(
                    (item) => item?.ContSerialNo,
                  ).join(", ")
                : report?.ContSerialNo,
          };
        })
      : [];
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

  onClickPrintPdfAdvance = (report) => {
    const docDefinition = createDocDefinitionAdvance(report, this.props);
    pdfMake.createPdf(docDefinition).print();
  };

  onClickMultiplePrintPdfAdvance = () => {
    const arr = this.state.advancePayment;
    const key = Object.keys(this.state.advancePayment[0]);
    const row = key.reduce(
      (total, index) => ({
        ...total,
        [index]: "",
      }),
      {},
    );
    for (let i = 0; i < this.state.addRowPdf; i++) {
      arr.push(row);
    }

    const docDefinition = createDocDefinitionsAdvance(arr, this.props);
    pdfMake.createPdf(docDefinition).print();
  };
  onClickMultipleDel() {
    const listDel = this.state.advancePayment.reduce((i, v, index) => {
      return index ? i + "," + v.Id : v.Id;
    }, "");
    this.props.advanceFunction.onClickDeleteAdvance(listDel);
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
    let disabled = false;
    (this.props.AdvanceReportPermission ?? []).forEach((item) => {
      if (FUND_MANAGEMENT.includes(item?.Id)) {
        disabled = true;
      }
    });
    let disabledSetting = false;
    (this.props?.usersDetail?.data?.SysGroups ?? []).forEach((item) => {
      if (DISABLE_SETTING.includes(item?.Id)) {
        disabledSetting = true;
      }
    });

    const isPrinPDF = this.state.advancePayment.every((i) => {
      const check = this.state?.advancePayment[0];

      return (
        i?.Consignment?.ConsignmentCode ===
          check?.Consignment?.ConsignmentCode &&
        i?.Consignment?.BillBookingNo === check?.Consignment?.BillBookingNo
      );
    });

    return (
      <div>
        <Row>
          <Col lg={6} md={6} xs={6}>
            <HearderCardTitleAndZoom
              title={this.props.title ? this.props.title : ""}
            />
          </Col>
          <Col lg={6} md={6} xs={6} style={{ paddingRight: 0 }}>
            <div style={{ float: "right" }} className="d-flex">
              {this.props.screenName === "FundsManagement" && (
                <Tooltip>
                  <Button
                    className="second-btn"
                    disabled={this.props.loading}
                    onClick={() => this.setState({ pageSize: 1000000 })}
                  >
                    <UnorderedListOutlined />
                  </Button>
                </Tooltip>
              )}

              <CustomBtn
                disableLoading={this.props.loading}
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
                <FilePdfOutlined style={{ color: 'red'}}/>
              </Button>
              {this.state.advancePayment.length && isPrinPDF ? (
                <>
                  <Tooltip title="In theo lô">
                    <Button
                      className="second-btn"
                      disabled={!this.state.advancePayment.length || !isPrinPDF}
                      onClick={(event) => this.onClickMultiplePrintPdfAdvance()}
                    >
                      <PrinterOutlined/>
                    </Button>
                  </Tooltip>
                  <Popover placement="bottom" content="In thêm (1-100) dòng">
                    <InputNumber
                      min={0}
                      max={100}
                      defaultValue={0}
                      style={{
                        width: "50px",
                        height: "35px",
                        marginRight: "5px",
                      }}
                      onChange={(e) => {
                        this.setState({ addRowPdf: e });
                      }}
                    />
                  </Popover>
                </>
              ) : (
                ""
              )}

              {this.props.screenName === "AdvanceReport" && (
                <DeletePopConfirm
                  disabled={
                    !this.state.advancePayment.length ||
                    !disabled ||
                    !disabledSetting
                  }
                  // disabled={disabled}
                  onOk={() => this.onClickMultipleDel()}
                  onCancel={() => {}}
                  confirmTitle={"Xóa dữ liệu đã chọn?"}
                  okText={"Xác nhận"}
                  cancelText={"Hủy"}
                  okIcon={"fa fa-check"}
                  cancelIcon={"fa fa-times"}
                  className=""
                  buttonText="Xóa nhiều"
                />
              )}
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
                  disabled={this.props.loading || !disabledSetting}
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

  resetPageSize() {
    this.setState({
      pageSize: 50,
    });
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
          autoClose: TIME_SHOW_ALERT_MESS,
          containerId: "reportNotificationToast",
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

  renderSumAccounting = (sumItem, advanceReportsData) => {
    const Sum = sumItem?.map((item, index) => {
      return (
        <tr key={index} className="total-td">
          <td>{String(1 + index)}</td>
          <td>
            {item?.Month && item?.Year ? `${item.Month}-${item.Year}` : ""}
          </td>
          <td>Tính tồn:</td>
          <td>
            {item?.Receiver &&
            item?.Receiver.FirstName &&
            item?.Receiver.LastName
              ? `${item.Receiver.FirstName} ${item.Receiver.LastName}`
              : ""}
          </td>
          <td colSpan="2" className="fomat_currency">
            {item?.TotalMoney
              ? MyMath.formatNumberToReadableString(item.TotalMoney)
              : ""}
          </td>
          <td></td>
          <td colSpan="3"></td>
        </tr>
      );
    });
    return Sum;
  };
  formatRow = () => [
    {
      condition: (item) => this.props.TravelType !== item.TravelType,
      style: {
        color: "#321fdb",
        // fontWeight: 500
      },
    },
    {
      condition: (item) =>
        item.Consignment?.InternalSettlementStatusId ===
        CLOSED_INTERNAL_SETTLEMENT_STATUS_ID,
      style: {
        backgroundColor: "#b2b266",
        color: "#ffffff",
        fontWeight: 500,
      },
    },
    {
      condition: (item) => item.SaveFromMobile,
      style: {
        backgroundColor: "#ffeda3",
        color: "#000000",
        fontWeight: 500,
      },
    },
  ];
  filterOpject = () => {
    const data = this.props?.searchAccounting;
    const newData = {};
    for (var k in data) {
      if (data[k]) newData[k] = data[k];
    }
    return newData;
  };

  onLockFunds = (report) => {
    if (this.props.TravelType === report.TravelType) {
      if (report.LockedFunds) return;
    }
    const query = this.filterOpject();
    const payload = {
      Id: report.Id,
      FromTable: report?.FromTable,
      LockedFunds: !report.LockedFunds,
    };
    this.props.actionUpdateLockFundsAccounting(payload, query).then((res) => {
      this.props.setFundsReport(res?.value?.data?.data?.AdvanceMoney);
      //this.props.fetchAdvanceReports(this.props.reportUrl, this.props.searchParams);
      this.setState({
        modalVisible: false,
        currentReport: {},
      });
    });
  };

  mapDataAdvance = (preprocessingReports, isExcel) => {
    let advanceReportsData = [];
    switch (this.props.screenName) {
      case "AdvancePayment":
        const _that = this;
        return mapAdvancePaymentReport(
          preprocessingReports,
          this.props.listSelection,
          this.props.advanceFunction,
          this.state.selections,
          _that,
          this.props.isEmployee,
          this.onClickPrintPdfAdvance,
          this.props.AdvanceReportPermission,
          isExcel,
        );
      case "AdvanceReport":
        return (advanceReportsData = mapAdvanceReportReport(
          preprocessingReports,
          this.props.advanceFunction,
          this.onClickPrintPdfAdvance,
          this.props.AdvanceReportPermission,
        ));
      case "FundsManagement":
        const onEditAdvance = this.props.advanceFunction.onEditAdvance;
        const onClickDeleteAdvance =
          this.props.advanceFunction.onClickDeleteAdvance;
        return mapFundsManagementReport(
          preprocessingReports,
          onEditAdvance,
          onClickDeleteAdvance,
          this.onClickPrintPdfAdvance,
          this.onLockFunds,
          this.props.AdvanceReportPermission,
        );
      default:
        return [];
    }
    // if (this.props.screenName === 'FundsManagement') {
    //   const onEditAdvance = this.props.advanceFunction.onEditAdvance;
    //   const onClickDeleteAdvance = this.props.advanceFunction.onClickDeleteAdvance;

    // } else {

    // }
    // return advanceReportsData;
  };

  onClickCheckbox = (data) => {
    this.setState({ advancePayment: data });
    const { advanceFunction, listSelection } = this.props;
    if (advanceFunction?.onChangeCheckbox) {
      const currentIds = listSelection.map(item => item.Id);
      const newIds = data.map(item => item.Id);
      data.forEach(item => {
        if (!currentIds.includes(item.Id)) {
          advanceFunction.onChangeCheckbox(item.Id, item, 'Selection', { target: { checked: true } });
        }
      });
      listSelection.forEach(item => {
        if (!newIds.includes(item.Id)) {
          advanceFunction.onChangeCheckbox(item.Id, item, 'Selection', { target: { checked: false } });
        }
      });
    }
  };

  renderTableData() {
    const mapReport = this.props.mapReport;
    const preprocessingReports =
      this.props.screenName === "FundsManagement"
        ? this.props.reports.AdvanceMoney
        : this.props.reports;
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
    // const unitTypes = this.props.unitTypes.map((item) => {
    //   return {
    //     ...item,
    //     value: item.Id,
    //     label: item.UnitName
    //   };
    // });
    let advanceReportsData = [];
    let sumItem = "";
    if (this.props.screenName === "FundsManagement") {
      const fundsReport = this.props?.fundsReports.length
        ? this.props?.fundsReports
        : this.props.reports?.AdvanceMoney
          ? this.props.reports.AdvanceMoney
          : [];
      // advanceReportsData = this.mapDataAdvance(fundsReport, unitTypes);
      advanceReportsData = this.mapDataAdvance(fundsReport);
      sumItem = this.props.reports?.AdvanceMoneyByMonth;
    } else {
      advanceReportsData =
        this.props.screenName === "AdvanceReport"
          ? this.mapDataAdvance(preprocessingReports[0])
          : this.mapDataAdvance(reportsWithAdditionalData);
      sumItem = preprocessingReports[1];
    }
    const TotalMoneyIndex = findIndexColumnsInArray(
      this.props.displayColumnInfos,
      "TotalMoney",
    );
    const UnitPriceIndex = findIndexColumnsInArray(
      this.props.displayColumnInfos,
      "UnitPrice",
    );
    const isRenderCheckbox =
      this.props.screenName === "AdvancePayment" ||
      this.props.screenName === "AdvanceReport";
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
          isPageable={true}
          loading={this.props.loading}
          pageSize={this.state.pageSize}
          column={this.state.displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          pagination={{
            // customizable: advanceReportsData?.length <= 50,
            customizable: true,
            onChange: (e) => this.handleOnChangePage(e),
            total: advanceReportsData?.length,
            current: this.state.currentPage,
          }}
          //   summaryBy={{
          //     label: 'Tổng',
          //     aggregations: this.props.aggregations.map((field) => ({
          //       ...field,
          //       func: 'sum'
          //     }))
          //   }}
          filterBy={this.props.filterBy}
          // summaryBy={
          //   this.props.screenName === 'FundsManagement'
          //     ? {
          //         label: 'Tổng',
          //         aggregations: ['TotalMoney', 'Changing', 'RemainMoney', 'ResidualMoney'].map((field) => ({
          //           index: field,
          //           func: 'sum'
          //         }))
          //       }
          //     : null
          // }
          summaryBy={
            this.props.screenName === "AdvancePayment" ||
            this.props.screenName === "FundsManagement"
              ? {
                  label: "Tổng",
                  aggregations: ["TotalMoney", "TotalSelected"].map(
                    (field) => ({
                      index: field,
                      func: "sum",
                    }),
                  ),
                }
              : null
          }
          deleteBulk={
            isRenderCheckbox && {
              field: "Id",
              onClickCheckbox: this.onClickCheckbox,
              isRenderRowDelete: false,
            }
          }
          allowSelection={true}
          formatRow={this.formatRow()}
        >
          {/* Quản lý thanh toán */}
          {/* {this.props.screenName === 'AdvancePayment' ? (
            <tr className="total-td">
              <td colSpan={UnitPriceIndex}></td>
              <td>Tổng:</td>
              <td className="fomat_currency">
                {this.props.sumSelectedPayment ? MyMath.formatNumberToReadableString(this.props.sumSelectedPayment) : 0}
              </td>
              <td colSpan={this.props.displayColumnInfos.length - TotalMoneyIndex}></td>
            </tr>
          ) : null} */}
          {/* Quản lý tạm ứng */}
          {this.props.screenName === "AdvanceReport" && Array.isArray(sumItem)
            ? sumItem?.map((item, index) => {
                const startIndex = advanceReportsData?.length + 1;
                return renderAddingRow(
                  item,
                  index,
                  startIndex,
                  columnsRenderDataDownPayment,
                  this.props.displayColumnInfos,
                  mapDataDownPayment,
                );
              })
            : null}
          {/* Quản lý quỹ */}
          {/* {this.props.screenName === 'FundsManagement' && Array.isArray(sumItem)
            ? this.renderSumAccounting(sumItem, advanceReportsData)
            : null} */}
          {this.props.screenName === "FundsManagement" && Array.isArray(sumItem)
            ? sumItem?.map((item, index) => {
                const startIndex = advanceReportsData?.length + 1;
                return renderAddingRow(
                  item,
                  index,
                  startIndex,
                  columnsRenderDataFund,
                  this.props.displayColumnInfos,
                  mapDataFund,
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
      // <OverlayWrapper active={this.props.fetchColumnsLoading}>
      <div>
        <Row>
          <Col>
            <Card className={styleWithCard()}>
              {/* <ConditionalWrapper
                condition={this.props.activeTab === 0}
                wrapper={(children) => <ViewPort>{children}</ViewPort>}
              > */}
              <CardHeader>{this.renderExportFile()}</CardHeader>
              {/* </ConditionalWrapper> */}

              <CardBody>
                {this.renderSetupDialog()}
                {/* <ConditionalWrapper
                  condition={this.props.activeTab === 0}
                  wrapper={(children) => <ViewPort>{children}</ViewPort>}
                > */}
                <div>
                  {this.props.customSearch && this.props.customSearch.render
                    ? this.props.customSearch.render()
                    : this.renderSearchAddForm()}
                </div>

                {/* </ConditionalWrapper> */}

                {this.props.customNav && this.props.customNav.render
                  ? this.props.customNav.render()
                  : null}
                {this.renderTableData()}
                {this.renderTableExtend()}
                {this.props.renderPagination}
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
    fetchAdvanceReportsExcel,
    actionGetAllUnitType,
    actionUpdateLockFundsAccounting,
    exportExcel,
  },
  null,
  { forwardRef: true },
)(ReportForm);
