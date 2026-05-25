import React from "react";
import { connect } from "react-redux";
import { Button, Col, Form, FormGroup, Label, Row } from "reactstrap";
import {
  getDataSparepartDetailPerpage,
  resetSparepartDetail,
} from "actions/repair/sparepartDetail";
import { actionGetUnitOfSparepart } from "actions/repair/sparePartsManagement";
import { formatedNumber } from "commons/formatedNumber";
import { getValue } from "commons/SelectUtils";
import { isNull, isNullOrEmpty, retrieveFormValues } from "commons/utils";
import { checkValueSelect, maxLength, required } from "commons/ValidateType";
import { EQUIPMENTCATEGORY_MAINTENANCE_ID } from "const/common";
import moment from "moment";
import { Field, reduxForm } from "redux-form";
import renderField from "views/CustomInput/ValidateField";
import FileInputContainer from "views/FileInput";
import renderCheckboxField from "views/FormComponent/renderCheckboxField";
import SearchableSelectInput from "views/FormComponent/SearchableSelectInput";

import "Pages/Repair/AccessoryManagement/style.css";

const max20 = maxLength(20);
const max100 = maxLength(100);
const max250 = maxLength(250);
const UNIT_TYPE = 3;
const ORTHER_SPARE_PART = 2;
const SAVE_AND_CONTINUE = true;
class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      dataUnit: [],
      isDisableCheckbox: false,
    };
  }

  componentDidMount = () => {
    this.props.getUnitOfSparepart(UNIT_TYPE);
    if (this.props.idForCheckbox) {
      this.props.getDataSparepartDetailPerpage(
        "",
        this.props.idForCheckbox,
        1,
        20,
      );
    }

    if (
      this.props.initialValues?.EquipmentCategoryId &&
      this.props.EquipmentCategory &&
      this.props.modalStatus !== "edit"
    ) {
      const EquipmentCategoryDefault = this.props.EquipmentCategory.find(
        (item) => item.Id === this.props.initialValues?.EquipmentCategoryId,
      );
      const code = EquipmentCategoryDefault
        ? EquipmentCategoryDefault.Name +
          " " +
          moment().format("YYMMDDHHmmssss")
        : null;
      this.props.change("SparePartCode", code);
    }
  };

  componentWillUnmount() {
    this.props.resetSparepartDetail();
  }

  UNSAFE_componentWillReceiveProps = (nextProps) => {
    let isUnitEmpty =
      nextProps.dataUnit !== undefined && nextProps.dataUnit.data !== undefined
        ? false
        : true;
    let dataUnit = isUnitEmpty ? [] : nextProps.dataUnit.data.data;

    dataUnit.map((e) => {
      e.value = e.Id;
      e.label = e.UnitName;
      return e;
    });
    // let isDisableCheckbox = this.props.listPerPage.length ? true : false
    this.setState({
      dataUnit: dataUnit,
      // isDisableCheckbox: isDisableCheckbox
    });
  };

  onChangeEquipmentCategoryId = (value) => {
    const SparePartCode = value
      ? value.label + " " + moment().format("YYMMDDHHmmssss")
      : null;
    this.props.change("SparePartCode", SparePartCode);
  };
  handleSubmitEdit(data) {
    console.log(data);
  }
  render() {
    const {
      pristine,
      submitting,
      handleCloseModal,
      onHandleSubmit,
      onHandleSubmitAnd,
      EquipmentCategory,
      modalStatus,
      invalid,
    } = this.props;

    let { dataUnit } = this.state;
    const isDisableCheckbox = this.props.listPerPage.length ? true : false;
    const disableCheckHasDetail = modalStatus === "edit";
    const disableField = disableCheckHasDetail;
    const EquipmentCategoryOption = EquipmentCategory
      ? EquipmentCategory.map((item) => {
          return {
            value: item.Id,
            label: item.Name,
          };
        }).filter((ops) => ops.value !== EQUIPMENTCATEGORY_MAINTENANCE_ID)
      : [];

    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="SparePartGroupId">
                Loại kho <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="SparePartGroupId"
                options={this.props.SparePartGroup}
                component={SearchableSelectInput}
                validate={checkValueSelect}
                placeholder="Chọn loại kho"
                isDisable={disableField}
              ></Field>
            </FormGroup>
          </Col>
          {getValue(this.props.formData.SparePartGroupId) !=
          ORTHER_SPARE_PART ? (
            <Col>
              <FormGroup>
                <Label for="EquipmentCategoryId">
                  Loại vật tư <span className="text-danger"> * </span>
                </Label>
                <Field
                  type="select"
                  name="EquipmentCategoryId"
                  options={EquipmentCategoryOption}
                  component={SearchableSelectInput}
                  validate={checkValueSelect}
                  placeholder="Chọn loại vật tư"
                  isDisable={disableField}
                  onChange={this.onChangeEquipmentCategoryId}
                ></Field>
              </FormGroup>
            </Col>
          ) : null}

          <Col>
            <FormGroup>
              <Label for="unit">
                Đơn vị tính <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="Unit"
                options={dataUnit}
                component={SearchableSelectInput}
                validate={checkValueSelect}
                placeholder="Chọn đơn vị tính"
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="SparePartCode">Mã phụ tùng</Label>
              <Field
                name="SparePartCode"
                type="text"
                component={renderField}
                validate={[max100]}
                label="Nhập mã phụ tùng"
                disabled={disableField}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="SparePartName">
                Tên phụ tùng <span className="text-danger"> * </span>
              </Label>
              <Field
                name="SparePartName"
                type="text"
                component={renderField}
                validate={[required, max100]}
                label="Nhập tên phụ tùng"
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="RepairFee">Tiền nhân công sửa chữa (VNĐ)</Label>
              <Field
                name="RepairFee"
                type="text"
                component={renderField}
                validate={[max20]}
                label="Nhập tiền nhân công sửa chữa sửa chữa"
                normalize={(value) => formatedNumber(value)}
              />
            </FormGroup>
          </Col>
          <Col></Col>
          {/* <Col>
            <FormGroup>
              <Label for="Price">Giá xuất (VNĐ)</Label>
              <Field
                name="Price"
                type="text"
                component={renderField}
                validate={[max20]}
                label="Nhập tiền sửa chữa"
                normalize={(value) => formatedNumber(value)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="WarrantyPeriod">Thời hạn bảo hành (tháng)</Label>
              <Field
                name="WarrantyPeriod"
                type="text"
                component={renderField}
                validate={[max20]}
                label="Nhập thời hạn bảo hành"
              />
            </FormGroup>
          </Col> */}
        </Row>
        <FormGroup>
          <Label for="Note">Ghi chú</Label>
          <Field
            name="Note"
            type="textarea"
            component={renderField}
            validate={[max250]}
            label="Nhập ghi chú"
          />
        </FormGroup>
        <FormGroup>
          <Field
            name="HasChild"
            type="checkbox"
            component={renderCheckboxField}
            label="Quản lý chi tiết vật tư"
            idName="HasChild"
            // checked={this.props.onChecked()}
            isDisable={isDisableCheckbox}
          ></Field>
        </FormGroup>
        <FormGroup>
          <Label>Ảnh phụ tùng</Label>
          <Field
            component={FileInputContainer}
            name="SparePartImageSources"
            imageFiles={this.props.formData?.SparePartImageSources}
            accept="image/*"
            // onChangeFile={this.onChangeFile}
            // disabled={disableDropZone}
          />
        </FormGroup>
        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right"
            onClick={() => {
              console.log(submitting, pristine);
              onHandleSubmitAnd(this.props.formData);
            }}
            disabled={submitting || pristine || invalid}
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Lưu và tiếp tục
          </Button>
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
    );
  }
}

const getImages = (files) => {
  if (isNullOrEmpty(files)) return [];
  const isEmpty = files.filter((el) => {
    return !isNull(el);
  });
  if (isEmpty.length > 0) {
    return files.map((item) => {
      return {
        ...item,
        name: item.Name,
        preview: `${import.meta.env.REACT_APP_HOST_URL}${item.ImageUrl}`,
        type: "image",
      };
    });
  }
};

const mapStateToProps = (state, props) => {
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      SparePartImageSources: props.defaultValue?.Resources
        ? getImages(props?.defaultValue?.Resources ?? [])
        : null,
      EquipmentCategoryId: props.defaultValue?.EquipmentCategoryId ?? 1,
    },
    dataUnit: state.SparePartStore.dataUnit,
    listPerPage: state.sparepartDetailStore.listPerPage,
    formData: retrieveFormValues(state, "SparePartForm"),
  };
};

export const mapDispatchToProps = (dispatch) => {
  return {
    getUnitOfSparepart: (id) => dispatch(actionGetUnitOfSparepart(id)),
    getDataSparepartDetailPerpage: (value, id, pageNo, pageSize) =>
      dispatch(getDataSparepartDetailPerpage(value, id, pageNo, pageSize)),
    resetSparepartDetail: (...params) =>
      dispatch(resetSparepartDetail(...params)),
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(
  reduxForm({
    form: "SparePartForm",
  })(MyForm),
);
