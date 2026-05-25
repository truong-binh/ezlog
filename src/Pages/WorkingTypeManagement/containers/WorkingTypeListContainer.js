// Import library
import React, { Component } from "react";
import { connect } from "react-redux";
// import action
import {
  createWorkingType,
  deleteWorkingType,
  fetchSetupDialogColumns,
  fetchWorkingTypes,
  getSettingInfoByGroupId,
  setCloseSetupDialogModal,
  setCloseWorkingTypeModal,
  setOpenSetupDialogModal,
  setOpenWorkingTypeModal,
  updateWorkingType,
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
  WORKING_TYPE_LIST_NOTIFICATION_TOAST,
  WorkingTypeList,
  WorkingTypeTableRowButton,
} from "Pages/WorkingTypeManagement/components";
import { styleExportFile } from "Pages/WorkingTypeManagement/styles/columRenderFile";
import { WORK_SETTING_SEARCH_FORM_NAME } from "Pages/WorkSettingManagement/constants";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { change } from "redux-form";
import { toastError, toastInfo } from "views/renderToast";

//#region local constant
pdfMake.vfs = pdfFonts;
import htmlToPdfMake from "html-to-pdfmake";
//#endregion

class WorkingTypeListContainer extends Component {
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
    this.props.setOpenWorkingTypeModal(item);
  };

  onClickCloseFormModal = () => {
    this.props.setCloseWorkingTypeModal();
  };

  onHandleSubmit = (values) => {
    const payload = this.createFormPayload(values);
    let action = null;
    const isCreate = isNull(payload.Id);
    if (isCreate) {
      action = this.props.createWorkingType(payload);
    } else {
      action = this.props.updateWorkingType(payload);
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
    this.props.deleteWorkingType(item.Id).then((res) => {
      let pageNo = this.props.pagination.pageNo;
      if (this.props.workingTypes.length === 1 && pageNo !== 1) {
        pageNo--;
      }
      this.toastSuccess(this.props.alertMessage);
      this.onSearch(pageNo);
    });
  };

  exportExel = () => {
    downloadExcel(
      `${SCREEN_NAME.WORKING_TYPE_LIST.key}TableData`,
      `Danh sách ${SCREEN_NAME.WORKING_TYPE_LIST.value}.xlsx`,
      "Data",
      this.props.displayColumns,
      `Danh sách ${SCREEN_NAME.WORKING_TYPE_LIST.value}`,
      this.props.dataItems,
    );
  };

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, WORKING_TYPE_LIST_NOTIFICATION_TOAST);
  };

  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, WORKING_TYPE_LIST_NOTIFICATION_TOAST);
  };

  onClickDownloadPdf = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Danh sách ${SCREEN_NAME.WORKING_TYPE_LIST.value}_${moment().format("DD-MM-YYYY")}.pdf`,
      );
  };

  handleOnChangePage = (page) => {
    this.onSearch(page);
  };

  mapWorkingTypes = (workingTypes, pagination) => {
    const mappedWorkingTypes = workingTypes.map(
      (workingType, workingTypeIndex) => {
        const index =
          (pagination?.pageNo - 1) * pagination?.pageSize +
          workingTypeIndex +
          1;
        const actions = this.renderActions(workingType);
        const mappedWorkingType = {
          ...workingType,
          STT: index,
          actions,
        };
        return mappedWorkingType;
      },
    );
    return mappedWorkingTypes;
  };

  renderActions = (item) => {
    return (
      <WorkingTypeTableRowButton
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
      document.getElementById(`${SCREEN_NAME.WORKING_TYPE_LIST.key}TableData`)
        .outerHTML,
      {
        tableAutoSize: true,
      },
    );
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        {
          text: `TH�NG TIN ${SCREEN_NAME.WORKING_TYPE_LIST.value.toUpperCase()}`,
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
    return this.props.fetchWorkingTypes(payload, pageNo, pageSize);
  }

  //#endregion

  //#region render START
  render() {
    return (
      <WorkingTypeList
        onHandleOpenSetupDialogModal={this.onHandleOpenSetupDialogModal}
        onHandleCloseSetupDialogModal={this.onHandleCloseSetupDialogModal}
        onClickSearch={this.onClickSearch}
        onClickOpenFormModal={this.onClickOpenFormModal}
        onClickCloseFormModal={this.onClickCloseFormModal}
        onHandleSubmit={this.onHandleSubmit}
        exportExel={this.exportExel}
        onClickDownloadPdf={this.onClickDownloadPdf}
        handleOnChangePage={this.handleOnChangePage}
        mapWorkingTypes={this.mapWorkingTypes}
      />
    );
  }
  //#endregion
}

WorkingTypeListContainer.propTypes = {};

function mapStateToProps(state) {
  const searchFormData = retrieveFormValues(
    state,
    WORK_SETTING_SEARCH_FORM_NAME,
  );
  return {
    ...state.workingTypeStore,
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
    setOpenWorkingTypeModal,
    setCloseWorkingTypeModal,
    fetchSetupDialogColumns,
    fetchWorkingTypes,
    createWorkingType,
    updateWorkingType,
    deleteWorkingType,
    change,
  };

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(mapStateToProps, mapDispatchToProps, null, {
  forwardRef: true,
})(WorkingTypeListContainer);
