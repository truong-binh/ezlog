import React, { Component } from "react";
import { connect } from "react-redux";
// import action
import {
  fetchSetupDialogColumns,
  // list
  fetchWorkGroups,
  fetchWorkingPriorities,
  fetchWorkingTypes,
  getSettingInfoByGroupId,
  setActiveTab,
  setCloseSetupDialogModal,
  setOpenSetupDialogModal,
  // modal
  setOpenWorkGroupModal,
  setOpenWorkingPriorityModal,
  setOpenWorkingTypeModal,
} from "actions";
import { downloadExcel } from "commons/exportUtils";
import {
  createTableDocToPdfCustomer,
  dispatchFunctionMap,
  renderHeaderReportPrint,
  retrieveFormValues,
} from "commons/utils";
import { SCREEN_NAME } from "const/common";
import { dataImg } from "file/logo-image";
import moment from "moment";
import { styleExportFile } from "Pages/WorkGroupManagement/styles/columRenderFile";
import WorkSeting from "Pages/WorkSettingManagement/components/WorkSetting";
// components
import { WORK_SETTING_SEARCH_FORM_NAME } from "Pages/WorkSettingManagement/constants";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";

//#region constant
pdfMake.vfs = pdfFonts;
import htmlToPdfMake from "html-to-pdfmake";
const WorkPriority = React.lazy(
  () =>
    import("../../WorkingPriorityManagement/containers/WorkingPriorityListContainer"),
);
const WorkType = React.lazy(
  () =>
    import("../../WorkingTypeManagement/containers/WorkingTypeListContainer"),
);
const WorkGroup = React.lazy(
  () => import("../../WorkGroupManagement/containers/WorkGroupListContainer"),
);
export const TAB_INFOS = [
  {
    name: "Nhóm",
    component: WorkGroup,
    screenName: SCREEN_NAME.WORK_GROUP_LIST.key,
    actionModalName: "setOpenWorkGroupModal",
    actionFetchListName: "fetchWorkGroups",
    paginationName: "workGroupPagination",
    title: SCREEN_NAME.WORK_GROUP_LIST.value,
  },
  {
    name: "Loại công việc",
    component: WorkType,
    screenName: SCREEN_NAME.WORKING_TYPE_LIST.key,
    actionModalName: "setOpenWorkingTypeModal",
    actionFetchListName: "fetchWorkingTypes",
    paginationName: "workingTypePagination",
    title: SCREEN_NAME.WORKING_TYPE_LIST.value,
  },
  {
    name: "Độ ưu tiên",
    component: WorkPriority,
    screenName: SCREEN_NAME.WORKING_PRIORITY_LIST.key,
    actionModalName: "setOpenWorkingPriorityModal",
    actionFetchListName: "fetchWorkingPriorities",
    paginationName: "workingPriorityPagination",
    title: SCREEN_NAME.WORKING_PRIORITY_LIST.value,
  },
];

//#endregion

class WorkSettingContainer extends Component {
  constructor(props) {
    super(props);
    this.state = {
      disableExcel: false,
    };
  }

  //#region lifecycle START
  componentDidMount() {
    const { searchFormData } = this.props;
    const searchPayload = { value: searchFormData.SearchValue };
    Promise.all([
      this.props.getSettingInfoByGroupId(2),
      this.props.fetchSetupDialogColumns(
        TAB_INFOS[this.props.activeTab].screenName,
      ),
      this.props[TAB_INFOS[this.props.activeTab].actionFetchListName].call(
        this,
        searchPayload,
        1,
        this.props[TAB_INFOS[this.props.activeTab].paginationName].pageSize,
      ),
    ]);

    // this.setDefaultUrlParams()
  }
  //#endregion lifecycle END

  //#region logic START
  exportExel = async () => {
    downloadExcel(
      `${TAB_INFOS[this.props.activeTab].screenName}TableData`,
      `Danh sách ${TAB_INFOS[this.props.activeTab].title}.xlsx`,
      "Data",
      this.props.displayColumns,
      `Danh sách ${TAB_INFOS[this.props.activeTab].title}`,
      this.props.dataItems,
    );
  };
  createDocDefinition() {
    let { dataItems } = this.props;
    const defaultStyles = {
      PageType: { pageSize: "A4", pageOrientation: "landscape" },
      th: {
        bold: true,
        fillColor: "#EEEEEE",
        color: "black",
        background: "#EEEEEE",
      },
      table: { fontSize: 10 },
    };
    const table = createTableDocToPdfCustomer(
      `${TAB_INFOS[this.props.activeTab].screenName}TableData`,
      defaultStyles,
    );
    const docDefinition = {
      pageSize: "A4",
      pageOrientation: "portrait",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        {
          text: `THÔNG TIN ${TAB_INFOS[this.props.activeTab].title.toUpperCase()}`,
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
  onClickDownloadPdf = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Danh sách ${TAB_INFOS[this.props.activeTab].title}_${moment().format("DD-MM-YYYY")}.pdf`,
      );
  };
  onHandleOpenSetupDialogModal = () => {
    this.props.setOpenSetupDialogModal();
  };

  onHandleCloseSetupDialogModal = () => {
    this.props.setCloseSetupDialogModal();
  };

  onClickSearch = () => {
    this.onSearch(1);
  };

  getSearchPayload() {
    const { searchFormData } = this.props;
    const payload = { value: searchFormData.SearchValue };
    return payload;
  }

  onSearch(page = 1, pageSize, searchPayload) {
    const payload = searchPayload ?? this.getSearchPayload();
    const tab = TAB_INFOS[this.props.activeTab];
    const size = pageSize ?? this.props[tab.paginationName].pageSize;
    this.props[tab.actionFetchListName].call(this, payload, page, size);
  }

  onClickOpenFormModal = (item = {}) => {
    const { activeTab } = this.props;
    this.props[TAB_INFOS[activeTab].actionModalName].call(this, item);
  };

  setActiveTab = (activeTab, callback) => {
    this.props.setActiveTab(activeTab);
    this.props
      .fetchSetupDialogColumns(TAB_INFOS[activeTab].screenName)
      .then(() => {
        //2022/01/12 HuongPT trigger callback search function for different tab by ref
        if (callback) callback();
      });

    // this.onSearch(1);
    // const newUrlParams = { ...qs.parse(this.props.location.search), tabId: activeTab };
    // this.setUrlParams(newUrlParams);
  };
  // createDocDefinition() {
  //   let { dataItems } = this.props;
  //   const defaultStyle = {
  //     th: { bold: true, fillColor: '#EEEEEE', color: 'black', background: '#EEEEEE' },
  //     table: { fontSize: 10 },
  //     span: { bold: false, fontSize: 10, color: 'black' },
  //     a: ''
  //   };
  //   const table = createTableDocToPdfCustomer(`${TAB_INFOS[this.props.activeTab].screenName}TableData`, defaultStyle);
  //   const docDefinition = {
  //     pageSize: 'A3',
  //     pageOrientation: 'landscape',
  //     content: [
  //       renderHeaderReportPrint(dataItems, dataImg),
  //       { text: `THÔNG TIN ${SCREEN_NAME.WORK_GROUP_LIST.value.toUpperCase()}`, style: 'header' },
  //       ...table,
  //       {
  //         text: '.........., ngày ..... tháng ..... năm 20.....',
  //         style: 'author'
  //       },
  //       { text: 'Người lập phiếu', style: 'author' }
  //     ],
  //     styles: styleExportFile,
  //     defaultStyle: {
  //       // alignment: 'justify'
  //     }
  //   };
  //   return docDefinition;
  // }
  //#endregion

  //#region render START
  render() {
    return (
      <WorkSeting
        {...this.state}
        {...this.props}
        tabs={TAB_INFOS}
        onClickSearch={this.onClickSearch}
        onClickOpenFormModal={this.onClickOpenFormModal}
        setActiveTab={this.setActiveTab}
        onHandleOpenSetupDialogModal={this.onHandleOpenSetupDialogModal}
        onHandleCloseSetupDialogModal={this.onHandleCloseSetupDialogModal}
        activeTab={this.props.activeTab}
        onClickDownloadPdf={this.onClickDownloadPdf}
        exportExel={this.exportExel}
      />
    );
  }
  //#endregion
}

WorkSettingContainer.propTypes = {};

function mapStateToProps(state) {
  const searchFormData = retrieveFormValues(
    state,
    WORK_SETTING_SEARCH_FORM_NAME,
  );
  return {
    ...state.commonStore,
    ...state.setupDialogStore,
    ...state.workingPriorityStore,
    ...state.woringTypeStore,
    ...state.workGroupStore,
    workGroupPagination: state.workGroupStore.pagination,
    workingTypePagination: state.workingTypeStore.pagination,
    workingPriorityPagination: state.workingPriorityStore.pagination,
    settingDialogAlertMessage: state.setupDialogStore.alertMessage,
    searchFormData,
    dataItems: state.settingInfoStore.dataItems,
  };
}

function mapDispatchToProps(dispatch) {
  const functionsMap = {
    getSettingInfoByGroupId,
    setActiveTab,
    fetchSetupDialogColumns,
    // modal
    setOpenWorkGroupModal,
    setOpenWorkingTypeModal,
    setOpenWorkingPriorityModal,
    // list
    fetchWorkGroups,
    fetchWorkingTypes,
    fetchWorkingPriorities,

    setOpenSetupDialogModal,
    setCloseSetupDialogModal,
  };

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(WorkSettingContainer);
