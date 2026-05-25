import React from "react";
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
import { updateShowAlert } from "actions";
import { getDataDownPayMentSellAccountant } from "actions/downPaymentSellDetail";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { renderHeaderReportPrint } from "commons/utils";
import { fommatCurrency } from "commons/ValidateEditable";
import { TIME_SHOW_ALERT_MESS } from "const/common";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { OverlayWrapper } from "views/ConditionalWrapper";
import CustomAlert from "views/CustomAlert";

import { columnHeader, styleExportFile, totalColumn } from "./columRenderFile";

import "./style.css";
pdfMake.vfs = pdfFonts;
const columns = [
  {
    index: "no",
  },
  {
    index: "StandardFeeName",
  },
  {
    index: "Unit",
  },
  {
    index: "cnst",
  },
  {
    index: "Quantity",
  },
  {
    index: "UnitPrice",
  },
  {
    index: "TotalAmount",
  },
];

class DownPaymentShellAccountant extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
    };
    this.table = React.createRef();
  }

  componentDidMount() {
    this.props.getDataDownPayMentSellAccountant(this.props.match.params.Id);
    this.props.getSettingInfoByGroupId(2);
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

  total = (accumulator, currentValue) => {
    return parseInt(accumulator) + parseInt(currentValue);
  };

  renderTotalAmount = (array) => {
    if (array.length === 0) {
      return 0;
    } else {
      let result = array.map((el) => el.TotalAmount);
      let total = result.reduce(this.total);
      return total;
    }
  };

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

  createTableDataDataSet(arr) {
    return arr.map((data, index) => {
      return columns.map((column) => {
        return {
          text: this.mapValueDisplayDocument(
            data[column.index],
            column.index,
            index,
          ),
          width: { wpx: 300 },
          lineHeight: 2,
        };
      });
    });
  }

  createDocDefinition() {
    const arrValue = this.createTableDataDataSet(this.props.listData);
    let totalPay = this.renderTotalAmount(this.props.listData);
    const docDefinition = {
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        { text: "DANH SÁCH CƯỢC VỎ THEO LÔ HÀNG", style: "header" },
        {
          text: `(Mã lô hàng : ${this.props.match.params.name})`,
          alignment: "center",
        },
        {
          style: "tableExample",
          table: {
            widths: [30, 100, "*", 10, "*", 100, 100],
            body: [
              columnHeader,
              ...arrValue,
              totalColumn(
                "Thu cược",
                fommatCurrency(
                  this.props.listData[0].BetCollection
                    ? this.props.listData[0].BetCollection
                    : 0,
                ),
              ),
              totalColumn(
                "Phí phát sinh",
                fommatCurrency(
                  this.props.listData[0].MoneyArising
                    ? this.props.listData[0].MoneyArising
                    : 0,
                ),
              ),
              totalColumn(
                "Tổng cộng",
                fommatCurrency(
                  totalPay +
                    parseInt(
                      this.props.listData[0].MoneyArising
                        ? this.props.listData[0].MoneyArising
                        : 0,
                    ) -
                    parseInt(this.props.listData[0].BetCollection),
                ),
              ),
            ],
          },
        },
        {
          text: ".........., ngày ..... tháng ..... năm 20.....",
          style: "author",
        },
        { text: "Người lập phiếu", style: "author" },
      ],
      styles: styleExportFile,
      defaultStyle: {
        // alignment: 'justify'
      },
    };
    return docDefinition;
  }

  onClickDownloadPdf = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Danh sách cược vỏ lô hàng ${this.props.match.params.name}.pdf`,
      );
  };

  onClickPrintPdf() {
    const docDefinition = this.createDocDefinition();
    pdfMake.createPdf(docDefinition).print();
  }

  renderExportFile() {
    const title = `Danh sách cược vỏ theo lô hàng ${this.props.match.params.name}`;
    return (
      <div>
        <Row>
          <Col md="4" xs="4">
            <HeaderCardTitleAndZoom title={title} />
          </Col>
          <Col md="8" xs="8">
            <div style={{ float: "right" }}>
              {this.props.listData.length > 0 ? (
                <React.Fragment>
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
                    <i className="fa fa-print"></i>
                    In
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

  renderTableData() {
    return (
      <React.Fragment>
        <React.Fragment>
          <Table bordered responsive>
            <thead>
              <tr className="text-center">
                <th>STT</th>
                <th>Nội dung</th>
                <th colSpan="3">ĐVT / Số lượng</th>
                <th>Đơn giá (VNĐ)</th>
                <th>Thành tiền (VNĐ)</th>
              </tr>
            </thead>
            <tbody>
              {this.props.listData !== undefined &&
              this.props.listData.length > 0 ? (
                <React.Fragment>
                  {this.props.listData.map((el, i) => (
                    <tr key={i} className="text-center">
                      <td>{i + 1}</td>
                      <td>{el.StandardFeeName}</td>
                      <td>{el.Unit !== null ? el.Unit.Abbr : ""}</td>
                      <td>x</td>
                      <td>{el.Quantity}</td>
                      <td>{fommatCurrency(el.UnitPrice)}</td>
                      <td>{fommatCurrency(el.TotalAmount)}</td>
                    </tr>
                  ))}
                  <tr className="total-td">
                    <td></td>
                    <td colSpan="5">Thu cược</td>
                    <td className="text-center" colSpan="1">
                      {fommatCurrency(this.props.listData[0].BetCollection)}
                    </td>
                  </tr>
                  <tr className="total-td">
                    <td></td>
                    <td colSpan="5">Phí phát sinh</td>
                    <td className="text-center" colSpan="1">
                      {fommatCurrency(
                        this.props.listData[0].MoneyArising
                          ? this.props.listData[0].MoneyArising
                          : 0,
                      )}
                    </td>
                  </tr>
                  <tr className="total-td">
                    <td></td>
                    <td colSpan="5">Tổng cộng</td>
                    <td className="text-center" colSpan="1">
                      {fommatCurrency(
                        this.renderTotalAmount(this.props.listData) +
                          parseInt(
                            this.props.listData[0].MoneyArising
                              ? this.props.listData[0].MoneyArising
                              : 0,
                          ) -
                          parseInt(this.props.listData[0].BetCollection),
                      )}
                    </td>
                  </tr>
                </React.Fragment>
              ) : (
                <React.Fragment>
                  <tr>
                    <td colSpan="7" className="text-center text-danger">
                      Không có dữ liệu
                    </td>
                  </tr>
                </React.Fragment>
              )}
            </tbody>
          </Table>
        </React.Fragment>
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        <OverlayWrapper active={this.props.loading}>
          <Row>
            {this.renderShowAlert()}
            <Col>
              <Card>
                <CardHeader>{this.renderExportFile()}</CardHeader>
                <CardBody>
                  <Row className="align-items-center"></Row>
                  {this.renderTableData()}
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
  listData: state.downPaymentSellDetailReducers.listData,
  loading:
    state.downPaymentSellDetailReducers.loading ||
    state.settingInfoStore.loading,
  typeMessage: state.downPaymentSellDetailReducers.typeMessage,
  message: state.downPaymentSellDetailReducers.message,
  isShowMessage: state.downPaymentSellDetailReducers.isShowMessage,
  dataItems: state.settingInfoStore.dataItems,
});

const mapDispatchToProps = (dispatch) => {
  return {
    getDataDownPayMentSellAccountant: (id) =>
      dispatch(getDataDownPayMentSellAccountant(id)),
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    getSettingInfoByGroupId: (id) => {
      dispatch(getSettingInfoByGroupId(id));
    },
  };
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(withRouter(DownPaymentShellAccountant));
