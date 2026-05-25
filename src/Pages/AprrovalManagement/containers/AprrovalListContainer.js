// Import library
import React, {
  Component,
  // Fragment
} from "react";
import { connect } from "react-redux";
// import action
import {
  actionDeleteFileApproved,
  actionGetAllUnitType,
  createAprroval,
  deleteAprroval,
  exportExcel,
  fetchAllApprovalStatuses,
  fetchAprrovals,
  fetchAprrovalsAll,
  fetchSetupDialogColumns,
  getSettingInfoByGroupId,
  setCloseAprrovalModal,
  setCloseSetupDialogModal,
  setOpenAprrovalModal,
  setOpenSetupDialogModal,
  updateAprroval,
} from "actions";
import axios from "axios";
import { downloadExcel } from "commons/exportUtils";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { numberOf } from "commons/MathUtils";
import { getValue } from "commons/SelectUtils";
import {
  createTableDocToPdfCustomer,
  dispatchFunctionMap,
  formmatDateToDDMMYYYYY,
  isNull,
  renderHeaderReportPrint,
  retrieveFormValues,
} from "commons/utils";
import { SCREEN_NAME } from "const/common";
// Import custom utils
import { dataImg } from "file/logo-image";
import moment from "moment";
// Import custom components
import {
  APRROVAL_LIST_NOTIFICATION_TOAST,
  APRROVAL_SEARCH_FORM_NAME,
  AprrovalList,
  AprrovalTableRowButton,
} from "Pages/AprrovalManagement/components";
// import { decodeColumnsTree } from '../../../commons/columnTreeUtils';
import { styleExportFile } from "Pages/AprrovalManagement/styles/columRenderFile";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import qs from "query-string";
import { change } from "redux-form";
import { toastError, toastInfo } from "views/renderToast";

import ViewFileSparePartOderContainer from "./ViewFileSparePartOderContainer";

import "Pages/AprrovalManagement/styles/style.css";
// import { actionDeleteFile } from '../../../actions/repair/importSparePartManagement';

const pdfVfs =
  pdfFonts?.default?.pdfMake?.vfs ||
  pdfFonts?.pdfMake?.vfs ||
  window.pdfMake?.vfs;

if (pdfVfs) {
  pdfMake.vfs = pdfVfs;
}
const deleteProperties = [
  "ApprovedContent",
  "ImagePathFile",
  "SparePart",
  "CustomerInfo",
  "imageFiles",
];
class AprrovalListContainer extends Component {
  //#region lifecycle START
  constructor(props) {
    super(props);
    this.state = {
      activeTab: 2,
      disableExcel: false,
    };
  }
  componentDidMount() {
    Promise.allSettled([
      this.props.getSettingInfoByGroupId(2),
      this.props.fetchSetupDialogColumns(SCREEN_NAME.APRROVAL_LIST.key),
      this.props.fetchAllApprovalStatuses(),
      this.props.actionGetAllUnitType(),
      this.setDefaultUrlParams(),
    ]).catch((err) => {
      const { alertMessage, settingDialogAlertMessage } = this.props;
      this.toastError(alertMessage || settingDialogAlertMessage);
    });
  }
  //#endregion

  //#region logic START
  onHandleOpenSetupDialogModal = () => {
    this.props.setOpenSetupDialogModal();
  };

  onHandleCloseSetupDialogModal = () => {
    this.props.setCloseSetupDialogModal();
  };

  onClickSearch = async (values) => {
    await this.props.change(
      APRROVAL_SEARCH_FORM_NAME,
      "approvalStatus",
      values.ApprovedStatus ?? {},
    );
    await this.props.change(
      APRROVAL_SEARCH_FORM_NAME,
      "approvedContent",
      values.Subject ?? "",
    );
    await this.props.change(
      APRROVAL_SEARCH_FORM_NAME,
      "approvedCode",
      values.ApprovalCode,
    );
    this.onSearch(1);
  };

  onClickOpenFormModal = (item = {}, type) => {
    this.props.setOpenAprrovalModal(item, type);
  };

  onClickCloseFormModal = () => {
    this.props.setCloseAprrovalModal();
    let pageNo = this.props.pagination.pageNo;
    this.onSearch(pageNo);
  };
  getFilesDeleted = (OriginArray = [], NewArray = []) => {
    if (!Array.isArray(OriginArray)) return [];
    let DeleteFiles = [];
    OriginArray.forEach((item) => {
      const isExit = NewArray.some((item2) => item2.FileId === item.FileId);
      if (!isExit) {
        DeleteFiles.push(item);
      }
    });
    return DeleteFiles;
  };
  onHandleSubmit = async (values) => {
    const payload = values;
    const RemainingOriginFiles = (values.imageFiles || []).filter(
      (item) => item.FileId,
    );
    let DeleteFiles = this.getFilesDeleted(
      values.ApprovedContent,
      RemainingOriginFiles,
    );
    // find new files
    const Files = (payload.imageFiles || []).filter((item) => !item.FileId);
    payload.Files = Files;
    const Id = payload.Id;
    // delete properties
    deleteProperties.forEach((field) => delete payload[field]);
    //convert to formdata

    const payloadFormData = await this.createFormPayload(payload);
    let action = null;
    const isCreate = isNull(values.Id);
    if (isCreate) {
      action = this.props.createAprroval(payloadFormData);
    } else if (DeleteFiles && DeleteFiles.length) {
      const apis = DeleteFiles.map((item) => {
        return this.props.actionDeleteFileApproved(Id, item.FileId);
      });
      action = Promise.all(apis).then(() => {
        this.props.updateAprroval(payloadFormData);
      });
    } else {
      action = this.props.updateAprroval(payloadFormData);
    }
    action
      .then((res) => {
        this.onClickCloseFormModal();
        this.onSearch(1);
        this.toastSuccess(this.props.formAlertMessage);
      })
      .catch((err) => {
        this.toastError(this.props.formAlertMessage);
      });
  };

  onClickDelete = (item) => {
    this.props
      .deleteAprroval(item.Id)
      .then((res) => {
        let pageNo = this.props.pagination.pageNo;
        if (this.props.aprrovals.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        this.toastSuccess(this.props.alertMessage);
        this.onSearch(pageNo);
      })
      .catch(() => {
        this.toastError(this.props.alertMessage);
      });
  };

  // exportExel = () => {
  //   downloadExcel(
  //     `${SCREEN_NAME.APRROVAL_LIST.key}TableData`,
  //     `Danh sách ${SCREEN_NAME.APRROVAL_LIST.value}.xlsx`,
  //     'Data',
  //     this.props.displayColumns,
  //     `Danh sách ${SCREEN_NAME.APRROVAL_LIST.value}`,
  //     this.props.dataItems
  //   );
  // };

  exportExel = async (activeTab) => {
    try {
      this.setState({ disableExcel: true });

      const payload = this.getSearchPayload(activeTab);
      const page = 1;
      const pageSize = 500;
      const params = { ...payload, page, pageSize };
      const resultAll = await GetAllDataDowload(
        params,
        this.props?.fetchAprrovalsAll,
      );
      this.props.exportExcel({
        data: this.mapAprrovals(resultAll),
        displayColumnInfos: this.props.displayColumns,
        sheetName: `Danh sách ${SCREEN_NAME.APRROVAL_LIST.value}`,
        title: `Danh sách ${SCREEN_NAME.APRROVAL_LIST.value}`,
        companyInfo: this.props.dataItems,
        // formulas: aggregations
      });
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
    }
  };

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, APRROVAL_LIST_NOTIFICATION_TOAST);
  };

  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, APRROVAL_LIST_NOTIFICATION_TOAST);
  };

  onClickDownloadPdf = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Danh sách ${SCREEN_NAME.APRROVAL_LIST.value}_${moment().format("DD-MM-YYYY")}.pdf`,
      );
  };

  handleOnChangePage = (page) => {
    this.onSearch(page);
  };

  mapAprrovals = (aprrovals, pagination) => {
    const baseUrl = import.meta.env.REACT_APP_HOST_URL;
    const mappedAprrovals = aprrovals.map((aprroval, aprrovalIndex) => {
      const STT =
        (pagination ? (pagination?.pageNo - 1) * pagination?.pageSize : 0) +
        aprrovalIndex +
        1;
      // const actions = this.renderActions(aprroval);
      const mappedAprroval = {
        ...aprroval,
        STT,
        CustomerName: aprroval?.CustomerInfo?.CustomerName,
        Consignment: aprroval?.Consignment?.ConsignmentCode,
        Plateno: aprroval?.TractorTrailerInfo
          ? (aprroval.TractorTrailerInfo.PrePlateNo
              ? aprroval.TractorTrailerInfo.PrePlateNo + "-"
              : "") + aprroval.TractorTrailerInfo.PlateNo
          : null,
        Requester: aprroval?.Requester?.DisplayName,
        RequestDate: aprroval?.RequestDate
          ? formmatDateToDDMMYYYYY(aprroval.RequestDate)
          : null,
        ApprovedDeadline: aprroval?.ApprovedDeadline
          ? formmatDateToDDMMYYYYY(aprroval.ApprovedDeadline)
          : null,
        Approver: aprroval?.Approver?.DisplayName,
        ApprovedDate: aprroval?.ApprovedDate
          ? formmatDateToDDMMYYYYY(aprroval.ApprovedDate)
          : null,
        ApprovedStatus: aprroval?.ApprovedStatus?.Name,
        // CustomerInfo : aprroval
        action: this.renderActions(aprroval),
        ApprovalCode: aprroval.Code,
        Attachments: (
          <React.Fragment>
            {aprroval?.ApprovedContent &&
            Array.isArray(aprroval.ApprovedContent) &&
            aprroval.ApprovedContent.length
              ? aprroval.ApprovedContent.map((file) => (
                  <a
                    key={file.FileId}
                    href={`${baseUrl}/${file.Url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-limit-two-line"
                  >{`${file.FileId}`}</a>
                ))
              : null}
          </React.Fragment>
        ),
      };
      return mappedAprroval;
    });
    return mappedAprrovals;
  };

  renderActions = (item) => {
    return (
      <AprrovalTableRowButton
        data={item}
        onClickOpenEditModal={this.onClickOpenFormModal}
        onClickDelete={this.onClickDelete}
      />
    );
  };
  renderViewFile = (aprroval) => {
    return (
      <>
        <ViewFileSparePartOderContainer aprroval={aprroval} />
      </>
    );
  };

  createDocDefinition() {
    let { dataItems } = this.props;
    const defaultStyle = {
      th: {
        bold: true,
        fillColor: "#EEEEEE",
        color: "black",
        background: "#EEEEEE",
      },
      table: { fontSize: 10 },
      PageType: { pageSize: "A3", pageOrientation: "landscape" },
      span: { bold: false, fontSize: 10 },
    };
    const table = createTableDocToPdfCustomer(
      `${SCREEN_NAME.APRROVAL_LIST.key}TableData`,
      defaultStyle,
    );
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        {
          text: `THÔNG TIN ${SCREEN_NAME.APRROVAL_LIST.value.toUpperCase()}`,
          style: "header",
        },
        ...table,
        {
          text: ".........., ngày ..... thông ..... năm 20.....",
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
  toFormData = async (obj, form, namespace) => {
    let fd = form || new FormData();
    let formKey;

    for (let property in obj) {
      // eslint-disable-next-line no-prototype-builtins
      if (obj.hasOwnProperty(property) && obj[property]) {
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
      if (field !== "Files" && payload[field] !== null) {
        data[field] = payload[field];
        // formData.append(field, payload[field]);
      }
    });

    formData = await this.toFormData(data);
    // console.log('createFormDataPayloadData', JSON.stringify(Object.fromEntries(formData)))
    if (values.Files) {
      const fileBlobs = await Promise.all(
        values.Files.map((file) =>
          axios
            .get(file.preview, { responseType: "blob" })
            .then((response) => ({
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
  createFormPayload = async (values) => {
    const payload = { ...values };
    const NUMBER_FIELDS = [];
    NUMBER_FIELDS.forEach(
      (field) => (payload[field] = numberOf(values[field])),
    );
    const SELECT_FIELDS = [
      "CustomerId",
      "ConsignmentId",
      "TractorTrailerInfoId",
      "RequesterId",
      "ApproverId",
      "ApprovedStatusId",
      "NextApproverId",
    ];
    SELECT_FIELDS.forEach(
      (field) => (payload[field] = getValue(values[field])),
    );
    const TIME_FIELDS = ["ApprovedDeadline", "RequestDate", "ApprovedDate"];
    TIME_FIELDS.forEach(
      (field) =>
        (payload[field] = values[field]
          ? moment(values[field]).format("YYYY-MM-DDT00:00:00")
          : null),
    );
    const payloadFormData = await this.createFormDataPayload(payload);
    // const payloadFormData = payload
    return payloadFormData;
  };

  getSearchPayload(activeTab) {
    const {
      searchFormData: {
        approvedContent,
        approvedCode,
        monthYear,
        approvalStatus,
      },
    } = this.props;
    const fromDate = moment(monthYear).startOf("month").format("YYYY-MM-DD");
    const endDate = moment(monthYear).endOf("month").format("YYYY-MM-DD");
    const searchPayload = {
      fromDate,
      endDate,
      approvedStatus: getValue(approvalStatus),
      // value: SearchValue,
      requestType: activeTab || this.state.activeTab,
      approvedCode: approvedCode ?? "",
      approvedContent: approvedContent ?? "",
    };
    return searchPayload;
  }

  onSearch(pageNo, pageSize = this.props.pagination.pageSize, activeTab) {
    const payload = this.getSearchPayload(activeTab);
    this.setUrlParams(payload, pageNo, pageSize);
    return this.props.fetchAprrovals(payload, pageNo, pageSize);
  }

  setUrlParams(payload, pageNo, pageSize) {
    const pathname = this.props.location.pathname;
    this.props.history.push({
      pathname: pathname,
      search:
        "?" +
        new URLSearchParams({ ...payload, page: pageNo, pageSize }).toString(),
    });
  }

  setDefaultUrlParams() {
    // set default search params
    const search = this.props.location.search;
    const { value = "", page = 1 } = qs.parse(search);
    this.props.change(APRROVAL_SEARCH_FORM_NAME, "SearchValue", value);

    const promise = new Promise((resolve) => {
      setTimeout(() => this.onSearch(page).then((res) => resolve(res)), 1000);
    });
    return promise;
  }

  changeActiveTab = (value) => {
    this.setState({ activeTab: value });
    this.onSearch(1, this.props.pagination.pageSize, value);
  };

  //#endregion

  //#region render START
  render() {
    return (
      <AprrovalList
        {...this.state}
        onHandleOpenSetupDialogModal={this.onHandleOpenSetupDialogModal}
        onHandleCloseSetupDialogModal={this.onHandleCloseSetupDialogModal}
        onClickSearch={this.onClickSearch}
        onClickOpenFormModal={this.onClickOpenFormModal}
        onClickCloseFormModal={this.onClickCloseFormModal}
        onHandleSubmit={this.onHandleSubmit}
        exportExel={this.exportExel}
        onClickDownloadPdf={this.onClickDownloadPdf}
        handleOnChangePage={this.handleOnChangePage}
        mapAprrovals={this.mapAprrovals}
        changeActiveTab={this.changeActiveTab}
        activeTab={this.state.activeTab}
      />
    );
  }
  //#endregion
}

AprrovalListContainer.propTypes = {};

function mapStateToProps(state) {
  const searchFormData = retrieveFormValues(state, APRROVAL_SEARCH_FORM_NAME);
  return {
    ...state.aprrovalStore,
    settingDialogAlertMessage: state.setupDialogStore.alertMessage,
    searchFormData,
    dataItems: state.settingInfoStore.dataItems,
    columns: state.setupDialogStore.columns,
    displayColumns: state.setupDialogStore.displayColumns,
    displayColumnInfos: state.setupDialogStore.displayColumnInfos,
  };
}

function mapDispatchToProps(dispatch) {
  const functionsMap = {
    getSettingInfoByGroupId,
    exportExcel,
    setOpenSetupDialogModal,
    setCloseSetupDialogModal,
    setOpenAprrovalModal,
    setCloseAprrovalModal,
    fetchSetupDialogColumns,
    fetchAprrovals,
    fetchAprrovalsAll,
    createAprroval,
    updateAprroval,
    deleteAprroval,
    change,
    fetchAllApprovalStatuses,
    actionGetAllUnitType,
    actionDeleteFileApproved,
  };

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(AprrovalListContainer);
