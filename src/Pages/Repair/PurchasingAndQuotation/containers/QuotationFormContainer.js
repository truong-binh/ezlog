// import library
import React, { Component } from "react";
import { connect } from "react-redux";
// import actions
import {
  actionGetAllStatus,
  actionGetAllUsers,
  actionGetAllUsers as fetchAllRequesters,
  actionGetStatusQuotation,
  actionGetStatusQuotationDetail,
  fetchImageEmail,
  getEmployeesByPosition,
  //  fetchAllStatuses
} from "actions";
import { actionGetAllSparePart } from "actions/repair/sparePartsManagement";
import { numberOf } from "commons/MathUtils";
import { normalizeToOptions } from "commons/SelectUtils";
//import custom utils
import {
  composeDriverName,
  dispatchFunctionMap,
  retrieveFormValues,
} from "commons/utils";
import { JOB_POSITION } from "const/common";
import { QuotationForm } from "Pages/Repair/PurchasingAndQuotation/components";
import { QUOTATION_FORM_NAME } from "Pages/Repair/PurchasingAndQuotation/components/QuotationForm";
import PropTypes from "prop-types";
import { change } from "redux-form";

export const NEW_REQUEST_QUOTATION_STATUS = 39;
export const INPROCESSING_REQUEST_QUOTATION_STATUS = 40;
export const PROCESSED_REQUEST_QUOTATION_STATUS = 41;

const urlGetImage = "/SparePartInfo/GetResouceById?spartPartId=";

class QuotationFormContainer extends Component {
  //#region life cycle
  constructor(props) {
    super(props);
    this.state = {
      isOpenSelectImageFormModal: false,
      indexEditImage: null,
      allSparePartById: [],
    };
  }
  componentDidMount() {
    // this.props.actionGetStatusQuotation();
    this.props.actionGetAllStatus();
    this.props.actionGetAllUsers();
    this.props.getEmployeesByPosition(JOB_POSITION.PUCHASING);
    if (!this.props.defaultValue?.AssignerId) {
      const authUser = this.props.authUser;
      const AssignerId = {
        ...authUser,
        label: authUser.employeeFullName,
        value: numberOf(authUser.userId),
      };
      this.props.change(QUOTATION_FORM_NAME, "AssignerId", AssignerId);
    }
  }

  toggleModalImage = (id, index) => {
    this.setState({
      isOpenSelectImageFormModal: !this.state.isOpenSelectImageFormModal,
      indexEditImage: !this.state.isOpenSelectImageFormModal ? index : null,
    });
    // const ids = this.props.formData.SparePartIds.map((item) => item.Id).join(',');
    if (!this.state.isOpenSelectImageFormModal) {
      // const ids = '133,135';
      const url = urlGetImage + id;
      this.props.fetchImageEmail(url, processDataImage);
    }
  };
  onChangeImageSelectList = (images) => {
    const imageFormSparePart = images;
    const QuotationSparePartCurrent =
      this.props.formData.QuotationSpareParts[this.state.indexEditImage];
    const imageNotIncludeSparePart =
      QuotationSparePartCurrent.Files?.filter(
        (item) => !item.SparePartInfoId,
      ) || [];
    const Files = [...imageNotIncludeSparePart, ...imageFormSparePart];
    this.props.change(
      QUOTATION_FORM_NAME,
      `QuotationSpareParts[${this.state.indexEditImage}].Files`,
      Files,
    );
  };
  onChangeSparepartIds = (value, index) => {
    const spareparts = this.props.formData.QuotationSpareParts.map(
      (item) => item.SparePartId,
    );
    spareparts.splice(index, 1, value);
    const Content =
      spareparts && spareparts.length
        ? spareparts.reduce((str, currentValue, currentIndex) => {
            const currentString =
              (currentIndex !== 0 ? "\n" : "") +
              currentValue?.SparePartName +
              (currentValue?.Note ? ` ( ${currentValue?.Note} )` : "");
            const result = str + (!currentValue ? "" : currentString);
            return result;
          }, "")
        : "";
    this.props.change(QUOTATION_FORM_NAME, "Content", Content);
    if (!value) {
      this.props.change(
        QUOTATION_FORM_NAME,
        `QuotationSpareParts[${index}]`,
        {},
      );
    }
  };
  //#endregion

  //#region  logic START

  //#endregion

  render() {
    const { formLoading, defaultValue } = this.props;
    return (
      <QuotationForm
        {...this.state}
        {...this.props.options}
        UserPosition={this.props.UserPosition}
        defaultValue={defaultValue}
        formLoading={formLoading}
        onCloseModal={this.props.onCloseModal}
        onHandleSubmit={this.props.onHandleSubmit}
        onChangeSparepartIds={(value, index) =>
          this.onChangeSparepartIds(value, index)
        }
        toggleModalImage={this.toggleModalImage}
        onChangeImageSelectList={this.onChangeImageSelectList}
        indexEditImage={this.state.indexEditImage}
        allSparePartById={this.props.allSparePartById}
      />
    );
  }
}

QuotationFormContainer.propTypes = {
  onHandleSubmit: PropTypes.func,
  onCloseModal: PropTypes.func,
};

function mapStateToProps(state, props) {
  const quotationStatus = state.statusInfoStore.allStatus.filter(
    (status) =>
      status.StatusCategoryId === 11 || status.StatusCategoryId === 10,
  );
  const allSparePart = normalizeToOptions(
    state.SparePartStore.allData?.data?.data,
    "SparePartName",
  );
  return {
    ...state.quotationStore,
    options: {
      requesters: normalizeToOptions(state.userStore.users, "FullName"),
      assigneeOptions: normalizeToOptions(
        state.employeesReducer.listAll,
        composeDriverName,
      ),
      // pics: state.picStore.allPics,
      statuses: normalizeToOptions(quotationStatus, "StatusName"),
      allSparePart,
    },
    allSparePart,
    authUser: state.authStore,
    formData: retrieveFormValues(state, QUOTATION_FORM_NAME),
  };
}

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    fetchAllRequesters,
    change,
    actionGetStatusQuotation,
    actionGetAllSparePart,
    fetchImageEmail,
    actionGetStatusQuotationDetail,
    getEmployeesByPosition,
    actionGetAllUsers,
    actionGetAllStatus,
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(QuotationFormContainer);

const preUrrl = import.meta.env.REACT_APP_HOST_URL;
const processDataImage = (images) => {
  return images.map((item) => {
    const url = preUrrl + item.ImageUrl;
    return {
      ...item,
      src: url,
      thumbnail: url,
      thumbnailWidth: 253,
      thumbnailHeight: 180,
      name: item.Name,
      urlOrigin: item.ImageUrl,
      thumbnailCaption: item.Name,
      preview: url,
      type: "image",
      url,
    };
  });
};
