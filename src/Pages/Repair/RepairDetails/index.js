import React from "react";
import ContentEditable from "react-contenteditable";
import { connect } from "react-redux";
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
  actionCreateRepairInvoiceDetail,
  actionDeleteRepairInvoiceDetail,
  actionGetRepairVoiceDetailById,
  actionUpdateRepairInvoiceDetail,
  changeDataEditTable,
} from "actions/repair/repairInvoiceDetails";
import {
  actionGetRepairById,
  actionUpdateRepairFee,
} from "actions/repair/repairManagement";
import {
  actionCreateSparePart,
  actionGetAllSparePart,
} from "actions/repair/sparePartsManagement";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { createWarehouseExport } from "actions/warehouseExport";
import { Checkbox, Select } from "antd";
import {
  convertToNumber,
  //   convertToNumber,
  formatCurrency,
} from "commons/formatedNumber";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getObject, getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  dispatchFunctionMap,
  isNullOrEmpty,
  renderHeaderReportPrint,
} from "commons/utils";
import { checkValueField, fommatCurrency } from "commons/ValidateEditable";
import { SUA_CHUA_BAO_DUONG_FIELDS, TIME_SHOW_ALERT_MESS } from "const/common";
import { dataImg } from "file/logo-image";
import httpClient from "HttpClient";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { change } from "redux-form";
import { toastError, toastInfo } from "views/renderToast";

import {
  columnHeader,
  styleExportFile,
  totalColumn,
  totalRepairColumn,
} from "./columRenderFile";

import "./styles.css";
pdfMake.vfs = pdfFonts;
const DeletePopConfirm = React.lazy(
  () => import("views/DeletePopConfirm/DeletePopConfirm"),
);
const AddingForm = React.lazy(() => import("./Form/addSparePart"));
const DetailForm = React.lazy(() => import("./Form/detail"));
const MyForm = React.lazy(() => import("./Form/edit"));
const ModalTireReport = React.lazy(() => import("./Form/ModalTireReport"));
const CustomAlert = React.lazy(() => import("views/CustomAlert"));
const HeaderCardTitleAndZoom = React.lazy(
  () => import("containers/HeaderCardTitleAndZoom"),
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
    index: "SparePartName",
  },
  //   {
  //     index: 'WarehouseExportOrder'
  //   },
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
    index: "UnitPrice",
  },
  {
    index: "RepairFee",
  },
  {
    index: "ProcessingFee",
  },
  {
    index: "TotalAmount",
  },
];

const TITLE_EDIT_FORM = "Cập nhật thông tin ";
const TITLE_CREATE_FORM = "Thêm mới thông tin ";
const TITLE_CREATE_DETAIL = "Chi tiết ";
const TOAST_CONTAINER_ID = "RepairDetails";
const APPROVAL_TYPE_OPTIONS = [
  { value: "ApproveId", label: "Đổi các" },
  { value: "LiquidatetionId", label: "Thanh lý" },
  { value: "DestructionId", label: "KGTTLý" },
];

const approvalTypes = ["ApproveId", "LiquidatetionId", "DestructionId"];
class RepairDetails extends React.Component {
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
      TotalAmount: "",
      changeRepairFee: false,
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
      isShowModalAddingSpareParts: false,
      modalAddingForm: {},
      isOpenFormModalTireRotations: false,
      idSelected: [],
    };

    this.table = React.createRef();
  }

  componentDidMount = () => {
    const { id } = this.props.match.params;
    Promise.all([
      this.props.getRepairVoiceDetailById(id),
      this.props.getRepairingById(id),
      this.props.getSettingInfoByGroupId(2),
    ]).catch((err) => {
      this.showToastError();
    });
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    let { isSuccessUpdateFee } = this.props;
    const { id } = this.props.match.params;

    let isEmpty = nextProps.repairInvoice !== undefined ? false : true;
    let isRepairing = nextProps.Repairing !== undefined ? false : true;
    let newIsLoading =
      nextProps.repairInvoice !== undefined
        ? nextProps.repairInvoice.isLoading
        : false;
    let dataSources = isEmpty ? [] : nextProps.repairInvoice.dataById;

    let Repairing = isRepairing ? [] : nextProps.Repairing;
    // // update state
    this.setState({
      isLoading: newIsLoading,
      dataSources: dataSources,
      Repairing: Repairing,
    });

    if (isSuccessUpdateFee !== nextProps.isSuccessUpdateFee) {
      this.props.getRepairingById(id);
    }
  }

  showToastError = (mess = this.props.message) => {
    toastError(this, mess, TOAST_CONTAINER_ID);
  };

  showToastSuccess = () => {
    toastInfo(this, this.props.message, TOAST_CONTAINER_ID);
  };

  onClickEdit(item) {
    this.setState({
      modalUD: item,
      isShowModal: true,
      modalStatus: "edit",
    });
  }

  onClickDelete(id) {
    let { OutSource } = this.props.match.params;
    const repairingID = this.props.match.params.id;
    this.props
      .deleteRepairInvoiceDetail(id, repairingID, OutSource)
      .then((res) => {
        this.showToastSuccess();
      })
      .catch((err) => {
        this.showToastError();
      });
  }

  getSparePartName(payload) {
    // const equipmentCategoryId = getValue(payload.EquipmentCategoryId);
    // const isNotMaintenanceEquipmance = !SUA_CHUA_BAO_DUONG_FIELDS.includes(equipmentCategoryId);

    // let result = payload.SparePartName;
    const sparePart = getObject(payload.SparePartId, this.props.spareParts);
    const result = isNullOrEmpty(sparePart) ? null : sparePart.SparePartName;
    // if (isNotMaintenanceEquipmance) {
    //   const sparePart = getObject(payload.SparePartId, this.props.spareParts);
    //   result = isNullOrEmpty(sparePart) ? null : sparePart.SparePartName;
    // }
    return result;
  }

  getEquipmentCategoryId(payload) {
    const equipmentCategoryId = getValue(payload.EquipmentCategoryId);
    return equipmentCategoryId;
  }

  convertDataForExportBill(payload, actionPayload) {
    const { warehouseExportData, Repairing } = this.props;
    // console.log('warehouseExportData', warehouseExportData);
    const carId = Repairing?.TractorTrailer?.Id ?? null;
    const picId = Repairing?.Pic ?? null;
    const data = {
      EquipmentCategoryId: payload.EquipmentCategoryId,
      SparePartId: payload.SparePartId,
      CustomerId: payload.CustomerId,

      Cost: payload.UnitPrice,
      RealNumberExport: payload.Quantity,
      ExportDate: payload.RepairDate,
      TotalMoney: payload.UnitPrice * payload.Quantity,
      RequestNumberExport: 0,
      WarehouseExportOrderId: 0,

      ProposalNo: payload.ProposalNo ?? "",
      WarehouseId: null,
      CarId: carId,
      NumberExported: 0,
      // TotalMoney: convertPriceNumber(payload.TotalAmount),
      SparePartInfo: actionPayload.SparePartId,
      WarehouseExportOrder: {
        Id: payload.WarehouseExportOrder?.Id ?? 0,
        Code: payload.WarehouseExportOrderCode
          ? payload.WarehouseExportOrderCode
          : null,
        Name: payload.WarehouseExportOrderName
          ? payload.WarehouseExportOrderName
          : null,
        WarehouseId: null,
        ReceiverId: picId ? parseInt(picId) : null,
        Reason: actionPayload?.RepairingContent ?? null,
        OriginVoucher: null,
        Status:
          payload.WarehouseExportOrder && payload.WarehouseExportOrder.Status
            ? payload.WarehouseExportOrder.Status
            : 1,
        Description: actionPayload?.RepairingContent ?? null,
        WarehouseExportOrderDetails: [],
        ExporterId: warehouseExportData
          ? (warehouseExportData[0]?.WarehouseExportOrder?.ExporterId ?? null)
          : null,
      },
      // TotalMoney: convertPriceNumber(payload.TotalMoney),
      CustomerInfo: actionPayload.CustomerId,
      SparePartDetails:
        typeof actionPayload.SerialNo === "object"
          ? [actionPayload.SerialNo]
          : [],
      Description: actionPayload?.RepairingContent ?? null,
    };
    return data;
  }

  onHandleSubmit(payload) {
    const actionPayload = { ...payload };
    actionPayload.Quantity = parseFloat(actionPayload.Quantity);
    actionPayload.UnitPrice = convertToNumber(actionPayload.UnitPrice);
    actionPayload.RepairFee = convertToNumber(actionPayload.RepairFee);
    actionPayload.ProcessingFee = convertToNumber(actionPayload.ProcessingFee);
    actionPayload.WarrantyPeriod = parseFloat(actionPayload.WarrantyPeriod);
    actionPayload.RepairingId = parseInt(this.props.match.params.id);
    actionPayload.IsOutSource = payload.IsOutSource === "true" ? true : false;
    actionPayload.OutSource = payload.IsOutSource === "true" ? true : false;
    actionPayload.OdometerIndex = payload.OdometerIndex
      ? convertToNumber(payload.OdometerIndex)
      : null;
    actionPayload.TyrePositionId = payload.TyrePositionId
      ? getValue(payload.TyrePositionId)
      : null;
    actionPayload.ReplacementSparePartId = payload.ReplacementSparePartId
      ? getValue(payload.ReplacementSparePartId)
      : null;
    actionPayload.CustomerId = payload.CustomerId
      ? getValue(payload.CustomerId)
      : null;
    actionPayload.UsagePercent = payload.UsagePercent
      ? parseFloat(payload.UsagePercent)
      : null;
    actionPayload.LifeSpan = payload.LifeSpan
      ? parseFloat(payload.LifeSpan)
      : null;
    actionPayload.DepreciationBackDate = payload.DepreciationBackDate
      ? parseFloat(payload.DepreciationBackDate)
      : null;

    // actionPayload.SerialNo = actionPayload.SerialNo ? actionPayload.SerialNo.toString() : null;

    // const typeOfSparePartId = typeof actionPayload.SparePartId;
    const SparePartId = getValue(actionPayload.SparePartId);
    const OldSerialNo = actionPayload.OldSerialNo
      ? getValue(actionPayload.OldSerialNo)
      : null;
    const ReplacementExpirationDate = actionPayload.ReplacementExpirationDate
      ? actionPayload.ReplacementExpirationDate
      : null;

    const EquipmentCategoryId = this.getEquipmentCategoryId(actionPayload);
    /* 2020/08/04 LyLV Add SparePartName to actionPayload START */
    const sparePart = getObject(
      actionPayload.SparePartId,
      this.props.spareParts,
    );
    actionPayload.SparePartName = this.getSparePartName(actionPayload);
    /* 2020/08/04 LyLV Add SparePartName to actionPayload END */
    const IsHasRomooc =
      actionPayload.IsHasRomooc === undefined ||
      actionPayload.IsHasRomooc === false
        ? false
        : true;
    actionPayload.SemiTrailerId = getValue(actionPayload.SemiTrailerId);

    // const WarehouseExportOrderId = checkObjectSubmit(actionPayload.WarehouseExportOrderId);
    const dataSubmit = this.convertBodyData({
      ...actionPayload,
      SparePartId,
      OldSerialNo,
      ReplacementExpirationDate,
      EquipmentCategoryId,
      IsHasRomooc,
    });
    const dataWarehouseExport = this.convertDataForExportBill(
      dataSubmit,
      payload,
    );
    // console.log('submit', dataWarehouseExport, dataSubmit);

    if (
      this.state.modalStatus === "create" ||
      this.state.modalStatus === "tireRotation"
    ) {
      if (dataSubmit.HasCreateBillExport && !dataSubmit.IsOutSource) {
        this.props
          .createWarehouseExport(dataWarehouseExport)
          .then(() => {
            this.props
              .createRepairInvoiceDetail(dataSubmit)
              .then(() => {
                this.showToastSuccess();
                this.setState({
                  isShowModal: payload.BTN_SAVE_AND_CONTINUE || false,
                  isOpenFormModalTireRotations: false,
                });
              })
              .catch(() => {
                toast.error(this.props.message, {
                  position: toast.POSITION.TOP_CENTER,
                  autoClose: TIME_SHOW_ALERT_MESS,
                });
              });
          })
          .catch((err) => {
            toast.error(this.props.message, {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS,
            });
          });
        // Promise.allSettled([, this.props.createWarehouseExport(dataWarehouseExport)]).then((res) => {
        //   // console.log('res', res);
        //   const hasError = res.map((el) => el.status).includes('rejected');
        //   if (!hasError) {
        //     this.showToastSuccess();
        //   } else {
        //     if (res[0]?.status === 'rejected') {
        //     } else if (res[1]?.status === 'rejected') {
        //       toast.error(this.props.warehouseExportStore.message, {
        //         position: toast.POSITION.TOP_CENTER,
        //         autoClose: TIME_SHOW_ALERT_MESS
        //       });
        //     }
        //   }
        // });
      } else {
        this.props
          .createRepairInvoiceDetail(dataSubmit)
          .then((res) => {
            this.showToastSuccess();
            this.setState({
              isShowModal: payload.BTN_SAVE_AND_CONTINUE || false,
              isOpenFormModalTireRotations: false,
            });
          })
          .catch((err) => {
            this.showToastError();
          });
      }
    } else {
      this.props
        .updateRepairInvoiceDetail(dataSubmit)
        .then((res) => {
          this.showToastSuccess();
          this.setState({
            isShowModal: payload.BTN_SAVE_AND_CONTINUE || false,
            isOpenFormModalTireRotations: false,
          });
        })
        .catch((err) => {
          this.showToastError();
        });
    }
  }
  convertBodyData = (item) => {
    const { modalStatus } = this.state;
    const isOutSource = item.IsOutSource;
    const serialNoToPost =
      typeof item.SerialNo === "object"
        ? (item.SerialNo?.label ?? null)
        : item.SerialNo;
    const sparePartDetailId = !isOutSource
      ? modalStatus === "edit"
        ? item.SparePartDetailId
        : modalStatus === "tireRotation"
          ? item.SparePartDetailId
          : getValue(item.SerialNo)
      : null;
    const data = {
      ...item,
      SerialNo: serialNoToPost,
      SparePartDetailId: sparePartDetailId,
    };
    return data;
  };

  handleChange = (fieldName, evt) => {
    let { Repairing } = this.props;
    let totalAmount =
      Repairing !== undefined && Repairing !== null
        ? Repairing.TotalAmount
        : "";
    let value = evt.target.value;
    let error = this.handleValidate(value, fieldName);
    this.props.changeDataEditTable(fieldName, value, error);
    this.setState({
      changeRepairFee: true,
      isDisplayBtnChangeEdit: true,
      TotalAmount: totalAmount + parseInt((value + "").replaceAll(",", "")),
    });
  };

  handleValidate = (value, fieldName) => {
    switch (fieldName) {
      case "repairfee":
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
    let { RepairInvoiceDetails } = this.props;
    let Id = parseInt(this.props.match.params.id);
    let dataSubmit = {
      Id: Id,
      repairfee: RepairInvoiceDetails.repairfee,
    };
    this.props
      .updateRepairFee(dataSubmit, "payment")
      .then((res) => {
        this.showToastSuccess();
      })
      .catch((err) => {
        this.showToastError();
      });
  };

  handleOpenModal(status, modalUD) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalUD: modalUD,
    });
  }

  toggleTireRotation = (status) => {
    this.setState({
      isOpenFormModalTireRotations: !this.state.isOpenFormModalTireRotations,
      modalStatus: status,
    });
  };

  handleCloseModal(status) {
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

  totalRepairFee = (array, type) => {
    // let array =
    //   this.props.RepairInvoiceDetails !== undefined
    //     ? this.props.RepairInvoiceDetails.data
    //     : [];
    let element = 0;
    for (let i = 0; i < array.length; i++) {
      if (type === "ProcessingFee") {
        element +=
          (array[i].ProcessingFee === null
            ? 0
            : parseInt((array[i].ProcessingFee + "").replaceAll(",", ""))) *
          array[i].Quantity;
      } else {
        element +=
          (array[i].RepairFee === null
            ? 0
            : parseInt((array[i].RepairFee + "").replaceAll(",", ""))) *
          array[i].Quantity;
      }
    }
    return element;
  };

  renderActions(item) {
    let { isEdit } = this.props.match.params;
    let { repairingStatus } = this.props;
    return (
      <div className="text-center">
        {repairingStatus.AdvancePaymentStatusId === 3 ||
        repairingStatus.SettlementStatusId === 3 ||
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
        )}{" "}
        {repairingStatus.SettlementStatusId !== 3 ? (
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
        )}
      </div>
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
    const { Repairing } = this.props;
    // console.log('value', value);
    switch (indexValue) {
      case "no":
        return i + 1;
      case "SparePartName": {
        const sparePartNameObj = data?.SparePart?.SparePartName ?? "";
        const sparePartName = value ?? "";
        return sparePartNameObj !== "" ? sparePartNameObj : sparePartName;
      }
      case "SparePartCode":
        return data?.SparePart?.SparePartCode ?? "";
      case "UnitPrice":
        return fommatCurrency(value);
      case "TotalAmount":
        return formatCurrency(value);
      //   case "RepairFee":
      //     return isFeeOut === "true"
      //       ? fommatCurrency(data.Quantity * data.RepairFee)
      //       : fommatCurrency(data.SparePart.RepairFee * data.Quantity);
      case "RepairFee":
        return fommatCurrency(data.Quantity * data.RepairFee);
      case "ProcessingFee":
        return fommatCurrency(data.Quantity * data.ProcessingFee);
      case "RepairingContent":
        return data.IsHasRomooc === true
          ? data.RepairingContent !== null
            ? data.RepairingContent +
              ` (Mooc: ${Repairing && Repairing.SemiTrailerInfo ? Repairing.SemiTrailerInfo.SemiTrailerNo : ""} )`
            : ` (Mooc: ${Repairing && Repairing.SemiTrailerInfo ? Repairing.SemiTrailerInfo.SemiTrailerNo : ""} )`
          : data.RepairingContent !== null
            ? data.RepairingContent
            : "";
      //   case 'WarehouseExportOrder':
      //     return data.WarehouseExportOrder ? data.WarehouseExportOrder.Name : '';

      default:
        return value;
    }
  };

  createTableDataDataSet(arr, isFeeOut) {
    const isStyleCurrency = [
      "RepairFee",
      "ProcessingFee",
      "TotalAmount",
      "UnitPrice",
    ];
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
          //   width: { wpx: 300 },
          fontSize: 10,
          alignment: isStyleCurrency.includes(column.index + "") ? "right" : "",
        };
      });
    });
  }

  createDocDefinition(isPrintWithApprovalItem) {
    let listData = { ...this.props.RepairInvoiceDetails };
    if (isPrintWithApprovalItem) {
      listData.data = listData?.data?.filter((el) => el?.ApproveId ?? 0 > 0);
    }
    const arrValue = this.createTableDataDataSet(
      listData,
      this.props.match.params.OutSource,
    );

    let { Repairing } = this.props;
    let TotalAmount = this.totalActualAmount();
    let RepairFee = Repairing ? Repairing.RepairFee : "";
    const plateNo =
      Repairing &&
      Repairing.TractorTrailer &&
      Repairing.TractorTrailer.PlateNo &&
      Repairing.TractorTrailer.PrePlateNo
        ? `${Repairing.TractorTrailer.PrePlateNo}-${Repairing.TractorTrailer.PlateNo}`
        : "";
    const docDefinition = {
      pageSize: "A4",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        { text: `QUYẾT TOÁN SỬA CHỮA XE ${plateNo}`, style: "header" },
        {
          text: `(Mã hóa đơn : ${this.props.match.params.CodeBill})`,
          alignment: "center",
        },
        {
          style: "tableExample",
          table: {
            widths: [25, 80, "*", "*", "*", "*", "*", "*", "*", "*"],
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
        `Thông tin quyết toán sửa chữa - Hóa đơn ${
          this.props.match.params.CodeBill
            ? this.props.match.params.CodeBill
            : ""
        }.pdf`,
      );
  };

  onClickPrintPdf(isPrintWithApprovalItem) {
    const docDefinition = this.createDocDefinition(isPrintWithApprovalItem);
    pdfMake.createPdf(docDefinition).print();
  }

  renderExportFile() {
    const Repairing = this.props.Repairing;
    const BillCode =
      Repairing && Repairing.BillCode ? ` - Hóa đơn ${Repairing.BillCode}` : ``;
    const TractorTrailer =
      Repairing &&
      Repairing.TractorTrailer &&
      Repairing.TractorTrailer.PlateNo &&
      Repairing.TractorTrailer.PrePlateNo
        ? `cho xe ${Repairing.TractorTrailer.PrePlateNo}-${Repairing.TractorTrailer.PlateNo}`
        : ``;
    return (
      <div>
        <Row>
          <Col>
            <HeaderCardTitleAndZoom
              title={`Thông tin quyết toán sửa chữa ${TractorTrailer}`}
            />
          </Col>
          <Col md="3" xs="3">
            <div style={{ float: "right" }}>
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
              {/* {this.state.idSelected?.length > 0 ? (
                <Button className="btn" onClick={(event) => this.onClickPrintPdf(true)}>
                  <i className="fa fa-print"></i>
                  In duyệt TM
                </Button>
              ) : null} */}
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  onApprovalBuyReq = (item) => {
    const repairingId = this.props?.match?.params?.id;
    if (!repairingId) return;
    if (item?.length === 0) {
      toast.warn("Vui lòng lựa chọn vật tư duyệt");
      return;
    }

    const details = item?.map((el) => {
      let item = {};
      item.Id = el.id;
      for (const type of approvalTypes) {
        item[type] = 0;
      }

      if (!isNullOrEmpty(el.type)) {
        item[el.type] = 1;
      }
      return item;
    });
    const payload = {
      RepairId: +repairingId,
      Details: details,
    };
    httpClient
      .post(`/Repairing/${repairingId}/approve`, payload)
      .catch(() => {
        this.showToastError("Có lỗi xảy ra. Vui lòng thử lại sau!");
      })
      .finally(() => {
        this.props.getRepairingById(repairingId);
      });
  };

  renderSearchAddForm() {
    const { isEdit } = this.props.match.params;
    let { repairingStatus } = this.props;
    return (
      <div className="clearfix">
        {/* <Button color="success" className="float-right" onClick={this.onApprovalBuyReq}>
          <i className="fa fa-check-circle-o" /> Duyệt thu mua
        </Button> */}
        {isEdit === "20" ||
        (repairingStatus && repairingStatus.SettlementStatusId === 3) ? (
          <>
            <Button color="success" disabled className="float-right">
              <i className="fa fa-plus" /> Thêm mới
            </Button>
            <Button
              type="button"
              color="success"
              className="float-right"
              onClick={(event) => {
                this.toggleTireRotation("tireRotation");
              }}
            >
              <i className="fa fa-plus" />
              Đảo lốp
            </Button>
          </>
        ) : (
          <>
            <Button
              type="button"
              color="success"
              className="float-right"
              onClick={(event) => {
                this.toggleTireRotation("tireRotation");
              }}
            >
              <i className="fa fa-plus" />
              Đảo lốp
            </Button>
            <Button
              color="success"
              className="float-right"
              onClick={() => this.handleOpenModal("create")}
            >
              <i className="fa fa-plus" /> Thêm mới
            </Button>
          </>
        )}
      </div>
    );
  }

  renderModaltireRotation = () => {
    return (
      <Modal
        isOpen={this.state.isOpenFormModalTireRotations}
        toggle={() => this.toggleTireRotation()}
        className={"modal-primary modal-lg "}
      >
        <ModalHeader toggle={this.toggleTireRotation} className="modal-title">
          {/* {this.state.isOpenFormUpdate ? <div>Tạo mới</div> : <div>{this.state.task.Subject}</div>} */}
          Đảo lốp xe
        </ModalHeader>
        <ModalBody>
          <ModalTireReport
            onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
            Repairing={this.state.Repairing}
            toggle={this.toggleTireRotation}
          />
        </ModalBody>
      </Modal>
    );
  };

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
                    repairDetail={this.props.Repairing}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload) => {
                      this.onHandleSubmit(payload);
                    }}
                    handleOpenModalAddingSpareParts={
                      this.handleOpenModalAddingSpareParts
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

  total = (accumulator, currentValue) => {
    return parseInt(accumulator) + parseInt(currentValue);
  };

  renderTotalAmount = (array) => {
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

  totalActualAmount = () => {
    let { RepairInvoiceDetails } = this.props;
    let array =
      RepairInvoiceDetails !== undefined &&
      RepairInvoiceDetails.data !== undefined
        ? RepairInvoiceDetails.data
        : [];
    let repairFee = RepairInvoiceDetails ? RepairInvoiceDetails.repairfee : 0;
    let ActualTotalAmount = this.renderTotalAmount(array);
    return parseInt(repairFee) + parseInt(ActualTotalAmount);
  };

  changeApproval = (v, id) => {
    // let { idSelected } = this.state;
    if (v) {
      // idSelected = [...idSelected, { id, type: v }];
      this.onApprovalBuyReq([{ id, type: v }]);
    }
    if (!v) {
      // const newItem = idSelected.filter((el) => el?.id !== id);
      // idSelected = [...newItem, { id, type: null }];
      this.onApprovalBuyReq([{ id, type: null }]);
    }
    // this.setState({ idSelected: Array.from(new Map(idSelected.map((item) => [item.id, item])).values()) });
  };

  renderTableData() {
    let {
      RepairInvoiceDetails,
      //   Repairing,
      isUpdateSubmit,
      repairingStatus,
      Repairing,
    } = this.props;
    let { OutSource, isEdit } = this.props.match.params;

    let SpareParts = RepairInvoiceDetails
      ? RepairInvoiceDetails.data.map((el) => {
          let defaultApprovalValue = null;
          for (const v of approvalTypes) {
            const approvalTypeId = el?.[v] ?? 0;
            if (approvalTypeId > 0) {
              defaultApprovalValue = v;
              break;
            }
          }
          return {
            ...el,
            //   RepairFee:
            //     OutSource === "true"
            //       ? formatNumberToReadableString(el.RepairFee)
            //       : formatNumberToReadableString(el.SparePart.RepairFee),
            RepairFee: formatNumberToReadableString(el.RepairFee),
            ProcessingFee: el.ProcessingFee
              ? formatNumberToReadableString(el.ProcessingFee)
              : null,
            UnitPrice: formatNumberToReadableString(el.UnitPrice),
            defaultApprovalValue,
          };
        })
      : [];
    let TotalAmount = this.totalActualAmount();
    return (
      <React.Fragment>
        <Table bordered id="table-data">
          <thead>
            <tr className="header-table-custom">
              <th style={{ width: "150px" }}>Phân loại thanh lý</th>
              <th>STT</th>
              <th>Mã phụ tùng</th>
              <th>Tên phụ tùng</th>
              <th>Số seri</th>
              <th>Nội dung hỏng</th>
              <th>Số lượng</th>
              <th>Đơn giá (VNĐ)</th>
              {this.totalRepairFee(SpareParts, "RepairFee") === 0 ? null : (
                <th>Phí nhân công SC (VNĐ)</th>
              )}
              {this.totalRepairFee(SpareParts, "ProcessingFee") === 0 ? null : (
                <th>Phí gia công (VNĐ)</th>
              )}

              <th>Thành tiền (VNĐ)</th>
              <th>Ghi chú</th>
              <th>Chức năng</th>
            </tr>
          </thead>
          <tbody>
            {SpareParts !== undefined
              ? SpareParts.map((item, i) => {
                  const approveId = item?.ApproveId ?? 0;
                  return (
                    <tr key={i}>
                      <th scope="row" className="text-center">
                        <Select
                          options={APPROVAL_TYPE_OPTIONS}
                          style={{ width: "100%" }}
                          allowClear
                          defaultValue={item?.defaultApprovalValue ?? null}
                          onChange={(v) => this.changeApproval(v, item?.Id)}
                        />
                      </th>
                      <th scope="row"> {i + 1} </th>
                      <td>
                        {item.SparePart !== null
                          ? item.SparePart.SparePartCode
                          : ""}
                      </td>
                      <td>
                        {item.SparePart !== null
                          ? item.SparePart.SparePartName
                          : item.SparePartName}
                      </td>
                      <td>{item.SerialNo} </td>
                      <td>
                        {" "}
                        {item.IsHasRomooc === true
                          ? item.RepairingContent !== null
                            ? item.RepairingContent +
                              ` (Mooc: ${
                                Repairing && Repairing.SemiTrailerInfo
                                  ? Repairing.SemiTrailerInfo.SemiTrailerNo
                                  : ""
                              } )`
                            : ` (Mooc: ${
                                Repairing && Repairing.SemiTrailerInfo
                                  ? Repairing.SemiTrailerInfo.SemiTrailerNo
                                  : ""
                              } )`
                          : item.RepairingContent !== null
                            ? item.RepairingContent
                            : ""}
                      </td>
                      <td>{item.Quantity} </td>
                      <td className="text-right">
                        {item.SparePart && item.UnitPrice
                          ? item.UnitPrice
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
                      {this.totalRepairFee(SpareParts, "RepairFee") ===
                      0 ? null : (
                        <td className="text-right">
                          {formatNumberToReadableString(
                            parseInt(
                              (item.RepairFee + "").replaceAll(",", ""),
                            ) * item.Quantity,
                          )}
                        </td>
                      )}
                      {this.totalRepairFee(SpareParts, "ProcessingFee") ===
                      0 ? null : (
                        <td className="text-right">
                          {formatNumberToReadableString(
                            parseInt(
                              (item.ProcessingFee + "").replaceAll(",", ""),
                            ) * item.Quantity,
                          )}
                        </td>
                      )}
                      <td className="text-right">
                        {formatNumberToReadableString(item.TotalAmount)}
                      </td>
                      <td className="text-right">{item?.Note ?? ""}</td>
                      <td>{this.renderActions(item)} </td>
                    </tr>
                  );
                })
              : ""}
            <tr key={1001} className="total-td">
              <th></th>
              <th
                colSpan={
                  this.totalRepairFee(SpareParts, "RepairFee") === 0 ? 6 : 7
                }
              >
                Tiền công sửa chữa (VNĐ)
              </th>
              <th colSpan={1}>
                <ContentEditable
                  className={
                    isEdit === "20" ||
                    (repairingStatus &&
                      repairingStatus.SettlementStatusId === 3)
                      ? "text-right"
                      : "fee-count text-right"
                  }
                  id="repairFee"
                  html={
                    RepairInvoiceDetails
                      ? fommatCurrency(
                          RepairInvoiceDetails.repairfee.toString(),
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
                  onChange={(e) => this.handleChange("repairfee", e)}
                  onKeyDown={(e) => this.handelOnPress(e)}
                />

                {RepairInvoiceDetails ? (
                  RepairInvoiceDetails.error !== undefined &&
                  RepairInvoiceDetails.error.repairfee !== undefined ? (
                    <span className="error">
                      {RepairInvoiceDetails.error.repairfee}
                    </span>
                  ) : null
                ) : null}
              </th>
              {this.totalRepairFee(SpareParts, "ProcessingFee") === 0 ? null : (
                <th></th>
              )}
              <th className="text-right" colSpan="1">
                {RepairInvoiceDetails
                  ? formatCurrency(RepairInvoiceDetails.repairfee)
                  : 0}
              </th>
              <th></th>
            </tr>
            <tr key={1002} className="total-td">
              <th></th>
              <th
                colSpan={
                  this.totalRepairFee(SpareParts, "RepairFee") === 0 ? 7 : 8
                }
              >
                {" "}
                Tổng tiền (VNĐ){" "}
              </th>
              {this.totalRepairFee(SpareParts, "ProcessingFee") === 0 ? null : (
                <th></th>
              )}
              <th colSpan="1" className="text-right">
                {fommatCurrency(TotalAmount)}
              </th>

              <th></th>
            </tr>
          </tbody>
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

  handleCloseModalAddingSpareParts() {
    this.setState({
      isShowModalAddingSpareParts: !this.state.isShowModalAddingSpareParts,
    });
  }

  handleOpenModalAddingSpareParts = (modalAddingForm) => {
    this.setState({
      modalAddingForm: modalAddingForm,
      isShowModalAddingSpareParts: true,
    });
  };

  onHandleSubmitAddingSpareParts(payload) {
    payload.Unit = parseInt(payload.Unit);
    payload.EquipmentCategoryId = parseInt(payload.EquipmentCategoryId);

    payload.currentPage = 1;
    this.props
      .createSparePart(payload)
      .then((res) => {
        this.setState({ isShowModalAddingSpareParts: false });
        this.props.getAllSparePart().then((res) => {
          this.props.change("repairDetailManagement", "UsagePercent", null);
          this.props.change("repairDetailManagement", "LifeSpan", null);
          const newSparePart = this.props.dataSparePart?.data?.data?.filter(
            (equipment) => equipment.SparePartName === payload.SparePartName,
          );
          this.props.change(
            "repairDetailManagement",
            "SparePartId",
            newSparePart[0],
          );
          this.props.change(
            "repairDetailManagement",
            "EquipmentCategoryId",
            newSparePart[0]?.EquipmentCategory?.Id,
          );
        });
      })
      .catch((err) => {});
  }

  renderShowModalAddingSpareParts() {
    const { EquipmentCategory } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModalAddingSpareParts}
                toggle={() => this.handleCloseModalAddingSpareParts()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader
                  toggle={() => this.handleCloseModalAddingSpareParts()}
                >
                  Thêm mới phụ tùng
                </ModalHeader>
                <ModalBody>
                  <AddingForm
                    EquipmentCategory={EquipmentCategory}
                    defaultValue={this.state.modalAddingForm}
                    handleCloseModal={() =>
                      this.handleCloseModalAddingSpareParts()
                    }
                    onHandleSubmit={(payload) =>
                      this.onHandleSubmitAddingSpareParts(payload)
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

  render() {
    // console.log('Repairing', this.props.Repairing);
    return (
      <div>
        <Row>
          <Col>
            {/*this.renderAlert()*/}
            <Card>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderSearchAddForm()}
                {this.renderHeaderTable()}
                {this.renderShowModalAddingSpareParts()}
                {this.renderTableData()}
                {this.renderModaltireRotation()}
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
    isLoading: state.RepairStore.isLoading || state.settingInfoStore.isLoading,
    isUpdateSubmit: state.RepairInvoiceDetailsStore.isUpdateSubmit,
    isSuccessUpdateFee: state.RepairStore.isSuccessUpdateFee,
    // SerialNo: employee.PhoneNumber ? employee.PhoneNumber.split(",") : [],
    repairingStatus: state.RepairInvoiceDetailsStore.repairingStatus,
    dataItems: state.settingInfoStore.dataItems,
    spareParts: normalizeToOptions(
      state.SparePartStore.allData.data.data,
      "SparePartName",
    ),
    warehouseExportData: state.warehouseExportStore.listPerPage,
    message:
      state.RepairInvoiceDetailsStore.msg ||
      state.RepairStore.msg ||
      state.warehouseExportStore.message,
    dataSparePart: state.SparePartStore.allData,
    EquipmentCategory: state.EquipmentCategoryStore.EquipmentCategory,
  };
};

export const mapDispatchtoProps = (dispatch) => {
  const functionsMap = {
    getRepairVoiceDetailById: actionGetRepairVoiceDetailById,
    createRepairInvoiceDetail: actionCreateRepairInvoiceDetail,
    updateRepairInvoiceDetail: actionUpdateRepairInvoiceDetail,
    deleteRepairInvoiceDetail: actionDeleteRepairInvoiceDetail,
    getRepairingById: actionGetRepairById,
    changeDataEditTable,
    updateRepairFee: actionUpdateRepairFee,
    getSettingInfoByGroupId,
    createWarehouseExport: createWarehouseExport,
    createSparePart: actionCreateSparePart,
    getAllSparePart: actionGetAllSparePart,
    change,
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchtoProps)(RepairDetails);
