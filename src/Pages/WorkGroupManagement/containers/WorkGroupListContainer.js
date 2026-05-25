// Import library
import React, { Component } from "react";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
// import action
import {
  createWorkGroup,
  deleteWorkGroup,
  fetchSetupDialogColumns,
  fetchWorkGroups,
  getSettingInfoByGroupId,
  setCloseSetupDialogModal,
  setCloseWorkGroupModal,
  setOpenSetupDialogModal,
  setOpenWorkGroupModal,
  updateWorkGroup,
} from "actions";
import { downloadExcel } from "commons/exportUtils";
import { numberOf } from "commons/MathUtils";
import { getValue } from "commons/SelectUtils";
import {
  createTableDocToPdfCustomer,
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
  WORK_GROUP_LIST_NOTIFICATION_TOAST,
  WorkGroupList,
  WorkGroupTableRowButton,
} from "Pages/WorkGroupManagement/components";
import { styleExportFile } from "Pages/WorkGroupManagement/styles/columRenderFile";
import { WORK_SETTING_SEARCH_FORM_NAME } from "Pages/WorkSettingManagement/constants";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { change } from "redux-form";
import { toastError, toastInfo } from "views/renderToast";

//#region local constant
pdfMake.vfs = pdfFonts;
//#endregion

class WorkGroupListContainer extends Component {
  //#region lifecycle START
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
    this.props.setOpenWorkGroupModal(item);
  };

  onClickCloseFormModal = () => {
    this.props.setCloseWorkGroupModal();
  };

  onHandleSubmit = (values) => {
    const payload = this.createFormPayload(values);
    let action = null;
    const isCreate = isNull(payload.Id);
    if (isCreate) {
      action = this.props.createWorkGroup(payload);
    } else {
      action = this.props.updateWorkGroup(payload);
    }
    action
      .then((res) => {
        this.onClickCloseFormModal();
        const pageNo = isCreate ? 1 : this.props.pagination.pageNo;
        this.onSearch(pageNo).then((res) => {});

        this.toastSuccess(this.props.formAlertMessage);
      })
      .catch((err) => {
        this.toastError(this.props.formAlertMessage);
      });
  };

  onClickDelete = (item) => {
    this.props.deleteWorkGroup(item.Id).then((res) => {
      let pageNo = this.props.pagination.pageNo;
      if (this.props.workGroups.length === 1 && pageNo !== 1) {
        pageNo--;
      }
      this.toastSuccess(this.props.alertMessage);
      this.onSearch(pageNo);
    });
  };

  exportExel = () => {
    downloadExcel(
      `${SCREEN_NAME.WORK_GROUP_LIST.key}TableData`,
      `Danh sách ${SCREEN_NAME.WORK_GROUP_LIST.value}.xlsx`,
      "Data",
      this.props.displayColumns,
      `Danh sách ${SCREEN_NAME.WORK_GROUP_LIST.value}`,
      this.props.dataItems,
    );
  };

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, WORK_GROUP_LIST_NOTIFICATION_TOAST);
  };

  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, WORK_GROUP_LIST_NOTIFICATION_TOAST);
  };

  onClickDownloadPdf = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Danh sách ${SCREEN_NAME.WORK_GROUP_LIST.value}_${moment().format("DD-MM-YYYY")}.pdf`,
      );
  };

  handleOnChangePage = (page) => {
    this.onSearch(page);
  };

  mapWorkGroups = (workGroups, pagination) => {
    const mappedWorkGroups =
      workGroups?.map((workGroup, workGroupIndex) => {
        const index =
          (pagination?.pageNo - 1) * pagination?.pageSize + workGroupIndex + 1;
        const actions = this.renderActions(workGroup);
        const mappedWorkGroup = {
          ...workGroup,
          STT: index,
          Name: (
            <Link
              to={{
                pathname: `/management/works`,
                search: `?workGroupId=${workGroup.Id}`,
                state: { workGroup },
              }}
            >
              {workGroup.Name}
            </Link>
          ),
          UserCount: (
            <>
              <Link
                to={{
                  pathname: `/management/workGroups/${workGroup.Id}/users`,
                  state: { workGroup },
                }}
              >
                {workGroup.NumberOfUserInWorkGroup === 0 ||
                isNull(workGroup.NumberOfUserInWorkGroup)
                  ? "Chưa có "
                  : workGroup.NumberOfUserInWorkGroup}{" "}
                người dùng
              </Link>
            </>
          ),
          actions,
        };
        return mappedWorkGroup;
      }) ?? [];
    return mappedWorkGroups;
  };

  renderActions = (item) => {
    return (
      <WorkGroupTableRowButton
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
      span: { bold: false, fontSize: 10 },
      PageType: { pageSize: "A3", pageOrientation: "landscape" },
    };
    const table = createTableDocToPdfCustomer(
      `${SCREEN_NAME.WORK_GROUP_LIST.key}TableData`,
      defaultStyle,
    );
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        {
          text: `THÔNG TIN ${SCREEN_NAME.WORK_GROUP_LIST.value.toUpperCase()}`,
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
    return this.props.fetchWorkGroups(payload, pageNo, pageSize);
  }

  //#endregion

  //#region render START
  render() {
    return (
      <WorkGroupList
        onHandleOpenSetupDialogModal={this.onHandleOpenSetupDialogModal}
        onHandleCloseSetupDialogModal={this.onHandleCloseSetupDialogModal}
        onClickSearch={this.onClickSearch}
        onClickOpenFormModal={this.onClickOpenFormModal}
        onClickCloseFormModal={this.onClickCloseFormModal}
        onHandleSubmit={this.onHandleSubmit}
        exportExel={this.exportExel}
        onClickDownloadPdf={this.onClickDownloadPdf}
        handleOnChangePage={this.handleOnChangePage}
        mapWorkGroups={this.mapWorkGroups}
      />
    );
  }
  //#endregion
}

WorkGroupListContainer.propTypes = {};

function mapStateToProps(state) {
  const searchFormData = retrieveFormValues(
    state,
    WORK_SETTING_SEARCH_FORM_NAME,
  );
  return {
    ...state.workGroupStore,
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
    setOpenWorkGroupModal,
    setCloseWorkGroupModal,
    fetchSetupDialogColumns,
    fetchWorkGroups,
    createWorkGroup,
    updateWorkGroup,
    deleteWorkGroup,
    change,
  };

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(mapStateToProps, mapDispatchToProps, null, {
  forwardRef: true,
})(WorkGroupListContainer);
