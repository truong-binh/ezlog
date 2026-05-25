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
} from "actions/driverSalaryInfo";
import { downloadExcel } from "commons/exportUtils";
import { formatNumberToReadableString } from "commons/MathUtils";
import {
  combinePlateNo,
  formmatDateToDDMMYYYYY,
  renderHeaderReportPrint,
} from "commons/utils";
import { TIME_SHOW_ALERT_MESS, TRUCKING_TYPE } from "const/common";
import { dataImg } from "file/logo-image";
import _ from "lodash";
import moment from "moment";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { OverlayWrapper } from "views/ConditionalWrapper";
import ContentEdit from "views/ContentEdit/InputTable";
import CustomAlert from "views/CustomAlert";

import {
  columnHeaderExcel,
  getTimeBill,
  styleExportFile,
} from "./columRenderFile";

import "react-toastify/dist/ReactToastify.css";
import "./style.css";

pdfMake.vfs = pdfFonts;
import htmlToPdfMake from "html-to-pdfmake";
// const TYPE_INCURRED_FEE = ['Allowance', 'Loss'];

class DriverSalaryDetail extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
    this.table = React.createRef();
  }

  componentDidMount() {
    const pageNo = 1,
      pageSize = 100,
      monthYear = this.props?.match?.params?.month,
      driverId = this.props?.match?.params?.id;
    Promise.all([
      this.props.getSettingInfoByGroupId(2),
      this.onSearch(),
      this.props.getDriverSalaryInfo(pageNo, pageSize, monthYear, driverId),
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

  onSearch = () => {
    const screenType = "";
    const pageNo = 1;
    const pageSize = 1000;
    const month = this?.props?.match?.params?.month ?? null;
    const payload = {
      modeDate: 1,
      DriverId: this?.props?.match?.params?.id ?? null,
      fromDate: month ? moment(month).startOf("M").format("YYYY-MM-DD") : "",
      toDate: month ? moment(month).endOf("M").format("YYYY-MM-DD") : "",
    };
    return this.props.actionSearchDriverPlanPerPage(
      payload,
      screenType,
      pageNo,
      pageSize,
    );
  };

  toggleAlert = () => {
    this.setState({
      renderAlert: !this.state.renderAlert,
    });
  };

  createDocDefinition() {
    let { dataItems, driverSalaryOrigin } = this.props;
    const table = htmlToPdfMake(
      document.getElementById(`DriverSalaryProductLossTableData`).outerHTML,
      {
        tableAutoSize: true,
        fontSizes: 11,
      },
    );
    // const lastName = driverPlan[0]?.Driver?.LastName ?? '';
    // const firstName = driverPlan[0]?.Driver?.FirstName ?? '';
    const driverName = driverSalaryOrigin?.Name;
    const docDefinition = {
      pageSize: "A4",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        { text: "BẢNG LƯƠNG TIỀN HÀNG LÁI XE", style: "header" },
        {
          text: `${this?.props?.match?.params?.month ?? ""}`,
          fontSize: 10,
          bold: true,
          alignment: "center",
        },
        {
          text: `Nhân viên : ${driverName}`,
          alignment: "left",
          margin: [0, 15, 5, 10],
        },
        ...table,
        {
          text: `Ngày ${getTimeBill().date} tháng ${getTimeBill().month} năm ${getTimeBill().year}`,
          style: "author",
        },
        { text: "Người lập phiếu", style: "author" },
      ],
      styles: styleExportFile,
    };
    return docDefinition;
  }

  onClickDownloadPdf = () => {
    const { driverSalaryOrigin } = this.props;
    // const lastName = driverPlan[0]?.Driver?.LastName ?? '';
    // const firstName = driverPlan[0]?.Driver?.FirstName ?? '';
    const driverName = driverSalaryOrigin?.Name;

    const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Bảng lương tháng ${this?.props?.match?.params?.month ?? ""}_${driverName}.pdf`,
      );
  };

  onClickPrintPdf() {
    const docDefinition = this.createDocDefinition();
    pdfMake.createPdf(docDefinition).print();
  }

  exportExel = () => {
    const { driverSalaryOrigin } = this.props;
    // const lastName = driverPlan[0].Driver.LastName ?? '';
    // const firstName = driverPlan[0].Driver.FirstName ?? '';
    const driverName = driverSalaryOrigin?.Name;
    downloadExcel(
      `DriverSalaryProductLossTableData`,
      `Bảng lương tháng ${this?.props?.match?.params?.month ?? ""}_${driverName}.xlsx`,
      "Data",
      columnHeaderExcel,
      `BẢNG LƯƠNG TIỀN HÀNG LÁI XE`,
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
              <span> Bảng lương tiền hàng lái xe</span>
            </span>
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: "right" }}>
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

  handleSubmit = (payload) => {
    this.props
      .updateCompanyPaidWeightLoss(payload)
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
      sum[field] = formatNumberToReadableString(
        Math.round(_.sumBy(dataRender, field) * 100) / 100,
      );
    }
    return sum;
  };

  toFloat = (number, round = 4) => {
    const result = Number(parseFloat(number).toFixed(round));
    return !isNaN(result) ? result : null;
  };

  renderTableData() {
    let { driverPlan, isLoading, loading, driverSalaryOrigin, dataItems } =
      this.props;
    let AllowModifyTruckingCompensationPrice = dataItems?.filter(
      (item) => item.Name === "Allow_Modify_Trucking_Compensason_Price",
    )[0]?.CurrentValue;
    AllowModifyTruckingCompensationPrice = AllowModifyTruckingCompensationPrice
      ? parseInt(AllowModifyTruckingCompensationPrice)
      : 0;

    const AlreadySalary = driverSalaryOrigin?.AlreadySalary;
    let dataRender =
      driverPlan && driverPlan.length
        ? driverPlan.map((item, index) => {
            const greater = item.ReceiveWeight
              ? Math.round(item.ReceiveWeight * 100) / 100
              : 0;
            const smaller = item.DeliveryWeight
              ? Math.round(item.DeliveryWeight * 100) / 100
              : 0;
            let LossCompensation =
              greater -
              smaller -
              (item.Consignment.WastageRate * greater) / 100;
            LossCompensation =
              LossCompensation < 0
                ? 0
                : Math.round(LossCompensation * 100) / 100;
            const driverLossCompensationWeight =
              LossCompensation - item.CompanyPaidWeightLoss < 0
                ? 0
                : LossCompensation - item.CompanyPaidWeightLoss;
            const DeliveryWeight = item.DeliveryWeight
              ? Math.round(item.DeliveryWeight * 100) / 100
              : 0;
            const ReceiveWeight = item.ReceiveWeight
              ? Math.round(item.ReceiveWeight * 100) / 100
              : 0;
            const DriverPaidLoss = Math.round(
              driverLossCompensationWeight * item.CompensationPrice,
            );
            return {
              ...item,
              index: index + 1,
              DepartureDate: item.DepartureDate,
              PlateNo: combinePlateNo(item.TractorTrailer),
              LossTxt: Math.round((greater - smaller) * 100) / 100,
              LossCompensation,
              LossCompensationTxt: this.toFloat(LossCompensation, 2),
              DriverPaidLossWeight: driverLossCompensationWeight,
              DriverPaidLoss: DriverPaidLoss,
              DeliveryWeight,
              DeliveryWeightTxt: this.toFloat(DeliveryWeight, 2),
              ReceiveWeight,
              ReceiveWeightTxt: this.toFloat(ReceiveWeight, 2),
              CompanyPaidWeightLossTxt: this.toFloat(
                item.CompanyPaidWeightLoss,
                2,
              ),
              DriverPaidLossTxt: DriverPaidLoss,
            };
          })
        : [];
    dataRender = dataRender.filter(
      (item) => item.Consignment?.TruckingTypeId === TRUCKING_TYPE.BULK,
    );
    const sumField = [
      "DeliveryWeightTxt",
      "ReceiveWeightTxt",
      "LossTxt",
      "LossCompensationTxt",
      "CompanyPaidWeightLossTxt",
      "DriverPaidLossTxt",
      "DriverPaidLossWeightTxt",
    ];
    const sumObj = this.calculateSum(dataRender, sumField);
    return (
      <React.Fragment>
        <OverlayWrapper active={isLoading}>
          <Table
            bordered
            responsive
            id="DriverSalaryProductLossTableData"
            data-pdfmake='{"widths":[15,60,80,60,40,40,40,50,40,50,50,40,40,50]}'
          >
            <thead>
              <tr className="text-center">
                <th>STT</th>
                <th>Ngày</th>
                <th>Mã điều xe</th>
                <th>Số xe</th>
                <th>Lượng nhận</th>
                <th>Lượng giao</th>
                <th>Lượng hao hụt</th>
                <th>Hao hụt cho phép(%)</th>
                <th>Bù hao hụt(kg)</th>
                <th>Đơn giá theo lô</th>
                <th>Đơn giá lái xe chịu</th>
                <th>Hao hụt lái xe chịu</th>
                <th>Hao hụt công ty chịu</th>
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
                        {/*ngày */}
                        <td>{formmatDateToDDMMYYYYY(item.DepartureDate)}</td>
                        {/*mã điều xe */}
                        <td>{item.DriverPlanCode}</td>
                        {/*số xe */}
                        <td>{combinePlateNo(item.TractorTrailer)}</td>
                        {/*lượng nhận */}
                        <td className="text-right">
                          {formatNumberToReadableString(item.ReceiveWeightTxt)}
                        </td>
                        {/*lượng giao */}
                        <td className="text-right">
                          {formatNumberToReadableString(item.DeliveryWeightTxt)}
                        </td>
                        {/*lượng hao hụt */}
                        <td className="text-right">
                          {formatNumberToReadableString(item.LossTxt)}
                        </td>
                        {/* % hao hụt cho phép*/}
                        <td className="text-right">
                          {item.Consignment?.WastageRate}
                        </td>
                        {/*bù hao hụt */}
                        <td className="text-right">
                          {formatNumberToReadableString(
                            item.LossCompensationTxt,
                          )}
                        </td>
                        {/*đơn giá đền bù lô hàng*/}
                        <td className="text-right">
                          {formatNumberToReadableString(
                            item?.Consignment?.CompensationPrice,
                          )}
                        </td>
                        {/*đơn giá đền bù lx chịu */}
                        <td className="text-right">
                          {AlreadySalary ? (
                            formatNumberToReadableString(item.CompensationPrice)
                          ) : (
                            <ContentEdit
                              type="Currency"
                              item={item}
                              handleSubmit={this.handleSubmit}
                              fieldName="CompensationPrice"
                              value={formatNumberToReadableString(
                                item.CompensationPrice,
                              )}
                              disabled={!AllowModifyTruckingCompensationPrice}
                            />
                          )}
                        </td>
                        {/*hao hụt lái xe chịu*/}
                        <td className="text-right">
                          {AlreadySalary ? (
                            formatNumberToReadableString(
                              item.DriverPaidLossWeight,
                            )
                          ) : (
                            <ContentEdit
                              type="Currency"
                              item={item}
                              handleSubmit={(item) => {
                                item.CompanyPaidWeightLoss =
                                  item.LossCompensation -
                                  item.DriverPaidLossWeight;
                                this.handleSubmit(item);
                              }}
                              fieldName="DriverPaidLossWeight"
                              value={formatNumberToReadableString(
                                item.DriverPaidLossWeight,
                              )}
                              isAcceptNegative={true}
                            />
                          )}
                        </td>
                        {/*hao hụt cty chịu */}
                        <td>
                          {formatNumberToReadableString(
                            item.CompanyPaidWeightLossTxt,
                          )}
                        </td>
                        {/*thành tiền */}
                        <td className="text-right">
                          {formatNumberToReadableString(item.DriverPaidLossTxt)}
                        </td>
                      </tr>
                    );
                  })}
                  <tr>
                    <td colSpan={4}>Tổng</td>
                    <td className="text-right">{sumObj.ReceiveWeightTxt}</td>
                    <td className="text-right">{sumObj.DeliveryWeightTxt}</td>
                    <td className="text-right">{sumObj.LossTxt}</td>
                    <td className="text-right"></td>
                    <td className="text-right">{sumObj.LossCompensationTxt}</td>
                    <td></td>
                    <td></td>
                    <td className="text-right">
                      {sumObj.DriverPaidLossWeight}
                    </td>
                    <td className="text-right">
                      {sumObj.CompanyPaidWeightLossTxt}
                    </td>
                    <td className="text-right">{sumObj.DriverPaidLossTxt}</td>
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
    driverSalaryDetail: state.driverSalaryStore.driverSalaryDetail,
    allSettingInfos: state.settingInfoStore.dataSettings,
    extension: state.driverSalaryStore.extension,
    driverSalary: state.driverSalaryStore.driverSalary,
    driverPlan: state.driverPlanStore.data,
    isLoading: state.driverPlanStore.isLoading,
    driverSalaryOrigin:
      state.driverSalaryStore.salaryInfos &&
      state.driverSalaryStore.salaryInfos.length
        ? state.driverSalaryStore.salaryInfos[0]
        : {},
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    // getDriverSalaryDetail: (month, id) => dispatch(getDriverSalaryDetail(month, id)),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    // getAllSettingInfo: () => {
    //   dispatch(getAllSettingInfo());
    // },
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
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(withRouter(DriverSalaryDetail));
