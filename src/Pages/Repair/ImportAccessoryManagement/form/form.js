import React from "react";
import { connect } from "react-redux";
import { Button, Col, Form, FormGroup, Label, Row } from "reactstrap";
import { actionGetAllEquipmentCategory } from "actions/repair/equipmentCategory";
import {
  actionGetAllSparePart,
  actionGetSparePartById,
  actionUpdateSellingPrice,
  actionGetUnitOfSparepart,
} from "actions/repair/sparePartsManagement";
import { getAllSuppier } from "actions/repair/supplier";
import { formatedNumber } from "commons/formatedNumber";
import { numberOf } from "commons/MathUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import { checkValueSelect, maxLength, required } from "commons/ValidateType";
import { validateField } from "commons/ValidateUtils";
import moment from "moment";
import { change, Field, getFormValues, reduxForm } from "redux-form";
import { OverlayWrapper } from "views/ConditionalWrapper";
import renderField from "views/CustomInput/ValidateField";
import FileInputContainer from "views/FileInput";
import renderCheckboxField from "views/FormComponent/renderCheckboxField";
import SearchableSelectInput from "views/FormComponent/SearchableSelectInput";

import { PaymentMethods } from "..";

import "Pages/Repair/ImportAccessoryManagement/style.css";
import httpClient from "HttpClient";

const max15 = maxLength(15);
const max9 = maxLength(9);
const max100 = maxLength(100);
const max250 = maxLength(250);
const maxValue = (max) => (value) =>
  value && value > max ? `Số nhập vào phải nhỏ hơn ${max}` : undefined;
const maxValue60 = maxValue(60);
const UNIT_TYPE = 3;

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      dataUnit: [],
      ExportPrice: "",
      isCheck: false,
      check2: true,
      allSparePart: [],
      advancedCodes: [],
    };
  }

  isNull(value) {
    if (value === null || value === undefined) {
      return true;
    }
    return false;
  }

  componentDidMount = () => {
    let { modalStatus } = this.props;
    // this.props.getAllSuppier(CUSTOMER_TYPE.SPAREPART_PROVIDER);
    // this.props.getAllEquipmentCategory();
    this.fetchAdvancedCodes();
    this.props.getUnitOfSparepart(UNIT_TYPE);

    this.props.getAllSparePart();
    this.props.dispatch(
      change(
        "importAccessoryManagement",
        "ExportPrice",
        this.isNull(this.props.initialValues.ExportPrice)
          ? ""
          : this.props.initialValues.ExportPrice,
      ),
    );
    if (modalStatus === "edit") {
      let ImportPrice = this.isNull(this.props.initialValues.ImportPrice)
        ? ""
        : this.props.initialValues.ImportPrice;
      let ExportPrice = this.isNull(this.props.initialValues.ExportPrice)
        ? ""
        : this.props.initialValues.ExportPrice;
      let isCheck = ImportPrice !== ExportPrice ? true : false;
      this.setState({
        isCheck: isCheck,
      });
    }
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isSparePartEmpty =
      nextProps !== undefined && nextProps.dataSparePart !== undefined
        ? false
        : true;
    let allSparePart = isSparePartEmpty
      ? []
      : nextProps.dataSparePart.data.data;

    let isUnitEmpty =
      nextProps.dataUnit !== undefined && nextProps.dataUnit.data !== undefined
        ? false
        : true;
    let dataUnit = isUnitEmpty ? [] : nextProps.dataUnit.data.data;

    // let isVehicleEmpty = nextProps !== undefined && nextProps.dataVehicles !== undefined ? false : true;
    // let allVehicles = isVehicleEmpty ? [] : nextProps.dataVehicles.data;

    allSparePart.map((e) => {
      e.value = e.Id;
      e.label = e.SparePartName;
      return e;
    });

    dataUnit.map((e) => {
      e.value = e.Id;
      e.label = e.UnitName;
      return e;
    });

    this.setState({
      allSparePart: allSparePart,
      dataUnit: dataUnit,
    });
  }

  fetchAdvancedCodes() {
    httpClient.get("/AdvancePaymentManaging/getAll").then((res) => {
      return this.setState({
        advancedCodes: normalizeToOptions(
          res?.data?.data,
          "AdvancePaymentCode",
        ),
      });
    });
  }

  onChangeSparePart = (e) => {
    if (e) {
      let value = e.value;
      const hasChild = e.HasChild;
      const EquipmentCategoryId = e.EquipmentCategoryId;

      this.props.getSparePartById(value);
      this.props.change("HasChild", hasChild);
      // if (hasChild) {
      //   this.props.change('Origination', null);
      // }
      this.props.change("SparePartCategoryId", EquipmentCategoryId);
    } else {
      this.props.change("HasChild", false);
      this.props.change("SparePartCategoryId", null);
    }
  };

  handleUpdatePrice = () => {
    let { modalStatus } = this.props;
    this.setState({
      isCheck: !this.state.isCheck,
    });
    if (modalStatus === "edit") {
      this.props.initialValues.isCheck = !this.state.isCheck;
    } else {
      let { ExportPrice } = this.state;
      this.props.dispatch(
        change("importAccessoryManagement", "ExportPrice", ExportPrice),
      );
    }
  };

  onHandleChangeExportPrice(e) {
    this.setState({
      ExportPrice: e.target.value,
    });
  }

  handleApplyPrice = (e) => {
    this.setState({
      isCheck: !this.state.isCheck,
    });
  };

  onChangeImportPrice = (e) => {
    const value = e.target.value.replaceAll(/,/g, "");
    const formatedValue = formatedNumber(value);
    this.props.change("ExportPrice", formatedValue);
  };

  onChangeEquipmentCategoryId() {
    this.props.change("SparePartId", null);
    this.props.change("HasChild", false);
  }

  onChangeFile = (value, imageFiles, isAddFile) => {
    this.props.change("imageFiles", value);
  };

  onChangeQuantityOffer = (e) => {
    this.props.change("Quantity", e.target.value);
  };

  render() {
    const {
      pristine,
      submitting,
      handleCloseModal,
      onHandleSubmit,
      modalStatus,
      suppliers,
      EquipmentCategory,
      invalid,
      initialValues,
      handleImport,
      formData,
    } = this.props;
    const isEditMode = modalStatus === "edit";

    const dataSuppliers = suppliers
      ? suppliers.map((el) => {
          return { value: el.Id, label: el.CustomerName };
        })
      : [];
    const { allSparePart, dataUnit } = this.state;

    const renderButtonImport = !initialValues.IsReceived;
    const readyForImport =
      formData?.CustomerId &&
      formData.ImportPrice &&
      formData.PaymentMethod &&
      formData.Quantity &&
      // formData.OrderNumber &&
      formData.SupplementDate
        ? true
        : false;
    const recordFormQuotation = formData?.SparePartComparisonId ? true : false;
    return (
      <OverlayWrapper active={this.props.isLoading}>
        <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
          {!initialValues.IsReceived ? (
            <Row>
              <Col>
                <FormGroup>
                  <Label for="note">
                    Số đề xuất <span className="text-danger"> * </span>
                  </Label>
                  <Field
                    name="Code"
                    type="text"
                    validate={[required]}
                    component={renderField}
                    label="Nhập số đề xuất"
                    disabled={isEditMode}
                  />
                </FormGroup>
              </Col>
            </Row>
          ) : null}
          <Row>
            <Col>
              <FormGroup>
                <Label for="accessoryName">
                  Loại phụ tùng
                  {/* <span className="text-danger"> * </span> */}
                </Label>
                <Field
                  type="select"
                  name="EquipmentCategoryId"
                  options={
                    EquipmentCategory
                      ? EquipmentCategory.map((e) => {
                          return {
                            value: e.Id,
                            label: e.Name,
                          };
                        })
                      : []
                  }
                  component={SearchableSelectInput}
                  placeholder="Chọn loại phụ tùng"
                  // validate={checkValueSelect}
                  disabled={isEditMode}
                  onChange={(value) => this.onChangeEquipmentCategoryId()}
                ></Field>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="accessoryName">
                  Phụ tùng <span className="text-danger"> * </span>
                </Label>
                <Field
                  type="select"
                  name="SparePartId"
                  options={allSparePart.filter(
                    (equipment) =>
                      equipment.EquipmentCategoryId ===
                      getValue(this.props.formData?.EquipmentCategoryId),
                  )}
                  component={SearchableSelectInput}
                  placeholder="Chọn phụ tùng"
                  validate={checkValueSelect}
                  disabled={isEditMode}
                  onChange={this.onChangeSparePart}
                ></Field>
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="CustomerId">
                  Nhà cung cấp{" "}
                  <span
                    className={
                      !initialValues.IsReceived ? "text-warning" : "text-danger"
                    }
                  >
                    {" "}
                    *{" "}
                  </span>
                </Label>
                <Field
                  type="select"
                  name="CustomerId"
                  options={dataSuppliers}
                  component={SearchableSelectInput}
                  placeholder="Nhà cung cấp"
                  // validate={checkCustomerId}
                  disabled={recordFormQuotation}
                ></Field>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="note">Xuất xứ</Label>
                <Field
                  name="Origination"
                  type="text"
                  validate={max100}
                  component={renderField}
                  label="Nhập xuất xứ"
                  // disabled={disableCustomer}
                />
              </FormGroup>
            </Col>
          </Row>
          {/* {
            (initialValues?.ApprovedStatus?.Id === APPROVED_STATUS_ID || initialValues.IsReceived) && (
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="SupplementDate">
                      Ngày nhập <span className="text-danger"> * </span>
                    </Label>
                    <Field
                      name="SupplementDate"
                      type="date"
                      component={renderField}
                      validate={required}
                      label="Ngày nhập"
                      disabled={isApprovalDisableEdit}
                    />
                  </FormGroup>
                </Col>
              </Row>
            )
          } */}
          <Row>
            {!initialValues.IsReceived || initialValues.QuantityOffer ? (
              <Col>
                <FormGroup>
                  <Label for="QuantityOffer">
                    Số lượng duyệt <span className="text-danger"> * </span>
                  </Label>
                  <Field
                    name="QuantityOffer"
                    type="text"
                    validate={[required, max9]}
                    component={renderField}
                    label="Nhập số lượng"
                    disabled={recordFormQuotation}
                    onChange={this.onChangeQuantityOffer}
                    normalize={(value) => formatedNumber(value)}

                    // disabled
                  />
                </FormGroup>
              </Col>
            ) : null}
            <Col>
              <FormGroup>
                <Label for="ImportPrice">Đơn vị tính</Label>
                <Field
                  type="select"
                  name="Unit"
                  options={dataUnit}
                  component={SearchableSelectInput}
                  placeholder="Đơn vị tính"
                ></Field>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="ImportPrice">
                  ĐG nhập (VNĐ){" "}
                  <span
                    className={
                      !initialValues.IsReceived ? "text-warning" : "text-danger"
                    }
                  >
                    {" "}
                    *{" "}
                  </span>
                </Label>
                <Field
                  name="ImportPrice"
                  // name = "UnitPriceEntered"
                  type="text"
                  validate={[max15]}
                  component={renderField}
                  label="Nhập giá"
                  normalize={(value) => formatedNumber(value)}
                  onChange={(e) => this.onChangeImportPrice(e)}
                  // disabled={isApproving}
                  disabled={recordFormQuotation}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for=" ExportPrice">ĐG xuất (VNĐ)</Label>
                <Field
                  name="ExportPrice"
                  type="text"
                  validate={[max15]}
                  component={renderField}
                  label="Nhập giá xuất"
                  // props={{ disabled: readOnly }}
                  // onChange={e => this.onHandleChangeSellingPrice(e)}
                  normalize={(value) => formatedNumber(value)}
                  // disabled={isApproving}
                />
              </FormGroup>
            </Col>{" "}
            <Col>
              <FormGroup>
                <Label for="SupplementDate">
                  Ngày nhập{" "}
                  <span
                    className={
                      !initialValues.IsReceived ? "text-warning" : "text-danger"
                    }
                  >
                    {" "}
                    *{" "}
                  </span>
                </Label>
                <Field
                  name="SupplementDate"
                  type="date"
                  component={renderField}
                  label="Ngày nhập"
                  // disabled={isApprovalDisableEdit}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            {/* <Col>
              <FormGroup>
                <Field
                  label="Cập nhật giá xuất"
                  name="Apply"
                  idName="Apply"
                  type="checkbox"
                  component={renderCheckboxField}
                  onChange={(e) => this.handleApplyPrice(e)}
                  checked={this.state.isCheck}
                // isDisable={modalStatus === 'edit' ? true : false}
                />
              </FormGroup>
            </Col> */}
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="Quantity">
                  Số lượng thu mua{" "}
                  <span
                    className={
                      !initialValues.IsReceived ? "text-warning" : "text-danger"
                    }
                  >
                    {" "}
                    *{" "}
                  </span>
                  {/* <span className="text-danger"> * </span> */}
                </Label>
                <Field
                  name="Quantity"
                  type="text"
                  validate={[max9]}
                  component={renderField}
                  label="Nhập số lượng"
                  normalize={(value) => formatedNumber(value)}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="PaymentAmount">Số tiền thanh toán</Label>
                <Field
                  name="PaymentAmount"
                  type="text"
                  validate={[max15]}
                  component={renderField}
                  label="Nhập số tiền thanh toán"
                  normalize={(value) => formatedNumber(value)}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="PaymentDate">Ngày thanh toán</Label>
                <Field
                  name="PaymentDate"
                  type="date"
                  component={renderField}
                  label="Ngày thanh toán"
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label>
                  Phương thức thanh toán{" "}
                  <span
                    className={
                      !initialValues.IsReceived ? "text-warning" : "text-danger"
                    }
                  >
                    {" "}
                    *{" "}
                  </span>
                </Label>
                <Field
                  name="PaymentMethod"
                  type="select"
                  component={SearchableSelectInput}
                  placeholder="Chọn PTTT"
                  options={PaymentMethods}

                  // validate={[checkValueSelect]}
                  // disabled={recordFormQuotation}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            {/* {(!initialValues.IsReceived || (initialValues.IsReceived && initialValues.OrderNumber)) && ( */}
            <Col>
              <FormGroup>
                <Label for="note">Số hóa đơn</Label>
                <Field
                  name="OrderNumber"
                  type="text"
                  component={renderField}
                  label="Nhập số hóa đơn"
                  // validate={[required]}
                />
              </FormGroup>
            </Col>{" "}
            <Col>
              <FormGroup>
                <Label for="accessoryName">
                  Mã tạm ứng
                  {/* <span className="text-danger"> * </span> */}
                </Label>
                <Field
                  type="select"
                  name="AdvancePaymentManagingId"
                  options={this.state.advancedCodes}
                  component={SearchableSelectInput}
                  placeholder="Chọn mã tạm ứng"
                ></Field>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="WarrantyPeriod">Hạn bảo hành (tháng)</Label>
                <Field
                  name="WarrantyPeriod"
                  type="text"
                  validate={[maxValue60]}
                  component={renderField}
                  label="Nhập hạn bảo hành"
                  // props={{ disabled: readOnly }}
                  // onChange={e => this.onHandleChangeSellingPrice(e)}
                  normalize={(value) => numberOf(value)}
                  // disabled={isApproving}
                />
              </FormGroup>
            </Col>
            <Col style={{ marginTop: "auto" }}>
              <FormGroup>
                <Field
                  label="Có chi tiết vật tư ? "
                  name="HasChild"
                  idName="HasChild"
                  type="checkbox"
                  component={renderCheckboxField}
                  // onChange={(e) => this.handleApplyPrice(e)}
                  // checked={this.state.isCheck}
                  isDisable={true}
                />
              </FormGroup>
            </Col>
            {/* )} */}
            {/* <Col>
              <FormGroup>
                <Label for="SupplementDate">
                  Ngày nhập <span className={!initialValues.IsReceived ? 'text-warning' : 'text-danger'}> * </span>
                </Label>
                <Field
                  name="SupplementDate"
                  type="date"
                  component={renderField}
                  label="Ngày nhập"
                  // disabled={isApprovalDisableEdit}
                />
              </FormGroup>
            </Col> */}
          </Row>

          <FormGroup>
            <Label>File đính kèm</Label>
            <Field
              component={FileInputContainer}
              name="imageFiles"
              imageFiles={this.props.formData?.imageFiles}
              // onChangeFile={this.onChangeFile}
              // disabled={disableDropZone}
              accept="image/*"
            />
          </FormGroup>
          <FormGroup>
            <Label for="note">Ghi chú</Label>
            <Field
              name="Note"
              type="textarea"
              validate={max250}
              component={renderField}
              label=""
            />
          </FormGroup>
          <FormGroup className="submitSection">
            {renderButtonImport ? (
              <Button
                className="submitBtn float-right"
                // type="submit"
                color="info"
                onClick={this.props.handleSubmit(handleImport)}
                disabled={!readyForImport}
              >
                <i className="fa fa-save"></i>&nbsp; Nhập kho
              </Button>
            ) : null}
            <Button
              className="submitBtn float-right"
              type="submit"
              disabled={submitting || pristine || invalid}
              color="success"
            >
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            <Button
              className="submitBtn float-right ml-2"
              color="secondary"
              onClick={() => handleCloseModal()}
            >
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
          </FormGroup>
        </Form>
      </OverlayWrapper>
    );
  }
}

const parseDateDisplay = (value) => {
  let date = new Date();
  if (value === undefined || value === null) {
    return;
  } else {
    date = value.slice(0, 10);
    return date;
  }
};

const initDateNow = () => {
  return moment().format("YYYY-MM-DD");
};
const getImages = (files) => {
  return files.map((item) => {
    return {
      ...item,
      name: item.Name,
      preview: `${import.meta.env.REACT_APP_HOST_URL}/${item.Url}`,
      size: item.Size,
      type: "image",
    };
  });
};

const mapStateToProps = (state, props) => {
  // const SupplementDate =
  //   props.modalStatus === 'edit'
  //     ? props.defaultValue.SupplementDate
  //       ? parseDateDisplay(props.defaultValue.SupplementDate)
  //       : initDateNow()
  //     : initDateNow();
  const SupplementDate =
    props.modalStatus === "edit"
      ? props?.defaultValue?.SupplementDate
        ? parseDateDisplay(props?.defaultValue?.SupplementDate)
        : moment().format("yyyy-MM-DD")
      : moment().format("yyyy-MM-DD");
  const PaymentDate =
    props.modalStatus === "edit"
      ? props?.defaultValue?.PaymentDate
        ? parseDateDisplay(props?.defaultValue?.PaymentDate)
        : initDateNow()
      : initDateNow();
  const sparePartCategoryId =
    props.modalStatus === "edit"
      ? props?.defaultValue &&
        props?.defaultValue?.SparePart &&
        props?.defaultValue?.SparePart.EquipmentCategoryId
        ? props?.defaultValue?.SparePart?.EquipmentCategoryId
        : null
      : null;
  const formData = getFormValues("importAccessoryManagement")(state);
  return {
    ...props,
    form: undefined,
    formData: formData,
    initialValues: {
      ...props?.defaultValue,
      SupplementDate: SupplementDate,
      SparePartCategoryId: sparePartCategoryId,
      EquipmentCategoryId: props?.defaultValue?.SparePart?.EquipmentCategoryId,
      HasChild: props?.defaultValue?.SparePart?.HasChild,
      Code: props.defaultValue?.SparePartOrder?.Code,
      PaymentMethod: props.defaultValue?.PaymentMethod
        ? props.defaultValue?.PaymentMethod
        : 1,
      IsReceived: props.IsReceived,
      imageFiles: props.defaultValue?.FileDetails
        ? getImages(props.defaultValue.FileDetails)
        : null,
      ImportPrice: props.defaultValue?.ImportPrice
        ? formatedNumber(props.defaultValue?.ImportPrice)
        : 0,
      ExportPrice: formatedNumber(props.defaultValue?.ExportPrice),
      Quantity: formatedNumber(props.defaultValue?.Quantity),
      QuantityOffer: formatedNumber(props.defaultValue?.QuantityOffer),
      PaymentAmount: formatedNumber(props.defaultValue?.PaymentAmount),
      PaymentDate,
    },
    sparePartById: state.SparePartStore.sparePartById,
    ExportPrice: state.SparePartStore.SellingPrice,
    isLoading: state.SparePartStore.isLoading,
    suppliers: state.supplierStore.suppliers,
    enableReinitialize: true,
    EquipmentCategory: state.EquipmentCategoryStore.EquipmentCategory,
    dataSparePart: state.SparePartStore.allData,
    dataUnit: state.SparePartStore.dataUnit,
  };
};

export const mapDispatchToProps = (dispatch) => {
  return {
    getSparePartById: (id) => dispatch(actionGetSparePartById(id)),
    updateSellingPrice: (SellingPrice) =>
      dispatch(actionUpdateSellingPrice(SellingPrice)),
    getAllSuppier: (id) => dispatch(getAllSuppier(id)),
    getAllEquipmentCategory: () => dispatch(actionGetAllEquipmentCategory()),
    getUnitOfSparepart: (id) => dispatch(actionGetUnitOfSparepart(id)),
    getAllSparePart: actionGetAllSparePart,
  };
};
function validate(values, props) {
  const errors = {};
  //   const readyForImport =
  //     (values?.ApprovedStatus?.Id && values.ApprovedStatus.Id === APPROVED_STATUS_ID) || values.IsReceived;
  // validateField(values, 'RequesterId', [required], errors);
  // validateField(values, 'RequestDate', [required], errors);
  // validateField(values, 'ApprovedStatusId', [required], errors);
  // validateField(values, 'Code', [required], errors)
  // validateField(values, 'CodeApproval', [required], errors)
  // validateField(values, 'Subject', [required], errors)
  const IsReceived = values.IsReceived;
  if (IsReceived) {
    validateField(values, "PaymentMethod", [required], errors);
    validateField(values, "CustomerId", [required], errors);
    validateField(values, "ImportPrice", [required], errors);
    validateField(values, "Quantity", [required], errors);

    validateField(values, "SupplementDate", [required], errors);
  }
  // if (props.initialValues.OrderNumber) {
  //   validateField(values, 'OrderNumber', [required], errors);
  // }
  // if (readyForImport) {
  //   validateField(values, 'ImportPrice', [required], errors);
  // }
  return errors;
}
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(
  reduxForm({
    form: "importAccessoryManagement",
    validate,
  })(MyForm),
);
