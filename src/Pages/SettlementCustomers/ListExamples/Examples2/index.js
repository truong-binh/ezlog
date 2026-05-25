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
  actionGetTruckingFeeByConsignmentId,
  actionSearchTruckingFee,
  setValueDefaultPropsDataFee,
} from "actions";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import {
  getConsignmentInfoById,
  getList,
} from "actions/settlementFollowCustomer";
import { downloadExcel } from "commons/exportUtils";
import { caculatorTotalColumns, renderHeaderReportPrint } from "commons/utils";
import { fommatCurrency } from "commons/ValidateEditable";
import {
  ODR_MNG_INPUT_TRUCKING_TYPE_OPTIONS,
  TRUCKING_TYPE_ID_IS_CONT,
} from "const/common";
import { iconCard, titleSpan } from "const/styleConstant";
import _ from "lodash";
import {
  createPdfColumns,
  extractConsignmentContainer,
  findFeesHasTotalAmount,
  getAddingFee,
  mapmodalTransportFee,
  mergeListAddingFees,
  mergeTransportFeeData,
  renderTitleGroupRowOtherFee,
  renderTitleGroupRowSeviceFee,
  renderTotalColumn,
  styleExportFile,
  TITLE_TOTAL_COLUMNS_PDF,
  TYPE_IS_CHUNG_TU,
  TYPE_IS_CUOC_VC,
  TYPE_IS_OVER_TIME,
  TYPE_IS_PHI_DV,
  TYPE_IS_PHI_DV_EXTENDS,
  TYPE_SELECT_CHUNG_TU,
  TYPE_SELECT_DICH_VU,
  TYPE_SELECT_TRA_HO,
} from "Pages/SettlementCustomers/utils";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";

import { TABLE_COLUMNS, TABLE_COLUMNS_EXPORT_EXCEL } from "./columns";

import "./styles.css";
pdfMake.vfs = pdfFonts;
const TITLE_TOTAL_FEE = "Tổng";
class Example2 extends React.Component {
  constructor(props) {
    super(props);
  }

  componentDidMount() {
    // this.props.getList(this.props.params.orderId);
    this.processingDataFromServer();
    this.props.getSettingInfoByGroupId(2);
    this.props.getConsignmentInfoById(this.props.params.orderId);
  }

  processingDataFromServer() {
    Promise.all([
      this.props.getList(this.props.params.orderId),
      this.props.getTruckingFeeByConsignmentId(
        this.props?.params?.orderId ?? null,
      ),
    ])
      .then((res) => {
        // console.log(res);
        const transportFee = res[1]?.value?.data?.data ?? [];
        const feeNormal = res[0]?.value?.data?.data?.data?.data ?? [];
        const listAddingFee = getAddingFee(transportFee);
        const addingFeeMerged = mergeListAddingFees(listAddingFee);
        const findAddingFeePassCondition =
          findFeesHasTotalAmount(addingFeeMerged);
        const mapModalTransportFee = mapmodalTransportFee(
          findAddingFeePassCondition,
        );
        const consignmentContainer = extractConsignmentContainer(
          mapModalTransportFee,
          TRUCKING_TYPE_ID_IS_CONT,
        );
        let mergeTransportFee = mergeTransportFeeData(consignmentContainer);
        mergeTransportFee = mergeTransportFee.map((item) => {
          return { ...item, SelectedInCustomerSettlement: true };
        });
        const dataHasNotTransportFee = feeNormal.filter((el) => {
          return el.FeeCategoryId !== TYPE_IS_CUOC_VC;
        });
        const fee = [...dataHasNotTransportFee, ...mergeTransportFee];
        this.props.setValueDefaultPropsDataFee(fee);
      })
      .catch();
  }

  onClickDownloadPdf = () => {
    // const { TruckingTypeId } = this.props.statusSettlementCus;
    const docDefinition = this.createDocDefinition();
    // const docDefinitionNotCont = this.createDocDefinitionWithNotCont();
    // if (TruckingTypeId === TRUCKING_TYPE_ID_IS_NOT_CONT) {
    //   pdfMake
    //     .createPdf(docDefinitionNotCont)
    //     .download(`Quyết toán khách hàng lô hàng ${this.props.match.params.name}.pdf`);
    // } else {
    //   pdfMake.createPdf(docDefinition).download(`Quyết toán khách hàng lô hàng ${this.props.match.params.name}.pdf`);
    // }
    pdfMake
      .createPdf(docDefinition)
      .download(`Quyết toán khách hàng lô hàng ${this.props.params.name}.pdf`);
  };

  onClickPrintPdf() {
    // const { TruckingTypeId } = this.props.statusSettlementCus;
    const docDefinition = this.createDocDefinition();
    // const docDefinitionNotCont = this.createDocDefinitionWithNotCont();
    // if (TruckingTypeId === TRUCKING_TYPE_ID_IS_NOT_CONT) {
    //   pdfMake.createPdf(docDefinitionNotCont).print();
    // } else {
    //   pdfMake.createPdf(docDefinition).print();
    // }
    pdfMake.createPdf(docDefinition).print();
  }

  exportExel = () => {
    downloadExcel(
      `settlementCustomerEx2`,
      ` Quyết toán khách hàng (Lô hàng ${"1"}).xlsx`,
      "Data",
      TABLE_COLUMNS_EXPORT_EXCEL,
      //   columnHeader,
      `THÔNG TIN QUYẾT TOÁN KHÁCH HÀNG`,
      this.props.dataItems,
      true,
    );
  };

  mapValueDisplayDocument = (value, indexValue, i, item) => {
    const isTransportFees = item.FeeCategoryId === TYPE_IS_CUOC_VC;
    const isOverTimeFees = item.FeeCategoryId === TYPE_IS_OVER_TIME;
    const isServiceFees = item.FeeCategoryId === TYPE_IS_PHI_DV;

    const feeNameTransportFee = item.StandardFeeName
      ? item.StandardFeeName
      : "";
    const feeNameOverTimeOrNormal = isOverTimeFees
      ? item.StandardFeeName
      : item.FeeName;
    const feeName =
      isTransportFees || isServiceFees
        ? feeNameTransportFee
        : feeNameOverTimeOrNormal;
    const quantity = isTransportFees ? 1 : item.ActualQuantity;
    switch (indexValue) {
      case "no":
        return i + 1;
      case "const":
        return { text: "x", alignment: "center" };
      case "FeeName":
        return feeName;
      case "Unit":
        return { text: item?.Unit?.Abbr ?? "-", alignment: "center" };
      case "ActualUnitPrice":
        return fommatCurrency(value);
      case "ActualTotalAmount":
        return { text: fommatCurrency(value), alignment: "right" };
      case "Route":
        return value !== null ? value.RouteName : "-";
      case "Quantity":
        return { text: quantity, alignment: "right" };
      default:
        return value;
    }
  };

  fillRowSpanTransportFee(data, columns, index, type) {
    const fieldFomatCurrency = ["ActualUnitPrice", "ActualTotalAmount"];
    const result = [];
    const height = data.ConsignmentContainer.length || 1;
    for (let i = 0; i < height; i++) {
      result[i] = [];
      columns.forEach((column, columnIndex) => {
        if (columnIndex === 1) {
          //   const value = data.ConsignmentContainer[i].ContSerialNo;
          result[i].push({
            text: `${data.Title}`,
            rowSpan: data.ConsignmentContainer.length,
          });
        } else if (columnIndex === 3) {
          const value = { text: "x", alignment: "center" };
          result[i].push(value);
        } else if (columnIndex === 2) {
          result[i].push({ text: data.TruckingNumber, alignment: "right" });
        } else if (columnIndex === 4) {
          const Abbr = data?.ConsignmentContainer[i]?.Unit?.Abbr || "-";
          const quantityCont = data.QuantityCont ? data.QuantityCont : "";
          const value = height !== 0 ? Abbr : "";
          result[i].push({
            text: value + " (" + quantityCont + ")",
            alignment: "center",
          });
        } else {
          if (0 === i) {
            const value = this.mapValueDisplayDocument(
              data[column.index],
              column.index,
              index,
              data,
            );
            result[i].push({
              text: value,
              rowSpan: data.ConsignmentContainer.length,
              alignment: fieldFomatCurrency.includes(column.index)
                ? "right"
                : "left",
            });
          } else {
            result[i].push("");
          }
        }
      });
    }
    return result;
  }

  fillRowSpan(data, columns, index, type) {
    const fieldFomatCurrency = ["ActualUnitPrice", "ActualTotalAmount"];
    const result = [];
    columns.forEach((column, columnIndex) => {
      result[columnIndex] = [];
      const isOverTimeFees = data.FeeCategoryId === TYPE_IS_OVER_TIME;
      const isLinceseFee = data.FeeCategoryId === TYPE_IS_CHUNG_TU;
      const feeName =
        isOverTimeFees || isLinceseFee ? data.StandardFeeName : data.FeeName;
      if (columnIndex === 0) {
        result[columnIndex] = { text: index + 1, alignment: "center" };
      } else if (columnIndex === 1) {
        const value = {
          text: feeName,
          colSpan: 4,
          alignment: fieldFomatCurrency.includes(column.index)
            ? "right"
            : "left",
        };
        result[columnIndex] = value;
      } else if (columnIndex === 5) {
        // wrap long text by add an invisible zero-width space (\u200b) after every character to allow  breaking after any character
        const value = data.BillNo ? data.BillNo.split("").join("\u200b") : "";
        result[columnIndex] = value;
      } else if (columnIndex === 7) {
        const value = this.mapValueDisplayDocument(
          data[column.index],
          column.index,
          index,
          data,
        );
        const obj = {
          text: value,
          alignment: fieldFomatCurrency.includes(column.index)
            ? "right"
            : "left",
        };
        result[columnIndex] = obj;
      } else {
        result[columnIndex] = "";
      }
    });
    return result;
  }

  createTableDataDataSet(arr, type, tableIndex, columns, groupType) {
    const { statusSettlementCus } = this.props;
    const isGoodTypeIsCont =
      statusSettlementCus.TruckingTypeId ===
      ODR_MNG_INPUT_TRUCKING_TYPE_OPTIONS[1].value;
    const fieldFomatCurrency = ["ActualUnitPrice", "ActualTotalAmount"];
    const alignCenterColumn = ["no"];
    const result = [];
    arr.forEach((data, index) => {
      if (TYPE_IS_CUOC_VC === type && isGoodTypeIsCont) {
        const consignmentResult = this.fillRowSpanTransportFee(
          data,
          columns,
          tableIndex + index,
          type,
        );
        result.push(...consignmentResult);
      } else {
        const normalResult = this.customTableDataSetByType(
          groupType,
          columns,
          index,
          data,
          fieldFomatCurrency,
          alignCenterColumn,
        );
        result.push(normalResult);
      }
    });
    return result;
  }

  customTableDataSetByType(
    type,
    columns,
    index,
    data,
    fieldFomatCurrency,
    alignCenterColumn,
  ) {
    if (type === TYPE_SELECT_TRA_HO) {
      const consignmentResult = this.fillRowSpan(data, columns, index, type);
      const result = [...consignmentResult];
      return result;
    } else {
      const normalResult = columns.map((column) => {
        return {
          text: this.mapValueDisplayDocument(
            data[column.index],
            column.index,
            index,
            data,
          ),
          alignment: fieldFomatCurrency.includes(column.index)
            ? "right"
            : alignCenterColumn.includes(column.index)
              ? "center"
              : "left",
        };
      });
      return normalResult;
    }
  }

  createDocDefinition() {
    const { consignmentInfos } = this.props;
    const listDataSelected = this.props.listData.filter(
      (item) => item.SelectedInCustomerSettlement,
    );
    const dataCustom = _.filter(listDataSelected, function (item) {
      return (
        item.FeeCategoryId === TYPE_IS_PHI_DV ||
        item.FeeCategoryId === TYPE_IS_OVER_TIME ||
        item.FeeCategoryId === TYPE_IS_PHI_DV_EXTENDS
      );
    });
    const dataTransport = _.filter(listDataSelected, function (item) {
      return item.FeeCategoryId === TYPE_IS_CUOC_VC;
    });

    //TODO: find data group
    const dataFeecustom = this.findDataByType(
      listDataSelected,
      TYPE_SELECT_DICH_VU,
    );
    const dataBehaft = this.findDataByType(
      listDataSelected,
      TYPE_SELECT_TRA_HO,
    );
    const dataLincense = this.findDataByType(
      listDataSelected,
      TYPE_SELECT_CHUNG_TU,
    );

    //TODO: total by group
    const totalCustomFee = caculatorTotalColumns(
      dataFeecustom,
      "ActualTotalAmount",
    );
    const vatNumber = this.props?.consignmentInfos?.Vat ?? 0;
    const vatValue = (totalCustomFee * vatNumber) / 100;
    const totalCustomFeeIncludeVAT = totalCustomFee + vatValue;
    const totalBehaftFee = caculatorTotalColumns(
      dataBehaft,
      "ActualTotalAmount",
    );
    const totalPay = totalCustomFee + totalBehaftFee + vatValue;
    const totalLincense = caculatorTotalColumns(
      dataLincense,
      "ActualTotalAmount",
    );
    const columns = createPdfColumns(TABLE_COLUMNS);

    //TODO: render data table
    const arrCustom = this.createTableDataDataSet(
      dataCustom,
      TYPE_IS_PHI_DV,
      0,
      columns,
    );
    const arrTransport = this.createTableDataDataSet(
      dataTransport,
      4,
      arrCustom.length,
      columns,
    );
    const arrBehaft = this.createTableDataDataSet(
      dataBehaft,
      TYPE_SELECT_TRA_HO,
      0,
      columns,
      TYPE_SELECT_TRA_HO,
    );
    const arrLincese = this.createTableDataDataSet(
      dataLincense,
      TYPE_SELECT_CHUNG_TU,
      0,
      columns,
      TYPE_SELECT_TRA_HO,
    );
    const contQuantity = consignmentInfos?.ContQuantity ?? "";
    const contCategory = consignmentInfos?.ContCategory?.Abbr ?? "";
    const widths = [25, 80, "*", 20, "*", "*", "*", "*", "*"];
    const docDefinition = {
      pageSize: "A4",
      //   pageOrientation: "landscape",
      //   pageMargins: [20, 40, 20, 40],
      content: [
        renderHeaderReportPrint(this.props.dataItems, ""),
        { text: " BẢNG KÊ CƯỚC VẬN CHUYỂN", style: "header" },
        {
          text: `Mã lô / BK: ${consignmentInfos?.ConsignmentCode ?? ""}`,
          alignment: "left",
          fontSize: 9,
        },
        {
          text: `Loại hàng : ${consignmentInfos?.GoodsCategoryInfo?.GoodsCategoryName ?? ""}`,
          alignment: "left",
          fontSize: 9,
        },
        {
          text: `Số lượng : ${contQuantity + " x " + contCategory}`,
          alignment: "left",
          fontSize: 9,
        },
        {
          text: `Số vận đơn : ${consignmentInfos?.BillBookingNo ?? ""}`,
          alignment: "left",
          fontSize: 9,
        },
        {
          text: `Số TK : ${consignmentInfos?.CustomsDeclarationNo ?? ""}`,
          alignment: "left",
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
            widths,
            body: [
              columns,
              renderTitleGroupRowSeviceFee(
                "I",
                "Phí dịch vụ",
                columns?.length - 2,
              ),
              ...arrCustom,
              ...arrTransport,
              renderTotalColumn(
                vatNumber !== 0
                  ? TITLE_TOTAL_COLUMNS_PDF[0]
                  : `${TITLE_TOTAL_COLUMNS_PDF[0]} (I)`,
                fommatCurrency(totalCustomFee),
                columns?.length - 2,
              ),
              // vatNumber !== 0 &&
              renderTotalColumn(
                `${TITLE_TOTAL_COLUMNS_PDF[3]} ${vatNumber}%`,
                fommatCurrency(vatValue),
                columns?.length - 2,
              ),
              // vatNumber !== 0 &&
              renderTotalColumn(
                TITLE_TOTAL_COLUMNS_PDF[4],
                fommatCurrency(totalCustomFeeIncludeVAT),
                columns?.length - 2,
              ),
              renderTitleGroupRowOtherFee(
                "II",
                "Phí chi hộ trả hộ",
                "Số hóa đơn",
                4,
                0,
                "Số tiền",
                "Thanh toán",
              ),
              ...arrBehaft,
              renderTotalColumn(
                TITLE_TOTAL_COLUMNS_PDF[1],
                fommatCurrency(totalBehaftFee),
                columns?.length - 2,
              ),
              renderTotalColumn(
                TITLE_TOTAL_COLUMNS_PDF[2],
                fommatCurrency(totalPay),
                columns?.length - 2,
              ),
              renderTitleGroupRowOtherFee(
                "III",
                "Chứng từ trả khách",
                "Số chứng từ",
                4,
                0,
                "",
                "",
              ),
              ...arrLincese,
              renderTotalColumn(
                "Tổng",
                fommatCurrency(totalLincense),
                columns?.length - 2,
              ),
            ],
          },
        },
        {
          text: ".......... ,ngày ..... tháng ..... năm 20.....",
          style: "author",
        },
        { text: `${localStorage.getItem("companyName")}`, style: "author" },
      ],
      styles: styleExportFile,
      defaultStyle: {
        // alignment: 'justify'
      },
    };
    return docDefinition;
  }

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="4" xs="3">
            <i className={`fa fa-tasks ${iconCard}`}></i>
            <span className={titleSpan}> Quyết toán theo khách hàng</span>
          </Col>
          <Col md="8" xs="9">
            <div style={{ float: "right" }}>
              {this.props.listData !== undefined &&
              this.props.listData.length > 0 ? (
                <React.Fragment>
                  <Button
                    color="secondary"
                    className="btn"
                    onClick={this.exportExel}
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
                  >
                    <i className="fa fa-file-pdf" style={{ color: "red" }}></i>{" "}
                    Pdf
                  </Button>
                  <Button
                    className="btn"
                    onClick={(event) => this.onClickPrintPdf()}
                  >
                    <i className="fa fa-print"></i> In
                  </Button>
                </React.Fragment>
              ) : (
                <React.Fragment>
                  <Button className="btn" disabled>
                    <i className="fa fa-file-pdf" style={{ color: "red" }}></i>{" "}
                    Pdf
                  </Button>
                  <Button className="btn" disabled>
                    <i className="fa fa-print"></i> In
                  </Button>
                </React.Fragment>
              )}
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  extractColumnsHeaderTable = (columns) => {
    let subColumnsHeader = this.getSubHeaderColumns(columns);
    const hasChild = columns.some((column) => {
      return column.children;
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
            <tr key={rowIndex}>
              {row.map((el, index) => {
                return (
                  <th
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
      if (item.children) {
        subColumns.push(...item.children);
      }
    });

    return subColumns;
  };

  renderTitleColumnsTable() {
    return <thead>{this.extractColumnsHeaderTable(TABLE_COLUMNS)}</thead>;
  }

  renderTransportFee(item, i) {
    const { statusSettlementCus } = this.props;
    const isGoodTypeIsCont =
      statusSettlementCus.TruckingTypeId ===
      ODR_MNG_INPUT_TRUCKING_TYPE_OPTIONS[1].value;
    const contNumber = item.ConsignmentContainer.length;
    const transportAddress = item?.Route?.RouteName ?? "";
    if (contNumber > 1) {
      return (
        <React.Fragment key={i}>
          <tr key={i}>
            <th scope="row" rowSpan={contNumber}>
              {i + 1}
            </th>
            {/* <td>{item?.ConsignmentContainer[0]?.ContSerialNo ?? ''}</td>*/}
            <td rowSpan={contNumber}>{item.Title}</td>
            <td>{item.TruckingNumber}</td>
            <td>x</td>
            <td>{item?.ConsignmentContainer[1]?.Unit?.Abbr ?? ""}</td>
            <td rowSpan={contNumber}>{transportAddress}</td>
            <td rowSpan={contNumber} className="fomat_currency">
              {fommatCurrency(item?.ActualUnitPrice ?? 0)}
            </td>
            <td rowSpan={contNumber} className="fomat_currency">
              {fommatCurrency(item?.ActualTotalAmount ?? 0)}
            </td>
            <td rowSpan={contNumber}>{item.Note}</td>
          </tr>
          <tr>
            {/*<td>{item?.ConsignmentContainer[1]?.ContSerialNo ?? ''}</td>*/}
            <td>1</td>
            <td>x</td>
            <td>{item?.ConsignmentContainer[1]?.Unit?.Abbr ?? ""}</td>
          </tr>
        </React.Fragment>
      );
    } else {
      const feeNameWithGoodIsCont =
        item?.ConsignmentContainer[0]?.ContSerialNo ?? "";
      const feeNameWithGoodIsNotCont = item?.StandardFeeName ?? "";

      const feeName = isGoodTypeIsCont
        ? feeNameWithGoodIsCont
        : feeNameWithGoodIsNotCont;
      const quantityCont = item?.QuantityCont ?? "";
      const consignmentContainer =
        item?.ConsignmentContainer[0]?.Unit?.Abbr ?? "";
      return (
        <React.Fragment key={i}>
          <tr key={i}>
            <th scope="row">{i + 1}</th>
            {/*<td>{feeName}</td>*/}
            <td>{item.Title}</td>
            <td>{item.TruckingNumber}</td>
            <td>x</td>
            <td>{consignmentContainer + " (" + quantityCont + ")"}</td>
            <td>{transportAddress}</td>
            <td className="fomat_currency">
              {fommatCurrency(item?.ActualUnitPrice ?? 0)}
            </td>
            <td className="fomat_currency">
              {" "}
              {fommatCurrency(item?.ActualTotalAmount ?? 0)}
            </td>
            <td>{item.Note}</td>
          </tr>
        </React.Fragment>
      );
    }
  }

  renderTableBodyServiceFees = (dataResponse) => {
    return (
      <React.Fragment>
        <tr>
          <td>I</td>
          <td colSpan="8" className="total-row">
            Phí dịch vụ
          </td>
        </tr>
        {dataResponse.map((el, i) => {
          const isTransportFee = el.FeeCategoryId === TYPE_IS_CUOC_VC;
          const isOverTimeFees = el.FeeCategoryId === TYPE_IS_OVER_TIME;
          const isOverServiceFees = el.FeeCategoryId === TYPE_IS_PHI_DV;

          const feeName =
            isOverTimeFees || isOverServiceFees
              ? el.StandardFeeName
              : el.FeeName;
          if (isTransportFee) {
            return this.renderTransportFee(el, i);
          } else {
            return (
              <React.Fragment key={i}>
                <tr key={i}>
                  <th scope="row">{i + 1}</th>
                  <td>{feeName}</td>
                  <td>{el.ActualQuantity}</td>
                  <td>x</td>
                  <td>{el?.Unit?.Abbr ?? ""}</td>
                  <td>-</td>
                  <td className="fomat_currency">
                    {fommatCurrency(el?.ActualUnitPrice ?? 0)}
                  </td>
                  <td className="fomat_currency">
                    {fommatCurrency(el?.ActualTotalAmount ?? 0)}
                  </td>
                  <td>{el.Note}</td>
                </tr>
              </React.Fragment>
            );
          }
        })}
        {this.renderTotalRow(`${TITLE_TOTAL_FEE}`, 7, dataResponse, null, [
          "ActualTotalAmount",
        ])}
      </React.Fragment>
    );
  };

  renderTableBodyBehaftFees = (dataResponse) => {
    console.log("dataResponse", dataResponse);
    return (
      <React.Fragment>
        <tr>
          <td>II</td>
          <td colSpan="4" className="total-row">
            Phí trả hộ
          </td>
          <td className="total-row">Số hóa đơn</td>
          <td></td>
          <td className="total-row">Số tiền (VNĐ)</td>
          <td>Thanh toán (VNĐ)</td>
        </tr>
        {dataResponse.map((el, i) => {
          const isOverTimeFees = el.FeeCategoryId === TYPE_IS_OVER_TIME;
          const feeName = el.FeeName || el.StandardFeeName;
          return (
            <tr key={i}>
              <th scope="row">{i + 1}</th>
              <td colSpan="4">{feeName}</td>
              <td>{el.BillNo ? el.BillNo : ""}</td>
              <td></td>
              <td className="fomat_currency">
                {fommatCurrency(el?.ActualTotalAmount ?? 0)}
              </td>
              <td>{el.Note}</td>
            </tr>
          );
        })}
        {this.renderTotalRow(`${TITLE_TOTAL_FEE} II`, 7, dataResponse, null, [
          "ActualTotalAmount",
        ])}
      </React.Fragment>
    );
  };

  renderTableBodyLicenseFees = (dataResponse) => {
    return (
      <React.Fragment>
        <tr>
          <td>III</td>
          <td colSpan="4" className="total-row">
            Chứng từ gửi trả khách
          </td>
          <td className="total-row">Số chứng từ</td>
          <td></td>
          <td></td>
          <td></td>
        </tr>
        {dataResponse.map((el, i) => {
          return (
            <React.Fragment key={i}>
              <tr key={i}>
                <th scope="row">{i + 1}</th>
                <td colSpan="4">{el.StandardFeeName}</td>
                <td>{el.BillCode}</td>
                <td></td>
                <td className="fomat_currency">
                  {fommatCurrency(
                    el.ActualTotalAmount ? el.ActualTotalAmount : 0,
                  )}
                </td>
                <td>{el.Note}</td>
              </tr>
            </React.Fragment>
          );
        })}
      </React.Fragment>
    );
  };

  renderTotalRow = (title, colSpan, array, totalValue, keyCaculatorTotals) => {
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
          <td className="total-row" colSpan={colSpan}>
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

  //   findDataByType(array, type) {
  //     const result = array.filter((el) => {
  //       return el.Type === type;
  //     });
  //     return result;
  //   }

  findDataByType = (arr, type) => {
    let result = _.filter(arr, function (item) {
      if (type === TYPE_SELECT_DICH_VU) {
        return (
          item.FeeCategoryId === TYPE_IS_PHI_DV ||
          item.FeeCategoryId === TYPE_IS_CUOC_VC ||
          item.FeeCategoryId === TYPE_IS_OVER_TIME ||
          item.FeeCategoryId === TYPE_IS_PHI_DV_EXTENDS
        );
      } else if (type === TYPE_SELECT_CHUNG_TU) {
        return item.FeeCategoryId === TYPE_IS_CHUNG_TU;
      } else {
        return (
          item.FeeCategoryId !== TYPE_IS_CHUNG_TU &&
          item.FeeCategoryId !== TYPE_IS_PHI_DV &&
          item.FeeCategoryId !== TYPE_IS_CUOC_VC &&
          item.FeeCategoryId !== TYPE_IS_PHI_DV_EXTENDS &&
          item.FeeCategoryId !== TYPE_IS_OVER_TIME
        );
      }
    });
    return result;
  };

  mapTableReportWithData() {
    const { listData } = this.props;
    const listData_SelectedInCustomerSettlement_True = listData.filter(
      (item) => item.SelectedInCustomerSettlement,
    );
    const serviceFees = this.findDataByType(
      listData_SelectedInCustomerSettlement_True,
      TYPE_SELECT_DICH_VU,
    );
    const behaftFees = this.findDataByType(
      listData_SelectedInCustomerSettlement_True,
      TYPE_SELECT_TRA_HO,
    );
    const licenseFees = this.findDataByType(
      listData_SelectedInCustomerSettlement_True,
      TYPE_SELECT_CHUNG_TU,
    );
    const serviceFee = caculatorTotalColumns(serviceFees, "ActualTotalAmount");
    const totalBehaftFees = caculatorTotalColumns(
      behaftFees,
      "ActualTotalAmount",
    );
    const vatNumber = this.props?.consignmentInfos?.Vat ?? 0;
    const vatValue = (serviceFee * vatNumber) / 100;
    const totalServiceFee = vatValue + serviceFee;
    const totalPay = totalServiceFee + totalBehaftFees;
    return (
      <React.Fragment>
        {this.renderTableBodyServiceFees(serviceFees)}
        {vatNumber !== 0 &&
          this.renderTotalRow(
            `Tổng thuế VAT (${vatNumber}%)`,
            7,
            [],
            fommatCurrency(vatValue),
          )}
        {vatNumber !== 0 &&
          this.renderTotalRow(
            "Tổng tiền dịch vụ sau VAT (I)",
            7,
            [],
            fommatCurrency(totalServiceFee),
          )}
        {this.renderTableBodyBehaftFees(behaftFees)}
        {this.renderTotalRow(
          "Tổng cộng tiền thanh toán (I+II)",
          7,
          [],
          fommatCurrency(totalPay),
        )}
        {this.renderTableBodyLicenseFees(licenseFees)}
      </React.Fragment>
    );
  }

  renderTableData() {
    return <tbody>{this.mapTableReportWithData()}</tbody>;
  }

  renderTable() {
    return (
      <React.Fragment>
        <Card>
          <Table bordered id="settlementCustomerEx2">
            {this.renderTitleColumnsTable()}
            {this.renderTableData()}
          </Table>
        </Card>
      </React.Fragment>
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
                {this.renderTable()}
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
  listData: state.settlementFollowCustomerReducers.listData,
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
  extension: state.settlementFollowCustomerReducers.extension,
  weightSummary: state.settlementFollowCustomerReducers.weightSummary,
  isUpdateSubmit: state.settlementFollowCustomerReducers.isUpdateSubmit,
  reload: state.settlementFollowCustomerReducers.reload,
  consignmentInfos: state.settlementFollowCustomerReducers.consignmentInfos,
});

const mapDispatchToProps = (dispatch) => {
  return {
    getList: (value) => dispatch(getList(value)),
    getSettingInfoByGroupId: (id) => {
      dispatch(getSettingInfoByGroupId(id));
    },
    getConsignmentInfoById: (id) => dispatch(getConsignmentInfoById(id)),
    actionSearchTruckingFee: (value, pageNo, pageSize) =>
      dispatch(actionSearchTruckingFee(value, pageNo, pageSize)),
    setValueDefaultPropsDataFee: (value) =>
      dispatch(setValueDefaultPropsDataFee(value)),
    getTruckingFeeByConsignmentId: (id) =>
      dispatch(actionGetTruckingFeeByConsignmentId(id)),
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(Example2);
