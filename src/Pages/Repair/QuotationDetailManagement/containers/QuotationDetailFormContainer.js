// import library
import React, { Component } from 'react';
import { connect } from 'react-redux';
// import actions
import {
  actionGetAllCustomersByType,
  actionGetStatusQuotationDetail,
  actionGetUnitTypeByCategory,
  fetchAllApprovalStatuses
} from 'actions';
import { actionGetAllEquipmentCategory } from 'actions/repair/equipmentCategory';
import { actionGetAllSparePart } from 'actions/repair/sparePartsManagement';
import { convertPriceNumber, convertToNumber } from 'commons/formatedNumber';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { normalizeToOptions } from 'commons/SelectUtils';
//import custom utils
import { dispatchFunctionMap, retrieveFormValues } from 'commons/utils';
// import custom components
import { QUOTATION_DETAIL_FORM_NAME,QuotationDetailForm } from 'Pages/Repair/QuotationDetailManagement/components';
import { WAITING_APPROVAL_STATUS } from 'Pages/Repair/QuotationDetailManagement/components/QuotationDetailForm';
import PropTypes from 'prop-types';
import { change } from 'redux-form';

class QuotationDetailFormContainer extends Component {
  //#region life cycle
  constructor(props) {
    super(props);
    this.state = {
      loading: true
    };
  }
  componentDidMount() {
    Promise.allSettled([
      this.props.actionGetAllEquipmentCategory(),
      this.props.actionGetAllSparePart(),
      this.props.actionGetUnitTypeByCategory(3),
      this.props.actionGetAllCustomersByType(4),
      this.props.actionGetStatusQuotationDetail()
    ]).catch((err) => {
      const {
        alertMessage,
        alertMessageCustomer,
        alertMessageEquipment,
        alertMessageUnit,
        alertMessageSparePart
      } = this.props;
      this.toastError(
        alertMessage || alertMessageCustomer || alertMessageEquipment || alertMessageUnit || alertMessageSparePart
      );
    });
  }
  //#endregion

  //#region  logic START
  onChangeSparePart = (value) => {
    const unit = value?.Unit || null;
    this.props.change(QUOTATION_DETAIL_FORM_NAME, 'UnitId', unit);
  };
  onChangeEquipment = (value) => {
    if (value !== this.props.formData?.EquipmentCategoryId) {
      this.props.change(QUOTATION_DETAIL_FORM_NAME, 'SparePartId', null);
      this.props.change(QUOTATION_DETAIL_FORM_NAME, 'UnitId', null);
    }
  };
  onAddNewField = () => {
    const SparePartComparisons = [...this.props.formData.SparePartComparisons, { CustomerId: null }];
    this.props.change(QUOTATION_DETAIL_FORM_NAME, 'SparePartComparisons', SparePartComparisons);
  };
  onRemoveField = (index) => {
    const lengthSparePartComparisons = this.props.formData.SparePartComparisons?.length;
    let SparePartComparisons = [];
    if ((index = lengthSparePartComparisons - 1)) {
      SparePartComparisons = this.props.formData.SparePartComparisons.slice(0, index);
    } else {
      let SparePartComparisons1 = this.props.formData.SparePartComparisons.slice(0, index);
      let SparePartComparisons2 = this.props.formData.SparePartComparisons.slice(index + 1);
      SparePartComparisons = SparePartComparisons1.concat(SparePartComparisons2);
    }

    this.props.change(QUOTATION_DETAIL_FORM_NAME, 'SparePartComparisons', SparePartComparisons);
  };
  onChangeUnitPrice = (e, index) => {
    const unitPrice = convertPriceNumber(e.target.value);
    const quantity = convertToNumber(this.props.formData.SparePartComparisons[index].Quantity);
    const totalAmountRound = Math.round(quantity * unitPrice);
    const totalAmountFormat = formatNumberToReadableString(totalAmountRound);
    this.props.change(QUOTATION_DETAIL_FORM_NAME, `SparePartComparisons[${index}].TotalMoney`, totalAmountFormat);
  };
  changeQuantity = (e, field, index) => {
    const quantity = convertToNumber(e.target.value);
    const unitPrice = convertToNumber(this.props.formData.SparePartComparisons[index].UnitPrice);
    const totalAmountFormat = formatNumberToReadableString(quantity * unitPrice);
    this.props.change(QUOTATION_DETAIL_FORM_NAME, `SparePartComparisons[${index}].TotalMoney`, totalAmountFormat);
  };
  //#endregion

  render() {
    const { formLoading, defaultValue } = this.props;
    return (
      <QuotationDetailForm
        {...this.props.options}
        defaultValue={defaultValue}
        formLoading={formLoading}
        onCloseModal={this.props.onCloseModal}
        onHandleSubmit={this.props.onHandleSubmit}
        onChangeSparePart={this.onChangeSparePart}
        onChangeEquipment={this.onChangeEquipment}
        onAddNewField={this.onAddNewField}
        onRemoveField={this.onRemoveField}
        onChangeUnitPrice={this.onChangeUnitPrice}
        changeQuantityOffer={this.changeQuantity}
      />
    );
  }
}

QuotationDetailFormContainer.propTypes = {
  onHandleSubmit: PropTypes.func,
  onCloseModal: PropTypes.func
};

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, QUOTATION_DETAIL_FORM_NAME);
  const allSparePart = normalizeToOptions(state.SparePartStore.allData?.data?.data, 'SparePartName');
  const EquipmentCategory = normalizeToOptions(state.EquipmentCategoryStore.EquipmentCategory, 'Name');
  const UnitType = normalizeToOptions(state.unitTypeStore.unitType?.data, 'UnitName');
  const Customer = normalizeToOptions(state.customerStore?.allCustomersByType?.data, 'CustomerName');
  const statuses = normalizeToOptions(state.statusInfoStore.quotationDetailStatuses, 'StatusName');
  const allStatus = normalizeToOptions(state.statusInfoStore.quotationDetailStatuses, 'StatusName');
  return {
    ...state.quotationDetailStore,
    options: {
      approvalStatuses: [],
      allSparePart,
      EquipmentCategory,
      UnitType,
      Customer,
      statuses,
      allStatus
      // allSparePart: state.SparePartStore.allData?.data?.data,
      // EquipmentCategory: state.EquipmentCategoryStore.EquipmentCategory
    },
    formData,
    alertMessageEquipment: state.EquipmentCategoryStore.msg,
    alertMessageSparePart: state.SparePartStore.msg,
    alertMessageUnit: state.unitTypeStore.msg,
    alertMessageCustomer: state.customerStore.msg
  };
}

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    fetchAllApprovalStatuses,
    actionGetAllSparePart,
    actionGetAllEquipmentCategory,
    actionGetUnitTypeByCategory,
    change,
    actionGetAllCustomersByType,
    actionGetStatusQuotationDetail
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(QuotationDetailFormContainer);
