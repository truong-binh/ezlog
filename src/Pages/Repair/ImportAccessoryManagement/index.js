import React from "react";
import { DateRangePicker } from "react-dates";
import ImageGallery from "react-image-gallery";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import Select, { createFilter } from "react-select";
import { toast } from "react-toastify";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
} from "reactstrap";
import { exportExcel } from "actions";
import { actionGetAllEquipmentCategory } from "actions/repair/equipmentCategory";
import {
  actionCreateData,
  actionDeleteData,
  actionDeleteFile,
  actionGetDataPerPage,
  actionSearchData,
  actionSearchDataAll,
  actionUpdateData,
  createNewApproved,
  getSparePartOrderByCode,
  updateAfterAprover,
  updateAprrovalTransferApproval,
} from "actions/repair/importSparePartManagement";
import {
  actionGetAllSparePart,
  actionGetUnitOfSparepart,
  getAllSparePartGroup,
} from "actions/repair/sparePartsManagement";
import { getAllSuppier } from "actions/repair/supplier";
import { actionCalculateRemainingAmount } from "actions/report/warehouse.js";
import { getSettingInfoByGroupId } from "actions/settingInfo.js";
import { fetchSetupDialogColumns } from "actions/setupDialogAction.js";
import { actionGetAllUnitType } from "actions/unittype";
import { Tooltip } from "antd";
import axios from "axios";
import { convertPriceNumber, convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload.js";
import { formatNumberToReadableString, readNumber } from "commons/MathUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import { formmatDateToDDMMYYYYY } from "commons/utils";
import {
  mapValueToFieldReport,
  renderHeaderReportPrint,
} from "commons/utils.js";
import {
  CUSTOMER_TYPE,
  SCREEN_NAME,
  SHOW_ALERT,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant.js";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import _ from "lodash";
import moment from "moment";
import { QUOTATION_LIST_NOTIFICATION_TOAST } from "Pages/Repair/PurchasingAndQuotation/components/QuotationList.js";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import Emitter from "services/emitter";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import { toastError } from "views/renderToast.js";
import SetupDialog from "views/SetupDialog/index.js";
import { CustomBtn } from "views/UtitButton/CustomBtn.js";

//pdf
import {
  columnHeaderPaymentBehaft,
  columnPaymentBehaft,
  styleExportFile,
} from "./columRenderFile.js";
import {
  contentSettlement,
  renderSignBill,
  // renderSignTypeBill
} from "./commonsPrintBoby.js";
import ImportAccessoryApprovedForm, {
  WAITING_FOR_APPROVED_STATUS_ID,
} from "./form/approved";
import DetailForm from "./form/detail";
import MyForm from "./form/form";
import viewFile from "./viewFile";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-image-gallery/styles/css/image-gallery.css";
import "./react_dates_overrides.css";
import "./style.css";
import { EditOutlined, InfoCircleOutlined, PlusOutlined, PrinterOutlined, SettingOutlined, UnorderedListOutlined } from '@ant-design/icons';

pdfMake.vfs = pdfFonts;
const CustomizeTable = React.lazy(
  () => import("../../../views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../../views/DeletePopConfirm/DeletePopConfirm"),
);

const SPARE_PART_IMPORT_TAB = 1;
// const PURCHASE_TAB = 2;
const PAGE_SIZE_SEARCH_ALL = 1000000;
// columns of table
// const COLUMN_TABLES = [
//   {
//     label: 'STT',
//     index: 'stt',
//     bodyStyle: { minWidth: '50px' }
//   },
//   {
//     label: 'Tên phụ tùng',
//     index: 'SparePartName',
//     bodyStyle: { minWidth: '100px' }
//   },
//   {
//     label: 'Nhà cung cấp',
//     index: 'Provider',
//     bodyStyle: { minWidth: '100px' }
//   },
//   {
//     label: 'Xuất xứ',
//     index: 'Origination',
//     bodyStyle: { minWidth: '100px' }
//   },
//   {
//     label: 'Ngày nhập',
//     index: 'SupplementDate',
//     bodyStyle: { minWidth: '100px' }
//   },
//   {
//     label: 'Số lượng',
//     index: 'Quantity',
//     bodyStyle: { minWidth: '100px' }
//   },
//   {
//     label: 'Đơn giá nhập (VNĐ)',
//     index: 'ImportPrice',
//     bodyStyle: { minWidth: '100px' }
//   },
//   {
//     label: 'Thành tiền (VNĐ)',
//     index: 'TotalAmount',
//     bodyStyle: { minWidth: '100px' }
//   },
//   {
//     label: 'Giá xuất (VNĐ)',
//     index: 'ExportPrice',
//     bodyStyle: { minWidth: '100px' }
//   },
//   {
//     label: 'Hạn bảo hành (tháng)',
//     index: 'WarrantyPeriod',
//     bodyStyle: { minWidth: '100px' }
//   },
//   {
//     label: 'Ghi chú',
//     index: 'Note',
//     bodyStyle: { minWidth: '100px' }
//   },
//   {
//     label: 'Chức năng',
//     index: 'actions',
//     bodyStyle: { minWidth: '150px' }
//   }
// ];
const TITLE_EDIT_FORM = "Cập nhật thông tin ";
const TITLE_CREATE_FORM = "Thêm mới thông tin ";
const TITLE_CREATE_DETAIL = "Chi tiết ";
export const PaymentMethods = [
  {
    label: "Tiền mặt",
    value: 1,
    Id: 1,
  },
  {
    label: "Chuyển khoản",
    value: 2,
    Id: 2,
  },
  {
    label: "Công nợ",
    value: 3,
    Id: 3,
  },
];

const modeDates = [
  { value: 0, label: "Ngày nhập kho" },
  { value: 1, label: "Ngày thanh toán" },
];

const deleteProperties = [
  "FileDetails",
  "ImagePathFile",
  "SparePart",
  "CustomerInfo",
  "imageFiles",
];
const UNIT_TYPE = 3;
class ImportAccessoryManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      // trang lth
      isLoading: false,
      dataSources: [],
      currentPage: 1,
      totalRecord: 1,
      pagination: {
        customizable: true,
      },
      valueSearch: "",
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
      isShowModalSetup: false,
      isShowModalApproved: false,
      ApprovedStatus: false,
      activeTab: 1,
      screenName: "ImportAccessoryManagement",
      IsReceived: true,
      valueCode: "",
      dataImagesGallery: [],
      isOpenGallery: false,
      isShowModalChooseAction: false,
      searchParams: {
        fromDate: null,
        toDate: null,
        SparePartGroupId: null,
        dateMode: null,
        AdvancePaymentCode: null,
      },
    };

    this.table = React.createRef();
  }

  componentDidMount = () => {
    this.props.getAllSparePartGroup();
    this.props.fetchSetupDialogColumns(this.state.screenName);
    this.handleSearchData();
    this.props.getAllSparePart();
    this.props.getSettingInfoByGroupId(2);
    this.props.getAllUnitType();
    this.props.getAllEquipmentCategory();
    this.props.getUnitOfSparepart(UNIT_TYPE);
    this.props.getAllSuppier(CUSTOMER_TYPE.SPAREPART_PROVIDER);
    // // listen show alert
    Emitter.on(SHOW_ALERT, (payload) => {
      this.setState({
        ...payload,
        // isShowModal: payload.typeMessage === 'success' ? false : true
      });
      // refresh state to default after show alert:)
      setTimeout(() => {
        this.setState({
          isAlert: false,
        });
      }, TIME_SHOW_ALERT_MESS);
    });
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isEmpty =
      nextProps.dataPerPage.dataPerPage !== undefined ? false : true;

    let newIsLoading =
      nextProps.dataPerPage !== undefined
        ? nextProps.dataPerPage.isLoading
        : false;
    // let oldIsLoading = this.props.dataPerPage !== undefined ? this.props.dataPerPage.isLoading : false;
    let dataSources = isEmpty ? [] : nextProps.dataPerPage.dataPerPage.data;

    // update state
    this.setState({
      isLoading: newIsLoading,
      dataSources: dataSources,
    });
  }
  summaryBy = [
    "TotalAmount",
    "QuantityOffer",
    "Quantity",
    "PaymentAmount",
    "PaymentDiff",
  ];
  exportExel = async () => {
    try {
      this.setState({ disableExcel: true });
      const { params } = this.state;
      const resultsAll = await GetAllDataDowload(
        params,
        this.props?.searchDataAll,
      );

      this.props.exportExcel({
        data: this.mapData(resultsAll),
        displayColumnInfos: this.props.displayColumnInfos,
        sheetName: SCREEN_NAME.IMPORT_ACCESSORY__MANAGEMENT_AND_APPROVAL.value,
        title: `Quản lý nhập phụ tùng`,
        companyInfo: this.props.dataItems,
        formulas: this.summaryBy?.reduce((a, v) => ({ ...a, [v]: "sum" }), {}),
      });

      // downloadExcelAll(
      //   this.mapData(resultsAll),
      //   `${SCREEN_NAME.IMPORT_ACCESSORY__MANAGEMENT_AND_APPROVAL.value}.xlsx`,
      //   'Data',
      //   this.props.displayColumnInfos,
      //   `Quản lý nhập phụ tùng`,
      //   this.props.dataItems
      // );
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      this.toastError("Lấy dữ liệu thất bại");
    }
  };

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, QUOTATION_LIST_NOTIFICATION_TOAST);
  };

  onClickDetail = (item) => {
    this.setState({
      modelDetail: item,
      isShowModalDetail: !this.state.isShowModalDetail,
    });
  };

  onClickEdit(item) {
    this.setState({
      modalUD: item,
      isShowModal: true,
      modalStatus: "edit",
    });
  }

  onClickDelete(item) {
    // this.props.deleteData(id);
    const { Id, SupplementDate } = item;
    const RemainMonth = moment(SupplementDate).format("YYYY-MM");
    this.props
      .deleteData(Id, this.state.currentPage, this.state.IsReceived)
      .then((res) => {
        // let { pageNo } = this.state.dataSources.pagination;
        // if (this.state.dataSources.data.length === 1 && pageNo !== 1) {
        //   pageNo--;
        // }
        // this.props.getDataPerPage(pageNo, pageSize, this.state.IsReceived).catch((error) => {
        //   return error;
        // });
        this.props.actionCalculateRemainingAmount(RemainMonth).then(() => {
          this.handleSearchData();
        });
      })
      .catch((error) => {
        return error;
      });
  }
  toFormData = async (obj, form, namespace) => {
    let fd = form || new FormData();
    let formKey;

    for (let property in obj) {
      // eslint-disable-next-line no-prototype-builtins
      if (
        obj.hasOwnProperty(property) &&
        obj[property] !== null &&
        obj[property] !== undefined
      ) {
        if (namespace) {
          formKey = namespace + "[" + property + "]";
        } else {
          formKey = property;
        }

        // if the property is an object, but not a File, use recursivity.
        if (obj[property] instanceof Date) {
          fd.append(formKey, obj[property].toISOString());
        } else if (
          typeof obj[property] === "object" &&
          !(obj[property] instanceof File)
        ) {
          this.toFormData(obj[property], fd, formKey);
        } else {
          // if it's a string or a File object
          fd.append(formKey, obj[property]);
        }
      }
    }
    return fd;
  };

  createFormDataPayload = async (values) => {
    const payload = { ...values };
    const data = {};
    let formData = new FormData();
    await Object.keys(payload).forEach((field) => {
      if (field !== "Files" && payload[field]) {
        data[field] = payload[field];
        // formData.append(field, payload[field]);
      }
    });

    formData = await this.toFormData(data);
    // console.log('createFormDataPayloadData', JSON.stringify(Object.fromEntries(formData)))
    if (values.Files) {
      const fileBlobs = await Promise.all(
        values.Files.map((file, index) =>
          axios
            .get(file.preview, { responseType: "blob" })
            .then((response) => ({
              // field: `Files[${index}]`,
              field: `Files`,
              blob: response.data,
              fileName: file.name,
            })),
        ),
      );
      await fileBlobs.forEach((fileBlob) => {
        formData.append(fileBlob.field, fileBlob.blob, fileBlob.fileName);
      });
    }
    return formData;
  };
  getFilesDeleted = (OriginArray = [], NewArray = []) => {
    let DeleteFiles = _.differenceBy(OriginArray, NewArray, "FileId");
    return DeleteFiles;
  };
  onHandleSubmit = async (payload) => {
    // payload.SparePartId = payload.SparePartId;
    payload.AdvancePaymentManagingId = getValue(
      payload?.AdvancePaymentManagingId,
    );
    payload.ImportPrice = convertPriceNumber(payload.ImportPrice) || 0;
    payload.currentPage = 1;
    payload.CustomerId = getValue(payload.CustomerId);
    payload.EquipmentCategoryId = getValue(payload.EquipmentCategoryId);
    payload.PaymentAmount = convertToNumber(payload.PaymentAmount);
    payload.Unit = getValue(payload.Unit);
    payload.SparePartOrder = {
      Code: payload.Code,
      Name: null,
      // ApprovedStatusId: 1,
      StatusGroupId: 1,
      DateImport: null,
      // PaymentMethod: getValue(payload.PaymentMethod) || 0,
      Id: payload?.SparePartOrder?.Id,
    };
    payload.PaymentMethod = getValue(payload.PaymentMethod) || 0;
    const IsReceived = payload.IsReceived;
    // nhập kho => lấy theo quantity, từ thu mua => lấy quantityoffer
    payload.QuantityOffer = !payload?.SparePartComparisonId
      ? convertToNumber(payload.Quantity)
      : convertToNumber(payload.QuantityOffer)
        ? convertToNumber(payload.QuantityOffer)
        : convertToNumber(payload.QuantityOffer);
    payload.Quantity = !IsReceived
      ? convertToNumber(payload.QuantityOffer)
      : convertToNumber(payload.Quantity) || 0;
    // payload.Quantity = payload.QuantityOffer
    const type = typeof payload.SparePartId;
    const SparePartId =
      type !== "object"
        ? this.state.modalUD?.SparePartId
        : payload?.SparePartId?.value;
    const hasChild = payload.HasChild ? true : false;

    // convert ExportPrice start
    payload.ExportPrice =
      payload.ExportPrice == null ? payload.ImportPrice : payload.ExportPrice; // undefined == null
    payload.ExportPrice = convertPriceNumber(payload.ExportPrice) || 0;
    // convert ExportPrice end
    payload.SparePartId = SparePartId;
    payload.HasChild = hasChild;

    const currentPage = payload.currentPage;
    const RemainMonth = payload.SupplementDate
      ? moment(payload.SupplementDate).format("YYYY-MM")
      : null;
    payload.SupplementDate = payload.SupplementDate
      ? moment(payload.SupplementDate).format("YYYY-MM-DDT00:00:00")
      : null;
    // find files deleted
    const RemainingOriginFiles = (payload.imageFiles || []).filter(
      (item) => item.FileId,
    );
    let DeleteFiles = this.getFilesDeleted(
      payload.FileDetails,
      RemainingOriginFiles,
    );
    // find new files
    const Files = (payload.imageFiles || []).filter((item) => !item.FileId);
    payload.Files = Files;
    const Id = payload.Id;
    // payload.TotalAmount = payload.ImportPrice * payload.Quantity
    payload.TotalAmountOffer =
      payload.ImportPrice * convertToNumber(payload.Quantity);
    // delete properties
    deleteProperties.forEach((field) => delete payload[field]);
    //convert to formdata
    const payloadFormData = await this.createFormDataPayload(payload);
    // const payloadFormData = payload
    if (this.state.modalStatus === "create") {
      this.props
        .createData(payloadFormData, IsReceived, currentPage)
        .then(() => {
          this.handleSearchData();
        });
    } else if (DeleteFiles && DeleteFiles.length) {
      const apis = DeleteFiles.map((item) => {
        return this.props.actionDeleteFile(Id, item.FileId);
      });
      Promise.all(apis)
        .then(() => {
          this.props.updateData(payloadFormData, IsReceived, currentPage);
        })
        .then(() => {
          this.props.actionCalculateRemainingAmount(RemainMonth).then(() => {
            this.handleSearchData();
          });
        });
    } else {
      this.props
        .updateData(payloadFormData, IsReceived, currentPage)
        .then(() => {
          this.props.actionCalculateRemainingAmount(RemainMonth).then(() => {
            this.handleSearchData();
          });
        });
    }
    this.setState({
      isShowModal: false,
    });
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
  changePageData = (pageNo, pageSize) => {
    this.handleSearchData(this.state.IsReceived, pageNo, this.state.searchParams, false, pageSize);
  };

  getUnit(sparePart) {
    if (!sparePart || !sparePart.Unit) return null;
    const unitTypes = this.props.unitTypes;
    const unit = unitTypes.filter((type) => type.Id === sparePart.Unit);
    return unit[0] && unit[0].Abbr ? unit[0].Abbr : null;
  }
  //print pdf for import
  mapValueDisplayDocumentPayment = (indexValue, i, item) => {
    switch (indexValue) {
      case "STT":
        return i + 1;
      case "SparePartName":
        return item.SparePart && item.SparePart.SparePartName
          ? item.SparePart.SparePartName
          : "";
      case "SparePartCode":
        return item.SparePart && item.SparePart.SparePartCode
          ? item.SparePart.SparePartCode
          : "";
      case "Provider":
        return item.CustomerInfo && item.CustomerInfo.CustomerName
          ? item.CustomerInfo.CustomerName
          : null;
      case "ImportDate":
        return item.SupplementDate
          ? moment(item.SupplementDate).format("DD/MM/YYYY")
          : "";
      case "Quantity":
        return item.Quantity;
      case "Unit":
        return this.getUnit(item.SparePart);
      case "ImportPrice":
        return formatNumberToReadableString(item.ImportPrice);
      case "TotalAmount":
        return formatNumberToReadableString(item.TotalAmount);
      default:
        return "";
    }
  };

  createTableDataPayment(item) {
    const isStyleCurrency = ["TotalAmount", "ImportPrice"];
    const styleCenter = ["STT", "Quantity"];
    return columnPaymentBehaft.map((column, i) => {
      return {
        text: this.mapValueDisplayDocumentPayment(column.index, i, item),
        fontSize: 10,
        alignment: isStyleCurrency.includes(column.index + "")
          ? "right"
          : styleCenter.includes(column.index + "")
            ? "center"
            : "",
      };
    });
  }

  createDocDefinitionPaymentBehaft(data) {
    const arr = this.createTableDataPayment(data);
    let companyName = mapValueToFieldReport(
      this.props.dataItems,
      "Report_Company_Name",
    );
    const contentSettlementObj = contentSettlement;
    const moneyString = readNumber(data.TotalAmount);
    const docDefinitionPaymentBehaft = {
      pageSize: "A5",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        {
          text: contentSettlementObj.titlePaymentbehaft,
          style: "header_payment",
        },
        {
          text: contentSettlementObj.date,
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
              text: `Tên tôi là :`,
              alignment: "left",
              fontSize: 10,
            },
            {
              width: "50%",
              text: `MNV : `,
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
          style: "tableExample",
          table: {
            headerRows: 2,
            fontSize: 10,
            widths: [20, 60, 50, 70, 55, 30, 30, 55, "*"],
            body: [columnHeaderPaymentBehaft, arr],
          },
        },
        {
          text: `Đề nghị thanh toán số tiền : ${
            data.TotalAmount !== undefined && data.TotalAmount !== null
              ? formatNumberToReadableString(data.TotalAmount)
              : ""
          } VNĐ`,
          alignment: "left",
          margin: [0, 0, 0, 5],
          fontSize: 10,
        },
        {
          text: `Viết bằng chữ : ${moneyString} đồng`,
          alignment: "left",
          margin: [0, 0, 0, 5],
          fontSize: 10,
        },
        renderSignBill(),
        // renderSignTypeBill(),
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

  onClickSetup = () => {
    this.setState({
      isShowModalSetup: !this.state.isShowModalSetup,
    });
  };

  handleCloseModalSetup() {
    this.setState({
      isShowModalSetup: false,
    });
  }

  onClickPrintPdf(item) {
    const docDefinitionPaymentBehaft =
      this.createDocDefinitionPaymentBehaft(item);
    pdfMake.createPdf(docDefinitionPaymentBehaft).print();
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName="ImportAccessoryManagement"
          handleCloseModal={() => this.handleCloseModalSetup()}
        />
      </div>
    );
  }

  createPdf(item) {
    const docDefinitionPaymentBehaft =
      this.createDocDefinitionPaymentBehaft(item);
    return pdfMake.createPdf(docDefinitionPaymentBehaft);
  }

  onClickApproved = () => {
    if (this.state.valueCode) {
      this.props.getSparePartOrderByCode(this.state.valueCode).then((res) => {
        if (res?.value?.data?.data) {
          const data = res.value.data.data;
          const ApprovedStatus = data.ApprovedStatus ? "edit" : "create";
          this.setState({
            ApprovedStatus: ApprovedStatus,
            isShowModalApproved: true,
            modalUD: data,
          });
        } else {
          toast.warn("Không tìm thấy dữ liệu phù hợp theo yêu cầu", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        }
      });
    }
  };

  renderActions(item) {
    const url = `/repair/import-accessory-management/spareparts-details/${item.Id}/${item.SparePartId}`;
    return (
      <React.Fragment>
        <div className="action-btn">
          {this.state.IsReceived ? (
            <Tooltip title="In phiếu nhập">
              <Button
                className="button-action"
                onClick={(event) => this.onClickPrintPdf(item)}
              >
                <PrinterOutlined/>
              </Button>
            </Tooltip>
          ) : null}

          {this.state.IsReceived ? (
            item.SparePart?.HasChild ? (
              <Tooltip title="Chi tiết nhập">
                <Link to={url}>
                  <Button className="button-action">
                    <InfoCircleOutlined/>
                  </Button>
                </Link>
              </Tooltip>
            ) : (
              <Tooltip title="Chi tiết nhập">
                <Button
                  className="button-action"
                  onClick={() => this.onClickDetail(item)}
                >
                  <InfoCircleOutlined/>
                </Button>
              </Tooltip>
            )
          ) : null}
          <Tooltip title="Cập nhật">
            <Button
              className="button-action"
              onClick={() => this.onClickEdit(item)}
            >
              <EditOutlined/>
            </Button>
          </Tooltip>
          {/* {
            !this.state.IsReceived ? (
              <Button className="button-action mr-1" color='info' onClick={() => this.onClickApproved(item)}>
                <i className='fas fa-file-invoice' aria-hidden='true' />
              </Button>
            ) : null
          } */}

          <DeletePopConfirm
            onOk={() => this.onClickDelete(item)}
            onCancel={() => {}}
            confirmTitle={"Thông báo"}
            okText={"Xóa"}
            cancelText={"Hủy"}
            okIcon={"fa fa-check"}
            cancelIcon={"fa fa-times"}
            className="button-action"
          />
        </div>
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
          toggle={() => this.toggleDetail()}
        >
          <ModalHeader>{TITLE_CREATE_DETAIL}</ModalHeader>
          <ModalBody>
            <DetailForm value={this.state?.modelDetail} />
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

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom
              title={
                SCREEN_NAME.IMPORT_ACCESSORY__MANAGEMENT_AND_APPROVAL.value
              }
            />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              {!this.state.IsReceived && (
                <>
                  <InputGroupAddon addonType="prepend">
                    <Button
                      className="btn-primary"
                      onClick={this.handleOpenModalChooseAction}
                    >
                      <i className="fas fa-file-invoice" aria-hidden="true" /> Đề
                      xuất
                    </Button>
                  </InputGroupAddon>
                </>
              )}
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create")}
              >
                <PlusOutlined/> Thêm mới
              </Button>
              <Tooltip title="1 trang">
                <Button
                  className="second-btn"
                  onClick={() => this.handleSearchData(null, 1, undefined, true)}
                >
                  <UnorderedListOutlined />
                </Button>
              </Tooltip>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExel();
                }}
              />

              <Tooltip title="Cài đặt">
                <Button
                  className="second-btn"
                  onClick={this.onClickSetup}
                >
                  <SettingOutlined/>
                </Button>
              </Tooltip>
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  //search :
  handleSearchData = (
    IsReceived = true,
    pageNo = 1,
    searchParams = this.state.searchParams,
    searchAll = false,
    paginationSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
  ) => {
    const pageSize = searchAll ? PAGE_SIZE_SEARCH_ALL : paginationSize;
    const IsReceivedParam =
      typeof IsReceived === "boolean" ? IsReceived : this.state.IsReceived;
    const startDate = searchParams.fromDate
      ? moment(searchParams.fromDate).format("YYYY-MM-DD")
      : "";
    const endDate = searchParams.toDate
      ? moment(searchParams.toDate).format("YYYY-MM-DD")
      : "";
    const CustomerId =
      (searchParams?.Provider || []).map((item) => item.Id).join(",") || "";
    const Origination = searchParams?.Origination || "";
    const advancePaymentCode = searchParams?.AdvancePaymentCode ?? null;
    const params = {
      startDate,
      endDate,
      CustomerId,
      Origination,
      SparePartName: searchParams?.SparePartName || "",
      SparePartGroupId: getValue(searchParams.SparePartGroupId) || "",
      DateMode: getValue(searchParams?.dateMode),
      AdvancePaymentCode: advancePaymentCode,
    };
    if (
      params.startDate ||
      params.endDate ||
      params.CustomerId ||
      params.Origination ||
      params.SparePartName ||
      params.SparePartGroupId ||
      params.DateMode ||
      params.AdvancePaymentCode
    ) {
      this.props.searchData(params, pageNo, pageSize, IsReceivedParam);
    } else {
      this.props.getDataPerPage(pageNo, pageSize, IsReceivedParam);
    }
    this.setState({ params: { ...params, pageNo, pageSize, IsReceivedParam } });
  };
  handleChangeValueSearch = (e) => {
    let valueSearch = e.target.value;
    this.setState({
      valueSearch: valueSearch,
    });
  };

  onTextSearchKeyUp = (event) => {
    if (event.key === "Enter") {
      this.handleSearchData();
    }
  };

  handleChangeValueCode = (e) => {
    this.setState({
      valueCode: e.target.value,
    });
  };

  getBase64ImageFromURL = (url) => {
    return new Promise((resolve, reject) => {
      var img = new Image();
      img.setAttribute("crossOrigin", "anonymous");

      img.onload = () => {
        var canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;

        var ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);

        var dataURL = canvas.toDataURL("image/png");

        resolve(dataURL);
      };

      img.onerror = (error) => {
        reject(error);
      };

      img.src = url;
    });
  };

  mapSignatureToBase64 = async (listSigns) => {
    const results = await Promise.all(
      listSigns.map(async (e) => {
        const url = e.Approver?.FaceImageDetail
          ? `${import.meta.env.REACT_APP_HOST_URL}/${e.Approver?.SignatureImageDetail?.Url.replaceAll("\\", "/")}`
          : "/assets/img/emptySign.jpg";
        const result = await this.getBase64ImageFromURL(url);
        return { ...e, img: result, name: e.Approver.FullName };
      }),
    );
    results.sort(function (a, b) {
      return a.SignPosition - b.SignPosition;
    });
    return results;
  };

  handleViewFile = async () => {
    const { dataItems, dataUnit } = this.props;
    const listSigns = this.props.sparePartOrder
      ? this.props.sparePartOrder.ApprovedSigns
      : this.props.aprroval.ApprovedSigns;
    const approvedSigns = await this.mapSignatureToBase64(listSigns);
    if (this.state.valueCode) {
      this.props.getSparePartOrderByCode(this.state.valueCode).then((res) => {
        if (res?.value?.data?.data) {
          const data = res.value.data.data;
          viewFile(data, dataItems, dataUnit, null, approvedSigns);
        } else {
          toast.warn("Không tìm thấy dữ liệu phù hợp theo yêu cầu", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        }
      });
    }
  };

  onHandleDateChange = (fromDate, toDate) => {
    const searchParams = { ...this.state.searchParams, fromDate, toDate };
    this.setState({ searchParams });
    const pageNo = 1;
    this.handleSearchData(true, pageNo, searchParams);
  };

  onChangeSparePartGroup = (value) => {
    const searchParams = {
      ...this.state.searchParams,
      SparePartGroupId: value,
    };
    const pageNo = 1;
    this.setState({ searchParams });
    this.handleSearchData(true, pageNo, searchParams);
  };

  renderSearchAddForm() {
    return (
      <>
        <Col lg={3} md={6} sm={6}>
          <Select
            options={this.props.SparePartGroup}
            placeholder="Chọn loại kho"
            value={this.state?.searchParams?.SparePartGroupId}
            onChange={this.onChangeSparePartGroup}
            isClearable
          />
        </Col>
        <Col lg={3} md={6} sm={6}>
          <Select
            options={modeDates}
            placeholder="Chọn ngày tìm kiếm"
            value={this.state.searchParams?.dateMode}
            onChange={(value) => {
              this.setState(
                {
                  searchParams: {
                    ...this.state.searchParams,
                    dateMode: value,
                  },
                },
                () => {
                  this.handleSearchData();
                },
              );
            }}
            isClearable
            filterOption={createFilter({ ignoreAccents: false })}
          />
        </Col>
        <Col lg={6} md={12} sm={12}>
          {/* <FormGroup> */}
          {/* <Label>Ngày sửa chữa</Label> */}
          <InputGroup>
            <InputGroupAddon addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"></i>
              </InputGroupText>
            </InputGroupAddon>
            <DateRangePicker
              startDate={this.state.searchParams.fromDate}
              startDatePlaceholderText="Từ ngày"
              endDatePlaceholderText="Đến ngày"
              startDateId="startDate"
              endDate={this.state.searchParams.toDate}
              endDateId="endDate"
              onDatesChange={({ startDate, endDate }) =>
                this.onHandleDateChange(startDate, endDate)
              }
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
        {/* <Input
            type="text"
            id="input1-group2"
            name="input1-group2"
            placeholder={
              this.state.activeTab === SPARE_PART_IMPORT_TAB
                ? 'Nhập tên phụ tùng, nhà cung cấp, xuất xứ'
                : 'Nhập số đề xuất, tên phụ tùng, nhà cung cấp'
            }
            value={this.state.valueSearch}
            onChange={(e) => this.handleChangeValueSearch(e)}
            onKeyUp={this.onTextSearchKeyUp}
          /> */}

        {/* <InputGroupAddon addonType="prepend">
            <Button type="button" color="primary" onClick={this.handleSearchData}>
              <i className="fa fa-search" /> Tìm kiếm
            </Button>
          </InputGroupAddon> */}
      </>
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
              {...this.state.dataSources.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  handleImport = async (payload) => {
    payload.IsReceived = true;
    payload.ImportPrice = convertPriceNumber(payload.ImportPrice);
    payload.ExportPrice = convertPriceNumber(payload.ExportPrice);
    payload.QuantityOffer = convertToNumber(payload.QuantityOffer)
      ? convertToNumber(payload.QuantityOffer)
      : convertToNumber(payload.QuantityOffer);
    payload.Quantity = convertToNumber(payload.Quantity)
      ? convertToNumber(payload.Quantity)
      : convertToNumber(payload.QuantityOffer);
    const payloadFormData = await this.createFormDataPayload(payload);
    this.props
      .updateAfterAprover(payloadFormData)
      .then(() => {
        this.setState({
          isShowModal: false,
        });
      })
      .catch(() => {
        toast.error("Cập nhật dữ liệu thất bại", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  };

  renderHeaderTable() {
    let { allSparePart } = this.props;
    return (
      <>
        <Row className="align-items-center">
          <Col sm={12}>
            <Row className="mt-1">
              <Col sm={12} md={12} lg={12} xl={4}>
                {this.renderModelDetail(this.state.modelDetail)}
                <Modal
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
                      allSparePart={allSparePart}
                      modalStatus={this.state.modalStatus}
                      defaultValue={this.state.modalUD}
                      handleCloseModal={() => this.handleCloseModal()}
                      onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
                      IsReceived={this.state.IsReceived}
                      handleImport={(payload) => this.handleImport(payload)}
                    />
                  </ModalBody>
                </Modal>
              </Col>
            </Row>
          </Col>
        </Row>
      </>
    );
  }

  getArrayRow(param) {
    let check = Array.isArray(param);
    if (!check) {
      return;
    }
    let result = [];
    let lengthParam = param.length;
    if (lengthParam < 4) {
      param.forEach((element) => {
        result.push(element.Origination);
      });
    } else {
      let shortParam = [param[0], param[1], param[2], "..."];
      shortParam.forEach((item) => {
        result.push(item.Origination);
      });
    }
    return result;
  }

  handleOpenModalApproved = () => {
    this.setState({
      isShowModalApproved: !this.state.isShowModalApproved,
    });
  };

  getPayloadsubmit = async (payload) => {
    const payloadSubmit = {
      ...payload,
      // Id: payload?.Id,
      // ObjectId: payload?.ObjectId,
      ObjectType: 1,
      // Subject: payload.Subject,
      // TotalMoney: 150000000.00,
      Code: payload.CodeApproval,
      // CustomerId: null,
      // ConsignmentId: null,
      TractorTrailerInfoId: getValue(payload.TractorTrailerInfoId),
      RequesterId: getValue(payload.RequesterId),
      RequestDate: payload.RequestDate
        ? moment(payload.RequestDate).format("YYYY-MM-DDT00:00:00")
        : null,
      ApproverId: getValue(payload.ApproverId),
      ApprovedDate: payload.ApprovedDate
        ? moment(payload.ApprovedDate).format("YYYY-MM-DDT00:00:00")
        : null,
      ApprovedDeadline: payload.RequestDate
        ? moment(payload.RequestDate).format("YYYY-MM-DDT00:00:00")
        : null,
      ApprovedStatusId: WAITING_FOR_APPROVED_STATUS_ID,
      // Description: payload.Description,
      AllowInsertHistory: true,
      AllowInsertSignature: false,
    };
    const payloadFormData = await this.createFormDataPayload(payloadSubmit);
    // console.log('payloadFormData', JSON.stringify(Object.fromEntries(payloadFormData)))
    return payloadFormData;
  };

  onHandleSubmitApproved = async (payload) => {
    const payloadSubmit = await this.getPayloadsubmit(payload);
    if (this.state.ApprovedStatus === "create") {
      this.props.createNewApproved(payloadSubmit).then(() => {
        this.handleOpenModalApproved();
      });
    } else {
      this.props.updateAprrovalTransferApproval(payloadSubmit).then(() => {
        this.handleOpenModalApproved();
      });
    }
  };

  renderApprovedForm() {
    return (
      <>
        <Row className="align-items-center">
          <Col sm={12}>
            <Row className="mt-1">
              <Col sm={12} md={12} lg={12} xl={8}></Col>
              <Col sm={12} md={12} lg={12} xl={4}>
                {this.renderModelDetail(this.state.modelDetail)}
                <Modal
                  isOpen={this.state.isShowModalApproved}
                  toggle={() => this.handleOpenModalApproved()}
                  className={"modal-primary modal-lg " + this.props.className}
                >
                  <ModalHeader toggle={() => this.handleOpenModalApproved()}>
                    Đề xuất phê duyệt
                  </ModalHeader>
                  <ModalBody>
                    <ImportAccessoryApprovedForm
                      defaultValue={this.state.modalUD}
                      handleCloseModal={() => this.handleOpenModalApproved()}
                      onHandleSubmit={(payload) =>
                        this.onHandleSubmitApproved(payload)
                      }
                      modalStatus={this.state.ApprovedStatus}
                    />
                  </ModalBody>
                </Modal>
              </Col>
            </Row>
          </Col>
        </Row>
      </>
    );
  }

  handleApproval = (type) => {
    const { dataItems, dataUnit } = this.props;
    if (this.state.valueCode) {
      this.props
        .getSparePartOrderByCode(this.state.valueCode)
        .then(async (res) => {
          // if have data
          if (res?.value?.data?.data) {
            const data = res.value.data.data;
            const listSigns = data?.Approved?.ApprovedSigns
              ? data.Approved.ApprovedSigns
              : [];
            const approvedSigns = await this.mapSignatureToBase64(listSigns);
            // if view file
            if (type === "View") {
              viewFile(data, dataItems, dataUnit, null, approvedSigns);
            } else {
              //if approved
              const ApprovedStatus = data.ApprovedStatus ? "edit" : "create";
              this.setState({
                ApprovedStatus: ApprovedStatus,
                isShowModalApproved: true,
                modalUD: data,
                isShowModalChooseAction: false,
                valueCode: "",
              });
            }
          } else {
            toast.warn("Không tìm thấy dữ liệu phù hợp theo yêu cầu", {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS,
            });
          }
        });
    }
  };
  handleOpenModalChooseAction = () => {
    this.setState({
      isShowModalChooseAction: !this.state.isShowModalChooseAction,
      valueCode: "",
    });
  };
  renderModalChooseAction() {
    return (
      <>
        <Modal
          backdrop="static"
          isOpen={this.state.isShowModalChooseAction}
          toggle={() => this.handleOpenModalChooseAction()}
          className={"modal-primary modal-lg " + this.props.className}
        >
          <ModalHeader toggle={() => this.handleOpenModalChooseAction()}>
            Đề xuất phê duyệt
          </ModalHeader>
          <ModalBody>
            <Row>
              <Col md="3" className="text-center">
                <p>Số đề xuất :</p>
              </Col>
              <Col md="9">
                <Input
                  type="text"
                  id="input1-group2"
                  name="input1-group2"
                  placeholder="Nhập số đề xuất"
                  value={this.state.valueCode}
                  onChange={(e) => this.handleChangeValueCode(e)}
                  // onKeyUp={this.onTextSearchKeyUp}
                />
              </Col>
            </Row>
          </ModalBody>
        </Modal>
      </>
    );
  }

  changeActiveTab = (activeTab, screenName, url, processingFunc) => {
    const IsReceived = activeTab === SPARE_PART_IMPORT_TAB;
    if (activeTab !== this.state.activeTab) {
      this.setState({
        activeTab,
        screenName,
        IsReceived,
        valueSearch: "",
      });
      // fetch columns
      this.props.fetchSetupDialogColumns(screenName);
      // fetch data
      const pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
      const IsReceivedParam =
        typeof IsReceived === "boolean" ? IsReceived : this.state.IsReceived;
      this.props.getDataPerPage(1, pageSize, IsReceivedParam);
    } else {
      this.handleSearchData(IsReceived);
    }
  };

  openLightBox(data) {
    const preUrrl = import.meta.env.REACT_APP_HOST_URL + "/";
    const dataImagesGallery = (data || []).map((item) => {
      return {
        original: `${preUrrl + item.Url}`,
        thumbnail: `${preUrrl + item.Url}`,
      };
    });
    this.setState({
      isOpenGallery: true,
      dataImagesGallery,
    });
  }
  closeBox() {
    this.setState({
      isOpenGallery: false,
    });
  }

  renderGalleryImages() {
    const { dataImagesGallery } = this.state;
    const isEmpty = !dataImagesGallery.length;
    return (
      <>
        <Row className="align-items-center">
          <Col sm={12}>
            <Row className="mt-1">
              <Col sm={12} md={12} lg={12} xl={8}></Col>
              <Col sm={12} md={12} lg={12} xl={4}>
                <Modal
                  isOpen={this.state.isOpenGallery}
                  toggle={() => this.closeBox()}
                  className={"modal-primary modal-lg " + this.props.className}
                >
                  <ModalBody>
                    <div style={{ minHeight: 200 }}>
                      <ImageGallery
                        items={dataImagesGallery}
                        showPlayButton={false}
                        showFullscreenButton={false}
                        showBullets={true}
                        showIndex={!isEmpty}
                      />
                      {isEmpty ? (
                        <div className="gallery-empty">
                          Không có phơi phiếu nào
                        </div>
                      ) : null}
                    </div>
                  </ModalBody>
                </Modal>
              </Col>
            </Row>
          </Col>
        </Row>
      </>
    );
  }

  setValueSearchAndSearch = (data) => {
    const searchParams = { ...this.state.searchParams, ...data };
    this.setState({ searchParams: data });
    const IsReceived = this.state.activeTab === SPARE_PART_IMPORT_TAB;
    this.handleSearchData(IsReceived, 1, searchParams);
  };

  mapData = (dataSources, pagination) => {
    const EquipmentCategory = this.props.EquipmentCategory || [];
    const Units = this.props.dataUnit || [];
    return (dataSources || []).map((item, i) => {
      const SparePartCategory = EquipmentCategory.find(
        (itemFind) => itemFind.Id === item?.SparePart?.EquipmentCategoryId,
      );
      const unit = Units.find(
        (itemFind) => itemFind.Id === item?.SparePart?.Unit,
      );
      const PaymentMethod = item.SparePartOrder
        ? PaymentMethods.find(
            (itemFind) => itemFind.value === item.SparePartOrder.PaymentMethod,
          )
        : null;
      const totalAmount = item?.TotalAmount ?? 0;
      const paymentAmount = item?.PaymentAmount ?? 0;
      const diff = parseFloat(totalAmount) - parseFloat(paymentAmount);
      return {
        ...item,
        stt: pagination
          ? i + 1 + pagination.pageSize * (pagination.pageNo - 1)
          : i + 1,
        SparePartName: item.SparePart?.SparePartName ?? "",
        Unit: unit?.UnitName ?? "",
        SupplementDate: moment(item.SupplementDate).format("DD/MM/YYYY"),
        TotalAmount:
          item.TotalAmount !== undefined && item.TotalAmount !== null
            ? formatNumberToReadableString(item.TotalAmount)
            : "",
        actions: this.renderActions(item),
        Provider: item.CustomerInfo?.CustomerName ?? "",
        // Origination: item.HasChild ? this.getArrayRow() : item.Origination,
        Origination: item.Origination,
        SparePartCategory: SparePartCategory?.Name,
        Code: item?.SparePartOrder?.Code,
        ApprovedStatus: item?.ApprovedStatus?.Name,
        PaymentMethod: PaymentMethod?.label,
        Picture:
          item.FileDetails && item.FileDetails.length ? (
            <div className="button-receipt">
              <Button
                color="success"
                onClick={() => this.openLightBox(item.FileDetails)}
              >
                <i className="far fa-images"></i>
              </Button>
            </div>
          ) : null,
        TotalAmountOffer:
          item.TotalAmountOffer !== undefined && item.TotalAmountOffer !== null
            ? formatNumberToReadableString(item.TotalAmountOffer)
            : "",
        ImportPrice: formatNumberToReadableString(item.ImportPrice),
        ExportPrice: formatNumberToReadableString(item.ExportPrice),
        Quantity: formatNumberToReadableString(item.Quantity),
        QuantityOffer: formatNumberToReadableString(item.QuantityOffer),
        ApprovedDeadline: formmatDateToDDMMYYYYY(
          item?.SparePartOrder?.Approved?.ApprovedDeadline,
        ),
        PaymentAmount: formatNumberToReadableString(item?.PaymentAmount),
        PaymentDate: formmatDateToDDMMYYYYY(item?.PaymentDate),
        ApprovedDate: formmatDateToDDMMYYYYY(
          item?.SparepartComparisonApprovedDate,
        ),
        ApprovedUser: "",
        PaymentDiff: formatNumberToReadableString(diff),
        AdvancePaymentCode:
          item?.AdvancePaymentManaging?.AdvancePaymentCode ?? "",
      };
    });
  };

  renderTableData() {
    let { dataSources, isLoading } = this.state;
    let pagination = dataSources !== undefined ? dataSources.pagination : "";
    // const dataRender =
    //   dataSources && dataSources.data
    //     ? dataSources.data.map((item) => ({
    //         ...item,
    //         ImportPrice: formatNumberToReadableString(item.ImportPrice),
    //         ExportPrice: formatNumberToReadableString(item.ExportPrice),
    //         Quantity : formatNumberToReadableString(item.ExportPrice),
    //       }))
    //     : [];
    const suppliers = this.props.suppliers;
    return (
      <React.Fragment>
        <CustomizeTable
          hover
          bordered
          striped
          responsive
          id={`ImportAccessoryManagementTable`}
          ref={this.table}
          className={`${styleWithScrollTable("max-content-carmanage")} custom-table-v2`}
          dataSource={this.mapData(dataSources?.data || [], pagination)}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          loading={isLoading}
          column={this.props.displayColumns}
          pagination={{
            customizable: true,
            total: pagination?.totalRecord,
            current: pagination?.pageNo,
            onChange: (e) => this.changePageData(e),
          }}
          allowSelection
          filterBy={{
            SparePartName: "input",
            Provider: { options: suppliers, isNotMulti: false },
            Origination: "input",
            AdvancePaymentCode: "input",
            onSearch: this.setValueSearchAndSearch,
          }}
          summaryBy={{
            label: "Tổng",
            aggregations: this.summaryBy.map((field) => ({
              index: field,
              func: "sum",
            })),
          }}
          columnsFixed={3}
        />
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
            <Card className={styleWithCard()}>
              {/* pop up */}
              {this.renderSetupDialog()}
              {this.renderAlert()}
              {this.renderApprovedForm()}
              {this.renderGalleryImages()}
              {this.renderModalChooseAction()}
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                <Row className="align-items-center">
                  {this.renderSearchAddForm()}
                </Row>
                {/* {this.renderNav()} */}

                {/* start table */}
                {this.renderHeaderTable()}
                {this.renderTableData()}
                {this.renderPagination()}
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
    dataPerPage: state.ImportSparePartStore,
    allSparePart: state.SparePartStore.allData,
    dataItems: state.settingInfoStore.dataItems,
    unitTypes: state.unitTypeStore.unitType.data,
    displayColumns: state.setupDialogStore.displayColumns,
    displayColumnInfos: state.setupDialogStore.displayColumnInfos,
    EquipmentCategory: state.EquipmentCategoryStore.EquipmentCategory,
    sparepartOder: state.ImportSparePartStore.sparepartOder,
    dataUnit: state.SparePartStore.dataUnit?.data?.data,
    SparePartGroup: normalizeToOptions(
      state.SparePartStore.sparePartGroup,
      "Name",
    ),
    suppliers: normalizeToOptions(
      state.supplierStore.suppliers,
      "CustomerName",
    ),
  };
};

export const mapDispatchtoProps = (dispatch) => {
  return {
    getDataPerPage: (pageNo, pageSize, IsReceived) =>
      dispatch(actionGetDataPerPage(pageNo, pageSize, IsReceived)),
    createData: (payload, IsReceived, currentPage) =>
      dispatch(actionCreateData(payload, IsReceived, currentPage)),
    updateData: (payload, IsReceived, currentPage) =>
      dispatch(actionUpdateData(payload, IsReceived, currentPage)),
    deleteData: (id, currentPage, IsReceived) =>
      dispatch(actionDeleteData(id, currentPage, IsReceived)),
    searchData: (value, pageNo, pageSize, IsReceived) =>
      dispatch(actionSearchData(value, pageNo, pageSize, IsReceived)),
    searchDataAll: (value, pageNo, pageSize, IsReceived) =>
      dispatch(actionSearchDataAll(value, pageNo, pageSize, IsReceived)),
    exportExcel: (data) => dispatch(exportExcel(data)),
    getAllSparePart: () => dispatch(actionGetAllSparePart()),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    getAllUnitType: () => dispatch(actionGetAllUnitType()),
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getAllEquipmentCategory: () => dispatch(actionGetAllEquipmentCategory()),
    createNewApproved: (payload) => dispatch(createNewApproved(payload)),
    updateAprrovalTransferApproval: (payload) =>
      dispatch(updateAprrovalTransferApproval(payload)),
    updateAfterAprover: (payload) => dispatch(updateAfterAprover(payload)),
    actionDeleteFile: (id, fileId) => dispatch(actionDeleteFile(id, fileId)),
    getSparePartOrderByCode: (code) => dispatch(getSparePartOrderByCode(code)),
    getUnitOfSparepart: (id) => dispatch(actionGetUnitOfSparepart(id)),
    getAllSparePartGroup: () => dispatch(getAllSparePartGroup()),
    getAllSuppier: (id) => dispatch(getAllSuppier(id)),
    actionCalculateRemainingAmount: (month) =>
      dispatch(actionCalculateRemainingAmount(month)),
  };
};

export default connect(
  mapStateToProps,
  mapDispatchtoProps,
)(ImportAccessoryManagement);
