// Import library
// import axios from 'axios';
import React, { Component, PureComponent } from "react";
import { connect } from "react-redux";
import { Button } from "reactstrap";
// import action
import {
  actionDeleteFileQuotation,
  actionGetAllStatus,
  actionGetAllUnitType,
  actionGetEmployeesByID,
  actionGetStatusQuotationDetail,
  createQuotation,
  deleteQuotation,
  exportExcel,
  fetchQuotations,
  fetchQuotationsAll,
  fetchSetupDialogColumns,
  getSettingInfoByGroupId,
  getWorkGroupByUser,
  setCloseQuotationModal,
  setCloseSetupDialogModal,
  setOpenQuotationModal,
  setOpenSetupDialogModal,
  updateQuotation,
} from "actions";
import { actionGetAllEquipmentCategory } from "actions/repair/equipmentCategory";
import {
  actionCreateData,
  actionDeleteData,
  actionSearchData,
  actionSearchDataAll,
  actionUpdateData,
  createNewApproved,
  getSparePartOrderByCode,
  updateAfterAprover,
} from "actions/repair/importSparePartManagement";
import {
  actionGetAllSparePart,
  getAllSparePartGroup,
} from "actions/repair/sparePartsManagement";
import { getAllSuppier } from "actions/repair/supplier";
import Axios from "axios";
import { downloadExcel } from "commons/exportUtils";
import { convertPriceNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString, numberOf } from "commons/MathUtils";
import { getValue } from "commons/SelectUtils";
import {
  composeDriverName,
  createTableDocToPdfCustomer,
  dispatchFunctionMap,
  formmatDateToDDMMYYYYY,
  isEmptyArray,
  isNull,
  renderHeaderReportPrint,
  retrieveFormValues,
} from "commons/utils";
import {
  BTN_SAVE_DRAFT,
  BTN_WAIT_QUOTATION_APPROVAL,
  CUSTOMER_TYPE,
  SCREEN_NAME,
  WORK_GROUP,
} from "const/common";
// Import custom utils
import { dataImg } from "file/logo-image";
import _ from "lodash";
import moment from "moment";
import { WAITING_FOR_APPROVED_STATUS_ID } from "Pages/Repair/ImportAccessoryManagement/form/approved";
import viewFile from "Pages/Repair/ImportAccessoryManagement/viewFile";
// Import custom components
import {
  QUOTATION_LIST_NOTIFICATION_TOAST,
  QUOTATION_SEARCH_FORM_NAME,
  QuotationList,
  QuotationTableRowButton,
} from "Pages/Repair/PurchasingAndQuotation/components";
import {
  createFormDataPayloadQuotation,
  createFormPayloadQuotation,
  getFilesDeleted,
  styleExportFile,
} from "Pages/Repair/PurchasingAndQuotation/styles/columRenderFile";
import { COMPLETE_STATUS_ID } from "Pages/Repair/QuotationDetailManagement/containers/QuotationDetailListContainer";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import qs from "query-string";
import { change } from "redux-form";
import { toastError, toastInfo, toastWarn } from "views/renderToast";

//#region local constant
pdfMake.vfs = pdfFonts;
//#endregion
export const PURCHASE_TAB = 2;
export const QUOTATION_TAB = 1;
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
const TAB_INFO = [
  {},
  {
    screenName: "Quotation",
  },
  {
    screenName: "ImportAccessoryManagementAndApproval",
  },
];
const deleteProperties = [
  "FileDetails",
  "ImagePathFile",
  "SparePart",
  "CustomerInfo",
  "imageFiles",
];

class QuotationListContainer extends PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      ...TAB_INFO[QUOTATION_TAB],
      activeTab: QUOTATION_TAB,
      screenName: "ImportAccessoryManagementAndApproval",
      isOpenGallery: false,
      dataImagesGallery: [],
      isShowPurchasingModal: false,
      purchasing: null,
      valueCode: "",
      isShowModalApproved: false,
      searchParams: {},
      summaryData: [],
      UserPosition: null,
      allSparePartById: {},
      excelPayload: null,
    };
  }
  //#region lifecycle START
  componentDidMount() {
    // if (this.props.authUser?.employeeInfoId && this.props.authUser.employeeInfoId !== 'null') {
    this.props
      .getWorkGroupByUser(this.props.authUser.userId)
      .then((res) => {
        const workGroup = res?.value?.data?.data?.map((item) => item.Id);
        const isGeneralDirector =
          workGroup.includes(WORK_GROUP.DIRECTOR) ||
          workGroup.includes(WORK_GROUP.QUOTATION_APPROVAL) ||
          workGroup.includes(WORK_GROUP.BROWSE_PROPOSALS);
        // tạm thời thu mua = báo giá
        const isPuchasingEmployee = workGroup.includes(WORK_GROUP.PURCHASING);
        const isQuotationEmployee = workGroup.includes(WORK_GROUP.QUOTATION);
        const isOtherEmployee = !(
          isGeneralDirector ||
          isPuchasingEmployee ||
          isQuotationEmployee
        );
        const UserPosition = {
          isGeneralDirector,
          isPuchasingEmployee,
          isQuotationEmployee,
          isOtherEmployee,
        };
        this.props.fetchSetupDialogColumns(TAB_INFO[QUOTATION_TAB].screenName);
        this.setDefaultUrlParams();
        this.props.actionGetAllStatus();
        this.setState({
          UserPosition,
        });
      })
      .catch(() => {
        this.toastError(this.props.alertMessageGroupUser);
        this.setState({
          UserPosition: {
            isGeneralDirector: false,
            isPuchasingEmployee: false,
            isQuotationEmployee: false,
            isOtherEmployee: true,
          },
          // activeTab: QUOTATION_TAB,
          // ...TAB_INFO[QUOTATION_TAB]
        });
        this.props.fetchSetupDialogColumns(TAB_INFO[QUOTATION_TAB].screenName);
        this.setDefaultUrlParams(QUOTATION_TAB);
      });
    // } else {
    //   this.setState({
    //     employeeUsing: null,
    //     activeTab: QUOTATION_TAB,
    //     ...TAB_INFO[QUOTATION_TAB]
    //   });
    //   this.props.fetchSetupDialogColumns(TAB_INFO[QUOTATION_TAB].screenName);
    //   this.setDefaultUrlParams(QUOTATION_TAB);
    // }

    this.props.actionGetStatusQuotationDetail();

    Promise.allSettled([
      this.props.getSettingInfoByGroupId(2),

      this.props.getAllEquipmentCategory(),
      this.props.getAllSparePart(),
      this.props.actionGetAllUnitType(),
      this.props.getAllSuppier(CUSTOMER_TYPE.SPAREPART_PROVIDER),
      this.props.getAllSparePartGroup(),
    ]).catch((err) => {
      const { alertMessage, settingDialogAlertMessage } = this.props;
      this.toastError(alertMessage || settingDialogAlertMessage);
    });
  }

  componentWillReceiveProps(nextProps) {
    const statusesQuotation = this.props?.statusesQuotation;
    if (
      this.props.quotations !== nextProps.quotations &&
      statusesQuotation &&
      statusesQuotation.length
    ) {
      const summary = _.countBy(nextProps.quotations, "QuotationStatus");
      const summaryData = statusesQuotation.map((item) => ({
        ...item,
        elementAmount: summary[item.Id] || 0,
      }));
      this.setState({ summaryData });
    }
    if (
      nextProps.allSparePart !== this.props.allSparePart &&
      (nextProps.allSparePart.length === this.props.allSparePart.length) !== 0
    ) {
      const allSparePartById = {};
      nextProps.allSparePart.forEach((item) => {
        allSparePartById[item.Id] = {
          ...item,
          value: item.Id,
          label: item.SparePartName,
        };
      });
      this.setState({
        allSparePartById,
      });
    }
  }
  //#endregion

  //#region logic START
  onHandleOpenSetupDialogModal = () => {
    this.props.setOpenSetupDialogModal();
  };

  onHandleCloseSetupDialogModal = () => {
    this.props.setCloseSetupDialogModal();
  };

  onClickSearch = (searchFormData) => {
    this.onSearch(1, undefined, undefined, undefined, searchFormData);
  };
  handleClosePurchasingModal = () => {
    this.setState({
      isShowPurchasingModal: !this.state.isShowPurchasingModal,
    });
  };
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
      if (
        field !== "Files" &&
        payload[field] !== null &&
        payload[field] !== undefined
      ) {
        data[field] = payload[field];
        // formData.append(field, payload[field]);
      }
    });

    formData = await this.toFormData(data);
    // console.log('createFormDataPayloadData', JSON.stringify(Object.fromEntries(formData)))
    if (values.Files) {
      const fileBlobs = await Promise.all(
        values.Files.map((file, index) =>
          Axios.get(file.preview, {
            responseType: "blob",
          }).then((response) => {
            return {
              field: `Files`,
              blob: response.data,
              fileName: file.name,
            };
          }),
        ),
      );
      await fileBlobs.forEach((fileBlob) => {
        formData.append(fileBlob.field, fileBlob.blob, fileBlob.fileName);
      });
    }
    return formData;
  };
  // getFilesDeleted = (OriginArray = [], NewArray = [], fieldId) => {
  //   let DeleteFiles = _.differenceBy(OriginArray, NewArray, fieldId);
  //   return DeleteFiles;
  // };
  onHandlePurchasingSubmit = async (payload) => {
    // payload.SparePartId = payload.SparePartId;
    payload.ImportPrice = convertPriceNumber(payload.ImportPrice) || 0;
    payload.currentPage = 1;
    payload.CustomerId = getValue(payload.CustomerId);
    payload.EquipmentCategoryId = getValue(payload.EquipmentCategoryId);
    payload.SparePartOrder = {
      Code: payload.Code,
      Name: null,
      // ApprovedStatusId: 1,
      StatusGroupId: 1,
      DateImport: null,
      Id: payload?.SparePartOrder?.Id,
      PaymentMethod: getValue(payload.PaymentMethod) || 0,
      ApprovedDate: payload?.SparePartOrder?.ApprovedDate ?? null,
    };
    payload.PaymentMethod = getValue(payload.PaymentMethod) || 0;
    payload.IsReceived = false;
    const IsReceived = payload.IsReceived;
    payload.QuantityOffer = payload.QuantityOffer
      ? parseInt(payload.QuantityOffer)
      : payload.QuantityOffer;
    payload.Quantity = parseInt(payload.Quantity) || 0;
    // payload.Quantity = payload.QuantityOffer
    // const type = typeof payload.SparePartId;
    // const SparePartId = type !== 'object' ? this.state.modalUD?.SparePartId : payload?.SparePartId?.value;
    const hasChild = payload.HasChild ? true : false;

    if (payload.ExportPrice === null || payload.ExportPrice === undefined) {
      payload.ExportPrice = convertPriceNumber(payload.ImportPrice) || 0;
    } else {
      payload.ExportPrice = convertPriceNumber(payload.ExportPrice) || 0;
    }
    payload.SparePartId = getValue(payload.SparePartId);
    payload.HasChild = hasChild;

    const currentPage = payload.currentPage;
    payload.SupplementDate = payload.SupplementDate
      ? moment(payload.SupplementDate).format("YYYY-MM-DDT00:00:00")
      : null;
    // find files deleted
    const RemainingOriginFiles = (payload.imageFiles || []).filter(
      (item) => item.FileId,
    );
    let DeleteFiles = getFilesDeleted(
      payload.FileDetails,
      RemainingOriginFiles,
      "FileId",
    );
    // find new files
    const Files = (payload.imageFiles || []).filter((item) => !item.FileId);
    payload.Files = Files;
    const Id = payload.Id;
    // payload.TotalAmount = payload.ImportPrice * payload.Quantity
    payload.TotalAmountOffer = payload.ImportPrice * payload.Quantity;
    // delete properties
    deleteProperties.forEach((field) => delete payload[field]);
    //convert to formdata
    const payloadFormData = await this.createFormDataPayload(payload);
    // const payloadFormData = payload;
    if (!payload?.Id) {
      this.props
        .createData(payloadFormData, IsReceived, currentPage)
        .then(() => {
          this.onSearch();
          this.toastSuccess("Thêm mới dữ liệu thành công!");
          this.onSearch();
        })
        .catch((err) => {
          this.toastError(this.props.msg);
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
          this.onSearch();
        })
        .then(() => {
          this.onSearch();
          this.toastSuccess("Cập nhật dữ liệu thành công!");
        })
        .catch(() => {
          const msg = this.props.msg;
          this.toastError(msg);
        });
    } else {
      this.props
        .updateData(payloadFormData, IsReceived, currentPage)
        .then(() => {
          this.onSearch();
          this.toastSuccess("Cập nhật dữ liệu thành công!");
          this.onSearch();
        })
        .catch(() => {
          this.toastError(this.props.msg);
        });
    }
    this.setState({
      isShowPurchasingModal: false,
    });
  };

  onClickOpenFormModal = (item = {}, type = "create") => {
    if (this.state.activeTab == QUOTATION_TAB) {
      this.props.setOpenQuotationModal(item, type);
    } else {
      // this.props.
      this.setState({
        isShowPurchasingModal: true,
        purchasing: item,
      });
    }
  };

  onClickCloseFormModal = () => {
    this.props.setCloseQuotationModal();
  };

  onHandleSubmit = async (values) => {
    const payload = createFormPayloadQuotation(values);
    if (values.BTN_SAVE_DRAFT === BTN_SAVE_DRAFT) {
      payload.QuotationStatus = 61;
    }
    if (values.BTN_WAIT_QUOTATION_APPROVAL === BTN_WAIT_QUOTATION_APPROVAL) {
      payload.QuotationStatus = 42;
    }
    // find files deleted
    // const RemainingOriginFiles = (payload.Files || []).filter((item) => item.Id);
    const DeleteFiles = [];
    payload.DeleteFiles.forEach((item) => DeleteFiles.push(item));
    // find new files
    payload.DeleteFiles = null;
    const Files = (payload.Files || []).filter(
      (item) => !item.Id || item.SparePartInfoId,
    );
    payload.Files = Files;
    const payloadFormData = await createFormDataPayloadQuotation(payload);

    const isCreate = isNull(payload.Id);
    if (isCreate) {
      this.props
        .createQuotation(payloadFormData)
        .then(() => {
          this.onClickCloseFormModal();
          const pageNo = isCreate ? 1 : this.props.pagination.pageNo;
          this.onSearch(pageNo);
          this.toastSuccess("Thêm mới dữ liệu thành công!");
        })
        .catch((err) => {
          const message =
            this.props.formAlertMessage || "Thêm mới dữ liệu thất bại!";
          this.toastError(message);
        });
    }
    // else {
    //   action = this.props.updateQuotation(payloadFormData);
    // }
    else if (DeleteFiles && DeleteFiles.length) {
      const apis = DeleteFiles.map((item) => {
        return this.props.actionDeleteFileQuotation(item.Id);
      });
      Promise.all(apis)
        .then(() => {
          this.props.updateQuotation(payloadFormData);
        })
        .then(() => {
          this.onClickCloseFormModal();
          const pageNo = isCreate ? 1 : this.props.pagination.pageNo;
          this.onSearch(pageNo);
          this.toastSuccess("Cập nhật dữ liệu thành công!");
        })
        .catch(() => {
          this.toastError(this.props.formAlertMessage);
        });
    } else {
      this.props
        .updateQuotation(payloadFormData)
        .then(() => {
          this.onClickCloseFormModal();
          const pageNo = isCreate ? 1 : this.props.pagination.pageNo;
          this.onSearch(pageNo);
          this.toastSuccess("Cập nhật dữ liệu thành công!");
        })
        .catch(() => {
          const message =
            this.props.formAlertMessage || "Cập nhật dữ liệu thất bại!";
          this.toastError(message);
        });
    }
  };

  onClickComplete = (data) => {
    const values = data;
    values.QuotationStatus = COMPLETE_STATUS_ID;
    this.onHandleSubmit(values);
  };

  onClickDelete = (item) => {
    if (this.state.activeTab === QUOTATION_TAB) {
      this.props
        .deleteQuotation(item.Id)
        .then((res) => {
          let pageNo = this.props.pagination.pageNo;
          if (this.props.quotations.length === 1 && pageNo !== 1) {
            pageNo--;
          }
          this.toastSuccess(this.props.alertMessage);
          this.onSearch(pageNo);
        })
        .catch(() => {
          let pageNo = this.props.pagination.pageNo;
          this.toastError(this.props.alertMessage);
          this.onSearch(pageNo);
        });
    } else {
      let pageNo = this.props.paginationPurchasing.pageNo;
      if (this.props.purchasings.length === 1 && pageNo !== 1) {
        pageNo--;
      }
      this.props
        .actionDeleteData(item.Id, pageNo, false)
        .then((res) => {
          this.toastSuccess(this.props.msg);
          // this.onSearch(pageNo);
          this.onSearch();
        })
        .catch(() => {
          this.toastError(this.props.msg);
        });
    }
  };

  exportExel = () => {
    // downloadExcel(
    //   `${SCREEN_NAME.QUOTATION_LIST.key}TableData`,
    //   `Danh sách ${SCREEN_NAME.QUOTATION_LIST.value}.xlsx`,
    //   'Data',
    //   this.props.displayColumns,
    //   `Danh sách ${SCREEN_NAME.QUOTATION_LIST.value}`,
    //   this.props.dataItems
    // );
    this.setState({ disableExcel: true });
    const params = this.state.excelPayload;
    const resultsAll = GetAllDataDowload(
      params,
      params ? this.props?.fetchQuotationsAll : this.props?.actionSearchDataAll,
    ).then((res) => {
      this.props
        .exportExcel({
          data: this.mapRecords(res),
          displayColumnInfos: this.props.displayColumns,
          sheetName: `Danh sách ${SCREEN_NAME.QUOTATION_LIST.value}`,
          title: `Danh sách ${SCREEN_NAME.QUOTATION_LIST.value}`,
          companyInfo: this.props.dataItems,
          // formulas: aggregations
        })
        .then(() => {
          this.setState({ disableExcel: false });
        });
    });
  };

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, QUOTATION_LIST_NOTIFICATION_TOAST);
  };

  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, QUOTATION_LIST_NOTIFICATION_TOAST);
  };
  toastWarn = (msg = this.props.alertMessage) => {
    toastWarn(this, msg, QUOTATION_LIST_NOTIFICATION_TOAST);
  };

  onClickDownloadPdf = () => {
    const docDefinition = this.createDocDefinition();
    const FileName =
      this.state.activeTab === PURCHASE_TAB
        ? "Danh sách thu mua"
        : "Danh sách đề xuất thu mua";
    pdfMake
      .createPdf(docDefinition)
      .download(`${FileName}_${moment().format("DD-MM-YYYY")}.pdf`);
    // .download(`Danh sách ${SCREEN_NAME.QUOTATION_LIST.value}_${moment().format('DD-MM-YYYY')}.pdf`);
  };

  onClickPrintPdf = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake.createPdf(docDefinition).print();
  };

  handleOnChangePage = (page, pageSize) => {
    this.onSearch(page, pageSize);
  };

  mapRecords = (records, pagination) => {
    if (this.state.activeTab === QUOTATION_TAB) {
      return this.mapQuotations(records, pagination);
    } else {
      return this.mapPurchasing(records, pagination);
    }
  };

  mapQuotations = (quotations, pagination = { pageNo: 1, pageSize: 20 }) => {
    const mappedQuotations = quotations.map((quotation, quotationIndex) => {
      const index =
        (pagination?.pageNo - 1) * pagination?.pageSize + quotationIndex + 1;
      const actions = this.renderActions(quotation, "edit");
      const Requester = quotation?.Assigner?.DisplayName;
      const Excutor = composeDriverName(quotation?.Assignee);
      const QuotationDetailStatus = this.props.statusesQuotation?.filter(
        (item) => item.Id === quotation.QuotationDetailStatusId,
      )[0]?.StatusName;
      const RequestDate = formmatDateToDDMMYYYYY(quotation.RequestDate);
      const Picture =
        quotation.QuotationResources && quotation.QuotationResources.length ? (
          <div className="button-receipt text-center">
            <Button
              color="success"
              onClick={() =>
                this.openLightBox(
                  quotation.QuotationResources,
                  quotation.QuotationTemporatorySparePart,
                )
              }
            >
              <i className="far fa-images"></i>
            </Button>
          </div>
        ) : null;
      const Status = quotation.StatusInfo?.StatusName;
      const ExpiredDate = quotation.ExpiredDate
        ? formmatDateToDDMMYYYYY(quotation.ExpiredDate)
        : "";
      const Approval = this.renderActions(quotation, "approval");
      const Approver = quotation?.Approver?.DisplayName;
      const SparePart = quotation?.QuotationTemporatorySparePart?.map(
        (item) => item.SparePartName,
      );
      const ApproverDate = quotation.ApproverDate
        ? moment(quotation.ApproverDate).format("HH:mm DD/MM/YY")
        : null;
      //   const Content = <span style={{ whiteSpace: 'pre-line' }}>{quotation.Content}</span>;
      const splitContent = quotation?.Content?.split("\r\n") ?? [];
      const Content = splitContent?.map((el) => el);
      const lastModifiedQuotationDetail = this.getLastModifiedQuotationDetail(
        quotation?.QuotationDetails,
      );
      const mappedQuotation = {
        ...quotation,
        Content,
        index,
        actions,
        Requester,
        Excutor,
        QuotationDetailStatus,
        RequestDate,
        Status,
        Picture,
        ExpiredDate,
        Approval,
        Approver,
        SparePart,
        ApproverDate,
        QuantityOffer: quotation?.QuotationTemporatorySparePart?.map((item) =>
          formatNumberToReadableString(item.Quantity),
        ),
        QuotationDetailApprovedDate: lastModifiedQuotationDetail?.ApprovalDate
          ? moment(lastModifiedQuotationDetail.ApprovalDate).format(
              "DD/MM/YYYY HH:mm:ss",
            )
          : null,
        QuotationDetailApprover:
          lastModifiedQuotationDetail?.Approver?.FullName,
      };
      return mappedQuotation;
    });
    return mappedQuotations;
  };

  getLastModifiedQuotationDetail(quotationDetails) {
    if (!quotationDetails || !Array.isArray(quotationDetails)) return null;
    const quotationDetailsSofted = _.sortBy(quotationDetails, function (el) {
      return new moment(el.ModifiedDate);
    }).reverse();
    const quotationDetail = quotationDetailsSofted[0];
    return quotationDetail;
  }

  mapPurchasing = (records, pagination) => {
    if (!records || !records.length) return records;
    const EquipmentCategory = this.props.EquipmentCategory || [];
    const mappedData = records
      .filter((item) => item.TotalAmountOffer !== 0)
      .map((item, index) => {
        const SparePartCategoryObj = EquipmentCategory.find(
          (itemFind) => itemFind.Id === item?.SparePart?.EquipmentCategoryId,
        );
        const PaymentMethodObj = item.PaymentMethod
          ? PaymentMethods.find(
              (itemFind) => itemFind.value === item.PaymentMethod,
            )
          : null;
        const stt = index + 1 + pagination?.pageSize * (pagination?.pageNo - 1);
        const SparePartName = item.SparePart?.SparePartName ?? "";
        const SupplementDate = item.SupplementDate
          ? item.SupplementDate?.slice(0, 10)
          : "";
        const TotalAmount =
          item.TotalAmount !== undefined && item.TotalAmount !== null
            ? formatNumberToReadableString(item.TotalAmount)
            : "";
        const actions = this.renderActions(item);
        const Provider = item.CustomerInfo?.CustomerName ?? "";
        // Origination= item.HasChild ? this.getArrayRow() = item.Origination
        const Origination = item.Origination;
        const SparePartCategory = SparePartCategoryObj?.Name;
        const Code = item?.SparePartOrder?.Code;
        const ApprovedStatus = item?.ApprovedStatus?.Name;
        const PaymentMethod = PaymentMethodObj?.label;
        const Picture =
          item.FileDetails && item.FileDetails.length ? (
            <div className="button-receipt">
              <Button
                color="success"
                onClick={() => this.openLightBox(item.FileDetails)}
              >
                <i className="far fa-images"></i>
              </Button>
            </div>
          ) : null;
        const TotalAmountOffer =
          item.TotalAmountOffer !== undefined && item.TotalAmountOffer !== null
            ? formatNumberToReadableString(item.TotalAmountOffer)
            : "";
        const ImportPrice = formatNumberToReadableString(item.ImportPrice);
        const ExportPrice = formatNumberToReadableString(item.ExportPrice);
        const ApprovedDeadlineOrigin = item?.ApprovedDeadline;
        const ApprovedDeadline = formmatDateToDDMMYYYYY(item?.ApprovedDeadline);
        const ApprovedDate = item.SparepartComparisonApprovedDate
          ? moment(item.SparepartComparisonApprovedDate).format(
              "HH:mm DD/MM/YY",
            )
          : null;
        const itemMapped = {
          ...item,
          stt,
          SparePartName,
          SupplementDate,
          TotalAmount,
          actions,
          Provider,
          // Origination: item.HasChild ? this.getArrayRow() : item.Origination,
          Origination,
          SparePartCategory,
          Code,
          ApprovedStatus,
          PaymentMethod,
          Picture,
          TotalAmountOffer,
          ImportPrice,
          ExportPrice,
          ApprovedDeadline,
          ApprovedDate,
          ApprovedDeadlineOrigin,
        };
        return itemMapped;
      });
    return mappedData;
  };

  findSparePartNameJoinToImages = (id, spareParts, index) => {
    let name = `HÌNH ẢNH ${index + 1}`;
    if (!Array.isArray(spareParts) || !id) return name;
    const itemIndex = spareParts.findIndex((el) => el.SparePartId === id);
    if (itemIndex > -1) {
      name = spareParts[itemIndex]?.SparePartName;
    }
    return name;
  };

  openLightBox = (data, sparePartItem) => {
    const preUrrl = import.meta.env.REACT_APP_HOST_URL + `/`;

    const dataImagesGallery = (data || []).map((item, index) => {
      const preImageName = this.findSparePartNameJoinToImages(
        item?.SparePartId,
        sparePartItem,
        index,
      );
      return {
        original: item.FileUrl
          ? `${preUrrl + item.FileUrl}`
          : `${preUrrl + item.Url}`,
        thumbnail: item.FileUrl
          ? `${preUrrl + item.FileUrl}`
          : `${preUrrl + item.Url}`,
        src: item.FileUrl
          ? `${preUrrl + item.FileUrl}`
          : `${preUrrl + item.Url}`,
        alt: preImageName,
      };
    });
    this.setState({
      isOpenGallery: true,
      dataImagesGallery,
    });
  };
  closeBox = () => {
    this.setState({
      isOpenGallery: false,
    });
  };

  renderActions = (item, type) => {
    return (
      <QuotationTableRowButton
        data={item}
        onClickOpenEditModal={this.onClickOpenFormModal}
        onClickDelete={this.onClickDelete}
        activeTab={this.state.activeTab}
        type={type}
        onClickComplete={this.onClickComplete}
        UserPosition={this.state.UserPosition}
      />
    );
  };

  mapTableDataDocWithWidthValue(tableValue) {
    const Width = this.state.activeTab === PURCHASE_TAB ? "auto" : "*";
    if (isEmptyArray(tableValue)) return [];
    const tableValueMapping = [...tableValue];
    const results = tableValueMapping.map((el, i) => {
      const widths = el.table.widths;
      let widthsColumns = [];
      for (let j = 0; j < widths.length; j++) {
        let width = Width;
        if (j === 0) {
          width = 30;
        }
        widthsColumns.push(width);
      }
      return {
        ...el,
        table: { ...el.table, widths: widthsColumns },
      };
    });
    return results;
  }

  createDocDefinition() {
    let { dataItems } = this.props;
    const defaultStyles = {
      PageType: { pageSize: "A3", pageOrientation: "landscape" },
      th: {
        bold: true,
        fillColor: "#EEEEEE",
        color: "black",
        background: "#EEEEEE",
      },
      table: { fontSize: 10 },
      td: { background: "#FFFFFF" },
    };
    const table = createTableDocToPdfCustomer(
      `${SCREEN_NAME.QUOTATION_LIST.key}TableData`,
      defaultStyles,
    );
    const title =
      this.state.activeTab === PURCHASE_TAB
        ? "DANH SÁCH THU MUA"
        : "DANH SÁCH ĐỀ XUẤT THU MUA";
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        { text: title, style: "header" },
        ...this.mapTableDataDocWithWidthValue(table),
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

  createFormPayload(values) {
    const payload = { ...values };
    const NUMBER_FIELDS = [];
    NUMBER_FIELDS.forEach(
      (field) => (payload[field] = numberOf(values[field])),
    );
    const SELECT_FIELDS = ["AssignerId", "AssigneeId", "QuotationStatus"];
    SELECT_FIELDS.forEach(
      (field) => (payload[field] = getValue(values[field])),
    );
    const DATE_FIELDS = ["RequestDate", "ExpiredDate"];
    DATE_FIELDS.forEach(
      (field) =>
        (payload[field] = payload[field]
          ? moment(payload[field]).format("YYYY-MM-DD")
          : null),
    );
    const RemainingOriginFiles = (payload.Files || []).filter(
      (item) => item.Id && !item.SparePartInfoId,
    );
    payload.DeleteFiles = getFilesDeleted(
      payload.QuotationResources,
      RemainingOriginFiles,
      "Id",
    );
    return payload;
  }

  onChangeSparePartGroups = (value) => {
    const searchParams = {
      ...this.state.searchParams,
      SparePartGroupId: value,
    };
    const pageNo = 1;
    const pageSize = this.props.pagination.pageSize;
    const activeTab = this.state.activeTab;
    this.onSearch(pageNo, pageSize, activeTab, searchParams);
  };

  onChangeDateRange = (value) => {
    const searchParams = { ...this.state.searchParams, DateRange: value };
    const pageNo = 1;
    const pageSize = this.props.pagination.pageSize;
    const activeTab = this.state.activeTab;
    this.onSearch(pageNo, pageSize, activeTab, searchParams);
  };

  getSearchPayload(
    searchParams = this.state.searchParams,
    searchFormDataChange,
  ) {
    const { searchFormData } = this.props;
    const DateRange = searchFormDataChange
      ? searchFormDataChange?.DateRange
      : searchFormData?.DateRange;
    // const DateRange = searchParams.DateRange ? searchParams.DateRange : searchFormData.DateRange;
    const CustomerId = (searchParams.Provider || [])
      .map((item) => item.Id)
      .join(",");
    const SparePartGroupId =
      searchParams.SparePartGroupId !== undefined
        ? searchParams.SparePartGroupId
        : searchFormData.SparePartGroupId;
    const defaultSearch = JSON.parse(
      localStorage.getItem("defaultSearchQuotaion"),
    );
    const searchPayload =
      this.state.activeTab === PURCHASE_TAB
        ? {
            // value: searchFormData.SearchValue,
            CustomerId,
            EndDate: DateRange?.endDate
              ? moment(DateRange?.endDate).format("yyyy-MM-DD")
              : "",
            StartDate: DateRange?.startDate
              ? moment(DateRange?.startDate).format("yyyy-MM-DD")
              : "",
            SparePartGroupId: getValue(SparePartGroupId),
            Code: searchParams.Code || "",
            Origination: searchParams.Origination || "",
            SparePartName: searchParams.SparePartName || "",
          }
        : {
            // value: searchParams.Content || defaultSearch.Content,
            OrderCode: searchParams?.OrderCode ?? defaultSearch?.OrderCode,
            SparePartName: searchParams?.SparePart ?? defaultSearch?.SparePart,
            Content: searchParams?.Content ?? defaultSearch?.Content,
            StatusId: searchParams?.Status
              ? (searchParams?.Status ?? [])
                  .map((item) => getValue(item))
                  .join(",")
              : (defaultSearch?.Status ?? [])
                  .map((item) => getValue(item))
                  .join(","),
            Assigner: searchParams?.Requester
              ? getValue(searchParams?.Requester?.[0])
              : getValue(defaultSearch?.Requester?.[0]),
            RequestDate: searchParams?.RequestDate
              ? searchParams?.RequestDate?.[0]
                ? moment(
                    getValue(searchParams?.RequestDate?.[0]),
                    "DD/MM/YYYY",
                  ).format()
                : null
              : defaultSearch?.RequestDate?.[0]
                ? moment(
                    getValue(defaultSearch?.RequestDate?.[0]),
                    "DD/MM/YYYY",
                  ).format()
                : null,
            // : getValue(defaultSearch?.RequestDate?.[0]),
            Approver: searchParams?.Approver
              ? getValue(searchParams?.Approver?.[0])
              : getValue(defaultSearch?.Approver?.[0]),
            ApproverDate: searchParams?.ApproverDate
              ? searchParams?.ApproverDate?.[0]
                ? moment(
                    getValue(searchParams?.ApproverDate?.[0]),
                    "HH:mm DD/MM/YYYY",
                  ).format()
                : null
              : defaultSearch?.ApproverDate?.[0]
                ? moment(
                    getValue(defaultSearch?.ApproverDate?.[0]),
                    "HH:mm DD/MM/YYYY",
                  ).format()
                : null,
            Assignee: searchParams?.Excutor
              ? getValue(searchParams?.Excutor?.[0])
              : getValue(defaultSearch?.Excutor?.[0]),
            QuotationApprovalDate: searchParams?.QuotationDetailApprovedDate
              ? searchParams?.QuotationDetailApprovedDate?.[0]
                ? moment(
                    getValue(searchParams?.QuotationDetailApprovedDate?.[0]),
                    "DD/MM/YYYY",
                  ).format()
                : null
              : defaultSearch?.QuotationDetailApprovedDate?.[0]
                ? moment(
                    getValue(defaultSearch?.QuotationDetailApprovedDate?.[0]),
                    "DD/MM/YYYY",
                  ).format()
                : null,
            QuotationApprover: searchParams?.QuotationDetailApprover
              ? getValue(searchParams?.QuotationDetailApprover?.[0])
              : getValue(defaultSearch?.QuotationDetailApprover?.[0]),
            EndDate: DateRange?.endDate
              ? moment(DateRange?.endDate).format("yyyy-MM-DD")
              : "",
            StartDate: DateRange?.startDate
              ? moment(DateRange?.startDate).format("yyyy-MM-DD")
              : "",
          };
    if (this.state.activeTab === QUOTATION_TAB) {
      const searchAddLocalStorage = {
        ...defaultSearch,
        ...searchParams,
      };
      localStorage.setItem(
        "defaultSearchQuotaion",
        JSON.stringify(searchAddLocalStorage),
      );
    }

    return searchPayload;
  }

  onSearch(
    pageNo = 1,
    pageSize = this.props.pagination.pageSize,
    activeTab = this.state.activeTab,
    searchParams = this.state.searchParams,
    searchFormData,
  ) {
    const payload = this.getSearchPayload(searchParams, searchFormData);
    const payloadUrl = {
      EndDate: payload.EndDate,
      StartDate: payload.StartDate,
    };
    const PageSize = activeTab === QUOTATION_TAB ? 200 : pageSize;
    this.setUrlParams(payloadUrl, pageNo, PageSize);
    this.setState({ excelPayload: { ...payloadUrl, pageNo, PageSize } });
    const ActiveTab = activeTab ?? this.state.activeTab;
    if (ActiveTab === QUOTATION_TAB) {
      return this.props.fetchQuotations(payload, pageNo, PageSize);
    } else {
      const mode = 2;
      return this.props.actionSearchData(
        payload,
        pageNo,
        PageSize,
        false,
        mode,
      );
    }
  }

  setValueSearchAndSearch = (searchParams) => {
    this.setState({ searchParams });
    this.onSearch(
      1,
      this.props.pagination.pageSize,
      this.state.activeTab,
      searchParams,
    );
  };

  setUrlParams(payload, pageNo, pageSize) {
    const pathname = this.props.location.pathname;
    this.props.history.push({
      pathname: pathname,
      search:
        "?" +
        new URLSearchParams({ ...payload, page: pageNo, pageSize }).toString(),
    });
  }

  setDefaultUrlParams(activeTab = this.state.activeTab) {
    // set default search params
    const search = this.props.location.search;
    const { value = "", page = 1, EndDate, StartDate } = qs.parse(search);
    const DateRange = {
      startDate: StartDate
        ? moment(StartDate)
        : moment(EndDate).subtract(15, "d"),
      endDate: moment(EndDate),
    };
    this.props.change(QUOTATION_SEARCH_FORM_NAME, "DateRange", DateRange);
    this.props.change(QUOTATION_SEARCH_FORM_NAME, "SearchValue", value);
    const promise = new Promise((resolve) => {
      setTimeout(
        () =>
          this.onSearch(page, undefined, activeTab).then((res) => resolve(res)),
        1000,
      );
    });
    return promise;
  }

  changeActiveTab = (activeTab, screenName) => {
    this.setState({
      activeTab,
      screenName,
      searchParams: {},
    });
    this.props.fetchSetupDialogColumns(screenName);
    this.onSearch(1, this.props.pagination.pageSize, activeTab);
  };
  handleOpenModalChooseAction = () => {
    this.setState({
      isShowModalChooseAction: !this.state.isShowModalChooseAction,
      valueCode: "",
    });
  };
  handleChangeValueCode = (e) => {
    this.setState({ valueCode: e.target.value });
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
            this.toastWarn("Không tìm thấy dữ liệu phù hợp theo yêu cầu");
          }
        });
    }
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
        ? moment(payload.ApprovedDeadline).format("YYYY-MM-DDT00:00:00")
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
        this.onSearch();
      });
    } else {
      this.props.updateAprrovalTransferApproval(payloadSubmit).then(() => {
        this.handleOpenModalApproved();
        this.onSearch();
      });
    }
  };
  handleOpenModalApproved = () => {
    this.setState({
      isShowModalApproved: !this.state.isShowModalApproved,
    });
  };
  handleImport = async (payload) => {
    payload.IsReceived = true;
    payload.ImportPrice = convertPriceNumber(payload.ImportPrice);
    payload.ExportPrice = convertPriceNumber(payload.ExportPrice);
    payload.QuantityOffer = payload.QuantityOffer
      ? parseInt(payload.QuantityOffer)
      : payload.QuantityOffer;
    payload.Quantity = parseInt(payload.Quantity)
      ? parseInt(payload.Quantity)
      : payload.QuantityOffer;
    const payloadFormData = await this.createFormDataPayload(payload);
    this.props
      .updateAfterAprover(payloadFormData)
      .then(() => {
        this.setDefaultUrlParams();
        this.setState({
          isShowPurchasingModal: false,
        });
        this.onSearch();
      })
      .catch(() => {
        this.toastError("Cập nhật dữ liệu thất bại!");
      });
  };
  //#endregion

  //#region render START
  render() {
    return (
      <QuotationList
        {...this.state}
        onHandleOpenSetupDialogModal={this.onHandleOpenSetupDialogModal}
        onHandleCloseSetupDialogModal={this.onHandleCloseSetupDialogModal}
        onClickSearch={this.onClickSearch}
        onClickOpenFormModal={this.onClickOpenFormModal}
        onClickCloseFormModal={this.onClickCloseFormModal}
        onHandleSubmit={this.onHandleSubmit}
        exportExel={this.exportExel}
        onClickDownloadPdf={this.onClickDownloadPdf}
        onClickPrintPdf={this.onClickPrintPdf}
        handleOnChangePage={this.handleOnChangePage}
        mapRecords={this.mapRecords}
        changeActiveTab={this.changeActiveTab}
        onHandlePurchasingSubmit={this.onHandlePurchasingSubmit}
        handleClosePurchasingModal={this.handleClosePurchasingModal}
        // purchasing={this.state.purchasing}
        // allSparePart={this.props.allSparePart}
        handleChangeValueCode={this.handleChangeValueCode}
        handleOpenModalChooseAction={this.handleOpenModalChooseAction}
        handleApproval={this.handleApproval}
        onHandleSubmitApproved={this.onHandleSubmitApproved}
        handleOpenModalApproved={this.handleOpenModalApproved}
        closeBox={this.closeBox}
        handleImport={this.handleImport}
        onFilterSearch={this.setValueSearchAndSearch}
        onChangeSparePartGroups={this.onChangeSparePartGroups}
        onChangeDateRange={this.onChangeDateRange}
      />
    );
  }
  //#endregion
}

QuotationListContainer.propTypes = {};

function mapStateToProps(state) {
  const searchFormData = retrieveFormValues(state, QUOTATION_SEARCH_FORM_NAME);
  return {
    ...state.quotationStore,
    settingDialogAlertMessage: state.setupDialogStore.alertMessage,
    searchFormData,
    dataItems: state.settingInfoStore.dataItems,
    allSparePart: state.SparePartStore.allData.data.data,
    EquipmentCategory: state.EquipmentCategoryStore.EquipmentCategory,
    purchasings: state.ImportSparePartStore?.dataPerPage?.data?.data,
    paginationPurchasing:
      state.ImportSparePartStore?.dataPerPage?.data?.pagination,
    loadingPurchasing: state.ImportSparePartStore.isLoading,
    msg: state.ImportSparePartStore.msg,
    dataUnit: state.unitTypeStore.unitType.data,
    displayColumns: state.setupDialogStore.displayColumns,
    statusesQuotation: state.statusInfoStore.quotationDetailStatuses,
    // employeeInfoId: state.authStore.employeeInfoId,
    authUser: state.authStore,
    alertMessageGroupUser: state.workGroupStore.alertMessage,
  };
}

function mapDispatchToProps(dispatch) {
  const functionsMap = {
    getSettingInfoByGroupId,
    exportExcel,
    setOpenSetupDialogModal,
    setCloseSetupDialogModal,
    setOpenQuotationModal,
    setCloseQuotationModal,
    fetchSetupDialogColumns,
    fetchQuotations,
    fetchQuotationsAll,
    createQuotation,
    updateQuotation,
    deleteQuotation,
    change,
    // actionGetDataPerPage,
    actionSearchData,
    actionSearchDataAll,
    getAllEquipmentCategory: actionGetAllEquipmentCategory,
    getAllSparePart: actionGetAllSparePart,
    actionDeleteData,
    createData: actionCreateData,
    updateData: actionUpdateData,
    getSparePartOrderByCode,
    createNewApproved,
    updateAfterAprover,
    actionGetAllUnitType,
    actionDeleteFileQuotation,
    getAllSuppier,
    getAllSparePartGroup,
    actionGetStatusQuotationDetail,
    actionGetAllStatus,
    actionGetEmployeesByID,
    getWorkGroupByUser,
  };

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(QuotationListContainer);
