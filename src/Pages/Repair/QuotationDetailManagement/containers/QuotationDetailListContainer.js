// Import library
import React, { Component } from "react";
import { connect } from "react-redux";
import { toast } from "react-toastify";
import { Button } from "reactstrap";
// import action
import {
  actionDeleteFileQuotation,
  actionDeleteFileQuotationDetail,
  actionGetEmployeesByID,
  createQuotationDetail,
  deleteQuotationDetail,
  exportExcel,
  fetchQuotationDetails,
  fetchSetupDialogColumns,
  getQuotationById,
  getQuotationByIdV2,
  getSettingInfoByGroupId,
  getWorkGroupByUser,
  resetQuotationDetail,
  setCloseHistoryModal,
  setCloseQuotationDetailApprovalModal,
  setCloseQuotationDetailModal,
  setCloseSetupDialogModal,
  setOpenHistoryModal,
  setOpenQuotationDetailApprovalModal,
  setOpenQuotationDetailModal,
  setOpenSetupDialogModal,
  setValueColumnsSetupDialog,
  updateQuotation,
  updateQuotationDetail,
} from "actions";
import Axios from "axios";
import {
  addAlignmentStyleForDisplayColumns,
  addProperty,
  extractDisplayColumnInfo,
} from "commons/columnTreeUtils";
import { formatNumberToReadableString, numberOf } from "commons/MathUtils";
import { getValue } from "commons/SelectUtils";
import {
  checkStatusRejectPromise,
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
  SCREEN_NAME,
  TIME_SHOW_ALERT_MESS,
  WORK_GROUP,
} from "const/common";
// Import custom utils
import { dataImg } from "file/logo-image";
import _ from "lodash";
import moment from "moment";
import {
  createFormDataPayloadQuotation,
  createFormPayloadQuotation,
} from "Pages/Repair/PurchasingAndQuotation/styles/columRenderFile";
// Import custom components
import {
  QUOTATION_DETAIL_LIST_NOTIFICATION_TOAST,
  QUOTATION_DETAIL_SEARCH_FORM_NAME,
  QuotationDetailList,
  QuotationDetailTableRowButton,
} from "Pages/Repair/QuotationDetailManagement/components";
import { MAX_CUSTOMER } from "Pages/Repair/QuotationDetailManagement/components/SparePartComparisonsGroup";
import { styleExportFile } from "Pages/Repair/QuotationDetailManagement/styles/columRenderFile";
import viewFile from "Pages/Repair/QuotationDetailManagement/utils";
import {
  mapDataFollowSupplier,
  updateColumnsFollowDataChange,
} from "Pages/Repair/QuotationDetailManagement/utils/columnUtils";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { change } from "redux-form";
import { toastError, toastInfo } from "views/renderToast";

import "Pages/Repair/QuotationDetailManagement/styles/style.css";

//#region local constant
pdfMake.vfs = pdfFonts;
export const COMPLETE_STATUS_ID = 47;
const settings = {
  all: {
    disableMoving: true,
    // disableBtnCheckbox: true
  },
  index: {
    // bodyClassName: 'text-right',
    disableBtnCheckbox: true,
  },
  SparePart: {
    // bodyClassName: 'text-right',
    disableBtnCheckbox: true,
  },
  Unit: {
    disableBtnCheckbox: true,
  },
  Quantity: {
    disableBtnCheckbox: true,
  },
};
//#endregion
class QuotationDetailListContainer extends Component {
  //#region lifecycle START
  constructor(props) {
    super(props);
    this.state = {
      columns: [],
      displayColumns: [],
      displayColumnInfos: [],
      QuotationSuppliers: [],
      isOpenGallery: false,
      dataImagesGallery: [],
      displayColumnsPrint: [],
      UserPosition: null,
    };
  }
  componentDidMount() {
    this.props.getWorkGroupByUser(this.props.authUser.userId).then((res) => {
      const workGroup = res?.value?.data?.data?.map((item) => item.Id);
      const isGeneralDirector =
        workGroup.includes(WORK_GROUP.DIRECTOR) ||
        workGroup.includes(WORK_GROUP.QUOTATION_APPROVAL);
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
      this.setState({
        UserPosition,
      });
    });
    const id = this?.props?.match?.params?.id;
    Promise.allSettled([
      this.props.fetchQuotationDetails(id),
      this.props.getQuotationById(id),
    ])
      .then((response) => {
        const id = this.props.match.params.id;
        const detailOrigin = response[1]?.value?.value?.data?.data;
        const data = response[0]
          ? response[0]?.value?.value?.data?.data?.data
          : [];
        if (
          !data?.length &&
          detailOrigin?.QuotationTemporatorySparePart &&
          detailOrigin.QuotationTemporatorySparePart.length
        ) {
          Promise.all(
            detailOrigin.QuotationTemporatorySparePart.map(async (item) => {
              const payload = await this.createFormDataPayload({
                Quantity: item.Quantity,
                SparePartId: item.SparePartId,
                UnitId: item.UnitId,
                SparePartComparisons: [],
              });
              return payload;
            }),
          ).then((resPayload) => {
            let statusRes = [];
            //tự động tạo khi danh sách báo giá trống
            const results = resPayload
              .reduce((prevPromise, currentPayload, currentIndex) => {
                return prevPromise.then((res) => {
                  currentPayload.append("ApprovalStatusId", 42);
                  return this.props.createQuotationDetail(id, currentPayload);
                });
              }, Promise.resolve())
              .then((resultResponse) => {
                statusRes.push(resultResponse?.value?.data?.status);
                const isSuccess = !checkStatusRejectPromise(statusRes);
                if (isSuccess) {
                  this.onSearch();
                  // this.onSearch(this.state.currentPage ?? 1);
                  // toast.info('Cập nhật định mức thành công !', {
                  //   position: toast.POSITION.TOP_CENTER,
                  //   autoClose: TIME_SHOW_ALERT_MESS
                  // });
                } else {
                  toast.error("Đã xảy ra lỗi!", {
                    position: toast.POSITION.TOP_CENTER,
                    autoClose: TIME_SHOW_ALERT_MESS,
                  });
                }
              });
            //đóng
          });
        }

        // console.log(data);
      })
      .catch((err) => {
        const { alertMessage, settingDialogAlertMessage } = this.props;
        this.toastError(alertMessage || settingDialogAlertMessage);
      });
    Promise.allSettled([
      this.props.fetchSetupDialogColumns("QuotationDetail"),
      // this.props.fetchQuotationDetails(id),
      // this.props.getQuotationById(id),
      this.props.getSettingInfoByGroupId(2),
    ]).catch((err) => {
      const { alertMessage, settingDialogAlertMessage } = this.props;
      this.toastError(alertMessage || settingDialogAlertMessage);
    });
  }

  static getDerivedStateFromProps(nextProps, prevState) {
    // if (nextProps.columns && (nextProps.columns !== state.columns)) {
    let resultState = prevState;
    if (
      nextProps.columns !== prevState.columns ||
      nextProps.QuotationSuppliers !== prevState.QuotationSuppliers
    ) {
      const reportsWithAdditionalData = _.uniqBy(
        nextProps.QuotationSuppliers,
        "SupplierId",
      );
      const QuotationSuppliersLimit = reportsWithAdditionalData?.slice(
        0,
        MAX_CUSTOMER,
      );
      const displayColumnsAfterAddprorerty = updateColumnsFollowDataChange(
        nextProps,
        QuotationSuppliersLimit,
        "display",
      );
      const displayColumnsPrint = updateColumnsFollowDataChange(
        nextProps,
        QuotationSuppliersLimit,
        "print",
      );
      const columnsRenderSetupDialogAfterAddprorerty = nextProps.customSettings
        ? addProperty(
            nextProps.columnsRenderSettingDialog,
            nextProps.customSettings,
          )
        : nextProps.columnsRenderSettingDialog;
      const displayColumnsInfoAfterAddedColumns = extractDisplayColumnInfo(
        displayColumnsAfterAddprorerty,
      );
      const displayColumnInfos = displayColumnsInfoAfterAddedColumns;
      // const preprocessingReports = nextProps.preprocessingReportsFunc
      //   ? nextProps.preprocessingReportsFunc(reportDataValueMapWithIndexColumns, 'hello')
      //   : reportDataValueMapWithIndexColumns;
      const displayColumns = addAlignmentStyleForDisplayColumns(
        nextProps,
        displayColumnsAfterAddprorerty,
      );
      nextProps.setValueColumnsSetupDialog(
        displayColumnsAfterAddprorerty,
        columnsRenderSetupDialogAfterAddprorerty,
      );
      resultState = {
        ...resultState,
        displayColumnsPrint,
        columns: nextProps.columns,
        displayColumns: displayColumns,
        displayColumnInfos: displayColumnInfos,
        QuotationSuppliers: nextProps.QuotationSuppliers,
      };
    }
    // else if (props.QuotationSuppliers !== state.QuotationSuppliers) {
    //   //   const displayColumns = addAlignmentStyleForDisplayColumns(props, displayColumnsAfterAddprorerty);
    //   props.setValueColumnsSetupDialog(displayColumnsAfterAddprorerty, columnsRenderSetupDialogAfterAddprorerty);
    //   resultState = {
    //     ...resultState,

    //     displayColumns: displayColumns,
    //     displayColumnInfos: displayColumnInfos
    //   };
    // }

    return resultState;
    // }
  }
  componentWillUnmount() {
    this.props.resetQuotationDetail();
  }
  //#endregion

  //#region logic START
  onHandleOpenSetupDialogModal = () => {
    this.props.setOpenSetupDialogModal();
  };

  onHandleCloseSetupDialogModal = () => {
    this.props.setCloseSetupDialogModal();
  };

  onClickSearch = () => {
    this.onSearch(1);
  };

  onClickOpenFormModal = (item = {}) => {
    this.props.setOpenQuotationDetailModal(item);
  };

  onClickOpenHistoryModal = (item = {}) => {
    this.props.setOpenHistoryModal(item.Id);
  };
  onClickCloseHistoryModal = (item = {}) => {
    this.props.setCloseHistoryModal(item);
  };

  onClickCloseFormModal = () => {
    this.props.setCloseQuotationDetailModal();
  };

  onClickCloseApprovalFormModal = () => {
    this.props.setCloseQuotationDetailApprovalModal();
  };

  onClickOpenApprovalModal = (item = {}) => {
    const type = "approval";
    this.props.setOpenQuotationDetailModal(item, type);
  };
  toFormData = async (obj, form, namespace) => {
    let fd = form || new FormData();
    let formKey;

    for (let property in obj) {
      if (
        obj.hasOwnProperty(property) &&
        obj[property] !== null &&
        obj[property] !== undefined
      ) {
        if (namespace) {
          formKey = namespace.includes("[")
            ? `${namespace}.${property}`
            : namespace + "[" + property + "]";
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
    const fielsNotSubmmit = [
      "ListSparePartComparisons",
      "SparePartComparisons",
      "QuotationSuppliers",
    ];
    await Object.keys(payload).forEach((field) => {
      if (
        payload[field] !== null &&
        payload[field] !== undefined &&
        !fielsNotSubmmit.includes(field)
      ) {
        data[field] = payload[field];
        // formData.append(field, payload[field]);
      } else if (field === "SparePartComparisons") {
        const SparePartComparisons = payload.SparePartComparisons.map(
          (SparePartComparison) => {
            const dataComparison = {};
            Object.keys(SparePartComparison).forEach((fieldComparison) => {
              if (
                fieldComparison !== "Files" &&
                fieldComparison !== "FilesInsert"
              ) {
                dataComparison[fieldComparison] =
                  SparePartComparison[fieldComparison];
              }
            });
            return dataComparison;
          },
        );
        data.SparePartComparisons = SparePartComparisons;
      }
    });
    formData = await this.toFormData(data);
    // console.log('createFormDataPayloadData', JSON.stringify(Object.fromEntries(formData)))
    const SparePartComparisons = values.SparePartComparisons;
    if (SparePartComparisons && SparePartComparisons.length) {
      const fileBlobs = await Promise.all(
        SparePartComparisons.reduce((arr, currentComparison, indexCurrent) => {
          const Files = currentComparison.FilesInsert;
          const FilePromises =
            Files && Files.length
              ? Files.map((file) =>
                  Axios.get(file.preview, { responseType: "blob" }).then(
                    (response) => ({
                      field: `SparePartComparisons[${indexCurrent}].Files`,
                      blob: response.data,
                      fileName: file.name,
                    }),
                  ),
                )
              : [];
          return FilePromises && FilePromises.length
            ? [...arr, ...FilePromises]
            : arr;
        }, []),
      );
      await fileBlobs.forEach((fileBlob) => {
        formData.append(fileBlob.field, fileBlob.blob, fileBlob.fileName);
      });
    }
    return formData;
  };
  onHandleSubmit = async (values) => {
    // payload chi tiết báo giá START
    const id = this.props.match.params.id;
    const payload = this.createFormPayload(values);
    if (values.BTN_SAVE_DRAFT === BTN_SAVE_DRAFT) {
      payload.ApprovalStatusId = 62;
    }
    if (values.BTN_WAIT_QUOTATION_APPROVAL === BTN_WAIT_QUOTATION_APPROVAL) {
      payload.ApprovalStatusId = 42;
    }
    const DeleteFiles = [];
    payload.SparePartComparisons.forEach((item) => {
      DeleteFiles.push(...item.DeleteFiles);
    });
    payload.SparePartComparisons.forEach((item) => {
      item.DeleteFiles = null;
    });
    const payloadFormData = await this.createFormDataPayload(payload);
    let action = null;
    const isCreate = isNull(payload.Id);
    // payload chi tiết báo giá END
    if (isCreate) {
      action = this.props.createQuotationDetail(id, payloadFormData);
    } else if (DeleteFiles && DeleteFiles.length) {
      const apis = DeleteFiles.map((item) => {
        return this.props.actionDeleteFileQuotationDetail(item.Id);
      });
      action = Promise.all(apis).then(() => {
        this.props.updateQuotationDetail(id, payloadFormData);
      });
    } else {
      action = this.props.updateQuotationDetail(id, payloadFormData);
    }
    action
      .then((res) => {
        this.onClickCloseFormModal();
        const pageNo = isCreate ? 1 : this.props.pagination.pageNo;
        this.onSearch(pageNo);
        this.props.getQuotationById(id);
        this.toastSuccess(this.props.formAlertMessage);
      })
      .catch((err) => {
        this.toastError(this.props.formAlertMessage);
      });
  };

  onClickDelete = (item) => {
    this.props.deleteQuotationDetail(item.Id).then((res) => {
      let pageNo = this.props.pagination.pageNo;
      if (this.props.quotationDetails.length === 1 && pageNo !== 1) {
        pageNo--;
      }
      this.toastSuccess(this.props.alertMessage);
      this.onSearch(pageNo);
    });
  };

  exportExel = async () => {
    try {
      const { quotationDetails, pagination, loading } = this.props;
      this.props.exportExcel({
        data: this.mapQuotationDetails(quotationDetails),
        displayColumnInfos: this.props?.displayColumns,
        sheetName: `Danh sách ${SCREEN_NAME.QUOTATION_DETAIL_LIST.value}`,
        title: `Danh sách ${SCREEN_NAME.QUOTATION_DETAIL_LIST.value}`,
        companyInfo: this.props?.dataItems,
      });
      // downloadExcelAll(
      //   mapTableNotEditData(res),
      //   `${SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRAVEL_FEE.value}.xlsx`,
      //   'Data',
      //   this.props.displayColumnInfos,
      //   'THÔNG TIN CHI PHÍ VẬN CHUYỂN',
      //   this.props.dataItems
      // ).then(() => {
      //   this.setState({ disableExcel: false });
      // });

      // downloadExcel(
      //   `${SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRAVEL_FEE.key}TableData`,
      //   `${SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRAVEL_FEE.value}.xlsx`,
      //   'Data',
      //   this.props.displayColumnInfos,
      //   'THÔNG TIN CƯỚC VẬN CHUYỂN',
      //   this.props.dataItems
      // );
    } catch (error) {
      console.log(error);
    }
  };

  // exportExel = () => {
  //   downloadExcel(
  //     `${SCREEN_NAME.QUOTATION_DETAIL_LIST.key}TableData`,
  //     `Danh sách ${SCREEN_NAME.QUOTATION_DETAIL_LIST.value}.xlsx`,
  //     'Data',
  //     this.props.displayColumns,
  //     `Danh sách ${SCREEN_NAME.QUOTATION_DETAIL_LIST.value}`,
  //     this.props.dataItems
  //   );
  // };

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, QUOTATION_DETAIL_LIST_NOTIFICATION_TOAST);
  };

  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, QUOTATION_DETAIL_LIST_NOTIFICATION_TOAST);
  };

  onClickDownloadPdf = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Danh sách ${SCREEN_NAME.QUOTATION_DETAIL_LIST.value}_${moment().format("DD-MM-YYYY")}.pdf`,
      );
  };

  onClickPrintPdf = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake.createPdf(docDefinition).print();
  };

  handleOnChangePage = (page) => {
    this.onSearch(page);
  };
  renderButtonImage = (data) => {
    return data && data.length ? (
      <div className="button-receipt">
        <Button color="success" onClick={() => this.openLightBox(data)}>
          <i className="far fa-images"></i>
        </Button>
      </div>
    ) : null;
  };

  mapQuotationDetails = (quotationDetails, pagination) => {
    const quotationRequest = this.props.quotationRequest;
    const mappedQuotationDetails = quotationDetails?.map(
      (quotationDetail, quotationDetailIndex) => {
        const index =
          (pagination ? (pagination?.pageNo - 1) * pagination?.pageSize : 0) +
          quotationDetailIndex +
          1;
        const actions = this.renderActions(quotationDetail, "action");
        const Approval = this.renderActions(quotationDetail, "approval");
        const SparePart = quotationDetail?.SparePartInfo?.SparePartName;
        const QuantityOffer = formatNumberToReadableString(
          quotationDetail?.Quantity,
        );
        // const Quantity = quotationDetail?.ApprovalQuantity
        const dataFollowSupplier = mapDataFollowSupplier(
          quotationDetail?.ListSparePartComparisons,
          this.renderButtonImage,
        );
        const ApprovalQuantity = formatNumberToReadableString(
          quotationDetail.ApprovalQuantity,
        );
        const ApprovalUnitPrice = formatNumberToReadableString(
          quotationDetail.ApprovalUnitPrice,
        );
        const Unit = quotationDetail.Unit?.UnitName;
        const ApprovalDate = formmatDateToDDMMYYYYY(
          quotationDetail.ApprovalDate,
        );
        const ApprovalStatus = quotationDetail?.ApprovalStatus?.StatusName;
        const AsigneeName = quotationRequest?.Assignee?.DisplayName;
        const ImplementationDate = formmatDateToDDMMYYYYY(
          quotationDetail?.CreatedDate,
        );
        const mappedQuotationDetail = {
          ...quotationDetail,
          index,
          actions,
          SparePart,
          QuantityOffer,
          ...dataFollowSupplier,
          ApprovalQuantity,
          ApprovalUnitPrice,
          Unit,
          ApprovalDate,
          ApprovalStatus,
          AsigneeName,
          ImplementationDate,
          Approval,
        };
        return mappedQuotationDetail;
      },
    );
    return mappedQuotationDetails;
  };

  renderActions = (item, type) => {
    return (
      <QuotationDetailTableRowButton
        data={item}
        onClickOpenEditModal={this.onClickOpenFormModal}
        onClickOpenHistoryModal={this.onClickOpenHistoryModal}
        onClickDelete={this.onClickDelete}
        onClickOpenApprovalModal={this.onClickOpenApprovalModal}
        type={type}
        UserPosition={this.state.UserPosition}
        quotationRequest={this.props.quotationRequest}
        workGroups={this.props.workGroups}
      />
    );
  };

  viewFile = () => {
    viewFile(this.props.quotationDetails, this.props.dataItems);
  };

  mapTableDataDocWithWidthValue(tableValue, withCol = "auto") {
    if (isEmptyArray(tableValue)) return [];
    const tableValueMapping = [...tableValue];
    const results = tableValueMapping.map((el, i) => {
      const widths = el.table.widths;
      let widthsColumns = [];
      for (let j = 0; j < widths.length; j++) {
        let width = withCol;
        if (j === 0 || j === 3) {
          width = 20;
        } else if (j === 2) {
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
    // console.log('createDocDefinition');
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
      `${SCREEN_NAME.QUOTATION_DETAIL_LIST.key}TableData`,
      defaultStyles,
    );
    // const sparePart = this.props.quotation?.QuotationTemporatorySparePart?.reduce(
    //   (str, item, index) => str + (index !== 0 ? '\n' + item.SparePartName : item.SparePartName),
    //   ''
    // );
    const isShortTable =
      table && table[0] ? table[0]?.table?.widths?.length <= 14 : false;
    const isOneSupplier =
      table && table[0] ? table[0]?.table?.widths?.length <= 9 : false;
    const withColCustom = isOneSupplier ? "*" : "auto";
    // const ApprovalDate = this.props?.quotation?.ApproverDate
    //   ? moment(this.props.quotation.ApproverDate).format('HH:mm DD/MM/YYYY')
    //   : '';
    const date = new Date().getDate();
    const month = new Date().getMonth() + 1;
    const year = new Date().getFullYear();
    const quotationDetailsSofted = _.sortBy(
      this.props?.quotation?.QuotationDetails,
      function (el) {
        return new moment(el.ModifiedDate);
      },
    ).reverse();
    const quotationDetails = quotationDetailsSofted[0];
    const QuotationDetailApprovalDate = quotationDetails?.ApprovalDate
      ? moment(quotationDetails?.ApprovalDate).format("HH:mm DD/MM/YYYY")
      : "";
    const createDate = quotationDetails?.CreatedDate;
    const dateCreate = createDate ? new Date(createDate).getDate() : "";
    const monthCreate = createDate ? new Date(createDate).getMonth() + 1 : "";
    const yearCreate = createDate ? new Date(createDate).getFullYear() : "";
    const createDateTime = createDate
      ? moment(createDate).format("HH:mm DD/MM/YYYY")
      : "";
    // console.log('createDate', createDate);
    const RequestDate = this.props?.quotation?.RequestDate
      ? moment(this.props.quotation.RequestDate).format("DD/MM/YYYY")
      : "";
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: isShortTable ? "portrait" : "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        { text: `BÁO GIÁ`, style: "header" },
        {
          text: `Ngày ${dateCreate} tháng ${monthCreate} năm ${yearCreate}`,
          style: "author",
        },
        {
          margin: [20, 0, 0, 5],
          columns: [
            {
              width: "auto",
              text: "Mã số đề xuất: ",
              bold: true,
            },
            {
              width: "*",
              text: this.props?.quotation?.OrderCode || "",
            },
          ],
          columnGap: 10,
        },
        // {
        //   margin: [20, 0, 0, 5],
        //   columns: [
        //     {
        //       width: 'auto',
        //       text: 'Người yêu cầu: ',
        //       bold: true
        //     },
        //     {
        //       width: '*',
        //       text: this.props?.quotation?.Assigner?.FullName || ''
        //     }
        //   ],
        //   columnGap: 10
        // },
        // {
        //   margin: [20, 0, 0, 5],
        //   columns: [
        //     {
        //       width: 'auto',
        //       text: 'Ngày yêu cầu: ',
        //       bold: true
        //     },
        //     {
        //       width: '*',
        //       text: RequestDate
        //     }
        //   ],
        //   columnGap: 10
        // },
        // {
        //   margin: [20, 0, 0, 5],
        //   columns: [
        //     {
        //       width: 'auto',
        //       text: 'Ngày duyệt: ',
        //       bold: true
        //     },
        //     {
        //       width: '*',
        //       text: ApprovalDate
        //     }
        //   ],
        //   columnGap: 10
        // },
        // {
        //   margin: [20, 0, 0, 5],
        //   columns: [
        //     {
        //       width: 'auto',
        //       text: 'Người duyệt: ',
        //       bold: true
        //     },
        //     {
        //       width: '*',
        //       text: this.props?.quotation?.Approver?.FullName || ''
        //     }
        //   ],
        //   columnGap: 10
        // },
        // {
        //   margin: [20, 0, 0, 5],
        //   columns: [
        //     {
        //       width: 'auto',
        //       text: 'Người làm báo giá: ',
        //       bold: true
        //     },
        //     {
        //       width: '*',
        //       text: composeDriverName(this.props?.quotation?.Assignee) || ''
        //     }
        //   ],
        //   columnGap: 10
        // },
        // {
        //   margin: [20, 0, 0, 5],
        //   columns: [
        //     {
        //       width: 'auto',
        //       text: 'Vật tư: ',
        //       bold: true
        //     },
        //     {
        //       width: '*',
        //       text: sparePart
        //     }
        //   ],
        //   columnGap: 10
        // },
        // {
        //   margin: [20, 0, 0, 5],
        //   columns: [
        //     {
        //       width: 'auto',
        //       text: 'Nội dung: ',
        //       bold: true
        //     },
        //     {
        //       width: '*',
        //       text: this.props?.quotation?.Content || ''
        //     }
        //   ],
        //   columnGap: 10
        // },
        {
          margin: [20, 0, 0, 5],
          columns: [
            {
              width: "auto",
              text: "Mục đích: ",
              bold: true,
            },
            {
              width: "*",
              text: this.props?.quotation?.Note || "",
            },
          ],
          columnGap: 10,
        },
        {
          margin: [20, 0, 0, 15],
          text: "Đề xuất phê duyệt thu mua theo thông tin dưới đây:",
        },
        ...this.mapTableDataDocWithWidthValue(table, withColCustom),
        {
          margin: [0, 20, 0, 0],
          text: "",
        },
        {
          style: "author",
          alignment: "center",
          columns: [
            { text: "", style: "author" },
            { text: "", style: "author" },
            {
              text: `Ngày ${date} tháng ${month} năm ${year}`,
              style: "author",
            },
          ],
        },
        {
          margin: [0, 5, 0, 0],
          columns: [
            { text: "Người đề xuất", style: "author" },
            { text: "Người làm báo giá", style: "author" },
            { text: "Người phê duyệt", style: "author" },
          ],
        },
        {
          margin: [0, 5, 0, 0],
          alignment: "center",
          italics: true,
          columns: [
            { text: "(ký, họ tên)" },
            { text: "(ký, họ tên)" },
            { text: "(ký, họ tên)" },
          ],
        },
        {
          margin: [0, 80, 0, 0],
          alignment: "center",
          italics: true,
          columns: [
            { text: RequestDate },
            { text: createDateTime },
            { text: QuotationDetailApprovalDate },
          ],
        },
        {
          columns: [
            {
              text: this.props?.quotation?.Assigner?.FullName || "",
              style: "author",
            },
            {
              text: composeDriverName(this.props?.quotation?.Assignee) || "",
              style: "author",
            },
            {
              text: quotationDetails?.Approver?.FullName || "",
              style: "author",
            },
          ],
        },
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
    const NUMBER_FIELDS = ["Quantity"];
    NUMBER_FIELDS.forEach(
      (field) => (payload[field] = numberOf(values[field]) || 0),
    );
    const SELECT_FIELDS = [
      "EquipmentCategoryId",
      "SparePartId",
      "UnitId",
      "ApprovalStatusId",
    ];
    SELECT_FIELDS.forEach(
      (field) => (payload[field] = getValue(values[field])),
    );
    // payload.ApprovalStatusId = payload.ApprovalStatusId || WAITING_APPROVAL_STATUS;
    const DATE_FIELDS = [];
    DATE_FIELDS.forEach(
      (field) =>
        (payload[field] = payload[field]
          ? moment(values[field]).format("YYYY-MM-DD")
          : null),
    );
    const QUOTATION_NUMBER_FIELDS = ["TotalMoney", "UnitPrice", "Quantity"];
    const QUOTATION_SELECT_FIELDS = ["SupplierId", "PaymentMethod"];
    payload.SparePartComparisons.map((item) => {
      QUOTATION_NUMBER_FIELDS.forEach(
        (field) => (item[field] = numberOf(item[field])),
      );
    });
    payload.SparePartComparisons.map((item) => {
      QUOTATION_SELECT_FIELDS.forEach(
        (field) => (item[field] = getValue(item[field])),
      );
    });
    payload.SparePartComparisons.map((item, index) => {
      const RemainingOriginFiles = (item.Files || []).filter((item) => item.Id);
      const ListSparePartComparisons = payload.ListSparePartComparisons;
      const ImageSource =
        ListSparePartComparisons &&
        ListSparePartComparisons[index] &&
        ListSparePartComparisons[index].SparePartComparisonResource
          ? ListSparePartComparisons[index].SparePartComparisonResource
          : [];
      let DeleteFiles = _.differenceBy(ImageSource, RemainingOriginFiles, "Id");
      // find new files
      const Files = (item.Files || []).filter((item) => !item.Id);
      item.FilesInsert = Files;
      item.DeleteFiles = DeleteFiles;
      item.Quantity = numberOf(item.Quantity);
    });
    return payload;
  }

  // getSearchPayload() {
  //   const {
  //     searchFormData: { SearchValue  }
  //   } = this.props;
  //   const searchPayload = {
  //     value: SearchValue
  //   };
  //   return searchPayload;
  // }

  onSearch() {
    // const payload = this.getSearchPayload();
    const id = this.props?.QuotationId || this.props.match.params.id;
    this.setUrlParams(id);
    return this.props.fetchQuotationDetails(id);
  }

  setUrlParams(id) {
    const idParamUrl = this.props.match.params.id;
    const checkId = id !== idParamUrl;
    if (id != idParamUrl) {
      this.props.history.push(
        `/repair/purchasing-and-quotation-management/quotation-detail/${id}`,
      );
    }
  }

  // setDefaultUrlParams() {
  // set default search params
  // const search = this.props.location.search;
  // const { value = '', page = 1 } = qs.parse(search);
  // this.props.change(QUOTATION_DETAIL_SEARCH_FORM_NAME, 'SearchValue', value);

  // const promise = new Promise((resolve) => {
  //   setTimeout(() => this.onSearch(page).then((res) => resolve(res)), 1000);
  // });
  // return promise;
  // this.onSearch(1)
  // }

  openLightBox = (data) => {
    const preUrrl = import.meta.env.REACT_APP_HOST_URL + "/";
    const dataImagesGallery = (data || []).map((item) => {
      return {
        original: `${preUrrl + item.FileUrl}`,
        thumbnail: `${preUrrl + item.FileUrl}`,
        src: `${preUrrl + item.FileUrl}`,
        alt: item.FileName,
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

  onClickComplete = async () => {
    const values = this.props.quotation;
    values.QuotationStatus = COMPLETE_STATUS_ID;
    const payload = createFormPayloadQuotation(values, false);
    // find files deleted
    const RemainingOriginFiles = (payload.Files || []).filter(
      (item) => item.Id,
    );
    const DeleteFiles = [];
    payload.DeleteFiles.forEach((item) => DeleteFiles.push(item));
    // find new files
    payload.DeleteFiles = null;
    const Files = (payload.Files || []).filter(
      (item) => !item.Id || item.SparePartInfoId,
    );
    payload.Files = Files;

    const payloadFormData = await createFormDataPayloadQuotation(payload);
    // console.log(JSON.stringify(Object.fromEntries(payloadFormData)));
    if (DeleteFiles && DeleteFiles.length) {
      const apis = DeleteFiles.map((item) => {
        return this.props.actionDeleteFileQuotation(item.Id);
      });
      Promise.all(apis)
        .then(() => {
          this.props.updateQuotation(payloadFormData);
        })
        .then(() => {
          this.toastSuccess("Cập nhật dữ liệu thành công!");
        })
        .catch(() => {
          this.toastError("Cập nhật dữ liệu thất bại!");
        });
    } else {
      this.props
        .updateQuotation(payloadFormData)
        .then(() => {
          this.toastSuccess("Cập nhật dữ liệu thành công!");
        })
        .catch(() => {
          this.toastError("Cập nhật dữ liệu thất bại!");
        });
    }
  };
  //#endregion

  //#region render START
  render() {
    return (
      <QuotationDetailList
        {...this.state}
        onHandleOpenSetupDialogModal={this.onHandleOpenSetupDialogModal}
        onHandleCloseSetupDialogModal={this.onHandleCloseSetupDialogModal}
        onClickCloseHistoryModal={this.onClickCloseHistoryModal}
        onClickSearch={this.onClickSearch}
        onClickOpenFormModal={this.onClickOpenFormModal}
        onClickCloseFormModal={this.onClickCloseFormModal}
        onHandleSubmit={this.onHandleSubmit}
        exportExel={this.exportExel}
        onClickDownloadPdf={this.onClickDownloadPdf}
        handleOnChangePage={this.handleOnChangePage}
        mapQuotationDetails={this.mapQuotationDetails}
        onClickCloseApprovalFormModal={this.onClickCloseApprovalFormModal}
        viewFile={this.viewFile}
        openLightBox={this.openLightBox}
        closeBox={this.closeBox}
        onClickPrintPdf={this.onClickPrintPdf}
        onClickComplete={this.onClickComplete}
        quotationRequest={this.props.quotationRequest}
      />
    );
  }
  //#endregion
}

QuotationDetailListContainer.propTypes = {};

function mapStateToProps(state) {
  const searchFormData = retrieveFormValues(
    state,
    QUOTATION_DETAIL_SEARCH_FORM_NAME,
  );
  return {
    ...state.quotationDetailStore,
    settingDialogAlertMessage: state.setupDialogStore.alertMessage,
    searchFormData,
    dataItems: state.settingInfoStore.dataItems,
    columns: state.setupDialogStore.originalColumns,
    displayColumns: state.setupDialogStore.displayColumns,
    displayColumnInfos: state.setupDialogStore.displayColumnInfos,
    columnsRenderSettingDialog: state.setupDialogStore.columns,
    quotationRequest: state.quotationStore.quotationRequest,
    customSettings: settings,
    quotation: state.quotationStore.quotationRequest,
    authUser: state.authStore,
    workGroups: state.workGroupStore.workGroups,
  };
}

function mapDispatchToProps(dispatch) {
  const functionsMap = {
    getSettingInfoByGroupId,
    getQuotationByIdV2,
    setOpenSetupDialogModal,
    setCloseSetupDialogModal,
    setOpenQuotationDetailModal,
    setOpenHistoryModal,
    setCloseHistoryModal,
    setCloseQuotationDetailModal,
    fetchSetupDialogColumns,
    fetchQuotationDetails,
    createQuotationDetail,
    updateQuotationDetail,
    deleteQuotationDetail,
    change,
    setCloseQuotationDetailApprovalModal,
    setOpenQuotationDetailApprovalModal,
    setValueColumnsSetupDialog,
    getQuotationById,
    actionDeleteFileQuotationDetail,
    updateQuotation,
    actionDeleteFileQuotation,
    resetQuotationDetail,
    actionGetEmployeesByID,
    getWorkGroupByUser,
    exportExcel,
  };

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(QuotationDetailListContainer);
