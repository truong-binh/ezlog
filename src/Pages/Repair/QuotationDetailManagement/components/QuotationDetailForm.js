// import library
import React, { Component, Fragment } from "react";
import { connect } from "react-redux";
import { Button, CardBody, Col, Form, FormGroup, Label, Row } from "reactstrap";
import {
  formatNumberToReadableString,
  normalizeInputToReadableString,
} from "commons/MathUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import { retrieveFormValues } from "commons/utils";
import {
  hasMaxLength,
  hasMaxValue,
  required,
  validateField,
} from "commons/ValidateUtils";
import { BTN_SAVE_DRAFT, BTN_WAIT_QUOTATION_APPROVAL } from "const/common";
import _ from "lodash";
import moment from "moment";
import PropTypes from "prop-types";
import { Field, FieldArray, reduxForm } from "redux-form";
// import custom components
import { OverlayWrapper } from "views/ConditionalWrapper";
import {
  renderField,
  SearchableSelectInput,
} from "views/FormComponent/CustomInput";

// import { WAITING_APPROVAL_STATUS } from './QuotationDetailApprovalForm';
import SparePartComparisonsGroup, {
  IMPORTED_WAREHOUSE,
  MAX_CUSTOMER,
} from "./SparePartComparisonsGroup";

export const QUOTATION_DETAIL_FORM_NAME = "QuotationDetailForm";
export const APPROVED_STATUS_QUOTATION = 43;
export const WAITING_APPROVAL_STATUS = 42;
const DRAFT_QUOTE = [61, 62];
class QuotationDetailForm extends Component {
  //#region render START
  renderQuotationDetailInfo() {
    const {
      EquipmentCategory,
      allSparePart,
      approvalStatuses,
      formData,
      UnitType,
      Customer,
      Suppliers,
      typeForm,
      quotation,
    } = this.props;
    const isEdit = this.props.defaultValue?.Id;
    // const isApproved = this.props.defaultValue?.ApprovalStatusId === APPROVED_STATUS_QUOTATION;
    const isApprovalForm = typeForm === "approval";
    const isImportWareHouse =
      this.props.initialValues?.ApprovalStatusId === IMPORTED_WAREHOUSE;
    // const isComplete = quotation?.QuotationStatus === COMPLETE_STATUS_ID;
    // const statusComplete = this.props.allStatus.find((item) => item.Id === COMPLETE_STATUS_ID);
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="EquipmentCategoryId">Loại vật tư</Label>
              <Field
                name="EquipmentCategoryId"
                component={SearchableSelectInput}
                options={EquipmentCategory}
                placeholder="Chọn loại vật tư"
                onChange={(value) => this.props.onChangeEquipment(value)}
                disabled={isEdit}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="SparePartId">
                Tên vật tư <span className="text-danger"> * </span>
              </Label>
              <Field
                name="SparePartId"
                component={SearchableSelectInput}
                options={allSparePart?.filter(
                  (equipment) =>
                    equipment.EquipmentCategoryId ===
                    getValue(formData?.EquipmentCategoryId),
                )}
                placeholder="Chọn vật tư"
                onChange={(value) => this.props.onChangeSparePart(value)}
                disabled={isEdit}
              />
            </FormGroup>
          </Col>
          {/* </Row>
        <Row form> */}
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="UnitId">
                Đơn vị <span className="text-danger"> * </span>
              </Label>
              <Field
                name="UnitId"
                component={SearchableSelectInput}
                options={UnitType}
                placeholder="Chọn đơn vị"
                disabled={isEdit}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="UnitId">
                Số lượng đề xuất <span className="text-danger"> * </span>
              </Label>
              <Field
                name="Quantity"
                component={renderField}
                // options={UnitType}
                label="Nhập số lượng đề xuất"
                normalize={normalizeInputToReadableString}
                // disabled={isEdit}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup className="float-select">
              <Label for="approvalStatus">
                Trạng thái <span className="text-danger"> * </span>
              </Label>
              {/* {isImportWareHouse ? (
                        <Input value={statusComplete?.label} disabled />
                      ) : ( */}
              <Field
                name="ApprovalStatusId"
                component={SearchableSelectInput}
                options={this.props.statuses}
                placeholder="Chọn trạng thái"
                disabled={!isApprovalForm || isImportWareHouse}
              />
              {/* )} */}
            </FormGroup>
          </Col>
        </Row>
        <FieldArray
          name="SparePartComparisons"
          component={SparePartComparisonsGroup}
          Customer={Suppliers}
          onAddNewField={this.props.onAddNewField}
          onRemoveField={this.props.onRemoveField}
          onChangeUnitPrice={this.props.onChangeUnitPrice}
          // formData={this.props.formData}
          // isApproved={isApproved}
          isApprovalForm={isApprovalForm}
          isEdit={isEdit}
          changeQuantityOffer={this.props.changeQuantityOffer}
          statuses={this.props.statuses}
          // isComplete={isComplete}
          QuantityOffer={this.props.formData?.Quantity}
          // statusComplete={statusComplete}
        />
      </Fragment>
    );
  }

  renderFooterButton() {
    const {
      invalid,
      pristine,
      submitting,
      onCloseModal,
      onHandleSubmit,
      handleSubmit,
      formLoading,
      formData,
    } = this.props;
    const draftQuote = DRAFT_QUOTE.includes(
      getValue(formData.ApprovalStatusId),
    );
    return (
      <Fragment>
        {/* footer */}
        <div>
          <Button
            className="float-right  mt-2"
            color="success"
            // type="submit"
            disabled={invalid || submitting || pristine || formLoading}
            onClick={handleSubmit((values) => onHandleSubmit(values))}
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          {draftQuote ? (
            <Button
              className="float-right  mt-2"
              color="success"
              // type="submit"
              disabled={invalid || submitting || pristine || formLoading}
              onClick={handleSubmit((values) =>
                onHandleSubmit({ ...values, BTN_WAIT_QUOTATION_APPROVAL }),
              )}
            >
              <i className="fa fa-save"></i>&nbsp; Chờ duyệt báo giá
            </Button>
          ) : (
            <Button
              className="float-right  mt-2"
              color="success"
              // type="submit"
              disabled={invalid || submitting || pristine || formLoading}
              onClick={handleSubmit((values) =>
                onHandleSubmit({ ...values, BTN_SAVE_DRAFT }),
              )}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu báo giá nháp
            </Button>
          )}

          <Button
            className="float-right  mt-2"
            color="secondary"
            onClick={() => onCloseModal()}
          >
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </div>
      </Fragment>
    );
  }

  render() {
    const { onHandleSubmit, handleSubmit, formLoading } = this.props;
    return (
      <div>
        <OverlayWrapper active={formLoading}>
          <CardBody>
            <Form
              id="form-create-driver"
              onSubmit={handleSubmit((values) => onHandleSubmit(values))}
            >
              {this.renderQuotationDetailInfo()}

              {this.renderFooterButton()}
            </Form>
          </CardBody>
        </OverlayWrapper>
      </div>
    );
  }
  //#endregion
}

QuotationDetailForm.propTypes = {
  onCloseModal: PropTypes.func,
  onHandleSubmit: PropTypes.func,
  defaultValue: PropTypes.object,
  formLoading: PropTypes.bool,
  onChangeSparePart: PropTypes.func,
  onChangeEquipment: PropTypes.func,
  onAddNewField: PropTypes.func,
  onRemoveField: PropTypes.func,
  onChangeUnitPrice: PropTypes.func,
  changeQuantityOffer: PropTypes.func,
};

function getInitialValues(state, props) {
  const quotation = state.quotationStore.quotationRequest;
  const SparePartComparisonsDefault = [
    {
      // ApprovalStatusId: WAITING_APPROVAL_STATUS
      // Quantity: quotation?.QuantityOffer
    },
  ];
  const SparePartComparisons =
    props.defaultValue?.ListSparePartComparisons &&
    props.defaultValue?.ListSparePartComparisons.length
      ? props.defaultValue.ListSparePartComparisons.map((item) => {
          return {
            ...item,
            UnitPrice: formatNumberToReadableString(item.UnitPrice),
            TotalMoney: formatNumberToReadableString(item.TotalMoney),
            Files: getImages(item.SparePartComparisonResource),
            ApprovalStatusId: item.ApprovalStatusId ?? WAITING_APPROVAL_STATUS,
            // Quantity: item?.Id ? item.Quantity : quotation.QuantityOffer
            // Files :
          };
        })
      : SparePartComparisonsDefault;
  const initialValues = {
    ...props.defaultValue,
    ApprovalDate: props.defaultValue?.ApprovalDate
      ? moment(props.defaultValue.ApprovalDate).format("YYYY-MM-DD")
      : null,
    SparePartComparisons: SparePartComparisons,
    EquipmentCategoryId: props.defaultValue?.SparePartInfo?.EquipmentCategoryId,
    Quantity: props.defaultValue.Id
      ? props.defaultValue.Quantity
      : quotation.QuantityOffer || null,
    ApprovalStatusId:
      props.defaultValue?.ApprovalStatusId || WAITING_APPROVAL_STATUS,
  };
  return initialValues;
}

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, QUOTATION_DETAIL_FORM_NAME);
  const isFullSupplier =
    state.quotationDetailStore.QuotationSuppliers &&
    state.quotationDetailStore.QuotationSuppliers.length >= MAX_CUSTOMER;
  let QuotationSuppliersDefault =
    state.quotationDetailStore.QuotationSuppliers?.map((item) => {
      return item.Supplier;
    });
  QuotationSuppliersDefault = QuotationSuppliersDefault.slice(0, MAX_CUSTOMER);
  let Suppliers = isFullSupplier ? QuotationSuppliersDefault : props.Customer;
  Suppliers = normalizeToOptions(Suppliers, "CustomerName");
  const quotation = state.quotationStore.quotationRequest;
  const initialValues = getInitialValues(state, props);
  return {
    initialValues,
    formData,
    Suppliers,
    QuotationSuppliersDefault,
    typeForm: state.quotationDetailStore.typeForm,
    quotation,
    // select options END
  };
}

const checkFullSupplier = (field) => (value) => {
  return `Vượt quá số lượng ${MAX_CUSTOMER} nhà cung cấp cho phép`;
};

function validate(values, props) {
  const errors = {};
  // validateField(values, 'ApprovalQuantity', [required(), hasMaxValue('', 999999999)], errors);
  // validateField(values, 'ApprovalUnitPrice', [required(), hasMaxValue('', 999999999)], errors);
  validateField(
    values,
    "Quantity",
    [required(), hasMaxLength("Quantity", 12)],
    errors,
  );
  validateField(values, "UnitId", [required()], errors);

  validateField(values, "EquipmentCategoryId", [required()], errors);
  validateField(values, "SparePartId", [required()], errors);

  if (values.SparePartComparisons && values.SparePartComparisons.length) {
    const QuotationArrayErrors = [];
    //merge Quotation Suppliers and SparePartComparisons Suppliers
    let QuotationSuppliersPreExisting = props.QuotationSuppliersDefault;
    const SparePartComparisonSuppliers = values?.SparePartComparisons?.reduce(
      (arr, item) => (item.SupplierId ? [...arr, item.SupplierId] : arr),
      [],
    );
    const QuotationSuppliers = _.uniqBy(
      [...QuotationSuppliersPreExisting, ...SparePartComparisonSuppliers],
      "Id",
    );
    // limit MAX_CUSTOMER element
    const QuotationSuppliersLimit = QuotationSuppliers.slice(0, MAX_CUSTOMER);
    // find supplier if not in QuotationSuppliers and throw error
    values.SparePartComparisons.forEach((item, index) => {
      // find supplier if not in QuotationSuppliers
      const memberErrors = {};
      const SupplierId = getValue(item.SupplierId);
      const SupplierInQuotationSuppliers = QuotationSuppliersLimit.find(
        (itemFind) => (getValue(itemFind) || itemFind?.Id) == SupplierId,
      );
      // throw error
      if (!SupplierInQuotationSuppliers && SupplierId) {
        validateField(
          item,
          "SupplierId",
          [checkFullSupplier(), required()],
          memberErrors,
        );
      } else {
        validateField(item, "SupplierId", [required()], memberErrors);
      }
      validateField(item, "UnitPrice", [required()], memberErrors);
      validateField(
        item,
        "Description",
        [hasMaxLength("Description", 250)],
        memberErrors,
      );
      // if (item.QuantityOffer || props.typeForm) {
      validateField(
        item,
        "Quantity",
        [hasMaxValue("Quantity", 999999999), quantityWhenApproved(item)],
        memberErrors,
      );
      // }
      QuotationArrayErrors[index] = memberErrors;
    });

    errors.SparePartComparisons = QuotationArrayErrors;
  }

  return errors;
}

const quantityWhenApproved = (values) => (value) => {
  const isApproved =
    getValue(values.ApprovalStatusId) === APPROVED_STATUS_QUOTATION;
  const valid = (isApproved && value >= 0) || !isApproved;
  return valid ? undefined : "Phải nhập số lớn hơn 0";
};

export default connect(mapStateToProps)(
  reduxForm({ form: QUOTATION_DETAIL_FORM_NAME, validate })(
    QuotationDetailForm,
  ),
);
const getImages = (files) => {
  return files.map((item) => {
    return {
      ...item,
      name: item.FileName,
      preview: `${import.meta.env.REACT_APP_HOST_URL}/${item.FileUrl}`,
      // size: item.Size,
      type: item.FileType,
    };
  });
};
