import React from "react";
import ContentEditable from "react-contenteditable";
import { connect } from "react-redux";
import { Link, withRouter } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
  Table,
} from "reactstrap";
import {
  actionGetTransportationPlanListByConsignmentID,
  createWorking,
  updateShowAlert,
  getConsignmentInfoById,
} from "actions";
import { updateStatusSettlement } from "actions/accounting/downPaymentOfOrder";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import {
  actionCreateSettlementOrder,
  actionDeleteSettlementOrder,
  actionsChangeFeeCategory,
  actionUpdateSettlementOfOrder,
  changeDataEditTableField,
  changeEditUnitPriceContractSettlement,
  createTamplate,
  getList,
  onKeyUpActionsField,
  refreshData,
  updateSplitFeeByContainer,
} from "actions/settlementOfOrderManagement";
import { Select } from "antd";
import { downloadExcel } from "commons/exportUtils";
import { numberOf } from "commons/MathUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  debounce,
  isNull,
  isNullOrEmpty,
  mapValueToFieldReport,
  renderHeaderReportPrint,
  renderSignPaymentSettlement,
  replaceWithCharacter,
} from "commons/utils";
import {
  checkValidateString,
  checkValidateVAT,
  checkValueField,
  fommatCurrency,
} from "commons/ValidateEditable";
import { minMaxNumber } from "commons/ValidateType";
import {
  BTN_SAVE_AND_CONTINUE,
  FEE_CATEGORY_OPTIONS,
  INTERNAL_SETTLEMENT_STATUS_IS_OPEN,
  SETTLEMENT_ORDER_CREATED,
  SETTLEMENT_ORDER_NOT_CREATED,
  TIME_SHOW_ALERT_MESS,
  WORKING_GROUP_CUS_ID,
  WORKING_PRIORITY_NORMAL_ID,
  WORKING_STATUS_NEW_ID,
  WORKING_TYPE_SETTLEMENT_ID,
} from "const/common";
import { iconCard, titleSpan } from "const/styleConstant";
import { dataImg } from "file/logo-image";
import _ from "lodash";
import moment from "moment";
import { ALL_FIELDS } from "Pages/WorkingManagement/constants";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { change } from "redux-form";
import { OverlayWrapper } from "views/ConditionalWrapper";
import CustomAlert from "views/CustomAlert";
import DeletePopConfirm from "views/DeletePopConfirm/DeletePopConfirm";

import {
  columnHeader,
  columnHeaderExcel,
  getTimeBill,
  styleExportFile,
  totalColumn,
} from "./columRenderFile";
import ConfirmForm from "./form/confirmForm";
import ConfirmMoveForm from "./form/confirmMove";
import MyForm from "./form/form";
import FormSplitFeeByContainer from "./form/formSplitFeeByContainer";

import "./style.css";

pdfMake.vfs = pdfFonts;
const MIN = 0.001;
const MAX = 100000;
const validator = minMaxNumber(MIN, MAX, "");

const columns = [
  {
    index: "no",
  },
  {
    index: "StandardFeeName",
  },
  {
    index: "ContSerialNo",
  },
  {
    index: "Unit",
  },
  {
    index: "ActualQuantity",
  },
  {
    index: "ActualUnitPrice",
  },
  // { index: 'Vat' },
  {
    index: "ActualTotalAmount",
  },
  {
    index: "BillNo",
  },
  {
    index: "TotalAmount1",
  },
  {
    index: "TotalAmountReturn1",
  },
  {
    index: "Note",
  },
];

const columnsKD = [
  {
    index: "no",
  },
  {
    index: "StandardFeeName",
  },
  {
    index: "ContSerialNo",
  },
  {
    index: "Unit",
  },
  {
    index: "ActualQuantity",
  },
  {
    index: "ActualUnitPrice",
  },
  {
    index: "ActualTotalAmount",
  },
  {
    index: "BillNo",
  },
  {
    index: "Note",
  },
];

const TITLE_EDIT_FORM = "Cập nhật thông tin quyết toán nội bộ";
const TITLE_CREATE_FORM = "Thêm mới thông tin quyết toán nội bộ";
const TYPE_CONTRACT = "contract";
const TYPE_NORMALS = "normals";

const CUSTOM_FEE_ID = 1;
const OTHER_FEE_ID = 7;

const SERVICE_FEE_GROUP_TYPE = 1;
const UPFRONT_PAYMENT_FEE_GROUP_TYPE = 2;

class SettlementOfOrderManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      isShowModal: false,
      modalStatus: "create",
      modalUD: [],
      isDisplayBtnChangeEdit: false,
      isUpdateSubmit: false,
      listDataSettlement: [],
      isShowModalConfirm: false,
      isDelete: true,
      styleRow: false,
      debitData: {},
      briefDebit: "",
      isShowSettlement: false,
      isShowSettlementConfirmModal: false,
      isShowModalMoveSelect: false,
      moveItemSelected: null,
      isShowModalSplitFeeByContainer: false,
      listCheckbox: [],
    };
    this.table = React.createRef();
  }

  componentDidMount() {
    this.props.getList(this?.props?.match?.params?.Id ?? 0);
    this.props.getDispatchContainers(this?.props?.match?.params?.Id ?? 0);
    this.props.getSettingInfoByGroupId(2);
    // const payload = {
    //   value: this.props.match?.params?.name ? this.props.match.params.name : ''
    // };
    this.props
      .searchOrderManagementOutputPerPage(this?.props?.match?.params?.Id ?? 0)
      .then((res) => {
        const debitData = res?.action?.payload?.data?.data ?? " ";
        const ConsignmentCode = debitData.ConsignmentCode
          ? `${debitData.ConsignmentCode} - `
          : "";
        const PortDeport = debitData.PortDeport?.Address
          ? `${debitData.PortDeport.Address} - `
          : "";
        const BillBookingNo = debitData.BillBookingNo
          ? `${debitData.BillBookingNo} - `
          : "";
        const ShippingLine = debitData.ShippingLine
          ? `${debitData.ShippingLine.ShippingLine} - `
          : "";
        const VesselNo = debitData.VesselNo ? `${debitData.VesselNo} - ` : "";
        //   const ContQuantity = debitData.ContQuantity ? `${debitData.ContQuantity} - ` : 0;
        const GoodsName = debitData.Good ? `${debitData.Good.GoodsName}  ` : "";
        const SupervisionCustomBranch = debitData.SupervisionCustomBranch
          ? `${debitData.SupervisionCustomBranch.Abbr} - `
          : "";
        const briefDebit = `${ConsignmentCode}${PortDeport}${SupervisionCustomBranch}${BillBookingNo}${ShippingLine}${VesselNo}${GoodsName}`;
        const result = briefDebit.slice(0, -2);
        const CustomsDeclarationDate = debitData.CustomsDeclarationDate ?? "";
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
            SysConsignmentGoodsType: debitData.SysConsignmentGoodsType ?? null,
            CustomsDeclarationDate: CustomsDeclarationDate,
            GoodsName: GoodsName,
          },
          briefDebit: result,
          CustomsDeclarationNo: debitData.CustomsDeclarationNo
            ? debitData.CustomsDeclarationNo.split(",")
            : [],
        });
        //   console.log('log', result, briefDebit, res);
      });
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.listDataSettlement !== nextProps.listDataSettlement) {
      this.setState({
        listDataSettlement: nextProps.listDataSettlement,
      });
      // if (this.props.isCloseModal) {
      //   this.handleCloseModal();
      // }
    }
    if (this.props.reload !== nextProps.reload) {
      this.props.getList(this?.props?.match?.params?.Id ?? 0);
      this.setState({ isDelete: true });
    }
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

  checkBriefDebitData = (dataItems) => {
    const printStyle = dataItems
      ? dataItems.find((element) => element.Name === "Pdf_Print_Style")
      : "";
    if (printStyle?.CurrentValue === "1") {
      return true;
    } else {
      return false;
    }
  };

  handleOpenModalSplitFeeByContainer(status, modalUD) {
    this.setState({
      isShowModalSplitFeeByContainer: true,
    });
  }

  handleCloseModalSplitFeeByContainer(status, modalUD) {
    this.setState({
      isShowModalSplitFeeByContainer: false,
    });
  }

  handleOpenModal(status, modalUD) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalUD: modalUD,
    });
  }

  handleOpenModalConfirm() {
    this.setState({
      isShowModalConfirm: !this.state.isShowModalConfirm,
      styleRow: true,
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false,
    });
  }

  handleCloseModalConfirm() {
    this.setState({
      isShowModalConfirm: false,
    });
  }

  toggleAlert = () => {
    this.setState({
      renderAlert: !this.state.renderAlert,
    });
  };

  mapValueDisplayDocument = (value, indexValue, i, arrData) => {
    switch (indexValue) {
      case "no":
        return i + 1;
      case "cnst":
        return "x";
      case "Unit":
        return value !== null ? value.Abbr : "";
      case "ActualUnitPrice":
        return fommatCurrency(value);
      case "ContSerialNo":
        return fommatCurrency(value);
      case "ActualTotalAmount":
        return fommatCurrency(
          arrData.ActualUnitPrice && arrData.ActualQuantity
            ? arrData.ActualUnitPrice * arrData.ActualQuantity
            : 0,
        );
      case "TotalAmount":
        return fommatCurrency(value);
      case "TotalAmount1":
        return fommatCurrency(value);
      case "SettlementDate":
        return value !== null ? value.slice(0, 10) : "";
      case "TotalAmountReturn1":
        return fommatCurrency(value);
      case "TotalAmountReturn":
        return fommatCurrency(
          parseInt(arrData.TotalAmount !== null ? arrData.TotalAmount : 0) -
            parseInt(
              arrData.ActualTotalAmount !== null
                ? arrData.ActualTotalAmount
                : 0,
            ),
        );
      default:
        return value;
    }
  };

  createTableDataDataSet(arr) {
    const fieldFomatCurrency = [
      "ActualUnitPrice",
      "ActualTotalAmount",
      "TotalAmount",
      "TotalAmountReturn",
    ];
    const fieldFomatStyle = ["BillNo"];
    const fieldAlignCenter = ["no", "Unit", "ActualQuantity"];
    const columnsForMapping =
      this.state?.debitData?.SysConsignmentGoodsType?.GoodTypeId === 2
        ? columns
        : columns;
    // const columnsForMapping = this.state?.debitData?.SysConsignmentGoodsType?.GoodTypeId === 2 ? columns : columnsKD;
    const newArr = arr.map((item) => {
      return {
        ...item,
        ContSerialNo: item?.ConsignmentContainers?.map(
          (item) => item?.ContSerialNo,
        ).join(", "),
        TotalAmount1: item.TotalAmount,
        TotalAmountReturn1: fommatCurrency(
          parseInt(item.TotalAmount !== null ? item.TotalAmount : 0) -
            parseInt(
              item.ActualTotalAmount !== null ? item.ActualTotalAmount : 0,
            ),
        ),
      };
    });
    return newArr.map((data, index) => {
      return columnsForMapping.map((column) => {
        return {
          text: this.mapValueDisplayDocument(
            data[column.index],
            column.index,
            index,
            data,
          ),
          style: fieldFomatCurrency.includes(column.index)
            ? "fomat_currency"
            : fieldAlignCenter.includes(column.index)
              ? "number_format"
              : "",
          italics: fieldFomatStyle.includes(column.index) ? true : false,
        };
      });
    });
  }

  createDocDefinition = () => {
    let listCustomsDeclarationNo = [];
    let CustomsDeclarationNo = this.state.CustomsDeclarationNo;
    let i = 0;
    let j = CustomsDeclarationNo.length;
    for (i = 0; i < j; i += 5) {
      listCustomsDeclarationNo.push(CustomsDeclarationNo.splice(0, 5));
    }

    const goodTypeId =
      this.state.debitData?.SysConsignmentGoodsType?.GoodTypeId;
    let { dataItems, extension } = this.props;
    let dataCustom = this.findItemArrayByType(
      SERVICE_FEE_GROUP_TYPE,
      this.props.listDataSettlement,
    );
    let dataBehaft = this.findItemArrayByType(
      UPFRONT_PAYMENT_FEE_GROUP_TYPE,
      this.props.listDataSettlement,
    );
    let totalCustomFee = this.renderTotalAmount(dataCustom, TYPE_NORMALS);
    let totalBehaftFee = this.renderTotalAmount(dataBehaft, TYPE_NORMALS);
    let totalPay = this.renderTotalPay(dataCustom, dataBehaft);
    const totalAllPayment = this.renderTotalPay1(dataCustom, dataBehaft);
    const totalAllRepayment = this.renderTotalPay2(dataCustom, dataBehaft);
    const arrCustom = this.createTableDataDataSet(dataCustom);
    const arrBehaft = this.createTableDataDataSet(dataBehaft);
    const billBookingNo =
      extension !== undefined &&
      extension !== null &&
      extension.BillBookingNo !== undefined &&
      extension.BillBookingNo !== null
        ? extension.BillBookingNo
        : "";
    const companyName = mapValueToFieldReport(dataItems, "Report_Company_Name");
    const header = goodTypeId === 2 ? columnHeader : columnHeader;
    const width =
      goodTypeId === 2
        ? [15, 50, 50, 20, 15, 50, 50, 50, 30, 40, 40, 30]
        : [15, 50, "*", 20, 15, "*", "*", "*", 30, 40, 40, 30];
    const nameUser =
      companyName === "CÔNG TY TNHH NAM TRANSPORT" ? "Nguyễn Thị Hồng Anh" : "";
    const position =
      companyName === "CÔNG TY TNHH NAM TRANSPORT" ? "Thương vụ" : "";

    const {
      statusSettlementOrder,
      isEditable,
      arrayMapValue,
      arrayType1,
      arrayTypeOther,
      totalAmount,
      VAT,
      totalAmountAndVat,
      totalPayment,
      totalRepayment,
      totalPayAndVAT,
    } = this.mapRender(SERVICE_FEE_GROUP_TYPE);
    const arrayMapValueUpFrontPayment = this.findItemArrayByType(
      UPFRONT_PAYMENT_FEE_GROUP_TYPE,
      this.props.listDataSettlement,
    );
    const vatUpFrontPayment = this.renderTotalVat(
      arrayMapValueUpFrontPayment,
      TYPE_NORMALS,
    );
    const listColumn = listCustomsDeclarationNo.map((item, index) => {
      return {
        columns: [
          {
            text: item.join(", "),
            alignment: "left",
            width: "100%",
            fontSize: 10,
          },
        ],
        columnGap: 10,
      };
    });
    const docDefinition = this.checkBriefDebitData(dataItems)
      ? {
          pageSize: "A4",
          //   pageOrientation: "landscape",
          content: [
            renderHeaderReportPrint(dataItems, dataImg),
            { text: "PHIẾU ĐỀ NGHỊ QUYẾT TOÁN", style: "header" },
            {
              columns: [
                [
                  {
                    text: "Kính gửi : Ban Giám Đốc",
                    style: "",
                    bold: true,
                    fontSize: 10,
                  },
                  {
                    text: `Tên tôi là : ${nameUser}`,
                    fontSize: 10,
                    style: "",
                  },
                  {
                    text: `Bộ phận : ${position}`,
                    fontSize: 10,
                    style: "",
                    margin: [0, 0, 0, 15],
                  },
                  //      alignment: "left",
                  //   width: "50%",
                  //   fontSize: 10,
                ],
              ],
              // optional space between columns
              columnGap: 10,
            },
            {
              columns: [
                {
                  text:
                    "Tên khách hàng: " +
                    `${this.state.debitData.mess ? this.state.debitData.mess : ""}`.toUpperCase(),
                  alignment: "left",
                  width: "100%",
                  fontSize: 10,
                  bold: true,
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
                    "Tên hàng: " +
                    `${this.state.debitData.GoodsName ? this.state.debitData.GoodsName : ""}`,
                  alignment: "left",
                  width: "50%",
                  fontSize: 10,
                },
                {
                  text:
                    "Số lượng cont: " +
                    `${this.state.debitData.TruckingTypeId === 2 ? this.state.debitData.ContQuantity : 0}`,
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
                    "Ngày làm tờ khai: " +
                    `${this.state.debitData.CustomsDeclarationDate ? this.state.debitData.CustomsDeclarationDate : ""}`,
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
              style: "tableExample",
              fontSize: 8,
              table: {
                widths: width,
                body: [
                  header,
                  // feeRow("I", "Phí dịch vụ"),
                  ...arrCustom,
                  totalColumn(
                    "I",
                    "Tổng cộng chi phí dịch vụ",
                    fommatCurrency(totalCustomFee),
                    "",
                    "",
                    goodTypeId,
                  ),
                  // totalColumn('', 'Tổng Vat', fommatCurrency(+VAT?.toFixed()), '', '', goodTypeId),
                  //   feeRow("II", "Phí chi hộ trả hộ"),
                  ...arrBehaft,
                  totalColumn(
                    "II",
                    "Tổng cộng chi phí trả hộ",
                    fommatCurrency(totalBehaftFee),
                    "",
                    "",
                    goodTypeId,
                  ),
                  // totalColumn('', 'Tổng Vat', fommatCurrency(+vatUpFrontPayment?.toFixed()), '', '', goodTypeId),
                  totalColumn(
                    "III",
                    "Tổng cộng chi phí đã thanh toán",
                    fommatCurrency(totalPay),
                    fommatCurrency(totalAllPayment),
                    fommatCurrency(totalAllRepayment),
                    goodTypeId,
                  ),
                  // totalColumn(
                  //   '',
                  //   'Tổng cộng sau Vat (I+II)',
                  //   fommatCurrency(+totalPayAndVAT.toFixed()),
                  //   '',
                  //   '',
                  //   goodTypeId
                  // )
                  //   totalColumn('V', 'Chênh lệch', ''),
                  //   totalColumn('', 'Quyết toán', '')
                ],
              },
            },
            {
              text: `Ngày ${getTimeBill().date} tháng ${getTimeBill().month} năm ${getTimeBill().year}`,
              style: "author",
            },
            // { text: "Người lập phiếu", style: "author" },
            renderSignPaymentSettlement(),
          ],
          styles: styleExportFile,
          defaultStyle: {
            // alignment: 'justify'
          },
        }
      : {
          pageSize: "A4",
          //   pageOrientation: "landscape",
          content: [
            renderHeaderReportPrint(dataItems, dataImg),
            { text: "PHIẾU ĐỀ NGHỊ QUYẾT TOÁN", style: "header" },
            {
              columns: [
                [
                  {
                    text: "Kính gửi : Ban Giám Đốc",
                    style: "",
                    bold: true,
                    fontSize: 10,
                  },
                  {
                    text: `Tên tôi là : ${nameUser}`,
                    fontSize: 10,
                    style: "",
                  },
                  {
                    text: `Bộ phận : ${position}`,
                    fontSize: 10,
                    style: "",
                    margin: [0, 0, 0, 15],
                  },
                  //      alignment: "left",
                  //   width: "50%",
                  //   fontSize: 10,
                ],
              ],
              // optional space between columns
              columnGap: 10,
            },
            {
              columns: [
                {
                  text: this.state.briefDebit,
                  alignment: "left",
                  width: "100%",
                  fontSize: 10,
                },
              ],
              columnGap: 10,
            },
            [...listColumn],
            {
              style: "tableExample",
              fontSize: 8,
              table: {
                widths: width,
                body: [
                  header,
                  // feeRow("I", "Phí định mức hải quan"),
                  ...arrCustom,
                  totalColumn(
                    "I",
                    "Tổng cộng chi phí định mức",
                    fommatCurrency(totalCustomFee),
                    "",
                    "",
                    goodTypeId,
                  ),
                  totalColumn(
                    "",
                    "Tổng Vat",
                    fommatCurrency(+VAT?.toFixed()) || 0,
                    "",
                    "",
                    goodTypeId,
                  ),
                  //   feeRow("II", "Phí chi hộ trả hộ"),
                  ...arrBehaft,
                  totalColumn(
                    "II",
                    "Tổng cộng chi phí trả hộ",
                    fommatCurrency(totalBehaftFee),
                    "",
                    "",
                    goodTypeId,
                  ),
                  totalColumn(
                    "",
                    "Tổng Vat",
                    fommatCurrency(+vatUpFrontPayment?.toFixed()) || 0,
                    "",
                    "",
                    goodTypeId,
                  ),
                  totalColumn(
                    "III",
                    "Tổng cộng chi phí đã thanh toán",
                    fommatCurrency(totalPay),
                    fommatCurrency(totalAllPayment),
                    fommatCurrency(totalAllRepayment),
                    goodTypeId,
                  ),
                  totalColumn(
                    "",
                    "Tổng cộng sau Vat (I+II)",
                    fommatCurrency(+totalPayAndVAT.toFixed()),
                    "",
                    "",
                    goodTypeId,
                  ),
                  //   totalColumn('IV', 'Tạm ứng', ''),
                  //   totalColumn('V', 'Chênh lệch', ''),
                  //   totalColumn('', 'Quyết toán', '')
                ],
              },
            },
            {
              text: `Ngày ${getTimeBill().date} tháng ${getTimeBill().month} năm ${getTimeBill().year}`,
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
  };

  onClickDownloadPdf = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Quyết toán nội bộ lô hàng ${replaceWithCharacter(this.props?.match?.params?.name)}.pdf`,
      );
  };

  onClickPrintPdf() {
    const docDefinition = this.createDocDefinition();
    pdfMake.createPdf(docDefinition).print();
  }

  handleChange = debounce((id, fieldName, evt, item, type) => {
    let value =
      fieldName !== "CheckSettlement" ? evt.target.value : evt.target.checked;
    let error =
      fieldName !== "CheckSettlement"
        ? this.handleValidate(value, fieldName)
        : undefined;
    const acceptDecimal = fieldName === "ActualQuantity";
    if (type === TYPE_NORMALS) {
      this.props.changeDataEditTableField(
        id,
        fieldName,
        value,
        error,
        item.ConditionQuantityWeightId,
        acceptDecimal,
      );
    } else {
      this.props.changeEditUnitPriceContractSettlement(
        id,
        fieldName,
        value,
        error,
        item.ConditionQuantityWeightId,
        acceptDecimal,
      );
    }
    if (this.state.isDisplayBtnChangeEdit) {
      return;
    } else {
      this.setState({ isDisplayBtnChangeEdit: true, isDelete: false });
    }
  }, 400);

  onKeyUpField = debounce((id, fieldName, event) => {
    let isForcusTotal = fieldName === "ActualTotalAmount" ? true : false;
    this.props.onKeyUpActionsField(id, isForcusTotal);
  }, 400);

  handelOnPress = (event, index, type) => {
    if (event.keyCode === 13) {
      document.getElementById(`quality${index}${type}`).blur();
      document.getElementById(`actual-unit${index}${type}`).blur();
      document.getElementById(`actual-unit-contract${index}${type}`).blur();
    } else if (event.keyCode === 188 || event.keyCode === 190) {
      event.preventDefault();
    }
  };

  handleValidate = (value, fieldName) => {
    switch (fieldName) {
      //   case "ActualTotalAmount":
      //     return checkValueField(value, 12);
      case "ActualUnitPrice":
        return checkValueField(value, 12, true);
      case "ActualQuantity":
        return validator(value);
      case "BillNo":
        return checkValidateString(value, 100, false);
      case "Vat":
        return checkValidateVAT(value, 100);
      default:
        return;
    }
  };

  findItemArrayByType = (type, array) => {
    let list = _.filter(array, function (item) {
      if (type === 1) {
        return (
          item.FeeCategoryId === CUSTOM_FEE_ID ||
          item.FeeCategoryId === OTHER_FEE_ID
        );
      } else {
        return (
          item.FeeCategoryId !== CUSTOM_FEE_ID &&
          item.FeeCategoryId !== OTHER_FEE_ID
        );
      }
    });
    return this.filterFeeWithUnitPriceEmpty(list);
  };

  //TODO: Chinhnv 2021/09/24 check not display fee with unit price =0
  filterFeeWithUnitPriceEmpty(fees) {
    if (isNullOrEmpty(fees)) return [];
    const results = fees.filter((el) => {
      return el.ActualUnitPrice;
    });
    return results;
  }

  total = (accumulator, currentValue) => {
    return parseInt(accumulator) + parseInt(currentValue);
  };

  renderTotalAmount = (array, type) => {
    if (array.length === 0) {
      return 0;
    } else {
      // let result = array.map((el) => (el.ActualTotalAmount !== null ? el.ActualTotalAmount : 0));
      // let resultContract = array.map((el) => (el.ContractTotalAmount !== null ? el.ContractTotalAmount : 0));
      let result = array.map((el) =>
        el.ActualUnitPrice && el.ActualQuantity
          ? el.ActualUnitPrice * el.ActualQuantity
          : 0,
      );
      let resultContract = array.map((el) =>
        el.ContractUnitPrice && el.ActualQuantity
          ? el.ContractUnitPrice * el.ActualQuantity
          : 0,
      );
      let total =
        type === TYPE_NORMALS
          ? result.reduce(this.total)
          : resultContract.reduce(this.total);
      return total;
    }
  };

  renderTotalVat = (array, type) => {
    if (array && array.length === 0) {
      return 0;
    } else {
      const total = array.reduce((prev, next) => {
        return (prev += (next.UnitPrice * next.Quantity * next.Vat || 0) / 100);
      }, 0);
      return total;
    }
  };

  renderTotalPayment = (array, type) => {
    if (array.length === 0) {
      return 0;
    } else {
      let result = array.map((el) =>
        el.TotalAmount !== null ? el.TotalAmount : 0,
      );
      let total = result.reduce(this.total);
      return total;
    }
  };

  renderTotalRepayment = (array, type) => {
    if (array.length === 0) {
      return 0;
    } else {
      let result = array.map(
        (el) =>
          parseInt(el.TotalAmount ? el.TotalAmount : 0) -
          parseInt(
            (el.ActualUnitPrice ? el.ActualUnitPrice : 0) *
              (el.ActualQuantity ? el.ActualQuantity : 0),
          ),
      );
      let total = result.reduce(this.total);
      return total;
    }
  };

  renderTotalPay = (arr1, arr2) => {
    let total1 = this.renderTotalAmount(arr1, TYPE_NORMALS);
    let total2 = this.renderTotalAmount(arr2, TYPE_NORMALS);
    let total = parseInt(total1) + parseInt(total2);
    return total;
  };

  getTotalPayAndVat = (arr1, arr2, totalPay) => {
    const newArr = [...arr1, ...arr2];
    const vat = this.renderTotalVat(newArr);
    const totalAndVat = vat + totalPay;
    return totalAndVat;
  };

  renderTotalPay1 = (arr1, arr2) => {
    let total1 = this.renderTotalPayment(arr1, TYPE_NORMALS);
    let total2 = this.renderTotalPayment(arr2, TYPE_NORMALS);
    let total = parseInt(total1) + parseInt(total2);
    return total;
  };

  renderTotalPay2 = (arr1, arr2) => {
    let total1 = this.renderTotalRepayment(arr1, TYPE_NORMALS);
    let total2 = this.renderTotalRepayment(arr2, TYPE_NORMALS);
    let total = parseInt(total1) + parseInt(total2);
    return total;
  };

  renderTotalPayContract = (arr1, arr2) => {
    let total1 = this.renderTotalAmount(arr1, TYPE_CONTRACT);
    let total2 = this.renderTotalAmount(arr2, TYPE_CONTRACT);
    let total = parseInt(total1) + parseInt(total2);
    return total;
  };

  onCreateTemplate = () => {
    this.props.createTamplate(this?.props?.match?.params?.Id ?? 0);
    // this.handleCloseModalConfirm();
  };

  onClickDelete = (id) => {
    this.props.actionDeleteSettlementOrder(id);
  };

  onHandleSubmitUpdate = () => {
    let id = this?.props?.match?.params?.Id ?? 0;
    let data = _.filter(this.props.listDataSettlement, function (item) {
      return item.isChange === true;
    });
    data = data.map((item, i) => {
      const contractTotalAmountIsEmpty = !item.ContractTotalAmount;
      const contractUnitPriceIsEmpty = !item.ContractUnitPrice;
      const contractUnitPrice = contractUnitPriceIsEmpty
        ? item.ActualUnitPrice
        : item.ContractUnitPrice;
      return {
        ...item,
        SettlementDate: item.SettlementDate ? item.SettlementDate : null,
        Status: item.Status === true ? 1 : 2,
        InternalSettlementStatus:
          item.InternalSettlementStatus === true ? 1 : 2,
        ContractUnitPrice: parseInt(contractUnitPrice),
        ContractTotalAmount: contractTotalAmountIsEmpty
          ? parseInt(contractUnitPrice) * parseInt(item.ActualQuantity)
          : item.ContractTotalAmount,
        ActualQuantity: item.ActualQuantity ? +item.ActualQuantity : 0,
      };
    });
    // console.log('submit data', data);
    this.props.actionUpdateSettlementOfOrder(id, data).then((res) => {
      this.props.getList(this?.props?.match?.params?.Id ?? 0);
    });
  };

  onHandleSubmit(payload, type) {
    const { modalStatus } = this.state;
    const feeCategoryId = getValue(payload?.FeeCategoryId);
    const isSendFeeItem = [
      FEE_CATEGORY_OPTIONS.SETTLEMET_OF_ORDER.PK,
      FEE_CATEGORY_OPTIONS.SETTLEMET_OF_ORDER.DV,
    ].includes(feeCategoryId);
    const isSendFeeCategoryItem = [
      FEE_CATEGORY_OPTIONS.SETTLEMET_OF_ORDER.CTH,
      FEE_CATEGORY_OPTIONS.SETTLEMET_OF_ORDER.DV,
      FEE_CATEGORY_OPTIONS.SETTLEMET_OF_ORDER.QH,
    ].includes(feeCategoryId);

    const unitPrice =
      payload.ActualUnitPrice !== undefined && payload.ActualUnitPrice !== null
        ? (payload.ActualUnitPrice + "").replaceAll(/,/g, "")
        : null;

    const feeCategoryInSelectFee = payload?.FeeCategory?.FeeCategoryId ?? null;
    if (modalStatus === "create") {
      const payloadAdd = {
        ...payload,
        UnitId: payload.UnitId !== null ? parseInt(payload.UnitId) : null,
        FeeCategoryId: !isSendFeeItem ? feeCategoryInSelectFee : feeCategoryId,
        ActualQuantity:
          payload.ActualQuantity !== null ? +payload.ActualQuantity : null,
        ActualUnitPrice:
          payload.ActualUnitPrice !== null ? parseInt(unitPrice) : null,
        ContractUnitPrice:
          payload.ActualUnitPrice !== null ? parseInt(unitPrice) : null,
        Vat: payload.Vat !== null ? parseInt(payload.Vat) : null,
        // TotalAmount:
        //   payload.TotalAmount !== null ? parseInt(payload.TotalAmount) : null,
        StandardFeeId: isSendFeeCategoryItem
          ? getValue(payload?.FeeCategory)
          : null,
        StandardFeeName: isSendFeeCategoryItem
          ? payload?.FeeCategory?.label
          : null,
        FeeName: isSendFeeItem ? payload.FeeName : null,
        Abbr: isSendFeeItem ? payload?.FeeCategory?.note : null,
        ConsignmentContainerId: payload.ConsignmentContainerId?.value ?? null,
        Containers: payload?.ConsignmentContainerId?.map((item) => ({
          Id: getValue(item),
        })),
      };

      this.props
        .actionCreateSettlementOrder(
          this?.props?.match?.params?.Id ?? 0,
          payloadAdd,
        )
        .then((res) => {
          if (type === BTN_SAVE_AND_CONTINUE) {
            this.props.change("addSettlementOrder", "ActualQuantity", null);
            this.props.change("addSettlementOrder", "ActualUnitPrice", null);
          } else {
            this.handleCloseModal();
          }
        });
    }
  }

  exportExel = () => {
    downloadExcel(
      `dataTableV2`,
      `Thông tin quyết toán lô hàng ${replaceWithCharacter(this.props?.match?.params?.name ?? "file")}.xlsx`,
      "Data",
      //   this.props.columns,
      columnHeaderExcel,
      `THÔNG TIN QUYẾT TOÁN LÔ HÀNG ${replaceWithCharacter(this.props?.match?.params?.name ?? "file")}`,
      this.props.dataItems,
      true,
      this.state.debitData,
      this.state.debitData.mess,
    );
  };

  renderExportFile() {
    const listDataSettlement = this.props.listDataSettlement;
    const billBookingNo = listDataSettlement?.[0]?.BillBookingNo;

    return (
      <div>
        <Row>
          <Col md="8" xs="8">
            <span className={titleSpan}>
              Quyết toán lô hàng{" "}
              {replaceWithCharacter(this?.props?.match?.params?.name ?? "")}
              {billBookingNo ? `, Số vận đơn ${billBookingNo}` : ""}
            </span>
          </Col>
          <Col md="4" xs="4">
            <div className="d-flex" style={{ float: "right" }}>
              {this.props.listDataSettlement !== null &&
              this.props.listDataSettlement.length > 0 ? (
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
                  <Button color="secondary" className="btn" disabled>
                    <i
                      className="fa fa-file-excel"
                      aria-hidden="true"
                      style={{ color: "green" }}
                    ></i>{" "}
                    Excel
                  </Button>
                  <Button className="btn" disabled>
                    <i className="fa fa-file-pdf" style={{ color: "red" }}></i>{" "}
                    Pdf
                  </Button>
                  <Button className="btn" disabled>
                    <i className="fa fa-print"></i>
                    In
                  </Button>
                </React.Fragment>
              )}
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  refreshData() {
    this.props.refreshData(this?.props?.match?.params?.Id ?? 0);
  }

  onHandleSubmitSettlement = (payload) => {
    const { modalStatus } = this.state;
    const { consignment } = this.props;
    let consignmentId = consignment?.Id;
    let statusId =
      payload.statusId !== null ? parseInt(payload.statusId) : null;
    this.setState({
      dataSubmit: {
        statusId: statusId,
        consignmentId: consignmentId,
        modalStatus: modalStatus,
      },
    });
    if (statusId === 3) {
      this.handleOpenSettlementConfirmModal();
    } else {
      this.props.updateStatusSettlement(consignmentId, statusId).then((res) => {
        this.handleCloseSettlement();
        // const payload = {
        //   value: this.props.match?.params?.name ? this.props.match.params.name : ''
        // };
        this.props.searchOrderManagementOutputPerPage(
          this?.props?.match?.params?.Id ?? 0,
        );
        this.props.getList(this?.props?.match?.params?.Id ?? 0);
      });
    }
  };

  onClickEdit(item, status) {
    this.setState({
      modalData: item,
      isShowSettlement: true,
      modalStatus: status,
    });
  }

  handleApproval = async () => {
    let formData = new FormData();
    const name = replaceWithCharacter(this.props.match.params.name);
    let fileBlob = null;
    const docDefinition = await this.createDocDefinition();
    const pdfDocGenerator = pdfMake.createPdf(docDefinition);
    const wait = (pdfData) =>
      new Promise((resolve) => {
        pdfData.getBlob((blob) => {
          fileBlob = blob;
          resolve();
        });
      });
    await wait(pdfDocGenerator);
    const payload = {
      Subject: "Quyết toán lô hàng " + name,
      WorkingTypeId: WORKING_TYPE_SETTLEMENT_ID,
      WorkGroupId: WORKING_GROUP_CUS_ID,
      WorkingStatusId: WORKING_STATUS_NEW_ID,
      WorkingPriorityId: WORKING_PRIORITY_NORMAL_ID,
      StartDate: moment().format("YYYY-MM-DD"),
      DueDate: moment().format("YYYY-MM-DD"),
      // files: [fileBlob]
    };
    formData.append("files", fileBlob, `${payload.Subject}.pdf`);
    await ALL_FIELDS.forEach((field) => {
      if (payload[field]) {
        formData.append(field, payload[field]);
      }
    });

    this.props
      .createWorking(formData)
      .then(() => {
        toast.info("Tạo dữ liệu thành công", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      })
      .catch(() => {
        toast.error("Tạo dữ liệu thất bại", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  };

  renderSearchAddForm() {
    let { statusSettlementOrder } = this.props;
    const status = 1;
    const item = this.props?.consignment;
    return (
      <Row>
        <Col md="2"></Col>
        <Col md="10" className="float-right">
          <Button
            disabled={this.state.listCheckbox.length === 0}
            className="float-right"
            color="success"
            onClick={() => this.handleOpenModalSplitFeeByContainer()}
          >
            <i className="fa fa-plus" /> Chọn số cont
          </Button>
          <Button
            className="float-right"
            color="success"
            onClick={() => this.refreshData()}
            disabled={
              this.props.listDataSettlement !== null &&
              this.props.listDataSettlement.length > 0 &&
              statusSettlementOrder.InternalSettlementStatusId ===
                INTERNAL_SETTLEMENT_STATUS_IS_OPEN
                ? false
                : true
            }
          >
            <i className="fa fa-refresh" /> Cập nhật DL
          </Button>
          {statusSettlementOrder.IsCreatedInternalSettlement ===
            SETTLEMENT_ORDER_CREATED &&
          statusSettlementOrder.InternalSettlementStatusId ===
            INTERNAL_SETTLEMENT_STATUS_IS_OPEN ? (
            <Button
              className="float-right"
              color="success"
              onClick={() => this.handleOpenModal("create")}
            >
              <i className="fa fa-plus" /> Thêm mới
            </Button>
          ) : (
            <Button className="float-right" color="success" disabled>
              <i className="fa fa-plus" /> Thêm mới
            </Button>
          )}
          {this.state.isDisplayBtnChangeEdit ? (
            this.props.isUpdateSubmit ? (
              // &&
              // statusSettlementOrder.InternalSettlementStatusId === INTERNAL_SETTLEMENT_STATUS_IS_OPEN
              <Button
                type="button"
                color="success"
                className="float-right"
                onClick={this.onHandleSubmitUpdate}
              >
                <i className="fa fa-save" /> Lưu
              </Button>
            ) : (
              <Button
                type="button"
                color="success"
                className=" float-right"
                disabled
              >
                <i className="fa fa-save" /> Lưu
              </Button>
            )
          ) : null}
          {statusSettlementOrder.IsCreatedInternalSettlement ===
            SETTLEMENT_ORDER_NOT_CREATED &&
          statusSettlementOrder.InternalSettlementStatusId ===
            INTERNAL_SETTLEMENT_STATUS_IS_OPEN ? (
            <Button
              className="float-right"
              color="success"
              onClick={() => this.onCreateTemplate()}
            >
              <i className="fa fa-plus-square" /> Tạo QTNB
            </Button>
          ) : (
            <Button className="float-right" color="success" disabled>
              <i className="fa fa-plus-square" /> Tạo QTNB
            </Button>
          )}
          <Button
            className="float-right"
            color="success"
            onClick={() => this.handleApproval()}
            // disabled={internalSettlementIsClose}
          >
            <i className="fa fa-plus" /> Đề xuất
          </Button>
          <Button
            className="float-right"
            color={"success"}
            onClick={() => this.onClickEdit(item, "settlement")}
          >
            <i
              className={
                item?.InternalSettlementStatusId === 2
                  ? "fa fa-unlock"
                  : "fa fa-lock"
              }
            />
            {item?.InternalSettlementStatusId === 2 ? "Mở QT" : "Đóng QT"}
          </Button>
        </Col>
      </Row>
    );
  }

  handleCloseSettlement = () => {
    this.setState({ isShowSettlement: false });
  };

  handleOpenSettlement = () => {
    this.setState({ isShowSettlement: !this.state.isShowSettlement });
  };

  renderHeaderTable() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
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
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalUD}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload, type) =>
                      this.onHandleSubmit(payload, type)
                    }
                    consignmentId={this?.props?.match?.params?.Id}
                  />
                </ModalBody>
              </Modal>
            </Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowSettlement}
                toggle={() => this.handleOpenSettlement()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenSettlement()}>
                  Cập nhật trạng thái quyết toán nội bộ
                </ModalHeader>
                <ModalBody>
                  {this.renderSettlementConfirmModal()}
                  <ConfirmForm
                    defaultValue={this.state.modalData}
                    handleCloseModal={() => this.handleCloseSettlement()}
                    onHandleSubmit={(payload) =>
                      this.onHandleSubmitSettlement(payload)
                    }
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  handleSubmitUpdateSplitFeeByContainer = (
    value,
    listCheckbox = this.state.listCheckbox,
    isNoMutiple,
  ) => {
    const payload = {
      advanceOnConsignments: listCheckbox?.map((Id) => ({ Id: Id })),
      Containers: isNoMutiple
        ? value?.map((Id) => ({ Id: Id }))
        : value?.ConsignmentContainerId?.map((item) => ({
            Id: getValue(item),
          })),
    };
    this.props
      .updateSplitFeeByContainer(payload)
      .then((res) => {
        this.props.getList(this?.props?.match?.params?.Id ?? 0);
        this.handleCloseModalSplitFeeByContainer();
        this.setState({ listCheckbox: [] });
        toast.info("Cập nhật số cont thành công", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      })
      .catch((err) => {
        toast.error("Cập nhật số cont thất bại", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  };

  renderModalSplitFeeByContainer() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModalSplitFeeByContainer}
                toggle={() => this.handleCloseModalSplitFeeByContainer()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader
                  toggle={() => this.handleCloseModalSplitFeeByContainer()}
                >
                  Chọn số cont
                </ModalHeader>
                <ModalBody>
                  <FormSplitFeeByContainer
                    Id={this?.props?.match?.params?.Id}
                    handleSubmitUpdateSplitFeeByContainer={
                      this.handleSubmitUpdateSplitFeeByContainer
                    }
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderModalSplitFeeByContaine() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModalConfirm}
                toggle={() => this.handleOpenModalConfirm()}
              >
                <ModalHeader toggle={() => this.handleOpenModalConfirm()}>
                  Xác nhận tạo quyết toán nội bộ
                </ModalHeader>
                <ModalBody>
                  Bạn sẽ không chỉnh sửa được nội dung tạm ứng lô hàng{" "}
                  {replaceWithCharacter(this.props?.match?.params?.name ?? "")}.
                  Bạn chắc chắn ?
                </ModalBody>
                <ModalFooter>
                  <Button color="success" onClick={this.onCreateTemplate}>
                    Xác nhận
                  </Button>{" "}
                  <Button
                    color="secondary"
                    onClick={() => this.handleCloseModalConfirm()}
                  >
                    Đóng
                  </Button>
                </ModalFooter>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderModalMove() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModalMoveSelect}
                toggle={() => this.handelToogleMoveModal()}
              >
                <ModalHeader>Lựa chọn nhóm phí</ModalHeader>
                <ModalBody>
                  <ConfirmMoveForm
                    onHandleSubmit={this.handelSubmitMoveActions}
                    handleCloseModal={this.handelCloseMoveModal}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  handleOpenSettlementConfirmModal() {
    this.setState({
      isShowSettlementConfirmModal: !this.state.isShowSettlementConfirmModal,
    });
  }

  handleCloseSettlementConfirmModal() {
    this.setState({
      isShowSettlementConfirmModal: false,
    });
  }
  onConfirm = () => {
    const { consignment } = this.props;
    let consignmentId = consignment?.Id;
    //Đóng qtnb
    this.props.updateStatusSettlement(consignmentId, 3).then((res) => {
      this.handleCloseSettlementConfirmModal();
      this.handleCloseSettlement();
      //   const payload = {
      //     value: this.props.match?.params?.name ? this.props.match.params.name : ''
      //   };
      this.props.searchOrderManagementOutputPerPage(
        this?.props?.match?.params?.Id ?? 0,
      );
      this.props.getList(this?.props?.match?.params?.Id ?? 0);
    });
  };
  renderSettlementConfirmModal() {
    return (
      <Modal
        backdrop="static"
        isOpen={this.state.isShowSettlementConfirmModal}
        toggle={() => this.handleOpenSettlementConfirmModal()}
      >
        <ModalHeader toggle={() => this.handleOpenSettlementConfirmModal()}>
          Xác nhận đóng quyết toán nội bộ
        </ModalHeader>
        <ModalBody>
          Bạn sẽ không chỉnh sửa được nội dung tạm ứng lô hàng. Bạn chắc chắn ?
        </ModalBody>
        <ModalFooter>
          <Button color="success" onClick={this.onConfirm}>
            Xác nhận
          </Button>{" "}
          <Button
            color="secondary"
            onClick={() => this.handleCloseSettlementConfirmModal()}
          >
            Đóng
          </Button>
        </ModalFooter>
      </Modal>
    );
  }

  onClickMove = (item) => {
    this.setState({ isShowModalMoveSelect: true, moveItemSelected: item });
  };

  handelCloseMoveModal = () => {
    this.setState({ isShowModalMoveSelect: false, moveItemSelected: null });
  };

  handelToogleMoveModal = () => {
    this.setState({
      isShowModalMoveSelect: !this.state.isShowModalMoveSelect,
      moveItemSelected: null,
    });
  };

  handelSubmitMoveActions = (payload) => {
    const { moveItemSelected } = this.state;
    const { FeeCategoryId } = payload;
    if (!isNull(moveItemSelected.Id)) {
      this.props
        .actionsChangeFeeCategory(moveItemSelected.Id, getValue(FeeCategoryId))
        .then(() => {
          this.props.getList(this?.props?.match?.params?.Id ?? 0);
          this.handelCloseMoveModal();
        });
    }
  };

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
  mapRender(type, array = this.props.listDataSettlement) {
    let { statusSettlementOrder } = this.props;
    let isEditable =
      statusSettlementOrder.InternalSettlementStatusId ===
      INTERNAL_SETTLEMENT_STATUS_IS_OPEN;
    let arrayMapValue = this.findItemArrayByType(type, array);
    let arrayType1 = this.findItemArrayByType(SERVICE_FEE_GROUP_TYPE, array);
    let arrayTypeOther = this.findItemArrayByType(
      UPFRONT_PAYMENT_FEE_GROUP_TYPE,
      array,
    );
    let totalAmount = this.renderTotalAmount(arrayMapValue, TYPE_NORMALS);
    let VAT = this.renderTotalVat(arrayMapValue, TYPE_NORMALS);
    const totalAmountAndVat = totalAmount + VAT;
    // let totalAmountContract = this.renderTotalAmount(arrayMapValue, TYPE_CONTRACT);
    const totalPayment = this.renderTotalPayment(arrayMapValue);
    const totalRepayment = this.renderTotalRepayment(arrayMapValue);

    let totalPay = this.renderTotalPay(arrayType1, arrayTypeOther);
    const totalPayAndVAT = this.getTotalPayAndVat(
      arrayType1,
      arrayTypeOther,
      totalPay,
    );
    const totalAllPayment = this.renderTotalPay1(
      arrayType1,
      arrayTypeOther,
      totalPay,
    );
    const totalAllRepayment = this.renderTotalPay2(arrayType1, arrayTypeOther);
    return {
      statusSettlementOrder,
      isEditable,
      arrayMapValue,
      arrayType1,
      arrayTypeOther,
      totalAmount,
      VAT,
      totalAmountAndVat,
      totalPayment,
      totalRepayment,
      totalPay,
      totalPayAndVAT,
      totalAllPayment,
      totalAllRepayment,
    };
  }

  renderTableMapValue = (type, array) => {
    // let { statusSettlementOrder } = this.props;
    // let isEditable = statusSettlementOrder.InternalSettlementStatusId === INTERNAL_SETTLEMENT_STATUS_IS_OPEN;
    // let arrayMapValue = this.findItemArrayByType(type, array);
    // let arrayType1 = this.findItemArrayByType(SERVICE_FEE_GROUP_TYPE, array);
    // let arrayTypeOther = this.findItemArrayByType(UPFRONT_PAYMENT_FEE_GROUP_TYPE, array);
    // let totalAmount = this.renderTotalAmount(arrayMapValue, TYPE_NORMALS);
    // let VAT = this.renderTotalVat(arrayMapValue, TYPE_NORMALS);
    // const totalAmountAndVat = totalAmount + VAT;
    // // let totalAmountContract = this.renderTotalAmount(arrayMapValue, TYPE_CONTRACT);
    // const totalPayment = this.renderTotalPayment(arrayMapValue);
    // const totalRepayment = this.renderTotalRepayment(arrayMapValue);

    // let totalPay = this.renderTotalPay(arrayType1, arrayTypeOther);
    // const totalPayAndVAT = this.getTotalPayAndVat(arrayType1, arrayTypeOther, totalPay);
    // const totalAllPayment = this.renderTotalPay1(arrayType1, arrayTypeOther, totalPay);
    // const totalAllRepayment = this.renderTotalPay2(arrayType1, arrayTypeOther);
    // // let totalPayContract = this.renderTotalPayContract(arrayType1, arrayTypeOther);
    const {
      statusSettlementOrder,
      isEditable,
      arrayMapValue,
      arrayType1,
      arrayTypeOther,
      totalAmount,
      VAT,
      totalAmountAndVat,

      totalPayment,
      totalRepayment,
      totalPay,
      totalPayAndVAT,
      totalAllPayment,
      totalAllRepayment,
    } = this.mapRender(type, array);
    return (
      <React.Fragment>
        {arrayMapValue.length > 0
          ? arrayMapValue.map((el, i) => {
              const isNotPayment = el.CheckSettlement === false;
              return (
                <React.Fragment key={i}>
                  <tr
                    key={i}
                    className={`text-center td-item ${
                      el.InternalSettlementStatus === true &&
                      this.state.styleRow === false &&
                      isEditable
                        ? "payment-added"
                        : ""
                    }`}
                  >
                    <td>{i + 1}</td>
                    <td className="text-left">{el.StandardFeeName}</td>
                    <td className="text-left">
                      {" "}
                      {/* <Tooltip title={el?.ConsignmentContainer?.ContSerialNo}>
                        {el?.ConsignmentContainer?.ContSerialNo ?? ''}
                      </Tooltip> */}
                      <Select
                        mode="multiple"
                        showArrow
                        maxTagCount={1}
                        value={el.ConsignmentContainers?.map(
                          (item) => item?.Id,
                        )}
                        onChange={(value) => {
                          this.handleSubmitUpdateSplitFeeByContainer(
                            value,
                            [el.Id],
                            true,
                          );
                        }}
                        style={{
                          width: "100%",
                        }}
                        options={this.props.customsCleanrances}
                      />
                    </td>
                    <td>{el.Unit ? el.Unit.Abbr : ""}</td>
                    <td>x</td>
                    {/*<td>{el.ActualQuantity}</td>*/}
                    <td>
                      <ContentEditable
                        id={`quality${i}${type}`}
                        className={
                          isEditable && isNotPayment ? "edit-content" : ""
                        }
                        html={
                          el.ActualQuantity ? el.ActualQuantity.toString() : "0"
                        }
                        disabled={
                          !isEditable || !isNotPayment
                          // && el.FromInternalSettlement === true
                          //   ? false

                          //   : el.InternalSettlementStatus === true && isEditable
                          //   ? false
                          //   : true
                        }
                        onChange={(e) =>
                          this.handleChange(
                            el.Id,
                            "ActualQuantity",
                            e,
                            el,
                            TYPE_NORMALS,
                          )
                        }
                        onKeyUp={(e) =>
                          this.onKeyUpField(el.Id, "ActualQuantity", e, el)
                        }
                        onKeyDown={(e) => this.handelOnPress(e, i, type)}
                      />
                      {el.error !== undefined &&
                      el.error.ActualQuantity !== "" ? (
                        <span className="error">{el.error.ActualQuantity}</span>
                      ) : null}
                    </td>
                    <td>
                      <ContentEditable
                        id={`actual-unit${i}${type}`}
                        className={
                          isEditable && isNotPayment
                            ? "edit-content fomat_currency"
                            : "fomat_currency"
                        }
                        html={
                          el.ActualUnitPrice
                            ? fommatCurrency(el.ActualUnitPrice.toString())
                            : "0"
                        }
                        disabled={!isEditable || !isNotPayment}
                        onChange={(e) =>
                          this.handleChange(
                            el.Id,
                            "ActualUnitPrice",
                            e,
                            el,
                            TYPE_NORMALS,
                          )
                        }
                        onKeyUp={(e) =>
                          this.onKeyUpField(el.Id, "ActualUnitPrice", e)
                        }
                        onKeyDown={(e) => this.handelOnPress(e, i, type)}
                      />
                      {el.error !== undefined &&
                      el.error.ActualUnitPrice !== "" ? (
                        <span className="error">
                          {el.error.ActualUnitPrice}
                        </span>
                      ) : null}
                    </td>
                    <td className="fomat_currency">
                      {fommatCurrency(
                        parseInt(
                          (el.ActualUnitPrice ? el.ActualUnitPrice : 0) *
                            (el.ActualQuantity ? el.ActualQuantity : 0),
                        ),
                      )}

                      {/*<ContentEditable
                      html={
                        el.ActualTotalAmount !== null
                          ? fommatCurrency(el.ActualTotalAmount.toString())
                          : ""
                      }
                      disabled={false}
                      onChange={(e) =>
                        this.handleChange(el.Id, "ActualTotalAmount", e)
                      }
                      onKeyUp={(e) =>
                        this.onKeyUpField(el.Id, "ActualTotalAmount", e)
                      }
                    />
                    {el.error !== undefined &&
                    el.error.ActualTotalAmount !== "" ? (
                      <span className="error">
                        {el.error.ActualTotalAmount}
                      </span>
                    ) : null}*/}
                    </td>

                    {/* Ẩn cho Namtraco */}
                    {/* <td>
                    <ContentEditable
                      id={`actual-unit-contract${i}${type}`}
                      className={isEditable ? 'edit-content fomat_currency' : 'fomat_currency'}
                      html={el.ContractUnitPrice ? fommatCurrency(el.ContractUnitPrice.toString()) : '0'}
                      disabled={
                        isEditable && el.FromInternalSettlement === true
                          ? false
                          : el.InternalSettlementStatus === true && isEditable
                          ? false
                          : true
                      }
                      onChange={(e) => this.handleChange(el.Id, 'ContractUnitPrice', e, el, TYPE_CONTRACT)}
                      onKeyUp={(e) => this.onKeyUpField(el.Id, 'ContractUnitPrice', e)}
                      onKeyDown={(e) => this.handelOnPress(e, i, type)}
                    />
                    {el.error !== undefined && el.error.ContractUnitPrice !== '' ? (
                      <span className="error">{el.error.ContractUnitPrice}</span>
                    ) : null}
                  </td> */}
                    {/* Ẩn cho Namtraco */}
                    {/* <td className="fomat_currency">
                    {fommatCurrency(
                      parseInt(el.ContractUnitPrice ? el.ContractUnitPrice : 0) *
                        parseInt(el.ActualQuantity ? el.ActualQuantity : 0)
                    )} */}
                    {/* end Ẩn cho Namtraco */}

                    {/*<ContentEditable
                      html={
                        el.ActualTotalAmount !== null
                          ? fommatCurrency(el.ActualTotalAmount.toString())
                          : ""
                      }
                      disabled={false}
                      onChange={(e) =>
                        this.handleChange(el.Id, "ActualTotalAmount", e)
                      }
                      onKeyUp={(e) =>
                        this.onKeyUpField(el.Id, "ActualTotalAmount", e)
                      }
                    />
                    {el.error !== undefined &&
                    el.error.ActualTotalAmount !== "" ? (
                      <span className="error">
                        {el.error.ActualTotalAmount}
                      </span>
                    ) : null}*/}

                    {/* Ẩn cho Namtraco */}
                    {/* </td> */}
                    {/* end Ẩn cho Namtraco */}

                    {/* <td>{el.Vat}</td> */}
                    {/* <td>
                      <ContentEditable
                        className={'edit-content'}
                        html={el?.Vat ? el?.Vat?.toString() : ''}
                        // disabled={!isEditable || !isNotPayment}
                        onChange={(e) => this.handleChange(el.Id, 'Vat', e, el, TYPE_NORMALS)}
                      />
                      {el.error !== undefined && el.error.Vat !== '' ? (
                        <span className="error">{el.error.Vat}</span>
                      ) : null}
                    </td> */}
                    <td style={{ maxWidth: 50 }}>
                      <ContentEditable
                        className={"edit-content"}
                        html={el.BillNo ? el.BillNo.toString() : ""}
                        // disabled={!isEditable || !isNotPayment}
                        onChange={(e) =>
                          this.handleChange(
                            el.Id,
                            "BillNo",
                            e,
                            el,
                            TYPE_NORMALS,
                          )
                        }
                      />
                      {el.error !== undefined && el.error.BillNo !== "" ? (
                        <span className="error">{el.error.BillNo}</span>
                      ) : null}
                    </td>
                    <td>
                      <input
                        className="style-input-date"
                        type="date"
                        defaultValue={
                          el.SettlementDate
                            ? el.SettlementDate.slice(0, 10)
                            : ""
                        }
                        onChange={(e) => {
                          e.persist();
                          this.handleChange(
                            el.Id,
                            "SettlementDate",
                            e,
                            el,
                            TYPE_NORMALS,
                          );
                        }}
                      />
                    </td>
                    <td className="fomat_currency">
                      {fommatCurrency(el.TotalAmount)}
                    </td>
                    <td className="fomat_currency">
                      {fommatCurrency(
                        parseInt(el.TotalAmount ? el.TotalAmount : 0) -
                          parseInt(
                            (el.ActualUnitPrice ? el.ActualUnitPrice : 0) *
                              (el.ActualQuantity ? el.ActualQuantity : 0),
                          ),
                      )}
                    </td>
                    <td>{el.Note}</td>
                    {/*<td>
                    <input
                      type="checkbox"
                      id={`check_${i}`}
                      onChange={(e) =>
                        this.handleChange(el.Id, "CheckSettlement", e)
                      }
                      defaultChecked={el.CheckSettlement}
                    />
                    </td>*/}
                    <td>{this.renderCheckbox(el)}</td>
                    <td className="text-center">
                      <Button
                        className="button-action mr-1 short"
                        onClick={() => this.onClickMove(el)}
                        color="warning"
                      >
                        {" "}
                        <i className="fa fa-arrows" aria-hidden="true"></i>{" "}
                      </Button>
                      {el.FromInternalSettlement ? (
                        this.state.isDelete &&
                        statusSettlementOrder.InternalSettlementStatusId ===
                          INTERNAL_SETTLEMENT_STATUS_IS_OPEN ? (
                          <DeletePopConfirm
                            onOk={() => this.onClickDelete(el.Id)}
                            onCancel={() => {}}
                            button={{
                              color: "danger",
                            }}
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
                            <i
                              className="fa fa-trash"
                              aria-hidden="true"
                            ></i>{" "}
                          </Button>
                        )
                      ) : (
                        <Button
                          type="button"
                          className="button-action  btn btn-secondary"
                          disabled
                        >
                          <i
                            className="fa fa-trash"
                            aria-hidden="true"
                          ></i>{" "}
                        </Button>
                      )}
                    </td>
                  </tr>
                </React.Fragment>
              );
            })
          : null}
        <tr className="total-td">
          <td></td>
          <td colSpan="6">{type === 1 ? "Tổng định mức" : "Tổng chi hộ"}</td>
          <td className="fomat_currency">{fommatCurrency(totalAmount)}</td>
          {/* Ẩn cho Namtraco */}
          {/* <td></td>
          <td className="fomat_currency">{fommatCurrency(totalAmountContract)}</td> */}
          <td colSpan="2"></td>
          <td className="fomat_currency">{fommatCurrency(totalPayment)}</td>
          <td className="fomat_currency">{fommatCurrency(totalRepayment)}</td>
          <td colSpan="3"></td>
        </tr>
        {/* <tr className="total-td">
          <td></td>
          <td colSpan="6">VAT</td>
          <td className="fomat_currency">{fommatCurrency(+VAT?.toFixed()) || 0}</td>

          <td colSpan="3"></td>
          <td className="fomat_currency"></td>
          <td className="fomat_currency"></td>
          <td colSpan="2"></td>
        </tr>
        <tr className="total-td">
          <td></td>
          <td colSpan="6">{type === 1 ? 'Tổng định mức sau VAT' : 'Tổng chi hộ sau VAT'}</td>
          <td className="fomat_currency">{fommatCurrency(+totalAmountAndVat?.toFixed()) || 0}</td>

          <td colSpan="3"></td>
          <td className="fomat_currency"></td>
          <td className="fomat_currency"></td>
          <td colSpan="2"></td>
        </tr> */}
        {type !== 1 ? (
          <>
            <tr className="total-td">
              <td></td>
              <td colSpan="6">Tổng cộng (I+II)</td>
              <td className="fomat_currency" colSpan="1">
                {fommatCurrency(totalPay)}
              </td>
              {/* Ẩn cho Namtraco */}
              {/* <td></td>
            <td className="fomat_currency" colSpan="1">
              {fommatCurrency(totalPayContract)}
            </td> */}
              <td colSpan="2"></td>
              <td className="fomat_currency">
                {fommatCurrency(totalAllPayment)}
              </td>
              <td className="fomat_currency">
                {fommatCurrency(totalAllRepayment)}
              </td>
              <td colSpan="3"></td>
            </tr>
            {/* <tr className="total-td">
              <td></td>
              <td colSpan="6">Tổng cộng sau VAT(I+II)</td>
              <td className="fomat_currency" colSpan="1">
                {fommatCurrency(+totalPayAndVAT?.toFixed()) || 0}
              </td>
              <td colSpan="3"></td>
              <td className="fomat_currency"></td>
              <td className="fomat_currency"></td>
              <td></td>
              <td>Thanh toán</td>
            </tr> */}
          </>
        ) : null}
      </React.Fragment>
    );
  };
  renderTableMapValueV2 = (type, array) => {
    let { statusSettlementOrder } = this.props;
    let isEditable =
      statusSettlementOrder.InternalSettlementStatusId ===
      INTERNAL_SETTLEMENT_STATUS_IS_OPEN;
    let arrayMapValue = this.findItemArrayByType(type, array);
    let arrayType1 = this.findItemArrayByType(SERVICE_FEE_GROUP_TYPE, array);
    let arrayTypeOther = this.findItemArrayByType(
      UPFRONT_PAYMENT_FEE_GROUP_TYPE,
      array,
    );
    let totalAmount = this.renderTotalAmount(arrayMapValue, TYPE_NORMALS);
    // let totalAmountContract = this.renderTotalAmount(arrayMapValue, TYPE_CONTRACT);
    const totalPayment = this.renderTotalPayment(arrayMapValue);
    const totalRepayment = this.renderTotalRepayment(arrayMapValue);

    let totalPay = this.renderTotalPay(arrayType1, arrayTypeOther);
    const totalAllPayment = this.renderTotalPay1(arrayType1, arrayTypeOther);
    const totalAllRepayment = this.renderTotalPay2(arrayType1, arrayTypeOther);
    // let totalPayContract = this.renderTotalPayContract(arrayType1, arrayTypeOther);
    return (
      <React.Fragment>
        {arrayMapValue.length > 0
          ? arrayMapValue.map((el, i) => {
              const isNotPayment = el.CheckSettlement === false;
              return (
                <React.Fragment key={i}>
                  <tr
                    key={i}
                    className={`text-center td-item ${
                      el.InternalSettlementStatus === true &&
                      this.state.styleRow === false &&
                      isEditable
                        ? "payment-added"
                        : ""
                    }`}
                  >
                    <td>{i + 1}</td>
                    <td className="text-left">{el.StandardFeeName}</td>
                    {/* <td className="text-left">{el?.ConsignmentContainer?.ContSerialNo ?? ''}</td> */}
                    <td className="text-left">
                      {el?.ConsignmentContainers?.map(
                        (item) => item?.ContSerialNo,
                      ).join(", ")}
                    </td>
                    <td>{el.Unit ? el.Unit.Abbr : ""}</td>
                    <td>x</td>
                    {/*<td>{el.ActualQuantity}</td>*/}
                    <td>
                      <ContentEditable
                        id={`quality${i}${type}`}
                        className={
                          isEditable && isNotPayment ? "edit-content" : ""
                        }
                        html={
                          el.ActualQuantity ? el.ActualQuantity.toString() : "0"
                        }
                        disabled={
                          !isEditable || !isNotPayment
                          // && el.FromInternalSettlement === true
                          //   ? false

                          //   : el.InternalSettlementStatus === true && isEditable
                          //   ? false
                          //   : true
                        }
                        onChange={(e) =>
                          this.handleChange(
                            el.Id,
                            "ActualQuantity",
                            e,
                            el,
                            TYPE_NORMALS,
                          )
                        }
                        onKeyUp={(e) =>
                          this.onKeyUpField(el.Id, "ActualQuantity", e, el)
                        }
                        onKeyDown={(e) => this.handelOnPress(e, i, type)}
                      />
                      {el.error !== undefined &&
                      el.error.ActualQuantity !== "" ? (
                        <span className="error">{el.error.ActualQuantity}</span>
                      ) : null}
                    </td>
                    <td>
                      <ContentEditable
                        id={`actual-unit${i}${type}`}
                        className={
                          isEditable && isNotPayment
                            ? "edit-content fomat_currency"
                            : "fomat_currency"
                        }
                        html={
                          el.ActualUnitPrice
                            ? fommatCurrency(el.ActualUnitPrice.toString())
                            : "0"
                        }
                        disabled={!isEditable || !isNotPayment}
                        onChange={(e) =>
                          this.handleChange(
                            el.Id,
                            "ActualUnitPrice",
                            e,
                            el,
                            TYPE_NORMALS,
                          )
                        }
                        onKeyUp={(e) =>
                          this.onKeyUpField(el.Id, "ActualUnitPrice", e)
                        }
                        onKeyDown={(e) => this.handelOnPress(e, i, type)}
                      />
                      {el.error !== undefined &&
                      el.error.ActualUnitPrice !== "" ? (
                        <span className="error">
                          {el.error.ActualUnitPrice}
                        </span>
                      ) : null}
                    </td>
                    <td className="fomat_currency">
                      {fommatCurrency(
                        parseInt(el.ActualUnitPrice ? el.ActualUnitPrice : 0) *
                          parseInt(el.ActualQuantity ? el.ActualQuantity : 0),
                      )}
                    </td>

                    <td style={{ maxWidth: 50 }}>
                      <ContentEditable
                        className={"edit-content"}
                        html={el.BillNo ? el.BillNo.toString() : ""}
                        // disabled={!isEditable || !isNotPayment}
                        onChange={(e) =>
                          this.handleChange(
                            el.Id,
                            "BillNo",
                            e,
                            el,
                            TYPE_NORMALS,
                          )
                        }
                      />
                      {el.error !== undefined && el.error.BillNo !== "" ? (
                        <span className="error">{el.error.BillNo}</span>
                      ) : null}
                    </td>
                    <td>
                      {el.SettlementDate ? el.SettlementDate.slice(0, 10) : ""}
                    </td>
                    <td className="fomat_currency">
                      {fommatCurrency(el.TotalAmount)}
                    </td>
                    <td className="fomat_currency">
                      {fommatCurrency(
                        parseInt(el.TotalAmount ? el.TotalAmount : 0) -
                          parseInt(
                            (el.ActualUnitPrice ? el.ActualUnitPrice : 0) *
                              (el.ActualQuantity ? el.ActualQuantity : 0),
                          ),
                      )}
                    </td>
                    <td>{el.Note}</td>
                    <td>{this.renderCheckbox(el)}</td>
                    <td className="text-center">
                      <Button
                        className="button-action mr-1 short"
                        onClick={() => this.onClickMove(el)}
                        color="warning"
                      >
                        {" "}
                        <i className="fa fa-arrows" aria-hidden="true"></i>{" "}
                      </Button>
                      {el.FromInternalSettlement ? (
                        this.state.isDelete &&
                        statusSettlementOrder.InternalSettlementStatusId ===
                          INTERNAL_SETTLEMENT_STATUS_IS_OPEN ? (
                          <DeletePopConfirm
                            onOk={() => this.onClickDelete(el.Id)}
                            onCancel={() => {}}
                            button={{
                              color: "danger",
                            }}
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
                            <i
                              className="fa fa-trash"
                              aria-hidden="true"
                            ></i>{" "}
                          </Button>
                        )
                      ) : (
                        <Button
                          type="button"
                          className="button-action  btn btn-secondary"
                          disabled
                        >
                          <i
                            className="fa fa-trash"
                            aria-hidden="true"
                          ></i>{" "}
                        </Button>
                      )}
                    </td>
                  </tr>
                </React.Fragment>
              );
            })
          : null}
        <tr className="total-td">
          <td></td>
          <td colSpan="6">{type === 1 ? "Tổng định mức" : "Tổng chi hộ"}</td>
          <td className="fomat_currency">{fommatCurrency(totalAmount)}</td>
          {/* Ẩn cho Namtraco */}
          {/* <td></td>
          <td className="fomat_currency">{fommatCurrency(totalAmountContract)}</td> */}
          <td colSpan="2"></td>
          <td className="fomat_currency">{fommatCurrency(totalPayment)}</td>
          <td className="fomat_currency">{fommatCurrency(totalRepayment)}</td>
          <td colSpan="3"></td>
        </tr>
        {type !== 1 ? (
          <tr className="total-td">
            <td></td>
            <td colSpan="6">Tổng cộng (I+II)</td>
            <td className="fomat_currency" colSpan="1">
              {fommatCurrency(totalPay)}
            </td>
            {/* Ẩn cho Namtraco */}
            {/* <td></td>
            <td className="fomat_currency" colSpan="1">
              {fommatCurrency(totalPayContract)}
            </td> */}
            <td colSpan="2"></td>
            <td className="fomat_currency">
              {fommatCurrency(totalAllPayment)}
            </td>
            <td className="fomat_currency">
              {fommatCurrency(totalAllRepayment)}
            </td>
            <td></td>
            <td></td>
            <td>Thanh toán</td>
          </tr>
        ) : null}
      </React.Fragment>
    );
  };

  handleCheckbox = (value, item) => {
    const listCheckbox = [...this.state.listCheckbox];
    if (value) {
      listCheckbox.push(item.Id);
      this.setState({ listCheckbox });
    } else {
      this.setState({
        listCheckbox: listCheckbox.filter((Id) => Id !== item.Id),
      });
    }
  };

  renderCheckbox(item) {
    return (
      <input
        type="checkbox"
        onChange={(e) => this.handleCheckbox(e.target.checked, item)}
        checked={this.state.listCheckbox.includes(item.Id)}
        style={{ width: "19px", height: 20 }}
      />
    );
  }

  renderTableData() {
    // let { statusSettlementOrder } = this.props;
    const customsDeclarationNo = this.state.debitData.CustomsDeclarationNo
      ? this.state.debitData.CustomsDeclarationNo
      : "";
    return (
      <div>
        <h6 className="pb-3">Số tờ khai : {customsDeclarationNo}</h6>
        <div>
          <Table bordered responsive id="dataTable">
            <thead>
              <tr className="text-center">
                <th>STT</th>
                <th>Nội dung chi phí</th>
                <th>Số cont</th>
                <th colSpan="3">ĐVT / Số lượng</th>
                <th>Đơn giá NB (VNĐ)</th>
                <th>Thành tiền NB (VNĐ)</th>
                {/* <th>VAT %</th> */}
                {/* Ẩn cho Namtraco */}
                {/* <th>Đơn giá HĐ (VNĐ)</th>
                <th>Thành tiền HĐ (VNĐ)</th> */}
                <th>Hóa đơn</th>
                <th>Ngày hóa đơn</th>
                <th>Tạm ứng (VNĐ)</th>
                <th>Hoàn ứng (VNĐ)</th>
                <th>Ghi chú</th>
                <th>Chọn số cont</th>
                <th>Chức năng</th>
              </tr>
            </thead>
            <tbody>
              {this.props.listDataSettlement !== null &&
              this.props.listDataSettlement.length > 0 ? (
                <React.Fragment>
                  <tr className="title-td">
                    <td className="text-center">I</td>
                    {/* Thay đổi cho Namtraco */}
                    {/* <td colSpan="14">Phí dịch vụ</td> */}
                    <td colSpan="14">Phí dịch vụ</td>
                  </tr>
                  {this.renderTableMapValue(
                    SERVICE_FEE_GROUP_TYPE,
                    this.props.listDataSettlement,
                  )}
                  <tr className="title-td">
                    <td className="text-center">II</td>
                    {/* Thay đổi cho Namtraco */}
                    {/* <td colSpan="14">Phí chi hộ trả hộ</td> */}
                    <td colSpan="14">Phí chi hộ trả hộ</td>
                  </tr>
                  {this.renderTableMapValue(
                    UPFRONT_PAYMENT_FEE_GROUP_TYPE,
                    this.props.listDataSettlement,
                  )}
                </React.Fragment>
              ) : (
                <React.Fragment>
                  <tr>
                    <td colSpan="15" className="text-center text-danger">
                      Không có dữ liệu
                    </td>
                  </tr>
                </React.Fragment>
              )}
            </tbody>
          </Table>
          <Table
            style={{ display: "none" }}
            bordered
            responsive
            id="dataTableV2"
          >
            <thead>
              <tr className="text-center">
                <th>STT</th>
                <th>Nội dung chi phí</th>
                <th>Số cont</th>
                <th colSpan="3">ĐVT / Số lượng</th>
                <th>Đơn giá NB (VNĐ)</th>
                <th>Thành tiền NB (VNĐ)</th>
                {/* Ẩn cho Namtraco */}
                {/* <th>Đơn giá HĐ (VNĐ)</th>
                <th>Thành tiền HĐ (VNĐ)</th> */}
                <th>Hóa đơn</th>
                <th>Ngày hóa đơn</th>
                <th>Tạm ứng (VNĐ)</th>
                <th>Hoàn ứng (VNĐ)</th>
                <th>Ghi chú</th>
                <th>Chọn số cont</th>
                <th>Chức năng</th>
              </tr>
            </thead>
            <tbody>
              {this.props.listDataSettlement !== null &&
              this.props.listDataSettlement.length > 0 ? (
                <React.Fragment>
                  <tr className="">
                    <td className="">I</td>
                    <td colSpan="14">Phí dịch vụ</td>
                  </tr>
                  {this.renderTableMapValueV2(
                    SERVICE_FEE_GROUP_TYPE,
                    this.props.listDataSettlement,
                  )}
                  <tr className="">
                    <td className="">II</td>
                    <td colSpan="14">Phí chi hộ trả hộ</td>
                  </tr>
                  {this.renderTableMapValueV2(
                    UPFRONT_PAYMENT_FEE_GROUP_TYPE,
                    this.props.listDataSettlement,
                  )}
                </React.Fragment>
              ) : (
                <React.Fragment>
                  <tr>
                    <td colSpan="16" className="text-center text-danger">
                      Không có dữ liệu
                    </td>
                  </tr>
                </React.Fragment>
              )}
            </tbody>
          </Table>
          <Row>
            <Col className="float-right">
              <Link
                className="link float-right"
                to={`/accounting/settlement-customer/${this?.props?.match?.params?.Id ?? 0}/${
                  this.props.match.params.name
                }`}
              >
                Quyết toán theo khách hàng (Xem chi tiết)
              </Link>
            </Col>
          </Row>
          {/* <Row>
            <Col className="float-right">
              <Link className="link float-right" to={`/accounting`}>
                Cập nhật trạng thái quyết toán (Xem chi tiết)
              </Link>
            </Col>
          </Row> */}
          <Row className="text-center">
            <Col>
              {this.state.isDisplayBtnChangeEdit ? (
                this.props.isUpdateSubmit ? (
                  // &&
                  // statusSettlementOrder.InternalSettlementStatusId === INTERNAL_SETTLEMENT_STATUS_IS_OPEN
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
        </div>
      </div>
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
                  {this.renderSearchAddForm()}
                  {this.renderModalMove()}
                  {this.renderModalSplitFeeByContainer()}
                  {this.renderHeaderTable()}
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
  ...state.settlementOrOderReducers,
  listDataSettlement: state.settlementOrOderReducers.listDataSettlement,
  loading:
    state.settlementOrOderReducers.loading || state.settingInfoStore.loading,
  typeMessage:
    state.settlementOrOderReducers.typeMessage ||
    state.settingInfoStore.typeMessage ||
    state.downPaymentOrderAccountantReducers.typeMessage,
  message:
    state.settlementOrOderReducers.message ||
    state.settingInfoStore.message ||
    state.downPaymentOrderAccountantReducers.message,
  isShowMessage:
    state.settlementOrOderReducers.isShowMessage ||
    state.settingInfoStore.isShowMessage ||
    state.downPaymentOrderAccountantReducers.isShowMessage,
  isCloseModal: state.settlementOrOderReducers.isCloseModal,
  isUpdateSubmit: state.settlementOrOderReducers.isUpdateSubmit,
  statusSettlementOrder: state.settlementOrOderReducers.statusSettlementOrder,
  dataItems: state.settingInfoStore.dataItems,
  extension: state.settlementOrOderReducers.extension,
  reload: state.settlementOrOderReducers.reload,
  //   consignment: state.orderManagementStore.input.data,
  consignment: state.settlementFollowCustomerReducers.consignmentInfos,
  customsCleanrances: normalizeToOptions(
    state?.transportationPlanStore?.containers ?? [],
    "ContSerialNo",
  ),
});

const mapDispatchToProps = (dispatch) => {
  return {
    actionUpdateSettlementOfOrder: (id, params) =>
      dispatch(actionUpdateSettlementOfOrder(id, params)),
    updateShowAlert: () => dispatch(updateShowAlert()),
    getList: (id) => dispatch(getList(id)),
    changeDataEditTableField: (
      id,
      fieldName,
      value,
      error,
      item,
      acceptDecimal,
    ) =>
      dispatch(
        changeDataEditTableField(
          id,
          fieldName,
          value,
          error,
          item,
          acceptDecimal,
        ),
      ),
    changeEditUnitPriceContractSettlement: (
      id,
      fieldName,
      value,
      error,
      item,
      acceptDecimal,
    ) =>
      dispatch(
        changeEditUnitPriceContractSettlement(
          id,
          fieldName,
          value,
          error,
          item,
          acceptDecimal,
        ),
      ),
    onKeyUpActionsField: (id, isFocusTotal) =>
      dispatch(onKeyUpActionsField(id, isFocusTotal)),
    actionCreateSettlementOrder: (id, params) =>
      dispatch(actionCreateSettlementOrder(id, params)),
    actionDeleteSettlementOrder: (id) =>
      dispatch(actionDeleteSettlementOrder(id)),
    createTamplate: (id) => dispatch(createTamplate(id)),
    getSettingInfoByGroupId: (id) => dispatch(getSettingInfoByGroupId(id)),
    refreshData: (id) => dispatch(refreshData(id)),
    searchOrderManagementOutputPerPage: (payload) =>
      dispatch(getConsignmentInfoById(payload)),
    updateStatusSettlement: (consignmentId, statusId) =>
      dispatch(updateStatusSettlement(consignmentId, statusId)),
    createWorking: (payload) => dispatch(createWorking(payload)),
    updateSplitFeeByContainer: (payload) =>
      dispatch(updateSplitFeeByContainer(payload)),
    actionsChangeFeeCategory: (feeId, feeCategoryId) =>
      dispatch(actionsChangeFeeCategory(feeId, feeCategoryId)),
    change: (...params) => dispatch(change(...params)),
    getDispatchContainers: (id) =>
      dispatch(actionGetTransportationPlanListByConsignmentID(id)),
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(withRouter(SettlementOfOrderManagement));
