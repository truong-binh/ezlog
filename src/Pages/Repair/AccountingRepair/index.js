import React from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import Select from "react-select";
import { toast, ToastContainer } from "react-toastify";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  FormGroup,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
} from "reactstrap";
import {
  CNav,
  CNavItem,
  CNavLink,
  CTabContent,
  CTabPane,
  CTabs,
} from "@coreui/react";
import { getAll } from "actions/employees";
import { updateShowAlert } from "actions";
import {
  createDataRepair,
  getListDataPerpage,
  searchAccountingRepairItems,
  searchAccountingRepairItemsAll,
  updateDataRepair,
  updateStatusBehaft,
  updateStatusSettlement,
} from "actions/repair/accountingListRepair";
import { getSettingInfoByGroupId } from "actions/settingInfo.js";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { Tooltip } from "antd";
import exportExcel from "commons/export/exportExcel.js";
import { GetAllDataDowload } from "commons/GetAllDataDowload.js";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
// import { formatNumberToReadableString } from '../../../commons/MathUtils.js';
import {
  composeDriverName,
  formmatDateToDDMMYYYYY,
  isNull,
  isNullOrEmpty,
  mapValueToFieldReport,
  renderHeaderReportPrint,
} from "commons/utils.js";
import { fommatCurrency } from "commons/ValidateEditable.js";
import {
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  TIME_SHOW_ALERT_MESS,
} from "const/common.js";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant.js";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import moment from "moment";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn.js";

import {
  columnHeaderBill,
  columnHeaderPaymentBehaft,
  columnPaymentBehaft,
  columnSettlement,
  columnSubHeaderBill,
  styleExportFile,
} from "./columRenderFile.js";
import { contentSettlement, renderSignBill } from "./commonsPrintBoby.js";
import MyFormCreateUpdate from "./Form/edit";
import EditStatusBillNo from "./Form/editOpenBillNo";
import MyForm from "./Form/form";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./react_dates_overrides.css";
import "./styles.css";
import { EditOutlined, PlusOutlined, PrinterOutlined, SettingOutlined, SyncOutlined } from '@ant-design/icons';

pdfMake.vfs = pdfFonts;
const CustomizeTable = React.lazy(
  () => import("../../../views/CustomizeTable/CustomizeTable"),
);

const TITLE_EDIT_FORM_PAYMENT_BEHAFT = "Cập nhật trạng thái tạm ứng sửa chữa ";
const TITLE_EDIT_FORM_SETTLEMENT_ORDER =
  "Cập nhật trạng thái quyết toán sửa chữa";
const SETTLEMENT_STATUS_OPEN = 2;
const SETTLEMENT_STATUS_CLOSE = 3;
const searchField = [
  {
    value: 1,
    label: "Mã tạm ứng",
  },
  {
    value: 2,
    label: "Người tạm ứng",
  },
];

const searchModeField = [
  {
    label: "Ngày tạm ứng",
    value: 0,
  },
  {
    label: "Ngày hoàn thành hồ sơ",
    value: 1,
  },
  {
    label: "Ngày sửa chữa",
    value: 2,
  },
];

const SEARCH_CODE_MODE = 1;

class AccountingRepair extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      listPerPage: [],
      searchValue: "",
      isShowModal: false,
      isShowModalCreate: false,
      isShowModalEditBillNo: false,
      modalStatus: "",
      modalStatusCreate: "",
      modalData: {},
      modalDataCreate: {},
      modalDataEditBillNo: {},
      isShowModalConfirm: false,
      dataSubmit: {},
      dataSources: [],
      isShowModalPrint: false,
      modalDataPrint: {},
      settlementStatusIsClosed: false,
      textSearch: "",
      screenName: "RepairAccounting",
      isShowSetupModal: false,
      active: 0,
      startDate: moment().startOf("M"),
      endDate: moment(),
      searchMode: searchField[0],
      valueId: null,
      searchValues: {
        BillCode: null,
        TractorTrailer: null,
        RepairingContent: null,
        Employee: null,
      },
      searchDateMode: searchModeField[0],
      excelPayload: null,
    };
    this.table = React.createRef();
  }

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns(this.state.screenName)
      .then((res) => {
        this.onSearch();
      })
      .catch((err) => {
        // console.log(err);
      });
    this.props.getSettingInfoByGroupId(2);
    this.props.getAll();
  }

  mapFieldDatatoArray = (array, fieldName) => {
    if (array && array.length > 0) {
      switch (fieldName) {
        case "Car": {
          let result = array.map((el) => {
            if (el.TractorTrailer) {
              return (
                el.TractorTrailer.PrePlateNo + "-" + el.TractorTrailer.PlateNo
              );
            } else {
              return "";
            }
          });
          return result;
        }

        case "TotalAmount": {
          let settlements = array.map((el) => {
            return fommatCurrency(el.TotalAmount);
          });
          return settlements;
        }

        case "date": {
          let dates = array.map((el) => {
            return el.RepairFinishDate !== undefined &&
              el.RepairFinishDate !== null
              ? el.RepairFinishDate.slice(0, 10) + ""
              : "";
          });
          return dates;
        }

        case "SettlementStatusId": {
          let statuss = array.map((el) => {
            return el.SettlementStatusId;
          });
          return statuss;
        }

        case "RepairContent": {
          let repairContent = array.map((el) => {
            return el.RepairingContent ? el.RepairingContent : "";
          });
          return repairContent;
        }

        case "BillNo": {
          let billCode = array.map((el) => {
            return el.BillCode ? el.BillCode : "";
          });
          return billCode;
        }

        default:
          return "";
      }
    } else {
      return [];
    }
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.listPerPage !== nextProps.listPerPage) {
      this.setState({ listPerPage: nextProps.listPerPage });
      if (this.props.isCloseModal) {
        this.handleCloseModal();
        this.handleCloseModalCreate();
        this.handleCloseModalEditBillNo();
      }
    }
    if (!this.props.reload && nextProps.reload) {
      const idx = this.state.active;
      if (idx === 0) {
        this.onSearch();
      } else {
        const settlementStatusId =
          idx === 0
            ? ""
            : idx === 1
              ? SETTLEMENT_STATUS_OPEN
              : SETTLEMENT_STATUS_CLOSE;
        this.refetchAccountingRepairList(
          1,
          this.props.pagination.pageSize,
          settlementStatusId,
          idx,
        );
      }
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

  onClickEdit(item, status, settlementStatus) {
    this.setState({
      modalData: item,
      isShowModal: true,
      modalStatus: status,
      settlementStatusIsClosed: settlementStatus,
    });
  }

  onClickEditFormCreate(item, status) {
    this.setState({
      modalDataCreate: item,
      isShowModalCreate: true,
      modalStatusCreate: status,
    });
  }

  onClickEditBillNo(item) {
    this.setState({
      modalDataEditBillNo: item,
      isShowModalEditBillNo: true,
    });
  }

  handleOpenModal(status, modalData) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalData: modalData,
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

  handleOpenModalCreate(status, modalData) {
    this.setState({
      isShowModalCreate: !this.state.isShowModalCreate,
      modalStatusCreate: status,
      modalDataCreate: modalData,
    });
  }

  handleCloseModalCreate() {
    this.setState({
      isShowModalCreate: false,
    });
  }

  handleOpenModalEditBillNo() {
    this.setState({
      isShowModalEditBillNo: !this.state.isShowModalEditBillNo,
    });
  }

  handleCloseModalEditBillNo() {
    this.setState({
      isShowModalEditBillNo: false,
    });
  }

  handleOpenModalPrint(data) {
    this.setState({
      isShowModalPrint: !this.state.isShowModalPrint,
      modalDataPrint: data,
    });
  }

  handleCloseModalPrint() {
    this.setState({
      isShowModalPrint: false,
    });
  }

  onClickLinkPaymentBehaft = (value) => {
    localStorage.setItem("statusPaymentBehaft", value);
  };

  onClickLinkSettlementOder = (value) => {
    localStorage.setItem("statusSettlementOrder", value);
  };

  changePageData = (pageNo, pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)) => {
    const { active } = this.state;
    const settlementStatusId =
      active === 0
        ? ""
        : active === 1
          ? SETTLEMENT_STATUS_OPEN
          : SETTLEMENT_STATUS_CLOSE;

    this.refetchAccountingRepairList(
      pageNo,
      pageSize,
      settlementStatusId,
      active,
    );
    //  else {
    //   this.props.getListDataPerpage(pageNo, parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE));
    // }
  };

  onHandleSubmit(payload) {
    const { modalStatus, modalData } = this.state;
    let consignmentId = modalData.Id;
    let statusId = payload?.statusId ? parseInt(payload.statusId) : null;
    this.setState({
      dataSubmit: {
        statusId: statusId,
        consignmentId: consignmentId,
        modalStatus: modalStatus,
      },
    });

    if (modalStatus === "settlement" && statusId === 3) {
      this.handleOpenModalConfirm();
    } else {
      if (this.state.settlementStatusIsClosed === false) {
        this.handleOpenModalConfirm();
      } else {
        this.submitData(modalStatus, consignmentId, statusId);
      }
    }
  }

  onConfirm = () => {
    const { dataSubmit } = this.state;
    this.submitData(
      dataSubmit.modalStatus,
      dataSubmit.consignmentId,
      dataSubmit.statusId,
    );
    this.handleCloseModalConfirm();
  };

  submitData = (modalStatus, consignmentId, statusId) => {
    if (modalStatus === "behaft") {
      this.props.updateStatusBehaft(consignmentId, statusId);
    } else {
      this.props.updateStatusSettlement(consignmentId, statusId);
    }
  };

  onHandleSubmitCreate(payload) {
    const { modalStatusCreate } = this.state;
    let totalAmount =
      payload.TotalAmount !== undefined
        ? payload.TotalAmount.replaceAll(/,/g, "")
        : null;
    let employees =
      payload.EmployeeId !== undefined
        ? typeof payload.EmployeeId === "object"
          ? payload.EmployeeId.value
          : payload.EmployeeId
        : null;

    let data = {
      ...payload,
      TotalAmount: parseInt(totalAmount),
      EmployeeId: employees,
      AdvancePaymentCode: payload.AdvancePaymentCode,
    };

    if (modalStatusCreate === "create") {
      this.props.createDataRepair(data);
    } else {
      this.props.updateDataRepair(data);
    }
  }

  statusCounter(array) {
    let counter = 0;
    for (const item of array) {
      counter =
        item.RepairingStatusId !== null && item.RepairingStatusId === 19
          ? counter + 1
          : counter;
    }
    return counter;
  }

  total = (accumulator, currentValue) => {
    return parseInt(accumulator) + parseInt(currentValue);
  };

  renderTotalAmount = (array, type) => {
    if (array && array.length === 0) {
      return 0;
    } else {
      if (type === "payment") {
        let result = array.map((el) =>
          el.TotalAmount !== null ? el.TotalAmount : 0,
        );
        let total = result.reduce(this.total);
        return total;
      } else {
        let result = array.map((el) =>
          el.ActualTotalAmount !== null ? el.ActualTotalAmount : 0,
        );
        let total = result.reduce(this.total);
        return total;
      }
    }
  };

  //   mapValueDisplayDocument = (value, indexValue, i, arrData) => {
  //     switch (indexValue) {
  //       case "no":
  //         return i + 1;
  //       case "TotalPaymentBehaft":
  //         return arrData.TotalAmount ? fommatCurrency(arrData.TotalAmount) : "";
  //       case "DateBehaft":
  //         return arrData.AdvancePaymentDate !== null &&
  //           arrData.AdvancePaymentDate !== undefined
  //           ? arrData.AdvancePaymentDate.slice(0, 10)
  //           : "";
  //       case "Position":
  //         return "";
  //       case "Car":
  //         return arrData.Repairing.length > 0
  //           ? arrData.Repairing !== undefined &&
  //             arrData.Repairing !== null &&
  //             arrData.Repairing[0].TractorTrailer !== undefined &&
  //             arrData.Repairing[0].TractorTrailer !== null
  //             ? arrData.Repairing[0].TractorTrailer.PrePlateNo +
  //               "-" +
  //               arrData.Repairing[0].TractorTrailer.PlateNo
  //             : ""
  //           : "";

  //       case "TotalSettlement":
  //         return arrData.Repairing.length > 0
  //           ? arrData.Repairing !== undefined &&
  //             arrData.Repairing !== null &&
  //             arrData.Repairing[0] !== undefined &&
  //             arrData.Repairing[0] !== null
  //             ? fommatCurrency(arrData.Repairing[0].TotalAmount)
  //             : 0
  //           : "";

  //       case "BillDate":
  //         return arrData.Repairing.length > 0
  //           ? arrData.Repairing !== undefined &&
  //             arrData.Repairing !== null &&
  //             arrData.Repairing[0].RepairFinishDate !== undefined &&
  //             arrData.Repairing[0].RepairFinishDate !== null
  //             ? arrData.Repairing[0].RepairFinishDate.slice(0, 10)
  //             : ""
  //           : "";

  //       case "TotalAmount":
  //         return arrData.TotalSettlement
  //           ? fommatCurrency(arrData.TotalSettlement)
  //           : "";
  //       case "Contine":
  //         return arrData.TotalSettlement
  //           ? fommatCurrency(arrData.TotalSettlement)
  //           : "";
  //       default:
  //         return value;
  //     }
  //   };

  mapValueDisplayDocument = (indexValue, i, item, indexRepair) => {
    const checkLengthRepair = item.Repairing.length > 0;
    switch (indexValue) {
      case "no":
        // return checkLengthRepair ? indexRepair + 1 + "" : i + 1;
        return indexRepair + 1;

      case "AdvancePaymentCode":
        return item.AdvancePaymentCode ? item.AdvancePaymentCode : "";
      case "TotalPaymentBehaft":
        return item.TotalAmount ? item.TotalAmount : "";
      case "DateBehaft":
        return item.AdvancePaymentDate !== null &&
          item.AdvancePaymentDate !== undefined
          ? item.AdvancePaymentDate.slice(0, 10)
          : "";
      case "Position":
        return checkLengthRepair &&
          item.Repairing !== undefined &&
          item.Repairing !== null &&
          item.Repairing[indexRepair].TractorTrailer !== undefined &&
          item.Repairing[indexRepair].TractorTrailer !== null &&
          item.Repairing[indexRepair].TractorTrailer.Department !== undefined &&
          item.Repairing[indexRepair].TractorTrailer.Department !== null
          ? item.Repairing[indexRepair].TractorTrailer.Department.DepartmentName
          : "";
      case "Car":
        return checkLengthRepair ? item.Car[indexRepair] : "";
      case "RepairContent":
        return checkLengthRepair ? item.RepairContent[indexRepair] : "";

      case "TotalSettlement":
        return checkLengthRepair ? item.Settlement[indexRepair] : "";

      case "BillDate":
        return checkLengthRepair && item.RepairFinishDate.length > 0
          ? item.RepairFinishDate[indexRepair]
          : "";
      case "BillCode":
        return checkLengthRepair ? item.Repairing[indexRepair].BillCode : "";

      case "TotalAmount":
        return item.TotalAmount !== undefined &&
          item.TotalAmount !== null &&
          item.Debt !== undefined &&
          item.Debt !== null
          ? fommatCurrency(
              (item.TotalAmount + "").replaceAll(",", "") - parseInt(item.Debt),
            )
          : "";
      case "Contine":
        return item.Debt ? fommatCurrency(item.Debt) : "";
      default:
        return "";
    }
  };

  mapValueDisplayDocumentPayment = (indexValue, i, item) => {
    switch (indexValue) {
      case "no":
        return i + 1;
      case "Employee":
        return item.Employee !== undefined && item.Employee !== null
          ? item.Employee.FirstName + " " + item.Employee.LastName
          : "";
      case "AdvancePaymentDate":
        return item.AdvancePaymentDate !== undefined &&
          item.AdvancePaymentDate !== null
          ? item.AdvancePaymentDate.slice(0, 10)
          : "";
      case "AdvancePaymentCode":
        return item.AdvancePaymentCode ? item.AdvancePaymentCode : "";
      case "TotalAmount":
        return item.TotalAmount ? item.TotalAmount : "";
      case "Note":
        return item.Note ? item.Note : "";
      default:
        return "";
    }
  };

  //   createTableDataDataSet(arr) {
  //     const noRowSpan = [
  //       "Position",
  //       "Car",
  //       "TotalSettlement",
  //       "BillCode",
  //       "BillDate",
  //     ];
  //     return arr.map((data, index) => {
  //       return columnSettlement.map((column) => {
  //         return {
  //           text: this.mapValueDisplayDocument(
  //             data[column.index],
  //             column.index,
  //             index,
  //             data
  //           ),
  //           rowSpan: noRowSpan.includes(column.index + "")
  //             ? ""
  //             : data.Repairing.length,
  //         };
  //       });
  //     });
  //   }

  mapSsavSparePartReceivinging = (
    indexValue,
    i,
    item,
    indexRepair,
    repairing = 0,
  ) => {
    switch (indexValue) {
      case "no":
        // return checkLengthRepair ? indexRepair + 1 + "" : i + 1;
        return indexRepair + 1 + repairing;

      case "AdvancePaymentCode":
        return item?.AdvancePaymentCode || "";
      case "TotalPaymentBehaft":
        return item?.TotalAmount || "";
      case "DateBehaft":
        return item?.AdvancePaymentDate !== null &&
          item?.AdvancePaymentDate !== undefined
          ? item?.AdvancePaymentDate.slice(0, 10)
          : "";
      // case 'Position':
      // return checkLengthRepair &&
      // item.SparePartReceiving !== undefined &&
      // item.SparePartReceiving !== null &&
      // item.SparePartReceiving[indexRepair]?.TractorTrailer !== undefined &&
      // item.SparePartReceiving[indexRepair]?.TractorTrailer !== null &&
      // item.SparePartReceiving[indexRepair]?.TractorTrailer.Department !== undefined &&
      // item.SparePartReceiving[indexRepair]?.TractorTrailer.Department !== null
      // ? item.SparePartReceiving[indexRepair]?.TractorTrailer?.Department?.DepartmentName
      // : '';
      // case 'Car':
      //   return item.SparePartReceiving?.Car || '';
      case "RepairContent":
        return (
          item.SparePartReceiving[indexRepair]?.SparePart.SparePartName +
            "(Nhập kho)" || ""
        );

      case "TotalSettlement":
        return item.Settlement[indexRepair + repairing] || "";

      case "BillDate":
        return item.SparePartReceiving[indexRepair]?.RepairFinishDate?.length >
          0
          ? item?.RepairFinishDate
          : "";
      case "BillCode":
        return item.SparePartReceiving[indexRepair]?.SparePartOrder?.Code || "";

      case "TotalAmount":
        return item.TotalAmount !== undefined &&
          repairing == 0 &&
          item.TotalAmount !== null &&
          item.Debt !== undefined &&
          item.Debt !== null
          ? fommatCurrency(
              (item.TotalAmount + "").replaceAll(",", "") - parseInt(item.Debt),
            )
          : "";
      case "Contine":
        return item?.Debt && repairing == 0 ? fommatCurrency(item?.Debt) : "";
      default:
        return "";
    }
  };

  createTableDataDataSet(item) {
    const noRowSpan = [
      "Position",
      "Car",
      "TotalSettlement",
      "BillCode",
      "BillDate",
      "RepairContent",
      "no",
    ];
    const isStyleCurrency = [
      "TotalPaymentBehaft",
      "TotalSettlement",
      "TotalAmount",
      "Contine",
    ];

    if (
      (item.Repairing && item.Repairing.length > 0) ||
      (item.SparePartReceiving && item.SparePartReceiving.length > 0)
    ) {
      const repairing = item.Repairing.map((el, indexRepair) => {
        return columnSettlement.map((column, i) => {
          return {
            text: this.mapValueDisplayDocument(
              column.index,
              i,
              item,
              indexRepair,
            ),
            rowSpan: noRowSpan.includes(column.index + "")
              ? ""
              : indexRepair === 0
                ? item.Repairing.length
                : "",
            fontSize: 9,
            alignment: isStyleCurrency.includes(column.index + "")
              ? "right"
              : "",
          };
        });
      });
      const savSparePartReceivinging = item.SparePartReceiving.map(
        (el, indexRepair) => {
          return columnSettlement.map((column, i) => {
            return {
              text: this.mapSsavSparePartReceivinging(
                column.index,
                i,
                item,
                indexRepair,
                repairing.length,
              ),
              rowSpan: noRowSpan.includes(column.index + "")
                ? ""
                : indexRepair === 0
                  ? item.SparePartReceiving.length
                  : "",
              fontSize: 9,
              alignment: isStyleCurrency.includes(column.index + "")
                ? "right"
                : "",
            };
          });
        },
      );
      return [...repairing, ...savSparePartReceivinging];
    } else {
      return columnSettlement.map((column, i) => {
        return {
          text: this.mapValueDisplayDocument(column.index, i, item, 0),
          fontSize: 9,
          alignment: isStyleCurrency.includes(column.index + "") ? "right" : "",
        };
      });
    }
  }

  createTableDataPayment(item) {
    const isStyleCurrency = ["TotalAmount"];
    return columnPaymentBehaft.map((column, i) => {
      return {
        text: this.mapValueDisplayDocumentPayment(column.index, i, item),
        fontSize: 10,
        alignment: isStyleCurrency.includes(column.index + "") ? "right" : "",
      };
    });
  }

  printDownpayment = () => {
    const item = this.state.modalDataPrint;
    const docDefinitionPaymentBehaft =
      this.createDocDefinitionPaymentBehaft(item);
    pdfMake.createPdf(docDefinitionPaymentBehaft).print();
    this.handleCloseModalPrint();
  };

  printSettlement = () => {
    const item = this.state.modalDataPrint;
    const docDefinition = this.createDocDefinition(item);
    pdfMake.createPdf(docDefinition).print();
    this.handleCloseModalPrint();
  };

  onClickPrintPdf(item) {
    this.handleOpenModalPrint(item);
  }

  createDocDefinition(data) {
    const arr = this.createTableDataDataSet(data);
    const arraySubRepair =
      (data.Repairing && data.Repairing.length > 0) ||
      (data.SparePartReceiving && data.SparePartReceiving.length > 0)
        ? arr
        : [arr];
    // console.log('data', data);
    let companyName = mapValueToFieldReport(
      this.props.dataItems,
      "Report_Company_Name",
    );
    const debt = (data.Debt + "").replaceAll(",", "");
    const docDefinition = {
      pageSize: "A4",
      //   pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        { text: contentSettlement.title, style: "header" },
        {
          text: contentSettlement.date,
          alignment: "center",
          margin: [0, 0, 0, 5],
          fontSize: 9,
          italics: true,
        },
        {
          text: `Kính gửi : BGĐ  ${companyName !== undefined && companyName !== null ? companyName : ""}`,
          alignment: "left",
          margin: [0, 0, 0, 5],
          style: "sendto",
        },
        {
          margin: [0, 0, 0, 5],
          columns: [
            {
              width: "50%",
              text: `Tên tôi là : ${
                data.Employee !== undefined && data.Employee !== null
                  ? data.Employee.FirstName + " " + data.Employee.LastName
                  : ""
              }`,
              fontSize: 10,
              alignment: "left",
            },
            {
              width: "50%",
              text: `MNV : ${data.Employee !== undefined && data.Employee !== null ? data.Employee.EmployeeCode : ""}`,
              fontSize: 10,
              alignment: "left",
            },
          ],
          // optional space between columns
          columnGap: 10,
        },
        {
          text: `Bộ phận : ${
            data.Employee !== undefined && data.Employee !== null
              ? data.Employee.JobPositionName
              : ""
          }`,
          alignment: "left",
          fontSize: 10,
          margin: [0, 0, 0, 5],
        },
        //tam ung
        {
          margin: [0, 0, 0, 5],
          columns: [
            {
              //   width: "50%",
              text: `Mã tạm ứng : ${
                data.AdvancePaymentCode !== undefined &&
                data.AdvancePaymentCode !== null
                  ? data.AdvancePaymentCode
                  : ""
              }`,
              alignment: "left",
              fontSize: 10,
            },
            {
              //   width: "50%",
              text: `Số tiền tạm ứng : ${
                data.TotalAmount !== undefined && data.TotalAmount !== null
                  ? data.TotalAmount
                  : ""
              } VNĐ`,
              alignment: "left",
              fontSize: 10,
            },
            {
              //   width: "50%",
              text: `Ngày tạm ứng : ${
                data.AdvancePaymentDate !== undefined &&
                data.AdvancePaymentDate !== null
                  ? data.AdvancePaymentDate.slice(0, 10)
                  : ""
              }`,
              alignment: "left",
              fontSize: 10,
            },
          ],
          // optional space between columns
          columnGap: 10,
        },
        {
          text: `Nội dung : ${data.Note}`,
          alignment: "left",
          fontSize: 10,
          margin: [0, 0, 0, 5],
        },
        {
          text: `Chi tiết như sau :`,
          alignment: "left",
          fontSize: 10,
          margin: [0, 0, 0, 5],
        },
        {
          style: "tableExample",
          table: {
            headerRows: 2,
            // widths: [20, 40, 50, 55, "*", "*", 50, 50, 50, 50, 50],
            // widths: [25, 40, 50, 60, "*", "*", 50, 50, 60, 80, 80],
            body: [columnHeaderBill, columnSubHeaderBill, ...arraySubRepair],
          },
        },
        {
          text: `Số tiền cần thanh toán : ${
            data.Debt !== undefined && data.Debt !== null
              ? parseInt(debt) < 0
                ? fommatCurrency(Math.abs(debt))
                : 0
              : parseInt(debt) === 0
                ? 0
                : ""
          } VNĐ`,
          alignment: "left",
          fontSize: 10,
          margin: [0, 0, 0, 5],
        },
        {
          text: `Số tiền cần phải hoàn lại : ${
            data.Debt !== undefined && data.Debt !== null
              ? parseInt(debt) < 0 || parseInt(debt) === 0
                ? 0
                : fommatCurrency(data.Debt)
              : ""
          } VNĐ`,
          alignment: "left",
          fontSize: 10,
          margin: [0, 0, 0, 5],
        },
        {
          text: contentSettlement.footer,
          alignment: "left",
          fontSize: 10,
          margin: [0, 10, 0, 5],
        },
        renderSignBill(),
      ],
      styles: styleExportFile,
      defaultStyle: {},
    };
    return docDefinition;
  }

  createDocDefinitionPaymentBehaft(data) {
    const arr = this.createTableDataPayment(data);
    let companyName = mapValueToFieldReport(
      this.props.dataItems,
      "Report_Company_Name",
    );
    const docDefinitionPaymentBehaft = {
      pageSize: "A4",
      // pageOrientation: 'landscape',
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        { text: contentSettlement.titlePaymentbehaft, style: "header_payment" },
        {
          text: contentSettlement.date,
          alignment: "center",
          margin: [0, 0, 0, 10],
          fontSize: "10",
          italics: true,
        },
        {
          text: `Kính gửi : BGĐ ${companyName !== undefined && companyName !== null ? companyName : ""}`,
          alignment: "left",
          margin: [0, 0, 0, 5],
          style: "sendto",
        },
        {
          margin: [0, 0, 0, 5],
          columns: [
            {
              width: "50%",
              text: `Tên tôi là : ${
                data.Employee !== undefined && data.Employee !== null
                  ? data.Employee.FirstName + " " + data.Employee.LastName
                  : ""
              }`,
              alignment: "left",
              fontSize: 10,
            },
            {
              width: "50%",
              text: `MNV : ${data.Employee !== undefined && data.Employee !== null ? data.Employee.EmployeeCode : ""}`,
              alignment: "left",
              fontSize: 10,
            },
          ],
          // optional space between columns
          columnGap: 10,
        },
        {
          text: `Bộ phận : ${
            data.Employee !== undefined && data.Employee !== null
              ? data.Employee.JobPositionName
              : ""
          }`,
          alignment: "left",
          margin: [0, 0, 0, 10],
          fontSize: 10,
        },
        {
          text: `Đề nghị tạm ứng số tiền : ${
            data.TotalAmount !== undefined && data.TotalAmount !== null
              ? data.TotalAmount
              : ""
          } VNĐ`,
          alignment: "left",
          margin: [0, 0, 0, 5],
          fontSize: 10,
        },
        {
          text: `Lý do : ${data.Note}`,
          alignment: "left",
          margin: [0, 5, 0, 5],
          fontSize: 10,
        },
        {
          style: "tableExample",
          table: {
            headerRows: 2,
            fontSize: 10,
            widths: [30, 50, 60, 120, 60, "*"],
            body: [columnHeaderPaymentBehaft, arr],
          },
        },
        renderSignBill(),
        // {
        //   text: ".........., ngày ..... tháng ..... năm 20.....",
        //   style: "author",
        // },
        // { text: "Người lập phiếu", style: "author" },
      ],
      styles: styleExportFile,
      defaultStyle: {
        // alignment: 'justify'
      },
    };
    return docDefinitionPaymentBehaft;
  }

  checkEnableBtnOpenBillCode = (array) => {
    if (!array || array.length === 0) {
      return false;
    }
    const itemsSettlementClosed = array.filter((el) => {
      return el.SettlementStatusId === SETTLEMENT_STATUS_CLOSE;
    });
    const result = itemsSettlementClosed.length === 0 ? false : true;
    return result;
  };

  renderActions(item) {
    const isEnableBtnOpenBillCode = this.checkEnableBtnOpenBillCode(
      item.Repairing,
    );
    return (
      <React.Fragment>
        <div className="action-btn">
          <Tooltip title="In phiếu">
            <Button
              className="button-action"
              onClick={(event) => this.onClickPrintPdf(item)}
            >
              <PrinterOutlined/>
            </Button>
          </Tooltip>
          <Tooltip title="Cập nhật">
            <Button
              className="button-action"
              onClick={() => this.onClickEditFormCreate(item, "editForm")}
              disabled={
                item.SettlementStatusId === SETTLEMENT_STATUS_OPEN ? false : true
              }
            >
              <EditOutlined/>
            </Button>
          </Tooltip>
          <Tooltip title="Đổi trạng thái HĐ">
            <Button
              className="button-action"
              onClick={() => this.onClickEditBillNo(item)}
              disabled={!isEnableBtnOpenBillCode ? true : false}
            >
              <SyncOutlined />
            </Button>
          </Tooltip>
        </div>
      </React.Fragment>
    );
  }

  onClickSetup = () => {
    this.setState({
      isShowSetupModal: !this.state.isShowSetupModal,
    });
  };

  handleCloseSetupModal() {
    this.setState({
      isShowSetupModal: false,
    });
  }

  onClickDownloadExcel = async () => {
    // downloadExcel(
    //   `${this.state.screenName}TableData`,
    //   `Thông tin quản lý sửa chữa.xlsx`,
    //   'Data',
    //   this.props.displayColumnInfos,
    //   'Quản lý sửa chữa',
    //   this.props.dataItems
    // );
    try {
      const params = this.state.excelPayload;
      this.setState({ disableExcel: true });
      const resultsAll = await GetAllDataDowload(
        params,
        this.props?.searchAccountingRepairItemsAll,
      );
      exportExcel({
        data: this.mapData(resultsAll),
        displayColumnInfos: this.props.displayColumns,
        sheetName: `Thông tin quản lý sửa chữa`,
        title: `Thông tin quản lý sửa chữa`,
        companyInfo: this.props.dataItems,
        // formulas: aggregations.reduce((a, v) => ({ ...a, [v.index]: 'sum' }), {})
      });
      this.setState({ disableExcel: false });
    } catch (error) {
      console.log(error);
      this.setState({ disableExcel: false });
    }
  };

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Quản lý sửa chữa" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModalCreate("create")}
              >
                <PlusOutlined/> Thêm mới
              </Button>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.onClickDownloadExcel();
                }}
              />
              <Tooltip title="Cài đặt">
                <Button
                  className="second-btn"
                  disabled={this.props.loading}
                  onClick={this.onClickSetup}
                >
                  <SettingOutlined/>
                </Button>
              </Tooltip>
            </div>
          </Col>
        </Row>
        {/* <i className="fa fa-align-justify"></i>
        <span> Quản lý sửa chữa</span> */}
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

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={this.state.screenName}
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
  }

  renderModalConfirm() {
    return (
      <Modal
        backdrop="static"
        isOpen={this.state.isShowModalConfirm}
        toggle={() => this.handleOpenModalConfirm()}
      >
        <ModalHeader toggle={() => this.handleOpenModalConfirm()}>
          {this.state.modalStatus !== "behaft"
            ? "Xác nhận đóng quyết toán sửa chữa"
            : "Xác nhận đóng tạm ứng sửa chữa"}
        </ModalHeader>
        <ModalBody>
          {this.state.settlementStatusIsClosed === false
            ? "Đóng hết các quyết toán đang mở . Bạn chắc chắn?"
            : "Bạn sẽ không chỉnh sửa được nội dung quyết toán sửa chữa. Bạn chắc chắn ?"}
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

  renderModalPrint() {
    return (
      <Modal
        backdrop="static"
        isOpen={this.state.isShowModalPrint}
        toggle={() => this.handleOpenModalPrint()}
      >
        <ModalHeader toggle={() => this.handleOpenModalPrint()}>
          In hóa đơn sửa chữa
        </ModalHeader>
        <ModalBody>Lựa chọn nội dung in hóa đơn sửa chữa !</ModalBody>
        <ModalFooter>
          <Button color="info" onClick={this.printDownpayment}>
            Tạm ứng
          </Button>{" "}
          <Button color="info" onClick={this.printSettlement}>
            Quyết toán
          </Button>
        </ModalFooter>
      </Modal>
    );
  }

  onSearch = () => {
    const { active } = this.state;
    const settlementStatusId =
      active === 0
        ? ""
        : active === 1
          ? SETTLEMENT_STATUS_OPEN
          : SETTLEMENT_STATUS_CLOSE;
    this.refetchAccountingRepairList(
      1,
      this.props.pagination.pageSize,
      settlementStatusId,
      active,
    );
  };

  onTextSearchChange = (event) => {
    // console.log('handle text search change', event.target.value);
    this.setState({ textSearch: event.target.value });
  };

  onTextSearchKeyUp = (event) => {
    const { active } = this.state;
    const settlementStatusId =
      active === 0
        ? ""
        : active === 1
          ? SETTLEMENT_STATUS_OPEN
          : SETTLEMENT_STATUS_CLOSE;
    if (event.key === "Enter") {
      this.refetchAccountingRepairList(
        1,
        this.props.pagination.pageSize,
        settlementStatusId,
        active,
      );
    }
  };

  refetchAccountingRepairList = (
    pageNo,
    pageSize,
    settlementStatusId,
    tabId,
  ) => {
    const { searchValues } = this.state;
    const searchValuesIsNull = Object.keys(searchValues).every((el) => {
      return isNull(el);
    });
    if (
      searchValuesIsNull &&
      tabId === 0 &&
      !this.state.startDate &&
      !this.state.endDate
    ) {
      this.props
        .getListDataPerpage(pageNo, pageSize)
        .then((res) => {})
        .catch((error) => {
          this.toastError();
        });
    } else {
      const fromDate = this.state.startDate
        ? moment(this.state.startDate).format("YYYY-MM-DD")
        : "";
      const toDate = this.state.endDate
        ? moment(this.state.endDate).format("YYYY-MM-DD")
        : "";
      const modedate = getValue(this.state.searchDateMode);
      const params = {
        SettlementStatusId: settlementStatusId,
        Page: pageNo,
        PageSize: pageSize,
        fromDate,
        toDate,
        modedate,
        ...searchValues,
      };
      this.setState({ excelPayload: params });
      this.props.searchAccountingRepairItems(params);
    }
  };

  toastError = () => {
    if (this.toast) {
      toast.dismiss(this.toast);
    }
    this.toast = toast.error(this.props.message, {
      containerId: "notificationToast",
      autoClose: TIME_SHOW_ALERT_MESS,
    });
  };

  onHandleDateChange = (startDate, endDate) => {
    this.setState({ startDate, endDate }, () => {
      this.onSearch();
    });
  };

  setValueSearchAndSearch = (data) => {
    this.setState(
      {
        searchValues: {
          ...this.state.searchValues,
          BillCode: data.AdvancePaymentCode || null,
          TractorTrailer: data.Car || null,
          RepairingContent: data.RepairContent || null,
          Employee: getValue(data.Employee),
        },
      },
      () => {
        this.onSearch();
      },
    );
  };

  renderSearchAddForm() {
    return (
      <Row>
        <Col md={4} lg={3} sx={12}>
          <FormGroup>
            <Select
              options={searchModeField}
              placeholder="Chọn trường tìm kiếm"
              value={this.state.searchDateMode}
              onChange={(value) =>
                this.setState({ searchDateMode: value }, () => this.onSearch())
              }
            />
          </FormGroup>
        </Col>
        <Col md={8} lg={8} sx={12}>
          <InputGroup>
            <InputGroupAddon addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"></i>
              </InputGroupText>
            </InputGroupAddon>
            <DateRangePicker
              startDate={this.state.startDate}
              startDatePlaceholderText="Từ ngày"
              endDatePlaceholderText="Đến ngày"
              startDateId="startDate"
              endDate={this.state.endDate}
              endDateId="endDate"
              onDatesChange={({ startDate, endDate }) => {
                this.onHandleDateChange(startDate, endDate);
              }}
              focusedInput={this.state.focusedInput}
              onFocusChange={(focusedInput) => this.setState({ focusedInput })}
              isOutsideRange={(day) => false}
              displayFormat="DD/MM/YYYY"
              enableOutsideDays
              showClearDates
            />
          </InputGroup>
          {/* </FormGroup> */}
        </Col>
        {/* <Col md={4} lg={4} sx={12}>
          <InputGroup className="header-table-actions-and-paging">
            <Button
              color="success"
              onClick={() => this.handleOpenModalCreate("create")}
            >
              {" "}
              <i className="fa fa-plus" /> Thêm mới
            </Button>
            <InputGroupAddon addonType="prepend" style={{ marginLeft: 5 }}>
              <CustomizePaginationNew
                {...this.props.pagination}
                onChange={this.changePageData}
              />{" "}
            </InputGroupAddon>
          </InputGroup>
        </Col> */}
      </Row>
    );
  }

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className="header-table-actions-and-paging">
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.changePageData(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.changePageData(page, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  renderHeaderTable() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal("behaft")}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal("behaft")}>
                  {this.state.modalStatus === "behaft"
                    ? TITLE_EDIT_FORM_PAYMENT_BEHAFT
                    : TITLE_EDIT_FORM_SETTLEMENT_ORDER}
                </ModalHeader>
                <ModalBody>
                  {this.renderModalConfirm()}
                  <MyForm
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalData}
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

  renderFormCreateUpdate() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModalCreate}
                toggle={() => this.handleOpenModalCreate("create")}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader
                  toggle={() => this.handleOpenModalCreate("create")}
                >
                  {this.state.modalStatusCreate === "create"
                    ? "Thêm mới thông tin tạm ứng sửa chữa"
                    : "Cập nhật thông tin tạm ứng sửa chữa"}
                </ModalHeader>
                <ModalBody>
                  <MyFormCreateUpdate
                    modalStatus={this.state.modalStatusCreate}
                    defaultValue={this.state.modalDataCreate}
                    handleCloseModal={() => this.handleCloseModalCreate()}
                    onHandleSubmitCreate={(payload) =>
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

  onHandleSubmitStatusBillNo(payload) {
    const id = payload.BillCodeId.value;
    this.props.updateStatusSettlement(id, 2);
    this.props.updateStatusBehaft(this.state.modalDataEditBillNo.Id, 2);
  }

  renderFormOpenBillNo() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModalEditBillNo}
                toggle={() => this.handleOpenModalEditBillNo()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModalEditBillNo()}>
                  Mở lại hóa đơn sửa chữa
                </ModalHeader>
                <ModalBody>
                  <EditStatusBillNo
                    defaultValue={this.state.modalDataEditBillNo}
                    handleCloseModal={() => this.handleCloseModalEditBillNo()}
                    onHandleSubmit={(payload) =>
                      this.onHandleSubmitStatusBillNo(payload)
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

  finDataByStatusSettlement = (array, status) => {
    if (array !== undefined && array !== null && array.length > 0) {
      let result = array.filter(function (el) {
        return el.SettlementStatusId === status;
      });
      return result;
    } else {
      return [];
    }
  };

  renderTotalSettlement = (array) => {
    if (array && array.length === 0) {
      return 0;
    } else {
      let result = array.map((el) =>
        el.TotalAmount !== null ? el.TotalAmount : 0,
      );
      let total = result.reduce(this.total);
      return total;
    }
  };

  mergeRequestInputWarehouseWithRepair(item) {
    const Repairing = Array.isArray(item?.Repairing) ? item?.Repairing : [];
    const mapRequestWarehouse = (item?.SparePartReceiving ?? []).map((el) => {
      const inputWarehouse = el?.SparePart?.SparePartName;
      return {
        ...el,
        RepairingContent: inputWarehouse + "(Nhập kho)",
        BillCode: el?.SparePartOrder?.Code,
        SettlementStatusId: 3,
      };
    });
    const result = [...Repairing, ...mapRequestWarehouse];
    return result;
  }

  mapData = (data, pagination) => {
    let arrayRender = data.map((el, i) => {
      const repairing = this.mergeRequestInputWarehouseWithRepair(el);
      return {
        ...el,
        Car: repairing ? this.mapFieldDatatoArray(repairing, "Car", i) : null,
        Settlement: repairing
          ? this.mapFieldDatatoArray(repairing, "TotalAmount", i)
          : null,
        RepairFinishDate: repairing
          ? this.mapFieldDatatoArray(repairing, "date", i)
          : null,
        SettlementStatus: repairing
          ? this.mapFieldDatatoArray(repairing, "SettlementStatusId", i)
          : null,
        Debt:
          parseInt((el.TotalAmount + "").replaceAll(",", "")) -
          parseInt(
            this.renderTotalSettlement(
              this.finDataByStatusSettlement(repairing, 3),
            ),
          ),
        SettlementStatusClosed: this.mapFieldDatatoArray(
          repairing,
          "SettlementStatusId",
          i,
        ).includes(2)
          ? false
          : true,
        RepairContent: repairing
          ? this.mapFieldDatatoArray(repairing, "RepairContent", i)
          : null,
        BillNo: repairing
          ? this.mapFieldDatatoArray(repairing, "BillNo", i)
          : [],
      };
    });
    const newData = arrayRender?.map((item, i) => {
      return {
        ...item,
        STT:
          i +
          1 +
          (pagination
            ? parseInt(pagination.pageSize) * (pagination.pageNo - 1)
            : 0),
        RepairDate: (item?.Repairing ?? []).map((itemRepair) =>
          formmatDateToDDMMYYYYY(itemRepair.RepairDate),
        ),
        RepairFinishDate: (item?.Repairing ?? []).map((itemRepair) =>
          formmatDateToDDMMYYYYY(itemRepair.RepairFinishDate),
        ),
        AdvancePaymentDate: formmatDateToDDMMYYYYY(item.AdvancePaymentDate),
        BillDate: formmatDateToDDMMYYYYY(item.BillDate),
        StatusName: (
          <React.Fragment>
            <Button color="warning" disabled>
              {item.Status ? item.Status.StatusName : ""}
            </Button>
          </React.Fragment>
        ),
        SettlementStatusId: (
          <React.Fragment>
            <Button
              color="warning"
              onClick={() =>
                this.onClickEdit(item, "behaft", item.SettlementStatusClosed)
              }
              disabled={
                item.SettlementStatusId === SETTLEMENT_STATUS_OPEN
                  ? false
                  : true
              }
            >
              {item.SettlementStatusId === SETTLEMENT_STATUS_OPEN
                ? "Mở"
                : "Đóng"}
            </Button>
          </React.Fragment>
        ),
        Employee:
          item.Employee !== undefined && item.Employee !== null
            ? item.Employee.FirstName + " " + item.Employee.LastName
            : "",
        SettlementStatus:
          item.SettlementStatus && item.SettlementStatus.length > 0
            ? item.SettlementStatus.map((status, childIndex) => {
                return (
                  <Button
                    key={childIndex}
                    color="warning"
                    onClick={() =>
                      this.onClickEdit(item.Repairing[childIndex], "settlement")
                    }
                    disabled={status === 2 ? false : true}
                  >
                    {status === 2 ? "Mở" : "Đóng"}
                  </Button>
                );
              })
            : "",
        Debt: fommatCurrency(item.Debt),
        actions: this.renderActions(item),
      };
    });
    return newData;
  };

  renderTableData() {
    const { loading, pagination } = this.props;
    const { listPerPage } = this.state;
    const dataRender =
      !isNullOrEmpty(listPerPage) && !isNull(pagination) ? listPerPage : [];
    return (
      <React.Fragment>
        <CustomizeTable
          //   hover
          bordered
          //   striped
          id={`${this.state.screenName}TableData`}
          responsive
          ref={this.table}
          dataSource={this.mapData(dataRender, pagination)}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          loading={loading}
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          pagination={{
            // customizable: dataRender.length === 0 || loading || pagination.totalPage <= 1 ? true : false,
            customizable: true,
            total: pagination.totalRecord,
            current: pagination.pageNo,
            onChange: (e) => this.changePageData(e),
          }}
          allowSelection
          filterBy={{
            AdvancePaymentCode: "input",
            Car: "input",
            RepairContent: "input",
            Employee: { options: this.props.employees, isNotMulti: true },
            onSearch: this.setValueSearchAndSearch,
          }}
        />
      </React.Fragment>
    );
  }

  setActive = (idx) => {
    this.setState({ active: idx });
    const settlementStatusId =
      idx === 0
        ? ""
        : idx === 1
          ? SETTLEMENT_STATUS_OPEN
          : SETTLEMENT_STATUS_CLOSE;
    this.refetchAccountingRepairList(
      1,
      this.props.pagination.pageSize,
      settlementStatusId,
      idx,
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
              <CNavLink>Tổng hợp sửa chữa</CNavLink>
            </CNavItem>
            <CNavItem>
              <CNavLink>Trạng thái tạm ứng mở</CNavLink>
            </CNavItem>
            <CNavItem>
              <CNavLink>Trạng thái tạm ứng đóng</CNavLink>
            </CNavItem>
          </CNav>
          <CTabContent>
            <CTabPane>{this.renderTableData()}</CTabPane>
            <CTabPane>{this.renderTableData()}</CTabPane>
            <CTabPane>{this.renderTableData()}</CTabPane>
          </CTabContent>
        </CTabs>
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        <ToastContainer
          enableMultiContainer
          containerId={"notificationToast"}
          position={toast.POSITION.TOP_CENTER}
        />
        <Row>
          {this.renderShowAlert()}
          {this.renderModalPrint()}
          <Col>
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderSetupDialog()}
                {this.renderSearchAddForm()}

                {this.renderTabData()}
                {this.renderPagination()}
                {/*this.props.listPerPage.length > 0 ? (
                    this.renderTableData()
                  ) : (
                    <p className="text-center text-danger">
                      Không có dữ liệu !
                    </p>
                  )*/}
                {/*this.renderTableData()*/}
                {/*this.renderSummary()*/}
              </CardBody>
            </Card>
          </Col>
        </Row>
        {this.renderHeaderTable()}
        {this.renderFormCreateUpdate()}
        {this.renderFormOpenBillNo()}
      </div>
    );
  }
}

const mapStateToProps = (state) => ({
  ...state.accountingListRepairStore,
  listPerPage: state.accountingListRepairStore.listPerPage.map((el) => ({
    ...el,
    TotalAmount: fommatCurrency(el.TotalAmount),
  })),
  loading:
    state.accountingListRepairStore.loading || state.settingInfoStore.loading,
  pagination: state.accountingListRepairStore.pagination,
  typeMessage: state.accountingListRepairStore.typeMessage,
  message: state.accountingListRepairStore.message,
  isShowMessage: state.accountingListRepairStore.isShowMessage,
  isSearch: state.accountingListRepairStore.isSearch,
  isCloseModal: state.accountingListRepairStore.isCloseModal,
  dataItems: state.settingInfoStore.dataItems,
  displayColumns: state.setupDialogStore.displayColumns,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
  employees: normalizeToOptions(
    state.employeesReducer.listAll,
    composeDriverName,
  ),
});

const mapDispatchToProps = (dispatch) => {
  return {
    getListDataPerpage: (pageNo, pageSize) =>
      dispatch(getListDataPerpage(pageNo, pageSize)),
    updateStatusBehaft: (id, statusId) =>
      dispatch(updateStatusBehaft(id, statusId)),
    updateStatusSettlement: (id, statusId) =>
      dispatch(updateStatusSettlement(id, statusId)),
    updateShowAlert: () => dispatch(updateShowAlert()),
    createDataRepair: (data) => dispatch(createDataRepair(data)),
    updateDataRepair: (data) => dispatch(updateDataRepair(data)),
    getSettingInfoByGroupId: (id) => {
      dispatch(getSettingInfoByGroupId(id));
    },
    searchAccountingRepairItems: (params) =>
      dispatch(searchAccountingRepairItems(params)),
    searchAccountingRepairItemsAll: (params) =>
      dispatch(searchAccountingRepairItemsAll(params)),
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getAll: () => dispatch(getAll()),
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(AccountingRepair);
