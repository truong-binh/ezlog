import React from "react";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Input,
  Label,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
} from "reactstrap";
import { CBadge } from "@coreui/react";
import { actionGetConSignmentCodeId } from "actions";
import { actionGetOrderManagementInputByID } from "actions/ordermanagement";
import { getSettingInfoByGroupId } from "actions/settingInfo.js";
import {
  actionCreateTransportationPlan,
  actionCreateTransportationPlanList,
  actionDeleteTransportationPlanList,
  actionGetTransportationPlanListByConsignmentIDPerPage,
  actionUpdateTransportationPlanList,
} from "actions/transportationplan";
import { actionUploadFile } from "actions/utils";
import { Row as AntdRow, Space } from "antd";
import { downloadExcel } from "commons/exportUtils.js";
import { numberOf } from "commons/MathUtils";
import {
  checkRedirectDownpaymentTheFirst,
  formmatDateToDDMMYYYYY,
  renderHeaderReportPrint,
} from "commons/utils";
import { convertDateTime } from "commons/ValidateUtils";
import {
  PAGE_SIZE,
  SHOW_ALERT,
  TIME_SHOW_ALERT_MESS,
  TRUCKING_TYPE,
} from "const/common";
import { tableScroll } from "const/styleConstant";
import BaseInfoModalBtn from "containers/BaseInfoModalBtn";
import { dataImg } from "file/logo-image";
import httpClient from "HttpClient";
import moment from "moment";
import {
  alignLeftCellTable,
  boldStyle,
} from "Pages/Report/ReceiptManagement/utils";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { change } from "redux-form";
import Emitter from "services/emitter";
import CommonsInfoModal from "views/CommonsInfoModal";
import ContCategories from "views/CommonsInfoModal/ContCategories";
import CustomAlert from "views/CustomAlert";

import EditTransportationPlanInput from "./edittransportationplan";
import ImportExcel from "./importexcel";
import ImportExcelConfirm from "./importexcelconfirm";
import { styleExportFile } from "./utils";
import { EditOutlined, PlusOutlined, PrinterOutlined } from '@ant-design/icons';

import "./style.css";

pdfMake.vfs = pdfFonts;
const CustomizeTable = React.lazy(
  () => import("../../../views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../../views/DeletePopConfirm/DeletePopConfirm"),
);

// columns of table
const TABLE_COLUMNS = [
  {
    label: "STT",
    index: "index",
    Size: 70,
  },
  {
    label: "Số cont",
    index: "ContSerialNo",
    Size: 120,
  },
  {
    label: "Số seal",
    index: "SealNo",
    Size: 120,
  },
  {
    label: "Số vận đơn",
    index: "BillBookingNo",
    Size: 120,
  },
  {
    label: "Số tờ khai",
    index: "CustomsDeclarationNo",
    Size: 120,
  },
  {
    label: "Loại cont",
    index: "contCategoryTxt",
    Size: 120,
  },
  {
    label: "Khối lượng (kg)",
    index: "Weight",
    Size: 120,
  },
  // {
  //   label: 'Đơn vị',
  //   index: 'Unit',
  //   Size: 120
  // },
  {
    label: "Trạng thái",
    index: "status",
    bodyClassName: "text-center",
    Size: 120,
  },
  {
    label: "Mã chuyến xe",
    index: "DriverPlanCode",
    Size: 100,
  },
  {
    label: "Ngày giao hàng",
    index: "DeliveryDate",
    Size: 100,
  },
  {
    label: "Chức năng",
    index: "actions",
    Size: 100,
  },
  {
    label: "Ghi chú",
    index: "Note",
    Size: 120,
  },
];

const EDIT_TRANSPORTATION_PLAN = "Chỉnh sửa danh sách cont hàng";
const ADD_TRANSPORTATION_PLAN = "Thêm danh sách cont hàng";

class DetailOrderManagementInput extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      orderManagementInputDetail: {},
      isLoading: false,
      dataSources: [],
      currentPage: 1,
      totalRecord: 1,
      pagination: {
        customizable: true,
      },

      editType: "update",
      isEditShow: false,
      editTitle: "",

      // excel
      isLoadingUploadFile: false,
      sourceConts: [],
      isShowImportExcel: false,
      isFullCont: false,
      isShowTables: false,

      // import excel confirm
      isShowImportExcelConfirm: false,
      importExcelSelected: [],
    };
  }

  initialData() {
    const { id } = this.props.match.params;
    this.setState({
      id: id,
    });
    this.props.getOrderManagementInputByID(id);
    this.props.getTransportationPlanListByConsignmentIDPerPage(
      id,
      1,
      PAGE_SIZE,
    );
  }

  onChangePage(e) {
    this.setState({
      currentPage: e,
    });
    this.props.getTransportationPlanListByConsignmentIDPerPage(
      this.state.id,
      e,
      PAGE_SIZE,
    );
  }

  exportExel = () => {
    const ConsignmentCode =
      this.state.orderManagementInputDetail.ConsignmentCode ?? "";
    downloadExcel(
      `OrderManagementRetailDetailTable`,
      `Chi tiết lô hàng rút gọn ${ConsignmentCode}.xlsx`,
      "Data",
      TABLE_COLUMNS,
      `Chi tiết lô hàng rút gọn ${ConsignmentCode}`,
      this.props.dataItems,
    );
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    // console.log("next============", nextProps);
    // cont group
    let isInputEmpty = nextProps.contsDetail !== undefined ? false : true;
    let newIsMsgContsDetail =
      nextProps.contsDetail !== undefined ? nextProps.contsDetail.isMsg : false;
    let oldIsMsgContsDetail =
      this.props.contsDetail !== undefined
        ? this.props.contsDetail.isMsg
        : false;

    if (newIsMsgContsDetail !== oldIsMsgContsDetail) {
      this.isShowMessage(nextProps.contsDetail);
      return;
    }

    // cont
    let newIsLoading =
      nextProps.transportationPlanState !== undefined
        ? nextProps.transportationPlanState.isLoading
        : false;

    let dataSources = isInputEmpty ? [] : nextProps.contsDetail.data;
    let totalRecord = isInputEmpty
      ? 0
      : nextProps.contsDetail.pagination.totalRecord;
    let currentPage = isInputEmpty
      ? 0
      : nextProps.contsDetail.pagination.pageNo;
    let pagination = {
      customizable: true,
    };

    if (totalRecord > PAGE_SIZE) {
      pagination = {
        total: totalRecord,
        current: currentPage,
        onChange: (e) => this.onChangePage(e),
      };
    }

    let orderManagementInputDetail =
      nextProps.orderManagementInputState.inputDetail === null ||
      nextProps.orderManagementInputState.inputDetail === undefined
        ? {}
        : nextProps.orderManagementInputState.inputDetail.data;

    // excel
    let isLoadingUploadFile =
      nextProps.contsState === undefined || nextProps.contsState === null
        ? false
        : nextProps.contsState.isLoading;
    let sourceConts =
      nextProps.contsState === undefined ||
      nextProps.contsState === null ||
      nextProps.contsState.conts === undefined
        ? []
        : nextProps.contsState.conts.data;
    // // update state
    this.setState({
      orderManagementInputDetail: orderManagementInputDetail,
      isLoading: newIsLoading,
      dataSources: dataSources,
      currentPage: currentPage,
      totalRecord: totalRecord,
      pagination: pagination,

      // excel
      isLoadingUploadFile: isLoadingUploadFile,
      sourceConts: sourceConts,

      isFullCont:
        orderManagementInputDetail.TruckingTypeId ===
        TRUCKING_TYPE.TRUCKING_TYPE_ID
          ? true
          : orderManagementInputDetail?.ContQuantity > totalRecord
            ? false
            : true,
      isShowTables:
        orderManagementInputDetail.TruckingTypeId === 1 ? false : true,
    });
  }

  componentDidMount() {
    // initial data
    this.initialData();
    this.props.getSettingInfoByGroupId(2);

    // listen show alert
    Emitter.on(SHOW_ALERT, (payload) => {
      this.setState({
        ...payload,
        isEditShow: payload.isSaveAndContinue
          ? true
          : payload.isDisableAddConts === undefined
            ? false
            : !payload.isDisableAddConts,
        isShowImportExcel:
          payload.isDisableImportExcel === undefined
            ? false
            : !payload.isDisableImportExcel,
      });
      // refresh state to default after show alert:)
      setTimeout(() => {
        this.setState({
          isAlert: false,
        });
      }, TIME_SHOW_ALERT_MESS);
    });
  }

  onClickAdd() {
    const ConsignmentContainer =
      this.state.orderManagementInputDetail?.ConsignmentContainer;
    this.setState({
      isEditShow: true,
      editType: "create",
      editTitle: ADD_TRANSPORTATION_PLAN,
      modalUD: {
        CustomsDeclarationNo:
          this.state.orderManagementInputDetail.CustomsDeclarationNo,
        ContCategoryId:
          ConsignmentContainer && ConsignmentContainer[0]
            ? ConsignmentContainer[0]?.ContCategoryId
            : null,
      },
    });
  }

  onClickImportExcel = (e) => {
    if (e === null || e === undefined) {
      return;
    }
    this.setState({
      isLoadingUploadFile: true,
      isShowImportExcel: true,
    });
    const file = e.target.files[0];
    this.props.uploadFile(file);
    e.target.value = null;
  };

  onClickEdit(item) {
    if (
      this.state.orderManagementInputDetail.ConsignmentStatusId ===
      TRUCKING_TYPE.CONSIGNMENT_STATUS_ID
    ) {
      this.setState({
        isAlert: true,
        message: "Không cập nhật được lô hàng đã quyết toán",
        typeMessage: "error",
      });
      setTimeout(() => {
        this.setState({
          isAlert: false,
        });
      }, 2000);
      return;
    }

    this.setState({
      isEditShow: true,
      editType: "update",
      editTitle: EDIT_TRANSPORTATION_PLAN,
      modalUD: item,
    });
  }

  onClickDelete(id) {
    if (
      this.state.orderManagementInputDetail.ConsignmentStatusId ===
      TRUCKING_TYPE.CONSIGNMENT_STATUS_ID
    ) {
      this.setState({
        isAlert: true,
        message: "Không xóa được lô hàng đã quyết toán",
        typeMessage: "error",
      });
      setTimeout(() => {
        this.setState({
          isAlert: false,
        });
      }, 2000);
      return;
    }

    let consignmentID = parseInt(this.state.id);
    this.props.deleteTransportPlan(id, consignmentID);
  }

  onClickCloseEditModal() {
    this.setState({
      isEditShow: false,
      isLoadingUploadFile: false,
      sourceConts: [],
    });
  }

  onClickCloseImportExcelModal() {
    this.setState({
      isShowImportExcel: false,
      sourceConts: [],
    });
  }

  getValue(value) {
    if (!value) return null;
    let result = value;
    if (typeof value === "object") {
      result = value.value;
    }
    return result;
  }

  normalizeCustomsDeclaration(CustomsDeclarationNo) {
    if (!CustomsDeclarationNo) return null;
    const result = CustomsDeclarationNo.map((value) =>
      this.getValue(value),
    ).join(",");
    return result;
  }

  onSubmitEdit(values, isSaveAndContinue) {
    const customsDeclarationNo = values.CustomsDeclarationNo
      ? values.CustomsDeclarationNo[0]
      : null;
    // convert data to int
    let payload = { ...values };
    payload.ConsignmentId = parseInt(this.state.id);
    payload.isSaveAndContinue = isSaveAndContinue ?? null;
    payload.CustomsDeclarationNo = customsDeclarationNo
      ? customsDeclarationNo.label
      : "";

    payload.Weight = numberOf(payload.Weight);
    if (payload.UnitId !== undefined && payload.UnitId !== null) {
      payload.UnitId = parseInt(payload.UnitId);
    }
    if (
      payload.ContCategoryId !== undefined &&
      payload.ContCategoryId !== null
    ) {
      payload.ContCategoryId = parseInt(payload.ContCategoryId);
    }
    if (payload.Weight !== undefined && payload.Weight !== null) {
      payload.Weight = parseInt(payload.Weight);
    }
    if (payload.ContStatusId !== undefined && payload.ContStatusId !== null) {
      payload.ContStatusId = parseInt(payload.ContStatusId);
    }
    console.log(
      "🚀 ~ DetailOrderManagementInput ~ onSubmitEdit ~ payload:",
      payload,
    );

    // return;
    if (this.state.editType === "create") {
      this.props
        .createTransportationPlan(payload)
        .then(() => {
          if (isSaveAndContinue) {
            const fields = [
              "Note",
              "ContStatusId",
              "Weight",
              "SealNo",
              "ContSerialNo",
            ];
            fields.forEach((el) => {
              this.props.change("EditTransportationPlanInput", el, null);
            });
          }
        })
        .catch((err) => {
          console.log(err);
        });
    } else {
      this.props.updateTransportationPlan(payload);
    }
  }

  onClickLinkRedirect = (name, value) => {
    localStorage.setItem(name, value);
  };

  isNull(val) {
    if (val === null || val === undefined) {
      return true;
    }
    return false;
  }

  onSubmitImportExcel(selected, conts) {
    this.setState({
      isShowImportExcelConfirm: true,
      isShowImportExcel: false,
      importExcelSelected: selected,
      sourceConts: conts,
    });
  }

  onClickCloseImportExcelModalConfirm(conts) {
    this.setState({
      isShowImportExcel: true,
      isShowImportExcelConfirm: false,
      sourceConts: conts,
    });
  }

  onSubmitImportExcelConfirm(selected) {
    this.setState({
      isShowImportExcel: true,
      isShowImportExcelConfirm: false,
    });

    // custom body
    let body = {
      ContCategoryId: this.state.orderManagementInputDetail.ContCategoryId,
      ConsignmentId: this.state.orderManagementInputDetail.Id,
      Containers: selected,
    };

    // send request
    this.props.createTransportationPlanList(body);
  }

  //print
  onClickPrint(item) {
    const docDefinition = this.createDocDefinition(item);
    pdfMake.createPdf(docDefinition).print();
  }
  createDocDefinition(item) {
    //tính thể tích số khối
    const length = this.state?.orderManagementInputDetail?.Length ?? 0;
    const width = this.state?.orderManagementInputDetail?.Width ?? 0;
    const height = this.state?.orderManagementInputDetail?.Height ?? 0;
    const volume = length * width * height;

    const docDefinition = {
      pageSize: "A4",
      //   pageOrientation: 'landscape',
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        { text: `PHIẾU GIAO NHẬN KIÊM VÂN CHUYỂN HÀNG HÓA`, style: "header" },
        {
          text: `(PROOF OF DELIVERY)`,
          style: "code",
        },
        {
          text: `Mã Lô :${this.state.orderManagementInputDetail?.ConsignmentCode}`,
          style: "code",
        },
        {
          text: `Ngày/Date: ${moment().format("DD")} / ${moment().format("MM")}`,
          style: "format_currency",
        },
        {
          style: "tableExample",
          table: {
            widths: ["50%", "50%"],
            heights: 20,
            body: [
              [
                {
                  text: `Tên khách hàng: ${
                    this.state.orderManagementInputDetail?.Customer
                      ?.CustomerName ?? ""
                  }                               MST: ${this.state.orderManagementInputDetail?.Customer?.TaxIdNo ?? ""}
                  `,

                  ...alignLeftCellTable,
                  ...boldStyle,
                  colSpan: 2,
                },
                {},
              ],
              [
                {
                  text: `Địa chỉ: ${
                    this.state.orderManagementInputDetail?.Customer?.SubDistrict
                      ?.SubDistrictName ?? ""
                  } - ${this.state.orderManagementInputDetail?.Customer.District?.DistrictName ?? ""} - ${
                    this.state.orderManagementInputDetail?.Customer?.City
                      ?.CityName ?? ""
                  } `,
                  ...alignLeftCellTable,
                  ...boldStyle,
                  colSpan: 2,
                },
              ],
              [
                {
                  text: `Loại lô hàng: ${
                    this.state.orderManagementInputDetail
                      ?.SysConsignmentGoodsType?.ConsignmentGoodsType ?? ""
                  }`,
                  ...alignLeftCellTable,
                  ...boldStyle,
                },
                {
                  text: `Loại hàng: ${this.state.orderManagementInputDetail?.GoodsCategoryInfo?.Abbr ?? ""}`,
                  ...alignLeftCellTable,
                  ...boldStyle,
                },
              ],
              [
                {
                  text: `Số Booking/Số Bill: ${this.state.orderManagementInputDetail?.BillBookingNo ?? ""}`,
                  ...alignLeftCellTable,
                  ...boldStyle,
                },
                {
                  text: `Số tờ khai: ${this.state.orderManagementInputDetail?.CustomsDeclarationNo ?? ""}`,
                  ...alignLeftCellTable,
                  ...boldStyle,
                },
              ],
              [
                {
                  text: `Hãng tàu: ${this.state.orderManagementInputDetail?.ShippingLine?.ShippingLine ?? ""}`,
                  ...alignLeftCellTable,
                  ...boldStyle,
                },
                {
                  text: `Loại Cont: ${this.state.orderManagementInputDetail?.ContCategory?.ContCategoryName ?? ""}`,
                  ...alignLeftCellTable,
                  ...boldStyle,
                },
              ],
              [
                {
                  text: `Số Cont(${this.state.orderManagementInputDetail?.ContQuantity ?? "0"}):
                  ${this.state?.dataSources?.map((item) => item.ContSerialNo)?.join(", ") ?? ""}
                  `,
                  ...alignLeftCellTable,
                  ...boldStyle,
                },
                {
                  text: `SỐ CHÌ: ${this.state?.dataSources?.map((item) => item.SealNo)?.join(", ") ?? ""}`,
                  ...alignLeftCellTable,
                  ...boldStyle,
                },
              ],
              [
                {
                  text: `NƠI LẤY VỎ: ${this.state.orderManagementInputDetail?.PortDeport?.Address ?? ""}`,

                  ...alignLeftCellTable,
                  ...boldStyle,
                },
                {
                  text: `NƠI ĐÓNG HÀNG: ${this.state.orderManagementInputDetail?.Destination?.Address ?? ""}`,
                  ...alignLeftCellTable,
                  ...boldStyle,
                },
              ],
              [
                {
                  text: `NƠI HẠ HÀNG:  ${this.state.orderManagementInputDetail?.ContReturnYard?.Address ?? ""}`,
                  ...alignLeftCellTable,
                  ...boldStyle,
                },
                {
                  text: `NGÀY/GIỜ ĐÓNG HÀNG: ${moment().format("DD/MM/YYYY HH:mm")}`,
                  ...alignLeftCellTable,
                  ...boldStyle,
                },
              ],
              [
                {
                  text: `GHI CHÚ TUYẾN ĐƯỜNG: ${this.state.orderManagementInputDetail?.Note ?? ""}`,
                  ...alignLeftCellTable,
                  ...boldStyle,
                },
                {
                  text: `GHI CHÚ TỪ KHÁCH HÀNG: ${this.state.orderManagementInputDetail?.Customer?.Note ?? ""}`,
                  ...alignLeftCellTable,
                  ...boldStyle,
                },
              ],
              [
                {
                  text: `GHI CHÚ PHÁT SINH: ${this.state.orderManagementInputDetail?.ExtendNote ?? ""}`,
                  ...alignLeftCellTable,
                  ...boldStyle,
                  colSpan: 2,
                },
              ],
              [
                {
                  text: `ETD:`,
                  ...alignLeftCellTable,
                  ...boldStyle,
                  colSpan: 2,
                },
              ],
              [
                {
                  text: `SỐ CÂN (KG):  ${this.state?.orderManagementInputDetail?.TotalWeight ?? "0"}`,

                  ...alignLeftCellTable,
                  ...boldStyle,
                },
                {
                  text: `SỐ KIỆN: ${this.state?.orderManagementInputDetail?.PackageQuantity ?? "0"}`,
                  ...alignLeftCellTable,
                  ...boldStyle,
                },
              ],
              [
                {
                  text: `SỐ KHỐI(M3): ${volume}`,
                  ...alignLeftCellTable,
                  ...boldStyle,
                },
                {
                  text: `HBL`,
                  ...alignLeftCellTable,
                  ...boldStyle,
                },
              ],
              [
                {
                  text: `NGÀY LÀM HÀNG: với hàng LCL (ko trucking): ${moment().format("DD/MM/YYYY")}`,
                  ...alignLeftCellTable,
                  ...boldStyle,
                },
                {
                  text: `NGƯỜI TẠO LÔ HÀNG: ${this.state.orderManagementInputDetail?.CreatedBy ?? ""}`,
                  ...alignLeftCellTable,
                  ...boldStyle,
                },
              ],
              [
                // {
                //   text: `LOẠI XE`,
                //   ...alignLeftCellTable,
                //   ...boldStyle
                // },
                {
                  text: `LUỒNG TỜ KHAI: ${this.state.orderManagementInputDetail?.FlowOfDeclaration?.Name ?? ""}`,

                  ...alignLeftCellTable,
                  ...boldStyle,
                  colSpan: 2,
                },
              ],
            ],
          },
        },

        {
          margin: [0, 0, 0, 3],
          style: "sign",
          columns: [
            {
              width: "33%",
              text: "Người đề nghị",
              alignment: "center",
            },
            {
              width: "33%",
              text: "Người lập phiếu",
              alignment: "center",
            },
            {
              width: "33%",
              text: "Thủ trưởng đơn vị",
              alignment: "center",
            },
          ],
          columnGap: 10,
        },
        {
          margin: [0, 0, 0, 130],
          style: "sign_extend",
          columns: [
            {
              width: "33%",
              text: "(Ký, ghi rõ họ tên)",
              alignment: "center",
              italics: true,
            },
            {
              width: "33%",
              text: "(Ký, ghi rõ họ tên)",
              alignment: "center",
              italics: true,
            },
            {
              width: "33%",
              text: "(Ký, đóng dấu)",
              alignment: "center",
              italics: true,
            },
          ],
          columnGap: 10,
        },
      ],
      styles: styleExportFile,
      defaultStyle: {},
    };
    return docDefinition;
  }
  downloadExcel = () => {
    httpClient
      .get("/TruckingPlan/getExcel/download/CONT_SERIAL_NO_TEMPLATE.xlsx", {
        responseType: "blob", // important
      })
      .then((response) => {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `mẫu danh sách cont hàng.xlsx`);
        document.body.appendChild(link);
        link.click();
      });
  };

  renderHeaderTable = (item) => {
    const isRedirectDownpaymentFirst = checkRedirectDownpaymentTheFirst(
      this.state.orderManagementInputDetail.InstalmentsNumber,
      this.state.orderManagementInputDetail.PaymentOnBehalfStatusId,
    );
    const pathListDownpayment = `/accounting/down-payment-order-list/${this.props.match.params.id}/${this.props.match.params.name}`;
    const pathDownpaymentTheFirst = `/accounting/down-payment-order/${this.props.match.params.id}/${this.props.match.params.name}/first/0`;
    // điểm lấy, hạ vỏ
    const ContainerReturnDeadline =
      moment(
        this.state.orderManagementInputDetail?.ContainerReturnDeadline,
      ).format("DD/MM/YYYY") === "Invalid date"
        ? ""
        : moment(
            this.state.orderManagementInputDetail?.ContainerReturnDeadline,
          ).format("DD/MM/YYYY");
    const CutOffDate =
      moment(this.state.orderManagementInputDetail?.CutOffDate).format(
        "DD/MM/YYYY",
      ) === "Invalid date"
        ? ""
        : moment(this.state.orderManagementInputDetail?.CutOffDate).format(
            "DD/MM/YYYY",
          );
    //Số khối
    const length = this.state?.orderManagementInputDetail?.Length ?? 0;
    const width = this.state?.orderManagementInputDetail?.Width ?? 0;
    const height = this.state?.orderManagementInputDetail?.Height ?? 0;
    const volume = length * width * height;
    return (
      <>
        <Card>
          <CardBody className="card-color">
            <Row form>
              <Col md={3}>
                <Label className="label-text">Mã lô</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.state.orderManagementInputDetail.ConsignmentCode || ""
                  }
                />
              </Col>
              <Col md={3}>
                <Label className="label-text">Số lượng Cont</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.isNull(
                      this.state.orderManagementInputDetail.ContQuantity,
                    )
                      ? ""
                      : this.state.orderManagementInputDetail.ContQuantity
                  }
                />
              </Col>
              <Col md={3}>
                <Label className="label-text">Số kiện</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.state?.orderManagementInputDetail?.PackageQuantity ??
                    ""
                  }
                />
              </Col>
              <Col md={3}>
                <Label className="label-text">VAT</Label>
                <Input
                  readOnly
                  type="text"
                  value={this.state.orderManagementInputDetail?.Vat || ""}
                />
              </Col>
              {/*
              <Col md={3}>
                <Label className="label-text">Tên hàng</Label>
                <Input readOnly type="text" value={this.state.orderManagementInputDetail?.Good?.GoodsName ?? ''} />
              </Col>

              </Col> */}
            </Row>
            <Row form>
              {/*

                />
              </Col> */}
              <Col md={3}>
                <Label className="label-text">Khách hàng</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.isNull(
                      this.state.orderManagementInputDetail.CustomerId,
                    )
                      ? ""
                      : this.isNull(
                            this.state.orderManagementInputDetail.Customer
                              .CustomerName,
                          )
                        ? ""
                        : this.state.orderManagementInputDetail.Customer
                            .CustomerName
                  }
                />
              </Col>
              <Col md={3}>
                <Label className="label-text">Loại Cont</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.state.orderManagementInputDetail?.ConsignmentContainer?.map(
                      (item) => {
                        return item.Abbr;
                      },
                    ).join() ?? ""
                  }
                />
              </Col>
              <Col md={3}>
                <Label className="label-text">Số khối</Label>
                <Input readOnly type="text" value={volume} />
              </Col>
              <Col md={3}>
                <Label className="label-text">Tỷ lệ hao hụt</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.state?.orderManagementInputDetail?.WastageRate ?? ""
                  }
                />
              </Col>
            </Row>
            <Row form>
              {/* <Col md={4}>
                <Label className="label-text">Ngày thông quan</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.isNull(this.state.orderManagementInputDetail.CustomClearanceDate)
                      ? ''
                      : formmatDateToDDMMYYYYY(this.state.orderManagementInputDetail.CustomClearanceDate)
                  }
                />
              </Col>
              <Col md={4}>
                <Label className="label-text">Trạng thái</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.isNull(this.state.orderManagementInputDetail.ConsignmentStatus)
                      ? ''
                      : this.state.orderManagementInputDetail.ConsignmentStatus.StatusName
                  }
                />
              </Col>
              <Col md={4}>
                <Label className="label-text">Điểm đóng/trả hàng</Label>
                <Input readOnly type="text" value={this.state.orderManagementInputDetail?.Destination?.Address ?? ''} />
              </Col> */}
              <Col md={3}>
                <Label className="label-text">Hình thức vận chuyển</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.state.orderManagementInputDetail?.TruckingType
                      ?.TruckingType || ""
                  }
                />
              </Col>
              <Col md={3}>
                <Label className="label-text">Số Cont</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.state.orderManagementInputDetail?.ContQuantity ?? ""
                  }
                />
              </Col>
              <Col md={3}>
                <Label className="label-text">Trọng lượng hàng</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.state.orderManagementInputDetail?.TotalWeight || ""
                  }
                />
              </Col>
              <Col md={3}>
                <Label className="label-text">Giá đền bù hàng rời</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.state.orderManagementInputDetail?.CompensationPrice ??
                    ""
                  }
                />
              </Col>
            </Row>

            <Row form>
              {/*
              <Col md={4}>
                <Label className="label-text">Điểm lấy vỏ/hàng</Label>
                <Input readOnly type="text" value={this.state.orderManagementInputDetail?.ContYard?.Address ?? ''} />
              </Col> */}
              <Col md={3}>
                <Label className="label-text">Số tờ khai</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.state.orderManagementInputDetail
                      ?.CustomsDeclarationNo ?? ""
                  }
                />
              </Col>
              <Col md={3}>
                <Label className="label-text">Điểm đóng hàng</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.state.orderManagementInputDetail?.Destination
                      ?.Address ?? ""
                  }
                />
              </Col>
              <Col md={3}>
                <Label className="label-text">Hãng tàu</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.state.orderManagementInputDetail?.ShippingLine
                      ?.ShippingLine ?? ""
                  }
                />
              </Col>
              <Col md={3}>
                <Label className="label-text">Ngày cắt máng</Label>
                <Input readOnly type="text" value={CutOffDate} />
              </Col>
            </Row>

            <Row form>
              {/*
              <Col md={4}>
                <Label className="label-text">Nơi lưu giữ hàng</Label>
                <Input readOnly type="text" value={this.state.orderManagementInputDetail?.PortDeport?.Address ?? ''} />
              </Col> */}
              <Col md={3}>
                <Label className="label-text">Số vận đơn</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.state.orderManagementInputDetail?.BillBookingNo ?? ""
                  }
                />
              </Col>
              <Col md={3}>
                <Label className="label-text">Điểm trả hàng</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.state.orderManagementInputDetail?.Destination
                      ?.Address ?? ""
                  }
                />
              </Col>
              <Col md={3}>
                <Label className="label-text">Loại hàng</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.state.orderManagementInputDetail?.GoodsCategoryInfo
                      ?.GoodsCategoryName ?? ""
                  }
                />
              </Col>
              <Col md={3}>
                <Label className="label-text">Hạn lấy vỏ</Label>
                <Input
                  readOnly
                  type="text"
                  value={`${ContainerReturnDeadline}`}
                />
              </Col>
            </Row>

            <Row form>
              <Col md={3}>
                <Label className="label-text">Ngày thông quan</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.isNull(
                      this.state.orderManagementInputDetail.CustomClearanceDate,
                    )
                      ? ""
                      : formmatDateToDDMMYYYYY(
                          this.state.orderManagementInputDetail
                            .CustomClearanceDate,
                        )
                  }
                />
              </Col>
              <Col md={3}>
                <Label className="label-text">Điểm lấy vỏ</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.state.orderManagementInputDetail?.PortDeport
                      ?.Address ?? ""
                  }
                />
              </Col>
              <Col md={3}>
                <Label className="label-text">Người tạo</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.isNull(this.state.orderManagementInputDetail.CreatedBy)
                      ? ""
                      : this.state.orderManagementInputDetail.CreatedBy
                  }
                />
              </Col>
              <Col md={3}>
                <Label className="label-text">Ngày tạo lô</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.isNull(
                      this.state.orderManagementInputDetail.CreatedDate,
                    )
                      ? ""
                      : convertDateTime(
                          this.state.orderManagementInputDetail.CreatedDate,
                        )
                  }
                />
              </Col>
            </Row>

            <Row form>
              <Col md={3}>
                <Label className="label-text">Trạng thái lô</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.isNull(
                      this.state.orderManagementInputDetail.ConsignmentStatus,
                    )
                      ? ""
                      : this.state.orderManagementInputDetail.ConsignmentStatus
                          .StatusName
                  }
                />
              </Col>
              <Col md={3}>
                <Label className="label-text">Điểm hạ vỏ</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.state.orderManagementInputDetail?.ContReturnYard
                      ?.Address ?? ""
                  }
                />
              </Col>
              <Col md={3}>
                <Label className="label-text">Người sửa</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.isNull(
                      this.state.orderManagementInputDetail.ModifiedBy,
                    )
                      ? ""
                      : this.state.orderManagementInputDetail.ModifiedBy
                  }
                />
              </Col>
              <Col md={3}>
                <Label className="label-text">Ngày sửa</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.isNull(
                      this.state.orderManagementInputDetail.ModifiedDate,
                    )
                      ? ""
                      : convertDateTime(
                          this.state.orderManagementInputDetail.ModifiedDate,
                        )
                  }
                />
              </Col>
            </Row>

            <Row form>
              <Col md={12}>
                <Label for="bill">Ghi chú</Label>
                <Input
                  type="textarea"
                  name="bill"
                  id="bill"
                  value={this.state.orderManagementInputDetail.Note || ""}
                  readOnly
                ></Input>
              </Col>
            </Row>

            <Row style={{ marginTop: "20px" }}>
              <Col md={6}>
                <Link
                  onClick={(e) =>
                    this.onClickLinkRedirect(
                      "statusPaymentBehaft",
                      this.state.orderManagementInputDetail
                        .PaymentOnBehalfStatusId,
                    )
                  }
                  to={
                    isRedirectDownpaymentFirst === true
                      ? pathDownpaymentTheFirst
                      : pathListDownpayment
                  }
                >
                  Tạm ứng theo lô hàng (Xem chi tiết &gt;&gt;)
                </Link>
              </Col>
              <Col md={6} className="d-flex justify-content-between">
                <div>
                  <Row>
                    <Link
                      onClick={(e) =>
                        this.onClickLinkRedirect(
                          "statusSettlementOrder",
                          this.state.orderManagementInputDetail
                            .InternalSettlementStatusId,
                        )
                      }
                      to={`/accounting/settlement-of-order/${this.props.match.params.id}/${this.props.match.params.name}`}
                    >
                      Quyết toán nội bộ (Xem chi tiết &gt;&gt;)
                    </Link>
                  </Row>
                  <Row>
                    <Link
                      onClick={(e) =>
                        this.onClickLinkRedirect(
                          "statusSettlementCustomer",
                          this.state.orderManagementInputDetail
                            .SettlementStatusId,
                        )
                      }
                      to={`/accounting/settlement-customer/${this.props.match.params.id}/${this.props.match.params.name}`}
                    >
                      Quyết toán theo khách hàng (Xem chi tiết &gt;&gt;)
                    </Link>
                  </Row>
                </div>
                <Button
                  color="secondary"
                  onClick={() => this.onClickPrint(item)}
                >
                  {" "}
                  <i
                    className="fa fa-print"
                    aria-hidden="true"
                    style={{ color: "black" }}
                  ></i>{" "}
                  In
                </Button>
              </Col>
            </Row>
          </CardBody>
        </Card>
        {this.state.isShowTables ? (
          <AntdRow justify={"end"}>
            <Space size={10} align="center">
              <BaseInfoModalBtn
                // title={"Loại container"}
                modalTitle={"Thông tin loại container"}
                tooltip="Loại container"
              />
              <Button
                className="btn-primary"
                onClick={() => this.onClickAdd()}
                disabled={this.state.isFullCont}
              >
                <PlusOutlined/> Tạo danh sách cont hàng
              </Button>
              {/* <>
                <Label for="file-upload" className="custom-file-upload">
                  {this.state.isLoadingUploadFile ? (
                    <i className="fa fa-spinner fa-pulse"></i>
                  ) : (
                    <i className="fa fa-cloud-upload"></i>
                  )}
                  Thêm file excel
                </Label>
                <Input
                  id="file-upload"
                  type="file"
                  onChange={(e) => this.onClickImportExcel(e)}
                  disabled={this.state.isFullCont}
                />
              </>
              <Button color="success" onClick={this.exportExel}>
                {" "}
                <i className="fa fa-file-excel" /> Excel
              </Button>

              <Button
                color="secondary"
                className="btn"
                onClick={() => this.downloadExcel()}
              >
                <i
                  className="fa fa-download"
                  aria-hidden="true"
                  style={{ color: "black" }}
                ></i>{" "}
                Mẫu Excel
              </Button> */}
            </Space>
          </AntdRow>
        ) : null}
      </>
    );
  };

  onClickGetConSignment(item) {
    // this.props.history.push(`/management/driver-plan`);
    const createDate = moment(item?.TruckingPlan?.DepartureDate);
    // const createDate = moment(item?.Consignment?.SeaTransportDate);
    const DeliveryDate = moment(item?.TruckingPlan?.DeliveryDate);
    const params = {
      consignmentCode: item?.Consignment?.ConsignmentCode,
      createDate: createDate,
      DeliveryDate: DeliveryDate,
    };
    this.props.actionGetConSignmentCodeId(params);
  }

  renderTableContent() {
    return (
      <CustomizeTable
        hover
        bordered
        striped
        responsive
        loading={this.state.isLoading}
        id={`OrderManagementRetailDetailTable`}
        ref={this.table}
        dataSource={this.state.dataSources.map((item, i) => {
          return {
            ...item,
            index: i + 1 + (this.state.currentPage - 1) * PAGE_SIZE,
            Unit: item.Unit && item.Unit.Abbr ? item.Unit.Abbr : "",
            contCategoryTxt:
              item.ContCategory === null || item.ContCategory === undefined
                ? ""
                : item.ContCategory.Abbr,
            status:
              item.ContStatus === undefined ||
              item.ContStatus === null ? null : (
                <React.Fragment>
                  <h5>
                    <CBadge color="warning" className="mfs-auto rounded-pill">
                      {item.ContStatus === undefined || item.ContStatus === null
                        ? ""
                        : item.ContStatus.StatusName}
                    </CBadge>
                  </h5>
                  {/* <Button color="warning" disabled>
                    {item.ContStatus === undefined || item.ContStatus === null
                      ? ""
                      : item.ContStatus.StatusName}
                  </Button> */}
                </React.Fragment>
              ),
            actions: this.renderActions(item),
            // mã chuyến xe: DriverPlanCode
            DriverPlanCode: item?.TruckingPlan?.DriverPlanCode ? (
              <Link
                className="position-relative link"
                to={`/management/driver-plan`}
                onClick={() => {
                  this.onClickGetConSignment(item);
                }}
                // target="_blank"
                rel="noopener noreferrer"
              >
                {item.TruckingPlan.DriverPlanCode}
              </Link>
            ) : (
              ""
            ),
            // ngày giao hàng
            DeliveryDate: item?.TruckingPlan
              ? moment(item.TruckingPlan?.DeliveryDate).format("DD/MM/YYYY")
              : "",
          };
        })}
        // pageSize={4}
        pageSize={PAGE_SIZE}
        column={TABLE_COLUMNS}
        className={`max-content-carmanage ${tableScroll} cont-table`}
        pagination={this.state.pagination}
        allowSelection
      />
    );
  }

  getCustomsDeclarationNo() {
    if (
      !this.props.orderManagementInputState.inputDetail ||
      !this.props.orderManagementInputState.inputDetail.data ||
      !this.props.orderManagementInputState.inputDetail.data
        .CustomsDeclarationNo
    ) {
      return null;
    }
    let result =
      this.props.orderManagementInputState.inputDetail.data.CustomsDeclarationNo.split(
        ",",
      );
    result = result.map((value) => ({ label: value, value: value }));
    return result;
  }

  renderEditTransportationPlanModal() {
    const customsDeclarationNo = this.getCustomsDeclarationNo();
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isEditShow}
                toggle={() => this.onClickCloseEditModal()}
                className={"modal-primary modal-lg "}
              >
                <ModalHeader toggle={() => this.onClickCloseEditModal()}>
                  {this.state.editTitle}
                </ModalHeader>
                <ModalBody>
                  <EditTransportationPlanInput
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalUD}
                    editType={this.state.editType}
                    consignmentDetail={this.state.orderManagementInputDetail}
                    onCloseModal={() => this.onClickCloseEditModal()}
                    onHandleSubmit={(payload, isSaveAndContinue) =>
                      this.onSubmitEdit(payload, isSaveAndContinue)
                    }
                    customsDeclarationNo={customsDeclarationNo ?? []}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderActions = (item) => {
    return (
      <React.Fragment>
        <div className="action-btn">
          <Button
            className="button-action"
            onClick={() => this.onClickEdit(item)}
          >
            <EditOutlined/>
          </Button>

          <DeletePopConfirm
            onOk={() => this.onClickDelete(item.Id)}
            onCancel={() => {}}
            confirmTitle={"Thông báo"}
            okText={"Xóa"}
            cancelText={"Hủy"}
            okIcon={"fa fa-check"}
            cancelIcon={"fa fa-times"}
            className="button-action"
            disabled={item.ContStatusId > 21}
          />
        </div>
      </React.Fragment>
    );
  };

  renderImportExcelModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowImportExcel}
                toggle={() => this.onClickCloseImportExcelModal()}
                className={"modal-primary modal-lg "}
              >
                <ModalHeader toggle={() => this.onClickCloseImportExcelModal()}>
                  Danh sách cont hàng
                </ModalHeader>
                <ModalBody>
                  <ImportExcel
                    sourceConts={this.state.sourceConts}
                    onCloseModal={() => this.onClickCloseImportExcelModal()}
                    onHandleSubmit={(selected, conts) =>
                      this.onSubmitImportExcel(selected, conts)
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

  renderImportExcelModalConfirm() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowImportExcelConfirm}
                // toggle={conts =>
                //   this.onClickCloseImportExcelModalConfirm(conts)
                // }
                className={"modal-primary modal-lg "}
              >
                <ModalHeader
                // toggle={conts =>
                //   this.onClickCloseImportExcelModalConfirm(conts)
                // }
                >
                  Thông báo
                </ModalHeader>
                <ModalBody>
                  <ImportExcelConfirm
                    selected={this.state.importExcelSelected}
                    conts={this.state.sourceConts}
                    onCloseModal={(conts) =>
                      this.onClickCloseImportExcelModalConfirm(conts)
                    }
                    onHandleSubmit={(selected) =>
                      this.onSubmitImportExcelConfirm(selected)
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
        {this.renderAlert()}
        <Row>
          <Col xl={12}>
            <Card>
              <CardHeader>
                <span className="title_span"> Chi tiết lô hàng</span>
              </CardHeader>
              <CardBody>
                <CommonsInfoModal>
                  <ContCategories />
                </CommonsInfoModal>
                {/* render edit modal */}
                <div style={{ display: "none" }}>
                  {this.renderEditTransportationPlanModal()}

                  {/* render import excel */}
                  {this.renderImportExcelModal()}

                  {/* render import excel confirm */}
                  {this.renderImportExcelModalConfirm()}
                </div>
                {/* header table */}
                {this.renderHeaderTable()}

                {/* content table */}
                {this.state.isShowTables ? this.renderTableContent() : null}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

const mapStateToProps = (state) => ({
  // ...state,
  orderManagementInputState: state.orderManagementStore,
  contsDetail: state.transportationPlanStore.contsDetail,
  transportationPlanState: state.transportationPlanStore,
  contsState: state.utilsStore,
  dataItems: state.settingInfoStore.dataItems,
});

const mapDispatchToProps = (dispatch) => {
  return {
    uploadFile: (file) => dispatch(actionUploadFile(file)),
    createTransportationPlanList: (...params) =>
      dispatch(actionCreateTransportationPlanList(...params)),

    deleteTransportPlan: (id, consignmentID) =>
      dispatch(actionDeleteTransportationPlanList(id, consignmentID)),
    getOrderManagementInputByID: (id) =>
      dispatch(actionGetOrderManagementInputByID(id)),
    createTransportationPlan: (payload) =>
      dispatch(actionCreateTransportationPlan(payload)),
    updateTransportationPlan: (payload) =>
      dispatch(actionUpdateTransportationPlanList(payload)),
    getTransportationPlanListByConsignmentIDPerPage: (id, pageNo, pageSize) =>
      dispatch(
        actionGetTransportationPlanListByConsignmentIDPerPage(
          id,
          pageNo,
          pageSize,
        ),
      ),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    change: (...params) => dispatch(change(...params)),
    actionGetConSignmentCodeId: (params) =>
      dispatch(actionGetConSignmentCodeId(params)),
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(DetailOrderManagementInput);
