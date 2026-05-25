import React from "react";
import ContentEditable from "react-contenteditable";
import { connect } from "react-redux";
import { Link, Redirect } from "react-router-dom";
import Select from "react-select";
import { toast } from "react-toastify";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  FormGroup,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
  Table,
} from "reactstrap";
import {
  actionGetTransportationPlanListByConsignmentID,
  createWorking,
  getEmployeesByPosition,
  updateSplitFeeByContainer,
  updateShowAlert,
} from "actions";
import {
  actionCreateDownPaymentOrder,
  actionDeleteDownPaymentOrder,
  actionUpdateDownPaymentOrder,
  changeAllAccountant,
  changeDataEditTable,
  changeDataEditUnitPriceContract,
  changeSelectAction,
  createItemInPaymentAdded,
  createTamplate,
  getListDownpaymentOrder,
  getListFeesByInstalment,
  getListPaymentAdded,
  onKeyUpActionsField,
} from "actions/downPaymentOfOrder";
import {
  getInstalmentById,
  getInstalmentFees,
} from "actions/downPaymentOfOrderList";
import {
  actionGetOrderManagementInputByID,
  actionSearchOrderManagementInputPerPage,
} from "actions/ordermanagement";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { DatePicker } from "antd";
import { formatDateTimeString } from "commons/dateUtils";
import { initDateTimeForInputField } from "commons/dateUtils";
import { convertToNumber } from "commons/formatedNumber";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  composeDriverName,
  debounce,
  isNullOrEmpty,
  renderHeaderReportPrint,
  renderSignDownPaymentOrder,
  replaceWithCharacter,
} from "commons/utils";
import {
  checkValidateString,
  checkValidateVAT,
  checkValueField,
  checkValueFieldMinMax,
  fommatCurrency,
} from "commons/ValidateEditable";
import {
  All_POSTITIONS_NO_DRIVER,
  BTN_SAVE_AND_CONTINUE,
  DOWN_PAYMENT_STATUS_IS_CLOSE,
  DOWN_PAYMENT_STATUS_IS_OPEN,
  INSTALMENT_CATEGORY_ID_IS_NEW,
  INTERNAL_SETTLEMENT_STATUS_IS_CLOSED,
  JOB_POSITION,
  TIME_SHOW_ALERT_MESS,
  TRUCKING_TYPE_ID_IS_CONT,
  USERNAME,
  WORKING_GROUP_CUS_ID,
  WORKING_PRIORITY_NORMAL_ID,
  WORKING_STATUS_NEW_ID,
  WORKING_TYPE_DOWN_PAYMENT_ID,
} from "const/common";
import { iconCard, titleSpan } from "const/styleConstant";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import dayjs from "dayjs";
import { dataImg } from "file/logo-image";
import _ from "lodash";
import moment from "moment";
import { ALL_FIELDS } from "Pages/WorkingManagement/constants";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { change } from "redux-form";
import { OverlayWrapper } from "views/ConditionalWrapper";
import CustomAlert from "views/CustomAlert";

import {
  columnHeader,
  columnHeaderExcel,
  feeRow,
  styleExportFile,
  totalColumn,
} from "./columRenderFile";
import CustomSelect from "./customSelect";
import { downloadExcel } from "./exportUtils";
import MyForm from "./form/form";
import FormSplitFeeByContainer from "./form/FormSplitFeeByContainer";

import "./style.css";

pdfMake.vfs = pdfFonts;
const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);
const TITLE_EDIT_FORM = "Cập nhật thông tin tạm ứng lô hàng";
const TITLE_CREATE_FORM = "Thêm mới thông tin tạm ứng lô hàng";
const TYPE_CONTRACT = "contract";
const TYPE_NORMALS = "normals";

const CUSTOM_FEE_GROUP_TYPE = 1;
const UPFRONT_PAYMENT_FEE_GROUP_TYPE = 2;
const DEPOSIT_SELL_FEE_GROUP_TYPE = 3;

const CUSTOM_FEE_ID = 1;
const DEPOSIT_FEE_ID = 3;
const OTHER_FEE_ID = 7;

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
    index: "cnst",
  },
  {
    index: "Quantity",
  },
  {
    index: "UnitPrice",
  },
  // { index: 'Vat' },
  {
    index: "TotalAmount",
  },
  {
    index: "Accountant",
  },
  {
    index: "Note",
  },
];

class DownPaymentOfOrderManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      isShowModal: false,
      modalStatus: "create",
      modalUD: [],
      isDisplayBtnChangeEdit: false,
      isUpdateSubmit: false,
      listData: [],
      html: {},
      dataCustom: [],
      dataBehaft: [],
      totalPay: 0,
      isDelete: true,
      debitData: {},
      briefDebit: "",
      instalmentId: props.match?.params?.instalmentId
        ? props.match.params.instalmentId
        : 0,
      accountantSelected: null,
      advanceDate: null,
      listCheckbox: [],
      isShowModalSplitFeeByContainer: false,
    };
    this.table = React.createRef();
  }

  componentDidMount() {
    const { params } = this.props.match;
    this.props.actionGetListFeesByInstalment(params.Id, params.instalmentId);
    this.props.getDispatchContainers(params.Id);
    // this.props.getEmployeesByPosition(JOB_POSITION.CUS);
    // this.props.getEmployeesByPosition(JOB_POSITION.ACCOUNTANT);
    this.props.getEmployeesByPosition(All_POSTITIONS_NO_DRIVER.join(","));
    // if (params.index === 'first') {
    //   this.props.getListDownpaymentOrder(params.Id);
    // } else {
    //   this.props.getListPaymentAdded(params.Id, params.instalmentId);
    //   // this.props.actionGetInstalmentFees(params.Id, params.instalmentId);
    // }
    this.props.actionGetInstalmentById(params.instalmentId);
    this.props.getSettingInfoByGroupId(2);
    const payload = {
      ConsignmentCode: this.props.match?.params?.name
        ? this.props.match.params.name
        : "",
    };
    this.props
      .actionGetOrderManagementInputByID(this.props.match?.params?.Id)
      .then((res) => {
        const debitData = res.action.payload.data?.data
          ? res.action.payload.data.data
          : " ";
        const ConsignmentCode = debitData.ConsignmentCode
          ? debitData.ConsignmentCode
          : "";
        const PortDeport = debitData.PortDeport?.Address
          ? debitData.PortDeport.Address
          : "";
        const BillBookingNo = debitData.BillBookingNo
          ? debitData.BillBookingNo
          : "";
        const ShippingLine = debitData.ShippingLine
          ? debitData.ShippingLine.ShippingLine
          : "";
        const VesselNo = debitData.VesselNo ? debitData.VesselNo : "";
        const ContQuantity = debitData.ContQuantity
          ? debitData.ContQuantity
          : 0;
        const GoodsName = debitData.Good ? debitData.Good.GoodsName : "";
        const SupervisionCustomBranch = debitData.SupervisionCustomBranch
          ? debitData.SupervisionCustomBranch.Abbr
          : "";
        const CustomsDeclarationDate = debitData.CustomsDeclarationDate ?? "";
        this.setState({
          debitData: {
            mess: debitData.Customer?.CustomerName
              ? debitData.Customer.CustomerName
              : "",
            ConsignmentCode: ConsignmentCode,
            CustomsDeclarationNo: debitData.CustomsDeclarationNo
              ? debitData.CustomsDeclarationNo
              : "",
            VesselNo: VesselNo,
            PortDeport: PortDeport,
            Destination: debitData.Destination
              ? debitData.Destination.Address
              : "",
            BillBookingNo: BillBookingNo,
            TruckingTypeId: debitData.TruckingTypeId
              ? debitData.TruckingTypeId
              : "",
            TotalWeight: debitData.TotalWeight ? debitData.TotalWeight : 0,
            ContQuantity: ContQuantity,
            PackageQuantity: debitData.PackageQuantity
              ? debitData.PackageQuantity
              : 0,
            SysConsignmentGoodsType: debitData.SysConsignmentGoodsType ?? null,
            CustomsDeclarationDate: CustomsDeclarationDate,
            GoodsName: GoodsName,
          },
          briefDebit: `${ConsignmentCode} - ${PortDeport} - ${SupervisionCustomBranch} - ${BillBookingNo} - ${ShippingLine} - ${VesselNo} - ${GoodsName}`,
        });
      });
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    const { params } = this.props.match;
    if (this.props.listData !== nextProps.listData) {
      this.setState({
        listData: nextProps.listData,
      });
    }
    if (this.props.isReload !== nextProps.isReload) {
      this.props.actionGetListFeesByInstalment(params.Id, params.instalmentId);
      this.props.actionGetInstalmentById(params.instalmentId);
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

  createTeamplate = () => {
    const { params } = this.props.match;
    if (params.index === "first") {
      // this.props.createTamplate(this.props.match.params.Id);
      this.props
        .actionGetInstalmentFees(params.Id, this.state.instalmentId)
        .then((res) => {
          this.setState(
            {
              instalmentId: res.action.payload?.data?.data?.Instalment?.Id ?? 0,
            },
            () => {
              this.props.actionGetListFeesByInstalment(
                params.Id,
                this.state.instalmentId,
              );
            },
          );
        });
    } else {
      this.props
        .actionGetInstalmentFees(params.Id, this.state.instalmentId)
        .then((res) => {
          this.props.actionGetListFeesByInstalment(
            params.Id,
            this.state.instalmentId,
          );
        });
    }
  };

  handleChange = debounce((id, fieldName, evt, item, type, callBack) => {
    let value = fieldName !== "CheckSettlement" ? evt.target.value : evt;
    let error =
      fieldName !== "CheckSettlement"
        ? this.handleValidate(value, fieldName)
        : undefined;
    const regex = /(<([^>]+)>)/gi;
    const isBooleanValue = typeof value === "boolean";
    const acceptDecimal = fieldName === "Quantity";
    const valueUpdate = isBooleanValue ? value : value?.replace(regex, "");
    if (type === TYPE_NORMALS) {
      this.props.changeDataEditTable(
        id,
        fieldName,
        valueUpdate,
        error,
        item.ConditionQuantityWeightId,
        acceptDecimal,
      );
    } else {
      this.props.changeDataEditUnitPriceContract(
        id,
        fieldName,
        valueUpdate,
        error,
        item.ConditionQuantityWeightId,
        acceptDecimal,
      );
    }

    // if (this.state.isDisplayBtnChangeEdit) {
    //   return;
    // } else {
    this.setState({
      isDisplayBtnChangeEdit: true,
      isDelete: false,
    });
    // }
    callBack && this.handleChange(...callBack);
  }, 400);

  onKeyUpField = debounce((id, fieldName, event) => {
    let isForcusTotal =
      fieldName === "TotalAmount" || fieldName === "TotalAmountContract"
        ? true
        : false;
    this.props.onKeyUpActionsField(id, isForcusTotal);
  }, 400);

  handelOnPress = (event, index, type, fieldName) => {
    if (event.keyCode === 13) {
      document.getElementById(`quality${index}${type}`).blur();
      document.getElementById(`unit-price${index}${type}`).blur();
      document.getElementById(`unit-price-contract${index}${type}`).blur();
      document.getElementById(`note${index}${type}`).blur();
    } else if (event.keyCode === 188 || event.keyCode === 190) {
      if (fieldName !== "Note") event.preventDefault();
    }
  };

  handleValidate = (value, fieldName) => {
    switch (fieldName) {
      case "TotalAmount":
        return checkValueField(value, 12, true);
      case "UnitPrice":
        return checkValueField(value, 9, true);
      case "Quantity":
        return checkValueFieldMinMax(value);
      case "Note":
        return checkValidateString(value, 2000, false);
      case "Vat":
        return checkValidateVAT(value, 100);
      default:
        return null;
    }
  };

  findItemArrayByType = (type, array) => {
    let list = _.filter(array, function (item) {
      if (type === CUSTOM_FEE_GROUP_TYPE) {
        return (
          item.FeeCategoryId === CUSTOM_FEE_ID ||
          item.FeeCategoryId === OTHER_FEE_ID
        );
      } else if (type === DEPOSIT_SELL_FEE_GROUP_TYPE) {
        return item.FeeCategoryId === DEPOSIT_FEE_ID;
      } else {
        return (
          item.FeeCategoryId !== CUSTOM_FEE_ID &&
          item.FeeCategoryId !== DEPOSIT_FEE_ID &&
          item.FeeCategoryId !== OTHER_FEE_ID
        );
      }
    });
    return list;
  };

  total = (accumulator, currentValue) => {
    return parseFloat(accumulator) + parseFloat(currentValue);
  };

  renderTotalAmount = (array, type) => {
    if (array && array.length === 0) {
      return 0;
    } else {
      let result = array.map((el) => (el.TotalAmount ? el.TotalAmount : 0));
      let resultContract = array.map((el) =>
        el.ContractTotalAmount ? el.ContractTotalAmount : 0,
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
        return (prev += (next.UnitPrice * next.Quantity * next.Vat) / 100);
      }, 0);
      return total;
    }
  };

  renderTotalPay = (arr1, arr2) => {
    let total1 = this.renderTotalAmount(arr1, TYPE_NORMALS);
    let total2 = this.renderTotalAmount(arr2, TYPE_NORMALS);
    let total = parseFloat(total1) + parseFloat(total2);
    return total;
  };

  getTotalPayAndVat = (arr1, arr2, arr3, totalPay) => {
    const newArr = [...arr1, ...arr2, ...arr3];
    const vat = this.renderTotalVat(newArr);
    const totalAndVat = vat + totalPay;
    return totalAndVat;
  };

  renderTotalPayContract = (arr1, arr2) => {
    let total1 = this.renderTotalAmount(arr1, TYPE_CONTRACT);
    let total2 = this.renderTotalAmount(arr2, TYPE_CONTRACT);
    let total = parseFloat(total1) + parseFloat(total2);
    return total;
  };

  onClickDelete = (id) => {
    this.props.actionDeleteDownPaymentOrder(id);
  };

  mapValueDisplayDocument = (value, indexValue, i, data) => {
    switch (indexValue) {
      case "no":
        return i + 1;
      case "ContSerialNo":
        return (
          data?.ConsignmentContainers?.map((item) => item.ContSerialNo).join(
            ",",
          ) ?? ""
        );
      // return data?.ConsignmentContainer?.ContSerialNo ?? '';
      case "cnst":
        return "x";
      case "Unit":
        return value !== null ? value.Abbr : "";
      case "UnitPrice":
        return fommatCurrency(value);
      case "TotalAmount":
        return fommatCurrency(value);
      case "Accountant":
        return composeDriverName(data?.Accountant);
      case "Vat":
        return data?.Vat;
      //   case "StandardFeeName":
      //     return data.FeeCategoryId === 6 || data.FeeCategoryId === 7
      //       ? value
      //       : data.StandardFeeName;
      default:
        return value;
    }
  };

  createTableDataDataSet(arr) {
    const filteredArray = arr.filter((item) => item.ActualUnitPrice > 0);
    const fieldFomatCurrency = ["UnitPrice", "TotalAmount"];
    return filteredArray.map((data, index) => {
      return columns.map((column) => {
        return {
          text: this.mapValueDisplayDocument(
            data[column.index],
            column.index,
            index,
            data,
          ),
          style: fieldFomatCurrency.includes(column.index)
            ? "fomat_currency"
            : "",
          fontSize: 11,
        };
      });
    });
  }

  createDocDefinition() {
    let { dataItems, extension, listFeesByInstalments } = this.props;
    const listData = this.props.listData;
    let dataCustom = this.findItemArrayByType(CUSTOM_FEE_GROUP_TYPE, listData);
    let dataBehaft = this.findItemArrayByType(
      UPFRONT_PAYMENT_FEE_GROUP_TYPE,
      listData,
    );
    let dataDepositShell = this.findItemArrayByType(
      DEPOSIT_SELL_FEE_GROUP_TYPE,
      listData,
    );
    let totalCustomFee = this.renderTotalAmount(dataCustom, TYPE_NORMALS);
    let totalBehaftFee = this.renderTotalAmount(dataBehaft, TYPE_NORMALS);
    let totalDepositeFee = this.renderTotalAmount(
      dataDepositShell,
      TYPE_NORMALS,
    );
    let totalTwoFeeFirst = this.renderTotalPay(dataCustom, dataBehaft);
    let totalPay = totalDepositeFee + totalTwoFeeFirst;

    const arrCustom = this.createTableDataDataSet(dataCustom);
    const arrBehaft = this.createTableDataDataSet(dataBehaft);
    const arrDeposit = this.createTableDataDataSet(dataDepositShell);
    const getTotalPayAndVat = this.getTotalPayAndVat(
      dataCustom,
      dataBehaft,
      dataDepositShell,
      totalPay,
    );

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

    const docDefinition = this.checkBriefDebitData(dataItems)
      ? {
          pageSize: "A4",
          pageOrientation: "landscape",
          content: [
            renderHeaderReportPrint(dataItems, dataImg),
            {
              text: `THÔNG TIN TẠM ỨNG ${(listFeesByInstalments[0]
                ?.InstalmentsCategoryId === 2
                ? ""
                : listFeesByInstalments[0]?.InstalmentsCategoryName
                  ? listFeesByInstalments[0]?.InstalmentsCategoryName
                  : ""
              )?.toUpperCase()} LÔ HÀNG `,
              style: "header",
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
                },
              ],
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
                // {
                //   text: 'Tên tàu: ' + `${this.state.debitData.VesselNo ? this.state.debitData.VesselNo : ''}`,
                //   alignment: 'left',
                //   width: '50%',
                //   fontSize: 10
                // },
                {
                  text:
                    // hàng nhập (Id = 1:KD nhập, 3= Nội địa, 4= KCN nhập, 7= CBU): mã vận đơn; hàng xuất số booking
                    `${
                      [1, 3, 4, 7].includes(
                        this.state.debitData?.SysConsignmentGoodsType?.Id,
                      )
                        ? "Mã vận đơn"
                        : "Số booking"
                    }: ${billBookingNo}`,
                  alignment: "left",
                  // width: '50%',
                  fontSize: 10,
                },
              ],
              // optional space between columns
              columnGap: 10,
            },
            {
              columns: [
                {
                  text: `Người lập phiếu: ${localStorage.getItem(USERNAME) ?? ""}`,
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
                // {
                //   text: 'Tên hàng: ' + `${this.state.debitData.GoodsName ? this.state.debitData.GoodsName : ''}`,
                //   alignment: 'left',
                //   width: '50%',
                //   fontSize: 10
                // },
                {
                  text:
                    "Số lượng cont: " +
                    `${this.state.debitData.TruckingTypeId === 2 ? this.state.debitData.ContQuantity : 0}`,
                  alignment: "left",
                  // width: '50%',
                  fontSize: 10,
                },
              ],
              // optional space between columns
              columnGap: 10,
            },
            // {
            //   columns: [
            //     {
            //       text:
            //         'Số tờ khai: ' +
            //         `${this.state.debitData.CustomsDeclarationNo ? this.state.debitData.CustomsDeclarationNo : ''}`,
            //       alignment: 'left',
            //       width: '100%',
            //       fontSize: 10
            //     }
            //   ],
            //   // optional space between columns
            //   columnGap: 10
            // },
            // {
            //   columns: [
            //     {
            //       text:
            //         'Ngày làm tờ khai: ' +
            //         `${this.state.debitData.CustomsDeclarationDate ? this.state.debitData.CustomsDeclarationDate : ''}`,
            //       alignment: 'left',
            //       width: '100%',
            //       fontSize: 10
            //     }
            //   ],
            //   // optional space between columns
            //   columnGap: 10
            // },
            // {
            //   columns: [
            //     {
            //       text: 'Nơi giữ hàng: ' + `${this.state.debitData.PortDeport ? this.state.debitData.PortDeport : ''}`,
            //       alignment: 'left',
            //       width: '100%',
            //       fontSize: 10
            //     }
            //   ],
            //   // optional space between columns
            //   columnGap: 10
            // },
            // {
            //   columns: [
            //     {
            //       text:
            //         'Điểm giao hàng: ' + `${this.state.debitData.Destination ? this.state.debitData.Destination : ''}`,
            //       alignment: 'left',
            //       width: '100%',
            //       fontSize: 10
            //     }
            //   ],
            //   // optional space between columns
            //   columnGap: 10
            // },
            // {
            //   columns: [
            //     {
            //       text: 'Ngày đi: ',
            //       alignment: 'left',
            //       width: '50%',
            //       fontSize: 10
            //     },
            //     {
            //       text: 'Ngày trả hàng: ',
            //       alignment: 'left',
            //       width: '50%',
            //       fontSize: 10
            //     }
            //   ],
            //   // optional space between columns
            //   columnGap: 10
            // },
            {
              style: "tableExample",
              //   margin: [0, 0, 0, 0],
              //   layout: "headerLineOnly",
              table: {
                // widths: [30, 100, 50, "*", "*", 70, 70, 100, "*"],
                widths: [25, 100, 70, 30, 30, 30, 100, 70, 100, "*", "*"],
                body: [
                  columnHeader,
                  feeRow("I", "Phí định mức hải quan"),
                  ...arrCustom,
                  totalColumn("Tổng định mức", fommatCurrency(totalCustomFee)),
                  feeRow("II", "Phí chi hộ trả hộ"),
                  ...arrBehaft,
                  totalColumn("Tổng chi hộ", fommatCurrency(totalBehaftFee)),
                  feeRow("III", "Phí cược vỏ"),
                  ...arrDeposit,
                  totalColumn("Tổng cược vỏ", fommatCurrency(totalDepositeFee)),
                  totalColumn("Tổng cộng (I+II+III)", fommatCurrency(totalPay)),
                  // totalColumn('Tổng cộng VAT (I+II+III)', fommatCurrency(getTotalPayAndVat?.toFixed()) || 0)
                ],
              },
            },
            {
              // moment().month(): 0-11
              text: `Ngày ${moment().date()} tháng ${moment().month() + 1} năm ${moment().year()}`,
              style: "author",
            },
            // { text: "Người lập phiếu", style: "author" },
            renderSignDownPaymentOrder(),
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
            {
              text: `THÔNG TIN TẠM ỨNG ${(listFeesByInstalments[0]
                ?.InstalmentsCategoryId === 2
                ? ""
                : listFeesByInstalments[0]?.InstalmentsCategoryName
                  ? listFeesByInstalments[0]?.InstalmentsCategoryName
                  : ""
              )?.toUpperCase()} LÔ HÀNG `,
              style: "header",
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
            {
              style: "tableExample",
              //   margin: [0, 0, 0, 0],
              //   layout: "headerLineOnly",
              table: {
                // widths: [30, 100, 50, "*", "*", 70, 70, 100, "*"],
                widths: [25, 70, 40, 20, 15, 25, 50, 25, "*", "*", "*"],

                body: [
                  columnHeader,
                  feeRow("I", "Phí định mức hải quan"),
                  ...arrCustom,
                  totalColumn("Tổng định mức", fommatCurrency(totalCustomFee)),
                  feeRow("II", "Phí chi hộ trả hộ"),
                  ...arrBehaft,
                  totalColumn("Tổng chi hộ", fommatCurrency(totalBehaftFee)),
                  feeRow("III", "Phí cược vỏ"),
                  ...arrDeposit,
                  totalColumn("Tổng cược vỏ", fommatCurrency(totalDepositeFee)),
                  totalColumn("Tổng cộng (I+II+III)", fommatCurrency(totalPay)),
                  // totalColumn('Tổng cộng VAT (I+II+III)', fommatCurrency(getTotalPayAndVat?.toFixed() || 0))
                ],
              },
            },
            {
              // moment().month(): 0-11
              text: `Ngày ${moment().date()} tháng ${moment().month() + 1} năm ${moment().year()}`,
              style: "author",
            },
            // { text: "Người lập phiếu", style: "author" },
            renderSignDownPaymentOrder(),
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
    const { listFeesByInstalments } = this.props;
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Danh sách tạm ứng lô hàng ${
          listFeesByInstalments[0]?.InstalmentsCategoryId === 2
            ? ""
            : listFeesByInstalments[0]?.InstalmentsCategoryName
              ? listFeesByInstalments[0]?.InstalmentsCategoryName
              : ""
        } ${this.props.match.params.name ? this.props.match.params.name : ""}.pdf`,
      );
  };

  onClickPrintPdf() {
    const docDefinition = this.createDocDefinition();
    pdfMake.createPdf(docDefinition).print();
  }

  onHandleSubmitUpdate = () => {
    let id = this.props.match.params.Id;
    const data = _.filter(this.props.listData, function (item) {
      return item.isChange === true;
    });
    const dataSubmit = data.map((el) => {
      return {
        ...el,

        Status: el.Status === true ? 1 : 2,
        Note: el.Note ? el.Note.replace(/\&nbsp;/g, "") : "",
        Quantity: el?.Quantity ? +el.Quantity : 0,
        TotalAmount: el?.TotalAmount ? el.TotalAmount : 0,
      };
    });
    this.props.actionUpdateDownPaymentOrder(id, dataSubmit);
  };

  getPayload(payload, consignmentContainerId) {
    const unitPrice = convertToNumber(payload.UnitPrice);
    const checkFeeCategoryId =
      payload.FeeCategoryId.label === "Phí khác" ||
      payload.FeeCategoryId.label === "Phí dịch vụ";
    const feeCategoryId = getValue(payload?.FeeCategoryId) ?? null;
    const feeCategoryInSelectFee = payload?.FeeCategory?.FeeCategoryId ?? null;
    const results = {
      ...payload,
      UnitId: payload.UnitId !== null ? parseInt(payload.UnitId) : null,
      FeeCategoryId: feeCategoryInSelectFee
        ? feeCategoryInSelectFee
        : feeCategoryId,
      Quantity: payload?.Quantity ? +payload.Quantity : null,
      UnitPrice: payload.UnitPrice ? parseInt(unitPrice) : null,
      StandardFeeId:
        payload.FeeCategory !== null
          ? !checkFeeCategoryId
            ? parseInt(payload.FeeCategory.value)
            : null
          : null,
      StandardFeeName:
        payload.FeeCategory !== null
          ? !checkFeeCategoryId
            ? payload.FeeCategory.label
            : null
          : null,
      FeeName: checkFeeCategoryId ? payload.FeeName : null,
      Abbr: !checkFeeCategoryId ? payload.FeeCategory.note : null,
      ContractUnitPrice: payload.UnitPrice ? parseInt(unitPrice) : null,
      ConsignmentContainerId: consignmentContainerId
        ? getValue(consignmentContainerId)
        : null,
      AccountantId: getValue(payload.AccountantId),
      Containers: payload?.ConsignmentContainerId?.map((item) => ({
        Id: getValue(item),
      })),
    };

    return results;
  }

  onHandleSubmit(payload, type) {
    const { modalStatus } = this.state;
    let payloadSubmit = this.getPayload(payload);

    if (modalStatus === "create") {
      let submitPromise;
      if (this.props.match.params.index === "first") {
        submitPromise = this.props.actionCreateDownPaymentOrder(
          this.props.match.params.Id,
          {
            ...payloadSubmit,
            Vat: +payloadSubmit.Vat,
          },
        );
      } else {
        submitPromise = this.props.createItemInPaymentAdded(
          this.props.match.params.Id,
          {
            ...payloadSubmit,
            Vat: +payloadSubmit.Vat,
            InstalmentId: parseInt(this.props.match.params.instalmentId),
          },
        );
      }
      submitPromise.then((res) => {
        if (type === BTN_SAVE_AND_CONTINUE) {
          this.props.change("downPaymentOrder", "Note", null);
          this.props.change("downPaymentOrder", "ConsignmentContainerId", null);
        } else {
          this.handleCloseModal();
        }
      });
    }
  }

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

  exportExel = () => {
    const { listFeesByInstalments } = this.props;
    downloadExcel(
      `dataExport`,
      `Thông tin tạm ứng ${
        listFeesByInstalments[0]?.InstalmentsCategoryId === 2
          ? ""
          : listFeesByInstalments[0]?.InstalmentsCategoryName
            ? listFeesByInstalments[0]?.InstalmentsCategoryName
            : ""
      } lô hàng ${this.props.match.params.name ? this.props.match.params.name : ""}.xlsx`,
      "Data",
      //   this.props.columns,
      columnHeaderExcel,
      `THÔNG TIN TẠM ỨNG ${
        listFeesByInstalments[0]?.InstalmentsCategoryId === 2
          ? ""
          : listFeesByInstalments[0]?.InstalmentsCategoryName
            ? listFeesByInstalments[0]?.InstalmentsCategoryName
            : ""
      } LÔ HÀNG ${this.props.match.params.name ? this.props.match.params.name : ""}`,
      this.props.dataItems,
      true,
      this.state.debitData,
    );
  };

  renderExportFile() {
    const { listFeesByInstalments } = this.props;
    const listData = this.props.listData;
    const billBookingNo = listData?.[0]?.BillBookingNo;
    const title =
      "Quản lý thông tin tạm ứng " +
      (listFeesByInstalments[0]?.InstalmentsCategoryId === 2
        ? ""
        : (listFeesByInstalments[0]?.InstalmentsCategoryName ?? "")) +
      `( Lô hàng ${replaceWithCharacter(this.props.match.params.name)}${
        billBookingNo ? `, Số vận đơn ${billBookingNo}` : ""
      }) `;
    return (
      <div>
        <Row>
          <Col md="4" xs="4">
            <HeaderCardTitleAndZoom title={title} />
          </Col>
          <Col md="8" xs="8">
            <div style={{ float: "right" }}>
              {listData && listData.length > 0 ? (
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

  handleApproval = async () => {
    let formData = new FormData();
    const name = this.props.match.params.name;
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
      Subject: "Tạm ứng lô hàng " + name,
      WorkingTypeId: WORKING_TYPE_DOWN_PAYMENT_ID,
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

  changeSetAllAccountant = (item) => {
    this.setState({ accountantSelected: item });
  };

  changeAllAcountant = () => {
    const { accountantSelected, advanceDate } = this.state;
    if (!accountantSelected && !advanceDate) return;
    this.props.changeAllAccountant({ accountantSelected, advanceDate });
    this.setState({
      isDisplayBtnChangeEdit: true,
      isDelete: false,
    });
  };

  getDisableErr() {
    const { listData } = this.props;
    let disabledErr = false;
    listData.forEach((item) => {
      if (item?.error) {
        Object.keys(item?.error).map((key) => {
          if (item?.error[key]) {
            disabledErr = true;
          }
        });
      }
    });
    return disabledErr;
  }

  handleOpenModalSplitFeeByContainer() {
    this.setState({
      isShowModalSplitFeeByContainer: true,
    });
  }

  handleCloseModalSplitFeeByContainer() {
    this.setState({
      isShowModalSplitFeeByContainer: false,
    });
  }

  handleSubmitUpdateSplitFeeByContainer = (
    value,
    listCheckbox = this.state.listCheckbox,
    isNoMultiple,
  ) => {
    const payload = {
      advanceOnConsignments: listCheckbox?.map((Id) => ({ Id: Id })),
      Containers: isNoMultiple
        ? value.map((Id) => ({ Id: Id }))
        : value?.ConsignmentContainerId?.map((item) => ({
            Id: getValue(item),
          })),
    };
    this.props
      .updateSplitFeeByContainer(payload)
      .then((res) => {
        const { params } = this.props.match;
        this.props.actionGetListFeesByInstalment(
          params.Id,
          params.instalmentId,
        );
        this.props.actionGetInstalmentById(params.instalmentId);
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

  renderSearchAddForm() {
    let { statusDownPayment, listFeesByInstalments, isUpdateSubmit } =
      this.props;
    const paymentItemOfListIsClosed =
      listFeesByInstalments[0]?.Status === false;
    const paymentItemIsNew =
      listFeesByInstalments &&
      listFeesByInstalments[0] &&
      listFeesByInstalments[0].InstalmentsCategoryId ===
        INSTALMENT_CATEGORY_ID_IS_NEW;
    const internalSettlementIsClose =
      statusDownPayment &&
      statusDownPayment.InternalSettlementStatusId ===
        INTERNAL_SETTLEMENT_STATUS_IS_CLOSED;
    // const paymenntStatusIsClosed =
    //   statusDownPayment && statusDownPayment.PaymentOnBehalfStatusId === DOWN_PAYMENT_STATUS_IS_CLOSE;
    const isDisablebtnCreate =
      paymentItemOfListIsClosed || internalSettlementIsClose;
    let disabledErr = this.getDisableErr();
    return (
      <Row className="align-items-center">
        <Col lg={3} md={3} sm={12} className="pr-0">
          <FormGroup>
            <Select
              options={this.props.listAll}
              placeholder="Người tạm ứng"
              className="cus_options_btn"
              onChange={this.changeSetAllAccountant}
              isClearable
            />
          </FormGroup>
        </Col>
        <Col lg={3} md={3} sm={12} className="pl-0">
          <FormGroup>
            <DatePicker
              size="large"
              showTime
              onOk={(item) => {
                this.setState({ advanceDate: initDateTimeForInputField(item) });
              }}
              placeholder="Ngày tạm ứng"
              type="datetime-local"
              className="cus_options_btn"
            />
          </FormGroup>
        </Col>
        {/* <Col lg={2} md={2} sm={3}>
          <FormGroup>
            <Select
              options={searchField}
              value={this.state.searchMode}
              onChange={(value) => this.setState({ searchMode: value })}
              placeholder="Chọn trường tìm kiếm"
            />
          </FormGroup>
        </Col> */}
        <Col lg={6} md={6} sm={12}>
          <div className="group_btn">
            {/* <Button
              disabled={this.state.listCheckbox.length === 0}
              className="float-right"
              color="success"
              onClick={() => this.handleOpenModalSplitFeeByContainer()}
            >
              <i className="fa fa-plus" /> Chọn số cont
            </Button> */}
            <Button
              color="success"
              onClick={this.createTeamplate}
              disabled={isDisablebtnCreate || paymentItemIsNew}
            >
              <i className="fa fa-plus-square " /> Tạo tạm ứng
            </Button>

            {/**check index params payment */}
            <Button
              color="success"
              onClick={() => this.handleOpenModal("create")}
              disabled={internalSettlementIsClose}
            >
              <i className="fa fa-plus" /> Thêm mới
            </Button>
            {/* <Button
              color="success"
              onClick={() => this.handleApproval()}
              // disabled={internalSettlementIsClose}
            >
              <i className="fa fa-plus" /> Đề xuất
            </Button> */}

            {this.state.isDisplayBtnChangeEdit && (
              <Button
                type="button"
                color="success"
                className=""
                onClick={this.onHandleSubmitUpdate}
                // disabled={(!isUpdateSubmit && internalSettlementIsClose) || !this.props.isUpdateSubmit}
                disabled={!isUpdateSubmit || disabledErr}
              >
                <i className="fa fa-save" /> Lưu
              </Button>
            )}
            <Button
              type="button"
              color="success"
              className=""
              onClick={this.changeAllAcountant}
              disabled={!this.state.accountantSelected && !this.state.advanceDate}
            >
              <i className="fa fa-user-circle-o" /> Chọn người, ngày tạm ứng
            </Button>
            
          </div>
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
                    instalmentId={this?.props?.match?.params?.Id ?? null}
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalUD}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload, type) =>
                      this.onHandleSubmit(payload, type)
                    }
                    assigneeOptions={this.props?.listAll ?? []}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  findDataConditionQuantityWeightChecked = (array) => {
    let result = _.filter(array, function (item) {
      return (
        item.ConditionQuantityWeightId === 2 && item.CheckSettlement === true
      );
    });
    return result;
  };

  checkDisableSaveButton(arr) {
    if (arr) {
      const result = arr.filter((el) => {
        return el.Status === true;
      });
      return result.length > 0 ? true : false;
    } else {
      return;
    }
  }

  checkCoditionIsPaymentExtends(status) {
    if (status) {
      return false;
    } else {
      return true;
    }
  }

  getClassNameFile(
    isPaymentExtends,
    item,
    isDisableQuantity,
    internalSettlementIsClosed,
  ) {
    const itemHasConditionWeightId = item.ConditionQuantityWeightId === 2;
    const classNameItemActive = "edit-content";
    if (isPaymentExtends) {
      if (internalSettlementIsClosed) {
        return "";
      } else {
        if (item.CheckSettlement) {
          return "";
        } else {
          return classNameItemActive;
        }
      }
    } else {
      const checkConditionItemHasWeightId =
        !item.CheckSettlement && !isDisableQuantity.length > 0;
      const checkConditionItemNotHasWeightId = !item.CheckSettlement;
      const conditionCheckClassName = itemHasConditionWeightId
        ? checkConditionItemHasWeightId
          ? classNameItemActive
          : ""
        : checkConditionItemNotHasWeightId
          ? classNameItemActive
          : "";
      const className = internalSettlementIsClosed
        ? ""
        : conditionCheckClassName;
      return className;
    }
  }

  checkConditionDisableField(
    isPaymentExtends,
    item,
    isDisableQuantity,
    internalSettlementIsClosed,
  ) {
    const itemHasConditionWeightId = item.ConditionQuantityWeightId === 2;
    if (isPaymentExtends) {
      if (internalSettlementIsClosed) {
        return true;
      } else {
        if (item.CheckSettlement) {
          return true;
        } else {
          return false;
        }
      }
    } else {
      const checkConditionItemHasWeightId =
        !item.CheckSettlement && !isDisableQuantity.length > 0;
      const checkConditionItemNotHasWeightId = !item.CheckSettlement;
      const isDisable = itemHasConditionWeightId
        ? checkConditionItemHasWeightId
          ? false
          : true
        : checkConditionItemNotHasWeightId
          ? false
          : true;
      const result = internalSettlementIsClosed ? true : isDisable;
      return result;
    }
  }

  handelChangeSelect(item, option, field) {
    this.props.changeSelectAction({ item, option, field });
    this.setState({
      isDisplayBtnChangeEdit: true,
      isDelete: false,
    });
  }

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
        style={{ width: "12%", height: 20 }}

        // checked={checked}
        // id={`checkbox${item?.Id || 'isAll'}`}
      />
    );
  }

  renderTableMapValue = (type, array, isDisableQuantity, isNonDisplay) => {
    let { statusDownPayment } = this.props;
    let isEditable =
      statusDownPayment.PaymentOnBehalfStatusId === DOWN_PAYMENT_STATUS_IS_OPEN;
    let arrayMapValue = this.findItemArrayByType(type, array);
    let arrayType1 = this.findItemArrayByType(CUSTOM_FEE_GROUP_TYPE, array);
    let arrayTypeOther = this.findItemArrayByType(
      UPFRONT_PAYMENT_FEE_GROUP_TYPE,
      array,
    );
    let arrayDepositShell = this.findItemArrayByType(
      DEPOSIT_SELL_FEE_GROUP_TYPE,
      array,
    );
    let totalAmount = this.renderTotalAmount(arrayMapValue, TYPE_NORMALS);
    let totalVat = this.renderTotalVat(arrayMapValue, TYPE_NORMALS);
    let totalAmountAndVat = totalAmount + totalVat;
    let totalAmountContract = this.renderTotalAmount(
      arrayMapValue,
      TYPE_CONTRACT,
    );
    let totalTwoFeeFirst = this.renderTotalPay(arrayType1, arrayTypeOther);
    let totalDepositShell = this.renderTotalPay([], arrayDepositShell);
    let totalTwoFeeFirstContract = this.renderTotalPayContract(
      arrayType1,
      arrayTypeOther,
    );
    let totalDepositShellContract = this.renderTotalPayContract(
      [],
      arrayDepositShell,
    );
    let totalPay = totalTwoFeeFirst + totalDepositShell;
    const getTotalPayAndVat = this.getTotalPayAndVat(
      arrayType1,
      arrayTypeOther,
      arrayDepositShell,
      totalPay,
    );
    let totalPayContract = totalTwoFeeFirstContract + totalDepositShellContract;

    const internalSettlementIsClosed =
      statusDownPayment &&
      statusDownPayment.InternalSettlementStatusId ===
        INTERNAL_SETTLEMENT_STATUS_IS_CLOSED;

    return (
      <React.Fragment>
        {arrayMapValue.length > 0
          ? arrayMapValue.map((el, i) => {
              const isPaymentExtends = this.checkCoditionIsPaymentExtends(
                el.Status,
              );
              const className = this.getClassNameFile(
                isPaymentExtends,
                el,
                isDisableQuantity,
                internalSettlementIsClosed,
              );
              const isDisableField = this.checkConditionDisableField(
                isPaymentExtends,
                el,
                isDisableQuantity,
                internalSettlementIsClosed,
              );
              const isDisableContSelect = el.Quantity && el.Quantity > 1;
              const isDisableAccountantSelect = el.IsSave;
              return (
                <React.Fragment key={i}>
                  <tr key={i} className="text-center td-item">
                    <td>{i + 1}</td>
                    <td className="text-left">{el.StandardFeeName}</td>
                    <td className="text-left">
                      {/* {el?.ConsignmentContainer?.ContSerialNo} */}
                      {isNonDisplay ? (
                        el?.ConsignmentContainers?.map(
                          (item) => item?.ContSerialNo,
                        ).join(", ")
                      ) : (
                        // <Select
                        //   options={this.props.customsCleanrances}
                        //   value={this.props.customsCleanrances.find(
                        //     (option) => el?.ConsignmentContainerId === option.value
                        //   )}
                        //   placeholder="Số cont"
                        //   isDisabled={isDisableContSelect || el.IsSave}
                        //   onChange={(item) => this.handelChangeSelect(el, item, 'ConsignmentContainerId')}
                        //   isClearable
                        // />

                        <CustomSelect
                          value={el.ConsignmentContainers?.map(
                            (item) => item?.Id,
                          )}
                          options={this.props.customsCleanrances}
                          onChange={(value) => {
                            this.handleSubmitUpdateSplitFeeByContainer(
                              value,
                              [el.Id],
                              true,
                            );
                          }}
                          mode="multiple"
                          showArrow
                          maxTagCount={1}
                          // tagRender={tagRender}
                          style={{
                            width: "100%",
                          }}
                        />
                      )}
                    </td>
                    <td>{el.Unit && el.Unit.Abbr ? el.Unit.Abbr : ""}</td>
                    <td>x</td>
                    <td>
                      <ContentEditable
                        id={`quality${i}${type}`}
                        className={className}
                        html={el.Quantity ? el.Quantity.toString() : "0"}
                        disabled={isDisableField}
                        onChange={(e) =>
                          this.handleChange(
                            el.Id,
                            "Quantity",
                            e,
                            el,
                            TYPE_NORMALS,
                          )
                        }
                        onKeyUp={(e) => this.onKeyUpField(el.Id, "Quantity", e)}
                        onKeyDown={(e) =>
                          this.handelOnPress(e, i, type, "Quantity")
                        }
                      />
                      {el.error !== undefined && el.error.Quantity !== "" ? (
                        <span className="error">{el.error.Quantity}</span>
                      ) : null}
                    </td>
                    <td>
                      <ContentEditable
                        id={`unit-price${i}${type}`}
                        className={`${className} fomat_currency`}
                        html={
                          el.UnitPrice
                            ? fommatCurrency(el.UnitPrice.toString())
                            : "0"
                        }
                        disabled={isDisableField}
                        onChange={(e) => {
                          this.handleChange(
                            el.Id,
                            "UnitPrice",
                            e,
                            el,
                            TYPE_NORMALS,
                            [el.Id, "ContractUnitPrice", e, el, TYPE_CONTRACT],
                          );
                        }}
                        onKeyUp={(e) => {
                          this.onKeyUpField(el.Id, "UnitPrice", e);
                          this.onKeyUpField(el.Id, "ContractUnitPrice", e);
                        }}
                        onKeyDown={(e) => {
                          this.handelOnPress(e, i, type, "UnitPrice");
                          this.handelOnPress(e, i, type, "ContractUnitPrice");
                        }}
                      />
                      {el.error !== undefined && el.error.UnitPrice !== "" ? (
                        <span className="error">{el.error.UnitPrice}</span>
                      ) : null}
                    </td>{" "}
                    {/* <td>
                      <ContentEditable
                        id={`vat${i}${type}`}
                        className={`${className}`}
                        html={el?.Vat ? el?.Vat?.toString() : ''}
                        disabled={isDisableField}
                        onChange={(e) => this.handleChange(el.Id, 'Vat', e, el, TYPE_NORMALS)}
                        //   onKeyUp={(e) => this.onKeyUpField(el.Id, "Vat", e)}
                        onKeyDown={(e) => this.handelOnPress(e, i, type, 'Vat')}
                      />
                      {el.error !== undefined && el.error.Vat !== '' ? (
                        <span className="error">{el.error.Vat}</span>
                      ) : null}
                    </td> */}
                    <td className="fomat_currency">
                      {String(
                        fommatCurrency(
                          parseInt(
                            (el.UnitPrice ? +el.UnitPrice : 0) *
                              (el.Quantity ? +el.Quantity : 0),
                            // *(1 + (el.Vat || 0) / 100)
                          ).toFixed(),
                        ),
                      )}
                    </td>
                    {/* Ẩn khỏi Namtraco */}
                    {/* <td>
                    <ContentEditable
                      id={`unit-price-contract${i}${type}`}
                      className={
                        this.props.match.params.index === 'first'
                          ? !el.CheckSettlement && el.Status === true
                            ? 'edit-content fomat_currency'
                            : 'fomat_currency'
                          : !el.CheckSettlement && el.Status === true
                          ? 'edit-content fomat_currency'
                          : 'fomat_currency'
                      }
                      html={el.ContractUnitPrice ? fommatCurrency(el.ContractUnitPrice.toString()) : '0'}
                      disabled={
                        this.props.match.params.index === 'first'
                          ? !el.CheckSettlement && el.Status === true
                            ? false
                            : true
                          : !el.CheckSettlement && el.Status === true
                          ? false
                          : true
                      }
                      onChange={(e) => this.handleChange(el.Id, 'ContractUnitPrice', e, el, TYPE_CONTRACT)}
                      onKeyUp={(e) => this.onKeyUpField(el.Id, 'ContractUnitPrice', e)}
                      onKeyDown={(e) => this.handelOnPress(e, i, type, 'ContractUnitPrice')}
                    />
                    {el.error !== undefined && el.error.ContractUnitPrice !== '' ? (
                      <span className="error">{el.error.ContractUnitPrice}</span>
                    ) : null}
                  </td>
                  <td className="fomat_currency">
                    {String(
                      fommatCurrency(
                        parseInt(el.ContractUnitPrice !== null ? el.ContractUnitPrice : 0) *
                          parseInt(el.Quantity !== null ? el.Quantity : 0)
                      )
                    )}
                  </td> */}
                    {/* <td>
                      <ContentEditable
                        id={`vat${i}${type}`}
                        className={`${className}`}
                        html={el.Vat ? el.Vat.toString() : ''}
                        disabled={isDisableField}
                        onChange={(e) => this.handleChange(el.Id, 'Vat', e, el, TYPE_NORMALS)}
                        //   onKeyUp={(e) => this.onKeyUpField(el.Id, "Vat", e)}
                        onKeyDown={(e) => this.handelOnPress(e, i, type, 'Vat')}
                      />
                      {el.error !== undefined && el.error.Vat !== '' ? (
                        <span className="error">{el.error.Vat}</span>
                      ) : null}
                    </td> */}
                    <td>
                      {isNonDisplay ? (
                        composeDriverName(el?.Accountant)
                      ) : (
                        <Select
                          options={this.props.listAll}
                          placeholder="Người nhận tạm ứng"
                          value={this.props.listAll.find(
                            (option) => el?.AccountantId === option.value,
                          )}
                          isDisabled={isDisableAccountantSelect}
                          onChange={(item) =>
                            this.handelChangeSelect(el, item, "AccountantId")
                          }
                          isClearable
                        />
                      )}
                    </td>
                    <td>
                      <DatePicker
                        size="large"
                        showTime
                        // defaultValue={el?.AdvanceDate ? dayjs(el?.AdvanceDate, 'YYYY-MM-DDTHH:mm:ss') : null}
                        value={
                          el?.AdvanceDate
                            ? dayjs(el?.AdvanceDate, "YYYY-MM-DDTHH:mm:ss")
                            : null
                        }
                        // value={getValueDateTime}
                        onOk={(item) => {
                          this.handelChangeSelect(
                            el,
                            initDateTimeForInputField(item),
                            "AdvanceDate",
                          );
                        }}
                        placeholder="Ngày tạm ứng"
                        type="datetime-local"
                      />
                    </td>
                    <td>
                      <ContentEditable
                        id={`note${i}${type}`}
                        className={`${className}`}
                        html={el.Note ? el.Note.toString() : ""}
                        disabled={isDisableField}
                        onChange={(e) =>
                          this.handleChange(el.Id, "Note", e, el, TYPE_NORMALS)
                        }
                        //   onKeyUp={(e) => this.onKeyUpField(el.Id, "Note", e)}
                        onKeyDown={(e) =>
                          this.handelOnPress(e, i, type, "Note")
                        }
                      />
                      {el.error !== undefined && el.error.Note !== "" ? (
                        <span className="error">{el.error.Note}</span>
                      ) : null}
                    </td>
                    <td>
                      <input
                        type="checkbox"
                        //   className="style-checkbox"
                        id={`check_${i}_${this.props.match.params.Id}`}
                        onChange={(e) =>
                          this.handleChange(
                            el.Id,
                            "CheckSettlement",
                            e?.target?.checked,
                            el,
                            TYPE_NORMALS,
                          )
                        }
                        checked={el.CheckSettlement}
                        disabled={el.IsSave}
                        style={{ width: "15%", height: 20 }}
                      />
                    </td>
                    <td>{this.renderCheckbox(el)}</td>
                    {this.state.isDelete &&
                    statusDownPayment.PaymentOnBehalfStatusId === 2 &&
                    !el.IsSave &&
                    el.Status === true ? (
                      <td className="text-center">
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
                      </td>
                    ) : (
                      <td className="text-center">
                        <Button
                          type="button"
                          className="button-action btn btn-secondary"
                          disabled
                        >
                          <i
                            className="fa fa-trash"
                            aria-hidden="true"
                          ></i>{" "}
                        </Button>
                      </td>
                    )}
                  </tr>
                </React.Fragment>
              );
            })
          : null}
        <tr className="total-td">
          <td></td>
          <td colSpan="6">
            {type === 1
              ? "Tổng định mức"
              : type === 2
                ? "Tổng chi hộ"
                : "Tổng cược vỏ"}
          </td>
          <td className="fomat_currency">{fommatCurrency(totalAmount)}</td>
          <td colSpan="6" className="fomat_currency"></td>
          {/* Ẩn cho Namtraco */}
          {/* <td colSpan=""></td>
          <td className="fomat_currency">{fommatCurrency(totalAmountContract)}</td>
          <td colSpan="5"></td> */}
        </tr>
        {/* <tr className="total-td">
          <td></td>
          <td colSpan="6">Tổng VAT</td>
          <td className="fomat_currency">{fommatCurrency(totalVat)}</td>
          <td colSpan="5" className="fomat_currency"></td>
        </tr> */}
        {/* <tr className="total-td">
          <td></td>
          <td colSpan="6">
            {type === 1 ? 'Tổng định mức sau VAT' : type === 2 ? 'Tổng chi hộ sau VAT' : 'Tổng cược vỏ sau VAT'}
          </td>
          <td className="fomat_currency">{fommatCurrency(totalAmountAndVat)}</td>
          <td colSpan="5" className="fomat_currency"></td>
        </tr> */}
        {type === 3 ? (
          <>
            {" "}
            <tr className="total-td">
              <td></td>
              <td colSpan="5">Tổng cộng (I+II+III)</td>
              <td></td>
              <td className="fomat_currency" colSpan="1">
                {fommatCurrency(totalPay)}
              </td>
              {/* Ẩn cho Namtraco */}
              {/* <td></td>
            <td className="fomat_currency" colSpan="1">
              {fommatCurrency(totalPayContract)}
            </td> */}
              <td colSpan="6">Thanh toán</td>
            </tr>
            {/* <tr className="total-td">
              <td></td>
              <td colSpan="6">Tổng cộng sau VAT (I+II+III)</td>
              <td className="fomat_currency" colSpan="1">
                {fommatCurrency(getTotalPayAndVat?.toFixed()) || 0}
              </td>
              <td colSpan="5"></td>
            </tr> */}
          </>
        ) : null}
      </React.Fragment>
    );
  };

  renderTableData() {
    let { statusDownPayment } = this.props;
    const listData = this.props.listData;
    const isCheckedConditionQuantityWeight =
      this.findDataConditionQuantityWeightChecked(listData);
    const userId = localStorage.getItem("employeeInfoId");
    const hiddenLinkDownPaymentOrder = this.props.accountant.find(
      (item) => item.Id === Number(userId),
    );
    // const checkDisableBtnSave = this.checkDisableSaveButton(listData);
    return (
      <React.Fragment>
        <React.Fragment>
          <Table bordered responsive id="dataTable">
            <thead>
              <tr className="text-center">
                <th>STT</th>
                <th>Nội dung chi phí</th>
                <th>Số cont</th>
                <th colSpan="3">ĐVT / Số lượng</th>
                <th>Đơn giá</th>
                {/* <th>Vat</th> Mẽ yêu cầu thêm */}
                <th>Thành tiền</th>
                {/* Ẩn khỏi Namtraco */}
                {/* <th>Đơn giá hợp đồng (VNĐ)</th>
                <th>Thành tiền hợp đồng (VNĐ)</th> */}
                <th>Người nhận tạm ứng</th>
                <th style={{ width: "15rem" }}>Ngày tạm ứng</th>
                <th>Ghi chú</th>
                <th>Trạng thái</th>
                <th>Chọn số cont</th>
                <th>Chức năng</th>
              </tr>
            </thead>
            <tbody>
              {listData !== undefined && listData.length > 0 ? (
                <React.Fragment>
                  <tr className="title-td">
                    <td className="text-center">I</td>
                    {/* Thay đổi cho Namtraco */}
                    {/* <td colSpan="11">Phí định mức hải quan</td> */}
                    <td colSpan="13">Phí định mức hải quan</td>
                  </tr>
                  {this.renderTableMapValue(
                    CUSTOM_FEE_GROUP_TYPE,
                    listData,
                    isCheckedConditionQuantityWeight,
                  )}
                  <tr className="title-td">
                    <td className="text-center">II</td>
                    {/* Thay đổi cho Namtraco */}
                    {/* <td colSpan="11">Phí chi hộ trả hộ</td> */}
                    <td colSpan="13">Phí chi hộ trả hộ</td>
                  </tr>
                  {this.renderTableMapValue(
                    UPFRONT_PAYMENT_FEE_GROUP_TYPE,
                    listData,
                    isCheckedConditionQuantityWeight,
                  )}
                  <tr className="title-td">
                    <td className="text-center">III</td>
                    {/* Thay đổi cho Namtraco */}
                    {/* <td colSpan="11">Phí cược vỏ</td> */}
                    <td colSpan="13">Phí cược vỏ</td>
                  </tr>
                  {this.renderTableMapValue(
                    DEPOSIT_SELL_FEE_GROUP_TYPE,
                    listData,
                    isCheckedConditionQuantityWeight,
                  )}
                </React.Fragment>
              ) : (
                <React.Fragment>
                  <tr>
                    <td className="text-center text-danger" colSpan="14">
                      Không có dữ liệu
                    </td>
                  </tr>
                </React.Fragment>
              )}
            </tbody>
          </Table>
          {hiddenLinkDownPaymentOrder ? (
            <Row>
              <Col className="float-right">
                <Link
                  className="link float-right"
                  to={`/accounting/settlement-customer/${this.props.match.params.Id}/${this.props.match.params.name}`}
                >
                  Quyết toán khách hàng
                </Link>
              </Col>
            </Row>
          ) : null}

          <Row>
            <Col className="float-right">
              <Link
                className="link float-right"
                to={`/accounting/settlement-of-order/${this.props.match.params.Id}/${this.props.match.params.name}`}
              >
                Quyết toán nội bộ
              </Link>
            </Col>
          </Row>
          <Row>
            <Col className="float-right">
              <Link
                className="link float-right"
                to={`/accounting/down-payment-order-list/${this.props.match.params.Id}/${this.props.match.params.name}`}
              >
                Danh sách tạm ứng
              </Link>
            </Col>
          </Row>
          {statusDownPayment &&
          statusDownPayment.TruckingTypeId === TRUCKING_TYPE_ID_IS_CONT ? (
            <Row>
              <Col className="float-right">
                <Link
                  className="link float-right"
                  to={`/management/transportation-plan/detail/${this.props.match.params.Id}`}
                >
                  Cập nhật danh sách Cont hàng
                </Link>
              </Col>
            </Row>
          ) : null}
        </React.Fragment>
      </React.Fragment>
    );
  }

  renderTableDataForExcel() {
    const { params } = this.props.match;
    const listData = this.props.listData;
    const isCheckedConditionQuantityWeight =
      this.findDataConditionQuantityWeightChecked(this.props.listData);
    const dataForExporting = listData?.filter(
      (item) => item.ActualUnitPrice > 0,
    );
    return (
      <React.Fragment>
        <React.Fragment>
          <div style={{ display: "none" }}>
            <Table bordered responsive id="dataExport">
              <thead>
                <tr className="text-center">
                  <th>STT</th>
                  <th>Nội dung chi phí</th>
                  <th>Số cont</th>
                  <th colSpan="3">ĐVT / Số lượng</th>
                  <th>Đơn giá</th>
                  <th>Thành tiền</th>
                  <th>Người nhận tạm ứng</th>
                  <th style={{ width: "15rem" }}>Ngày tạm ứng</th>
                  <th>Ghi chú</th>
                  <th>Trạng thái</th>
                  <th>Chọn số cont</th>
                  <th>Chức năng</th>
                </tr>
              </thead>
              <tbody>
                {dataForExporting !== undefined &&
                dataForExporting.length > 0 ? (
                  <React.Fragment>
                    <tr className="title-td">
                      <td className="text-center">I</td>
                      <td colSpan="13">Phí định mức hải quan</td>
                    </tr>
                    {this.renderTableMapValue(
                      CUSTOM_FEE_GROUP_TYPE,
                      dataForExporting,
                      isCheckedConditionQuantityWeight,
                      true,
                    )}
                    <tr className="title-td">
                      <td className="text-center">II</td>
                      <td colSpan="13">Phí chi hộ trả hộ</td>
                    </tr>
                    {this.renderTableMapValue(
                      UPFRONT_PAYMENT_FEE_GROUP_TYPE,
                      dataForExporting,
                      isCheckedConditionQuantityWeight,
                      true,
                    )}
                    <tr className="title-td">
                      <td className="text-center">III</td>
                      <td colSpan="13">Phí cược vỏ</td>
                    </tr>
                    {this.renderTableMapValue(
                      DEPOSIT_SELL_FEE_GROUP_TYPE,
                      dataForExporting,
                      isCheckedConditionQuantityWeight,
                      true,
                    )}
                  </React.Fragment>
                ) : (
                  <React.Fragment>
                    <tr>
                      <td className="text-center text-danger" colSpan="12">
                        Không có dữ liệu
                      </td>
                    </tr>
                  </React.Fragment>
                )}
              </tbody>
            </Table>
          </div>
        </React.Fragment>
      </React.Fragment>
    );
  }

  render() {
    // this.checkIndexParams(this.props.match.params.index);
    const { params } = this.props.match;
    if (params.index === "first" || params.index === "not") {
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
                    {this.renderHeaderTable()}
                    {this.renderTableData()}
                    {this.renderTableDataForExcel()}
                    {this.renderModalSplitFeeByContainer()}
                  </CardBody>
                </Card>
              </Col>
            </Row>
          </OverlayWrapper>
        </div>
      );
    } else {
      return <Redirect to={"/dashboard"} />;
    }
  }
}
const mapStateToProps = (state) => ({
  ...state,
  listData: state.downPaymentOrder.listData,
  loading: state.downPaymentOrder.loading || state.settingInfoStore.loading,
  typeMessage:
    state.downPaymentOrder.typeMessage || state.downPaymentOrder.typeMessage,
  message: state.downPaymentOrder.message || state.settingInfoStore.message,
  isShowMessage:
    state.downPaymentOrder.isShowMessage ||
    state.settingInfoStore.isShowMessage,
  isCloseModal: state.downPaymentOrder.isCloseModal,
  isUpdateSubmit: state.downPaymentOrder.isUpdateSubmit,
  statusDownPayment: state.downPaymentOrder.statusDownPayment,
  dataItems: state.settingInfoStore.dataItems,
  extension: state.downPaymentOrder.extension,
  isReload: state.downPaymentOrder.isReload,
  listInstalmentFees: state.listPaymentOrderStore.listInstalmentFees,
  listFeesByInstalments: state.listPaymentOrderStore.listFeesByInstalments,
  accountant: normalizeToOptions(
    state.employeesReducer.accountant,
    composeDriverName,
  ),
  customsCleanrances: normalizeToOptions(
    state?.transportationPlanStore?.containers ?? [],
    "ContSerialNo",
  ),
  listAll: normalizeToOptions(
    state.employeesReducer.listAll,
    composeDriverName,
  ),
  // assigneeOptions: normalizeToOptions(state.employeesReducer.listAll, composeDriverName),
  // customerService: normalizeToOptions(state.employeesReducer.customerService, composeDriverName),
});

const mapDispatchToProps = (dispatch) => {
  return {
    createTamplate: (consigmentid) => dispatch(createTamplate(consigmentid)),
    actionCreateDownPaymentOrder: (id, params) =>
      dispatch(actionCreateDownPaymentOrder(id, params)),
    actionUpdateDownPaymentOrder: (id, params) => {
      dispatch(actionUpdateDownPaymentOrder(id, params));
    },
    actionDeleteDownPaymentOrder: (id) =>
      dispatch(actionDeleteDownPaymentOrder(id)),
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    getListDownpaymentOrder: (id) => {
      dispatch(getListDownpaymentOrder(id));
    },
    changeDataEditTable: (
      id,
      fieldName,
      value,
      error,
      isConditionQuantityWeight,
      acceptDecimal,
    ) => {
      dispatch(
        changeDataEditTable(
          id,
          fieldName,
          value,
          error,
          isConditionQuantityWeight,
          acceptDecimal,
        ),
      );
    },
    changeDataEditUnitPriceContract: (
      id,
      fieldName,
      value,
      error,
      isConditionQuantityWeight,
      acceptDecimal,
    ) => {
      dispatch(
        changeDataEditUnitPriceContract(
          id,
          fieldName,
          value,
          error,
          isConditionQuantityWeight,
          acceptDecimal,
        ),
      );
    },
    onKeyUpActionsField: (id, isFocusTotal) => {
      dispatch(onKeyUpActionsField(id, isFocusTotal));
    },
    getSettingInfoByGroupId: (id) => {
      dispatch(getSettingInfoByGroupId(id));
    },
    getListPaymentAdded: (consignmentId, instalmentId) => {
      dispatch(getListPaymentAdded(consignmentId, instalmentId));
    },
    createItemInPaymentAdded: (id, data) =>
      dispatch(createItemInPaymentAdded(id, data)),
    searchOrderManagementOutputPerPage: (payload, pageNo, pageSize, type) =>
      dispatch(
        actionSearchOrderManagementInputPerPage(
          payload,
          pageNo,
          pageSize,
          type,
        ),
      ),
    actionGetInstalmentFees: (consignmentId, instalmentsCategoryId) =>
      dispatch(getInstalmentFees(consignmentId, instalmentsCategoryId)),
    actionGetInstalmentById: (instalmentId) =>
      dispatch(getInstalmentById(instalmentId)),
    actionGetListFeesByInstalment: (consignmentId, instalmentId) =>
      dispatch(getListFeesByInstalment(consignmentId, instalmentId)),
    createWorking: (payload) => dispatch(createWorking(payload)),
    change: (formName, field, value) =>
      dispatch(change(formName, field, value)),
    actionGetOrderManagementInputByID: (id) =>
      dispatch(actionGetOrderManagementInputByID(id)),
    getEmployeesByPosition: (id) => dispatch(getEmployeesByPosition(id)),
    getDispatchContainers: (id) =>
      dispatch(actionGetTransportationPlanListByConsignmentID(id)),
    changeAllAccountant: (accountant) =>
      dispatch(changeAllAccountant(accountant)),
    changeSelectAction: (payload) => dispatch(changeSelectAction(payload)),
    updateSplitFeeByContainer: (payload) =>
      dispatch(updateSplitFeeByContainer(payload)),
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(DownPaymentOfOrderManagement);
