import React from "react";
import { connect } from "react-redux";
import { Button, Col,Form, FormGroup, Label, Row } from "reactstrap";
import { actionGetRepairById } from "actions/repair/repairManagement";
import {
  actionGetAllSparePart,
  actionGetSparePartById,
} from "actions/repair/sparePartsManagement";
import { actionGetAllVehicles } from "actions/vehicleInfoManagementActions";
// import { formatedNumber } from "../../../../commons/formatedNumber";
import {
  formatNumberToReadableString,
  normalizeInputToReadableString,
} from "commons/MathUtils";
import {
  checkValueSelect,
  maxLength,
  required,
} from "commons/ValidateType";
import { change,Field, reduxForm } from "redux-form";
import renderField from "views/CustomInput/ValidateField";
import renderTagsInput from "views/FormComponent/renderTagsInput";
import SearchableSelectInput from "views/FormComponent/SearchableSelectInput";
const max250 = maxLength(250);
const max20 = maxLength(20);

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      formData: {},
      value: "",
      allSparePart: [],
      allVehicles: [],
      isCheck: false,
      sparePartId: "",
      sparePartSelected: null,
      ActualUnitPrice: null,
      WarrantyPeriod: null,
      ActualRepairFee: null,
      sparePartById: null,
    };
  }

  onHandleChangeInput = (e) => {
    let formData = { ...this.state.formData };

    formData.content = e.target.value;
    this.setState({
      formData: { ...formData },
    });
  };
  handleChange = (e) => {
    this.setState({
      isCheck: !this.state.isCheck,
    });
  };

  isNull(value) {
    if (value === null || value === undefined) {
      return true;
    }
    return false;
  }

  componentDidMount = () => {
    // this.props.getSparePartById(4);
    this.props.getAllSparePart();
    this.props.getAllVehicles();
    let { modalStatus, defaultValue } = this.props;
    if (modalStatus === "edit") {
      if (defaultValue.SparePart !== null) {
        this.props.getSparePartById(defaultValue.SparePart.Id);
        this.setState({
          SparePartId: defaultValue.sparePartId,
        });
      }
      this.setState({
        ActualUnitPrice: defaultValue.unitPrice,
        WarrantyPeriod: defaultValue.WarrantyPeriod,
        ActualRepairFee: defaultValue.ActualRepairFee,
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

    let isVehicleEmpty =
      nextProps !== undefined && nextProps.dataVehicles !== undefined
        ? false
        : true;
    let allVehicles = isVehicleEmpty ? [] : nextProps.dataVehicles.data;

    allSparePart.map((e) => {
      e.value = e.Id;
      e.label = e.SparePartName;
      return e;
    });

    allVehicles.map((e) => {
      let licensePlates = e.PrePlateNo + "-" + e.PlateNo;
      e.value = e.Id;
      e.label = licensePlates;
      return e;
    });

    this.setState({
      allSparePart: allSparePart,
      allVehicles: allVehicles,
    });
  }

  onHandleChangeSparePartName(e) {
    if (e === null || e === undefined) {
      this.setState({
        SparePartId: "",
        ActualUnitPrice: null,
        WarrantyPeriod: null,
        ActualRepairFee: null,
      });
      return;
    }
    let ID = parseInt(e.value);

    let sparePartSelected = this.state.allSparePart.find(
      (item) => item.Id === ID
    );
    let ActualUnitPrice = formatNumberToReadableString(sparePartSelected.Price);
    let ActualRepairFee = formatNumberToReadableString(
      sparePartSelected.RepairFee
    );
    let WarrantyPeriod = sparePartSelected.WarrantyPeriod;
    this.props.dispatch(
      change("repairDetailManagement", "ActualUnitPrice", ActualUnitPrice)
    );
    this.props.dispatch(
      change("repairDetailManagement", "WarrantyPeriod", WarrantyPeriod)
    );
    this.props.dispatch(
      change("repairDetailManagement", "ActualRepairFee", ActualRepairFee)
    );

    if (ID !== "") {
      this.props.getSparePartById(ID);
    } else {
      this.setState({
        SparePartId: "",
      });
    }
    this.setState({
      SparePartId: ID,
      WarrantyPeriod: WarrantyPeriod,
      ActualUnitPrice: ActualUnitPrice,
      ActualRepairFee: ActualRepairFee,
      sparePartById: this.props.sparePartById,
    });
  }

  render() {
    const {
      pristine,
      submitting,
      handleCloseModal,
      onHandleSubmit,
      OutSource,
      modalStatus,
    } = this.props;
    let {
      allSparePart,
      WarrantyPeriod,
      ActualUnitPrice,
      ActualRepairFee,
      SparePartId,
    } = this.state;

    let readOnly = OutSource === "true" ? false : true;
    let disableSparePartName = modalStatus === "edit" ? true : false;
    let disableQuantity = modalStatus === "edit" ? true : false;

    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="SparePartName">
                Tên phụ tùng <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="SparePartId"
                options={allSparePart}
                validate={checkValueSelect}
                component={SearchableSelectInput}
                placeholder="Chọn phụ tùng"
                onChange={(e) => this.onHandleChangeSparePartName(e)}
                props={{ isDisable: disableSparePartName }}
              ></Field>
            </FormGroup>
          </Col>
          {ActualUnitPrice !== null ? (
            <Col>
              <FormGroup>
                <Label for="ActualUnitPrice">
                  Đơn giá
                  {OutSource === "true" ? (
                    <span className="text-danger"> * </span>
                  ) : (
                    ""
                  )}
                </Label>
                <Field
                  name="ActualUnitPrice"
                  type="text"
                  component={renderField}
                  validate={(max20, required)}
                  label="Nhập giá sản phẩm"
                  // normalize={value => formatedNumber(value)}
                  normalize={(value) =>
                    normalizeInputToReadableString(value, true)
                  }
                  props={{ disabled: readOnly }}
                />
              </FormGroup>
            </Col>
          ) : null}
        </Row>
        <Row>
          {OutSource === "true" && SparePartId ? (
            <Col>
              <FormGroup>
                <Label for="ActualRepairFee">Phí sửa chữa (VNĐ)</Label>
                <Field
                  type="text"
                  name="ActualRepairFee"
                  component={renderField}
                  label="Nhập phí sửa chữa"
                  // normalize={value => formatedNumber(value,true)}
                  normalize={(value) =>
                    normalizeInputToReadableString(value, true)
                  }
                  // props={{ disabled: readOnly }}
                ></Field>
              </FormGroup>
            </Col>
          ) : ActualRepairFee !== null ? (
            <Col>
              <FormGroup>
                <Label for="ActualRepairFee">Phí sửa chữa (VNĐ)</Label>
                <Field
                  type="text"
                  name="ActualRepairFee"
                  component={renderField}
                  // label="Nhập phí sửa chữa"
                  normalize={(value) =>
                    normalizeInputToReadableString(value, true)
                  }
                  props={{ disabled: readOnly }}
                ></Field>
              </FormGroup>
            </Col>
          ) : null}

          {OutSource === "true" ? null : WarrantyPeriod !== null ? (
            <Col>
              <FormGroup>
                <Label for="WarrantyPeriod">Thời gian bảo hành (Tháng)</Label>
                <Field
                  name="WarrantyPeriod"
                  type="text"
                  props={{ disabled: readOnly }}
                  component={renderField}
                  label="Nhập thời gian bảo hành sản phẩm (Tháng)"
                />
              </FormGroup>
            </Col>
          ) : null}
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="SerialNo">Số Seri</Label>
              {/* <Field
                                name="SerialNo"
                                type="text"
                                component={renderField}
                                validate={max20}
                                label="Nhập số seri sản phẩm"
                            /> */}
              <Field
                name="SerialNo"
                type="textarea"
                component={renderTagsInput}
                label="Nhập vào số seri"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="Quantity">
                Số lượng <span className="text-danger"> * </span>
              </Label>
              <Field
                type="text"
                name="Quantity"
                component={renderField}
                validate={required}
                label="Nhập số lượng"
                props={{ disabled: disableQuantity }}
              ></Field>
            </FormGroup>
          </Col>
        </Row>

        <Row>
          <Col>
            <FormGroup>
              <Label for="RepairingContent">Nội dung</Label>
              <Field
                name="RepairingContent"
                type="textarea"
                component={renderField}
                validate={max250}
                label="Nhập nội dung hỏng"
              />
            </FormGroup>
          </Col>
        </Row>

        {/* footer */}
        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={submitting || pristine}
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
let date = new Date();
const parseDateDisplay = (value) => {
  if (value === undefined || value === null) {
    return;
  } else {
    date = value.slice(0, 10);
    return date;
  }
};

const mapStateToProps = (state, props) => {
  const DamagedDate =
    props.modalStatus === "edit"
      ? parseDateDisplay(props.defaultValue.CreatedDate)
      : null;
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      DamagedDate: DamagedDate,
    },
    dataSparePart: state.SparePartStore.allData,
    dataVehicles: state.vehicleInfoStore.allData,
    sparePartById: state.SparePartStore.sparePartById,
    repairById: state.RepairStore.repairById,
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllSparePart: () => dispatch(actionGetAllSparePart()),
    getAllVehicles: () => dispatch(actionGetAllVehicles()),
    getSparePartById: (id) => dispatch(actionGetSparePartById(id)),
    getRepairById: (id) => dispatch(actionGetRepairById(id)),
  };
};
export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: "repairDetailManagement",
  })(MyForm)
);
