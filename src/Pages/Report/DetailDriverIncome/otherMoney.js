import React from "react";
import { connect } from "react-redux";
import { withRouter } from "react-router-dom";
import { toast } from "react-toastify";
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
  actionSearchDriverPlanPerPage,
  getSettingInfoByGroupId,
  resetSearchDriverPlanPerPage,
} from "actions";
import {
  getDriverSalaryInfo,
  updateCompanyPaidWeightLoss,
  updateDriverSalaryInfo,
} from "actions/driverSalaryInfo";
import { actionGetFeesByType } from "actions/feeCategoriesActions";
import { downloadExcel } from "commons/exportUtils";
import { convertToNumber } from "commons/formatedNumber";
import { formatNumberToReadableString } from "commons/MathUtils";
import { renderHeaderReportPrint } from "commons/utils";
import { TIME_SHOW_ALERT_MESS } from "const/common";
import { dataImg } from "file/logo-image";
import _ from "lodash";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { OverlayWrapper } from "views/ConditionalWrapper";
import ContentEdit from "views/ContentEdit/InputTable";
import CustomAlert from "views/CustomAlert";

import {
  columnHeaderExcel,
  getTimeBill,
  styleExportFileOtherFee,
} from "./columRenderFile";

import "react-toastify/dist/ReactToastify.css";
import "./style.css";

pdfMake.vfs = pdfFonts;
import htmlToPdfMake from "html-to-pdfmake";
const TYPE_INCURRED_FEE = ["Allowance", "Loss"];

class DriverSalaryDetail extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      data: {},
    };
    this.table = React.createRef();
  }

  componentDidMount() {
    Promise.all([
      this.props.getSettingInfoByGroupId(2),
      //Type = 6: Phí khác cho lương lái xe
      this.props.actionGetFeesByType(6),
      this.onSearch(),
    ])
      .then((res) => {})
      .catch((err) => {
        toast.error("Không lấy được dữ liệu !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  }

  componentWillUnmount() {
    this.props.resetSearchDriverPlanPerPage();
  }

  componentWillReceiveProps(nextProps) {
    if (
      nextProps.driverSalaryDetail !== this.props.driverSalaryDetail &&
      nextProps.driverSalaryDetail
    ) {
      const rows = nextProps.driverSalaryDetail?.Note?.split("\n");
      const data = {};
      if (rows && rows.length) {
        rows.forEach((row) => {
          const cell = row.split(":");
          if (cell[1]) {
            const field = cell[1].trim();
            data[field] = cell[2] ? cell[2].trim() : "";
          }
        });
      }
      this.setState({ data });
    }
  }

  onSearch = () => {
    const pageNo = 1,
      pageSize = 100,
      month = this.props?.match?.params?.month,
      driverId = this.props?.match?.params?.id;
    this.props.getDriverSalaryInfo(pageNo, pageSize, month, driverId);
  };

  toggleAlert = () => {
    this.setState({
      renderAlert: !this.state.renderAlert,
    });
  };

  createDocDefinition() {
    let { dataItems, extension, driverSalaryDetail } = this.props;
    const table = htmlToPdfMake(
      document.getElementById(`DriverSalaryOtherMoneyTableData`).outerHTML,
      {
        tableAutoSize: true,
        fontSizes: 9,
      },
    );
    // const lastName = driverSalaryDetail?.Driver?.LastName ?? '';
    // const firstName = driverSalaryDetail?.Driver?.FirstName ?? '';
    const driverName = driverSalaryDetail?.Name;
    const docDefinition = {
      pageSize: "A5",
      pageOrientation: "portrait",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        { text: "BẢNG LƯƠNG KHOẢN GIẢM TRỪ KHÁC LÁI XE", style: "header" },
        {
          text: `${this?.props?.match?.params?.month ?? ""}`,
          fontSize: 12,
          bold: true,
          alignment: "center",
        },
        {
          text: `Nhân viên : ${driverName}`,
          alignment: "left",
          margin: [0, 5, 0, 5],
        },
        ...table,
        {
          text: `Ngày ${getTimeBill().date} tháng ${getTimeBill().month} năm ${getTimeBill().year}`,
          style: "author",
        },
        { text: "Người lập phiếu", style: "author" },
      ],
      styles: styleExportFileOtherFee,
    };
    return docDefinition;
  }

  onClickDownloadPdf = () => {
    const { driverSalaryDetail } = this.props;
    const lastName = driverSalaryDetail?.Driver?.LastName ?? "";
    const firstName = driverSalaryDetail?.Driver?.FirstName ?? "";
    const driverName = firstName + " " + lastName;

    const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Bảng lương khoản giảm trừ khác tháng ${this?.props?.match?.params?.month ?? ""}_${driverName}.pdf`,
      );
  };

  onClickPrintPdf() {
    const docDefinition = this.createDocDefinition();
    pdfMake.createPdf(docDefinition).print();
  }

  exportExel = () => {
    const { driverSalaryDetail } = this.props;
    const lastName = driverSalaryDetail?.Driver?.LastName ?? "";
    const firstName = driverSalaryDetail?.Driver?.FirstName ?? "";
    const driverName = firstName + " " + lastName;
    downloadExcel(
      `DriverSalaryOtherMoneyTableData`,
      `Bảng lương khoản giảm trừ khác tháng ${this?.props?.match?.params?.month ?? ""}_${driverName}.xlsx`,
      "Data",
      columnHeaderExcel,
      `BẢNG LƯƠNG KHẢON GIẢM TRỪ KHÁC TIỀN HÀNG LÁI XE`,
      this.props.dataItems,
    );
  };

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <i className="fa fa-align-justify"></i>
            <span>
              <span> Bảng lương khoản giảm trừ tiền hàng lái xe</span>
            </span>
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: "right" }}>
              <React.Fragment>
                {/*<Button color="secondary" className="btn" onClick={this.exportExel}>
                  <i className="fa fa-file-excel" aria-hidden="true" style={{ color: 'green' }}></i> Exel
    </Button>*/}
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

  handleSubmit = (payload, fieldName) => {
    const noteData = { ...this.state.data, [fieldName]: payload[fieldName] };
    const Note = Object.keys(noteData).reduce(
      (str, field, currentIndex) =>
        //Stt : name : money
        str +
        (noteData[field]
          ? (currentIndex !== 0 ? "\n" : "") +
            (currentIndex + 1 + ": ") +
            field +
            ": " +
            formatNumberToReadableString(noteData[field])
          : ""),
      "",
    );
    const Other = Object.keys(noteData).reduce(
      (sum, field) => sum + convertToNumber(noteData[field]),
      0,
    );
    // payload.Note = Note;
    // payload.Other = Other;
    // delete payload[fieldName];
    const params = {
      employeeId: payload.Id,
      monthYear: this.props?.match?.params?.month,
      oil: payload.Oil,
      security: payload.Security,
      other: Other,
      inventoryMoney: payload.InventoryMoney,
      allowance: payload.Allowance,
      note: Note || "",
      tradeUnionFee: payload.TradeUnionFee,
      socialInsurance: payload.SocialInsurance,
    };
    // console.log(payload);
    this.props
      .updateDriverSalaryInfo(params)
      .then(() => {
        this.onSearch();
        toast.info("Cập nhật dữ liệu thành công!", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      })
      .catch(() => {
        toast.error("Cập nhật dữ liệu thất bại!", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  };
  calculateSum = (dataRender, sumField) => {
    const sum = {};
    for (let index = 0; index < sumField.length; index++) {
      const field = sumField[index];
      sum[field] = formatNumberToReadableString(_.sumBy(dataRender, field));
    }
    return sum;
  };

  processData = () => {
    const { feeCategories } = this.props;
    if (!feeCategories || !feeCategories.length) return [];
    const { data } = this.state;
    return feeCategories.map((fee) => {
      return {
        ...fee,
        money: data[fee.Name] ? data[fee.Name] : 0,
      };
    });
  };

  renderTableData() {
    let { isLoading, loading, driverSalaryDetail } = this.props;
    const AlreadySalary = driverSalaryDetail?.AlreadySalary;
    const dataRender = this.processData();
    const sum =
      dataRender && dataRender.length
        ? dataRender.reduce((sum, fee) => sum + convertToNumber(fee.money), 0)
        : 0;
    return (
      <React.Fragment>
        <OverlayWrapper active={isLoading}>
          <Table
            bordered
            responsive
            id="DriverSalaryOtherMoneyTableData"
            data-pdfmake='{"widths":[30,210,70]}'
          >
            <thead>
              <tr className="text-center">
                <th>STT</th>
                <th>Tên phí</th>
                <th>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {dataRender && dataRender.length ? (
                <>
                  {dataRender.map((item, index) => {
                    return (
                      <tr key={item?.Id || index}>
                        {/*Stt */}
                        <td>{index + 1}</td>
                        <td>{item?.Name}</td>
                        <td className="text-right">
                          {AlreadySalary ? (
                            formatNumberToReadableString(item.money)
                          ) : (
                            <ContentEdit
                              type="Currency"
                              item={driverSalaryDetail}
                              handleSubmit={(payload) =>
                                this.handleSubmit(payload, item?.Name)
                              }
                              fieldName={item?.Name}
                              value={formatNumberToReadableString(item.money)}
                              isAcceptNegative={true}
                            />
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  <tr>
                    <td colSpan={2}>Tổng</td>
                    <td className="text-right">
                      {formatNumberToReadableString(sum)}
                    </td>
                  </tr>
                </>
              ) : isLoading || loading ? null : (
                <tr>
                  <td className="text-danger text-center" colSpan={13}>
                    Không có dữ liệu!
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </OverlayWrapper>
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
                  {/* {this.renderHeaderTable()} */}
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

const mapStateToProps = (state) => {
  return {
    loading: state.driverSalaryStore.loading || state.settingInfoStore.loading,
    dataItems: state.settingInfoStore.dataItems,
    // driverSalaryDetail: state.driverSalaryStore.driverSalaryDetail,
    allSettingInfos: state.settingInfoStore.dataSettings,
    // extension: state.driverSalaryStore.extension,
    // driverSalary: state.driverSalaryStore.driverSalary,
    // driverPlan: state.driverPlanStore.data,
    feeCategories: state.feeCategoriesStore?.allData?.data,
    isLoading: state.driverPlanStore.isLoading,
    driverSalaryDetail:
      state.driverSalaryStore?.salaryInfos &&
      state.driverSalaryStore?.salaryInfos?.length
        ? state.driverSalaryStore.salaryInfos[0]
        : {},
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    actionSearchDriverPlanPerPage: (payload, screenType, pageNo, pageSize) =>
      dispatch(
        actionSearchDriverPlanPerPage(payload, screenType, pageNo, pageSize),
      ),
    updateCompanyPaidWeightLoss: (payload) =>
      dispatch(updateCompanyPaidWeightLoss(payload)),
    resetSearchDriverPlanPerPage: () => {
      dispatch(resetSearchDriverPlanPerPage());
    },
    getDriverSalaryInfo: (pageNo, pageSize, monthYear, driverId) =>
      dispatch(getDriverSalaryInfo(pageNo, pageSize, monthYear, driverId)),
    actionGetFeesByType: (id) => dispatch(actionGetFeesByType(id)),
    updateDriverSalaryInfo: (params) =>
      dispatch(updateDriverSalaryInfo(params)),
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(withRouter(DriverSalaryDetail));
