import React from "react";
import { connect } from "react-redux";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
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
  actionGetSummaryDataEx,
  getConsignmentInfoById,
  getSettingInfoByGroupId,
  updateShowAlert,
} from "actions";
import { getDeliveryDetailDate } from "actions/report/deliveryDetailReport";
import {
  decodeColumnsTree,
  extractDisplayColumnInfo,
} from "commons/columnTreeUtils";
import { downloadExcel } from "commons/exportUtils";
import {
  caculatorTotalColumns,
  formmatDateToDDMMYYYYY,
  renderHeaderReportPrint,
} from "commons/utils";
import { fommatCurrency } from "commons/ValidateEditable";
import { iconCard, titleSpan } from "const/styleConstant";
import {
  COLUMNS_FOR_CACULATOR_NORMAL,
  createPdfColumns,
  styleExportFile,
  TITLE_GROUP_SUMMARY_TAB,
} from "Pages/SettlementCustomers/utils";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";

import { TABLE_COLUMNS } from "./columns";
import {
  convertDataDelivery,
  createTableDataDataSet,
  createTableDataDataSetSummaryTab,
  feeRowGroup,
  processingTransportFeeRender,
  titleSummaryGroupData,
  totalResultRow,
  totalRowGroupSummaryFee,
} from "./utils";

import "./styles.css";

pdfMake.vfs = pdfFonts;
const TITLE_TOTAL_FEE = "Tổng";
export const fieldToCaculatorTotal = [
  "ScaledOverallDeliveryWeight",
  "DeliveryWeight",
  "ScaledOverallReceiveWeight",
  "ReceiveWeight",
  "NetWeight",
  "Diff",
  "TotalDiff",
];

class Example1 extends React.Component {
  constructor(props) {
    super(props);
    this.state = { active: 0 };
  }

  componentDidMount() {
    this.props.actionGetSummaryDataEx(this.props.params.orderId);
    this.props.getDeliveryDetailDate(this.props.params.orderId);
    this.props.getSettingInfoByGroupId(2);
    this.props.getConsignmentInfoById(this.props.params.orderId);
  }
  onClickDownloadPdf = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake.createPdf(docDefinition).download(`Quyết toán khách hàng.pdf`);
  };

  onClickPrintPdf() {
    const docDefinition = this.createDocDefinition();
    pdfMake.createPdf(docDefinition).print();
  }

  exportExel = () => {
    downloadExcel(
      `print`,
      ` Quyết toán theo khách hàng (Lô hàng ${this?.props?.params?.name ?? ""}).xlsx`,
      "Data",
      TABLE_COLUMNS,
      //   columnHeader,
      `THÔNG TIN QUYẾT TOÁN KHÁCH HÀNG`,
      this.props.dataItems,
      true,
    );
  };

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

  createDataToExportFilePdf = () => {
    const { deliveryData } = this.props;
    const dataResponses = convertDataDelivery(deliveryData);
    let resultData = [];
    const columnDisplayColumns = extractDisplayColumnInfo(TABLE_COLUMNS);
    dataResponses.forEach((el, index) => {
      const totalResultColumns = this.caculatorTotalArray(
        el.field,
        fieldToCaculatorTotal,
      );
      const dataTheFirst = dataResponses[0].field ? dataResponses[0].field : [];
      const item = el.field;
      const truckingFee = item && item[0] ? item[0].TruckingFee : null;
      const truckingFeeTitle = truckingFee
        ? "( Đ.giá " + fommatCurrency(truckingFee) + " )"
        : "";
      const routeTitle = item[0]?.Address ?? "";
      const dataSet = createTableDataDataSet(
        el.field,
        columnDisplayColumns,
        index,
        dataTheFirst,
      );
      let totalRow = [];
      totalRow = feeRowGroup(
        `Tổng ${truckingFeeTitle}`,
        4,
        routeTitle,
        3,
        totalResultColumns,
      );
      resultData = [...resultData, ...dataSet, totalRow];
    });
    return resultData;
  };

  renderTitleSummaryDataDoc(no, title, colSpan, index) {
    const row = titleSummaryGroupData(no, title, colSpan);
    return row;
  }
  pushResultForArrayTotalEmpty = (fieldsForCaculatorTotal) => {
    let result = [];
    for (let i = 0; i < fieldsForCaculatorTotal.length; i++) {
      result.push(0);
    }
    return result;
  };

  renderTotalRowGroupSummaryFee(array, index) {
    const summaryTab = TITLE_GROUP_SUMMARY_TAB[index];
    const fieldsForCaculatorTotal = summaryTab.columnsForCaculator;
    const fields = fieldsForCaculatorTotal.map((el) => {
      return el.field;
    });
    if (!array) {
      const row = totalRowGroupSummaryFee(
        "",
        summaryTab.totalTitle,
        summaryTab.colSpanTotalRow,
        this.pushResultForArrayTotalEmpty(fieldsForCaculatorTotal),
        null,
        fieldsForCaculatorTotal,
      );
      //   console.log('row', row);
      return row;
    } else {
      const data = this.convertDeliveryDataForCaculatorTotal([
        { field: array },
      ]);
      const totals = this.caculatorTotalArray(data, fields);
      const row = totalRowGroupSummaryFee(
        "",
        summaryTab.totalTitle,
        summaryTab.colSpanTotalRow,
        totals,
        null,
        fieldsForCaculatorTotal,
      );
      return row;
    }
  }

  renderExtendsFee(transportFees, serviceFees, reduceFees, behaftFees) {
    const { consignmentInfos } = this.props;
    const convertTransportFees = !transportFees
      ? []
      : this.convertDeliveryDataForCaculatorTotal([{ field: transportFees }]);
    const convertServiceFees = !serviceFees
      ? []
      : this.convertDeliveryDataForCaculatorTotal([{ field: serviceFees }]);
    const convertReduceFees = !reduceFees
      ? []
      : this.convertDeliveryDataForCaculatorTotal([{ field: reduceFees }]);
    const convertBehaftFees = !behaftFees
      ? []
      : this.convertDeliveryDataForCaculatorTotal([{ field: behaftFees }]);

    const totalTransportFees = convertTransportFees
      ? caculatorTotalColumns(convertTransportFees, "TotalAmount")
      : 0;
    const totalServiceFees = convertServiceFees
      ? caculatorTotalColumns(convertServiceFees, "TotalAmount")
      : 0;
    const totalReduceFees = convertReduceFees
      ? caculatorTotalColumns(convertReduceFees, "TotalAmount")
      : 0;
    const totalBehaftFees = convertBehaftFees
      ? caculatorTotalColumns(convertBehaftFees, "TotalAmount")
      : 0;

    const totalFeeAfterReduce =
      totalTransportFees + totalServiceFees - totalReduceFees;
    const vat = consignmentInfos?.Vat ?? 0;
    const totalFeeHasVAT = vat === 0 ? 0 : (totalFeeAfterReduce * vat) / 100;
    const totalFeeReturn = totalFeeAfterReduce + totalFeeHasVAT;
    const totalFee = totalBehaftFees + totalFeeReturn;
    const totalRowAfterReduce = totalRowGroupSummaryFee(
      "",
      "Tổng tiền cước vận chuyển và chi phí dịch vụ sau giảm trừ",
      4,
      null,
      totalFeeAfterReduce,
      COLUMNS_FOR_CACULATOR_NORMAL,
    );
    const totalRowVAT = totalRowGroupSummaryFee(
      "",
      `Tổng thuế VAT (${vat}%)`,
      4,
      null,
      totalFeeHasVAT,
      COLUMNS_FOR_CACULATOR_NORMAL,
    );

    const totalRowReturnFee = totalRowGroupSummaryFee(
      "",
      "Số tiền trên hóa đơn",
      4,
      null,
      totalFeeReturn,
      COLUMNS_FOR_CACULATOR_NORMAL,
    );

    const totalRowFee = totalRowGroupSummaryFee(
      "III",
      "Tổng tiền thanh toán",
      4,
      null,
      totalFee,
      COLUMNS_FOR_CACULATOR_NORMAL,
    );

    const resultReduceFee = [
      totalRowAfterReduce,
      totalRowVAT,
      totalRowReturnFee,
    ];
    const totalFeeRow = [totalRowFee];
    const result = { resultReduceFee: resultReduceFee, totalFee: totalFeeRow };
    return result;
  }

  filterOverTime(response) {
    const responseForCaculatorTotal = response ? response : [];
    const filterOverTimeFee = responseForCaculatorTotal.filter(
      (el) => el.Content === "Lưu ca",
    );
    const filterFeeIsNotOverTime = responseForCaculatorTotal.filter(
      (el) => el.Content !== "Lưu ca",
    );
    const overTimeNotEmpty = filterOverTimeFee.filter(
      (el) => el.TotalAmount !== 0,
    );
    const responseMapped = [...filterFeeIsNotOverTime, ...overTimeNotEmpty];
    return responseMapped;
  }

  renderColumnsFeeSummaryDoc = () => {
    const { summaryDatas } = this.props;
    let summaryDataExtracted = this.extracDataSummaryTab(summaryDatas);
    const extendFees = this.renderExtendsFee(
      summaryDataExtracted[0],
      this.filterOverTime(summaryDataExtracted[1]),
      summaryDataExtracted[2],
      summaryDataExtracted[3],
    );
    summaryDataExtracted[1] = this.filterOverTime(summaryDataExtracted[1]);
    let result = [];
    TITLE_GROUP_SUMMARY_TAB.forEach((el, i) => {
      const summaryData =
        i === 0
          ? processingTransportFeeRender(summaryDataExtracted[i])
          : summaryDataExtracted[i];
      const columns = createPdfColumns(el.columns);
      let titleGroupRow = this.renderTitleSummaryDataDoc(el.no, el.title, 5, i);
      let totalRow = this.renderTotalRowGroupSummaryFee(summaryData, i);
      //   console.log('totalRow', totalRow);
      let rows = [];
      if (summaryData && summaryData.length > 0) {
        summaryData.forEach((summary, index) => {
          const dataRows = createTableDataDataSetSummaryTab(
            [summary],
            columns,
            index,
            i,
          );
          rows = [...rows, ...dataRows];
        });
      }
      const rowReduce = extendFees.resultReduceFee;
      const rowTotalFee = extendFees.totalFee;

      const mergeReduceFee = i === 2 ? [...rowReduce] : [];
      const mergeTotalFee = i === 3 ? [...rowTotalFee] : [];
      let mergeDataRows = [
        titleGroupRow,
        columns,
        ...rows,
        totalRow,
        ...mergeReduceFee,
        ...mergeTotalFee,
      ];

      result = [...result, ...mergeDataRows];
    });
    // console.log('result', result);
    return result;
  };

  createDocDefinition = () => {
    // const columns = createPdfColumns(TABLE_COLUMNS);
    const { deliveryData, consignmentInfos } = this.props;
    const data = convertDataDelivery(deliveryData);
    // console.log('deliveryData', deliveryData);
    const displayColumnsHierachy = decodeColumnsTree(TABLE_COLUMNS);
    const columns = this.createPdfColumnsDataSet(displayColumnsHierachy);
    const resultData = this.createDataToExportFilePdf();
    const deliveryDataForCaculatorTotal =
      this.convertDeliveryDataForCaculatorTotal(data);
    const totalResultColumns = this.caculatorTotalArray(
      deliveryDataForCaculatorTotal,
      fieldToCaculatorTotal,
    );
    const totalResultRowData = totalResultRow(
      "Tổng cộng",
      7,
      totalResultColumns,
    );
    // console.log('resultData', columns, resultData, totalResultRowData);
    const columnsDetail = this.renderColumnsFeeSummaryDoc();
    const contQuantity = consignmentInfos?.ContQuantity ?? "";
    const contCategory = consignmentInfos?.ContCategory?.Abbr ?? "";
    const docDefinition = {
      pageSize: "A4",
      pageOrientation: "landscape",
      //   pageMargins: [20, 40, 20, 40],
      content: [
        renderHeaderReportPrint(this.props.dataItems, ""),
        { text: " BẢNG KÊ CƯỚC VẬN CHUYỂN", style: "header" },
        {
          text: `Mã lô / BK: ${consignmentInfos?.ConsignmentCode ?? ""}`,
          alignment: "center",
          fontSize: 9,
        },
        {
          text: `Loại hàng : ${consignmentInfos?.GoodsCategoryInfo?.GoodsCategoryName ?? ""}`,
          alignment: "center",
          fontSize: 9,
        },
        {
          text: `Số lượng : ${contQuantity + " x " + contCategory}`,
          alignment: "center",
          fontSize: 9,
        },
        {
          text: `Số vận đơn : ${consignmentInfos?.BillBookingNo ?? ""}`,
          alignment: "center",
          fontSize: 9,
        },
        {
          text: `Số TK : ${consignmentInfos?.CustomsDeclarationNo ?? ""}`,
          alignment: "center",
          fontSize: 9,
        },
        {
          text: `Kính gửi: ${consignmentInfos?.Customer?.CustomerName ?? ""}`,
          alignment: "left",
          bold: true,
          italics: true,
          margin: [0, 0, 0, 5],
        },
        {
          style: "tableExample",
          fontSize: 10,
          table: {
            // widths: [25, 80, '*', 20, '*', '*', '*', '*', '*'],
            body: [...columns, ...resultData, totalResultRowData],
          },
        },
        {
          style: "tableExample",
          fontSize: 10,
          table: {
            // widths: [25, 80, '*', 20, '*', '*', '*', '*', '*'],
            body: [...columnsDetail],
          },
        },
        {
          columns: [
            [
              {
                text: "Xác nhận của chủ hàng",
                style: "",
                bold: true,
                fontSize: 11,
                alignment: "center",
              },
              {
                text: `(Ký và ghi họ tên)`,
                fontSize: 10,
                italics: true,
                alignment: "center",
              },
            ],
            [
              {
                text: ".......... ,ngày ..... tháng ..... năm 20.....",
                // style: 'author'
                style: "",
                margin: [0, 0, 0, 5],
                fontSize: 10,
                alignment: "center",
              },
              {
                text: `${localStorage.getItem("companyName")}`,
                style: "",
                bold: true,
                fontSize: 11,
                alignment: "center",
              },
            ],
          ],
          // optional space between columns
          columnGap: 10,
        },
      ],
      styles: styleExportFile,
      defaultStyle: {
        // alignment: 'justify'
      },
    };
    return docDefinition;
  };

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

  mapValueDisplayDocument = (value, indexValue, i) => {
    switch (indexValue) {
      case "no":
        return i + 1;
      case "cnst":
        return "x";
      case "Unit":
        return value !== null ? value.Abbr : "";
      case "UnitPrice":
        return fommatCurrency(value);
      case "TotalAmount":
        return fommatCurrency(value);
      default:
        return value;
    }
  };

  renderExportFile() {
    const { deliveryData, summaryDatas } = this.props;
    const isEnableBtnExportFile =
      deliveryData &&
      summaryDatas &&
      deliveryData.length > 0 &&
      summaryDatas.length > 0;
    return (
      <Row>
        <Col md="4" xs="3">
          <i className={`fa fa-tasks ${iconCard}`}></i>
          <span className={titleSpan}> Quyết toán theo khách hàng</span>
        </Col>
        <Col md="8" xs="9">
          <div style={{ float: "right" }}>
            <React.Fragment>
              <Button
                color="secondary"
                className="btn"
                onClick={this.exportExel}
                disabled={false}
              >
                <i
                  className="fa fa-file-excel"
                  aria-hidden="true"
                  style={{ color: "green" }}
                ></i>{" "}
                Excel
              </Button>
              <Button
                className="btn"
                onClick={(event) => this.onClickDownloadPdf()}
                disabled={!isEnableBtnExportFile}
              >
                <i className="fa fa-file-pdf" style={{ color: "red" }}></i> Pdf
              </Button>
              <Button
                className="btn"
                onClick={(event) => this.onClickPrintPdf()}
                disabled={!isEnableBtnExportFile}
              >
                <i className="fa fa-print"></i> In
              </Button>
            </React.Fragment>
          </div>
        </Col>
      </Row>
    );
  }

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
    return <thead>{this.extractColumnsHeaderTable(TABLE_COLUMNS)}</thead>;
  }

  renderTotalRow = (
    title,
    colSpanTotal,
    routerName,
    colSpanRouteColumns,
    array,
    totalValue,
    keyCaculatorTotals,
  ) => {
    let totalArray = [];
    if (keyCaculatorTotals && keyCaculatorTotals.length > 0) {
      keyCaculatorTotals.forEach((item) => {
        const totalResultColumns = caculatorTotalColumns(array, item);
        totalArray.push(totalResultColumns);
      });
    }
    const renderManyColumnsTotal = () => {
      if (!totalValue) {
        return keyCaculatorTotals.map((el, i) => {
          const totalResult = totalArray[i];
          return (
            <td className="total-result" key={i}>
              {fommatCurrency(totalResult)}
            </td>
          );
        });
      }
    };
    return (
      <React.Fragment>
        <tr>
          <td className="total-row" colSpan={colSpanTotal}>
            {title}
          </td>
          <td className="total-row" colSpan={colSpanRouteColumns}>
            {routerName}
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

  renderTotalRowSummaryTab = (
    title,
    colSpanTotal,
    routerName,
    colSpanRouteColumns,
    array,
    totalValue,
    keyCaculatorTotals,
  ) => {
    let totalArray = [];
    if (keyCaculatorTotals && keyCaculatorTotals.length > 0) {
      keyCaculatorTotals.forEach((item) => {
        if (item.isCaculator) {
          const totalResultColumns = caculatorTotalColumns(array, item.field);
          totalArray.push(totalResultColumns);
        } else {
          totalArray.push("");
        }
      });
    }
    const renderManyColumnsTotal = () => {
      if (!totalValue) {
        return keyCaculatorTotals.map((el, i) => {
          const totalResult = totalArray[i];
          return (
            <td className="total-result" key={i}>
              {totalResult !== "" ? fommatCurrency(totalResult) : ""}
            </td>
          );
        });
      }
    };
    return (
      <React.Fragment>
        <tr>
          <td className="total-row" colSpan={colSpanTotal}>
            {title}
          </td>
          {totalValue ? (
            <td className="total-result">{totalValue}</td>
          ) : (
            renderManyColumnsTotal()
          )}
        </tr>
      </React.Fragment>
    );
  };

  renderTableDetailBody = (dataResponse, index) => {
    const titleTotalRow =
      dataResponse && dataResponse[0] ? dataResponse[0].Address : "-";
    // const truckingTypeId = dataResponse && dataResponse[0] ? dataResponse[0].TruckingTypeId : null;
    const truckingFee =
      dataResponse && dataResponse[0] ? dataResponse[0].TruckingFee : null;
    const truckingFeeTitle = truckingFee
      ? "( " + fommatCurrency(truckingFee) + " )"
      : "";
    // const truckingFeeIsNotCont = truckingFee ? '( ' + fommatCurrency(truckingFee) + ' /1000 kg )' : '';
    // const goodTypeIsCont = truckingTypeId === GOOD_TYPE_IS_CONT;
    // const truckingFeeTitle = goodTypeIsCont ? truckingFeeIsCont : truckingFeeIsNotCont;
    // console.log('dataResponse', dataResponse);
    return (
      <React.Fragment key={index}>
        {dataResponse.map((el, i) => {
          const deliveryDate = formmatDateToDDMMYYYYY(el.DeliveryDate);
          const receiveTruckingFeeDate = formmatDateToDDMMYYYYY(
            el.DepartureDate,
          );
          const contNo = el?.ConsignmentContainers[0]?.ContSerialNo ?? "";
          const prePlateNo = el?.TractorTrailer?.PrePlateNo ?? "";
          const platNo = el?.TractorTrailer?.PlateNo ?? "";
          const car = prePlateNo + "-" + platNo;

          return (
            <tr key={i}>
              <th scope="row">{i + 1}</th>
              <td>{deliveryDate}</td>
              <td>{receiveTruckingFeeDate}</td>
              <td>{contNo}</td>
              <td>{car}</td>
              <td>{el.Address}</td>
              <td>{el.GoodsCategoryName}</td>
              <td>{fommatCurrency(el.ScaledOverallDeliveryWeight)}</td>
              <td>{fommatCurrency(el.DeliveryWeight)}</td>
              <td>{fommatCurrency(el.ScaledOverallReceiveWeight)}</td>
              <td>{fommatCurrency(el.ReceiveWeight)}</td>
              <td>{fommatCurrency(el.NetWeight)}</td>
              <td>{fommatCurrency(el.Diff)}</td>
              <td>{fommatCurrency(el.TotalDiff)}</td>
              <td>{el.Note}</td>
            </tr>
          );
        })}
        {this.renderTotalRow(
          `Tổng ${truckingFeeTitle}`,
          4,
          titleTotalRow,
          3,
          dataResponse,
          null,
          fieldToCaculatorTotal,
        )}
      </React.Fragment>
    );
  };

  mapTableReportWithData() {
    const { deliveryData } = this.props;
    // const data = convertObjectToArrayInObject(EXMAPLE_DATA_TEST, 'Address');
    const data = convertDataDelivery(deliveryData);
    const deliveryDataForCaculatorTotal =
      this.convertDeliveryDataForCaculatorTotal(data);
    return (
      <React.Fragment>
        {data.map((el, i) => {
          return this.renderTableDetailBody(el.field, i);
        })}
        {this.renderTotalRow(
          "Tổng cộng",
          4,
          "",
          3,
          deliveryDataForCaculatorTotal,
          null,
          fieldToCaculatorTotal,
        )}
      </React.Fragment>
    );
  }

  convertDeliveryDataForCaculatorTotal(datas) {
    let result = [];
    if ((datas && datas.length === 0) || !datas) return [];
    datas.forEach((el) => {
      const item = el.field;
      result.push(...item);
    });
    return result;
  }

  renderTableDetailData() {
    return <tbody>{this.mapTableReportWithData()}</tbody>;
  }

  renderTableDetail() {
    // console.log('deliveryData', this.props.deliveryData);
    return (
      <React.Fragment>
        <Table bordered className="table-custom">
          {this.renderTitleColumnsTable()}
          {this.renderTableDetailData()}
        </Table>
      </React.Fragment>
    );
  }

  renderTableSummaryTab() {
    return (
      <React.Fragment>
        <Table bordered className="table-custom mt-3">
          {this.renderTableBodySummaryTab()}
        </Table>
      </React.Fragment>
    );
  }

  mapTypeValue(datas) {
    if (datas && datas.length === 0) return [];
    let result = [];
    datas.forEach((item) => {
      const type = item[0].TypeId;
      result[type - 1] = item;
    });

    return result;
  }

  extracDataSummaryTab(arr) {
    let result = [];
    let isTypeOther = 0;
    if (arr && arr.length === 0) return [];
    arr.forEach((item, i) => {
      result[i] = [];
      if (i === 0 || item.TypeId !== arr[i - 1].TypeId) {
        result[i].push(item);
        isTypeOther = i;
      } else {
        result[isTypeOther].push(item);
        result[i] = [];
      }
    });
    const resultHasData = result.filter((el) => {
      return el.length > 0;
    });
    const mapDataWithTypeId = this.mapTypeValue(resultHasData);
    return mapDataWithTypeId;
  }

  renderTableBodySummaryTab() {
    const { summaryDatas } = this.props;
    const summary_SelectedInCustomerSettlement_True = summaryDatas.filter(
      (item) => item.SelectedInCustomerSettlement,
    );
    const summaryDataExtracted = this.extracDataSummaryTab(
      summary_SelectedInCustomerSettlement_True,
    );
    const summaryTabFunc = [
      {
        func: this.renderSummaryTabTransportFee,
        funcs: [processingTransportFeeRender],
      },
      {
        func: this.renderSummaryTabServicesFee,
      },
      {
        func: this.renderSummaryTabReduceFee,
      },
      {
        func: this.renderSummaryTabGoodFee,
        funcs: [this.renderTotalTransportFeeAndReduceFee],
      },
      {
        func: this.renderSummaryTabBillCustomer,
      },
    ];
    return (
      <React.Fragment>
        <tbody>
          {TITLE_GROUP_SUMMARY_TAB.map((group, i) => {
            const func = summaryTabFunc[i].func;
            const column = this.renderHeaderSummaryTab(group.columns);
            const totalFunc = this.renderTotalRowSummaryTab;
            return (
              <React.Fragment key={i}>
                <tr key={i} className="group-fee">
                  <td>{group.no}</td>
                  <td colSpan="5">{group.title}</td>
                </tr>
                {func(
                  summaryDataExtracted[i],
                  column,
                  totalFunc,
                  summaryDataExtracted,
                  summaryTabFunc[i].funcs,
                  this.props,
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </React.Fragment>
    );
  }

  findDataByType(arr, type) {
    if (arr && arr.length === 0) return [];
    const result = arr.filter((el) => {
      return el.TypeId === type;
    });
    return result;
  }

  renderHeaderSummaryTab(columns) {
    // console.log('renderHeaderSummaryTab', columns);
    return this.extractColumnsHeaderTable(columns);
  }

  renderSummaryTabTransportFee(
    response,
    columns,
    totalFunc,
    responsesHasAllType,
    funcs,
    props,
  ) {
    // console.log('renderSummaryTabTransportFee', response, columns);
    const processinRenderTransportFee = funcs[0];
    const responseRender = processinRenderTransportFee(response);
    const responseForCaculatorTotal = response ? response : [];
    const fieldsCaculator = [
      { field: "Quantity", isCaculator: true },
      { field: "DeliveryWeight", isCaculator: true },
      { field: "UnitPrice", isCaculator: false },
      { field: "TotalAmount", isCaculator: true },
    ];
    return (
      <React.Fragment>
        {columns}
        {responseRender
          ? responseRender.map((el, i) => {
              return (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{el.Content ? el.Content : ""}</td>
                  <td className="num-style">{el.Quantity}</td>
                  <td className="num-style">
                    {fommatCurrency(el.DeliveryWeight)}
                  </td>
                  <td className="fomat_currency">
                    {fommatCurrency(el.UnitPrice)}
                  </td>
                  <td className="fomat_currency">
                    {fommatCurrency(el.TotalAmount)}
                  </td>
                </tr>
              );
            })
          : null}
        {totalFunc(
          "Tổng cước vận chuyển",
          2,
          null,
          null,
          responseForCaculatorTotal,
          null,
          fieldsCaculator,
        )}
      </React.Fragment>
    );
  }

  renderSummaryTabServicesFee(
    response,
    columns,
    totalFunc,
    responsesHasAllType,
    funcs,
    props,
  ) {
    // console.log('renderSummaryTabServicesFee', response, columns);
    const responseForCaculatorTotal = response ? response : [];
    const filterOverTimeFee = responseForCaculatorTotal.filter(
      (el) => el.Content === "Lưu ca",
    );
    const filterFeeIsNotOverTime = responseForCaculatorTotal.filter(
      (el) => el.Content !== "Lưu ca",
    );
    const overTimeNotEmpty = filterOverTimeFee.filter(
      (el) => el.TotalAmount !== 0,
    );
    const responseMapped = [...filterFeeIsNotOverTime, ...overTimeNotEmpty];
    const fieldsCaculator = [
      { field: "Quantity", isCaculator: false },
      { field: "UnitPrice", isCaculator: false },
      { field: "TotalAmount", isCaculator: true },
    ];
    return (
      <React.Fragment>
        {columns}
        {responseMapped
          ? responseMapped.map((el, i) => {
              return (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td colSpan="2">{el.Content ? el.Content : ""}</td>
                  <td className="num-style">{el.Quantity}</td>
                  <td className="fomat_currency">
                    {fommatCurrency(el.UnitPrice)}
                  </td>
                  <td className="fomat_currency">
                    {fommatCurrency(el.TotalAmount)}
                  </td>
                </tr>
              );
            })
          : null}
        {totalFunc(
          "Tổng tiền phát sinh + dịch vụ",
          3,
          null,
          null,
          responseMapped,
          null,
          fieldsCaculator,
        )}
      </React.Fragment>
    );
  }

  renderTotalTransportFeeAndReduceFee(responsesHasAllType, props) {
    const { consignmentInfos } = props;
    const responseForCaculatorTotalReduceFee =
      responsesHasAllType && responsesHasAllType[2]
        ? responsesHasAllType[2]
        : [];
    const responseForCaculatorTotalTransportFee =
      responsesHasAllType && responsesHasAllType[0]
        ? responsesHasAllType[0]
        : [];
    const responseForCaculatorTotalServiceFee =
      responsesHasAllType && responsesHasAllType[1]
        ? responsesHasAllType[1]
        : [];
    const vat = consignmentInfos?.Vat ?? 0;

    const totalReduceFee = caculatorTotalColumns(
      responseForCaculatorTotalReduceFee,
      "TotalAmount",
    );
    const totalTransportFee = caculatorTotalColumns(
      responseForCaculatorTotalTransportFee,
      "TotalAmount",
    );
    const totalServiceFee = caculatorTotalColumns(
      responseForCaculatorTotalServiceFee,
      "TotalAmount",
    );
    const totalFeeContinue =
      totalTransportFee + totalServiceFee - totalReduceFee;
    const totalFeeHasVAT = vat === 0 ? 0 : (totalFeeContinue * vat) / 100;
    const totalFee = totalFeeContinue + totalFeeHasVAT;
    return totalFee;
  }
  renderSummaryTabReduceFee(
    response,
    columns,
    totalFunc,
    responsesHasAllType,
    funcs,
    props,
  ) {
    // console.log('renderSummaryTabReduceFee', responsesHasAllType);
    const { consignmentInfos } = props;
    const vat = consignmentInfos?.Vat ?? 0;
    const responseForCaculatorTotal = response ? response : [];
    const responseForCaculatorTotalTransportFee =
      responsesHasAllType && responsesHasAllType[0]
        ? responsesHasAllType[0]
        : [];
    const responseForCaculatorTotalServiceFee =
      responsesHasAllType && responsesHasAllType[1]
        ? responsesHasAllType[1]
        : [];

    const totalReduceFee = caculatorTotalColumns(
      responseForCaculatorTotal,
      "TotalAmount",
    );
    const totalTransportFee = caculatorTotalColumns(
      responseForCaculatorTotalTransportFee,
      "TotalAmount",
    );
    const totalServiceFee = caculatorTotalColumns(
      responseForCaculatorTotalServiceFee,
      "TotalAmount",
    );
    const totalFeeContinue =
      totalTransportFee + totalServiceFee - totalReduceFee;
    const totalFeeHasVAT = vat === 0 ? 0 : (totalFeeContinue * vat) / 100;
    const totalFee = totalFeeContinue + totalFeeHasVAT;

    return (
      <React.Fragment>
        {columns}
        {response
          ? response.map((el, i) => {
              return (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td colSpan="2">{el.Content ? el.Content : ""}</td>
                  <td className="num-style">{el.Quantity}</td>
                  <td className="fomat_currency">
                    {fommatCurrency(el.UnitPrice)}
                  </td>
                  <td className="fomat_currency">
                    {fommatCurrency(el.TotalAmount)}
                  </td>
                </tr>
              );
            })
          : null}
        {totalFunc(
          "Tổng các khoản giảm trừ",
          5,
          null,
          null,
          responseForCaculatorTotal,
          fommatCurrency(totalReduceFee),
          [],
        )}
        {totalFunc(
          "Tổng tiền cước vận chuyển và chi phí dịch vụ sau giảm trừ",
          5,
          null,
          null,
          responseForCaculatorTotal,
          fommatCurrency(totalFeeContinue),
          [],
        )}
        {totalFunc(
          `Tổng thuế VAT (${vat}%)`,
          5,
          null,
          null,
          responseForCaculatorTotal,
          fommatCurrency(totalFeeHasVAT),
          [],
        )}
        {totalFunc(
          "Số tiền trên hóa đơn",
          5,
          null,
          null,
          responseForCaculatorTotal,
          fommatCurrency(totalFee),
          [],
        )}
      </React.Fragment>
    );
  }
  renderSummaryTabGoodFee(
    response,
    columns,
    totalFunc,
    responsesHasAllType,
    funcs,
    props,
  ) {
    // console.log('renderSummaryTabGoodFee', response, columns);
    const responseForCaculatorTotal = response ? response : [];
    const totalBehaft = caculatorTotalColumns(
      responseForCaculatorTotal,
      "TotalAmount",
    );
    const totalTransportAndReduceFeeFunc = funcs[0];
    const totalTransportAndReduceFee = totalTransportAndReduceFeeFunc(
      responsesHasAllType,
      props,
    );
    const total = totalBehaft + totalTransportAndReduceFee;
    const fieldsCaculator = [
      { field: "SettlementDate", isCaculator: false },
      { field: "BillNo", isCaculator: false },
      { field: "TotalAmount", isCaculator: true },
    ];
    return (
      <React.Fragment>
        {columns}
        {response
          ? response.map((el, i) => {
              return (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td colSpan="2">{el.Content ? el.Content : ""}</td>
                  <td>
                    {el.SettlementDate
                      ? el.SettlementDate.substring(0, 10)
                      : ""}
                  </td>
                  <td>{el.BillNo}</td>
                  <td className="fomat_currency">
                    {fommatCurrency(el.TotalAmount)}
                  </td>
                </tr>
              );
            })
          : null}
        {totalFunc(
          "Tổng tiền chi hộ",
          3,
          null,
          null,
          responseForCaculatorTotal,
          null,
          fieldsCaculator,
        )}
        <tr className="group-fee ">
          <td>III</td>
          <td colSpan="4">Tổng tiền thanh toán (1)+(2)</td>
          <td className="total-result">{fommatCurrency(total)}</td>
        </tr>
      </React.Fragment>
    );
  }
  renderSummaryTabBillCustomer(
    response,
    columns,
    totalFunc,
    responsesHasAllType,
    funcs,
    props,
  ) {
    // console.log('renderSummaryTabBillCustomer', response, columns);
    return (
      <React.Fragment>
        {columns}
        {response
          ? response.map((el, i) => {
              return (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td colSpan="2">{el.Content ? el.Content : ""}</td>
                  <td>
                    {el.SettlementDate
                      ? el.SettlementDate.substring(0, 10)
                      : ""}
                  </td>
                  <td>{el.BillNo}</td>
                  <td className="fomat_currency">
                    {fommatCurrency(el.TotalAmount)}
                  </td>
                </tr>
              );
            })
          : null}
      </React.Fragment>
    );
  }

  setActive = (idx) => {
    this.setState({ active: idx });
    // this.refetchAccountingRepairList(1, this.props.pagination.pageSize, settlementStatusId, idx);
  };

  renderTabData() {
    const test = this.renderHeaderSummaryTab(TABLE_COLUMNS);
    // console.log('test', test);
    return (
      <div id="print">
        <CTabs
          activeTab={this.state.active}
          onActiveTabChange={(idx) => this.setActive(idx)}
        >
          <CNav variant="tabs">
            <CNavItem>
              <CNavLink>Chi tiết</CNavLink>
            </CNavItem>
            <CNavItem>
              <CNavLink>Tổng hợp phí</CNavLink>
            </CNavItem>
          </CNav>
          <CTabContent>
            <CTabPane>{this.renderTableDetail()}</CTabPane>
            <CTabPane>{this.renderTableSummaryTab()}</CTabPane>
          </CTabContent>
        </CTabs>
      </div>
    );
  }

  render() {
    return (
      <div>
        <Row>
          <Col>
            <Card>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {/*this.renderSearchAddForm()*/}
                {this.renderTabData()}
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
  loading:
    state.settlementFollowCustomerReducers.loading ||
    state.settingInfoStore.loading,
  typeMessage:
    state.settlementFollowCustomerReducers.typeMessage ||
    state.settingInfoStore.typeMessage,
  message:
    state.settlementFollowCustomerReducers.message ||
    state.settingInfoStore.message,
  isShowMessage:
    state.settlementFollowCustomerReducers.isShowMessage ||
    state.settingInfoStore.isShowMessage,
  statusSettlementCus:
    state.settlementFollowCustomerReducers.statusSettlementCus,
  dataItems: state.settingInfoStore.dataItems,
  reload: state.settlementFollowCustomerReducers.reload,
  summaryDatas: state.settlementFollowCustomerReducers.summaryDatas,
  deliveryData: state.deliveryDetailReportStore.details,
  consignmentInfos: state.settlementFollowCustomerReducers.consignmentInfos,
});

const mapDispatchToProps = (dispatch) => {
  return {
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    getSettingInfoByGroupId: (id) => {
      dispatch(getSettingInfoByGroupId(id));
    },
    actionGetSummaryDataEx: (consignmentId) =>
      dispatch(actionGetSummaryDataEx(consignmentId)),
    getDeliveryDetailDate: (consignmentId) =>
      dispatch(getDeliveryDetailDate(consignmentId)),
    getConsignmentInfoById: (id) => dispatch(getConsignmentInfoById(id)),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(Example1);
