import React, { Fragment } from "react";
import ContentEditable from "react-contenteditable";
import { connect } from "react-redux";
import { withRouter } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Input,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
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
  actionGetTransportationPlanListByConsignmentID,
  actionGetTruckingFeeByConsignmentId,
  actionSearchTruckingFee,
  actionUpdateAddingTruckingFee,
  deleteDataSettlementCustomers,
  sendEmail,
  setCloseEmailModal,
  setOpenEmailModal,
  updateShowAlert,
  updateSplitFeeByContainer,
} from "actions";
import { actionUpdateStatusSettlement } from "actions/accounting/settlementFollowCustomer";
import { updateCompanyPaidWeightLoss } from "actions/driverSalaryInfo";
import {
  actionGetOrderManagementInputByID,
  actionSearchOrderManagementInputPerPage,
} from "actions/ordermanagement";
import { getDeliveryDetailDate } from "actions/report/deliveryDetailReport";
import {
  getAllSettingInfo,
  getSettingInfoByGroupId,
} from "actions/settingInfo";
import {
  actionChangeFeeCategoryInSettlementCustomer,
  actionCreateDataSettlementCustomer,
  actionGetSummaryDataEx,
  actionUpdateSettlementCustumers,
  changeEditTableFieldSettlement,
  createTemplate,
  customerSettlementTotalfee,
  getConsignmentInfoById,
  getList,
  onKeyUpActionsFieldSettlement,
  setValueDefaultPropsDataFee,
  updateConsignmentInfoExtends,
} from "actions/settlementFollowCustomer";
import { Checkbox, Select, Tooltip } from "antd";
import { downloadExcel } from "commons/exportUtils";
import { convertToNumber } from "commons/formatedNumber";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  caculatorTotalColumns,
  checkStatusRejectPromise,
  debounce,
  formmatDateToDDMMYYYYY,
  getModeSettings,
  isNull,
  isNullOrEmpty,
  renderHeaderReportPrint,
  replaceWithCharacter,
} from "commons/utils";
import {
  checkValidateVAT,
  checkValueField,
  fommatCurrency,
} from "commons/ValidateEditable";
import { minMaxNumber } from "commons/ValidateType";
import {
  CONSIGNMENT_STATUS_IS_CLOSE,
  DISPLAY_DETAIL_INFO_SETTLEMET_CUSTOMERS_MODE,
  GROUP_SETTING_INFOS,
  LINK_END_DISABLE_EDIT_CONTENT,
  SETTLEMENT_STATUS_IS_OPEN,
  TIME_SHOW_ALERT_MESS,
  TRUCKING_TYPE_ID_IS_CONT,
  TRUCKING_TYPE_ID_IS_NOT_CONT,
} from "const/common";
import { iconCard, titleSpan } from "const/styleConstant";
import _ from "lodash";
import moment from "moment";
import { convertDataDelivery } from "Pages/SettlementCustomers/ListExamples/Examples1/utils";
import {
  TITLE_GROUP_SUMMARY_TAB,
  TYPE_IS_CHUNG_TU,
  TYPE_IS_CUOC_VC,
  TYPE_IS_OTHER_FEE,
  TYPE_IS_OVER_TIME,
  TYPE_IS_PHI_DV,
  TYPE_IS_PHI_DV_EXTENDS,
  TYPE_SELECT_CHUNG_TU,
  TYPE_SELECT_DICH_VU,
  TYPE_SELECT_TRA_HO,
} from "Pages/SettlementCustomers/utils";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { OverlayWrapper } from "views/ConditionalWrapper";
import CustomAlert from "views/CustomAlert";
import DeletePopConfirm from "views/DeletePopConfirm/DeletePopConfirm";
import EmailForm from "views/EmailForm/index";

import {
  columnBehaft,
  columnBehaftNotHasDetail,
  columnCustom,
  columnCustomNotHasDeatail,
  columnCustomWithNotCont,
  columnCustomWithNotContNotHasDetail,
  columnHeader,
  columnHeaderNotCont,
  columnHeaderNotContExcel,
  columnHeaderNotContNotHasDetail,
  columnHeaderNotHasDetail,
  columnLincese,
  columnLinceseNotHasDetail,
  feeRow,
  feeRowLincese,
  feeRowWithNotCont,
  styleExportFile,
  totalColumn,
} from "./columRenderFile";
import ConfirmMoveForm from "./confirmMove";
import {
  createDocReduceFee,
  createDocReduceFeeCar,
  renderReduceFeeCar,
  renderReduceFeeTotal,
  TABLE_COLUMNS,
} from "./extendsReport";
import MyForm from "./form";
import FormSplitFeeByContainer from "./FormSplitFeeByContainer";
import FormUpdateConsignment, { typePrints } from "./formUpdateConsignment";

import "react-toastify/dist/ReactToastify.css";
import "./style.css";
import { DollarOutlined, FileExcelOutlined, FilePdfOutlined, MailOutlined, PrinterOutlined } from '@ant-design/icons';
pdfMake.vfs = pdfFonts;
var columns = [];
export const fieldToCaculatorTotal = [
  "DeliveryWeight",
  "ScaledOverallDeliveryWeight",
  "ReceiveWeight",
  "ScaledOverallReceiveWeight",
  "Diff",
  "TotalDiff",
  "ReduceLimit",
  "ReduceOutLimit",
];
const PRINT_TYPE_INCLUDE_TRANSPORT_FEE = 1;
const MIN = 0.001;
const MAX = 100000;
const validator = minMaxNumber(MIN, MAX, "");
class SettlementFollowCusDefault extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      isDisplayBtnChangeEdit: false,
      isShowModal: false,
      debitData: {},
      showSearch: false,
      active: 0,
      isShowModalConfirm: false,
      isShowModalConfirmInsertBillNo: false,
      isOpenEmail: false,
      typePrint: typePrints[0],
      idSelectedList: {},
      isShowModalMoveSelect: false,
      moveItemSelected: null,
      pageOrientation: "portrait",
      listCheckbox: [],
      isShowModalSplitFeeByContainer: false,
    };
  }

  componentDidMount() {
    this.props.getSettingInfoByGroupId(2);
    this.props.getDispatchContainers(this?.props?.match?.params?.orderId);
    this.props
      .getConsignmentInfoById(this?.props?.match?.params?.orderId ?? null)
      .then((res) => {
        // kt xem lo đã ấn tạo QTKH chưa
        const consignment = res?.value?.data?.data;
        const InternalSettlementClosingDate =
          consignment?.InternalSettlementClosingDate;
        if (!InternalSettlementClosingDate) {
          this.props.createTemplate(
            this?.props?.match?.params?.orderId ?? null,
          );
        }
        const debitData = consignment ? consignment : " ";
        this.setState({
          debitData: {
            DeliveryDate: debitData.DeliveryDate || "",
            CustomClearanceDate: debitData.CustomClearanceDate || "",
            mess: debitData.Customer?.CustomerName
              ? debitData.Customer.CustomerName.toUpperCase()
              : "",
            ConsignmentCode: debitData.ConsignmentCode
              ? debitData.ConsignmentCode
              : "",
            CustomsDeclarationNo: debitData.CustomsDeclarationNo
              ? debitData.CustomsDeclarationNo
              : "",
            VesselNo: debitData.VesselNo ? debitData.VesselNo : "",
            PortDeport:
              debitData.GoodTypeId === 1
                ? debitData.PortDeport?.Address
                  ? debitData.PortDeport.Address
                  : ""
                : debitData.Destination
                  ? debitData.Destination.Address
                  : "",
            Destination:
              debitData.GoodTypeId === 1
                ? debitData.Destination
                  ? debitData.Destination.Address
                  : ""
                : debitData.PortDeport?.Address
                  ? debitData.PortDeport.Address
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
            CustomsDeclarationDate: debitData.CustomsDeclarationDate || "",
            GoodsName: debitData.Good ? debitData.Good.GoodsName : "",
          },
        });
      });
    this.processingDataFromServer();
    this.props.getDeliveryDetailDate(
      this?.props?.match?.params?.orderId ?? null,
    );
    this.props.actionGetSummaryDataEx(
      this?.props?.match?.params?.orderId ?? null,
    );

    this.props.getAllSettingInfo();
  }

  processingDataFromServer() {
    Promise.all([
      this.props.getTruckingFeeByConsignmentId(
        this?.props?.match?.params?.orderId ?? null,
      ),
      this.props.getList(this?.props?.match?.params?.orderId ?? null),
    ])
      .then((res) => {
        const typePrint = this.state.typePrint;
        const transportFee = res[0]?.value?.data?.data ?? [];
        const feeNormal = res[1]?.value?.data?.data?.data?.data ?? [];
        //2 api ghép lại
        // const listAddingFee = getAddingFee(transportFee);
        // const addingFeeMerged = mergeListAddingFees(listAddingFee);
        // const findAddingFeePassCondition = findFeesHasTotalAmount(addingFeeMerged);
        // const mapModalTransportFee = mapmodalTransportFee(findAddingFeePassCondition, typePrint);
        // const dataHasNotTransportFee = feeNormal.filter((el) => {
        //   return el.FeeCategoryId !== TYPE_IS_CUOC_VC;
        // });
        // const fee = [...dataHasNotTransportFee, ...mapModalTransportFee];
        //dùng 1 api
        const fee = feeNormal;
        this.props.setValueDefaultPropsDataFee(fee);
      })
      .catch();
  }

  UNSAFE_componentWillUpdate(nextProps, nextState) {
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
      //   this.props.getList(this?.props?.match?.params?.orderId ?? null);
      this.processingDataFromServer();
      this.props.getConsignmentInfoById(
        this?.props?.match?.params?.orderId ?? null,
      );
    }
    if (
      nextProps.listData !== this.props.listData &&
      nextProps.listData.length
    ) {
      const idSelectedList = {};
      nextProps.listData.forEach((item) => {
        idSelectedList[item.Id] = item.SelectedInCustomerSettlement || false;
        const doc = document.getElementById(`checkbox${item.Id}`);
        if (doc) {
          doc.checked = item.SelectedInCustomerSettlement || false;
        }
      });
      idSelectedList.isAll = !Object.keys(idSelectedList).some(
        (field) => !idSelectedList[field],
      );
      this.setState({ idSelectedList });
    }
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevState.idSelectedList?.isAll !== this.state.idSelectedList?.isAll) {
      const { idSelectedList } = this.state;
      const doc = document.getElementById(`checkboxisAll`);
      doc.checked = idSelectedList.isAll;
    }
  }

  handleOpenModal() {
    this.setState({
      isShowModal: !this.state.isShowModal,
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false,
    });
  }

  handleOpenModalConfirm() {
    this.setState({
      isShowModalConfirm: !this.state.isShowModalConfirm,
    });
  }

  handleCloseModalConfirm() {
    this.setState({
      isShowModalConfirm: false,
    });
  }

  handleOpenModalConfirmInsertBillNo() {
    this.setState({
      isShowModalConfirmInsertBillNo:
        !this.state.isShowModalConfirmInsertBillNo,
    });
  }

  handleCloseModalConfirmInsertBillNo() {
    this.setState({
      isShowModalConfirmInsertBillNo: false,
    });
  }

  total = (accumulator, currentValue) => {
    return parseFloat(accumulator) + parseFloat(currentValue);
  };

  renderActualTotalAmount = (array, fieldName = "ContractTotalAmount") => {
    if (array.length === 0) return 0;
    const result = array.reduce((sum, el) => (sum += el[fieldName] || 0), 0);
    return result;
  };

  renderTotalPay = (arr1, arr2, fieldName1, fieldName2) => {
    const total1 = this.renderActualTotalAmount(arr1, fieldName1);
    const total2 = this.renderActualTotalAmount(arr2, fieldName2);
    const vatNumber = this.props?.consignmentInfos?.Vat ?? 0;
    const total = parseFloat(total1) + parseFloat(total2);
    return total;
  };

  findDataByType = (arr, type) => {
    let result = _.filter(arr, function (item) {
      if (type === TYPE_SELECT_DICH_VU) {
        return (
          item.FeeCategoryId === TYPE_IS_PHI_DV ||
          item.FeeCategoryId === TYPE_IS_CUOC_VC ||
          item.FeeCategoryId === TYPE_IS_OVER_TIME ||
          item.FeeCategoryId === TYPE_IS_PHI_DV_EXTENDS ||
          item.FeeCategoryId === TYPE_IS_OTHER_FEE
        );
      } else if (type === TYPE_SELECT_CHUNG_TU) {
        return item.FeeCategoryId === TYPE_IS_CHUNG_TU;
      } else {
        return (
          item.FeeCategoryId !== TYPE_IS_CHUNG_TU &&
          item.FeeCategoryId !== TYPE_IS_PHI_DV &&
          item.FeeCategoryId !== TYPE_IS_CUOC_VC &&
          item.FeeCategoryId !== TYPE_IS_OVER_TIME &&
          item.FeeCategoryId !== TYPE_IS_PHI_DV_EXTENDS &&
          item.FeeCategoryId !== TYPE_IS_OTHER_FEE
        );
      }
    });
    return result;
  };

  onClickCreateTamplte = () => {
    this.props.createTemplate(this?.props?.match?.params?.orderId ?? null);
  };

  onClickSelectTemplate = () => {
    this.props.onSelectTemplate();
  };

  mapValueDisplayDocument = (value, indexValue, i, type, item) => {
    switch (indexValue) {
      case "no":
        return i + 1;
      case "cnst":
        return "x";
      case "ActualQuantity":
        return value;
      case "Unit":
        return value?.UnitName ?? "-";
      case "ActualUnitPrice":
        return fommatCurrency(value);
      case "ActualTotalAmount":
        return fommatCurrency(value);
      case "ContractTotalAmount":
        return fommatCurrency(item?.ContractUnitPrice * item?.ActualQuantity);
      case "ContractUnitPrice":
        return fommatCurrency(value);
      case "Route":
        return value?.RouteName ?? "-";
      case "Udf":
        return "-";
      case "Vat":
        return value;
      case "ConsignmentContainer": // nếu là phí không theo chuyến thì lấy .Container?.ContSerialNo
        return item?.ConsignmentContainers?.map(
          (item) => item?.ContSerialNo,
        ).join(", "); // yc Sơn Trần > sếp
      // return value?.length > 0 ? value : item?.Container?.ContSerialNo ?? ''; // yc Sơn Trần > sếp
      case "ContSerialNo":
        return item?.ConsignmentContainers?.map(
          (item) => item?.ContSerialNo,
        ).join(", "); // yc Sơn Trần > sếp
      // return value?.length > 0 ? value : item?.Container?.ContSerialNo ?? ''; // yc Sơn Trần > sếp
      default:
        return typeof value == "string" ? value : "";
    }
  };

  mapValueDisplayDocumentWithNotCont = (value, indexValue, i, data) => {
    switch (indexValue) {
      case "no":
        return i + 1;
      case "cnst":
        return "x";
      case "Unit":
        return value?.UnitName ?? "-";
      case "ActualUnitPrice":
        return fommatCurrency(value);
      case "ActualTotalAmount":
        return fommatCurrency(data.ActualUnitPrice * data.ActualQuantity);
      case "ContractTotalAmount":
        return fommatCurrency(data.ContractUnitPrice * data.ActualQuantity);
      case "ContractUnitPrice":
        return fommatCurrency(value);
      case "Route":
        return value?.RouteName ?? "-";
      case "DeliveryWeight":
        return data.StandardFeeName === "Cước vận chuyển"
          ? data.ReceiveWeight
            ? data.ReceiveWeight
            : ""
          : "-";
      case "ReceiveWeight":
        return data.StandardFeeName === "Cước vận chuyển"
          ? data.DeliveryWeight
            ? data.DeliveryWeight
            : ""
          : "-";
      case "Continue":
        return data.StandardFeeName === "Cước vận chuyển"
          ? data.DeliveryWeight && data.ReceiveWeight
            ? parseFloat(data.ReceiveWeight) - parseFloat(data.DeliveryWeight)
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

  fillRowSpan(data, columns, index, type, isDisplayDetailInfoColumns) {
    // const fieldFomatCurrency = ['ActualUnitPrice', 'ActualTotalAmount'];
    const fieldFomatCurrency = ["ContractUnitPrice", "ContractTotalAmount"];
    const alignmentCenter = ["no"];
    const result = [];
    const height = data.ConsignmentContainer.length; // không có trackingPlanId thì k có ConsignmentContainer

    if (height === 0) {
      let arr = [];
      columns.forEach((column, columnIndex) => {
        arr[columnIndex] = [];
        const value = this.mapValueDisplayDocument(
          data[column.index],
          column.index,
          index,
          type,
          data,
        );
        arr[columnIndex].push({
          text: value ? value : "",
          style: fieldFomatCurrency.includes(column.index)
            ? "fomat_currency"
            : alignmentCenter.includes(column.index)
              ? "number_format"
              : "",
          fontSize: 10,
        });
      });
      result.push(arr);
    } else {
      for (let i = 0; i < height; i++) {
        result[i] = [];
        if (isDisplayDetailInfoColumns) {
          columns.forEach((column, columnIndex) => {
            if (columnIndex === 2) {
              const value = data.ConsignmentContainer[i].ContSerialNo;
              result[i].push({ text: value, fontSize: 10 });
            } else if (columnIndex === 3 || columnIndex === 5) {
              const value = "x";
              result[i].push({ text: value, fontSize: 10 });
            } else if (columnIndex === 4) {
              result[i].push(1);
            } else if (columnIndex === 6) {
              const value =
                data.ConsignmentContainer[i].Unit !== null
                  ? data.ConsignmentContainer[i].Unit.UnitName
                  : "-";
              result[i].push({ text: value, fontSize: 10 });
            } else {
              if (0 === i) {
                const value = this.mapValueDisplayDocument(
                  data[column.index],
                  column.index,
                  index,
                  type,
                  data,
                );
                result[i].push({
                  text: value,
                  rowSpan: data.ConsignmentContainer.length,
                  style: fieldFomatCurrency.includes(column.index)
                    ? "fomat_currency"
                    : alignmentCenter.includes(column.index)
                      ? "number_format"
                      : "",
                  fontSize: 10,
                });
              } else {
                result[i].push("");
              }
            }
          });
        } else {
          columns.forEach((column, columnIndex) => {
            if (0 === i) {
              const value = this.mapValueDisplayDocument(
                data[column.index],
                column.index,
                index,
                type,
                data,
              );
              result[i].push({
                text: value,
                rowSpan: data.ConsignmentContainer.length,
                style: fieldFomatCurrency.includes(column.index)
                  ? "fomat_currency"
                  : alignmentCenter.includes(column.index)
                    ? "number_format"
                    : "",
                fontSize: 10,
              });
            } else {
              result[i].push("");
            }
          });
        }
      }
    }
    return result;
  }

  createTableDataDataSetWithNotCont(arr, isDisplayDetailInfoColumns) {
    // const fieldFomatCurrency = ['ActualUnitPrice', 'ActualTotalAmount'];
    const fieldFomatCurrency = ["ContractUnitPrice", "ContractTotalAmount"];
    const alignmentCenter = ["no", "Unit", "ActualQuantity"];
    const columns = isDisplayDetailInfoColumns
      ? columnCustomWithNotCont
      : columnCustomWithNotContNotHasDetail;
    // console.log(columns);
    return arr.map((data, index) => {
      return columns.map((column) => {
        return {
          text: this.mapValueDisplayDocumentWithNotCont(
            data[column.index],
            column.index,
            index,
            data,
          ),
          style: fieldFomatCurrency.includes(column.index)
            ? "fomat_currency"
            : alignmentCenter.includes(column.index)
              ? "number_format"
              : "",
          // alignment: fieldFomatCurrency.includes(column.index)
          //   ? 'right'

          //   ? 'center'
          //   : 'left',
          fontSize: 10,
        };
      });
    });
  }

  createTableDataDataSet(arr, type, isDisplayDetailInfoColumns, tableIndex) {
    // const fieldFomatCurrency = ['ActualUnitPrice', 'ActualTotalAmount'];
    const fieldFomatCurrency = ["ContractUnitPrice", "ContractTotalAmount"];
    const alignmentCenter = ["no", "Unit", "ActualQuantity"];
    if (type === TYPE_IS_PHI_DV || type === TYPE_IS_CUOC_VC) {
      columns = isDisplayDetailInfoColumns
        ? columnCustom
        : columnCustomNotHasDeatail;
    } else if (type === TYPE_SELECT_CHUNG_TU) {
      columns = isDisplayDetailInfoColumns
        ? columnLincese
        : columnLinceseNotHasDetail;
    } else {
      columns = isDisplayDetailInfoColumns
        ? columnBehaft
        : columnBehaftNotHasDetail;
    }

    const result = [];
    arr.forEach((data, index) => {
      if (TYPE_IS_CUOC_VC === type) {
        const consignmentResult = this.fillRowSpan(
          data,
          columns,
          tableIndex + index,
          type,
          isDisplayDetailInfoColumns,
        );
        result.push(...consignmentResult);
      } else {
        const normalResult = columns.map((column) => {
          // console.log(this.mapValueDisplayDocument(data[column.index], column.index, index, type, data))
          return {
            text: this.mapValueDisplayDocument(
              data[column.index],
              column.index,
              index,
              type,
              data,
            ),
            style: fieldFomatCurrency.includes(column.index)
              ? "fomat_currency"
              : alignmentCenter.includes(column.index)
                ? "number_format"
                : "",
            fontSize: 10,
          };
        });
        result.push(normalResult);
      }
    });
    return result;
  }

  createDataTableForPrintReducerFeeCar() {
    const { summaryDatas } = this.props;
    const rows = createDocReduceFeeCar(
      TITLE_GROUP_SUMMARY_TAB[2].columns,
      summaryDatas,
    );
    return rows;
  }

  createDocDefinition() {
    const fieldUnitPrice = "ContractUnitPrice";
    const fieldTotalMoney = "ContractTotalAmount";
    const { extension, consignmentInfos, deliveryData, dataItems } = this.props;
    //TODO: 2021/05/13 Chinhnv get setting display detail columns mode
    const isDisplayDetailInfoColumns = this.getDisplayDetailColumnsMode();
    // let listData = this.props.listData;
    const { idSelectedList } = this.state;
    let listData = this.props.listData.filter(
      (item) => idSelectedList[item.Id],
    );
    // console.log(listData);
    // remove phí = 0
    listData = listData.filter((item) => item[fieldTotalMoney]);
    const forwarderSetting = this.props.allSettingInfos.find(
      (e) => e.Name === "ForwarderSetting",
    );
    let dataFeecustom = this.findDataByType(listData, TYPE_SELECT_DICH_VU);
    const dataFollowTypePrint =
      getValue(this.state.typePrint) !== PRINT_TYPE_INCLUDE_TRANSPORT_FEE
        ? _.filter(dataFeecustom, function (item) {
            return item.FeeCategoryId !== TYPE_IS_CUOC_VC;
          })
        : dataFeecustom;
    const data = convertDataDelivery(deliveryData, consignmentInfos);
    let dataCustom = _.filter(listData, function (item) {
      return (
        item.FeeCategoryId === TYPE_IS_PHI_DV ||
        item.FeeCategoryId === TYPE_IS_OVER_TIME ||
        item.FeeCategoryId === TYPE_IS_PHI_DV_EXTENDS ||
        item.FeeCategoryId === TYPE_IS_OTHER_FEE
      );
    });
    let dataTransport =
      getValue(this.state.typePrint) === PRINT_TYPE_INCLUDE_TRANSPORT_FEE
        ? _.filter(listData, function (item) {
            return item.FeeCategoryId === TYPE_IS_CUOC_VC;
          })
        : [];
    const dataBehaft = this.findDataByType(listData, TYPE_SELECT_TRA_HO);
    const { total, sumVAt } = this.renderActualTotalAmount2(dataFeecustom);
    const vatValue = sumVAt;

    const totalCustomFee = total;
    const vatNumber = this.props?.consignmentInfos?.Vat ?? 0;
    // const vatValue = (totalCustomFee * vatNumber) / 100;
    const totalServiceFee = totalCustomFee + vatValue;
    const totalBehaftFee = this.renderActualTotalAmount(
      dataBehaft,
      fieldTotalMoney,
    );
    const totalPay = this.renderTotalPay(
      dataFollowTypePrint,
      dataBehaft,
      undefined,
      fieldTotalMoney,
    );
    const dataLincense = this.findDataByType(listData, TYPE_SELECT_CHUNG_TU);
    const totalLincense = this.renderActualTotalAmount(
      dataLincense,
      fieldTotalMoney,
    );
    const arrCustom = this.createTableDataDataSet(
      dataCustom,
      TYPE_IS_PHI_DV,
      isDisplayDetailInfoColumns,
      0,
    );

    const totaldataTransport = this.renderActualTotalAmount2(
      [...dataCustom, ...dataTransport],
      fieldUnitPrice,
    );
    const totaldataBehaft = this.renderActualTotalAmount2(
      dataBehaft,
      fieldUnitPrice,
    );
    const totaldataLincense = this.renderActualTotalAmount2(
      dataLincense,
      fieldUnitPrice,
    );
    const arrTransport = this.createTableDataDataSet(
      dataTransport,
      4,
      isDisplayDetailInfoColumns,
      arrCustom.length,
    );
    const arrBehaft = this.createTableDataDataSet(
      dataBehaft,
      TYPE_SELECT_TRA_HO,
      isDisplayDetailInfoColumns,
    );
    const arrLincese = this.createTableDataDataSet(
      dataLincense,
      TYPE_SELECT_CHUNG_TU,
      isDisplayDetailInfoColumns,
    );
    // console.log(arrCustom, arrTransport, arrBehaft, arrLincese);
    const rowReduceFeeByCar = this.createDataTableForPrintReducerFeeCar();
    const rowReduceFee = createDocReduceFee(data, consignmentInfos);
    const colSpanTotalRow = isDisplayDetailInfoColumns ? 9 : 4;
    const billBookingNo =
      extension !== undefined &&
      extension !== null &&
      extension.BillBookingNo !== undefined &&
      extension.BillBookingNo !== null
        ? extension.BillBookingNo
        : "";
    const now = new Date();
    const date = now.getDate();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    const headerPdf = isDisplayDetailInfoColumns
      ? columnHeader
      : columnHeaderNotHasDetail;
    const vatServiceFeeRow = vatNumber
      ? [
          totalColumn(
            `Tổng thuế VAT `,
            fommatCurrency(+vatValue?.toFixed()),
            headerPdf,
          ),
          totalColumn(
            "Tổng tiền dịch vụ sau VAT",
            fommatCurrency(+totalServiceFee?.toFixed()) || 0,
            headerPdf,
          ),
        ]
      : [];
    const DefaultValue = getModeSettings(
      dataItems,
      GROUP_SETTING_INFOS.Settlemet_Report_Footer.GroupId,
      GROUP_SETTING_INFOS.Settlemet_Report_Footer.Name,
    );
    const inforBank = JSON.parse(DefaultValue);
    const lincense =
      arrLincese?.length > 0
        ? [
            feeRowLincese(
              "III",
              "Chứng từ trả khách",
              "Số chứng từ",
              headerPdf,
            ),
            ...arrLincese,
            totalColumn(
              "Tổng",
              fommatCurrency(totaldataLincense?.total || 0),
              headerPdf,
            ),
            totalColumn(
              "Tổng thuế VAT",
              fommatCurrency(totaldataLincense?.sumVAt) || 0,
              headerPdf,
            ),
            totalColumn(
              "Tổng tiền sau VAT",
              fommatCurrency(totaldataLincense?.totalServiceFee) || 0,
              headerPdf,
            ),
          ]
        : [];
    const docDefinition = {
      pageSize: "A4",
      pageOrientation: this.state.pageOrientation,
      //   pageMargins: [20, 40, 20, 40],
      content: [
        renderHeaderReportPrint(this.props.dataItems, ""),
        { text: " THÔNG TIN QUYẾT TOÁN KHÁCH HÀNG", style: "header" },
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
                `${
                  this.state.debitData.CustomsDeclarationDate
                    ? moment(
                        this.state.debitData.CustomsDeclarationDate,
                      ).format("l")
                    : ""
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
          style: "tableExample",
          table: {
            widths: headerPdf.map((item, index) =>
              index === 0 ? 25 : item?.width?.wpx,
            ),
            // widths: headerPdf.map((item, index) => (index === 0 ? 25 : 'auto')),
            // widths: [25, 100, "*", 10, 15, 10, "*", "*", "*", "*", 100],
            body: [
              headerPdf,
              feeRow("I", "Phí dịch vụ", headerPdf),
              ...arrCustom,
              ...arrTransport,
              totalColumn(
                "Tổng phí dịch vụ",
                fommatCurrency(totaldataTransport?.total) || 0,
                headerPdf,
              ),
              totalColumn(
                "Tổng thuế VAT",
                fommatCurrency(totaldataTransport?.sumVAt) || 0,
                headerPdf,
              ),
              totalColumn(
                "Tổng tiền dịch vụ sau VAT",
                fommatCurrency(totaldataTransport?.totalServiceFee) || 0,
                headerPdf,
              ),
              // ...vatServiceFeeRow,
              feeRow("II", "Phí chi hộ trả hộ", headerPdf),
              ...arrBehaft,
              totalColumn(
                "Tổng chi hộ",
                fommatCurrency(totaldataBehaft?.total) || 0,
                headerPdf,
              ),
              totalColumn(
                "Tổng thuế VAT",
                fommatCurrency(totaldataBehaft?.sumVAt) || 0,
                headerPdf,
              ),
              totalColumn(
                "Tổng tiền chi hộ sau VAT",
                fommatCurrency(totaldataBehaft?.totalServiceFee) || 0,
                headerPdf,
              ),

              totalColumn(
                "Tổng cộng (I+II)",
                fommatCurrency(+totalPay?.toFixed()) || 0,
                headerPdf,
              ),
              ...lincense,
            ],
          },
        },
        //TODO: 2021/05/13 Chinhnv Check Disable table detail by mode setting
        isDisplayDetailInfoColumns && !forwarderSetting?.AllowModify
          ? {
              style: "tableExample",
              //   fontSize: 10,
              table: {
                body: rowReduceFeeByCar,
              },
            }
          : {},
        isDisplayDetailInfoColumns && !forwarderSetting?.AllowModify
          ? {
              style: "tableExample",
              //   fontSize: 10,
              table: {
                body: rowReduceFee,
              },
            }
          : {},
        {
          text: `Ngày ${date} tháng ${month} năm ${year}`,
          style: "author",
        },
        {
          text: "Người lập",
          style: "sign",
        },
        // { text: "Người lập phiếu", style: "author" },
        // renderSignPaymentSettlement()
        inforBank ? this.getBankInfor(inforBank) : null,
      ],

      styles: styleExportFile,
      defaultStyle: {
        // alignment: 'justify'
      },
    };
    return docDefinition;
  }

  getBankInfor(inforBank) {
    return [
      {
        text: "Kính đề nghị quý khách hàng kiểm tra, đối chiếu và thanh toán cho chúng tôi theo số tài khoản sau:",
        style: "",
        bold: true,
        fontSize: 11,
        marginTop: 60,
        italics: true,
      },
      {
        text: inforBank.title,
        fontSize: 11,
        color: "red",
        bold: true,
      },
      {
        text: inforBank.accountNumber,
        fontSize: 11,
      },
      {
        text: inforBank.accountHolder,
        fontSize: 11,
      },
      {
        text: inforBank.Bank,
        fontSize: 11,
      },

      {
        text: inforBank.title2,
        fontSize: 11,
        marginTop: 10,
        color: "red",
        bold: true,
      },
      {
        text: inforBank.accountNumber2,
        fontSize: 11,
      },
      {
        text: inforBank.accountHolder2,
        fontSize: 11,
      },
      {
        text: inforBank.Bank2,
        fontSize: 11,
      },
    ];
  }

  createDocDefinitionWithNotCont = () => {
    let { dataItems, extension, consignmentInfos, deliveryData } = this.props;
    const fieldUnitPrice = "ContractUnitPrice";
    const fieldTotalMoney = "ContractTotalAmount";
    //TODO: 2021/05/13 Chinhnv get setting display detail columns mode
    // let listData = this.props.listData;
    const { idSelectedList } = this.state;
    let listData = this.props.listData.filter(
      (item) => idSelectedList[item.Id],
    );
    listData = listData.filter((item) => item[fieldTotalMoney]);
    const isDisplayDetailInfoColumns = this.getDisplayDetailColumnsMode();
    const data = convertDataDelivery(deliveryData, consignmentInfos);
    const dataCustom = this.findDataByType(listData, TYPE_SELECT_DICH_VU);
    const dataBehaft = this.findDataByType(listData, TYPE_SELECT_TRA_HO);
    const dataLincese = this.findDataByType(listData, TYPE_SELECT_CHUNG_TU);
    const totalBehaftFee = this.renderActualTotalAmount(
      dataBehaft,
      fieldTotalMoney,
    );
    const totalLinceseFee = this.renderActualTotalAmount(
      dataLincese,
      fieldTotalMoney,
    );
    const dataFollowTypePrint =
      getValue(this.state.typePrint) === PRINT_TYPE_INCLUDE_TRANSPORT_FEE
        ? dataCustom
        : dataCustom.filter((item) => item.FeeCategoryId !== TYPE_IS_CUOC_VC);
    const arrCustom = this.createTableDataDataSetWithNotCont(
      dataFollowTypePrint,
      isDisplayDetailInfoColumns,
    );
    const totalCustomFee = this.renderActualTotalAmount(
      dataFollowTypePrint,
      fieldTotalMoney,
    );
    const vatNumber = this.props?.consignmentInfos?.Vat ?? 0;
    const vatValue = (totalCustomFee * vatNumber) / 100;
    const totalServiceFee = totalCustomFee + vatValue;
    const totalPay = this.renderTotalPay(dataFollowTypePrint, dataBehaft);
    const arrBehaft = this.createTableDataDataSetWithNotCont(
      dataBehaft,
      isDisplayDetailInfoColumns,
    );
    const arrLincese = this.createTableDataDataSetWithNotCont(
      dataLincese,
      isDisplayDetailInfoColumns,
    );
    const rowReduceFeeByCar = this.createDataTableForPrintReducerFeeCar();
    const rowReduceFee = createDocReduceFee(data, consignmentInfos);
    const totaldataTransport = this.renderActualTotalAmount2(
      dataCustom,
      fieldUnitPrice,
    );
    const totaldataBehaft = this.renderActualTotalAmount2(
      dataBehaft,
      fieldUnitPrice,
    );
    const totaldataLincense = this.renderActualTotalAmount2(
      dataLincese,
      fieldUnitPrice,
    );
    const colSpanTotalRow = isDisplayDetailInfoColumns ? 10 : 5;
    const billBookingNo =
      extension !== undefined &&
      extension !== null &&
      extension.BillBookingNo !== undefined &&
      extension.BillBookingNo !== null
        ? extension.BillBookingNo
        : "";
    const now = new Date();
    const date = now.getDate();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const headerPdf = isDisplayDetailInfoColumns
      ? columnHeaderNotCont
      : columnHeaderNotContNotHasDetail;

    const vatServiceFeeRow = vatNumber
      ? [
          totalColumn(
            "Tổng phí dịch vụ",
            fommatCurrency(totaldataTransport?.total),
            headerPdf,
          ),
          totalColumn(
            `Tổng thuế VAT `,
            fommatCurrency(totaldataTransport?.sumVAt),
            headerPdf,
          ),
          totalColumn(
            "Tổng tiền dịch vụ sau VAT",
            fommatCurrency(totaldataTransport?.totalServiceFee) || 0,
            headerPdf,
          ),
        ]
      : [];
    const DefaultValue = getModeSettings(
      dataItems,
      GROUP_SETTING_INFOS.Settlemet_Report_Footer.GroupId,
      GROUP_SETTING_INFOS.Settlemet_Report_Footer.Name,
    );
    const inforBank = JSON.parse(DefaultValue);
    const docDefinition = {
      pageSize: "A4",
      pageOrientation: this.state.pageOrientation,
      content: [
        renderHeaderReportPrint(dataItems, ""),
        { text: "THÔNG TIN QUYẾT TOÁN KHÁCH HÀNG", style: "header" },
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
              text: `${
                this.state.debitData.TruckingTypeId === 1
                  ? "Trọng lượng: " + this.state.debitData.TotalWeight
                  : "Số kiện: " + this.state.debitData.TotalWeight
              }`,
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
                `${
                  this.state.debitData.CustomsDeclarationDate
                    ? moment(
                        this.state.debitData.CustomsDeclarationDate,
                      ).format("l")
                    : ""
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
          style: "tableExample",
          //   fontSize: 10,
          table: {
            widths: headerPdf.map((width, index) =>
              index === 0 ? 25 : "auto",
            ),
            body: [
              headerPdf,
              feeRowWithNotCont("I", "Phí dịch vụ", headerPdf),
              ...arrCustom,
              ...vatServiceFeeRow,
              feeRowWithNotCont("II", "Phí chi hộ trả hộ", headerPdf),
              ...arrBehaft,
              totalColumn(
                "Tổng chi hộ",
                fommatCurrency(totaldataBehaft?.total || 0),
                headerPdf,
              ),
              totalColumn(
                `Tổng thuế VAT `,
                fommatCurrency(totaldataBehaft?.sumVAt || 0),
                headerPdf,
              ),
              totalColumn(
                "Tổng tiền chi hộ sau VAT",
                fommatCurrency(totaldataBehaft?.totalServiceFee) || 0,
                headerPdf,
              ),
              totalColumn(
                "Tổng cộng(I+II)",
                fommatCurrency(totalPay || 0),
                headerPdf,
              ),
              feeRowLincese(
                "III",
                "Chứng từ trả khách",
                "Số chứng từ",
                headerPdf,
              ),
              ...arrLincese,
              totalColumn(
                "Tổng ",
                fommatCurrency(totaldataLincense?.total || 0),
                headerPdf,
              ),
              totalColumn(
                `Tổng thuế VAT `,
                fommatCurrency(totaldataLincense?.sumVAt || 0),
                headerPdf,
              ),
              totalColumn(
                "Tổng sau VAT",
                fommatCurrency(totaldataLincense?.totalServiceFee || 0),
                headerPdf,
              ),
            ],
          },
        },
        //TODO: 2021/05/13 Chinhnv Check Disable table detail by mode setting
        isDisplayDetailInfoColumns
          ? {
              style: "tableExample",
              //   fontSize: 10,
              table: {
                body: rowReduceFeeByCar,
              },
            }
          : {},
        isDisplayDetailInfoColumns
          ? {
              style: "tableExample",
              //   fontSize: 10,
              table: {
                body: rowReduceFee,
              },
            }
          : {},
        {
          text: `Ngày ${date} tháng ${month} năm ${year}`,
          style: "author",
        },
        {
          text: "Người lập",
          style: "sign",
        },
        // { text: "Người lập phiếu", style: "author" },
        // renderSignPaymentSettlement()
        inforBank ? this.getBankInfor(inforBank) : null,
      ],
      styles: styleExportFile,
      defaultStyle: {
        // alignment: 'justify'
      },
    };
    return docDefinition;
  };
  onChangePageStyle(e) {
    this.setState({ pageOrientation: e ? "landscape" : "portrait" });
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

  onClickPrintPdf = async () => {
    const { TruckingTypeId } = this.props.statusSettlementCus;
    if (TruckingTypeId === TRUCKING_TYPE_ID_IS_NOT_CONT) {
      const docDefinitionNotCont = this.createDocDefinitionWithNotCont();
      pdfMake.createPdf(docDefinitionNotCont).print();
    } else {
      const docDefinition = this.createDocDefinition();
      pdfMake.createPdf(docDefinition).print();
    }
  };

  exportExel = () => {
    downloadExcel(
      `print`,
      ` Quyết toán theo khách hàng (Lô hàng ${replaceWithCharacter(this.props?.match?.params?.name)}).xlsx`,
      "Data",
      columnHeaderNotContExcel,
      //   columnHeader,
      `THÔNG TIN QUYẾT TOÁN KHÁCH HÀNG`,
      this.props.dataItems,
      true,
      this.state.debitData,
      this.state.debitData.mess,
    );
  };

  renderExportFile() {
    const isEmpty = !this.props?.listData || !this.props.listData.length;
    const listData = this.props.listData;
    const billBookingNo = listData?.[0]?.BillBookingNo;

    return (
      <div>
        <Row>
          <Col md="8" xs="9">
            <span className={titleSpan}>
              Quyết toán theo khách hàng (Lô hàng{" "}
              {replaceWithCharacter(this.props?.match?.params?.name)}
              {billBookingNo ? `, Số vận đơn ${billBookingNo}` : ""}){" "}
            </span>
          </Col>
          <Col md="4" xs="4">
            <div style={{ float: "right" }} className="d-flex">
              {this.props.listData !== undefined &&
              this.props.listData.length > 0 ? (
                <React.Fragment>
                  {this.getDisplayBtnSendEmail() && (
                    <Tooltip title="Email">
                      <Button
                        className="second-btn"
                        onClick={() => this.onClickMail()}
                      >
                        <MailOutlined style={{ color: "red" }}/>
                      </Button>
                    </Tooltip>
                  )}
                </React.Fragment>
              ) : null}
              <Tooltip title="Excel">
                <Button
                  className="second-btn"
                  onClick={this.exportExel}
                  disabled={isEmpty}
                >
                  <FileExcelOutlined style={{ color: "green" }}/>
                </Button>
              </Tooltip>
              <div className="border border-danger rounded" style={{display: "flex", flexDirection: "row", alignItems: 'center'}}>
                <Tooltip title="Pdf">
                  <Button
                    className="second-btn"
                    onClick={(event) => this.onClickDownloadPdf()}
                    disabled={isEmpty}
                  >
                    <FilePdfOutlined style={{ color: "red" }}/>
                  </Button>
                </Tooltip>
                <Tooltip title="In">
                  <Button
                    className="second-btn"
                    onClick={(event) => this.onClickPrintPdf()}
                    disabled={isEmpty}
                  >
                    <PrinterOutlined/>
                  </Button>
                </Tooltip>
                <Checkbox
                  onChange={(event) =>
                    this.onChangePageStyle(event.target.checked)
                  }
                >
                  Khổ ngang
                </Checkbox>
                {/* <OpitionD></OpitionD> */}
              </div>
              <Tooltip title="Hóa đơn">
                <Button
                  className="second-btn"
                  onClick={(event) => this.handleCustomerSettlement()}
                  disabled={isEmpty}
                >
                  <DollarOutlined/>
                </Button>
              </Tooltip>
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  handleCustomerSettlement = () => {
    const Id = this.props?.consignmentInfos?.Id;
    this.props
      .customerSettlementTotalfee(Id)
      .then((res) => {
        toast.info("Cập nhật hóa đơn thành công");
      })
      .catch((err) => {
        toast.error("Cập nhật hóa đơn thất bại");
      });
  };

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
    isNoMutiple,
  ) => {
    const payload = {
      // AdvanceOnConsignmentId: this.state.listCheckbox?.[0],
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
        this.processingDataFromServer();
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
                    Id={this?.props?.match?.params?.orderId}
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

  renderFormAddData() {
    let { statusSettlementCus, listData } = this.props;
    const isDisableEditable =
      statusSettlementCus.ConsignmentStatusId === CONSIGNMENT_STATUS_IS_CLOSE;
    const isEnableBtnCreate =
      listData &&
      listData.length > 0 &&
      statusSettlementCus.ConsignmentStatusId !== CONSIGNMENT_STATUS_IS_CLOSE;
    return (
      <Row>
        <Col>
          <Button
            disabled={this.state.listCheckbox.length === 0}
            className="float-right"
            color="success"
            onClick={() => this.handleOpenModalSplitFeeByContainer()}
          >
            <i className="fa fa-plus" /> Chọn số cont
          </Button>
          <Button
            type="button"
            color="success"
            disabled={!this.props.isUpdateSubmit && !isDisableEditable}
            className="float-right"
            onClick={this.onHandleSubmitUpdate}
          >
            <i className="fa fa-save" /> Lưu
          </Button>
          {statusSettlementCus.SettlementStatusId ===
          SETTLEMENT_STATUS_IS_OPEN ? (
            <Button
              color="success"
              className="float-right"
              onClick={this.onClickCreateTamplte}
            >
              <i className="fa fa-refresh" /> Cập nhật QTKH
            </Button>
          ) : (
            <Button color="success" className="float-right" disabled>
              <i className="fa fa-refresh" /> Cập nhật QTKH
            </Button>
          )}
          <Button
            color="success"
            className="float-right"
            disabled={!isEnableBtnCreate}
            onClick={() => this.handleOpenModal()}
          >
            <i className="fa fa-plus" /> Thêm mới
          </Button>
          <Button
            color="success"
            className="float-right"
            onClick={this.onClickSelectTemplate}
          >
            <i className="fa fa-filter" /> Chọn mẫu
          </Button>
          <Button
            color="success"
            className="float-right"
            disabled={!isEnableBtnCreate}
            onClick={() => this.handleOpenModalConfirm()}
          >
            <i className="fa fa-lock" /> Đóng QTKH
          </Button>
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

  handleChange = debounce((id, fieldName, evt, item) => {
    let value = evt.target.value;
    // unitid = 21 : đơn vị tấn
    const limitLength = item.UnitId === 21 ? 7 : null;
    const acceptDecimal = item.UnitId === 21 || fieldName === "ActualQuantity";
    let error = this.handleValidate(value, fieldName, limitLength);
    this.props.changeEditTableFieldSettlement(
      id,
      fieldName,
      value,
      error,
      item,
      acceptDecimal,
    );
    if (this.state.isDisplayBtnChangeEdit) {
      return;
    } else {
      this.setState({ isDisplayBtnChangeEdit: true, isDelete: false });
    }
  }, 400);

  onKeyUpField = debounce((id, fieldName, type) => {
    let isForcusTotal = fieldName === "ActualTotalAmount" ? true : false;
    this.props.onKeyUpActionsFieldSettlement(
      id,
      isForcusTotal,
      type,
      fieldName,
    );
  }, 400);

  handelOnPress = (event, index, type) => {
    if (event.keyCode === 13) {
      document.getElementById(`quality${index}${type}`).blur();
      document.getElementById(`actual-unit${index}${type}`).blur();
      document.getElementById(`bill-no${index}${type}`).blur();
    } else if (event.keyCode === 188 || event.keyCode === 190) {
      event.preventDefault();
    }
  };

  handleValidate = (value, fieldName, limitLength) => {
    switch (fieldName) {
      case "ContractUnitPrice":
        return checkValueField(value, limitLength || 12, true);
      case "ActualUnitPrice":
        return checkValueField(value, limitLength || 12, true);
      case "ActualQuantity":
        return validator(value);
      case "Vat":
        return checkValidateVAT(value, 100);
      default:
        return;
    }
  };

  findDataSubmitByType(type, arr) {
    if (arr && arr.length === 0) return [];
    let result = [];
    if (type === "normal") {
      result = arr.filter((el) => {
        return el.FeeCategoryId !== TYPE_IS_CUOC_VC;
      });
    } else {
      result = arr.filter((el) => {
        return el.FeeCategoryId === TYPE_IS_CUOC_VC;
      });
    }
    return result;
  }

  covertDataTransportFeeSubmitForm(data) {
    let dataIsTransportFee = this.findDataSubmitByType("transport", data);
    const result = dataIsTransportFee.map((el) => {
      return {
        ...el,
        ContractTransportFeePrice: el.ActualUnitPrice,
        TruckingFeeContract: el.ActualTotalAmount,
      };
    });
    return result;
  }

  onHandleSubmitUpdate = () => {
    let id = this?.props?.match?.params?.orderId ?? null;
    //TODO: find item edited
    let data = _.filter(this.props.listData, function (item) {
      return item.isChange === true;
    });
    data = data.map((item) => ({
      ...item,
      CustomerSettlementInvoiceDate: item.CustomerSettlementInvoiceDate || null,
      CustomerSettlementPaymentDate: item.CustomerSettlementPaymentDate || null,
      SettlementPaymentDate: item.SettlementPaymentDate || null,
      CustomerInvoiceDate: item.CustomerInvoiceDate || null,
      ActualQuantity: +item.ActualQuantity || null,
      ContractTotalAmount: parseInt(item.ContractTotalAmount),
    }));
    //TODO: find Item is Transportfee Edited
    let dataIsTransportFee = this.covertDataTransportFeeSubmitForm(data);
    let dataHasTypeNormal = this.findDataSubmitByType("normal", data);
    let statusRes = [];
    const payloadSubmit = [dataIsTransportFee, dataHasTypeNormal];

    // console.log('dataIsTransportFee', dataIsTransportFee, dataHasTypeNormal);
    // const createFuncsSubmitTransportfee =
    //   dataIsTransportFee && dataIsTransportFee.length === 0
    //     ? []
    //     : dataIsTransportFee.map((el) => {
    //         return this.props.actionUpdateAddingTruckingFee(el);
    //       });
    // const createFuncsSubmitFeeNormal = this.props.actionUpdateSettlementCustumers(id, dataHasTypeNormal);

    // let statusRes = [];
    // const payloadSubmit = [...dataIsTransportFee, dataHasTypeNormal];
    // const lengthOfpayloadSubmit = payloadSubmit.length;
    // const haveTypeNormal = dataHasTypeNormal.length;
    // const haveTransport = dataIsTransportFee.length;

    // [...createFuncsSubmitTransportfee, createFuncsSubmitFeeNormal]
    //   .reduce(
    //     (prevPromise, currentPromise, currentIndex) => prevPromise.then(() => currentPromise()),
    //     Promise.resolve()
    //   )
    //   .then((res) => {
    //     statusRes.push(res?.value?.data?.status);
    //     const isSuccess = !checkStatusRejectPromise(statusRes);
    //     if (isSuccess) {
    //       this.processingDataFromServer();
    //     } else {
    //       toast.error('Cập nhật dữ liệu thất bại', {
    //         position: toast.POSITION.TOP_CENTER,
    //         autoClose: 2000
    //       });
    //     }
    //   })
    //   .catch((err) => {});

    return payloadSubmit
      .reduce(
        (prevPromise, currentPayload, currentIndex) =>
          prevPromise.then(() => {
            return this.props.actionUpdateSettlementCustumers(
              id,
              currentPayload,
            );
            // return currentIndex < lengthOfpayloadSubmit - 1 && haveTransport
            //   ? this.props.actionUpdateAddingTruckingFee(currentPayload)
            //   : currentPayload.length
            //   ? this.props.actionUpdateSettlementCustumers(id, currentPayload)
            //   : Promise.resolve();
          }),
        Promise.resolve(),
      )
      .then((res) => {
        statusRes.push(res?.value?.data?.status);
        const isSuccess = !checkStatusRejectPromise(statusRes);
        if (isSuccess) {
          this.processingDataFromServer();
        } else {
          toast.error("Cập nhật dữ liệu thất bại", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: 2000,
          });
        }
      })
      .catch((err) => {});
  };

  onHandleSubmitCreate(payload) {
    let unitPrice = convertToNumber(payload.ActualUnitPrice);
    const checkFeeCategoryId = [
      "Phí khác",
      "Phí dịch vụ",
      "Phí dịch vụ hải quan",
    ].includes(payload?.FeeCategoryId?.label);
    if (checkFeeCategoryId) {
      payload.FeeCategory = null;
    }
    const feeCategoryId = getValue(payload?.FeeCategoryId) ?? null;
    const feeCategoryInSelectFee = payload?.FeeCategory?.FeeCategoryId ?? null;
    const payloadAdd = {
      ...payload,
      UnitId: payload.UnitId !== null ? parseInt(payload.UnitId) : null,
      FeeCategoryId: feeCategoryInSelectFee
        ? feeCategoryInSelectFee
        : feeCategoryId,
      ActualQuantity:
        payload.ActualQuantity !== null
          ? Math.round(convertToNumber(payload.ActualQuantity) * 1000) / 1000
          : null,
      ActualUnitPrice:
        payload.ActualUnitPrice !== null ? parseInt(unitPrice) : null,
      // TotalAmount:
      //   payload.TotalAmount !== null ? parseInt(payload.TotalAmount) : null,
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
      Vat: parseInt(payload.Vat),
      Containers: payload?.ConsignmentContainerId?.map((item) => ({
        Id: getValue(item),
      })),
    };
    delete payloadAdd.ConsignmentContainerId;
    this.props.actionCreateDataSettlementCustomer(
      this?.props?.match?.params?.orderId ?? null,
      payloadAdd,
    );
    this.handleCloseModal();
  }
  renderFormCreate() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal()}>
                  Thêm mới dữ liệu quyết toán KH
                </ModalHeader>
                <ModalBody>
                  <MyForm
                    // defaultValue={this.state.modalUD}
                    Id={this?.props?.match?.params?.orderId}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload) =>
                      this.onHandleSubmitCreate(payload)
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

  onClickDelete(id) {
    this.props
      .deleteDataSettlementCustomers(id)
      .then((res) => {
        this.props.processingDataFromServer();
        // toast.info(this.props.message, {
        //   position: toast.POSITION.TOP_CENTER,
        //   autoClose: 2000
        // });
      })
      .catch((err) => {
        // toast.error(this.props.message, {
        //   position: toast.POSITION.TOP_CENTER,
        //   autoClose: 2000
        // });
      });
  }

  renderBtnDelete(id, item, linkEndDisableEditContent) {
    const fromCustomerSettlement = item.FromCustomerSettlement;
    return (
      <>
        <Button
          disabled={linkEndDisableEditContent}
          className="button-action mr-1 short"
          onClick={() => this.onClickMove(item)}
          color="warning"
        >
          {" "}
          <i className="fa fa-arrows" aria-hidden="true"></i>{" "}
        </Button>
        <DeletePopConfirm
          onOk={() => this.onClickDelete(id)}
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
          disabled={!fromCustomerSettlement}
        />
      </>
    );
  }

  onChangeSelectedList = (checked, item, isAll) => {
    const { listData } = this.props;
    if (isAll) {
      const idSelectedList = {};
      const ids = [];
      listData.forEach((item) => {
        idSelectedList[item.Id] = checked;
        ids.push(item.Id);
      });
      idSelectedList.isAll = checked;
      this.setState({
        idSelectedList,
      });
      Object.keys(idSelectedList).map((field) => {
        const doc = document.getElementById(`checkbox${field}`);
        doc.checked = checked;
      });
      this.setState({ isDisplayBtnChangeEdit: true });
      this.props.changeEditTableFieldSettlement(
        ids,
        "SelectedInCustomerSettlement",
        checked,
        undefined,
        item,
      );
      // this.onKeyUpField(item.Id, 'SelectedInCustomerSettlement', '');
    } else if (checked) {
      const idSelectedList = { ...this.state.idSelectedList, [item.Id]: true };
      idSelectedList.isAll = !listData.some((item) => !idSelectedList[item.Id]);
      this.setState({
        idSelectedList,
      });
      document.getElementById(`checkboxisAll`).checked = idSelectedList.isAll;
      this.setState({ isDisplayBtnChangeEdit: true });
      this.props.changeEditTableFieldSettlement(
        item?.Id,
        "SelectedInCustomerSettlement",
        checked,
        undefined,
        item,
      );
      // this.onKeyUpField(item.Id, 'SelectedInCustomerSettlement', '');
    } else {
      const idSelectedList = { ...this.state.idSelectedList, [item.Id]: false };
      idSelectedList.isAll = !listData.some((item) => !idSelectedList[item.Id]);
      this.setState({
        idSelectedList,
      });
      document.getElementById(`checkboxisAll`).checked = idSelectedList.isAll;
      this.setState({ isDisplayBtnChangeEdit: true });
      this.props.changeEditTableFieldSettlement(
        item?.Id,
        "SelectedInCustomerSettlement",
        checked,
        undefined,
        item,
      );
      // this.onKeyUpField(item.Id, 'SelectedInCustomerSettlement', '');
    }
  };

  renderCheckboxPdf(item, checked = false, isAll, type) {
    return (
      <input
        type="checkbox"
        onChange={(e) =>
          this.onChangeSelectedList(e.target.checked, item, isAll)
        }
        checked={checked}
        id={`checkbox${item?.Id || "isAll"}`}
        style={{ width: "19px", height: 20 }}
      />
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
    if (isNullOrEmpty(payload?.FeeTypes)) return;
    let feeUpdate = [];
    for (const fee of payload.FeeTypes) {
      const feeCategoryId = getValue(fee?.FeeCategoryId);
      const oldFee = payload.OldFeeTypes?.find((el) => el.Id === fee.Id);
      if (feeCategoryId !== oldFee?.FeeCategoryId)
        feeUpdate.push({ ...fee, FeeCategoryId: feeCategoryId });
    }
    if (isNullOrEmpty(feeUpdate)) return;

    // const promises = feeUpdate.map((el) => this.props.actionsChangeFeeCategory(el.Id, el?.FeeCategoryId));
    // Promise.allSettled(promises).finally(() => {
    //   this.processingDataFromServer();
    //   this.handelCloseMoveModal();
    // });

    feeUpdate
      .reduce((prevPromise, el) => {
        return prevPromise.then(() =>
          this.props.actionsChangeFeeCategory(el.Id, el?.FeeCategoryId),
        );
      }, Promise.resolve())
      .finally(() => {
        this.processingDataFromServer();
        this.handelCloseMoveModal();
      });
  };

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
                className={"modal-primary modal-lg "}
              >
                <ModalHeader>Lựa chọn nhóm phí</ModalHeader>
                <ModalBody>
                  <ConfirmMoveForm
                    onHandleSubmit={this.handelSubmitMoveActions}
                    handleCloseModal={this.handelCloseMoveModal}
                    consignmentId={this?.props?.match?.params?.orderId}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }
  renderActualTotalAmount2(arr, fiel) {
    if (arr.length === 0) return 0;
    const result = arr.reduce(
      (sum, el) => (sum += el[fiel] * el.ActualQuantity || 0),
      0,
    );
    const sumVAt = arr.reduce(
      (sum, el) => (sum += el[fiel] * el.ActualQuantity * (el.Vat / 100) || 0),
      0,
    );
    const totalServiceFee = result + sumVAt;
    return { total: result, sumVAt, totalServiceFee };
  }

  linkTotransportPlanCostTruckingFee(item) {
    window.open("/management/transport-plan-cost-trucking-fee");
    const LinkTransportPlanCostTruckingFee = {
      ConsignmentCode: this.props?.match?.params?.name,
      fromDate: item.ConsignmentCreatedDate,
      toDate: item.ConsignmentCreatedDate,
    };
    localStorage.setItem(
      "LinkTransportPlanCostTruckingFee",
      JSON.stringify(LinkTransportPlanCostTruckingFee),
    );
  }

  renderTableMapValueCustom = (list, type, isNonDisplay) => {
    const fieldUnitPrice = "ContractUnitPrice";
    const fieldTotalMoney = "ContractTotalAmount";
    const listData = this.findDataByType(list, type);
    const Vat = "Vat";
    const { total, sumVAt } = this.renderActualTotalAmount2(
      listData,
      fieldUnitPrice,
    );
    const vatNumber = this.props?.consignmentInfos?.Vat ?? 0;
    const vatValue = sumVAt;
    const totalServiceFee = total + vatValue;
    const { statusSettlementCus } = this.props;
    const isDisableEditable =
      statusSettlementCus.ConsignmentStatusId === CONSIGNMENT_STATUS_IS_CLOSE;
    return (
      <React.Fragment>
        {listData.map((el, i) => {
          const linkEndDisableEditContent =
            LINK_END_DISABLE_EDIT_CONTENT.includes(el.FeeCategoryId);
          return (
            <React.Fragment key={i}>
              <tr>
                <td>{i + 1}</td>
                <td>{el.StandardFeeName}</td>
                <td>
                  {isNonDisplay ? (
                    el.ConsignmentContainers?.map(
                      (item) => item?.ContSerialNo,
                    ).join(", ")
                  ) : (
                    <Select
                      mode="multiple"
                      showArrow
                      maxTagCount={1}
                      value={el.ConsignmentContainers?.map((item) => item?.Id)}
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
                  )}
                </td>
                {/* <td>{el.Container ? el?.Container?.ContSerialNo : '-'}y</td> */}
                <td>x</td>
                <td>
                  <ContentEditable
                    id={`quality${i}${type}`}
                    className={
                      !isDisableEditable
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
                    disabled={!isDisableEditable ? false : true}
                  />
                  {el.error !== undefined && el.error.ActualQuantity !== "" ? (
                    <span className="error-mes">{el.error.ActualQuantity}</span>
                  ) : null}
                </td>
                <td>x</td>
                <td> {el.Unit !== null ? el.Unit.UnitName : ""}</td>
                <td> {el.Route !== null ? el.Route.RouteName : ""} </td>
                <td style={{ maxWidth: "100px" }} className="fomat_currency">
                  <ContentEditable
                    id={`bill-no${i}${type}`}
                    className={
                      !isDisableEditable
                        ? "edit-content fomat_currency"
                        : "fomat_currency"
                    }
                    html={el.BillNo ? el.BillNo.toString() : ""}
                    onChange={(e) => this.handleChange(el.Id, "BillNo", e, el)}
                    onKeyUp={(e) => this.onKeyUpField(el.Id, "BillNo", "")}
                    onKeyDown={(e) => this.handelOnPress(e, i, type)}
                    disabled={!isDisableEditable ? false : true}
                  />
                  {el.error !== undefined && el.error.BillNo !== "" ? (
                    <span className="error-mes">{el.error.BillNo}</span>
                  ) : null}
                </td>
                <td className="fomat_currency">
                  {linkEndDisableEditContent ? (
                    <div
                      style={{ cursor: "pointer", color: "#0075ff" }}
                      onClick={() =>
                        this.linkTotransportPlanCostTruckingFee(el)
                      }
                    >
                      {el[fieldUnitPrice]
                        ? fommatCurrency(el[fieldUnitPrice].toString())
                        : "0"}
                    </div>
                  ) : (
                    <>
                      <ContentEditable
                        id={`actual-unit${i}${type}`}
                        className={
                          !isDisableEditable
                            ? "edit-content fomat_currency"
                            : "fomat_currency"
                        }
                        html={
                          el[fieldUnitPrice]
                            ? fommatCurrency(el[fieldUnitPrice].toString())
                            : "0"
                        }
                        onChange={(e) =>
                          this.handleChange(el.Id, fieldUnitPrice, e, el)
                        }
                        onKeyUp={(e) =>
                          this.onKeyUpField(el.Id, fieldUnitPrice, "")
                        }
                        onKeyDown={(e) => this.handelOnPress(e, i, type)}
                        disabled={!isDisableEditable ? false : true}
                      />
                      {el.error !== undefined &&
                      el.error[fieldUnitPrice] !== "" ? (
                        <span className="error-mes">
                          {el.error[fieldUnitPrice]}
                        </span>
                      ) : null}
                    </>
                  )}
                </td>
                <td className="fomat_currency">
                  {fommatCurrency(
                    parseInt(el.ActualQuantity * el[fieldUnitPrice]),
                  )}
                </td>
                <td>
                  <ContentEditable
                    id={`actual-unit${i}${type}`}
                    className={
                      !isDisableEditable
                        ? "edit-content fomat_currency"
                        : "fomat_currency"
                    }
                    html={
                      el?.[Vat] ? fommatCurrency(el?.[Vat]?.toString()) : "0"
                    }
                    onChange={(e) => this.handleChange(el.Id, Vat, e, el)}
                    onKeyUp={(e) => this.onKeyUpField(el.Id, Vat, "")}
                    onKeyDown={(e) => this.handelOnPress(e, i, type)}
                    disabled={
                      (!isDisableEditable ? false : true) ||
                      linkEndDisableEditContent
                    }
                  />
                  {el.error !== undefined && el.error[Vat] !== "" ? (
                    <span className="error-mes">{el.error[Vat]}</span>
                  ) : null}
                  {/* {el.Vat} */}
                </td>
                <td>{el.Note}</td>
                <td className="text-center">
                  {this.renderBtnDelete(el.Id, el, linkEndDisableEditContent)}
                </td>
                <td className="text-center">
                  {this.renderCheckboxPdf(
                    el,
                    el.SelectedInCustomerSettlement || false,
                  )}
                </td>
                <td className="text-center">{this.renderCheckbox(el)}</td>

                <td>
                  <Input
                    type="date"
                    onChange={(e) => {
                      e.persist();
                      this.handleChange(
                        el.Id,
                        "CustomerSettlementInvoiceDate",
                        e,
                        el,
                      );
                    }}
                    defaultValue={
                      el?.CustomerSettlementInvoiceDate?.slice(0, 10) ?? ""
                    }
                  />
                  <div style={{ display: "none" }}>
                    {el?.CustomerSettlementInvoiceDate?.slice(0, 10)}
                  </div>
                </td>
                <td>
                  <Input
                    type="date"
                    onChange={(e) => {
                      e.persist();
                      this.handleChange(
                        el.Id,
                        "CustomerSettlementPaymentDate",
                        e,
                        el,
                      );
                    }}
                    defaultValue={
                      el?.CustomerSettlementPaymentDate?.slice(0, 10) ?? ""
                    }
                  />
                  <div style={{ display: "none" }}>
                    {el?.CustomerSettlementPaymentDate?.slice(0, 10)}
                  </div>
                </td>
              </tr>
            </React.Fragment>
          );
        })}
        <tr className="total-td">
          <td></td>
          <td colSpan="9">Tổng phí dịch vụ</td>
          <td className="fomat_currency">
            {fommatCurrency(+total?.toFixed()) || 0}
          </td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
        </tr>
        {vatValue !== 0 && (
          <>
            <tr className="total-td">
              <td></td>
              <td colSpan="9">{`Tổng thuế VAT`}</td>
              <td className="fomat_currency">
                {fommatCurrency(+vatValue?.toFixed()) || 0}
              </td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
            <tr className="total-td">
              <td></td>
              <td colSpan="9">Tổng tiền dịch vụ sau VAT</td>
              <td className="fomat_currency">
                {fommatCurrency(+totalServiceFee?.toFixed()) || 0}
              </td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
          </>
        )}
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
        // checked={checked}
        // id={`checkbox${item?.Id || 'isAll'}`}
      />
    );
  }

  renderTableMapValueCustomNotCont = (list, type) => {
    const fieldUnitPrice = "ContractUnitPrice";
    const fieldTotalMoney = "ContractTotalAmount";
    const fieldQuantity = "ActualQuantity";
    // const fieldUnitPrice = 'ActualUnitPrice';
    // const fieldTotalMoney = 'ActualTotalAmount';
    // const fieldQuantity = 'ActualQuantity';

    let listData = this.findDataByType(list, type);
    // let total = this.renderActualTotalAmount(listData, fieldTotalMoney);
    const { total, sumVAt, totalServiceFee } = this.renderActualTotalAmount2(
      listData,
      fieldUnitPrice,
    );
    const vatNumber = this.props?.consignmentInfos?.Vat ?? 0;
    const { statusSettlementCus } = this.props;
    const isDisableEditable =
      statusSettlementCus.ConsignmentStatusId === CONSIGNMENT_STATUS_IS_CLOSE;
    return (
      <React.Fragment>
        {listData.map((el, i) => {
          const isTransportFee =
            el.StandardFeeName === "Cước vận chuyển" ||
            el.StandardFeeName === "Bù cước";
          const linkEndDisableEditContent =
            LINK_END_DISABLE_EDIT_CONTENT.includes(el.FeeCategoryId);
          return (
            <React.Fragment key={i}>
              <tr>
                <td>{i + 1}</td>
                <td>{el.StandardFeeName}</td>
                <td>
                  {el.StandardFeeName === "Cước vận chuyển"
                    ? el.ReceiveWeight
                      ? el.ReceiveWeight
                      : ""
                    : "-"}
                </td>
                <td>
                  {el.StandardFeeName === "Cước vận chuyển"
                    ? el.DeliveryWeight
                      ? el.DeliveryWeight
                      : ""
                    : "-"}
                </td>
                <td>
                  {el.StandardFeeName === "Cước vận chuyển"
                    ? el.DeliveryWeight && el.ReceiveWeight
                      ? parseFloat(el.ReceiveWeight) -
                        parseFloat(el.DeliveryWeight)
                      : ""
                    : "-"}
                </td>
                <td>
                  {linkEndDisableEditContent ? (
                    <>
                      <div
                        style={{ cursor: "pointer", color: "#0075ff" }}
                        onClick={() =>
                          this.linkTotransportPlanCostTruckingFee(el)
                        }
                      >
                        {el.ActualQuantity ? el.ActualQuantity.toString() : "1"}
                      </div>
                    </>
                  ) : (
                    <>
                      <ContentEditable
                        id={`quality${i}${type}`}
                        className={
                          !isTransportFee && !isDisableEditable
                            ? "edit-content fomat_currency"
                            : "fomat_currency"
                        }
                        html={
                          el.ActualQuantity ? el.ActualQuantity.toString() : "1"
                        }
                        onChange={(e) =>
                          this.handleChange(el.Id, fieldQuantity, e, el)
                        }
                        onKeyUp={(e) =>
                          this.onKeyUpField(el.Id, fieldQuantity, "")
                        }
                        onKeyDown={(e) => this.handelOnPress(e, i, type)}
                        // disabled={isTransportFee && !isDisableEditable ? true : false}
                        disabled={
                          isTransportFee && !isDisableEditable ? true : false
                        }
                      />
                      {el.error !== undefined &&
                      el.error.ActualQuantity !== "" ? (
                        <span className="error-mes">
                          {el.error.ActualQuantity}
                        </span>
                      ) : null}
                    </>
                  )}
                </td>
                <td>x</td>
                <td> {el.Unit !== null ? el.Unit.UnitName : ""}</td>
                <td>{el?.Route?.RouteName ?? "-"}</td>
                <td style={{ maxWidth: "100px" }} className="fomat_currency">
                  <ContentEditable
                    id={`bill-no${i}${type}`}
                    className={
                      !isTransportFee && !isDisableEditable
                        ? "edit-content fomat_currency"
                        : "fomat_currency"
                    }
                    html={el.BillNo ? el.BillNo.toString() : ""}
                    onChange={(e) => this.handleChange(el.Id, "BillNo", e, el)}
                    onKeyUp={(e) => this.onKeyUpField(el.Id, "BillNo", "")}
                    onKeyDown={(e) => this.handelOnPress(e, i, type)}
                    disabled={
                      isTransportFee && !isDisableEditable ? true : false
                    }
                  />
                  {el.error !== undefined && el.error.BillNo !== "" ? (
                    <span className="error-mes">{el.error.BillNo}</span>
                  ) : null}
                </td>
                <td className="fomat_currency">
                  {linkEndDisableEditContent ? (
                    <>
                      <div
                        style={{ cursor: "pointer", color: "#0075ff" }}
                        onClick={() =>
                          this.linkTotransportPlanCostTruckingFee(el)
                        }
                      >
                        {el[fieldUnitPrice]
                          ? fommatCurrency(el[fieldUnitPrice].toString())
                          : "0"}
                      </div>
                    </>
                  ) : (
                    <>
                      <ContentEditable
                        id={`actual-unit${i}${type}`}
                        className={
                          !isDisableEditable && el.DriverPlanTypeId !== 2
                            ? "edit-content fomat_currency"
                            : "fomat_currency"
                        }
                        html={
                          el[fieldUnitPrice]
                            ? fommatCurrency(el[fieldUnitPrice].toString())
                            : "0"
                        }
                        onChange={(e) =>
                          this.handleChange(el.Id, fieldUnitPrice, e, el)
                        }
                        onKeyUp={(e) =>
                          this.onKeyUpField(el.Id, fieldUnitPrice, "")
                        }
                        onKeyDown={(e) => this.handelOnPress(e, i, type)}
                        disabled={
                          !isDisableEditable && el.DriverPlanTypeId === 2
                            ? true
                            : false
                        }
                      />
                      {el.error !== undefined &&
                      el.error[fieldUnitPrice] !== "" ? (
                        <span className="error-mes">
                          {el.error[fieldUnitPrice]}
                        </span>
                      ) : null}
                    </>
                  )}
                </td>
                <td className="fomat_currency">
                  {linkEndDisableEditContent ? (
                    <>
                      <div
                        style={{ cursor: "pointer", color: "#0075ff" }}
                        onClick={() =>
                          this.linkTotransportPlanCostTruckingFee(el)
                        }
                      >
                        {el[fieldUnitPrice]
                          ? fommatCurrency(
                              el.ActualQuantity * el[fieldUnitPrice],
                            )
                          : "0"}
                      </div>
                    </>
                  ) : (
                    <>
                      <ContentEditable
                        id={`actual-total${i}${type}`}
                        className={
                          !isDisableEditable && el.DriverPlanTypeId !== 2
                            ? "edit-content fomat_currency"
                            : "fomat_currency"
                        }
                        onChange={(e) =>
                          this.handleChange(el.Id, fieldUnitPrice, e, el)
                        }
                        onKeyUp={(e) =>
                          this.onKeyUpField(el.Id, fieldUnitPrice, "")
                        }
                        onKeyDown={(e) => this.handelOnPress(e, i, type)}
                        html={
                          el[fieldUnitPrice]
                            ? fommatCurrency(
                                el.ActualQuantity * el[fieldUnitPrice],
                              )
                            : "0"
                        }
                        disabled={
                          !isDisableEditable && el.DriverPlanTypeId === 2
                            ? true
                            : false
                        }
                      />
                      {el.error !== undefined &&
                      el.error[fieldUnitPrice] !== "" ? (
                        <span className="error-mes">
                          {el.error[fieldUnitPrice]}
                        </span>
                      ) : null}
                    </>
                  )}
                </td>
                <td>
                  <ContentEditable
                    id={`actual-total${i}${type}`}
                    className={
                      !isDisableEditable && el.DriverPlanTypeId !== 2
                        ? "edit-content fomat_currency"
                        : "fomat_currency"
                    }
                    onChange={(e) => this.handleChange(el.Id, "Vat", e, el)}
                    onKeyUp={(e) => this.onKeyUpField(el.Id, "Vat", "")}
                    onKeyDown={(e) => this.handelOnPress(e, i, type)}
                    html={el?.Vat ? fommatCurrency(el?.Vat?.toString()) : "0"}
                    disabled={
                      (!isDisableEditable ? false : true) ||
                      linkEndDisableEditContent
                    }
                  />
                  {el.error !== undefined && el.error.Vat !== "" ? (
                    <span className="error-mes">{el.error.Vat}</span>
                  ) : null}
                  {/* {el.Vat} */}
                </td>
                <td>{el.Note}</td>
                <td className="text-center">
                  {this.renderBtnDelete(el.Id, el, linkEndDisableEditContent)}
                </td>
                <td className="text-center">
                  {this.renderCheckboxPdf(
                    el,
                    el.SelectedInCustomerSettlement || false,
                  )}
                </td>
                <td className="text-center">{this.renderCheckbox(el)}</td>

                <td>
                  <Input
                    type="date"
                    onChange={(e) =>
                      this.handleChange(
                        el.Id,
                        "CustomerSettlementInvoiceDate",
                        e,
                        el,
                      )
                    }
                    value={el?.CustomerSettlementInvoiceDate?.slice(0, 10)}
                  />
                </td>
                <td>
                  <Input
                    type="date"
                    onChange={(e) =>
                      this.handleChange(
                        el.Id,
                        "CustomerSettlementPaymentDate",
                        e,
                        el,
                      )
                    }
                    value={el?.CustomerSettlementPaymentDate?.slice(0, 10)}
                  />
                </td>
              </tr>
            </React.Fragment>
          );
        })}
        <tr className="total-td">
          <td></td>
          <td colSpan="10">Tổng phí dịch vụ</td>
          <td className="fomat_currency">
            {fommatCurrency(+total?.toFixed()) || 0}
          </td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
        </tr>
        {sumVAt !== 0 && (
          <React.Fragment>
            <tr className="total-td">
              <td></td>
              <td colSpan="10">{`Tổng thuế VAT `}</td>
              <td className="fomat_currency">
                {fommatCurrency(+sumVAt?.toFixed()) || 0}
              </td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
            <tr className="total-td">
              <td></td>
              <td colSpan="10">Tổng tiền dịch vụ sau VAT</td>
              <td className="fomat_currency">
                {fommatCurrency(+totalServiceFee?.toFixed()) || 0}
              </td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
          </React.Fragment>
        )}
      </React.Fragment>
    );
  };

  renderTableMapValueDownPayment = (list, type, isNonDisplay) => {
    const Vat = "Vat";
    const fieldUnitPrice = "ContractUnitPrice";
    const fieldTotalMoney = "ContractTotalAmount";
    // const fieldUnitPrice = 'ActualUnitPrice';
    // const fieldTotalMoney = 'ActualTotalAmount';
    let arrayValue = this.findDataByType(list, type);
    // let total = this.renderActualTotalAmount(arrayValue, fieldTotalMoney);
    const { total, sumVAt, totalServiceFee } = this.renderActualTotalAmount2(
      arrayValue,
      fieldUnitPrice,
    );

    let arrayType1 = this.findDataByType(list, TYPE_SELECT_DICH_VU);
    let arrayTypeOther = this.findDataByType(list, TYPE_SELECT_TRA_HO);
    let totalPay = this.renderTotalPay(
      arrayType1,
      arrayTypeOther,
      fieldTotalMoney,
      fieldTotalMoney,
    );
    const { statusSettlementCus } = this.props;
    const isDisableEditable =
      statusSettlementCus.ConsignmentStatusId === CONSIGNMENT_STATUS_IS_CLOSE;
    return (
      <React.Fragment>
        {arrayValue.length > 0
          ? arrayValue.map((el, i) => {
              const linkEndDisableEditContent =
                LINK_END_DISABLE_EDIT_CONTENT.includes(el.FeeCategoryId);
              return (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{el.StandardFeeName}</td>
                  <td>
                    {isNonDisplay ? (
                      el.ConsignmentContainers?.map(
                        (item) => item?.ContSerialNo,
                      ).join(", ")
                    ) : (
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
                    )}
                  </td>
                  {/* <td>{el?.Container ? el?.Container?.ContSerialNo : '-'}</td> */}
                  <td>x</td>
                  <td>
                    <ContentEditable
                      id={`quality${i}${type}`}
                      className={
                        !isDisableEditable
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
                      disabled={!isDisableEditable ? false : true}
                    />
                    {el.error !== undefined &&
                    el.error.ActualQuantity !== "" ? (
                      <span className="error-mes">
                        {el.error.ActualQuantity}
                      </span>
                    ) : null}
                  </td>
                  <td>x</td>
                  <td>{el?.Unit?.UnitName ?? ""}</td>
                  <td>-</td>
                  <td style={{ maxWidth: "100px" }} className="fomat_currency">
                    <ContentEditable
                      id={`bill-no${i}${type}`}
                      className={
                        !isDisableEditable
                          ? "edit-content fomat_currency"
                          : "fomat_currency"
                      }
                      html={el.BillNo ? el.BillNo.toString() : ""}
                      onChange={(e) =>
                        this.handleChange(el.Id, "BillNo", e, el)
                      }
                      onKeyUp={(e) => this.onKeyUpField(el.Id, "BillNo", "")}
                      onKeyDown={(e) => this.handelOnPress(e, i, type)}
                      disabled={!isDisableEditable ? false : true}
                    />
                    {el.error !== undefined && el.error.BillNo !== "" ? (
                      <span className="error-mes">{el.error.BillNo}</span>
                    ) : null}
                  </td>
                  <td className="fomat_currency">
                    {linkEndDisableEditContent ? (
                      <div
                        style={{ cursor: "pointer", color: "#0075ff" }}
                        onClick={() =>
                          this.linkTotransportPlanCostTruckingFee(el)
                        }
                      >
                        {el[fieldUnitPrice]
                          ? fommatCurrency(el[fieldUnitPrice].toString())
                          : "0"}
                      </div>
                    ) : (
                      <>
                        <ContentEditable
                          id={`actual-unit${i}${type}`}
                          className={
                            !isDisableEditable
                              ? "edit-content fomat_currency"
                              : "fomat_currency"
                          }
                          html={
                            el[fieldUnitPrice]
                              ? fommatCurrency(el[fieldUnitPrice].toString())
                              : "0"
                          }
                          onChange={(e) =>
                            this.handleChange(el.Id, fieldUnitPrice, e, el)
                          }
                          onKeyUp={(e) =>
                            this.onKeyUpField(el.Id, fieldUnitPrice, "")
                          }
                          onKeyDown={(e) => this.handelOnPress(e, i, type)}
                          disabled={!isDisableEditable ? false : true}
                        />
                        {el.error !== undefined &&
                        el.error[fieldUnitPrice] !== "" ? (
                          <span className="error-mes">
                            {el.error[fieldUnitPrice]}
                          </span>
                        ) : null}
                      </>
                    )}
                  </td>
                  <td className="fomat_currency">
                    {fommatCurrency(el[fieldUnitPrice] * el.ActualQuantity)}
                  </td>
                  <td>
                    <ContentEditable
                      id={`actual-unit${i}${type}`}
                      className={
                        !isDisableEditable
                          ? "edit-content fomat_currency"
                          : "fomat_currency"
                      }
                      html={
                        el?.[Vat] ? fommatCurrency(el?.[Vat]?.toString()) : "0"
                      }
                      onChange={(e) => this.handleChange(el.Id, Vat, e, el)}
                      onKeyUp={(e) => this.onKeyUpField(el.Id, Vat, "")}
                      onKeyDown={(e) => this.handelOnPress(e, i, type)}
                      disabled={
                        (!isDisableEditable ? false : true) ||
                        linkEndDisableEditContent
                      }
                    />
                    {/* {el.Vat} */}
                    {el.error !== undefined && el.error[Vat] !== "" ? (
                      <span className="error-mes">{el.error[Vat]}</span>
                    ) : null}
                  </td>
                  <td>{el.Note}</td>
                  <td className="text-center">
                    {this.renderBtnDelete(el.Id, el, linkEndDisableEditContent)}
                  </td>
                  <td className="text-center">
                    {this.renderCheckboxPdf(
                      el,
                      el.SelectedInCustomerSettlement || false,
                    )}
                  </td>
                  <td className="text-center">{this.renderCheckbox(el)}</td>
                  <td>
                    <Input
                      type="date"
                      onChange={(e) =>
                        this.handleChange(
                          el.Id,
                          "CustomerSettlementInvoiceDate",
                          e,
                          el,
                        )
                      }
                      value={el?.CustomerSettlementInvoiceDate?.slice(0, 10)}
                    />
                    <div style={{ display: "none" }}>
                      {el?.CustomerSettlementInvoiceDate?.slice(0, 10)}
                    </div>
                  </td>
                  <td>
                    <Input
                      type="date"
                      onChange={(e) =>
                        this.handleChange(
                          el.Id,
                          "CustomerSettlementPaymentDate",
                          e,
                          el,
                        )
                      }
                      value={el?.CustomerSettlementPaymentDate?.slice(0, 10)}
                    />
                    <div style={{ display: "none" }}>
                      {el?.CustomerSettlementPaymentDate?.slice(0, 10)}
                    </div>
                  </td>
                </tr>
              );
            })
          : null}
        <tr className="total-td">
          <td></td>
          <td colSpan="9">Tổng chi hộ</td>
          <td className="fomat_currency">
            {fommatCurrency(+total?.toFixed()) || 0}
          </td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
        </tr>
        {sumVAt !== 0 && (
          <React.Fragment>
            <tr className="total-td">
              <td></td>
              <td colSpan="9">{`Tổng thuế VAT `}</td>
              <td className="fomat_currency">
                {fommatCurrency(+sumVAt?.toFixed()) || 0}
              </td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
            <tr className="total-td">
              <td></td>
              <td colSpan="9">Tổng tiền chi hộ sau VAT</td>
              <td className="fomat_currency">
                {fommatCurrency(+totalServiceFee?.toFixed()) || 0}
              </td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
            {/* <tr className="total-td">
              <td></td>
              <td colSpan="9">Tổng cộng </td>
              <td className="fomat_currency">{fommatCurrency(totalPay)}</td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr> */}
          </React.Fragment>
        )}
        <tr className="total-td">
          <td></td>
          <td colSpan="9">Tổng cộng (I+II) </td>
          <td className="fomat_currency">
            {fommatCurrency(+totalPay?.toFixed()) || 0}
          </td>
          {/* <td>Thanh toán</td> */}
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
        </tr>
      </React.Fragment>
    );
  };

  renderTableMapValueDownPaymentNotCont = (list, type) => {
    const fieldUnitPrice = "ContractUnitPrice";
    const fieldTotalMoney = "ContractTotalAmount";
    // const fieldUnitPrice = 'ActualUnitPrice';
    // const fieldTotalMoney = 'ActualTotalAmount';
    let arrayValue = this.findDataByType(list, type);
    // let total = this.renderActualTotalAmount(arrayValue, fieldTotalMoney);
    const { total, sumVAt, totalServiceFee } = this.renderActualTotalAmount2(
      arrayValue,
      fieldUnitPrice,
    );
    let arrayType1 = this.findDataByType(list, TYPE_SELECT_DICH_VU);
    let arrayTypeOther = this.findDataByType(list, TYPE_SELECT_TRA_HO);
    let totalPay = this.renderTotalPay(arrayType1, arrayTypeOther);
    const { statusSettlementCus } = this.props;
    const isDisableEditable =
      statusSettlementCus.ConsignmentStatusId === CONSIGNMENT_STATUS_IS_CLOSE;
    return (
      <React.Fragment>
        {arrayValue.length > 0
          ? arrayValue.map((el, i) => {
              const linkEndDisableEditContent =
                LINK_END_DISABLE_EDIT_CONTENT.includes(el.FeeCategoryId);
              return (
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
                        !isDisableEditable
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
                      disabled={!isDisableEditable ? false : true}
                    />
                    {el.error !== undefined &&
                    el.error.ActualQuantity !== "" ? (
                      <span className="error-mes">
                        {el.error.ActualQuantity}
                      </span>
                    ) : null}
                  </td>
                  <td>x</td>
                  <td>{el.Unit !== null ? el.Unit.UnitName : ""}</td>
                  <td>-</td>
                  <td style={{ maxWidth: "100px" }} className="fomat_currency">
                    <ContentEditable
                      id={`bill-no${i}${type}`}
                      className={
                        !isDisableEditable
                          ? "edit-content fomat_currency"
                          : "fomat_currency"
                      }
                      html={el.BillNo ? el.BillNo.toString() : ""}
                      onChange={(e) =>
                        this.handleChange(el.Id, "BillNo", e, el)
                      }
                      onKeyUp={(e) => this.onKeyUpField(el.Id, "BillNo", "")}
                      onKeyDown={(e) => this.handelOnPress(e, i, type)}
                      disabled={!isDisableEditable ? false : true}
                    />
                    {el.error !== undefined && el.error.BillNo !== "" ? (
                      <span className="error-mes">{el.error.BillNo}</span>
                    ) : null}
                  </td>
                  <td className="fomat_currency">
                    {linkEndDisableEditContent ? (
                      <div
                        style={{ cursor: "pointer", color: "#0075ff" }}
                        onClick={() =>
                          this.linkTotransportPlanCostTruckingFee(el)
                        }
                      >
                        {el[fieldUnitPrice]
                          ? fommatCurrency(el[fieldUnitPrice].toString())
                          : "0"}
                      </div>
                    ) : (
                      <>
                        <ContentEditable
                          id={`actual-unit${i}${type}`}
                          className={
                            !isDisableEditable
                              ? "edit-content fomat_currency"
                              : "fomat_currency"
                          }
                          html={
                            el[fieldUnitPrice]
                              ? fommatCurrency(el[fieldUnitPrice].toString())
                              : "0"
                          }
                          onChange={(e) =>
                            this.handleChange(el.Id, fieldUnitPrice, e, el)
                          }
                          onKeyUp={(e) =>
                            this.onKeyUpField(el.Id, fieldUnitPrice, "")
                          }
                          onKeyDown={(e) => this.handelOnPress(e, i, type)}
                          disabled={!isDisableEditable ? false : true}
                        />
                        {el.error !== undefined &&
                        el.error[fieldUnitPrice] !== "" ? (
                          <span className="error-mes">
                            {el.error[fieldUnitPrice]}
                          </span>
                        ) : null}
                      </>
                    )}
                  </td>
                  <td className="fomat_currency">
                    {fommatCurrency(el[fieldUnitPrice] * el.ActualQuantity)}
                  </td>
                  <td>
                    <ContentEditable
                      id={`actual-unit${i}${type}`}
                      className={
                        !isDisableEditable
                          ? "edit-content fomat_currency"
                          : "fomat_currency"
                      }
                      html={el?.Vat ? fommatCurrency(el?.Vat?.toString()) : "0"}
                      onChange={(e) => this.handleChange(el.Id, "Vat", e, el)}
                      onKeyUp={(e) => this.onKeyUpField(el.Id, "Vat", "")}
                      onKeyDown={(e) => this.handelOnPress(e, i, type)}
                      disabled={
                        (!isDisableEditable ? false : true) ||
                        linkEndDisableEditContent
                      }
                    />
                    {/* {el.Vat} */}
                    {el.error !== undefined && el.error.Vat !== "" ? (
                      <span className="error-mes">{el.error.Vat}</span>
                    ) : null}
                  </td>
                  <td>{el.Note}</td>
                  <td className="text-center">
                    {this.renderBtnDelete(el.Id, el, linkEndDisableEditContent)}
                  </td>
                  <td className="text-center">
                    {this.renderCheckboxPdf(
                      el,
                      el.SelectedInCustomerSettlement || false,
                    )}
                  </td>
                  <td className="text-center">{this.renderCheckbox(el)}</td>
                  <td>
                    <Input
                      type="date"
                      onChange={(e) => {
                        e.persist();
                        this.handleChange(
                          el.Id,
                          "CustomerSettlementInvoiceDate",
                          e,
                          el,
                        );
                      }}
                      defaultValue={
                        el?.CustomerSettlementInvoiceDate?.slice(0, 10) ?? ""
                      }
                    />
                  </td>
                  <td>
                    <Input
                      type="date"
                      onChange={(e) => {
                        e.persist();
                        this.handleChange(
                          el.Id,
                          "CustomerSettlementPaymentDate",
                          e,
                          el,
                        );
                      }}
                      defaultValue={
                        el?.CustomerSettlementPaymentDate?.slice(0, 10) ?? ""
                      }
                    />
                  </td>
                </tr>
              );
            })
          : null}
        <tr className="total-td">
          <td></td>
          <td colSpan="10">Tổng chi hộ</td>
          <td className="fomat_currency">{fommatCurrency(total)}</td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
        </tr>
        {sumVAt !== 0 && (
          <React.Fragment>
            <tr className="total-td">
              <td></td>
              <td colSpan="10">{`Tổng thuế VAT `}</td>
              <td className="fomat_currency">
                {fommatCurrency(+sumVAt?.toFixed()) || 0}
              </td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
            <tr className="total-td">
              <td></td>
              <td colSpan="10">Tổng tiền chi hộ sau VAT</td>
              <td className="fomat_currency">
                {fommatCurrency(+totalServiceFee?.toFixed()) || 0}
              </td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
            {/* <tr className="total-td">
              <td></td>
              <td colSpan="10">Tổng cộng </td>
              <td className="fomat_currency">{fommatCurrency(totalPay)}</td>
              <td>Thanh toán</td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr> */}
          </React.Fragment>
        )}
        <tr className="total-td">
          <td></td>
          <td colSpan="10">Tổng cộng (I+II) </td>
          <td className="fomat_currency">
            {fommatCurrency(+totalPay?.toFixed()) || 0}
          </td>
          {/* <td>Thanh toán</td> */}
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
        </tr>
      </React.Fragment>
    );
  };

  renderTableMapValueLicense = (list, type, colSpanTitle, colSpanTotal) => {
    const fieldUnitPrice = "ContractUnitPrice";
    const fieldTotalMoney = "ContractTotalAmount";
    let arrayValue = this.findDataByType(list, type);
    // let total = this.renderActualTotalAmount(arrayValue, fieldTotalMoney);
    const { total, sumVAt, totalServiceFee } = this.renderActualTotalAmount2(
      arrayValue,
      fieldUnitPrice,
    );

    const { statusSettlementCus } = this.props;
    const isDisableEditable =
      statusSettlementCus.ConsignmentStatusId === CONSIGNMENT_STATUS_IS_CLOSE;
    return (
      <React.Fragment>
        {arrayValue.length > 0
          ? arrayValue.map((el, i) => {
              const linkEndDisableEditContent =
                LINK_END_DISABLE_EDIT_CONTENT.includes(el.FeeCategoryId);
              return (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td colSpan={colSpanTitle}>{el.StandardFeeName}</td>
                  <td>
                    <ContentEditable
                      id={`quality${i}${type}`}
                      className={
                        !isDisableEditable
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
                      disabled={!isDisableEditable ? false : true}
                    />
                    {el.error !== undefined &&
                    el.error.ActualQuantity !== "" ? (
                      <span className="error-mes">
                        {el.error.ActualQuantity}
                      </span>
                    ) : null}
                  </td>
                  <td style={{ maxWidth: "100px" }} className="fomat_currency">
                    <ContentEditable
                      id={`bill-no${i}${type}`}
                      className={
                        !isDisableEditable
                          ? "edit-content fomat_currency"
                          : "fomat_currency"
                      }
                      html={el.BillNo ? el.BillNo.toString() : ""}
                      onChange={(e) =>
                        this.handleChange(el.Id, "BillNo", e, el)
                      }
                      onKeyUp={(e) => this.onKeyUpField(el.Id, "BillNo", "")}
                      onKeyDown={(e) => this.handelOnPress(e, i, type)}
                      disabled={!isDisableEditable ? false : true}
                    />
                    {el.error !== undefined && el.error.BillNo !== "" ? (
                      <span className="error-mes">{el.error.BillNo}</span>
                    ) : null}
                  </td>
                  <td></td>
                  <td className="fomat_currency">
                    {linkEndDisableEditContent ? (
                      <div onClick={() => this.linkToDailyTransportPlan(el)}>
                        {el[fieldUnitPrice]
                          ? fommatCurrency(el[fieldUnitPrice].toString())
                          : "0"}
                      </div>
                    ) : (
                      <>
                        <ContentEditable
                          id={`actual-unit${i}${type}`}
                          className={
                            !isDisableEditable
                              ? "edit-content fomat_currency"
                              : "fomat_currency"
                          }
                          html={
                            el[fieldUnitPrice]
                              ? fommatCurrency(el[fieldUnitPrice].toString())
                              : "0"
                          }
                          onChange={(e) =>
                            this.handleChange(el.Id, fieldUnitPrice, e, el)
                          }
                          onKeyUp={(e) =>
                            this.onKeyUpField(el.Id, fieldUnitPrice, "")
                          }
                          onKeyDown={(e) => this.handelOnPress(e, i, type)}
                          disabled={!isDisableEditable ? false : true}
                        />
                        {el.error !== undefined &&
                        el.error[fieldUnitPrice] !== "" ? (
                          <span className="error-mes">
                            {el.error[fieldUnitPrice]}
                          </span>
                        ) : null}
                      </>
                    )}
                  </td>
                  <td className="fomat_currency">
                    {el[fieldUnitPrice]
                      ? fommatCurrency(el[fieldUnitPrice] * el.ActualQuantity)
                      : 0}
                  </td>
                  <td>
                    <ContentEditable
                      id={`actual-unit${i}${type}`}
                      className={
                        !isDisableEditable
                          ? "edit-content fomat_currency"
                          : "fomat_currency"
                      }
                      html={el?.Vat ? fommatCurrency(el?.Vat?.toString()) : "0"}
                      onChange={(e) => this.handleChange(el.Id, "Vat", e, el)}
                      onKeyUp={(e) => this.onKeyUpField(el.Id, "Vat", "")}
                      onKeyDown={(e) => this.handelOnPress(e, i, type)}
                      disabled={
                        (!isDisableEditable ? false : true) ||
                        linkEndDisableEditContent
                      }
                    />{" "}
                    {el.error !== undefined && el.error.Vat !== "" ? (
                      <span className="error-mes">{el.error.Vat}</span>
                    ) : null}
                    {/* {el.Vat} */}
                  </td>
                  <td>{el.Note}</td>
                  <td className="text-center">
                    {this.renderBtnDelete(el.Id, el, linkEndDisableEditContent)}
                  </td>
                  <td className="text-center">
                    {this.renderCheckboxPdf(
                      el,
                      el.SelectedInCustomerSettlement || false,
                    )}
                  </td>
                  <td className="text-center">{this.renderCheckbox(el)}</td>
                  <td>
                    <Input
                      type="date"
                      onChange={(e) =>
                        this.handleChange(
                          el.Id,
                          "CustomerSettlementInvoiceDate",
                          e,
                          el,
                        )
                      }
                      value={el?.CustomerSettlementInvoiceDate?.slice(0, 10)}
                    />
                    <div style={{ display: "none" }}>
                      {el?.CustomerSettlementInvoiceDate?.slice(0, 10)}
                    </div>
                  </td>
                  <td>
                    <Input
                      type="date"
                      onChange={(e) =>
                        this.handleChange(
                          el.Id,
                          "CustomerSettlementPaymentDate",
                          e,
                          el,
                        )
                      }
                      value={el?.CustomerSettlementPaymentDate?.slice(0, 10)}
                    />
                    <div style={{ display: "none" }}>
                      {el?.CustomerSettlementPaymentDate?.slice(0, 10)}
                    </div>
                  </td>
                </tr>
              );
            })
          : null}
        {sumVAt !== 0 && (
          <React.Fragment>
            <tr className="total-td">
              <td></td>
              <td colSpan={colSpanTotal}>Tổng</td>
              <td className="fomat_currency">{fommatCurrency(total)}</td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
            <tr className="total-td">
              <td></td>
              <td colSpan={colSpanTotal}>{`Tổng thuế VAT `}</td>
              <td className="fomat_currency">
                {fommatCurrency(+sumVAt?.toFixed()) || 0}
              </td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
            <tr className="total-td">
              <td></td>
              <td colSpan={colSpanTotal}>Tổng tiền sau VAT</td>
              <td className="fomat_currency">
                {fommatCurrency(+totalServiceFee?.toFixed()) || 0}
              </td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
            {/* <tr className="total-td">
              <td></td>
              <td colSpan="10">Tổng cộng </td>
              <td className="fomat_currency">{fommatCurrency(totalPay)}</td>
              <td>Thanh toán</td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr> */}
          </React.Fragment>
        )}
      </React.Fragment>
    );
  };

  renderTableData(isNonDisplay) {
    const { listData, statusSettlementCus } = this.props;
    const isDisableEditable =
      statusSettlementCus.ConsignmentStatusId === CONSIGNMENT_STATUS_IS_CLOSE;
    const totalCol = 17;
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
              <th style={{ maxWidth: "100px" }}>Đơn giá (VNĐ)</th>
              <th>Thành tiền (VNĐ)</th>
              <th>VAT</th>
              <th>Ghi chú</th>
              <th>Chức năng</th>
              <th>
                {this.renderCheckboxPdf(
                  undefined,
                  this.state.idSelectedList?.isAll,
                  true,
                  "cont",
                )}
              </th>
              <th>Chọn số cont</th>
              <th>Ngày hóa đơn</th>
              <th>Ngày thanh toán</th>
            </tr>
          </thead>
          <tbody>
            {listData !== undefined &&
            listData.length > 0 &&
            !this.props.loading ? (
              <React.Fragment>
                <tr className="title-td">
                  <td>I</td>
                  <td colSpan={totalCol}>Phí dịch vụ</td>
                </tr>
                {this.renderTableMapValueCustom(
                  listData,
                  TYPE_SELECT_DICH_VU,
                  isNonDisplay,
                )}
                <tr className="title-td">
                  <td>II</td>
                  <td colSpan={totalCol}>Phí chi hộ trả hộ</td>
                </tr>
                {this.renderTableMapValueDownPayment(
                  listData,
                  TYPE_SELECT_TRA_HO,
                  isNonDisplay,
                )}
                <tr className="title-td">
                  <td>III</td>
                  <td colSpan="5">Chứng từ trả khách</td>
                  <td>Số lượng</td>
                  <td colSpan="">Số chứng từ</td>
                  <td colSpan={totalCol - 7}></td>
                </tr>
                {this.renderTableMapValueLicense(
                  listData,
                  TYPE_SELECT_CHUNG_TU,
                  5,
                  9,
                )}
              </React.Fragment>
            ) : (
              <React.Fragment>
                <tr>
                  <td colSpan={totalCol} className="text-center text-danger">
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
              this.props.isUpdateSubmit && !isDisableEditable ? (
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
    const isDisableEditable =
      statusSettlementCus.ConsignmentStatusId === CONSIGNMENT_STATUS_IS_CLOSE;
    const totalCol = 18;
    return (
      <React.Fragment>
        <Table bordered responsive id="settlementTable">
          <thead>
            <tr className="text-center">
              <th>STT</th>
              <th>Nội dung</th>
              <th colSpan="6">
                Lượng giao/ Lượng nhận/Hao hụt / Số lượng / ĐVT
              </th>
              <th>Địa điểm</th>
              <th style={{ maxWidth: "100px" }}>Hóa đơn</th>
              <th>Đơn giá (VNĐ)</th>
              <th>Thành tiền (VNĐ)</th>
              <th>VAT</th>
              <th>Ghi chú</th>
              <th>Chức năng</th>
              <th>
                {this.renderCheckboxPdf(
                  undefined,
                  this.state.idSelectedList?.isAll,
                  true,
                  "notcont",
                )}
              </th>
              <th>Thêm số cont</th>
              <th>Ngày hóa đơn</th>
              <th>Ngày thanh toán</th>
            </tr>
          </thead>
          <tbody>
            {listData !== undefined &&
            listData.length > 0 &&
            !this.props.loading ? (
              <React.Fragment>
                <tr className="title-td">
                  <td>I</td>
                  <td colSpan={totalCol}>Phí dịch vụ</td>
                </tr>
                {this.renderTableMapValueCustomNotCont(
                  listData,
                  TYPE_SELECT_DICH_VU,
                )}
                <tr className="title-td">
                  <td>II</td>
                  <td colSpan={totalCol}>Phí chi hộ trả hộ</td>
                </tr>
                {this.renderTableMapValueDownPaymentNotCont(
                  listData,
                  TYPE_SELECT_TRA_HO,
                )}
                <tr className="title-td">
                  <td>III</td>
                  <td colSpan="6">Chứng từ trả khách</td>
                  <td>Số lượng</td>
                  <td colSpan="">Số chứng từ</td>
                  <td colSpan={totalCol - 8}></td>
                </tr>
                {this.renderTableMapValueLicense(
                  listData,
                  TYPE_SELECT_CHUNG_TU,
                  6,
                  10,
                )}
              </React.Fragment>
            ) : (
              <React.Fragment>
                <tr>
                  <td
                    colSpan={totalCol + 2}
                    className="text-center text-danger"
                  >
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
              this.props.isUpdateSubmit && !isDisableEditable ? (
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
                <Col>Tổng lượng giao :</Col>
                <Col>
                  {weightSummary && weightSummary.DeliveryWeightSummary
                    ? weightSummary.ReceiveSummary + " kg"
                    : ""}
                </Col>
                <Col></Col>
              </Row>
              <Row className="font-weight-bold font-italic">
                <Col>Tổng lượng nhận :</Col>
                <Col>
                  {weightSummary && weightSummary.ReceiveSummary
                    ? weightSummary.DeliveryWeightSummary + " kg"
                    : ""}{" "}
                </Col>
                <Col></Col>
              </Row>
              <Row className="font-weight-bold font-italic">
                <Col>Tổng hao hụt :</Col>
                <Col>
                  {parseFloat(
                    weightSummary && weightSummary.ReceiveSummary
                      ? weightSummary.ReceiveSummary
                      : 0,
                  ) -
                    parseFloat(
                      weightSummary && weightSummary.DeliveryWeightSummary
                        ? weightSummary.DeliveryWeightSummary
                        : 0,
                    )}{" "}
                  kg
                </Col>
                <Col></Col>
              </Row>
            </Col>
          </Row>
        </Card>
      </React.Fragment>
    );
  }

  submitCloseSettlementCustomer() {
    const dataChangeStatus = {
      ConsignmentId: parseInt(this?.props?.match?.params?.orderId ?? null),
      ConsignmentClose: true,
    };
    this.props
      .updateStatusSettlement(dataChangeStatus)
      .then((res) => {
        toast.info("Cập nhật thông tin thành công !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
        this.processingDataFromServer();
        this.handleCloseModalConfirm();
      })
      .catch((err) => {
        this.handleCloseModalConfirm();
        toast.error("Cập nhật thông tin thất bại !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  }

  findDataPaymentBehaftCheckCloseSettlement() {
    const { listData } = this.props;
    const feePaymentBehaft = this.findDataByType(listData, TYPE_SELECT_TRA_HO);
    const dataNotHasBillNo = feePaymentBehaft.filter((el) => {
      return !el.BillNo && el.BillNo !== "";
    });
    return dataNotHasBillNo;
  }

  onConfirm = () => {
    const dataNotHasBillNo = this.findDataPaymentBehaftCheckCloseSettlement();
    if (dataNotHasBillNo.length > 0) {
      this.handleOpenModalConfirmInsertBillNo();
    } else {
      this.submitCloseSettlementCustomer();
    }
  };

  onConfirmInsertBillNo = () => {
    let id = this?.props?.match?.params?.orderId ?? null;
    const dataNotHasBillNo = this.findDataPaymentBehaftCheckCloseSettlement();
    const mapBillNo = dataNotHasBillNo.map((el) => {
      return { ...el, BillNo: "Không lấy hóa đơn" };
    });
    const createFuncsSubmitFeeNormal =
      this.props.actionUpdateSettlementCustumers(id, mapBillNo);
    const dataChangeStatus = {
      ConsignmentId: parseInt(this?.props?.match?.params?.orderId ?? null),
      ConsignmentClose: true,
    };
    Promise.all([
      createFuncsSubmitFeeNormal,
      this.props.updateStatusSettlement(dataChangeStatus),
    ])
      .then((res) => {
        // toast.info('Cập nhật thông tin thành công !', {
        //   position: toast.POSITION.TOP_CENTER,
        //   autoClose: TIME_SHOW_ALERT_MESS
        // });
        this.processingDataFromServer();
        this.handleCloseModalConfirm();
        this.handleCloseModalConfirmInsertBillNo();
      })
      .catch((err) => {
        this.handleCloseModalConfirmInsertBillNo();
        this.handleCloseModalConfirm();
        // toast.error('Cập nhật thông tin thất bại !', {
        //   position: toast.POSITION.TOP_CENTER,
        //   autoClose: TIME_SHOW_ALERT_MESS
        // });
      });
  };

  onConfirmNotInsertBillNo = () => {
    this.submitCloseSettlementCustomer();
  };

  renderModalConfirm() {
    return (
      <Modal
        backdrop="static"
        isOpen={this.state.isShowModalConfirm}
        toggle={() => this.handleOpenModalConfirm()}
      >
        {this.renderModalConfirmInsertBillNo()}
        <ModalHeader toggle={() => this.handleOpenModalConfirm()}>
          Xác nhận đóng quyết toán khách hàng
        </ModalHeader>
        <ModalBody>
          Bạn sẽ không chỉnh sửa được nội dung. Bạn chắc chắn ?
        </ModalBody>
        <ModalFooter>
          <Button color="success" onClick={this.onConfirm}>
            Xác nhận
          </Button>{" "}
          <Button color="secondary" onClick={() => this.handleCloseModalConfirm()}>
            Đóng
          </Button>
        </ModalFooter>
      </Modal>
    );
  }

  renderModalConfirmInsertBillNo() {
    return (
      <Modal
        isOpen={this.state.isShowModalConfirmInsertBillNo}
        toggle={() => this.handleOpenModalConfirmInsertBillNo()}
      >
        <ModalHeader toggle={() => this.handleOpenModalConfirmInsertBillNo()}>
          Xác nhận
        </ModalHeader>
        <ModalBody>
          Hệ thống sẽ thêm thông tin hóa đơn `Không lấy hóa đơn` vào phí chi trả
          hộ ?
        </ModalBody>
        <ModalFooter>
          <Button color="success" onClick={this.onConfirmInsertBillNo}>
            Đồng ý
          </Button>{" "}
          <Button color="info" onClick={this.onConfirmNotInsertBillNo}>
            Không đồng ý
          </Button>{" "}
          <Button
            color="secondary"
            onClick={() => this.handleCloseModalConfirmInsertBillNo()}
          >
            Đóng
          </Button>
        </ModalFooter>
      </Modal>
    );
  }

  onHandleSubmitConsignment(payload) {
    const payloadSubmit = {
      ...payload,
      AcceptableWastageWeight: convertToNumber(payload.AcceptableWastageWeight),
      WastageRate: payload.WastageRate ? parseFloat(payload.WastageRate) : null,
      CompensationPrice: convertToNumber(payload.CompensationPrice),
      Vat: payload.Vat ? parseFloat(payload.Vat) : null,
      WastageCompensation: convertToNumber(payload.WastageCompensation),
      CompensationWeight: convertToNumber(payload.CompensationWeight),
    };
    this.props
      .updateConsignmentInfoExtends(payloadSubmit)
      .then((res) => {
        this.props.actionGetSummaryDataEx(
          this?.props?.match?.params?.orderId ?? null,
        );
      })
      .catch((err) => {});
  }

  onShowHideSearch = () => {
    const currentValue = !this.state.showSearch;
    this.setState({ showSearch: currentValue });
  };

  onChangeTypePrint = (value) => {
    this.setState({ typePrint: value });
  };

  renderConsigmentInfo = () => {
    const cardBorderStyle = this.state.showSearch
      ? {
          border: "1px solid #c8ced3",
          borderRadius: 5,
        }
      : {
          borderTop: "1px solid #c8ced3",
          borderLeft: "none",
          borderRight: "none",
          borderBottom: "none",
          borderRadius: 0,
        };

    return (
      <Card style={{ ...cardBorderStyle, width: "-webkit-fill-available" }}>
        <CardBody
          className="card-color"
          style={{ paddingBottom: 5, paddingTop: 15, marginTop: -27 }}
        >
          <span
            style={{
              width: 200,
              backgroundColor: "#fff",
              padding: 5,
              borderRadius: 5,
              marginLeft: this.state.showSearch ? -15 : -20,
            }}
            disabled={this.props.loading}
            onClick={this.onShowHideSearch}
          >
            <b>
              {this.state.showSearch ? (
                <Fragment>
                  <i className="fa fa-angle-down" /> Ẩn công thức tính hao hụt
                  của lô hàng
                </Fragment>
              ) : (
                <Fragment>
                  <i className="fa fa-angle-right" /> Hiển thị công thức tính
                  hao hụt của lô hàng
                </Fragment>
              )}
            </b>
          </span>
          {this.state.showSearch ? (
            <div style={{ marginTop: this.state.showSearch ? 16 : 0 }}>
              <FormUpdateConsignment
                consignmentId={this?.props?.match?.params?.orderId ?? null}
                onHandleSubmitConsignment={(payload) =>
                  this.onHandleSubmitConsignment(payload)
                }
                consignmentInfos={this?.props?.consignmentInfos ?? {}}
                handleClose={() => this.onShowHideSearch()}
                typePrint={this.state.typePrint}
                onChangeTypePrint={this.onChangeTypePrint}
              />
              <span className="text-danger">
                ⚠️ Dữ liệu hao hụt sẽ được cập nhật ở phần thông tin mở rộng của
                lô hàng tương ứng trong quản lý lô hàng
              </span>
            </div>
          ) : null}
        </CardBody>
      </Card>
    );
  };

  setActive = (idx) => {
    this.setState({ active: idx });
    this.props.getConsignmentInfoById(
      this?.props?.match?.params?.orderId ?? null,
    );
  };

  renderTabData() {
    return (
      <React.Fragment>
        <CTabs
          activeTab={this.state.active}
          onActiveTabChange={(idx) => this.setActive(idx)}
        >
          <CNav variant="tabs">
            <CNavItem>
              <CNavLink>Tổng hợp phí</CNavLink>
            </CNavItem>
            <CNavItem>
              <CNavLink>Chi tiết</CNavLink>
            </CNavItem>
          </CNav>
          <CTabContent>
            <CTabPane>{this.renderTableDetail()}</CTabPane>
            <CTabPane>{this.renderTableSummaryTab()}</CTabPane>
            <CTabPane>{this.renderTableDetailExcel()}</CTabPane>
          </CTabContent>
        </CTabs>
      </React.Fragment>
    );
  }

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
              <td>{fommatCurrency(el.DeliveryWeight)}</td>
              <td>{fommatCurrency(el.ScaledOverallDeliveryWeight)}</td>
              <td>{fommatCurrency(el.ReceiveWeight)}</td>
              <td>{fommatCurrency(el.ScaledOverallReceiveWeight)}</td>
              <td>{fommatCurrency(el.Diff)}</td>
              <td>{fommatCurrency(el.TotalDiff)}</td>
              <td>{el.ReduceLimit ? el.ReduceLimit : ""}</td>
              <td>{el.ReduceOutLimit}</td>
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
        </tr>
      </React.Fragment>
    );
  };

  convertDeliveryDataForCaculatorTotal(datas) {
    let result = [];
    if ((datas && datas.length === 0) || !datas) return [];
    datas.forEach((el) => {
      const item = el.field;
      result.push(...item);
    });
    return result;
  }

  mapTableReportWithData() {
    const { deliveryData, consignmentInfos } = this.props;
    // const data = convertObjectToArrayInObject(EXMAPLE_DATA_TEST, 'Address');
    const data = convertDataDelivery(deliveryData, consignmentInfos);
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

  extractColumnsHeaderTable = (columns) => {
    let subColumnsHeader = this.getSubHeaderColumns(columns);
    const hasChild = columns.some((column) => {
      return column.SysSettingGrids;
    });
    const columnsMerged = [columns, subColumnsHeader];
    const columnsRender = hasChild ? columnsMerged : [[...columns]];
    return this.mapTitleColumnsTable(columnsRender);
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

  renderTitleColumnsTable() {
    return <thead>{this.extractColumnsHeaderTable(TABLE_COLUMNS)}</thead>;
  }

  renderTableDetailData() {
    return <tbody>{this.mapTableReportWithData()}</tbody>;
  }

  renderTableSummaryTab() {
    return (
      <React.Fragment>
        <Table bordered className="table-custom">
          {this.renderTitleColumnsTable()}
          {this.renderTableDetailData()}
        </Table>
      </React.Fragment>
    );
  }

  getDisplayDetailColumnsMode() {
    const displayDetailInfoMode = getModeSettings(
      this.props.allSettingInfos,
      GROUP_SETTING_INFOS.Display_detail_info_settlement_customers.GroupId,
      GROUP_SETTING_INFOS.Display_detail_info_settlement_customers.Name,
    );
    const isDisplayDetailInfoColumns =
      displayDetailInfoMode ===
      DISPLAY_DETAIL_INFO_SETTLEMET_CUSTOMERS_MODE.Display;
    return isDisplayDetailInfoColumns;
  }

  getDisplayBtnSendEmail() {
    const isDisplayBtn = getModeSettings(
      this.props.allSettingInfos,
      GROUP_SETTING_INFOS.Report_Company_Auto_Email.GroupId,
      GROUP_SETTING_INFOS.Report_Company_Auto_Email.Name,
    );
    const isDisplay = isNullOrEmpty(isDisplayBtn) ? false : true;
    return isDisplay;
  }

  renderTableDetail() {
    const {
      statusSettlementCus,
      truckingFee,
      consignmentInfos,
      deliveryData,
      summaryDatas,
    } = this.props;
    const data = convertDataDelivery(deliveryData, consignmentInfos);
    return (
      <div id="">
        <div id="csu1">
          {" "}
          {statusSettlementCus.TruckingTypeId === TRUCKING_TYPE_ID_IS_CONT
            ? this.renderTableData()
            : this.renderTableDataNotCont()}
          {statusSettlementCus.TruckingTypeId ===
            TRUCKING_TYPE_ID_IS_NOT_CONT && this.props.listData
            ? this.renderReport()
            : null}
        </div>

        <div id="cus_table1">
          {renderReduceFeeCar(summaryDatas, (payload) =>
            this.handleUpdateCompanyPaidWeightLoss(payload),
          )}
          <br />
        </div>

        {(consignmentInfos && consignmentInfos.WastageRate) ||
        consignmentInfos.CompensationWeight
          ? renderReduceFeeTotal(truckingFee.data, consignmentInfos, data)
          : null}
        {this.renderConsigmentInfo()}
      </div>
    );
  }

  renderTableDetailExcel() {
    const {
      statusSettlementCus,
      truckingFee,
      consignmentInfos,
      deliveryData,
      summaryDatas,
    } = this.props;
    const data = convertDataDelivery(deliveryData, consignmentInfos);
    return (
      <div id="print" style={{ display: "none" }}>
        <div id="csu1">
          {" "}
          {statusSettlementCus.TruckingTypeId === TRUCKING_TYPE_ID_IS_CONT
            ? this.renderTableData(true)
            : this.renderTableDataNotCont()}
          {statusSettlementCus.TruckingTypeId ===
            TRUCKING_TYPE_ID_IS_NOT_CONT && this.props.listData
            ? this.renderReport()
            : null}
        </div>

        <div id="cus_table1">
          {renderReduceFeeCar(summaryDatas, (payload) =>
            this.handleUpdateCompanyPaidWeightLoss(payload),
          )}
          <br />
        </div>

        {(consignmentInfos && consignmentInfos.WastageRate) ||
        consignmentInfos.CompensationWeight
          ? renderReduceFeeTotal(truckingFee.data, consignmentInfos, data)
          : null}
        {this.renderConsigmentInfo()}
      </div>
    );
  }

  handleUpdateCompanyPaidWeightLoss(payload) {
    this.props.updateCompanyPaidWeightLoss(payload).then((res) => {
      this.props.actionGetSummaryDataEx(
        this?.props?.match?.params?.orderId ?? null,
      );
    });
  }

  onClickMail = async () => {
    const emailFile = await this.handleCreateDefaultFile();
    const Email = this.props.consignmentInfos?.Customer?.Email
      ? this.props.consignmentInfos.Customer.Email.split(",")
      : null;
    this.props.setOpenEmailModal({
      fileDefaultInfo: emailFile,
      Subject: "Thông báo về lô hàng " + this.props.match?.params?.name || "",
      Tos: Email ? Email : null,
    });
  };

  handleSendEmail = (payload) => {
    this.props
      .sendEmail(payload)
      .then(() => {
        toast.info(this.props.formAlertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: 2000,
        });
        this.props.setCloseEmailModal();
      })
      .catch(() => {
        toast.error(this.props.formAlertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: 2000,
        });
      });
  };

  handleCreateDefaultFile = async () => {
    /* 2021/08/03 HuongPT create initialValues for email form */
    // create document
    const docDefinition = await this.createDocDefinition();
    const pdfDocGenerator = pdfMake.createPdf(docDefinition);
    // convert to base64
    let fileBase64 = null;
    const waitBase64 = (pdfData) =>
      new Promise((resolve) => {
        pdfData.getBase64((data) => {
          fileBase64 = data;
          resolve();
        });
      });
    await waitBase64(pdfDocGenerator);
    // set param
    const name = this.props.match.params.name;
    const payload = {
      name: "Quyết toán khách hàng lô hàng " + name + ".pdf",
      // Attachments: fileBuffer,
      fileBase64: fileBase64,
    };
    return payload;
  };

  renderEmail() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.props.isOpenEmailFormModal}
                toggle={() => this.props.setCloseEmailModal()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.props.setCloseEmailModal()}>
                  Gửi Email cho khách hàng
                </ModalHeader>
                <ModalBody>
                  <EmailForm
                    onHandleSubmit={this.handleSendEmail}
                    isRenderSelectTemplate={true}
                    isRenderSelectImageButton={true}
                    urlGetImage={`/Consignment/getResource/${this.props?.match?.params?.orderId}`}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  render() {
    return (
      <div>
        <OverlayWrapper active={this.props.loading}>
          <Row>
            {this.renderShowAlert()}
            {this.renderFormCreate()}
            {this.renderModalConfirm()}
            {this.renderModalMove()}
            {this.renderModalSplitFeeByContainer()}
            <Col>
              <Card>
                <CardHeader>{this.renderExportFile()}</CardHeader>
                <CardBody>
                  {this.renderFormAddData()}

                  {this.renderTabData()}
                </CardBody>
              </Card>
            </Col>
          </Row>
        </OverlayWrapper>
        {this.renderEmail()}
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  return {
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
    truckingFee: state.truckingFeeStore.truckingFee,
    deliveryData: state.deliveryDetailReportStore.details,
    summaryDatas: state.settlementFollowCustomerReducers.summaryDatas,
    allSettingInfos: state.settingInfoStore.dataSettings,
    customsCleanrances: normalizeToOptions(
      state?.transportationPlanStore?.containers ?? [],
      "ContSerialNo",
    ),
    ...state.EmailStore,
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    getList: (value) => dispatch(getList(value)),
    createTemplate: (id) => {
      dispatch(createTemplate(id));
    },
    getSettingInfoByGroupId: (id) => {
      dispatch(getSettingInfoByGroupId(id));
    },
    changeEditTableFieldSettlement: (
      id,
      fieldName,
      value,
      error,
      item,
      acceptDecimal,
    ) => {
      dispatch(
        changeEditTableFieldSettlement(
          id,
          fieldName,
          value,
          error,
          item,
          acceptDecimal,
        ),
      );
    },
    onKeyUpActionsFieldSettlement: (id, isFocusTotal, type, fieldName) => {
      dispatch(
        onKeyUpActionsFieldSettlement(id, isFocusTotal, type, fieldName),
      );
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
    actionCreateDataSettlementCustomer: (consignmentId, payload) =>
      dispatch(actionCreateDataSettlementCustomer(consignmentId, payload)),
    updateConsignmentInfoExtends: (payload) =>
      dispatch(updateConsignmentInfoExtends(payload)),
    getConsignmentInfoById: (id) => dispatch(getConsignmentInfoById(id)),
    actionSearchTruckingFee: (value, pageNo, pageSize) =>
      dispatch(actionSearchTruckingFee(value, pageNo, pageSize)),
    setValueDefaultPropsDataFee: (value) =>
      dispatch(setValueDefaultPropsDataFee(value)),
    actionUpdateAddingTruckingFee: (value) =>
      dispatch(actionUpdateAddingTruckingFee(value)),
    getDeliveryDetailDate: (consignmentId) =>
      dispatch(getDeliveryDetailDate(consignmentId)),
    actionGetSummaryDataEx: (consignmentId) =>
      dispatch(actionGetSummaryDataEx(consignmentId)),
    updateSplitFeeByContainer: (payload) =>
      dispatch(updateSplitFeeByContainer(payload)),
    getAllSettingInfo: () => {
      dispatch(getAllSettingInfo());
    },
    deleteDataSettlementCustomers: (consignmentId) =>
      dispatch(deleteDataSettlementCustomers(consignmentId)),
    updateStatusSettlement: (payload) =>
      dispatch(actionUpdateStatusSettlement(payload)),
    sendEmail: (payload) => dispatch(sendEmail(payload)),
    setOpenEmailModal: (payload) => dispatch(setOpenEmailModal(payload)),
    setCloseEmailModal: () => dispatch(setCloseEmailModal()),
    getOrderManagementInputByID: (id) =>
      dispatch(actionGetOrderManagementInputByID(id)),
    getTruckingFeeByConsignmentId: (id) =>
      dispatch(actionGetTruckingFeeByConsignmentId(id)),
    updateCompanyPaidWeightLoss: (payload) =>
      dispatch(updateCompanyPaidWeightLoss(payload)),
    customerSettlementTotalfee: (id) =>
      dispatch(customerSettlementTotalfee(id)),
    actionsChangeFeeCategory: (feeId, feeCategoryId) =>
      dispatch(
        actionChangeFeeCategoryInSettlementCustomer(feeId, feeCategoryId),
      ),
    getDispatchContainers: (id) =>
      dispatch(actionGetTransportationPlanListByConsignmentID(id)),
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(withRouter(SettlementFollowCusDefault));
