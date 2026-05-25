import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetAllBrandsVehicle, getDetailCustomer } from 'actions';
import { actionGetAllDepartment, createNewDepartment } from 'actions/departmentInfo';
import { actionGetAllMoocs } from 'actions/mooc';
import { actionGetDriverByTransportCompany } from 'actions/transportCompanyInfo';
import { convertToNumber, formatedNumber } from 'commons/formatedNumber';
import { formatNumberToReadableString, selectYears } from 'commons/MathUtils';
import { normalizeToOptions } from 'commons/SelectUtils';
import { retrieveFormValues } from 'commons/utils';
import { checkValueSelect, maxLength, required } from 'commons/ValidateType';
import { validateField } from 'commons/ValidateUtils';
import { BTN_SAVE_AND_CONTINUE } from 'const/common';
import { Field, reduxForm } from 'redux-form';
import SelectInput from 'views/CustomInput/SelectInput';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/CarManagement/styles.css';

let date = new Date();

const max250 = maxLength(250);
const max12  = maxLength(12);
const max100 = maxLength(100);
const max20  = maxLength(20);

const optionOilSupply = [
  { label: 'Không áp dụng', value: false },
  { label: 'Áp dụng', value: true }
];

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      // Khi true: truyền showOnUnTouch=true vào tất cả Field
      // để lỗi hiện ngay dù field chưa được touch
      showAllErrors: false,
      moocs: [],
      TransportCompanyId: '',
      AssistantDriverId: '',
      EmployeeId: '',
      departmentData:
        this.props.departmentData !== undefined
          ? this.props.departmentData.map((item) => ({
              ...item,
              value: item.Id,
              label: item.DepartmentName
            }))
          : []
    };
  }

  componentDidMount() {
    this.props.getAllMoocs();
    const { modalStatus, defaultValue } = this.props;

    if (modalStatus === 'edit') {
      this.props.getDriverByTransportCompany(defaultValue.TransportCompanyId);
      this.props.getTransportCompanyById(defaultValue.TransportCompanyId);
      this.setState({
        TransportCompanyId: defaultValue.TransportCompanyId,
        AssistantDriverId: defaultValue.AssistantDriverId,
        EmployeeId: defaultValue.EmployeeId,
        MoocId: defaultValue.MoocId
      });
    }
    this.props.actionGetAllBrandsVehicle();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    const moocEmpty =
      nextProps.moocData !== undefined && nextProps.moocData.data !== undefined
        ? false
        : true;
    let moocData = moocEmpty ? [] : nextProps.moocData.data;
    moocData.map((e) => {
      e.value = e.Id;
      e.label = e.SemiTrailerNo;
      return e;
    });
    this.setState({ moocs: moocData });
  }

  handleChangeTransportCompany(e) {
    this.props.change('DepartmentId', this.state?.departmentData?.[0]?.Id ?? null);
    if (e === null || e === undefined) return;
    const ID = parseInt(e.value);
    if (ID !== '') {
      this.props.getDriverByTransportCompany(ID);
      this.props.getTransportCompanyById(ID);
    } else {
      this.setState({ TransportCompanyId: '' });
    }
    this.setState({ TransportCompanyId: ID });
  }

  onCreateDepartmentOption = (value) => {
    const newDepartment = { DepartmentName: value, Abbr: '', Note: '' };
    this.props.actionCreateDepartment(newDepartment).then(() => {
      this.props.getAllDepartmentInfo().then((res) => {
        this.setState({
          departmentData: res.action.payload.data.data.map((item) => ({
            ...item,
            value: item.Id,
            label: item.DepartmentName
          }))
        });
        const departmentId = this.state.departmentData.find(
          (item) => item.DepartmentName === value
        );
        this.props.change('DepartmentId', departmentId);
      });
    });
  };

  ChangeWeight = (e, field) => {
    const { TruckLoad, PreGoodsWeight, GoodsWeight } = this.props.formData;
    let dataWeight = { TruckLoad, PreGoodsWeight, GoodsWeight };
    dataWeight[field] = e.target.value;
    Object.keys(dataWeight).forEach((fieldName) => {
      dataWeight[fieldName] = convertToNumber(dataWeight[fieldName]);
    });
    const PreOverallWeight = dataWeight.TruckLoad + dataWeight.PreGoodsWeight;
    const OverallWeight    = dataWeight.TruckLoad + dataWeight.GoodsWeight;
    this.props.change('PreOverallWeight', formatNumberToReadableString(PreOverallWeight));
    this.props.change('OverallWeight', formatNumberToReadableString(OverallWeight));
  };

  // ── Xử lý click nút Lưu / Lưu và tiếp tục ────────────────────────────────
  // Nếu form invalid: bật showAllErrors để hiện lỗi tất cả field,
  // đồng thời gọi handleSubmit (sẽ touch tất cả field qua redux-form).
  // Nếu form valid: submit bình thường.
  handleSubmitClick = (saveAndContinue = false) => {
    const { invalid, handleSubmit, onHandleSubmit } = this.props;

    if (invalid) {
      // Bật flag để render lại Field với showOnUnTouch=true
      this.setState({ showAllErrors: true });
      // Gọi handleSubmit với callback rỗng – mục đích chính là để
      // redux-form tự động touch tất cả field và hiện lỗi
      handleSubmit(() => {})();
      return;
    }

    // Form hợp lệ → submit
    this.setState({ showAllErrors: false });
    if (saveAndContinue) {
      handleSubmit((values) =>
        onHandleSubmit({ ...values, BTN_SAVE_AND_CONTINUE })
      )();
    } else {
      handleSubmit((values) => onHandleSubmit(values))();
    }
  };

  render() {
    const {
      submitting,
      handleCloseModal,
      vehicleCategories,
      drivers,
      statusCar,
      TransportCompanyById,
      brands,
      invalid
    } = this.props;

    const { showAllErrors, TransportCompanyId } = this.state;

    const carOwners           = this.props.transportCompany?.data ?? [];
    const carOwnersDataRender = carOwners.map((e) => ({
      ...e,
      value: e.Id,
      label: e.CustomerName
    }));

    const oilCategories      = this.props.oilCategories?.data ?? [];
    const isPrimaryCompany   = TransportCompanyById?.IsPrimaryCompany ?? null;
    const vehicleCategoryList = vehicleCategories?.data ?? [];
    const Years = selectYears();

    // Prop này được truyền vào Field để hiện lỗi ngay kể cả chưa touch
    const errProps = showAllErrors ? { showOnUnTouch: true } : {};

    return (
      <Form
        onSubmit={this.props.handleSubmit((values) =>
          this.props.onHandleSubmit(values)
        )}
      >
        {/* ── Banner lỗi tổng: chỉ xuất hiện SAU KHI bấm Lưu ── */}
        {showAllErrors && invalid && (
          <div className="alert alert-danger py-2 mb-3" style={{ fontSize: '0.88em' }}>
            ⚠️ Vui lòng điền đầy đủ các trường bắt buộc{' '}
            <span className="text-danger">(*)</span> trước khi lưu.
          </div>
        )}

        <Row>
          {/* Tên loại xe – bắt buộc */}
          <Col>
            <FormGroup>
              <Label for="VehicleCategoryId">
                Tên loại xe <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="VehicleCategoryId"
                options={vehicleCategoryList.map((e) => ({
                  label: e.VehicleName,
                  value: e.Id
                }))}
                validate={checkValueSelect}
                component={SearchableSelectInput}
                placeholder="Chọn loại xe"
                {...errProps}
              />
            </FormGroup>
          </Col>

          {/* Nhãn hiệu */}
          <Col>
            <FormGroup>
              <Label for="BrandId">Nhãn hiệu</Label>
              <Field
                type="select"
                name="BrandId"
                options={normalizeToOptions(brands, 'BrandName')}
                component={SearchableSelectInput}
                placeholder="Chọn nhãn hiệu xe"
              />
            </FormGroup>
          </Col>

          {/* Năm sản xuất */}
          <Col>
            <FormGroup>
              <Label for="ManufactureYear">Năm sản xuất</Label>
              <Field
                type="select"
                name="ManufactureYear"
                options={Years}
                component={SearchableSelectInput}
                placeholder="Chọn năm sản xuất"
              />
            </FormGroup>
          </Col>
        </Row>

        <Row>
          {/* Loại dầu – bắt buộc */}
          <Col>
            <FormGroup>
              <Label for="OilCategoryId">
                Chọn loại dầu <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="OilCategoryId"
                options={oilCategories.map((e) => ({
                  value: e.Id,
                  label: e.OilCategoryName
                }))}
                component={SelectInput}
                validate={checkValueSelect}
                placeholder="Chọn loại dầu"
                {...errProps}
              />
            </FormGroup>
          </Col>

          {/* Cấp dầu bằng thẻ */}
          <Col>
            <FormGroup>
              <Label for="OilSupplyForm">Cấp dầu bằng thẻ ?</Label>
              <Field
                type="select"
                name="OilSupplyForm"
                options={optionOilSupply}
                component={SearchableSelectInput}
                placeholder="Chọn cấp dầu"
              />
            </FormGroup>
          </Col>
        </Row>

        <Row>
          {/* Chủ xe – bắt buộc */}
          <Col>
            <FormGroup>
              <Label for="carOwners">
                Chủ xe <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="TransportCompanyId"
                validate={checkValueSelect}
                options={carOwnersDataRender}
                component={SearchableSelectInput}
                placeholder="Chọn chủ xe"
                onChange={(e) => this.handleChangeTransportCompany(e)}
                {...errProps}
              />
            </FormGroup>
          </Col>

          {/* Phòng ban – chỉ khi là công ty chính, bắt buộc */}
          {isPrimaryCompany ? (
            <Col>
              <FormGroup>
                <Label for="DepartmentId">
                  Phòng ban <span className="text-danger"> * </span>
                </Label>
                <Field
                  type="select"
                  name="DepartmentId"
                  options={this.state.departmentData}
                  component={SearchableSelectInput}
                  placeholder="Chọn phòng ban"
                  validate={checkValueSelect}
                  {...errProps}
                />
              </FormGroup>
            </Col>
          ) : ''}
        </Row>

        <Row>
          {/* Lái xe */}
          <Col>
            <FormGroup>
              <Label for="EmployeeId">Lái xe</Label>
              <Field
                type="select"
                name="EmployeeId"
                options={
                  TransportCompanyId !== '' && drivers !== undefined
                    ? drivers.map((e) => ({
                        ...e,
                        value: e.Id,
                        label: `${e.FirstName} ${e.LastName}`
                      }))
                    : []
                }
                component={SearchableSelectInput}
                placeholder="Chọn lái xe"
              />
            </FormGroup>
          </Col>

          {/* Phụ xe */}
          <Col>
            <FormGroup>
              <Label for="AssistantDriverId">Phụ xe</Label>
              <Field
                type="select"
                name="AssistantDriverId"
                options={
                  TransportCompanyId !== '' && drivers !== undefined
                    ? drivers.map((e) => ({
                        ...e,
                        value: e.Id,
                        label: `${e.FirstName} ${e.LastName}`
                      }))
                    : []
                }
                component={SearchableSelectInput}
                placeholder="Chọn phụ xe"
              />
            </FormGroup>
          </Col>
        </Row>

        <Row>
          {/* Biển số – Mã vùng – bắt buộc */}
          <Col>
            <FormGroup>
              <Label for="PrePlateNo">
                Biển số xe (Mã vùng) <span className="text-danger"> * </span>
              </Label>
              <Field
                name="PrePlateNo"
                type="text"
                validate={[required, max100]}
                component={renderField}
                label="Nhập biển số xe (Mã vùng)"
                {...errProps}
              />
            </FormGroup>
          </Col>

          {/* Biển số – bắt buộc */}
          <Col>
            <FormGroup>
              <Label for="PlateNo">
                Biển số <span className="text-danger"> * </span>
              </Label>
              <Field
                name="PlateNo"
                type="text"
                validate={[required, max100]}
                component={renderField}
                label="Nhập số xe"
                {...errProps}
              />
            </FormGroup>
          </Col>
        </Row>

        <Row>
          <Col>
            <FormGroup>
              <Label for="EngineNo">Số máy</Label>
              <Field name="EngineNo" type="text" validate={[max100]} component={renderField} label="Nhập số máy" />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="VINNo">Số khung</Label>
              <Field name="VINNo" type="text" validate={[max100]} component={renderField} label="Nhập số khung" />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="RegistrationNo">Số đăng ký</Label>
              <Field name="RegistrationNo" type="text" validate={[max100]} component={renderField} label="Nhập số đăng ký" />
            </FormGroup>
          </Col>
        </Row>

        <Row>
          <Col>
            <FormGroup>
              <Label for="RoadCharge">Phí đường bộ (VND)</Label>
              <Field
                name="RoadCharge"
                type="text"
                validate={[max20]}
                component={renderField}
                label="Nhập phí đường bộ"
                format={(value) => formatedNumber(value)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="StartingWorkDate">Ngày hoạt động xe</Label>
              <Field name="StartingWorkDate" type="date" component={renderField} />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="EndingWorkdate">Ngày kết thúc hoạt động xe</Label>
              <Field name="EndingWorkdate" type="date" component={renderField} />
            </FormGroup>
          </Col>
        </Row>

        <Row>
          <Col>
            <FormGroup>
              <Label for="MoocId">Số mooc</Label>
              <Field
                type="select"
                name="MoocId"
                options={(this.state.moocs || []).map((e) => ({
                  value: e.Id,
                  label: e.SemiTrailerNo
                }))}
                component={SearchableSelectInput}
                placeholder="Chọn số mooc"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="TruckLoad">Trọng lượng xe (kg)</Label>
              <Field
                type="text"
                name="TruckLoad"
                component={renderField}
                label="Nhập tải trọng"
                normalize={formatNumberToReadableString}
                validate={[max12]}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="OperationStatus">Trạng thái hoạt động</Label>
              <Field
                type="select"
                name="OperationStatus"
                defaultValue="activity"
                options={statusCar?.map((e) => ({ value: e.Id, label: e.StatusName }))}
                component={SelectInput}
              />
            </FormGroup>
          </Col>
        </Row>

        <Row>
          <Col>
            <FormGroup>
              <Label>Khối lượng CP trên mâm kéo TK/TGGT:</Label>
              <Row>
                <Col>
                  <Field
                    type="text"
                    name="PreGoodsWeight"
                    component={renderField}
                    label="Nhập khối lượng CP TK"
                    normalize={formatNumberToReadableString}
                    {...errProps}
                  />
                </Col>
                <span style={{ fontSize: 22 }}>/</span>
                <Col>
                  <Field
                    type="text"
                    name="GoodsWeight"
                    component={renderField}
                    label="Nhập khối lượng CP TGGT"
                    normalize={formatNumberToReadableString}
                    {...errProps}
                  />
                </Col>
              </Row>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label>Khối lượng toàn bộ theo TK/CP TGGT:</Label>
              <Row>
                <Col>
                  <Field
                    type="text"
                    name="PreOverallWeight"
                    component={renderField}
                    label="Nhập KL toàn bộ TK"
                    normalize={formatNumberToReadableString}
                  />
                </Col>
                <span style={{ fontSize: 22 }}>/</span>
                <Col>
                  <Field
                    type="text"
                    name="OverallWeight"
                    component={renderField}
                    label="Nhập KL toàn bộ TGGT"
                    normalize={formatNumberToReadableString}
                  />
                </Col>
              </Row>
            </FormGroup>
          </Col>
        </Row>

        <FormGroup>
          <Label>Khối lượng kéo theo TK/CP TGGT:</Label>
          <Row>
            <Col>
              <Field
                type="text"
                name="PreDraggableWeight"
                component={renderField}
                label="Nhập KL kéo TK"
                normalize={formatNumberToReadableString}
              />
            </Col>
            <span style={{ fontSize: 22 }}>/</span>
            <Col>
              <Field
                type="text"
                name="DraggableWeight"
                component={renderField}
                label="Nhập KL kéo TGGT"
                normalize={formatNumberToReadableString}
              />
            </Col>
          </Row>
        </FormGroup>

        <Row>
          <Col>
            <FormGroup>
              <Label for="Note">Ghi chú</Label>
              <Field name="Note" type="textarea" component={renderField} label="Nhập ghi chú" validate={[max250]} />
            </FormGroup>
          </Col>
        </Row>

        {/* ── Nút hành động ──────────────────────────────────────────────────
            Không disabled={invalid}: user luôn click được.
            handleSubmitClick xử lý logic: nếu invalid → bật showAllErrors,
            nếu valid → gọi onHandleSubmit.
        ─────────────────────────────────────────────────────────────────── */}
        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right"
            type="button"
            disabled={submitting}
            color="success"
            onClick={() => this.handleSubmitClick(false)}
          >
            <i className="fa fa-save" />&nbsp;Lưu
          </Button>

          <Button
            className="submitBtn float-right"
            type="button"
            disabled={submitting}
            color="success"
            onClick={() => this.handleSubmitClick(true)}
          >
            <i className="fa fa-save" />&nbsp;Lưu và tiếp tục
          </Button>

          <Button
            className="submitBtn float-right ml-2"
            color="secondary"
            type="button"
            onClick={() => handleCloseModal()}
          >
            <i className="fa fa-times" />&nbsp;Đóng
          </Button>
        </FormGroup>
      </Form>
    );
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const parseDateDisplay = (value) => {
  if (value === undefined || value === null) return;
  date = value.slice(0, 10);
  return date;
};

const mapStateToProps = (state, props) => {
  const edit = props.modalStatus === 'edit';

  const GoodsWeightList     = props.defaultValue?.GoodsWeight?.split('/') ?? null;
  const OverallWeightList   = props.defaultValue?.OverallWeight?.split('/') ?? null;
  const DraggableWeightList = props.defaultValue?.DraggableWeight?.split('/') ?? null;

  return {
    ...props,
    form: undefined,
    initialValues: {
      OperationStatus: 1,
      ...props.defaultValue,
      BadgeExpirationDate:                edit ? parseDateDisplay(props.defaultValue.BadgeExpirationDate) : null,
      RegistryExpirationDate:             edit ? parseDateDisplay(props.defaultValue.RegistryExpirationDate) : null,
      DomesticInsuranceExpirationDate:    edit ? parseDateDisplay(props.defaultValue.DomesticInsuranceExpirationDate) : null,
      ForeignInsuranceExpirationDate:     edit ? parseDateDisplay(props.defaultValue.ForeignInsuranceExpirationDate) : null,
      CirculationExpirationDate:          edit ? parseDateDisplay(props.defaultValue.CirculationExpirationDate) : null,
      PhysicalDamageCoverageExpDate:      edit ? parseDateDisplay(props.defaultValue.PhysicalDamageCoverageExpDate) : null,
      StartingWorkDate:                   edit ? parseDateDisplay(props.defaultValue.StartingWorkDate) : null,
      EndingWorkdate:                     edit ? parseDateDisplay(props.defaultValue.EndingWorkdate) : null,
      OilCategoryId:    edit ? props.defaultValue.OilCategoryId : 1,
      ManufactureYear:  edit ? props.defaultValue.ManufactureYear : new Date().getFullYear(),
      TruckLoad:        props.defaultValue?.TruckLoad     ? formatNumberToReadableString(props.defaultValue.TruckLoad) : null,
      StandardWeight:   props.defaultValue?.StandardWeight ? formatNumberToReadableString(props.defaultValue.StandardWeight) : null,
      PreGoodsWeight:   GoodsWeightList?.[0] ? formatNumberToReadableString(GoodsWeightList[0]) : null,
      GoodsWeight:      GoodsWeightList?.[1] ? formatNumberToReadableString(GoodsWeightList[1]) : null,
      PreOverallWeight: OverallWeightList?.[0] ? formatNumberToReadableString(OverallWeightList[0]) : null,
      OverallWeight:    OverallWeightList?.[1] ? formatNumberToReadableString(OverallWeightList[1]) : null,
      PreDraggableWeight: DraggableWeightList?.[0] ? formatNumberToReadableString(DraggableWeightList[0]) : null,
      DraggableWeight:    DraggableWeightList?.[1] ? formatNumberToReadableString(DraggableWeightList[1]) : null,
      OilSupplyForm:    props?.defaultValue?.OilSupplyForm ?? false
    },
    moocData:             state.moocStore.moocData,
    drivers:              state.transportCompanyStore.drivers,
    TransportCompanyById: state.customerStore.customersDetail,
    brands:               state.vehicleInfoStore.brands,
    formData:             retrieveFormValues(state, 'carManagement')
  };
};

const mapDispatchToProps = (dispatch) => ({
  getAllMoocs:                  ()        => dispatch(actionGetAllMoocs()),
  getDriverByTransportCompany: (id)      => dispatch(actionGetDriverByTransportCompany(id)),
  getTransportCompanyById:     (id)      => dispatch(getDetailCustomer(id)),
  actionCreateDepartment:      (payload) => dispatch(createNewDepartment(payload)),
  getAllDepartmentInfo:         ()        => dispatch(actionGetAllDepartment()),
  actionGetAllBrandsVehicle:   ()        => dispatch(actionGetAllBrandsVehicle())
});

function validate(values) {
  const errors = {};
  if (values.PreGoodsWeight || values.GoodsWeight) {
    validateField(values, 'PreGoodsWeight', [max12, required], errors);
    validateField(values, 'GoodsWeight',    [max12, required], errors);
  }
  if (values.PreOverallWeight || values.OverallWeight) {
    validateField(values, 'PreOverallWeight', [max12, required], errors);
    validateField(values, 'OverallWeight',    [max12, required], errors);
  }
  return errors;
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'carManagement',
    validate,
    enableReinitialize: true
  })(MyForm)
);