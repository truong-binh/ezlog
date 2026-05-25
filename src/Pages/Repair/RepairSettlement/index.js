import React from "react";
import ContentEditable from "react-contenteditable";
import { connect } from "react-redux";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Input,
  InputGroup,
  InputGroupAddon,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
  Table,
} from "reactstrap";
import { actionGetRepairVoiceDetailById } from "actions/repair/repairInvoiceDetails";
import {
  actionGetRepairById,
  actionUpdateRepairFee,
} from "actions/repair/repairManagement";
import { changeDataEditTable } from "actions/repair/settlementRepair";
import {
  actionCreateDataSettlementRepair,
  actionDeleteDataSettlementRepair,
  actionGetDataSettlementRepair,
  actionUpdateDataSettlementRepair,
} from "actions/repair/settlementRepair";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { checkObject, checkValueNull } from "commons/checkValueNullAndObject";
import {
  //   convertToNumber,
  formatCurrency,
} from "commons/formatedNumber";
import { formatNumberToReadableString } from "commons/MathUtils";
import { checkValueField, fommatCurrency } from "commons/ValidateEditable";
import { SHOW_ALERT } from "const/common";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
// import XLSX from "xlsx";
// import { saveAs } from "file-saver";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import Emitter from "services/emitter";
import CustomAlert from "views/CustomAlert";

import {
  columnHeader,
  styleExportFile,
  totalColumn,
  totalRepairColumn,
} from "./columRenderFile";
import DetailForm from "./Form/detail";
import MyForm from "./Form/edit";

import "./styles.css";

pdfMake.vfs = pdfFonts;
const DeletePopConfirm = React.lazy(
  () => import("../../../views/DeletePopConfirm/DeletePopConfirm"),
);

// columns of table
const columns = [
  {
    index: "no",
  },
  {
    index: "SparePartCode",
  },
  {
    index: "SparePart",
  },
  {
    index: "SerialNo",
  },
  {
    index: "RepairingContent",
  },
  {
    index: "Quantity",
  },
  {
    index: "ActualUnitPrice",
  },
  {
    index: "ActualRepairFee",
  },
  {
    index: "ActualTotalAmount",
  },
];

const TITLE_EDIT_FORM = "Cập nhật thông tin ";
const TITLE_CREATE_FORM = "Thêm mới thông tin ";
const TITLE_CREATE_DETAIL = "Chi tiết ";

class RepairSettlement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      // trang lth
      isLoading: false,
      currentPage: 1,
      totalRecord: 1,
      pagination: {
        customizable: true,
      },
      repairingID: "",
      isOutSource: "",
      dataSources: [],
      Repairing: [],
      ActualTotalAmount: "",
      changeRepairFee: false,
      settlementRepairData: [],
      // default
      isAlert: false,
      typeMessage: "",
      isToggleDown: true,
      isShowModal: false,
      modalStatus: "create",
      modalUD: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false,
      isDisplayBtnChangeEdit: false,
    };

    this.table = React.createRef();
  }

  componentDidMount = () => {
    const { id } = this.props.match.params;
    this.props.getDataSettlementRepair(id);
    this.props.getRepairingById(id);
    this.props.actionGetRepairVoiceDetailById(id);
    this.props.getSettingInfoByGroupId(2);

    Emitter.on(SHOW_ALERT, (payload) => {
      //   console.log("Emitter ==", payload);

      this.setState({
        ...payload,
        isShowModal: payload.typeMessage === "success" ? false : true,
      });
      // refresh state to default after show alert:)
      setTimeout(() => {
        this.setState({
          isAlert: false,
        });
      }, 2000);
    });
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    //     let settlementRepairData = this.props.settlementRepairData && this.props.settlementRepairData.data ? this.props.settlementRepairData.data : [];
    //     const { id } = this.props.match.params;
    // console.log("nextProps.settlementRepairData",nextProps.settlementRepairData);

    //     //new
    //     if (settlementRepairData !== nextProps.settlementRepairData) {
    //       this.setState({
    //         settlementRepairData: settlementRepairData
    //       })
    //     }

    let { isSuccessUpdateFee } = this.props;
    const { id } = this.props.match.params;

    let isRepairing =
      nextProps.settlementRepairData !== undefined ? false : true;
    let newIsLoading =
      nextProps.settlementRepairData !== undefined
        ? nextProps.settlementRepairData.isLoading
        : false;
    let dataSources = isRepairing ? [] : nextProps.settlementRepairData.data;

    // // update state
    this.setState({
      isLoading: newIsLoading,
      dataSources: dataSources,
    });

    if (isSuccessUpdateFee !== nextProps.isSuccessUpdateFee) {
      this.props.getRepairingById(id);
    }
  }

  onClickEdit(item) {
    this.setState({
      modalUD: item,
      isShowModal: true,
      modalStatus: "edit",
    });
  }

  onClickDelete(id) {
    // console.log("id ===", this.props.match.params);
    // return;

    let { OutSource } = this.props.match.params;
    const repairingID = this.props.match.params.id;
    this.props.deleteDataSettlement(id, repairingID, OutSource);
  }

  onHandleSubmit(payload) {
    payload.Quantity = parseInt(payload.Quantity);
    // payload.ActualUnitPrice = convertToNumber(payload.ActualUnitPrice);
    // payload.ActualRepairFee = convertToNumber(payload.ActualRepairFee);
    payload.ActualUnitPrice = payload.ActualUnitPrice
      ? parseInt((payload.ActualUnitPrice + "").replaceAll(/,/g, ""))
      : null;
    payload.ActualRepairFee = payload.ActualRepairFee
      ? parseInt((payload.ActualRepairFee + "").replaceAll(/,/g, ""))
      : null;
    payload.WarrantyPeriod = parseInt(payload.WarrantyPeriod);
    payload.RepairingId = parseInt(this.props.match.params.id);
    payload.OutSource = this.props.match.params.OutSource;
    payload.RepairFee = null;
    payload.SerialNo = payload.SerialNo ? payload.SerialNo.toString() : "";

    payload.SparePartId = checkObject(payload.SparePart)
      ? payload.SparePart.Id
      : checkValueNull(payload.SparePartId)
        ? null
        : payload.SparePartId.Id;

    if (this.state.modalStatus === "create") {
      this.props.createDataSettlement(payload);
    } else {
      this.props.updateDataSettlement(payload);
    }
    this.setState({
      isShowModal: false,
    });
  }

  handleChange = (fieldName, evt) => {
    let { Repairing } = this.props;
    let totalAmount =
      Repairing !== undefined && Repairing !== null
        ? Repairing.ActualTotalAmount
        : "";
    let value = evt.target.value;
    let error = this.handleValidate(value, fieldName);
    this.props.changeDataEditTable(fieldName, value, error);
    this.setState({
      changeRepairFee: true,
      isDisplayBtnChangeEdit: true,
      ActualTotalAmount:
        totalAmount + parseInt((value + "").replaceAll(",", "")),
    });
  };

  handleValidate = (value, fieldName) => {
    switch (fieldName) {
      case "actualRepairFee":
        return checkValueField(value, 12, true);
      default:
        return "";
    }
  };

  handelOnPress = (event) => {
    if (event.keyCode === 13) {
      document.getElementById(`repairFee`).blur();
    } else if (event.keyCode === 188 || event.keyCode === 190) {
      event.preventDefault();
    }
  };

  onHandleSubmitFeeRepair = (payload) => {
    let { settlementRepairData } = this.props;
    let Id = parseInt(this.props.match.params.id);
    let dataSubmit = {
      Id: Id,
      ActualRepairFee: settlementRepairData.actualRepairFee,
    };
    this.props.updateRepairFee(dataSubmit, "settlement");
  };

  handleOpenModal(status, modalUD) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalUD: modalUD,
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false,
    });
  }

  toggleAlert = () => {
    this.setState({
      renderAlert: !this.state.renderAlert,
    });
  };

  toggleDetail = () => {
    this.setState({ isShowModalDetail: !this.state.isShowModalDetail });
  };

  exportDropDownToggle() {
    this.setState({
      exportDropDownOpen: !this.state.exportDropDownOpen,
    });
  }

  totalRepairFee() {
    let array =
      this.props.settlementRepairData !== undefined
        ? this.props.settlementRepairData.data
        : [];
    let element = 0;
    for (let i = 0; i < array.length; i++) {
      element +=
        (array[i].ActualRepairFee === null ? 0 : array[i].ActualRepairFee) *
        array[i].Quantity;
    }
    return element;
  }

  renderActions(item) {
    let { isEdit } = this.props.match.params;
    let { repairingStatus } = this.props;
    return (
      <React.Fragment>
        {(repairingStatus && repairingStatus.SettlementStatusId === 3) ||
        isEdit === "20" ? (
          <Button
            className="button-action mr-1"
            onClick={() => this.onClickEdit(item)}
            color="warning"
            disabled
          >
            {" "}
            <i className="fa fa-edit" aria-hidden="true"></i>{" "}
          </Button>
        ) : (
          <Button
            className="button-action mr-1"
            onClick={() => this.onClickEdit(item)}
            color="warning"
          >
            {" "}
            <i className="fa fa-edit" aria-hidden="true"></i>{" "}
          </Button>
        )}
        {repairingStatus && repairingStatus.SettlementStatusId !== 3 ? (
          item.IsSettlement ? (
            isEdit !== "20" ? (
              <DeletePopConfirm
                onOk={() => this.onClickDelete(item.Id)}
                onCancel={() => {}}
                button={{ color: "danger" }}
                confirmTitle={"Thông báo"}
                okText={"Xóa"}
                cancelText={"Hủy"}
                okIcon={"fa fa-check"}
                cancelIcon={"fa fa-times"}
                className="button-action"
              />
            ) : (
              <Button
                type="button"
                className="button-action  btn btn-secondary"
                disabled
              >
                <i className="fa fa-trash-o" aria-hidden="true"></i>{" "}
              </Button>
            )
          ) : (
            <Button
              type="button"
              className="button-action  btn btn-secondary"
              disabled
            >
              <i className="fa fa-trash-o" aria-hidden="true"></i>{" "}
            </Button>
          )
        ) : (
          <Button
            type="button"
            className="button-action  btn btn-secondary"
            disabled
          >
            <i className="fa fa-trash-o" aria-hidden="true"></i>{" "}
          </Button>
        )}
      </React.Fragment>
    );
  }

  renderModelDetail(item) {
    return (
      <div>
        <Modal
          backdrop="static"
          isOpen={this.state.isShowModalDetail}
          className={"modal-primary modal-lg " + this.props.className}
        >
          <ModalHeader>{TITLE_CREATE_DETAIL}</ModalHeader>
          <ModalBody>
            <DetailForm detailData={item} />
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" onClick={this.toggleDetail}>
              Đóng
            </Button>{" "}
          </ModalFooter>
        </Modal>
      </div>
    );
  }

  mapValueDisplayDocument = (value, indexValue, i, isFeeOut, data) => {
    switch (indexValue) {
      case "no":
        return i + 1;
      case "SparePart":
        return value ? value.SparePartName : "";
      case "SparePartCode":
        return data.SparePart ? data.SparePart.SparePartCode : "";
      case "ActualUnitPrice":
        return fommatCurrency(value);
      case "ActualTotalAmount":
        return formatCurrency(value);
      case "ActualRepairFee":
        return isFeeOut === "true"
          ? fommatCurrency(data.Quantity * data.ActualRepairFee)
          : fommatCurrency(data.SparePart.RepairFee * data.Quantity);
      default:
        return value;
    }
  };

  createTableDataDataSet(arr, isFeeOut) {
    return arr.data.map((data, index) => {
      return columns.map((column) => {
        return {
          text: this.mapValueDisplayDocument(
            data[column.index],
            column.index,
            index,
            isFeeOut,
            data,
          ),
          width: { wpx: 300 },
          lineHeight: 2,
        };
      });
    });
  }

  createDocDefinition() {
    let listData = this.props.settlementRepairData
      ? this.props.settlementRepairData
      : [];
    const arrValue = this.createTableDataDataSet(
      listData,
      this.props.match.params.OutSource,
    );

    let { Repairing } = this.props;
    let TotalAmount = this.totalActualAmount();
    let RepairFee = Repairing ? Repairing.ActualRepairFee : "";

    const docDefinition = {
      content: [
        {
          //   layout: "lightHorizontalLines",
          columns: [
            {
              image: dataImg,
              width: 80,
              height: 80,
            },

            [
              { text: "CÔNG TY TNHH NAM TRANSPORT", style: "title" },
              { text: "Mã số thuế  : 0201645992", style: "subheader" },
              {
                text: "Địa chỉ : Số 5/75 Lương KhánhThiện - Phường Lương Khánh Thiện Quận Ngô Quyền - Hải Phòng",
                style: "subheader",
              },
              { text: "Số điện thoại : 0312 233 333", style: "subheader" },
            ],
          ],
        },
        { text: "THÔNG TIN QUYẾT TOÁN SỬA CHỮA", style: "header" },
        {
          text: `(Mã hóa đơn : ${this.props.match.params.CodeBill})`,
          alignment: "center",
        },
        {
          style: "tableExample",
          table: {
            // widths: [30, 100, "*", 10, "*", 100, 100,100],
            body: [
              columnHeader,
              ...arrValue,
              totalRepairColumn(
                "Phí sửa chữa",
                formatCurrency(RepairFee),
                fommatCurrency(RepairFee),
              ),
              totalColumn("Tổng cộng", fommatCurrency(TotalAmount), null),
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
        `Thông tin quyết toán sửa chữa - Hóa đơn ${this.props.match.params.CodeBill}.pdf`,
      );
  };

  onClickPrintPdf() {
    const docDefinition = this.createDocDefinition();
    pdfMake.createPdf(docDefinition).print();
  }

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col>
            <HeaderCardTitleAndZoom title="Thông tin quyết toán sửa chữa" />
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                className="btn"
                onClick={(event) => this.onClickDownloadPdf()}
              >
                <i className="fa fa-file-pdf" style={{ color: "red" }}></i> Pdf
              </Button>
              <Button
                className="btn"
                onClick={(event) => this.onClickPrintPdf()}
              >
                <i className="fa fa-print"></i>
                In
              </Button>
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  renderSearchAddForm() {
    const { isEdit } = this.props.match.params;
    const { repairingStatus } = this.props;
    return (
      <Col span="12">
        <InputGroup>
          <InputGroupAddon addonType="prepend">
            <Button type="button" color="primary">
              <i className="fa fa-search" /> Tìm kiếm
            </Button>
          </InputGroupAddon>
          <Input
            type="text"
            id="input1-group2"
            name="input1-group2"
            placeholder=""
          />
          <InputGroupAddon addonType="prepend" className="ml-2">
            {isEdit === "20" ||
            (repairingStatus && repairingStatus.SettlementStatusId === 3) ||
            (repairingStatus &&
              repairingStatus.AdvancePaymentStatusId !== 3) ? (
              <Button block color="success" disabled>
                {" "}
                <i className="fa fa-plus" /> Thêm mới
              </Button>
            ) : (
              <Button
                block
                color="success"
                onClick={() => this.handleOpenModal("create")}
              >
                {" "}
                <i className="fa fa-plus" /> Thêm mới
              </Button>
            )}
          </InputGroupAddon>
        </InputGroup>
      </Col>
    );
  }

  renderHeaderTable() {
    let { OutSource } = this.props.match.params;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              {this.renderModelDetail(this.state.modelDetail)}
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal("create")}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal("create")}>
                  {this.state.modalStatus === "create"
                    ? TITLE_CREATE_FORM
                    : TITLE_EDIT_FORM}
                </ModalHeader>
                <ModalBody>
                  <MyForm
                    OutSource={OutSource}
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalUD}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  total = (accumulator, currentValue) => {
    return parseInt(accumulator) + parseInt(currentValue);
  };

  renderActualTotalAmount = (array) => {
    if (array.length === 0) {
      return 0;
    } else {
      let result = array.map((el) =>
        el.ActualTotalAmount !== null ? el.ActualTotalAmount : 0,
      );
      let total = result.reduce(this.total);
      return total;
    }
  };

  totalActualAmount = () => {
    let { settlementRepairData } = this.props;
    let array =
      settlementRepairData && settlementRepairData.data
        ? settlementRepairData.data
        : [];
    let repairFee = settlementRepairData
      ? settlementRepairData.actualRepairFee
      : 0;
    let ActualTotalAmount = this.renderActualTotalAmount(array);
    return parseInt(repairFee) + parseInt(ActualTotalAmount);
  };

  renderTableData() {
    let { isUpdateSubmit, repairingStatus, settlementRepairData } = this.props;
    let { OutSource, isEdit } = this.props.match.params;
    let dataSources = this.state.dataSources
      ? this.state.dataSources.map((el) => ({
          ...el,
          RepairFee:
            OutSource === "true"
              ? formatNumberToReadableString(el.RepairFee)
              : formatNumberToReadableString(el.SparePart.RepairFee),
          ActualUnitPrice: formatNumberToReadableString(el.ActualUnitPrice),
        }))
      : [];
    return (
      <React.Fragment>
        <Table bordered id="table-data">
          <thead>
            <tr>
              <th>STT</th>
              <th>Mã phụ tùng</th>
              <th>Tên phụ tùng</th>
              <th>Số seri</th>
              <th>Nội dung hỏng</th>
              <th>Số lượng</th>
              <th>Đơn giá (VNĐ)</th>
              {this.totalRepairFee(dataSources) === 0 ? null : (
                <th>Phí sửa chữa (VNĐ)</th>
              )}
              {/* <th>Phí sửa chữa (VNĐ)</th> */}
              <th>Thành tiền (VNĐ)</th>
              <th>Chức năng</th>
            </tr>
          </thead>
          {repairingStatus && repairingStatus.AdvancePaymentStatusId === 2 ? (
            <tbody>
              <tr>
                <td colSpan={10} className="text-center text-danger">
                  Bạn cần cập nhật thông tin và trạng thái của tạm ứng sửa chữa
                  !
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody>
              {dataSources !== undefined
                ? dataSources.map((item, i) => {
                    return (
                      <tr key={i}>
                        <th scope="row"> {i + 1} </th>
                        <td>
                          {item.SparePart !== null
                            ? item.SparePart.SparePartCode
                            : ""}
                        </td>
                        <td>
                          {item.SparePart !== null
                            ? item.SparePart.SparePartName
                            : ""}
                        </td>
                        <td>{item.SparePart !== null ? item.SerialNo : ""} </td>
                        <td>
                          {" "}
                          {item.RepairingContent !== null
                            ? item.RepairingContent
                            : ""}{" "}
                        </td>
                        <td>{item.SparePart !== null ? item.Quantity : ""} </td>
                        <td>
                          {item.SparePart && item.ActualUnitPrice
                            ? item.ActualUnitPrice
                            : ""}{" "}
                        </td>

                        {/* {OutSource === "true" ? (
                      <td>{formatNumberToReadableString(item.RepairFee * item.Quantity)}</td>
                    ) : (
                        <td>
                          {item.SparePart
                            ? formatNumberToReadableString(
                              item.SparePart.RepairFee * item.Quantity
                            )
                            : ""}
                        </td>
                      )} */}

                        {this.totalRepairFee(dataSources) ===
                        0 ? null : OutSource === "true" ? (
                          <td>
                            {formatNumberToReadableString(
                              parseInt(
                                (item.ActualRepairFee + "").replaceAll(",", ""),
                              ) * item.Quantity,
                            )}
                          </td>
                        ) : (
                          <td>
                            {item.SparePart
                              ? formatNumberToReadableString(
                                  parseInt(
                                    (item.SparePart.RepairFee + "").replaceAll(
                                      ",",
                                      "",
                                    ),
                                  ) * item.Quantity,
                                )
                              : ""}
                          </td>
                        )}

                        <td>
                          {formatNumberToReadableString(item.ActualTotalAmount)}
                        </td>

                        <td>{this.renderActions(item)} </td>
                      </tr>
                    );
                  })
                : null}
              <tr key={1001} className="total-td">
                <td></td>
                <th colSpan={this.totalRepairFee(dataSources) === 0 ? 5 : 6}>
                  Tiền công sửa chữa (VNĐ)
                </th>
                <th colSpan={1}>
                  <ContentEditable
                    id="repairFee"
                    html={
                      settlementRepairData
                        ? fommatCurrency(
                            settlementRepairData.actualRepairFee.toString(),
                          )
                        : "0"
                    }
                    disabled={
                      isEdit === "20" ||
                      (repairingStatus &&
                        repairingStatus.SettlementStatusId === 3)
                        ? true
                        : false
                    }
                    onChange={(e) => this.handleChange("actualRepairFee", e)}
                    onKeyDown={(e) => this.handelOnPress(e)}
                  />

                  {settlementRepairData ? (
                    settlementRepairData.error !== undefined &&
                    settlementRepairData.error.actualRepairFee !== undefined ? (
                      <span className="error">
                        {settlementRepairData.error.actualRepairFee}
                      </span>
                    ) : null
                  ) : null}
                </th>
                <th colSpan="1">
                  {settlementRepairData
                    ? formatCurrency(settlementRepairData.actualRepairFee)
                    : 0}
                </th>
                <th></th>
              </tr>
              <tr key={1002} className="total-td">
                <td></td>
                <th colSpan={this.totalRepairFee(dataSources) === 0 ? 6 : 7}>
                  {" "}
                  Tổng tiền (VNĐ){" "}
                </th>
                <th colSpan="1">{fommatCurrency(this.totalActualAmount())}</th>
                <th></th>
              </tr>
            </tbody>
          )}
        </Table>
        <Row className="text-center">
          <Col>
            {this.state.isDisplayBtnChangeEdit ? (
              isUpdateSubmit ? (
                <Button
                  type="button"
                  color="success"
                  className=""
                  onClick={(payload) => this.onHandleSubmitFeeRepair(payload)}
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

  renderAlert() {
    return (
      <React.Fragment>
        {this.state.isAlert ? (
          <CustomAlert
            type={this.state.typeMessage}
            message={this.state.message}
          />
        ) : null}
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        <Row>
          <Col>
            {this.renderAlert()}
            <Card>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                <Row className="align-items-center">
                  {this.renderSearchAddForm()}
                </Row>
                {this.renderHeaderTable()}
                {this.renderTableData()}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

export const mapStateToProps = (state) => {
  return {
    ...state,
    RepairInvoiceDetails: state.RepairInvoiceDetailsStore.dataById,
    repairInvoice: state.RepairInvoiceDetailsStore,
    Repairing: state.RepairStore.repairById,
    isLoading:
      state.RepairStore.isLoading || state.settlementRepairStore.isLoading,
    isUpdateSubmit: state.settlementRepairStore.isUpdateSubmit,
    isSuccessUpdateFee: state.RepairStore.isSuccessUpdateFee,
    settlementRepairData: state.settlementRepairStore.dataList,
    repairingStatus: state.settlementRepairStore.repairingStatus,
    dataItems: state.settingInfoStore.dataItems,
  };
};

export const mapDispatchtoProps = (dispatch) => {
  return {
    getDataSettlementRepair: (id) =>
      dispatch(actionGetDataSettlementRepair(id)),
    createDataSettlement: (payload) =>
      dispatch(actionCreateDataSettlementRepair(payload)),
    updateDataSettlement: (payload) =>
      dispatch(actionUpdateDataSettlementRepair(payload)),
    deleteDataSettlement: (repairingDetailId, repairingID, OutSource) =>
      dispatch(
        actionDeleteDataSettlementRepair(
          repairingDetailId,
          repairingID,
          OutSource,
        ),
      ),
    getRepairingById: (id) => dispatch(actionGetRepairById(id)),
    actionGetRepairVoiceDetailById: (id) =>
      dispatch(actionGetRepairVoiceDetailById(id)),
    changeDataEditTable: (fieldName, value, error) => {
      dispatch(changeDataEditTable(fieldName, value, error));
    },
    updateRepairFee: (payload, type) =>
      dispatch(actionUpdateRepairFee(payload, type)),
    getSettingInfoByGroupId: (id) => {
      dispatch(getSettingInfoByGroupId(id));
    },
  };
};

export default connect(mapStateToProps, mapDispatchtoProps)(RepairSettlement);
