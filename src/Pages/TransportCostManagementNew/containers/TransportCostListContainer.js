// Import library
import React, {
  Component,
  // Fragment
} from "react";
import { connect } from "react-redux";
// import action
import {
  createTransportCostNew,
  deleteTransportCostNew,
  fetchSetupDialogColumns,
  fetchTransportCostNews,
  getSettingInfoByGroupId,
  setCloseSetupDialogModal,
  setCloseTransportCostNewModal,
  setOpenSetupDialogModal,
  setOpenTransportCostNewModal,
  updateTransportCostNew,
} from "actions";
import { downloadExcel } from "commons/exportUtils";
import { convertToNumber } from "commons/formatedNumber";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getValue } from "commons/SelectUtils";
import {
  composePlateNo,
  dispatchFunctionMap,
  isEmptyArray,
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
  AprrovalList,
  AprrovalTableRowButton,
  TRANSPORT_COST_NEW_LIST_NOTIFICATION_TOAST,
  TRANSPORT_COST_SEARCH_FORM_NAME,
} from "Pages/TransportCostManagementNew/components";
// import { decodeColumnsTree } from '../../../commons/columnTreeUtils';
import { styleExportFile } from "Pages/TransportCostManagementNew/styles/columRenderFile";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import qs from "query-string";
import { change } from "redux-form";
import { toastError, toastInfo } from "views/renderToast";

import InputTable from "./ContentEdit";
// import { actionDeleteFile } from '../../../actions/repair/importSparePartManagement';

//#region local constant
pdfMake.vfs = pdfFonts;
import htmlToPdfMake from "html-to-pdfmake";
//#endregion
export const TRANSPORT_COST_NEW_NUMBER_FIELDS = [
  "Km5",
  "Km6",
  "Km10",
  "Km20",
  "Km50",
  "Km90",
  "Km100",
  "Km150",
  "Km200",
  "Km300",
  "Km400",
  "Km500",
  "Km1000",
  "Km1200",
  "Km1300",
  "Max",
];
class TransportCostNewListContainer extends Component {
  //#region lifecycle START
  constructor(props) {
    super(props);
    this.state = {};
  }
  componentDidMount() {
    Promise.allSettled([
      this.props.getSettingInfoByGroupId(2),
      this.props.fetchSetupDialogColumns(
        SCREEN_NAME.TRANSPORT_COST_NEW_LIST.key,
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

  onClickOpenFormModal = (item = {}, type) => {
    this.props.setOpenTransportCostNewModal(item, type);
  };

  onClickCloseFormModal = () => {
    this.props.setCloseTransportCostNewModal();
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
  onHandleSubmit = (values) => {
    const payload = values;
    const payloadFormData = this.createFormPayload(payload);
    let action = null;
    const isCreate = isNull(values.Id);
    if (isCreate) {
      action = this.props.createTransportCostNew(payloadFormData);
    } else {
      action = this.props.updateTransportCostNew(payloadFormData);
    }
    action
      .then((res) => {
        this.onClickCloseFormModal();
        // this.onSearch(1);
        this.toastSuccess(this.props.formAlertMessage);
      })
      .catch((err) => {
        this.toastError(this.props.formAlertMessage);
      });
  };

  onClickDelete = (item) => {
    this.props
      .deleteTransportCostNew(item.Id)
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

  exportExel = () => {
    downloadExcel(
      `${SCREEN_NAME.TRANSPORT_COST_NEW_LIST.key}TableData`,
      `Danh sách ${SCREEN_NAME.TRANSPORT_COST_NEW_LIST.value}.xlsx`,
      "Data",
      this.props.displayColumns,
      `Danh sách ${SCREEN_NAME.TRANSPORT_COST_NEW_LIST.value}`,
      this.props.dataItems,
    );
  };

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, TRANSPORT_COST_NEW_LIST_NOTIFICATION_TOAST);
  };

  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, TRANSPORT_COST_NEW_LIST_NOTIFICATION_TOAST);
  };

  onClickDownloadPdf = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Danh sách ${SCREEN_NAME.TRANSPORT_COST_NEW_LIST.value}_${moment().format("DD-MM-YYYY")}.pdf`,
      );
  };

  handleOnChangePage = (page) => {
    this.onSearch(page);
  };
  handleSubmitEdit = (payload) => {
    let action = this.props.updateTransportCostNew(payload);
    action
      .then((res) => {
        this.onClickCloseFormModal();
        // this.onSearch(1);
        this.toastSuccess(this.props.formAlertMessage);
      })
      .catch((err) => {
        this.toastError(this.props.formAlertMessage);
      });
  };
  mapTransportCostNews = (transportCostNews, pagination) => {
    const mappedTransportCostNews = transportCostNews.map(
      (transportCostNew, transportCostNewIndex) => {
        const STT =
          (pagination?.pageNo - 1) * pagination?.pageSize +
          transportCostNewIndex +
          1;
        // const actions = this.renderActions(transportCostNew);
        const PlateNo = transportCostNew?.TractorTrailer
          ? composePlateNo(transportCostNew.TractorTrailer)
          : null;
        // CustomerInfo : transportCostNew
        const actions = this.renderActions(transportCostNew);
        const GoodCategory =
          transportCostNew?.GoodsCategoryInfo?.GoodsCategoryName;
        const CalculateTypeId = transportCostNew?.CalculatingTypeId;
        const ToDistance = transportCostNew?.ToDistance;
        const FromDistance = transportCostNew?.FromDistance;
        const CalculateType = transportCostNew?.CalculatingTypeId;
        const FromKm = FromDistance
          ? "Từ " + formatNumberToReadableString(FromDistance) + "km"
          : "";
        const ToKm = ToDistance
          ? " đến " + formatNumberToReadableString(ToDistance) + "km"
          : "";
        let Condition =
          CalculateTypeId !== 5
            ? FromKm
              ? FromKm + ToKm
              : null
            : "Điểm đến: chưa map";

        const Kms = {};
        TRANSPORT_COST_NEW_NUMBER_FIELDS.forEach((field) => {
          const isCondition =
            CalculateTypeId === 1 ||
            CalculateTypeId === 3 ||
            CalculateTypeId === 4;
          const Km = convertToNumber(field.replace("Km", ""));
          const MaxKmAble = isCondition
            ? ToDistance
              ? ToDistance
              : FromDistance
            : null;
          const isInRange = Km < MaxKmAble || field === "Max";
          const params = {
            value: transportCostNew[field]
              ? formatNumberToReadableString(transportCostNew[field])
              : transportCostNew[field],
            type: "Currency",
            fieldName: field,
            handleSubmit: this.handleSubmitEdit,
            payload: transportCostNew,
          };
          Kms[field] =
            (!isCondition && transportCostNew[field]) ||
            (isCondition && isInRange)
              ? renderInput(params)
              : null;
        });
        const MinTransportFee = renderInput({
          value: transportCostNew.MinTransportFee
            ? formatNumberToReadableString(transportCostNew.MinTransportFee)
            : transportCostNew.MinTransportFee,
          type: "Currency",
          fieldName: "MinTransportFee",
          handleSubmit: this.handleSubmitEdit,
          payload: transportCostNew,
        });
        const Destination = transportCostNew?.RouteAddress?.Address || null;
        const mappedTransportCostNew = {
          ...transportCostNew,
          STT,
          PlateNo,
          actions,
          Destination,
          GoodCategory,
          ...Kms,
          CalculateType,
          Condition,
          MinTransportFee,
        };
        return mappedTransportCostNew;
      },
    );
    return mappedTransportCostNews;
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

  mapTableDataDocWithWidthValue(tableValue) {
    if (isEmptyArray(tableValue)) return [];
    const tableValueMapping = [...tableValue];
    const results = tableValueMapping.map((el, i) => {
      const widths = el.table.widths;
      let widthsColumns = [];
      for (let j = 0; j < widths.length; j++) {
        let width = "auto";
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
    const table = htmlToPdfMake(
      document.getElementById(
        `${SCREEN_NAME.TRANSPORT_COST_NEW_LIST.key}TableData`,
      ).outerHTML,
      {
        tableAutoSize: true,
        defaultStyles: {
          th: {
            bold: true,
            fillColor: "#EEEEEE",
            color: "black",
            background: "#EEEEEE",
          },
          table: { fontSize: 10 },
        },
      },
    );

    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        {
          text: `THÔNG TIN ${SCREEN_NAME.TRANSPORT_COST_NEW_LIST.value.toUpperCase()}`,
          style: "header",
        },
        ...this.mapTableDataDocWithWidthValue(table),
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

  createPayloadNormal = (values) => {
    const listPayload = values.ListNorm.map((item) => {
      const itemPayload = {};
      Object.keys(item).forEach((field) => {
        itemPayload[field] = convertToNumber(item[field]);
        if (field === "DestinationId") {
          const id = getValue(item[field]);
          itemPayload[field] = id;
        }
      });
      itemPayload.CalculatingTypeId = values.CalculatingTypeId;
      itemPayload.GoodsCategoryId = values.GoodsCategoryId;
      itemPayload.TractorTrailerId = values.TractorTrailerId;
      return itemPayload;
    });
    // console.log(listPayload);
    return listPayload;
  };

  createPayloadRate = (values) => {
    const listPayload30 = values.ListNorm30.map((item) => {
      const itemPayload30 = { TypeId: 1 };
      Object.keys(item).forEach((field) => {
        itemPayload30[field] = convertToNumber(item[field]);
        if (field === "KmsNorm") {
          const listKm = item[field];
          listKm.forEach((itemKm) => {
            const fieldName =
              itemKm.Km.value === "Max" ? itemKm.Km.value : itemKm.Km.label;
            itemPayload30[fieldName] = convertToNumber(itemKm.UnitPrice);
          });
        }
      });
      itemPayload30.CalculatingTypeId = values.CalculatingTypeId;
      itemPayload30.GoodsCategoryId = values.GoodsCategoryId;
      itemPayload30.TractorTrailerId = values.TractorTrailerId;
      return itemPayload30;
    });
    const listPayload70 = values.ListNorm70.map((item) => {
      const itemPayload70 = { TypeId: 2 };
      Object.keys(item).forEach((field) => {
        itemPayload70[field] = convertToNumber(item[field]);
        if (field === "KmsNorm") {
          const listKm = item[field];
          listKm.forEach((itemKm) => {
            const fieldName =
              itemKm.Km.value === "Max" ? itemKm.Km.value : itemKm.Km.label;
            itemPayload70[fieldName] = convertToNumber(itemKm.UnitPrice);
          });
        }
      });
      itemPayload70.CalculatingTypeId = values.CalculatingTypeId;
      itemPayload70.GoodsCategoryId = values.GoodsCategoryId;
      itemPayload70.TractorTrailerId = values.TractorTrailerId;
      return itemPayload70;
    });
    const listCombine = [...listPayload30, ...listPayload70];
    // console.log(listCombine);
    return listCombine;
  };

  createPayloadRateFull = (values) => {
    const listPayload100 = values.ListNorm100.map((item) => {
      const itemPayload100 = { TypeId: 1 };
      Object.keys(item).forEach((field) => {
        itemPayload100[field] = convertToNumber(item[field]);
        if (field === "KmsNorm") {
          const listKm = item[field];
          listKm.forEach((itemKm) => {
            const fieldName =
              itemKm.Km.value === "Max" ? itemKm.Km.value : itemKm.Km.label;
            itemPayload100[fieldName] = convertToNumber(itemKm.UnitPrice);
          });
        }
      });
      itemPayload100.CalculatingTypeId = values.CalculatingTypeId;
      itemPayload100.GoodsCategoryId = values.GoodsCategoryId;
      itemPayload100.TractorTrailerId = values.TractorTrailerId;
      return itemPayload100;
    });
    return listPayload100;
  };

  createFormPayload = (values) => {
    const valueCommon = values;
    valueCommon.CalculatingTypeId = getValue(values.CalculatingTypeId);
    valueCommon.GoodsCategoryId = getValue(values.GoodsCategoryId);
    valueCommon.TractorTrailerId = getValue(values.TractorTrailerId);
    switch (getValue(values.CalculatingTypeId)) {
      case 1:
      case 2:
      case 5:
        return this.createPayloadNormal(valueCommon);
      case 3:
        return this.createPayloadRate(valueCommon);
      case 4:
        return this.createPayloadRateFull(valueCommon);
      default:
        break;
    }
    // const payload = { ...values };
    // const NUMBER_FIELDS = TRANSPORT_COST_NEW_NUMBER_FIELDS;
    // NUMBER_FIELDS.forEach((field) => (payload[field] = numberOf(values[field])));
    // const SELECT_FIELDS = ['CalculatingTypeId', 'GoodsCategoryId', 'TractorTrailerId'];
    // SELECT_FIELDS.forEach((field) => (payload[field] = getValue(values[field])));
    // const TIME_FIELDS = [];
    // TIME_FIELDS.forEach(
    //   (field) => (payload[field] = values[field] ? moment(values[field]).format('YYYY-MM-DDT00:00:00') : null)
    // );
    // // const payloadFormData = payload
    // return payload;
  };

  getSearchPayload() {
    const {
      searchFormData: { value },
    } = this.props;
    const searchPayload = { value };
    return searchPayload;
  }

  onSearch(pageNo, pageSize = this.props.pagination.pageSize) {
    const payload = this.getSearchPayload();
    this.setUrlParams(payload, pageNo, pageSize);
    return this.props.fetchTransportCostNews(payload, pageNo, pageSize);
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
    this.props.change(TRANSPORT_COST_SEARCH_FORM_NAME, "value", value);

    const promise = new Promise((resolve) => {
      setTimeout(() => this.onSearch(page).then((res) => resolve(res)), 1000);
    });
    return promise;
  }

  //#endregion

  //#region render START
  render() {
    return (
      <AprrovalList
        onHandleOpenSetupDialogModal={this.onHandleOpenSetupDialogModal}
        onHandleCloseSetupDialogModal={this.onHandleCloseSetupDialogModal}
        onClickSearch={this.onClickSearch}
        onClickOpenFormModal={this.onClickOpenFormModal}
        onClickCloseFormModal={this.onClickCloseFormModal}
        onHandleSubmit={this.onHandleSubmit}
        exportExel={this.exportExel}
        onClickDownloadPdf={this.onClickDownloadPdf}
        handleOnChangePage={this.handleOnChangePage}
        mapTransportCostNews={this.mapTransportCostNews}
      />
    );
  }
  //#endregion
}

TransportCostNewListContainer.propTypes = {};

function mapStateToProps(state) {
  const searchFormData = retrieveFormValues(
    state,
    TRANSPORT_COST_SEARCH_FORM_NAME,
  );
  return {
    // ...state.aprrovalStore,
    ...state.TransportCostNewStore,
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

    setOpenSetupDialogModal,
    setCloseSetupDialogModal,
    setOpenTransportCostNewModal,
    setCloseTransportCostNewModal,
    fetchSetupDialogColumns,
    change,
    fetchTransportCostNews,
    createTransportCostNew,
    updateTransportCostNew,
    deleteTransportCostNew,
  };

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(TransportCostNewListContainer);

const renderInput = (params = {}) => {
  return <InputTable {...params} />;
};
