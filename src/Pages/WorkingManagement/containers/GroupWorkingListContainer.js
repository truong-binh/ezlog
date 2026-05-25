// Import library
import React, { Component } from "react";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
// import action
import {
  createWorking,
  deleteWorking,
  fetchSetupDialogColumns,
  fetchWorkingsByGroupId,
  getSettingInfoByGroupId,
  setCloseSetupDialogModal,
  setCloseWorkingModal,
  setListActiveTab,
  setOpenSetupDialogModal,
  setOpenWorkingModal,
  updateWorking,
} from "actions";
import axios from "axios";
import { downloadExcel } from "commons/exportUtils";
import { numberOf } from "commons/MathUtils";
import {
  NOTIFICATION_WS_URLS,
  pushNotification,
} from "commons/notificationConfigUtils";
import { getValue } from "commons/SelectUtils";
import {
  createTableDocToPdfCustomer,
  dispatchFunctionMap,
  formmatDateToDDMMYYYYY,
  isNull,
  renderHeaderReportPrint,
  retrieveFormValues,
} from "commons/utils";
import { SCREEN_NAME, WORKING_TYPE_IDS } from "const/common";
// Import custom utils
import { dataImg } from "file/logo-image";
import moment from "moment";
// Import custom components
import {
  WORKING_LIST_NOTIFICATION_TOAST,
  WORKING_SEARCH_FORM_NAME,
  WorkingList,
  WorkingTableRowButton,
} from "Pages/WorkingManagement/components";
import { styleExportFile } from "Pages/WorkingManagement/styles/columRenderFile";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import qs from "query-string";
import { change } from "redux-form";
import { toastError, toastInfo } from "views/renderToast";

//#region local constant
pdfMake.vfs = pdfFonts;
import htmlToPdfMake from "html-to-pdfmake";
const NUMBER_FIELDS = ["EstimatedTime", "SpentHour"];
const SELECT_FIELDS = [
  "WorkingTypeId",
  "WorkingStatusId",
  "WorkingPriorityId",
  "AssigneeId",
  "WorkingApprovalStatusId",
  "ApproverId",
  "Done",
  "ParentId",
];
const ALL_FIELDS = [
  "Id",
  "Subject",
  "WorkingTypeId",
  "ParentId",
  "Description",
  "WorkingStatusId",
  "WorkingPriorityId",
  "StartDate",
  "DueDate",
  "EstimatedTime",
  "AssigneeId",
  "Done",
  "CompleteDate",
  "SpentHour",
  "WorkingApprovalStatusId",
  "ApproverId",
  "ApprovalDate",
  "Comment",
  "WorkGroupId",
];
//#endregion

class GroupWorkingListContainer extends Component {
  //#region lifecycle START
  constructor(props) {
    super(props);
    this.state = { activeTab: 0 };
  }
  componentDidMount() {
    Promise.allSettled([
      this.props.getSettingInfoByGroupId(2),
      this.props.fetchSetupDialogColumns(SCREEN_NAME.WORKING_LIST.key),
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

  onClickSearch = (searchValues) => {
    this.onSearch(searchValues);
  };

  onClickOpenFormModal = (item = {}) => {
    this.props.setOpenWorkingModal(item);
  };

  onClickCloseFormModal = () => {
    this.props.setCloseWorkingModal();
  };

  pushNotificationForRequest = (payload) => {
    const { WorkingTypeId, WorkingStatusInfo, WorkingStatusId, Subject } =
      payload;
    const isRequestType = WorkingTypeId === WORKING_TYPE_IDS.REPAIR;
    if (isRequestType) {
      const isChangeStatusId =
        WorkingStatusInfo?.Id !== getValue(WorkingStatusId);
      if (
        WorkingStatusInfo?.Id &&
        getValue(WorkingStatusId) &&
        isChangeStatusId
      ) {
        const content = Subject + " - " + WorkingStatusId?.label ?? "";
        const body = {
          title: "Cập nhật trạng thái đề xuất",
          message: content,
          data: {},
          send_user_ids: [payload?.Assignee?.EmployeeInfoId],
        };
        pushNotification(body, NOTIFICATION_WS_URLS.SEND_TO_USER);
      }
    }
  };

  onHandleSubmit = async (values) => {
    const payload = await this.createFormPayload(values);
    let action = null;
    const isCreate = isNull(values.Id);
    if (isCreate) {
      action = this.props.createWorking(payload);
    } else {
      action = this.props.updateWorking(payload);
      this.pushNotificationForRequest(values);
    }
    action
      .then((res) => {
        this.onClickCloseFormModal();
        if (isCreate) {
          this.onSearch();
        }

        this.toastSuccess(this.props.formAlertMessage);
      })
      .catch((err) => {
        this.toastError(this.props.formAlertMessage);
      });
  };

  onClickDelete = (item) => {
    this.props.deleteWorking(item.Id).then((res) => {
      this.toastSuccess(this.props.alertMessage);
      this.onSearch();
    });
  };

  exportExel = () => {
    downloadExcel(
      `${SCREEN_NAME.WORKING_LIST.key}TableData`,
      `Danh sách ${SCREEN_NAME.WORKING_LIST.value}.xlsx`,
      "Data",
      this.props.displayColumns,
      `Danh sách ${SCREEN_NAME.WORKING_LIST.value}`,
      this.props.dataItems,
    );
  };

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, WORKING_LIST_NOTIFICATION_TOAST);
  };

  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, WORKING_LIST_NOTIFICATION_TOAST);
  };

  onClickDownloadPdf = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Danh sách ${SCREEN_NAME.WORKING_LIST.value}_${moment().format("DD-MM-YYYY")}.pdf`,
      );
  };

  mapWorkings = (workings) => {
    const mappedWorkings = workings.map((working, workingIndex) => {
      const index = workingIndex + 1;
      const actions = this.renderActions(working);
      const mappedWorking = {
        ...working,
        STT: index,
        Subject: (
          <Link
            to={{
              pathname: `${this.props.location.pathname.replace(/\/$/g, "")}/${working.Id}`,
              state: { working },
            }}
          >
            {working.Subject}
          </Link>
        ),
        workingTypeTxt: working.WorkingTypeInfo?.Name ?? null,
        workingStatusTxt: working.WorkingStatusInfo?.Name ?? null,
        workingPriorityTxt: working.WorkingPriorityInfo?.Name ?? null,
        startDateTxt: formmatDateToDDMMYYYYY(working.StartDate) ?? null,
        dueDateTxt: formmatDateToDDMMYYYYY(working.DueDate),
        completeDateTxt: formmatDateToDDMMYYYYY(working.CompleteDate),
        assigneeTxt: working.Assignee?.UserName,
        workingApprovalStatusTxt:
          working.WorkingApprovalStatusInfo?.Name ?? null,
        approvalDateTxt: formmatDateToDDMMYYYYY(working.ApprovalDate),
        approverTxt: working.Approver?.UserName,
        actions,
      };
      return mappedWorking;
    });
    return mappedWorkings;
  };

  renderActions = (item) => {
    return (
      <WorkingTableRowButton
        {...this.props}
        data={item}
        onClickOpenEditModal={this.onClickOpenFormModal}
        onClickDelete={this.onClickDelete}
      />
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
      span: { bold: false, fontSize: 10, color: "black" },
      a: "",
      PageType: { pageSize: "A3", pageOrientation: "landscape" },
    };
    const table = createTableDocToPdfCustomer(
      `${SCREEN_NAME.WORKING_LIST.key}TableData`,
      defaultStyle,
    );
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        {
          text: `TH�NG TIN ${SCREEN_NAME.WORKING_LIST.value.toUpperCase()}`,
          style: "header",
        },
        ...table,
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

  createFormPayload = async (values) => {
    const { groupId } = this.props.match.params;
    const payload = { ...values, WorkGroupId: groupId };
    await NUMBER_FIELDS.forEach(
      (field) => (payload[field] = numberOf(values[field])),
    );
    await SELECT_FIELDS.forEach(
      (field) => (payload[field] = getValue(values[field])),
    );
    const formData = new FormData();
    await ALL_FIELDS.forEach((field) => {
      if (payload[field]) {
        formData.append(field, payload[field]);
      }
    });
    if (payload.files) {
      const fileBlobs = await Promise.all(
        payload.files.map((file, index) =>
          axios
            .get(file.preview, { responseType: "blob" })
            .then((response) => ({
              field: `files`,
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

  getSearchPayload(formData) {
    const searchFormData = formData ?? this.props.searchFormData;
    const {
      DateRange: { startDate, endDate },
      status,
    } = searchFormData;
    const searchPayload = {
      fromDate: startDate?.format("YYYY-MM-DD") ?? undefined,
      toDate: endDate?.format("YYYY-MM-DD") ?? undefined,
      status: status ? getValue(status) : undefined,
    };
    return searchPayload;
  }

  onSearch(searchFormData = this.props.searchFormData) {
    const payload = this.getSearchPayload(searchFormData);
    this.setUrlParams({ ...payload, tabId: this.state.activeTab });
    const { groupId } = this.props.match.params;
    return this.props.fetchWorkingsByGroupId(groupId, payload);
  }

  setUrlParams(payload) {
    const pathname = this.props.location.pathname;
    const urlPayload = {};
    Object.keys(payload).forEach((field) => {
      if (!isNull(payload[field])) {
        urlPayload[field] = payload[field];
      }
    });
    this.props.history.push({
      pathname: pathname,
      search: "?" + new URLSearchParams(urlPayload).toString(),
    });
  }

  setDefaultUrlParams() {
    // set default search params
    const search = this.props.location.search;
    const now = moment();
    const startDayOfMonth = now.startOf("month").format("YYYY-MM-DD");
    const endDayOfMonth = now.endOf("month").format("YYYY-MM-DD");
    const {
      fromDate = startDayOfMonth,
      toDate = endDayOfMonth,
      status,
      tabId = 0,
    } = qs.parse(search);
    const SearchData = {
      DateRange: {
        startDate: moment(fromDate),
        endDate: moment(toDate),
      },
      status,
    };
    Object.keys(SearchData).forEach((field) => {
      if (SearchData[field]) {
        this.props.change(WORKING_SEARCH_FORM_NAME, field, SearchData[field]);
      }
    });
    this.setActiveTab(parseInt(tabId));

    this.onSearch(SearchData);
  }

  onTaskAdd = (id, item) => {
    console.log("on Task Add");
    const task = { ParentId: id };
    this.onClickOpenFormModal(task);
  };

  setActiveTab = (activeTab) => {
    this.props.setListActiveTab(activeTab);
    const newUrlParams = {
      ...qs.parse(this.props.location.search),
      tabId: activeTab,
    };
    this.setUrlParams(newUrlParams);
  };

  //#endregion

  //#region render START
  render() {
    return (
      <WorkingList
        onHandleOpenSetupDialogModal={this.onHandleOpenSetupDialogModal}
        onHandleCloseSetupDialogModal={this.onHandleCloseSetupDialogModal}
        onClickSearch={this.onClickSearch}
        onClickOpenFormModal={this.onClickOpenFormModal}
        onClickCloseFormModal={this.onClickCloseFormModal}
        onHandleSubmit={this.onHandleSubmit}
        exportExel={this.exportExel}
        onClickDownloadPdf={this.onClickDownloadPdf}
        mapWorkings={this.mapWorkings}
        onTaskAdd={this.onTaskAdd}
        setActiveTab={this.setActiveTab}
        activeTab={this.props.activeTab}
      />
    );
  }
  //#endregion
}

GroupWorkingListContainer.propTypes = {};

function mapStateToProps(state) {
  const searchFormData = retrieveFormValues(state, WORKING_SEARCH_FORM_NAME);
  return {
    ...state.workingStore,
    activeTab: state.workingStore.listActiveTab,
    settingDialogAlertMessage: state.setupDialogStore.alertMessage,
    searchFormData,
    dataItems: state.settingInfoStore.dataItems,
  };
}

function mapDispatchToProps(dispatch) {
  const functionsMap = {
    getSettingInfoByGroupId,

    setOpenSetupDialogModal,
    setCloseSetupDialogModal,
    setOpenWorkingModal,
    setCloseWorkingModal,
    setListActiveTab,
    fetchSetupDialogColumns,
    fetchWorkingsByGroupId,
    createWorking,
    updateWorking,
    deleteWorking,
    change,
  };

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(GroupWorkingListContainer);
