import React from "react";
import ContentEditable from "react-contenteditable";
import { connect } from "react-redux";
import { withRouter } from "react-router-dom";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Row,
  Table,
} from "reactstrap";
import { actionSearchOrderManagementInputPerPage } from "actions/ordermanagement";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { updateShowAlert } from "actions";
import {
  actionUpdateSettlementCustumers,
  changeEditTableFieldSettlement,
  createTemplate,
  getList,
  onKeyUpActionsFieldSettlement,
} from "actions/settlementFollowCustomer";
import { downloadExcel } from "commons/exportUtils";
import {
  renderHeaderReportPrint,
  renderSignPaymentSettlement,
} from "commons/utils";
import { checkValueField, fommatCurrency } from "commons/ValidateEditable";
import {
  CONSIGNMENT_STATUS_IS_OPEN_SETTLEMENT,
  SETTLEMENT_STATUS_IS_OPEN,
  TIME_SHOW_ALERT_MESS,
  TRUCKING_TYPE_ID_IS_CONT,
  TRUCKING_TYPE_ID_IS_NOT_CONT,
} from "const/common";
import { dataImg } from "file/logo-image";
import _ from "lodash";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { OverlayWrapper } from "views/ConditionalWrapper";
import CustomAlert from "views/CustomAlert";

import {
  columnBehaft,
  columnCustom,
  columnCustomWithNotCont,
  columnHeader,
  columnHeaderNotCont,
  columnHeaderNotContExcel,
  feeRow,
  feeRowBehaft,
  feeRowBehaftWithNotCont,
  feeRowWithNotCont,
  styleExportFile,
  totalColumn,
  totalColumnWithNotCont,
} from "./columRenderFile";

import "./style.css";
pdfMake.vfs = pdfFonts;
var columns = [];

class SettlementFollowCustomer extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      isDisplayBtnChangeEdit: false,
      debitData: {},
    };
  }

  componentDidMount() {
    this.props.getList(this.props.match.params.orderId);
    this.props.getSettingInfoByGroupId(2);
    const payload = {
      value: this.props.match?.params?.name ? this.props.match.params.name : "",
    };
    this.props
      .searchOrderManagementOutputPerPage(payload, 1, 20, "all")
      .then((res) => {
        const debitData = res.action.payload.data?.data[0]
          ? res.action.payload.data.data[0]
          : " ";
        this.setState({
          debitData: {
            mess: debitData.Customer?.CustomerName
              ? debitData.Customer.CustomerName
              : "",
            ConsignmentCode: debitData.ConsignmentCode
              ? debitData.ConsignmentCode
              : "",
            CustomsDeclarationNo: debitData.CustomsDeclarationNo
              ? debitData.CustomsDeclarationNo
              : "",
            VesselNo: debitData.VesselNo ? debitData.VesselNo : "",
            PortDeport: debitData.PortDeport?.Address
              ? debitData.PortDeport.Address
              : "",
            Destination: debitData.Destination
              ? debitData.Destination.Address
              : "",
            BillBookingNo: debitData.BillBookingNo
              ? debitData.BillBookingNo
              : "",
            TruckingTypeId: debitData.TruckingTypeId
              ? debitData.TruckingTypeId
              : "",
            TotalWeight: debitData.TotalWeight ? debitData.TotalWeight : 0,
            ContQuantity: debitData.ContQuantity ? debitData.ContQuantity : 0,
            PackageQuantity: debitData.PackageQuantity
              ? debitData.PackageQuantity
              : 0,
          },
        });
      });
  }

  UNSAFE_componentWillUpdate(nextProps) {
    if (nextProps.loading) {
      return;
    }
    if (nextProps.isShowMessage) {
      if (this.state.renderAlert) {
        return;
      }
      this.setState({ renderAlert: nextProps.isShowMessage });
      this.props.updateShowAlert();
      setTimeout(() => {
        this.setState({ renderAlert: false });
      }, TIME_SHOW_ALERT_MESS);
    }
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.reload !== nextProps.reload) {
      this.props.getList(this.props.match.params.orderId);
    }
  }

  total = (accumulator, currentValue) => {
    return parseInt(accumulator) + parseInt(currentValue);
  };

  renderActualTotalAmount = (array) => {
    if (array.length === 0) {
      return 0;
    } else {
      let result = array.map((el) =>
        el.ContractTotalAmount !== null ? el.ContractTotalAmount : 0,
      );
      let total = result.reduce(this.total);
      return total;
    }
  };

  renderTotalPay = (arr1, arr2) => {
    let total1 = this.renderActualTotalAmount(arr1);
    let total2 = this.renderActualTotalAmount(arr2);
    let total = parseInt(total1) + parseInt(total2);
    return total;
  };

  findDataByType = (arr, type) => {
    let result = _.filter(arr, function (item) {
      if (type === 1) {
        return item.FeeCategoryId === 1 || item.FeeCategoryId === 4;
      } else {
        return item.FeeCategoryId !== 1 && item.FeeCategoryId !== 4;
      }
    });
    return result;
  };

  onClickCreateTamplte = () => {
    this.props.createTemplate(this.props.match.params.orderId);
  };

  mapValueDisplayDocument = (value, indexValue, i) => {
    switch (indexValue) {
      case "no":
        return i + 1;
      case "cnst":
        return "x";
      case "Unit":
        return value !== null ? value.UnitName : "-";
      case "ContractUnitPrice":
        return fommatCurrency(value);
      case "ContractTotalAmount":
        return fommatCurrency(value);
      case "Route":
        return value !== null ? value.RouteName : "-";
      case "Udf":
        return "-";
      default:
        return value;
    }
  };

  mapValueDisplayDocumentWithNotCont = (value, indexValue, i, data) => {
    switch (indexValue) {
      case "no":
        return i + 1;
      case "cnst":
        return "x";
      case "Unit":
        return value !== null ? value.UnitName : "-";
      case "ContractUnitPrice":
        return fommatCurrency(value);
      case "ContractTotalAmount":
        return fommatCurrency(value);
      case "Route":
        return value !== null ? value.RouteName : "-";
      case "DeliveryWeight":
        return data.StandardFeeName === "Cước vận chuyển"
          ? data.DeliveryWeight
            ? data.DeliveryWeight
            : ""
          : "-";
      case "ReceiveWeight":
        return data.StandardFeeName === "Cước vận chuyển"
          ? data.ReceiveWeight
            ? data.ReceiveWeight
            : ""
          : "-";
      case "Continue":
        return data.StandardFeeName === "Cước vận chuyển"
          ? data.DeliveryWeight && data.ReceiveWeight
            ? parseFloat(data.DeliveryWeight) - parseFloat(data.ReceiveWeight)
            : ""
          : "-";
      case "Quantity":
        return data.StandardFeeName === "Cước vận chuyển"
          ? 1
          : data.Quantity
            ? data.Quantity
            : "";

      default:
        return value;
    }
  };

  fillRowSpan(data, columns, index, type) {
    const fieldFomatCurrency = ["ContractUnitPrice", "ContractTotalAmount"];
    const result = [];
    const height = data.ConsignmentContainer.length;
    for (let i = 0; i < height; i++) {
      result[i] = [];
      columns.forEach((column, columnIndex) => {
        if (columnIndex === 2) {
          const value = data.ConsignmentContainer[i].ContSerialNo;
          result[i].push(value);
        } else if (columnIndex === 3 || columnIndex === 5) {
          const value = "x";
          result[i].push(value);
        } else if (columnIndex === 4) {
          result[i].push(1);
        } else if (columnIndex === 6) {
          const value =
            data.ConsignmentContainer[i].Unit !== null
              ? data.ConsignmentContainer[i].Unit.UnitName
              : "-";
          result[i].push(value);
        } else {
          if (0 === i) {
            const value = this.mapValueDisplayDocument(
              data[column.index],
              column.index,
              index,
              type,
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

  createTableDataDataSetWithNotCont(arr) {
    const fieldFomatCurrency = ["ContractUnitPrice", "ContractTotalAmount"];
    return arr.map((data, index) => {
      return columnCustomWithNotCont.map((column) => {
        return {
          text: this.mapValueDisplayDocumentWithNotCont(
            data[column.index],
            column.index,
            index,
            data,
          ),
          style: fieldFomatCurrency.includes(column.index)
            ? "fomat_currency"
            : "",
          alignment: fieldFomatCurrency.includes(column.index)
            ? "right"
            : "left",
        };
      });
    });
  }

  createTableDataDataSet(arr, type, tableIndex) {
    const fieldFomatCurrency = ["ContractUnitPrice", "ContractTotalAmount"];

    if (type === 1 || type === 4) {
      columns = columnCustom;
    } else if (type !== 1 && type !== 4) {
      columns = columnBehaft;
    }
    const result = [];
    arr.forEach((data, index) => {
      if (4 === type) {
        const consignmentResult = this.fillRowSpan(
          data,
          columns,
          tableIndex + index,
          type,
        );
        result.push(...consignmentResult);
      } else {
        const normalResult = columns.map((column) => {
          return {
            text: this.mapValueDisplayDocument(
              data[column.index],
              column.index,
              index,
              type,
            ),
            alignment: fieldFomatCurrency.includes(column.index)
              ? "right"
              : "left",
          };
        });
        result.push(normalResult);
      }
    });
    return result;
  }

  createDocDefinition() {
    const { extension } = this.props;
    let dataFeecustom = this.findDataByType(this.props.listData, 1);
    let dataCustom = _.filter(this.props.listData, function (item) {
      return item.FeeCategoryId === 1;
    });
    let dataTransport = _.filter(this.props.listData, function (item) {
      return item.FeeCategoryId === 4;
    });
    let dataBehaft = this.findDataByType(this.props.listData, 2);
    let totalCustomFee = this.renderActualTotalAmount(dataFeecustom);
    let totalBehaftFee = this.renderActualTotalAmount(dataBehaft);
    let totalPay = this.renderTotalPay(dataFeecustom, dataBehaft);

    const arrCustom = this.createTableDataDataSet(dataCustom, 1, 0);
    const arrTransport = this.createTableDataDataSet(
      dataTransport,
      4,
      arrCustom.length,
    );
    const arrBehaft = this.createTableDataDataSet(dataBehaft, 2);
    const port =
      extension !== undefined &&
      extension !== null &&
      extension.Port !== undefined &&
      extension.Port !== null
        ? extension.Port.Abbr
        : "";
    const customBrach =
      extension !== undefined &&
      extension !== null &&
      extension.CustomBrach !== undefined &&
      extension.CustomBrach !== null
        ? extension.CustomBrach.Abbr
        : "";
    const shippingLine =
      extension !== undefined &&
      extension !== null &&
      extension.ShippingLine !== undefined &&
      extension.ShippingLine !== null
        ? extension.ShippingLine
        : "";
    const billBookingNo =
      extension !== undefined &&
      extension !== null &&
      extension.BillBookingNo !== undefined &&
      extension.BillBookingNo !== null
        ? extension.BillBookingNo
        : "";
    const docDefinition = {
      pageSize: "A4",
      //   pageOrientation: "landscape",
      //   pageMargins: [20, 40, 20, 40],
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        { text: " THÔNG TIN QUYẾT TOÁN KHÁCH HÀNG", style: "header" },
        {
          columns: [
            {
              text:
                "Tên khách hàng: " +
                `${this.state.debitData.mess ? this.state.debitData.mess : ""}`,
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
                "Mã lô: " +
                `${this.state.debitData.ConsignmentCode ? this.state.debitData.ConsignmentCode : ""}`,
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
                `${this.state.debitData.CustomsDeclarationNo ? this.state.debitData.CustomsDeclarationNo : ""}`,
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
                `${this.state.debitData.VesselNo ? this.state.debitData.VesselNo : ""}`,
              alignment: "left",
              width: "50%",
              fontSize: 10,
            },
            {
              text: `${"Số bill/ Vận đơn: " + billBookingNo}`,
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
                `${this.state.debitData.PortDeport ? this.state.debitData.PortDeport : ""}`,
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
                `${this.state.debitData.Destination ? this.state.debitData.Destination : ""}`,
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
                `${this.state.debitData.TruckingTypeId === 2 ? this.state.debitData.ContQuantity : 0}`,
              alignment: "left",
              width: "100%",
              fontSize: 10,
            },
          ],
          // optional space between columns
          columnGap: 10,
        },
        {
          style: "tableExample",
          fontSize: 10,
          table: {
            // widths: [25, 100, "*", 10, 15, 10, "*", "*", "*", "*", 100],
            body: [
              columnHeader,
              feeRow("I", "Phí dịch vụ", 2),
              ...arrCustom,
              ...arrTransport,
              totalColumn("Tổng định mức", fommatCurrency(totalCustomFee), 2),
              feeRowBehaft("II", "Phí chi hộ trả hộ", "Hóa đơn", 2),
              ...arrBehaft,
              totalColumn("Tổng chi hộ", fommatCurrency(totalBehaftFee), 2),
              totalColumn("Tổng cộng (I+II)", fommatCurrency(totalPay), 2),
            ],
          },
        },
        {
          text: "Ngày ..... tháng ..... năm 20.....",
          style: "author",
        },
        // { text: "Người lập phiếu", style: "author" },
        renderSignPaymentSettlement(),
      ],
      styles: styleExportFile,
      defaultStyle: {
        // alignment: 'justify'
      },
    };
    return docDefinition;
  }

  createDocDefinitionWithNotCont() {
    let { dataItems, extension } = this.props;
    let dataCustom = this.findDataByType(this.props.listData, 1);
    let dataBehaft = this.findDataByType(this.props.listData, 2);
    let totalCustomFee = this.renderActualTotalAmount(dataCustom);
    let totalBehaftFee = this.renderActualTotalAmount(dataBehaft);
    let totalPay = this.renderTotalPay(dataCustom, dataBehaft);
    const arrCustom = this.createTableDataDataSetWithNotCont(dataCustom);
    const arrBehaft = this.createTableDataDataSetWithNotCont(dataBehaft);

    const port =
      extension !== undefined &&
      extension !== null &&
      extension.Port !== undefined &&
      extension.Port !== null
        ? extension.Port.Abbr
        : "";
    const customBrach =
      extension !== undefined &&
      extension !== null &&
      extension.CustomBrach !== undefined &&
      extension.CustomBrach !== null
        ? extension.CustomBrach.Abbr
        : "";
    const shippingLine =
      extension !== undefined &&
      extension !== null &&
      extension.ShippingLine !== undefined &&
      extension.ShippingLine !== null
        ? extension.ShippingLine
        : "";
    const billBookingNo =
      extension !== undefined &&
      extension !== null &&
      extension.BillBookingNo !== undefined &&
      extension.BillBookingNo !== null
        ? extension.BillBookingNo
        : "";
    const docDefinition = {
      pageSize: "A4",
      //   pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        { text: "THÔNG TIN QUYẾT TOÁN KHÁCH HÀNG", style: "header" },
        {
          columns: [
            {
              text:
                "Tên khách hàng: " +
                `${this.state.debitData.mess ? this.state.debitData.mess : ""}`,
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
                "Mã lô: " +
                `${this.state.debitData.ConsignmentCode ? this.state.debitData.ConsignmentCode : ""}`,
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
                `${this.state.debitData.CustomsDeclarationNo ? this.state.debitData.CustomsDeclarationNo : ""}`,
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
                `${this.state.debitData.VesselNo ? this.state.debitData.VesselNo : ""}`,
              alignment: "left",
              width: "50%",
              fontSize: 10,
            },
            {
              text: `${"Số bill/ Vận đơn: " + billBookingNo}`,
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
                `${this.state.debitData.PortDeport ? this.state.debitData.PortDeport : ""}`,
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
                `${this.state.debitData.Destination ? this.state.debitData.Destination : ""}`,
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
              text: `${
                this.state.debitData.TruckingTypeId === 1
                  ? "Trọng lượng: " + this.state.debitData.TotalWeight
                  : "Số kiện: " + this.state.debitData.TotalWeight
              }`,
              alignment: "left",
              width: "100%",
              fontSize: 10,
            },
          ],
          // optional space between columns
          columnGap: 10,
        },
        {
          style: "tableExample",
          fontSize: 10,
          table: {
            body: [
              columnHeaderNotCont,
              feeRowWithNotCont("I", "Phí dịch vụ", 1),
              ...arrCustom,
              totalColumnWithNotCont(
                "Tổng định mức",
                fommatCurrency(totalCustomFee),
                1,
              ),
              feeRowBehaftWithNotCont("II", "Phí chi hộ trả hộ", "Hóa đơn", 1),
              ...arrBehaft,
              totalColumnWithNotCont(
                "Tổng chi hộ",
                fommatCurrency(totalBehaftFee),
                1,
              ),
              totalColumnWithNotCont(
                "Tổng cộng(I+II)",
                fommatCurrency(totalPay),
                1,
              ),
            ],
          },
        },
        {
          text: "Ngày ..... tháng ..... năm 20.....",
          style: "author",
        },
        // { text: "Người lập phiếu", style: "author" },
        renderSignPaymentSettlement(),
      ],
      styles: styleExportFile,
      defaultStyle: {
        // alignment: 'justify'
      },
    };
    return docDefinition;
  }

  onClickDownloadPdf = () => {
    const { TruckingTypeId } = this.props.statusSettlementCus;
    const docDefinition = this.createDocDefinition();
    const docDefinitionNotCont = this.createDocDefinitionWithNotCont();
    if (TruckingTypeId === TRUCKING_TYPE_ID_IS_NOT_CONT) {
      pdfMake
        .createPdf(docDefinitionNotCont)
        .download(
          `Quyết toán khách hàng lô hàng ${this.props.match.params.name}.pdf`,
        );
    } else {
      pdfMake
        .createPdf(docDefinition)
        .download(
          `Quyết toán khách hàng lô hàng ${this.props.match.params.name}.pdf`,
        );
    }
  };

  onClickPrintPdf() {
    const { TruckingTypeId } = this.props.statusSettlementCus;
    const docDefinition = this.createDocDefinition();
    const docDefinitionNotCont = this.createDocDefinitionWithNotCont();
    if (TruckingTypeId === TRUCKING_TYPE_ID_IS_NOT_CONT) {
      pdfMake.createPdf(docDefinitionNotCont).print();
    } else {
      pdfMake.createPdf(docDefinition).print();
    }
  }

  exportExel = () => {
    downloadExcel(
      `settlementTable`,
      ` Quyết toán theo khách hàng (Lô hàng ${this.props.match.params.name}).xlsx`,
      "Data",
      columnHeaderNotContExcel,
      //   columnHeader,
      `THÔNG TIN QUYẾT TOÁN KHÁCH HÀNG`,
      this.props.dataItems,
      true,
      this.state.debitData,
    );
  };

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="4" xs="3">
            <i className="fa fa-align-justify"></i>
            <span>
              {" "}
              Quyết toán theo khách hàng (Lô hàng {this.props.match.params.name}
              )
            </span>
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

  renderSearchAddForm() {
    let { statusSettlementCus } = this.props;
    return (
      <Row className="p-2">
        <Col md="10"></Col>
        <Col md="2">
          {this.props.listData !== undefined &&
          this.props.listData.length === 0 &&
          statusSettlementCus.SettlementStatusId ===
            SETTLEMENT_STATUS_IS_OPEN ? (
            <Button
              color="success"
              className="float-right"
              onClick={this.onClickCreateTamplte}
            >
              <i className="fa fa-plus-square" /> Tạo QTKH
            </Button>
          ) : (
            <Button color="success" className="float-right" disabled>
              <i className="fa fa-plus-square" /> Tạo QTKH
            </Button>
          )}
        </Col>
      </Row>
    );
  }

  renderShowAlert() {
    return (
      <React.Fragment>
        {this.state.renderAlert ? (
          <CustomAlert
            type={this.props.typeMessage}
            message={this.props.message}
          />
        ) : null}
      </React.Fragment>
    );
  }

  handleChange = (id, fieldName, evt) => {
    let value = evt.target.value;
    let error = this.handleValidate(value, fieldName);
    this.props.changeEditTableFieldSettlement(id, fieldName, value, error);
    if (this.state.isDisplayBtnChangeEdit) {
      return;
    } else {
      this.setState({ isDisplayBtnChangeEdit: true, isDelete: false });
    }
  };

  onKeyUpField = (id, fieldName, type) => {
    let isForcusTotal = fieldName === "ContractTotalAmount" ? true : false;
    this.props.onKeyUpActionsFieldSettlement(id, isForcusTotal, type);
  };

  handelOnPress = (event, index, type) => {
    if (event.keyCode === 13) {
      document.getElementById(`quality${index}${type}`).blur();
      document.getElementById(`actual-unit${index}${type}`).blur();
    } else if (event.keyCode === 188 || event.keyCode === 190) {
      event.preventDefault();
    }
  };

  handleValidate = (value, fieldName) => {
    switch (fieldName) {
      case "ContractUnitPrice":
        return checkValueField(value, 12, true);
      case "ActualQuantity":
        return checkValueField(value, 3, false);
      default:
        return;
    }
  };

  onHandleSubmitUpdate = () => {
    let id = this.props.match.params.orderId;
    let data = _.filter(this.props.listData, function (item) {
      return item.isChange === true;
    });
    // let dataSubmit = data.map((item, i) => {
    //   return {
    //     ...item,
    //     // SettlementDate: item.SettlementDate ? item.SettlementDate : null,
    //     // Status: item.Status === true ? 1 : 2,
    //     // InternalSettlementStatus: item.InternalSettlementStatus === true ? 1 : 2
    //     ActualQuantity: item.Quantity
    //   };
    // });
    this.props.actionUpdateSettlementCustumers(id, data).then((res) => {
      this.props.getList(this.props.match.params.orderId);
    });
  };

  renderTableMapValueCustom = (list, type) => {
    let listData = this.findDataByType(list, type);
    let total = this.renderActualTotalAmount(listData);
    const { statusSettlementCus } = this.props;
    const isEditable =
      statusSettlementCus.ConsignmentStatusId ===
      CONSIGNMENT_STATUS_IS_OPEN_SETTLEMENT;
    return (
      <React.Fragment>
        {listData.map((el, i) => (
          <React.Fragment key={i}>
            <tr>
              <td
                rowSpan={
                  el.ConsignmentContainer.length > 0
                    ? el.ConsignmentContainer.length
                    : 1
                }
              >
                {i + 1}
              </td>
              <td
                rowSpan={
                  el.ConsignmentContainer.length > 0
                    ? el.ConsignmentContainer.length
                    : 1
                }
              >
                {el.StandardFeeName}
              </td>
              {el.ConsignmentContainer.length > 0 ? (
                <React.Fragment>
                  {el.ConsignmentContainer.map(
                    (item, j) =>
                      j === 0 && (
                        <React.Fragment key={j}>
                          <td>{item.ContSerialNo}</td>
                          <td>x</td>
                          <td className="fomat_currency">1</td>
                          <td>x</td>
                          <td>
                            {item.Unit !== null ? item.Unit.UnitName : ""}
                          </td>
                          <td rowSpan={el.ConsignmentContainer.length}>
                            {el.Route !== null ? el.Route.RouteName : ""}
                          </td>
                          <td>{el.BillNo}</td>
                          <td rowSpan={el.ConsignmentContainer.length}>
                            <ContentEditable
                              id={`actual-unit${i}${type}`}
                              className={
                                isEditable
                                  ? "edit-content fomat_currency"
                                  : "fomat_currency"
                              }
                              html={
                                el.ContractUnitPrice
                                  ? fommatCurrency(
                                      el.ContractUnitPrice.toString(),
                                    )
                                  : "0"
                              }
                              onChange={(e) =>
                                this.handleChange(
                                  el.Id,
                                  "ContractUnitPrice",
                                  e,
                                  el,
                                )
                              }
                              onKeyUp={(e) =>
                                this.onKeyUpField(
                                  el.Id,
                                  "ContractUnitPrice",
                                  "loop",
                                )
                              }
                              onKeyDown={(e) => this.handelOnPress(el, i, type)}
                              disabled={isEditable ? false : true}
                            />
                            {el.error !== undefined &&
                            el.error.ContractUnitPrice !== "" ? (
                              <span className="error-mes">
                                {el.error.ContractUnitPrice}
                              </span>
                            ) : null}
                          </td>
                          <td
                            className="fomat_currency"
                            rowSpan={el.ConsignmentContainer.length}
                          >
                            {fommatCurrency(el.ContractTotalAmount)}
                          </td>
                          <td rowSpan={el.ConsignmentContainer.length}>
                            {el.Note}
                          </td>
                        </React.Fragment>
                      ),
                  )}
                </React.Fragment>
              ) : (
                <React.Fragment>
                  <td>-</td>
                  <td>x</td>
                  <td>
                    <ContentEditable
                      id={`quality${i}${type}`}
                      className={
                        isEditable
                          ? "edit-content fomat_currency"
                          : "fomat_currency"
                      }
                      html={
                        el.ActualQuantity ? el.ActualQuantity.toString() : "0"
                      }
                      onChange={(e) =>
                        this.handleChange(el.Id, "ActualQuantity", e, el)
                      }
                      onKeyUp={(e) =>
                        this.onKeyUpField(el.Id, "ActualQuantity", "")
                      }
                      onKeyDown={(e) => this.handelOnPress(e, i, type)}
                      disabled={isEditable ? false : true}
                    />
                    {el.error !== undefined &&
                    el.error.ActualQuantity !== "" ? (
                      <span className="error-mes">
                        {el.error.ActualQuantity}
                      </span>
                    ) : null}
                  </td>
                  <td>x</td>
                  <td> {el.Unit !== null ? el.Unit.UnitName : ""}</td>
                  <td>-</td>
                  <td>{el.BillNo}</td>
                  <td className="fomat_currency">
                    <ContentEditable
                      id={`actual-unit${i}${type}`}
                      className={
                        isEditable
                          ? "edit-content fomat_currency"
                          : "fomat_currency"
                      }
                      html={
                        el.ContractUnitPrice
                          ? fommatCurrency(el.ContractUnitPrice.toString())
                          : "0"
                      }
                      onChange={(e) =>
                        this.handleChange(el.Id, "ContractUnitPrice", e, el)
                      }
                      onKeyUp={(e) =>
                        this.onKeyUpField(el.Id, "ContractUnitPrice", "")
                      }
                      onKeyDown={(e) => this.handelOnPress(e, i, type)}
                      disabled={isEditable ? false : true}
                    />
                    {el.error !== undefined &&
                    el.error.ContractUnitPrice !== "" ? (
                      <span className="error-mes">
                        {el.error.ContractUnitPrice}
                      </span>
                    ) : null}
                  </td>
                  <td className="fomat_currency">
                    {fommatCurrency(el.ContractTotalAmount)}
                  </td>
                  <td>{el.Note}</td>
                </React.Fragment>
              )}
            </tr>
            <React.Fragment>
              {el.ConsignmentContainer.map(
                (item, j) =>
                  j !== 0 && (
                    <React.Fragment key={j}>
                      <tr>
                        <td>{item.ContSerialNo}</td>
                        <td>x</td>
                        <td>1</td>
                        <td>x</td>
                        <td>{item.Unit !== null ? item.Unit.UnitName : ""}</td>
                      </tr>
                    </React.Fragment>
                  ),
              )}
            </React.Fragment>
          </React.Fragment>
        ))}
        <tr className="total-td">
          <td></td>
          <td colSpan="9">Tổng định mức</td>
          <td className="fomat_currency">{fommatCurrency(total)}</td>
          <td></td>
        </tr>
      </React.Fragment>
    );
  };

  renderTableMapValueCustomNotCont = (list, type) => {
    let listData = this.findDataByType(list, type);
    let total = this.renderActualTotalAmount(listData);
    const { statusSettlementCus } = this.props;
    const isEditable =
      statusSettlementCus.ConsignmentStatusId ===
      CONSIGNMENT_STATUS_IS_OPEN_SETTLEMENT;
    return (
      <React.Fragment>
        {listData.map((el, i) => {
          const isTransportFee = el.StandardFeeName === "Cước vận chuyển";
          return (
            <React.Fragment key={i}>
              <tr>
                <td>{i + 1}</td>
                <td>{el.StandardFeeName}</td>
                <td>
                  {el.StandardFeeName === "Cước vận chuyển"
                    ? el.DeliveryWeight
                      ? el.DeliveryWeight
                      : ""
                    : "-"}
                </td>
                <td>
                  {el.StandardFeeName === "Cước vận chuyển"
                    ? el.ReceiveWeight
                      ? el.ReceiveWeight
                      : ""
                    : "-"}
                </td>
                <td>
                  {el.StandardFeeName === "Cước vận chuyển"
                    ? el.DeliveryWeight && el.ReceiveWeight
                      ? parseFloat(el.DeliveryWeight) -
                        parseFloat(el.ReceiveWeight)
                      : ""
                    : "-"}
                </td>
                <td>
                  <ContentEditable
                    id={`quality${i}${type}`}
                    className={
                      !isTransportFee && isEditable
                        ? "edit-content fomat_currency"
                        : "fomat_currency"
                    }
                    html={
                      el.ActualQuantity ? el.ActualQuantity.toString() : "0"
                    }
                    onChange={(e) =>
                      this.handleChange(el.Id, "ActualQuantity", e, el)
                    }
                    onKeyUp={(e) =>
                      this.onKeyUpField(el.Id, "ActualQuantity", "")
                    }
                    onKeyDown={(e) => this.handelOnPress(e, i, type)}
                    disabled={isTransportFee && isEditable ? true : false}
                  />
                  {el.error !== undefined && el.error.ActualQuantity !== "" ? (
                    <span className="error-mes">{el.error.ActualQuantity}</span>
                  ) : null}
                </td>
                <td>x</td>
                <td> {el.Unit !== null ? el.Unit.UnitName : ""}</td>
                <td>-</td>
                <td>{el.BillNo}</td>
                <td className="fomat_currency">
                  <ContentEditable
                    id={`actual-unit${i}${type}`}
                    className={
                      isEditable
                        ? "edit-content fomat_currency"
                        : "fomat_currency"
                    }
                    html={
                      el.ContractUnitPrice
                        ? fommatCurrency(el.ContractUnitPrice.toString())
                        : "0"
                    }
                    onChange={(e) =>
                      this.handleChange(el.Id, "ContractUnitPrice", e, el)
                    }
                    onKeyUp={(e) =>
                      this.onKeyUpField(el.Id, "ContractUnitPrice", "")
                    }
                    onKeyDown={(e) => this.handelOnPress(e, i, type)}
                    disabled={isEditable ? false : true}
                  />
                  {el.error !== undefined &&
                  el.error.ContractUnitPrice !== "" ? (
                    <span className="error-mes">
                      {el.error.ContractUnitPrice}
                    </span>
                  ) : null}
                </td>
                <td className="fomat_currency">
                  {fommatCurrency(el.ContractTotalAmount)}
                </td>
                <td>{el.Note}</td>
              </tr>
            </React.Fragment>
          );
        })}
        <tr className="total-td">
          <td></td>
          <td colSpan="10">Tổng định mức</td>
          <td className="fomat_currency">{fommatCurrency(total)}</td>
          <td></td>
        </tr>
      </React.Fragment>
    );
  };

  renderTableMapValueDownPayment = (list, type) => {
    let arrayValue = this.findDataByType(list, type);
    let total = this.renderActualTotalAmount(arrayValue);
    let arrayType1 = this.findDataByType(list, 1);
    let arrayTypeOther = this.findDataByType(list, 2);
    let totalPay = this.renderTotalPay(arrayType1, arrayTypeOther);
    const { statusSettlementCus } = this.props;
    const isEditable =
      statusSettlementCus.ConsignmentStatusId ===
      CONSIGNMENT_STATUS_IS_OPEN_SETTLEMENT;
    return (
      <React.Fragment>
        {arrayValue.length > 0
          ? arrayValue.map((el, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>{el.StandardFeeName}</td>

                <td>-</td>
                <td>x</td>
                <td>
                  <ContentEditable
                    id={`quality${i}${type}`}
                    className={
                      isEditable
                        ? "edit-content fomat_currency"
                        : "fomat_currency"
                    }
                    html={
                      el.ActualQuantity ? el.ActualQuantity.toString() : "0"
                    }
                    onChange={(e) =>
                      this.handleChange(el.Id, "ActualQuantity", e, el)
                    }
                    onKeyUp={(e) =>
                      this.onKeyUpField(el.Id, "ActualQuantity", "")
                    }
                    onKeyDown={(e) => this.handelOnPress(e, i, type)}
                    disabled={isEditable ? false : true}
                  />
                  {el.error !== undefined && el.error.ActualQuantity !== "" ? (
                    <span className="error-mes">{el.error.ActualQuantity}</span>
                  ) : null}
                </td>
                <td>x</td>
                <td>{el.Unit !== null ? el.Unit.UnitName : ""}</td>
                <td>-</td>
                <td>{el.BillNo}</td>
                <td className="fomat_currency">
                  <ContentEditable
                    id={`actual-unit${i}${type}`}
                    className={
                      isEditable
                        ? "edit-content fomat_currency"
                        : "fomat_currency"
                    }
                    html={
                      el.ContractUnitPrice
                        ? fommatCurrency(el.ContractUnitPrice.toString())
                        : "0"
                    }
                    onChange={(e) =>
                      this.handleChange(el.Id, "ContractUnitPrice", e, el)
                    }
                    onKeyUp={(e) =>
                      this.onKeyUpField(el.Id, "ContractUnitPrice", "")
                    }
                    onKeyDown={(e) => this.handelOnPress(e, i, type)}
                    disabled={isEditable ? false : true}
                  />
                  {el.error !== undefined &&
                  el.error.ContractUnitPrice !== "" ? (
                    <span className="error-mes">
                      {el.error.ContractUnitPrice}
                    </span>
                  ) : null}
                </td>
                <td className="fomat_currency">
                  {fommatCurrency(el.ContractTotalAmount)}
                </td>
                <td>{el.Note}</td>
              </tr>
            ))
          : null}
        <tr className="total-td">
          <td></td>
          <td colSpan="9">Tổng chi hộ</td>
          <td className="fomat_currency">{fommatCurrency(total)}</td>
          <td></td>
        </tr>
        <tr className="total-td">
          <td></td>
          <td colSpan="9">Tổng cộng (I+II) </td>
          <td className="fomat_currency">{fommatCurrency(totalPay)}</td>
          <td>Thanh toán</td>
        </tr>
      </React.Fragment>
    );
  };

  renderTableMapValueDownPaymentNotCont = (list, type) => {
    let arrayValue = this.findDataByType(list, type);
    let total = this.renderActualTotalAmount(arrayValue);
    let arrayType1 = this.findDataByType(list, 1);
    let arrayTypeOther = this.findDataByType(list, 2);
    let totalPay = this.renderTotalPay(arrayType1, arrayTypeOther);
    const { statusSettlementCus } = this.props;
    const isEditable =
      statusSettlementCus.ConsignmentStatusId ===
      CONSIGNMENT_STATUS_IS_OPEN_SETTLEMENT;
    return (
      <React.Fragment>
        {arrayValue.length > 0
          ? arrayValue.map((el, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>{el.StandardFeeName}</td>
                <td>-</td>
                <td>-</td>
                <td>-</td>
                <td>
                  <ContentEditable
                    id={`quality${i}${type}`}
                    className={
                      isEditable
                        ? "edit-content fomat_currency"
                        : "fomat_currency"
                    }
                    html={
                      el.ActualQuantity ? el.ActualQuantity.toString() : "0"
                    }
                    onChange={(e) =>
                      this.handleChange(el.Id, "ActualQuantity", e, el)
                    }
                    onKeyUp={(e) =>
                      this.onKeyUpField(el.Id, "ActualQuantity", "")
                    }
                    onKeyDown={(e) => this.handelOnPress(e, i, type)}
                    disabled={isEditable ? false : true}
                  />
                  {el.error !== undefined && el.error.ActualQuantity !== "" ? (
                    <span className="error-mes">{el.error.ActualQuantity}</span>
                  ) : null}
                </td>
                <td>x</td>
                <td>{el.Unit !== null ? el.Unit.UnitName : ""}</td>
                <td>-</td>
                <td>{el.BillNo}</td>
                <td className="fomat_currency">
                  <ContentEditable
                    id={`actual-unit${i}${type}`}
                    className={
                      isEditable
                        ? "edit-content fomat_currency"
                        : "fomat_currency"
                    }
                    html={
                      el.ContractUnitPrice
                        ? fommatCurrency(el.ContractUnitPrice.toString())
                        : "0"
                    }
                    onChange={(e) =>
                      this.handleChange(el.Id, "ContractUnitPrice", e, el)
                    }
                    onKeyUp={(e) =>
                      this.onKeyUpField(el.Id, "ContractUnitPrice", "")
                    }
                    onKeyDown={(e) => this.handelOnPress(e, i, type)}
                    disabled={isEditable ? false : true}
                  />
                  {el.error !== undefined &&
                  el.error.ContractUnitPrice !== "" ? (
                    <span className="error-mes">
                      {el.error.ContractUnitPrice}
                    </span>
                  ) : null}
                </td>
                <td className="fomat_currency">
                  {fommatCurrency(el.ContractTotalAmount)}
                </td>
                <td>{el.Note}</td>
              </tr>
            ))
          : null}
        <tr className="total-td">
          <td></td>
          <td colSpan="10">Tổng chi hộ</td>
          <td className="fomat_currency">{fommatCurrency(total)}</td>
          <td></td>
        </tr>
        <tr className="total-td">
          <td></td>
          <td colSpan="10">Tổng cộng </td>
          <td className="fomat_currency">{fommatCurrency(totalPay)}</td>
          <td>Thanh toán</td>
        </tr>
      </React.Fragment>
    );
  };

  renderTableData() {
    const { listData, statusSettlementCus } = this.props;
    const isEditable =
      statusSettlementCus.ConsignmentStatusId ===
      CONSIGNMENT_STATUS_IS_OPEN_SETTLEMENT;
    return (
      <React.Fragment>
        <Table bordered responsive id="settlementTable">
          <thead>
            <tr className="text-center">
              <th>STT</th>
              <th>Nội dung</th>
              <th colSpan="5">Số CONT / Số lượng / Loại cont</th>
              <th>Địa điểm</th>
              <th>Hóa đơn</th>
              <th>Đơn giá (VNĐ)</th>
              <th>Thành tiền (VNĐ)</th>
              <th>Ghi chú</th>
            </tr>
          </thead>
          <tbody>
            {listData !== undefined &&
            listData.length > 0 &&
            !this.props.loading ? (
              <React.Fragment>
                <tr className="title-td">
                  <td>I</td>
                  <td colSpan="11">Phí dịch vụ</td>
                </tr>
                {this.renderTableMapValueCustom(listData, 1)}
                <tr className="title-td">
                  <td>II</td>
                  <td colSpan="11">Phí chi hộ trả hộ</td>
                </tr>
                {this.renderTableMapValueDownPayment(listData, 2)}
              </React.Fragment>
            ) : (
              <React.Fragment>
                <tr>
                  <td colSpan="12" className="text-center text-danger">
                    Không có dữ liệu
                  </td>
                </tr>
              </React.Fragment>
            )}
          </tbody>
        </Table>
        <Row className="text-center">
          <Col>
            {this.state.isDisplayBtnChangeEdit ? (
              this.props.isUpdateSubmit && isEditable ? (
                <Button
                  type="button"
                  color="success"
                  className=""
                  onClick={this.onHandleSubmitUpdate}
                >
                  <i className="fa fa-save" /> Lưu
                </Button>
              ) : (
                <Button type="button" color="success" className="" disabled>
                  <i className="fa fa-save" /> Lưu
                </Button>
              )
            ) : null}
          </Col>
        </Row>
      </React.Fragment>
    );
  }

  renderTableDataNotCont() {
    const { listData, statusSettlementCus } = this.props;
    const isEditable =
      statusSettlementCus.ConsignmentStatusId ===
      CONSIGNMENT_STATUS_IS_OPEN_SETTLEMENT;
    return (
      <React.Fragment>
        <Table bordered responsive id="settlementTable">
          <thead>
            <tr className="text-center">
              <th>STT</th>
              <th>Nội dung</th>
              <th colSpan="6">
                Lượng lái xe giao/ Lượng lái xe nhận/Hao hụt / Số lượng / ĐVT
              </th>
              <th>Địa điểm</th>
              <th>Hóa đơn</th>
              <th>Đơn giá (VNĐ)</th>
              <th>Thành tiền (VNĐ)</th>
              <th>Ghi chú</th>
            </tr>
          </thead>
          <tbody>
            {listData !== undefined &&
            listData.length > 0 &&
            !this.props.loading ? (
              <React.Fragment>
                <tr className="title-td">
                  <td>I</td>
                  <td colSpan="12">Phí dịch vụ</td>
                </tr>
                {this.renderTableMapValueCustomNotCont(listData, 1)}
                <tr className="title-td">
                  <td>II</td>
                  <td colSpan="12">Phí chi hộ trả hộ</td>
                </tr>
                {this.renderTableMapValueDownPaymentNotCont(listData, 2)}
              </React.Fragment>
            ) : (
              <React.Fragment>
                <tr>
                  <td colSpan="13" className="text-center text-danger">
                    Không có dữ liệu
                  </td>
                </tr>
              </React.Fragment>
            )}
          </tbody>
        </Table>
        <Row className="text-center">
          <Col>
            {this.state.isDisplayBtnChangeEdit ? (
              this.props.isUpdateSubmit && isEditable ? (
                <Button
                  type="button"
                  color="success"
                  className=""
                  onClick={this.onHandleSubmitUpdate}
                >
                  <i className="fa fa-save" /> Lưu
                </Button>
              ) : (
                <Button type="button" color="success" className="" disabled>
                  <i className="fa fa-save" /> Lưu
                </Button>
              )
            ) : null}
          </Col>
        </Row>
      </React.Fragment>
    );
  }

  renderReport() {
    const { weightSummary } = this.props;
    return (
      <React.Fragment>
        <Card>
          <Row className="p-3">
            <Col md="6">
              <Row className="font-weight-bold font-italic">
                <Col>Tổng lượng lái xe giao :</Col>
                <Col>
                  {weightSummary && weightSummary.DeliveryWeightSummary
                    ? weightSummary.DeliveryWeightSummary + " Tấn"
                    : ""}
                </Col>
                <Col></Col>
              </Row>
              <Row className="font-weight-bold font-italic">
                <Col>Tổng lượng lái xe nhận :</Col>
                <Col>
                  {weightSummary && weightSummary.ReceiveSummary
                    ? weightSummary.ReceiveSummary + " Tấn"
                    : ""}{" "}
                </Col>
                <Col></Col>
              </Row>
              <Row className="font-weight-bold font-italic">
                <Col>Tổng hao hụt :</Col>
                <Col>
                  {parseFloat(
                    weightSummary && weightSummary.DeliveryWeightSummary
                      ? weightSummary.DeliveryWeightSummary
                      : 0,
                  ) -
                    parseFloat(
                      weightSummary && weightSummary.ReceiveSummary
                        ? weightSummary.ReceiveSummary
                        : 0,
                    )}{" "}
                  Tấn
                </Col>
                <Col></Col>
              </Row>
            </Col>
          </Row>
        </Card>
      </React.Fragment>
    );
  }

  render() {
    const { statusSettlementCus, listData } = this.props;
    return (
      <div>
        <OverlayWrapper active={this.props.loading}>
          <Row>
            {this.renderShowAlert()}
            <Col>
              <Card>
                <CardHeader>{this.renderExportFile()}</CardHeader>
                <CardBody>
                  {this.renderSearchAddForm()}

                  {statusSettlementCus.TruckingTypeId ===
                  TRUCKING_TYPE_ID_IS_CONT
                    ? this.renderTableData()
                    : this.renderTableDataNotCont()}
                  {statusSettlementCus.TruckingTypeId ===
                    TRUCKING_TYPE_ID_IS_NOT_CONT && this.props.listData
                    ? this.renderReport()
                    : null}
                </CardBody>
              </Card>
            </Col>
          </Row>
        </OverlayWrapper>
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
});

const mapDispatchToProps = (dispatch) => {
  return {
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    getList: (id) => {
      dispatch(getList(id));
    },
    createTemplate: (id) => {
      dispatch(createTemplate(id));
    },
    getSettingInfoByGroupId: (id) => {
      dispatch(getSettingInfoByGroupId(id));
    },
    changeEditTableFieldSettlement: (id, fieldName, value, error, item) => {
      dispatch(
        changeEditTableFieldSettlement(id, fieldName, value, error, item),
      );
    },
    onKeyUpActionsFieldSettlement: (id, isFocusTotal, type) => {
      dispatch(onKeyUpActionsFieldSettlement(id, isFocusTotal, type));
    },
    actionUpdateSettlementCustumers: (id, params) =>
      dispatch(actionUpdateSettlementCustumers(id, params)),
    searchOrderManagementOutputPerPage: (payload, pageNo, pageSize, type) =>
      dispatch(
        actionSearchOrderManagementInputPerPage(
          payload,
          pageNo,
          pageSize,
          type,
        ),
      ),
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(withRouter(SettlementFollowCustomer));
