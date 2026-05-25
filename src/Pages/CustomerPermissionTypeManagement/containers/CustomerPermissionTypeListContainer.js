// Import library
import React, { Component } from "react";
import { connect } from "react-redux";
// import action
import {
  createCustomerPermissionType,
  deleteCustomerPermissionType,
  exportExcel,
  fetchCustomerPermissionTypes,
  fetchCustomerPermissionTypesAll,
  fetchSetupDialogColumns,
  getSettingInfoByGroupId,
  setCloseCustomerPermissionTypeModal,
  setCloseSetupDialogModal,
  setOpenCustomerPermissionTypeModal,
  setOpenSetupDialogModal,
  updateCustomerPermissionType,
} from "actions";
import { downloadExcel } from "commons/exportUtils";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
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
import { BTN_SAVE_AND_CONTINUE } from "const/common";
import { dataImg } from "file/logo-image";
import moment from "moment";
// Import custom components
import {
  CUSTOMER_PERMISSION_TYPE_LIST_NOTIFICATION_TOAST,
  CUSTOMER_PERMISSION_TYPE_SEARCH_FORM_NAME,
  CustomerPermissionTypeList,
  CustomerPermissionTypeTableRowButton,
} from "Pages/CustomerPermissionTypeManagement/components";
import { styleExportFile } from "Pages/CustomerPermissionTypeManagement/styles/columRenderFile";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import qs from "query-string";
import { change } from "redux-form";
import { toastError, toastInfo } from "views/renderToast";

pdfMake.vfs = pdfFonts;
class CustomerPermissionTypeListContainer extends Component {
  //#region lifecycle START
  componentDidMount() {
    Promise.allSettled([
      this.props.getSettingInfoByGroupId(2),
      this.props.fetchSetupDialogColumns(
        SCREEN_NAME.CUSTOMER_PERMISSION_TYPE_LIST.key,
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
    this.props.setOpenCustomerPermissionTypeModal(item);
  };

  onClickCloseFormModal = () => {
    this.props.setCloseCustomerPermissionTypeModal();
  };

  onHandleSubmit = (values) => {
    const payload = this.createFormPayload(values);
    let action = null;
    const isCreate = isNull(payload.Id);
    if (isCreate) {
      action = this.props.createCustomerPermissionType(payload);
    } else {
      action = this.props.updateCustomerPermissionType(payload);
    }
    action
      .then((res) => {
        if (values.BTN_SAVE_AND_CONTINUE !== BTN_SAVE_AND_CONTINUE) {
          this.onClickCloseFormModal();
        }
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
    this.props.deleteCustomerPermissionType(item.Id).then((res) => {
      let pageNo = this.props.pagination.pageNo;
      if (this.props.customerPermissionTypes.length === 1 && pageNo !== 1) {
        pageNo--;
      }
      this.toastSuccess(this.props.alertMessage);
      this.onSearch(pageNo);
    });
  };

  exportExel = async () => {
    try {
      const payload = this.getSearchPayload();
      this.setState({ disableExcel: true });
      const pageNo = 1;
      const pageSize = 500;
      const params = { value: payload, pageNo, pageSize };

      const resultsAll = await GetAllDataDowload(
        params,
        this.props?.fetchCustomerPermissionTypesAll,
      );
      this.props.exportExcel({
        data: this.mapCustomerPermissionTypes(resultsAll),
        displayColumnInfos: this.props.displayColumns,
        sheetName: `Danh sách ${SCREEN_NAME.CUSTOMER_PERMISSION_TYPE_LIST.value}`,
        title: `Danh sách ${SCREEN_NAME.CUSTOMER_PERMISSION_TYPE_LIST.value}`,
        companyInfo: this.props.dataItems,
        // formulas: aggregations
      });
    } catch (error) {
      console.log(error);
    }
  };

  // exportExel = () => {
  //   downloadExcel(
  //     `${SCREEN_NAME.CUSTOMER_PERMISSION_TYPE_LIST.key}TableData`,
  //     `Danh sách ${SCREEN_NAME.CUSTOMER_PERMISSION_TYPE_LIST.value}.xlsx`,
  //     'Data',
  //     this.props.displayColumns,
  //     `Danh sách ${SCREEN_NAME.CUSTOMER_PERMISSION_TYPE_LIST.value}`,
  //     this.props.dataItems
  //   );
  // };

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, CUSTOMER_PERMISSION_TYPE_LIST_NOTIFICATION_TOAST);
  };

  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, CUSTOMER_PERMISSION_TYPE_LIST_NOTIFICATION_TOAST);
  };

  onClickDownloadPdf = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Danh sách ${SCREEN_NAME.CUSTOMER_PERMISSION_TYPE_LIST.value}_${moment().format("DD-MM-YYYY")}.pdf`,
      );
  };

  handleOnChangePage = (page) => {
    this.onSearch(page);
  };

  mapCustomerPermissionTypes = (customerPermissionTypes, pagination) => {
    const mappedCustomerPermissionTypes = customerPermissionTypes.map(
      (customerPermissionType, customerPermissionTypeIndex) => {
        const index =
          (pagination
            ? (pagination?.pageNo - 1) * pagination?.pageSize +
              customerPermissionTypeIndex
            : 0) + 1;
        const actions = this.renderActions(customerPermissionType);
        const SysGroups = customerPermissionType.SysGroups.map((item) => {
          return item.GroupName;
        });
        const mappedCustomerPermissionType = {
          ...customerPermissionType,
          index,
          actions,
          SysGroups,
        };
        return mappedCustomerPermissionType;
      },
    );
    return mappedCustomerPermissionTypes;
  };

  renderActions = (item) => {
    return (
      <CustomerPermissionTypeTableRowButton
        data={item}
        onClickOpenEditModal={this.onClickOpenFormModal}
        onClickDelete={this.onClickDelete}
      />
    );
  };

  createDocDefinition() {
    let { dataItems } = this.props;
    // const table = htmlToPdfMake(
    //   document.getElementById(`${SCREEN_NAME.CUSTOMER_PERMISSION_TYPE_LIST.key}TableData`).outerHTML,
    //   {
    //     tableAutoSize: true,
    //     defaultStyles: {
    //       th: { bold: true, fillColor: '#EEEEEE', color: 'black', background: '#EEEEEE' },
    //       table: { fontSize: 10 }
    //     }
    //   }
    // );
    const defaultStyles = {
      PageType: { pageSize: "A4", pageOrientation: "portrait" },
      th: {
        bold: true,
        fillColor: "#EEEEEE",
        color: "black",
        background: "#EEEEEE",
      },
      table: { fontSize: 10 },
    };
    const table = createTableDocToPdfCustomer(
      `${SCREEN_NAME.CUSTOMER_PERMISSION_TYPE_LIST.key}TableData`,
      defaultStyles,
    );
    const docDefinition = {
      pageSize: "A4",
      pageOrientation: "portrait",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        {
          text: `THÔNG TIN ${SCREEN_NAME.CUSTOMER_PERMISSION_TYPE_LIST.value.toUpperCase()}`,
          style: "header",
        },
        table,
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
    return this.props.fetchCustomerPermissionTypes(payload, pageNo, pageSize);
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
      CUSTOMER_PERMISSION_TYPE_SEARCH_FORM_NAME,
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
      <CustomerPermissionTypeList
        onHandleOpenSetupDialogModal={this.onHandleOpenSetupDialogModal}
        onHandleCloseSetupDialogModal={this.onHandleCloseSetupDialogModal}
        onClickSearch={this.onClickSearch}
        onClickOpenFormModal={this.onClickOpenFormModal}
        onClickCloseFormModal={this.onClickCloseFormModal}
        onHandleSubmit={this.onHandleSubmit}
        exportExel={this.exportExel}
        onClickDownloadPdf={this.onClickDownloadPdf}
        handleOnChangePage={this.handleOnChangePage}
        mapCustomerPermissionTypes={this.mapCustomerPermissionTypes}
      />
    );
  }
  //#endregion
}

CustomerPermissionTypeListContainer.propTypes = {};

function mapStateToProps(state) {
  const searchFormData = retrieveFormValues(
    state,
    CUSTOMER_PERMISSION_TYPE_SEARCH_FORM_NAME,
  );
  return {
    ...state.customerPermissionTypeStore,
    settingDialogAlertMessage: state.setupDialogStore.alertMessage,
    searchFormData,
    dataItems: state.settingInfoStore.dataItems,
    displayColumns: state.setupDialogStore.displayColumns,
  };
}

function mapDispatchToProps(dispatch) {
  const functionsMap = {
    getSettingInfoByGroupId,
    exportExcel,
    setOpenSetupDialogModal,
    setCloseSetupDialogModal,
    setOpenCustomerPermissionTypeModal,
    setCloseCustomerPermissionTypeModal,
    fetchSetupDialogColumns,
    fetchCustomerPermissionTypes,
    fetchCustomerPermissionTypesAll,
    createCustomerPermissionType,
    updateCustomerPermissionType,
    deleteCustomerPermissionType,
    change,
  };

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(CustomerPermissionTypeListContainer);
