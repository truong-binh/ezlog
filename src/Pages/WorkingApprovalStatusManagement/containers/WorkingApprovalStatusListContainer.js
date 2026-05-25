// Import library
import React, { Component } from "react";
import { connect } from "react-redux";
// import action
import {
  createWorkingApprovalStatus,
  deleteWorkingApprovalStatus,
  fetchSetupDialogColumns,
  fetchWorkingApprovalStatuses,
  getSettingInfoByGroupId,
  setCloseSetupDialogModal,
  setCloseWorkingApprovalStatusModal,
  setOpenSetupDialogModal,
  setOpenWorkingApprovalStatusModal,
  updateWorkingApprovalStatus,
} from "actions";
import { createPdfTableData, downloadExcel } from "commons/exportUtils";
import { numberOf } from "commons/MathUtils";
import { getValue } from "commons/SelectUtils";
import {
  dispatchFunctionMap,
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
  WORKING_APPROVAL_STATUS_LIST_NOTIFICATION_TOAST,
  WORKING_APPROVAL_STATUS_SEARCH_FORM_NAME,
  WorkingApprovalStatusList,
  WorkingApprovalStatusTableRowButton,
} from "Pages/WorkingApprovalStatusManagement/components";
import { styleExportFile } from "Pages/WorkingApprovalStatusManagement/styles/columRenderFile";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import qs from "query-string";
import { change } from "redux-form";
import { toastError, toastInfo } from "views/renderToast";

//#region local constant
pdfMake.vfs = pdfFonts;
import htmlToPdfMake from "html-to-pdfmake";
//#endregion

class WorkingApprovalStatusListContainer extends Component {
  //#region lifecycle START
  componentDidMount() {
    Promise.allSettled([
      this.props.getSettingInfoByGroupId(2),
      this.props.fetchSetupDialogColumns(
        SCREEN_NAME.WORKING_APPROVAL_STATUS_LIST.key,
      ),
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

  onClickSearch = () => {
    this.onSearch(1);
  };

  onClickOpenFormModal = (item = {}) => {
    this.props.setOpenWorkingApprovalStatusModal(item);
  };

  onClickCloseFormModal = () => {
    this.props.setCloseWorkingApprovalStatusModal();
  };

  onHandleSubmit = (values) => {
    const payload = this.createFormPayload(values);
    let action = null;
    const isCreate = isNull(payload.Id);
    if (isCreate) {
      action = this.props.createWorkingApprovalStatus(payload);
    } else {
      action = this.props.updateWorkingApprovalStatus(payload);
    }
    action
      .then((res) => {
        this.onClickCloseFormModal();
        if (isCreate) {
          const pageNo = isCreate ? 1 : this.props.pagination.pageNo;
          this.onSearch(pageNo);
        }

        this.toastSuccess(this.props.formAlertMessage);
      })
      .catch((err) => {
        this.toastError(this.props.formAlertMessage);
      });
  };

  onClickDelete = (item) => {
    this.props.deleteWorkingApprovalStatus(item.Id).then((res) => {
      let pageNo = this.props.pagination.pageNo;
      if (this.props.workingApprovalStatuses.length === 1 && pageNo !== 1) {
        pageNo--;
      }
      this.toastSuccess(this.props.alertMessage);
      this.onSearch(pageNo);
    });
  };

  exportExel = () => {
    downloadExcel(
      `${SCREEN_NAME.WORKING_APPROVAL_STATUS_LIST.key}TableData`,
      `Danh sách ${SCREEN_NAME.WORKING_APPROVAL_STATUS_LIST.value}.xlsx`,
      "Data",
      this.props.displayColumns,
      `Danh sách ${SCREEN_NAME.WORKING_APPROVAL_STATUS_LIST.value}`,
      this.props.dataItems,
    );
  };

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, WORKING_APPROVAL_STATUS_LIST_NOTIFICATION_TOAST);
  };

  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, WORKING_APPROVAL_STATUS_LIST_NOTIFICATION_TOAST);
  };

  onClickDownloadPdf = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Danh sách ${SCREEN_NAME.WORKING_APPROVAL_STATUS_LIST.value}_${moment().format("DD-MM-YYYY")}.pdf`,
      );
  };

  handleOnChangePage = (page) => {
    this.onSearch(page);
  };

  mapWorkingApprovalStatuses = (workingApprovalStatuses, pagination) => {
    const mappedWorkingApprovalStatuses = workingApprovalStatuses.map(
      (workingApprovalStatus, workingApprovalStatusIndex) => {
        const index =
          (pagination?.pageNo - 1) * pagination?.pageSize +
          workingApprovalStatusIndex +
          1;
        const actions = this.renderActions(workingApprovalStatus);
        const mappedWorkingApprovalStatus = {
          ...workingApprovalStatus,
          index,
          actions,
        };
        return mappedWorkingApprovalStatus;
      },
    );
    return mappedWorkingApprovalStatuses;
  };

  renderActions = (item) => {
    return (
      <WorkingApprovalStatusTableRowButton
        data={item}
        onClickOpenEditModal={this.onClickOpenFormModal}
        onClickDelete={this.onClickDelete}
      />
    );
  };

  createPdfColumnsDataSet(displayColumnsHierachy) {
    return displayColumnsHierachy.map((displayColumns) => {
      return displayColumns.map((column, index) => {
        const span = {};
        if (column.colSpan) {
          span.colSpan = column.colSpan;
        }
        if (column.rowSpan) {
          span.rowSpan = column.rowSpan;
        }
        return {
          text: column.label,
          alignment: "center",
          width: { wpx: column.Size },
          ...span,
        };
      });
    });
  }

  createPdfDataDataSet(displayColumnInfos, reports) {
    let data = [[]];
    const mapReport = null;
    if (reports && reports.length > 0) {
      const { pageNo, pageSize } = this.props.pagination;
      const exportReports = reports.map((report, index) => ({
        ...report,
        STT: (pageNo - 1) * pageSize + index + 1,
      }));
      data = createPdfTableData(displayColumnInfos, exportReports, mapReport);
    } else {
      data = [displayColumnInfos.map((column) => "")];
    }
    return data;
  }

  createDocDefinition() {
    let { dataItems } = this.props;
    const table = htmlToPdfMake(
      document.getElementById(
        `${SCREEN_NAME.WORKING_APPROVAL_STATUS_LIST.key}TableData`,
      ).outerHTML,
      { tableAutoSize: true },
    );
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        {
          text: `TH�NG TIN ${SCREEN_NAME.WORKING_APPROVAL_STATUS_LIST.value.toUpperCase()}`,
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

  createFormPayload(values) {
    const payload = { ...values };
    const NUMBER_FIELDS = [];
    NUMBER_FIELDS.forEach(
      (field) => (payload[field] = numberOf(values[field])),
    );
    const SELECT_FIELDS = [];
    SELECT_FIELDS.forEach(
      (field) => (payload[field] = getValue(values[field])),
    );

    return payload;
  }

  getSearchPayload() {
    const {
      searchFormData: { SearchValue },
    } = this.props;
    const searchPayload = {
      value: SearchValue,
    };
    return searchPayload;
  }

  onSearch(pageNo, pageSize = this.props.pagination.pageSize) {
    const payload = this.getSearchPayload();
    this.setUrlParams(payload, pageNo, pageSize);
    return this.props.fetchWorkingApprovalStatuses(payload, pageNo, pageSize);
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
    this.props.change(
      WORKING_APPROVAL_STATUS_SEARCH_FORM_NAME,
      "SearchValue",
      value,
    );

    const promise = new Promise((resolve) => {
      setTimeout(() => this.onSearch(page).then((res) => resolve(res)), 1000);
    });
    return promise;
  }

  //#endregion

  //#region render START
  render() {
    return (
      <WorkingApprovalStatusList
        onHandleOpenSetupDialogModal={this.onHandleOpenSetupDialogModal}
        onHandleCloseSetupDialogModal={this.onHandleCloseSetupDialogModal}
        onClickSearch={this.onClickSearch}
        onClickOpenFormModal={this.onClickOpenFormModal}
        onClickCloseFormModal={this.onClickCloseFormModal}
        onHandleSubmit={this.onHandleSubmit}
        exportExel={this.exportExel}
        onClickDownloadPdf={this.onClickDownloadPdf}
        handleOnChangePage={this.handleOnChangePage}
        mapWorkingApprovalStatuses={this.mapWorkingApprovalStatuses}
      />
    );
  }
  //#endregion
}

WorkingApprovalStatusListContainer.propTypes = {};

function mapStateToProps(state) {
  const searchFormData = retrieveFormValues(
    state,
    WORKING_APPROVAL_STATUS_SEARCH_FORM_NAME,
  );
  return {
    ...state.workingApprovalStatusStore,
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
    setOpenWorkingApprovalStatusModal,
    setCloseWorkingApprovalStatusModal,
    fetchSetupDialogColumns,
    fetchWorkingApprovalStatuses,
    createWorkingApprovalStatus,
    updateWorkingApprovalStatus,
    deleteWorkingApprovalStatus,
    change,
  };

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(WorkingApprovalStatusListContainer);
