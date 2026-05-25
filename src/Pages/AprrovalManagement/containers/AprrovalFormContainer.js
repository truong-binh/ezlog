// import library
import React, { Component } from "react";
import { connect } from "react-redux";
import { Button } from "reactstrap";
// import actions
import {
  actionGetAllUsers as fetchAllApprovalUsers,
  actionGetAllUsers as fetchAllRequestedUsers,
  actionGetOrderManagementByCustomsClearanceCompleted as fetchAllConsignments,
  actionUploadFile as uploadFile,
  fetchAllApprovalStatuses,
  fetchAllCustomers,
  getInteralVehicles as fetchAllInteralTractorTrailers,
} from "actions";
import Axios from "axios";
import { normalizeToOptions } from "commons/SelectUtils";
//import custom utils
import {
  composePlateNo,
  dispatchFunctionMap,
  retrieveFormValues,
} from "commons/utils";
import moment from "moment";
// import custom components
import {
  APRROVAL_FORM_NAME,
  AprrovalForm,
} from "Pages/AprrovalManagement/components";
import { FORWARD_STATUS_IDS } from "Pages/AprrovalManagement/components/AprrovalForm";
import {
  APPROVED_STATUS_ID,
  NEW_REQUETED_STATUS_ID,
  REJECTED_STATUS,
  WAITING_FOR_APPROVED_STATUS_ID,
} from "Pages/Repair/ImportAccessoryManagement/form/approved";
import viewFile from "Pages/Repair/ImportAccessoryManagement/viewFile";
import viewHistoryFile from "Pages/Repair/ImportAccessoryManagement/viewHistoryFile";
import PropTypes from "prop-types";
import { change } from "redux-form";

class AprrovalFormContainer extends Component {
  //#region life cycle
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      imgSrc: [],
    };
    this.uploadFile = React.createRef();
  }
  componentDidMount() {
    this.props.fetchAllCustomers();
    this.props.fetchAllConsignments();
    this.props.fetchAllInteralTractorTrailers();
    this.props.fetchAllRequestedUsers();
  }
  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.Users !== this.props.Users) {
      const Users = nextProps.Users;
      const authUser = this.props.authUser + "";
      if (!this.props.defaultValue?.RequesterId) {
        let RequesterId =
          Users.find((item) => item.UserName + "" === authUser) ?? {};
        RequesterId.value = RequesterId?.Id;
        RequesterId.label = RequesterId?.DisplayName;
        this.props.change(APRROVAL_FORM_NAME, "RequesterId", RequesterId);
        // defaultValueCopy = { ...defaultValueCopy, RequesterId };
      }
    }
  }
  //#endregion

  //#region  logic START
  getBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  }
  _onChange = (file) => {
    // Assuming only image
    const reader = new FileReader();
    // const url = reader.readAsDataURL(file);

    reader.onloadend = function (e) {
      this.setState({
        imgSrc: [...this.state.imgSrc, [reader.result]],
      });
    }.bind(this);
    //console.log(url) // Would see a path?
    // TODO: concat files
  };
  onClickImportFile = (files) => {
    if (files === null || files === undefined) {
      return;
    }
    // this.setState({
    //   isLoadingUploadFile: true,
    //   isShowImportExcel: true
    // });

    const fileName = [];
    const lengthFiles = files.length;
    for (let i = 0; i < lengthFiles; i++) {
      fileName.push(files[i].name);
      // this._onChange(files[0])
    }
    this.setState({
      imgSrc: [fileName],
    });
    this.props.change(APRROVAL_FORM_NAME, "AttachmentName", files);
  };

  getBase64ImageFromURL = (url) => {
    return new Promise((resolve, reject) => {
      var img = new Image();
      img.setAttribute("crossOrigin", "anonymous");

      img.onload = () => {
        var canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;

        var ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);

        var dataURL = canvas.toDataURL("image/png");

        resolve(dataURL);
      };

      img.onerror = (error) => {
        reject(error);
      };

      img.src = url;
    });
  };

  mapSignatureToBase64 = async (listSigns) => {
    const results = await Promise.all(
      listSigns.map(async (e) => {
        const url = e.Approver?.SignatureImageDetail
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

  handleViewFile = async () => {
    const data = this.props?.defaultValue?.ApprovedContent;
    const Approved = data?.ApprovedContent?.Approved || this.props.defaultValue;
    const { dataItems, dataUnit } = this.props;
    const listSigns = this.props.sparePartOrder
      ? this.props.sparePartOrder.ApprovedSigns
      : this.props.aprroval.ApprovedSigns;
    const approvedSigns = await this.mapSignatureToBase64(listSigns);
    viewFile(
      data,
      dataItems,
      dataUnit,
      Approved,
      approvedSigns ? approvedSigns : [],
    );
  };

  handleViewHistoryFile = async () => {
    const data = this.props?.defaultValue?.ApprovedContent;
    const { dataItems } = this.props;
    const Approved = data?.ApprovedContent?.Approved || this.props.defaultValue;
    const listSigns = this.props.sparePartOrder
      ? this.props.sparePartOrder.ApprovedSigns
      : this.props.aprroval.ApprovedSigns;
    const approvedSigns = await this.mapSignatureToBase64(listSigns);
    const ApprovedHistories = this.props?.aprroval?.ApprovedHistories
      ? this.props.aprroval.ApprovedHistories
      : [];
    viewHistoryFile(
      data,
      dataItems,
      Approved,
      approvedSigns,
      ApprovedHistories,
    );
  };

  onChangeStatus = (value) => {
    if (!FORWARD_STATUS_IDS.includes(value.value)) {
      this.props.change(APRROVAL_FORM_NAME, "NextApproverId", null);
    }
    if (value.value < APPROVED_STATUS_ID) {
      this.props.change(APRROVAL_FORM_NAME, "ApprovedDate", null);
    } else {
      const date = moment().format("YYYY-MM-DD");
      this.props.change(APRROVAL_FORM_NAME, "ApprovedDate", date);
    }
  };
  getUserRequesterAndApprover = (defaultValue, Users) => {
    if (!Users || !Users.length) return defaultValue;
    let defaultValueCopy = defaultValue;
    // const authUser = this.props.authUser + '';

    //find requester and approver in histories by Id
    if (
      defaultValue?.ApprovedHistories &&
      defaultValue.ApprovedHistories.length &&
      this.props.typeForm === "detail"
    ) {
      const ApprovedHistories = (defaultValue?.ApprovedHistories || []).map(
        (item) => {
          item.Approver = (Users || [])?.find(
            (itemFind) => itemFind.Id === item.ApproverId,
          );
          item.Requester = (Users || [])?.find(
            (itemFind) => itemFind.Id === item.RequesterId,
          );
          return item;
        },
      );
      defaultValueCopy = { ...defaultValueCopy, ApprovedHistories };
      // this.props.change(APRROVAL_FORM_NAME, 'ApprovedHistories', ApprovedHistories);
    }
    // default requester
    // if (!defaultValue?.RequesterId) {
    //   let RequesterId = Users.find((item) => (item.UserName + '') === authUser) ?? {};
    //   RequesterId.value = RequesterId?.Id;
    //   RequesterId.label = RequesterId?.DisplayName;
    //   // this.props.change(APRROVAL_FORM_NAME, 'RequesterId', RequesterId);
    //   defaultValueCopy = { ...defaultValueCopy, RequesterId };
    // }
    return defaultValueCopy;
  };

  onChangeSearchField = () => {
    this.props.change(APRROVAL_FORM_NAME, "SearchValue", "");
  };

  onClickDownloadFile = (file) => {
    const filePath = file.Url;
    const backendUrl = import.meta.env.REACT_APP_HOST_URL.replace(/(\/)+$/, "");
    const imageUrl = backendUrl + "/" + filePath;

    Axios.get(imageUrl, {
      responseType: "blob",
    }).then((response) => {
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", file.Name); //or any other extension
      document.body.appendChild(link);
      link.click();
      link.remove(); // you need to remove that elelment which is created before.
    });
  };

  onClickRemoveFile = (index) => {
    let files = this.props.formData.imageFiles;
    files = files.filter((item, indexFile) => indexFile !== index);
    this.props.change(APRROVAL_FORM_NAME, "imageFiles", files);
  };

  onChangeUploadFile = (e) => {
    let files = [...e.target.files];
    files = files.map((file) => ({
      file: file,
      name: file.name,
      preview: URL.createObjectURL(file),
      size: file.size,
      type: file.type,
    }));
    const imageFiles = (this.props.formData.imageFiles || []).concat(...files);
    this.props.change(APRROVAL_FORM_NAME, "imageFiles", imageFiles);
  };

  onClickRaiseButton = () => {
    this.uploadFile.click();
  };
  renderFooterButton = () => {
    return (
      <Button onClick={this.onClickRaiseButton} className="mt-2 btn btn-info">
        <input
          hidden
          type="file"
          ref={(ref) => (this.uploadFile = ref)}
          onChange={this.onChangeUploadFile}
          multiple
        />
        <i className="fas fa-paperclip"></i>&nbsp; File
      </Button>
    );
  };
  //#endregion

  render() {
    const { formLoading, defaultValue, Users } = this.props;
    const defaultValueFullUser = this.getUserRequesterAndApprover(
      defaultValue,
      Users,
    );
    return (
      <AprrovalForm
        {...this.props.options}
        defaultValue={defaultValueFullUser}
        formLoading={formLoading}
        onCloseModal={this.props.onCloseModal}
        onHandleSubmit={this.props.onHandleSubmit}
        // onClickImportFile={this.onClickImportFile}
        // imgSrc={this.state.imgSrc}
        handleViewFile={this.handleViewFile}
        handleViewHistoryFile={this.handleViewHistoryFile}
        onChangeStatus={this.onChangeStatus}
        activeTab={this.props.activeTab}
        onChangeSearchField={this.onChangeSearchField}
        onClickDownloadFile={this.onClickDownloadFile}
        onClickRemoveFile={this.onClickRemoveFile}
        onChangeUploadFile={this.onChangeUploadFile}
        onClickRaiseButton={this.onClickRaiseButton}
        renderFooterButton={this.renderFooterButton}
      />
    );
  }
}

AprrovalFormContainer.propTypes = {
  onHandleSubmit: PropTypes.func,
  onCloseModal: PropTypes.func,
  activeTab: PropTypes.bool,
};

function getStatus(listStatus = [], mode, StatusId) {
  if (mode === "create" || StatusId === NEW_REQUETED_STATUS_ID) {
    const listStatusFilter = listStatus.filter(
      (item) =>
        item.Id === NEW_REQUETED_STATUS_ID ||
        item.Id === WAITING_FOR_APPROVED_STATUS_ID,
    );
    return normalizeToOptions(listStatusFilter, "Name");
  } else if (StatusId === REJECTED_STATUS) {
    const listStatusFilter = listStatus.filter(
      (item) =>
        item.Id === NEW_REQUETED_STATUS_ID ||
        item.Id === WAITING_FOR_APPROVED_STATUS_ID ||
        item.Id === REJECTED_STATUS,
    );
    return normalizeToOptions(listStatusFilter, "Name");
  } else {
    return normalizeToOptions(listStatus, "Name");
  }
}

function mapStateToProps(state, props) {
  return {
    ...state.aprrovalStore,
    options: {
      customers: normalizeToOptions(
        state.customerStore.allCustomers,
        "CustomerName",
      ),
      consignments: normalizeToOptions(
        state.orderManagementStore.input.data,
        "ConsignmentCode",
      ),
      tractorTrailers: normalizeToOptions(
        state.vehicleInfoStore.allData.data,
        (item) => composePlateNo(item, true),
      ),
      requestedUsers: normalizeToOptions(state.userStore.users, "DisplayName"),
      approvalUsers: normalizeToOptions(state.userStore.users, "DisplayName"),
      approvalStatuses: getStatus(
        state.aprrovalStore?.allApprovalStatuses,
        state.aprrovalStore.type,
        props?.defaultValue?.ApprovedStatusId,
      ),
    },
    Users: state.userStore.users,
    dataItems: state.settingInfoStore.dataItems,
    dataUnit: state.unitTypeStore.unitType?.data,
    authUser: state.authStore.authUser,
    typeForm: state.aprrovalStore.type,
    formData: retrieveFormValues(state, APRROVAL_FORM_NAME),
  };
}

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    fetchAllCustomers,
    fetchAllConsignments,
    fetchAllInteralTractorTrailers,
    fetchAllRequestedUsers,
    fetchAllApprovalUsers,
    fetchAllApprovalStatuses,
    uploadFile,
    change,
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(AprrovalFormContainer);
