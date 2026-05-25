// import library
import React, { Component, Fragment } from "react";
import { connect } from "react-redux";
import { toast } from "react-toastify";
import {
  Button,
  CardBody,
  Col,
  Form,
  FormGroup,
  Input,
  Label,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
} from "reactstrap";
import {
  actionCreateOrderManagement,
  actionGetCalculatingCategory,
  actionGetOrderManagementByCustomsClearanceCompleted,
  actionGetStatusInfoOfDriverPlan,
  createDailyTransportPlan,
  createRouteAddress,
  getRouteAddessByPortCategory,
} from "actions";
import { Tooltip } from "antd";
import {
  formatNumberToReadableString,
  normalizeInputToReadableString,
  numberOf,
} from "commons/MathUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  dispatchFunctionMap,
  initDateTimeStringLocal,
  isNull,
  isNullOrEmpty,
  isTrue,
  retrieveFormValues,
} from "commons/utils";
import { checkValueSelect } from "commons/ValidateType";
import { required, validateField } from "commons/ValidateUtils";
import {
  CONSIGNMENT_GOOD_TYPE,
  CONSIGNMENT_TYPE_INPUT_IDS,
  CONSIGNMENT_TYPE_OUTPUT_IDS,
  ORDER_MANAGEMENT_RETAIL,
  TRUCKING_FEE_BY_WEIGHT_OPTIONS,
  TRUCKING_TYPE,
} from "const/common";
import moment from "moment";
import UpdateContainer from "Pages/DailyTransportPlanManagement/components/UpdateContainer";
import ContCategoryQuantityGroups from "Pages/OrderManagementInput/form/ContCategoryQuantityGroups";
import ImportExcel from "Pages/OrderManagementRetail/form/importexcel";
import ImportExcelConfirm from "Pages/OrderManagementRetail/form/importexcelconfirm";
import PropTypes from "prop-types";
import { Field, FieldArray, reduxForm } from "redux-form";
// import custom components
import { OverlayWrapper } from "views/ConditionalWrapper";
import CreateInfosModal from "views/CreateInfosModal/CreateInfosModal";
import {
  CreatableSelectInput,
  renderCheckboxField,
  renderField,
  SearchableSelectInput,
  SelectInput,
} from "views/FormComponent/CustomInput";
import InstantSearchSelect from "views/FormComponent/InstantSearchSelect";

import CancleDailyTransportPlanTable from "./CancleDailyTransportPlanTable";
import CreateContSerialNoForm from "./CreateContSerialNoForm";
import PlanInfoGroup from "./PlanInfoGroups";
import RouteDetailForm from "./RouteDetail";
import {
  createBodyForCreateConsignment,
  createFormPayload,
  getTotalWeightInput,
  initRouteDetail,
} from "./utils";

export const DAILY_TRANSPORT_PLAN_FORM_NAME = "DailyTransportPlanForm";

const SELECT_TYPE = {
  CUSTOMER: 1,
  PORTDEPOT: 2,
  SHIPPINGLINE: 3,
  GOODS_TYPES: 4,
  CONT_TYPE: 5,
  EXCECUTION_CUSTOM_BRANCH: 6,
  SUPERVISION_CUSTOMERE_BRANCH: 7,
  STATUS: 7,
};
const requiredValue = required();

class DailyTransportPlanForm extends Component {
  constructor(props) {
    super(props);
    this.state = {
      defaultConsignment: {
        id: props.defaultValue?.Consignment?.Id
          ? props.defaultValue.Consignment?.Id
          : this?.props?.defaultValue?.LinkConsignment?.Id || null,
        label: props.defaultValue?.Consignment?.ConsignmentCode
          ? props.defaultValue.Consignment?.ConsignmentCode
          : this?.props?.defaultValue?.LinkConsignment?.ConsignmentCode || null,
      },
      isShowImportExcel: false,
      isShowImportExcelConfirm: false,
      importExcelSelected: [],
      modalVisible: false,
      modalAddressVisible: false,
      fieldNameCreate: null,
      defaultValue: "",
      ContCategoryId: null,
      modalUpdateQuantityVisible: false,
      validateQuantity: false,
      currentPlan: {},
      canclePlans: [],
      isShowModalCreateCont: false,
      isLoadingModal: false,
      isShowChangeRouteDetail: false,
      routeDetail: {},
      routeGroupDetailIndex: -1,
    };
  }

  async componentDidMount() {
    if (this.props?.defaultValue?.LinkConsignment) {
      const consignment = this.props.defaultValue.LinkConsignment;
      await this.props.onChangeConsignmentCode({
        ...consignment,
        value: consignment.Id,
      });
      await this.props.change("ConsignmentId", {
        ...consignment,
        value: consignment.Id,
        label: consignment.ConsignmentCode,
      });
    }
    this.props.actionGetCalculatingCategory();
    this.props.getStatusInfoOfDriverPlan();
    //TODO: check change consignment with case navigate from consignment management
    const consignmentCode =
      this.props?.defaultValue?.Consignment?.ConsignmentCode ?? "";
    this.props
      .actionGetOrderManagementByCustomsClearanceCompleted(consignmentCode, 25)
      .then(() => {});
  }

  onClickImportExcel = (e) => {
    this.setState({
      isLoadingUploadFile: true,
      isShowImportExcel: true,
      isLoadingModal: true,
    });
    this.props.onClickImportExcel(e);
  };

  onClickCloseImportExcelModal() {
    this.setState({
      isShowImportExcel: false,
      sourceConts: [],
      isLoadingModal: false,
    });
  }

  openModalCreateCont = () => {
    this.setState({
      isShowModalCreateCont: !this.state.isShowModalCreateCont,
      isLoadingModal: true,
    });
  };

  closeModalCreateCont = () => {
    this.setState({ isShowModalCreateCont: false, isLoadingModal: false });
  };

  onSubmitImportExcel(selected, conts) {
    this.setState({
      isShowImportExcelConfirm: true,
      isShowImportExcel: false,
      importExcelSelected: selected,
      sourceConts: conts,
    });
  }

  onClickCloseImportExcelModalConfirm(conts) {
    this.setState({
      isShowImportExcel: true,
      isShowImportExcelConfirm: false,
      sourceConts: conts,
    });
  }

  openModalRouteDetail = (item, index) => {
    this.setState({
      isShowChangeRouteDetail: true,
      routeDetail: item,
      routeGroupDetailIndex: index,
    });
  };

  closeModalRouteDetail = () => {
    this.setState({
      isShowChangeRouteDetail: !this.state.isShowChangeRouteDetail,
      routeDetail: {},
      routeGroupDetailIndex: -1,
    });
  };

  changeConsignmentCreated = (consignmentId, consignmentObj) => {
    // this.props.onChangeConsignmentCode({
    //   ...consignmentObj,
    //   ConsignmentContainerCategory: consignmentObj?.ConsignmentContainer ?? [{}],
    //   value: consignmentId,
    //   label: consignmentObj?.ConsignmentCode ?? ''
    // });
    this.props.change("ConsignmentId", {
      ...consignmentObj,
      value: consignmentObj.Id,
      ConsignmentContainerCategory: consignmentObj?.ConsignmentContainer ?? [],
      label: consignmentObj?.ConsignmentCode ?? "",
    });
  };

  onSubmitImportExcelConfirm = async (selected) => {
    this.setState({
      isShowImportExcel: false,
      isShowImportExcelConfirm: false,
    });

    // const { formData, dailyTransportPlan } = this.props;
    // if (!formData.Id && !dailyTransportPlan.Id) {
    //   const payload = createFormPayload(this.props.formData, this.props);
    //   await this.props
    //     .createDailyTransportPlan(payload)
    //     .then((res) => {
    //       this.props.actionGetOrderManagementByCustomsClearanceCompleted('', 25).then(() => {
    //         const contCategory = res?.value?.data?.data?.ContCategoryId ?? null;
    //         const consignmentId = res?.value?.data?.data?.ConsignmentId ?? null;
    //         const consignmentObj = res?.value?.data?.data?.Consignment ?? {};
    //         this.props.change('ConsignmentId', {
    //           value: consignmentId,
    //           ...consignmentObj,
    //           label: consignmentObj?.ConsignmentCode ?? ''
    //         });
    //         this.props.change('isImportContWhenConsignmentCreated', true);
    //         this.props.change('Id', res?.value?.data?.data?.Id ?? null);
    //         let body = {
    //           ContCategoryId: contCategory,
    //           ConsignmentId: consignmentId,
    //           Containers: selected
    //         };

    //         // // send request
    //         const check = this.props.createTransportationPlanList(body);
    //         if (check) this.setState({ isShowImportExcel: false });
    //       });
    //     })
    //     .catch((err) => {
    //       this.setState({ isShowImportExcel: false });
    //     });
    // }
    const { formData } = this.props;
    const payloadForCreateConsignment =
      createBodyForCreateConsignment(formData);
    await this.props
      .actionCreateOrderManagement(
        payloadForCreateConsignment,
        ORDER_MANAGEMENT_RETAIL,
      )
      .then(async (res) => {
        this.setState({ isLoadingModal: true });
        this.props
          .actionGetOrderManagementByCustomsClearanceCompleted(
            payloadForCreateConsignment?.ConsignmentCode,
            25,
          )
          .then(async () => {
            const contCategory =
              res?.value?.data?.data?.ConsignmentContainer ?? [];
            const contCategoryId = contCategory[0]?.ContCategoryId ?? null;
            const consignmentId = res?.value?.data?.data?.Id ?? null;
            const consignmentObj = res?.value?.data?.data;
            this.changeConsignmentCreated(consignmentId, consignmentObj);
            // this.props.change('isImportContWhenConsignmentCreated', true);
            // this.props.change('Id', res?.value?.data?.data?.Id ?? null);

            let body = {
              ContCategoryId: contCategoryId,
              ConsignmentId: consignmentId,
              Containers: selected,
            };
            //   // // send request
            const check = await this.props.createTransportationPlanList(body);
            if (check) this.setState({ isShowImportExcel: false });
            this.setState({ isLoadingModal: false });
          });
      })
      .catch((err) => {
        this.setState({ isShowImportExcel: false });
        console.log(err);
      });
  };

  onHandleSubmitCreateCont = (payload) => {
    this.setState({ isShowModalCreateCont: false });
    const containerForm = payload?.ContainerForm ?? [];
    const rowHasData = containerForm?.filter(
      (el) =>
        !isNullOrEmpty(getValue(el.ContCategoryId)) &&
        !isNullOrEmpty(el.ContSerialNo),
    );
    const { formData } = this.props;
    const payloadForCreateConsignment =
      createBodyForCreateConsignment(formData);
    this.props
      .actionCreateOrderManagement(
        payloadForCreateConsignment,
        ORDER_MANAGEMENT_RETAIL,
      )
      .then((res) => {
        this.props
          .actionGetOrderManagementByCustomsClearanceCompleted(
            payloadForCreateConsignment?.ConsignmentCode,
            25,
          )
          .then(() => {
            const consignmentId = res?.value?.data?.data?.Id ?? null;
            const consignmentObj = res?.value?.data?.data;
            this.changeConsignmentCreated(consignmentId, consignmentObj);
            const mapContainerWithConsignment = rowHasData?.map((el) => {
              return { ...el, ConsignmentId: consignmentId };
            });
            this.props.createTransportationPlanList(
              {
                ConsignmentId: consignmentId,
                containers: mapContainerWithConsignment,
              },
              true,
            );
            this.closeModalCreateCont();
          });
      })
      .catch((err) => {
        this.closeModalCreateCont();
      });
  };

  checkDisableTruckingNumberField() {
    const { formData } = this.props;
    let isDisable = true;
    if (isNull(formData.Id)) {
      isDisable = false;
    } else {
      if (formData.isImportContWhenConsignmentCreated) isDisable = false;
    }
    return isDisable;
  }

  changeContainer = (index) => {
    const { formData } = this.props;
    const updateContainer = formData?.UpdateContainer ?? [];
    updateContainer[index].isInput = true;
    this.changeValueForm("UpdateContainer", updateContainer);
  };

  setAddressModalVisible = (value, fieldName, defaultValue) => {
    this.setState({
      modalAddressVisible: value,
      fieldNameCreate: fieldName,
      defaultValue,
    });
  };

  onUpdateQuantityCars = (value, plan) => {
    if (!this.state.validateQuantity) {
      return;
    }
    this.setState({
      modalUpdateQuantityVisible: value,
      currentPlan: plan,
    });
  };

  validateQuantityCars = (value) => {
    if (isNullOrEmpty(value)) {
      this.setState({ validateQuantity: false });
      return `Vui lòng không để trống trường này`;
    } else if (
      +value < 1 ||
      +value > +this.props?.defaultValue?.TruckingTripNumber
    ) {
      this.setState({ validateQuantity: false });
      return `Số xe điều vận cập nhật lại phải nhỏ hơn hoặc bằng số lượng xe đã điều`;
    } else if (+value === +this.props?.defaultValue?.TruckingTripNumber) {
      this.setState({ validateQuantity: false });
      return undefined;
    } else {
      this.setState({ validateQuantity: true });
      return undefined;
    }
  };

  renderFieldWithCaseCreateConsignment() {
    const { formData, allAddresses, onCreateAddressOption, dispatchPersons } =
      this.props;
    const {
      ConsignmentId,
      ConsignmentGoodsTypeId,
      CustomerId,
      ConsignmentContainer,
      GoodsCategoryId,
      Id = null,
      isMultiplePoint,
    } = formData;

    const isFormEdit = !isNull(Id);
    const isChangeContainer = ConsignmentContainer?.every(
      (el) =>
        !isNullOrEmpty(el?.ContQuantity) && !isNullOrEmpty(el?.ContCategoryId),
    );

    const isInValidateChangeRouteDetail =
      formData?.isMultiplePoint &&
      formData?.IsNeedReloadRouteDetailWhenEdit &&
      !formData?.IsUpdatedRouteDetailWhenEdit;

    const isDisplayBtnUploadCont =
      isNullOrEmpty(ConsignmentId) &&
      !isFormEdit &&
      !isNullOrEmpty(CustomerId) &&
      !isNullOrEmpty(GoodsCategoryId) &&
      !isNullOrEmpty(ConsignmentGoodsTypeId) &&
      isChangeContainer;
    return (
      <>
        {(this.props.dailyTransportPlan?.TruckingTypeId ===
          TRUCKING_TYPE.CONT ||
          formData?.TruckingTypeId === TRUCKING_TYPE.CONT) &&
        !isNull(Id) ? (
          <FieldArray
            name="UpdateContainer"
            component={UpdateContainer}
            changeContainer={this.changeContainer}
            formData={this.props.formData}
          />
        ) : null}

        {isDisplayBtnUploadCont ? (
          <Row form mt={2} mb={2}>
            <Col mt={2}>
              <Button
                className="mt-2"
                color="success"
                onClick={this.openModalCreateCont}
              >
                <i className="fa fa-plus-square" aria-hidden="true"></i> Tạo mới
                số Cont
              </Button>
            </Col>
            {/* <Col>
              <FormGroup>
                <Label for="DailyContainer"></Label>
                <div
                  className="mt-2"
                  style={{
                    float: "left",
                    paddingRight: "50px",
                    //   opacity: isDisableBtnUploadEx ? '0.5' : '1'
                  }}
                >
                  <Label for="file-upload" className="custom-file-upload">
                    <i className="fa fa-cloud-upload"> Upload DS Cont</i>
                  </Label>
                  <Input
                    id="file-upload"
                    type="file"
                    onChange={(e) => this.onClickImportExcel(e)}
                    style={{ display: "none" }}
                    //   disabled={isDisableBtnUploadEx}
                  />
                </div>
              </FormGroup>
            </Col> */}
          </Row>
        ) : null}

        <Row form>
          <Col>
            <FormGroup>
              <Label for="PortId">Điểm lấy hàng/đóng hàng</Label>
              <Field
                name="PortId"
                component={CreatableSelectInput}
                options={allAddresses}
                placeholder="Chọn điểm lấy hàng/đóng hàng"
                // disabled={consignmentIsSelected}
                onCreateOption={(value) =>
                  this.setAddressModalVisible(true, "PortId", value)
                }
                onChange={(value) => {
                  if (
                    CONSIGNMENT_TYPE_OUTPUT_IDS.includes(ConsignmentGoodsTypeId)
                  ) {
                    this.changeValueForm(
                      "RecipientNameDailyTransport",
                      value?.Receiver || "",
                    );
                  }
                  this.changeValueForm("IsNeedReloadRouteDetailWhenEdit", true);
                }}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="DestinationId">Điểm giao hàng/hạ hàng</Label>
              <Field
                name="DestinationId"
                component={CreatableSelectInput}
                options={allAddresses}
                placeholder="Chọn điểm giao hàng/hạ hàng"
                // validate={[checkValueSelect]}
                onChange={(value) => {
                  if (
                    CONSIGNMENT_TYPE_INPUT_IDS.includes(ConsignmentGoodsTypeId)
                  ) {
                    this.changeValueForm(
                      "RecipientNameDailyTransport",
                      value?.Receiver || "",
                    );
                  }
                  this.changeValueForm("IsNeedReloadRouteDetailWhenEdit", true);
                }}
                onCreateOption={(value) => {
                  // console.log('Checking');
                  this.setAddressModalVisible(true, "DestinationId", value);
                }}
                // disabled={consignmentIsSelected}
              />
              <Field type="hidden" name="Id" component={renderField}></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ContainerYard">Điểm lấy vỏ</Label>
              <Field
                name="ContainerYard"
                component={SearchableSelectInput}
                options={allAddresses}
                placeholder="Chọn điểm lấy vỏ"
                onChange={() =>
                  this.changeValueForm("IsNeedReloadRouteDetailWhenEdit", true)
                }
                // disabled={consignmentIsSelected}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="ContainerYard">Điểm hạ vỏ</Label>
              <Field
                name="ContainerReturnYard"
                component={SearchableSelectInput}
                options={allAddresses}
                placeholder="Chọn điểm hạ vỏ"
                onChange={() =>
                  this.changeValueForm("IsNeedReloadRouteDetailWhenEdit", true)
                }
                // disabled={consignmentIsSelected}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="PortExportId">Cảng xuất</Label>
              <Field
                name="PortExportId"
                component={SearchableSelectInput}
                options={allAddresses}
                placeholder="Chọn cảng xuất"
                // disabled={consignmentIsSelected}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="DispatchPersonnelId">Người làm lệnh</Label>
              <Field
                name="DispatchPersonnelId"
                component={SearchableSelectInput}
                options={dispatchPersons}
                placeholder="Chọn người làm lệnh"
                // disabled={consignmentIsSelected}
              />
            </FormGroup>
          </Col>
        </Row>

        <Row form>
          <Col>
            <FormGroup>
              {/* update lại cả ngày xe đi, xe về bên điều xe */}
              <Label for="ApplyDate">Ngày vận chuyển</Label>
              <Field
                name="ApplyDate"
                component={renderField}
                type="date"
                placeholder="Nhập ngày vận chuyển"
              />
            </FormGroup>
          </Col>
          {/* <Col>
            <FormGroup>
              <Label for="EstimatedTruckingPlanFinishDate">Ngày kết thúc</Label>
              <Field
                name="EstimatedTruckingPlanFinishDate"
                component={renderField}
                type="date"
                placeholder="Nhập ngày kết thúc"
              />
            </FormGroup>
          </Col> */}
          {/*<Col>
            <FormGroup>
              <Label for="ShellCategoryId">Loại vỏ</Label>
              <Field
                type="select"
                name="ShellCategoryId"
                options={this.props.listShells}
                component={SearchableSelectInput}
                placeholder="Chọn loại vỏ"
              />
            </FormGroup>
        </Col>*/}
          <Col>
            <FormGroup>
              <Label for="TruckingTripNumber">Số lượng xe điều vận</Label>
              <Field
                name="TruckingTripNumber"
                component={renderField}
                type="text"
                normalize={(value) =>
                  normalizeInputToReadableString(value, false, false)
                }
                placeholder="Nhập số lượng điều vận"
                validate={[this.validateQuantityCars]}
                //disabled={!isNull(Id)}
              />
            </FormGroup>
          </Col>
          {formData?.TruckingTypeId === TRUCKING_TYPE.RETAIL ? (
            <Col>
              <FormGroup>
                <Label for="startDate">Áp dụng cho chuyến ?</Label>
                <Field
                  type="select"
                  name={`CalculatingCategoryId`}
                  options={this.props.calculatingCategories}
                  component={SearchableSelectInput}
                  placeholder="Chọn"
                  isClearable={false}
                />
              </FormGroup>
            </Col>
          ) : (
            <Col>
              <FormGroup>
                <Label for="Ton">Kg</Label>
                <Field
                  name="Ton"
                  component={renderField}
                  type="text"
                  placeholder="Nhập số tấn"
                  normalize={(value) =>
                    normalizeInputToReadableString(value, false, true)
                  }
                />
              </FormGroup>
            </Col>
          )}
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="PackingDate">Thời gian đóng rút hàng</Label>
              <Field name="PackingDate" component={renderField} type="time" />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="GoodsReturningDate">Thời gian hạ hàng</Label>
              <Field
                name="GoodsReturningDate"
                component={renderField}
                type="time"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Field
                idName="isMultiplePoint"
                type="checkbox"
                name="isMultiplePoint"
                component={renderCheckboxField}
                normalize={(value) => !!value}
                label="Kế hoạch đóng trả nhiều điểm"
              />
              <Button
                color="success"
                onClick={() => this.onChangeDetailRoutes(0, true)}
                className="mt-2"
                disabled={
                  !isMultiplePoint || !formData?.IsNeedReloadRouteDetailWhenEdit
                }
              >
                <i className="fa fa-road" aria-hidden="true"></i>Kế hoạch chi
                tiết
              </Button>
            </FormGroup>
          </Col>
        </Row>

        <Row form>
          <Col>
            <FormGroup>
              <Label for="RecipientNameDailyTransport">
                Thông tin người nhận hàng
              </Label>
              <Field
                name="RecipientNameDailyTransport"
                component={renderField}
                type="text"
                placeholder="Nhập thông tin người nhận hàng"
                // disabled={formData?.ConsignmentId}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="Note">Ghi chú</Label>
              <Field
                name="Note"
                component={renderField}
                type="textarea"
                placeholder="Nhập ghi chú"
                // disabled={formData?.ConsignmentId}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <span className="text-danger font-italic">
            {isInValidateChangeRouteDetail
              ? "Vui lòng vào Kế hoạch chi tiết để cập nhật lại tuyến đường"
              : ""}
          </span>
        </Row>
      </>
    );
  }

  getContContainerIdsSelected(containers, containerDetail) {
    const contsArraySelected = containers.map((el) => el.DailyContainer ?? []);
    let contsSelected = [];
    for (let element of contsArraySelected) {
      contsSelected = [...contsSelected, ...element];
    }
    const contIds = contsSelected.map((el) => el.Id);
    const contShouldSelect = containerDetail.filter(
      (el) => !contIds.some((id) => id === el.Id),
    );
    return contShouldSelect;
  }

  renderValidateTruckingNumber = (truckingNumberCurrent) => {
    let isValidTruckingNumberMess = null;
    const { formData } = this.props;
    const { ConsignmentId } = formData;
    const {
      TruckingCount = 0,
      ConsignmentContainerCategory = [],
      TruckingTypeId,
      VehicleQuantity = 0,
    } = ConsignmentId;
    const totalContInit =
      TruckingTypeId === TRUCKING_TYPE.CONT
        ? ConsignmentContainerCategory.reduce(
            (pre, next) => pre + numberOf(next?.ContQuantity ?? 0),
            0,
          )
        : VehicleQuantity;
    const contQuantityContinue = totalContInit - TruckingCount;
    if (
      truckingNumberCurrent > contQuantityContinue &&
      TruckingTypeId === TRUCKING_TYPE.CONT
    ) {
      isValidTruckingNumberMess =
        "Số lượng điều xe vượt quá số lượng khai báo !";
    }
    this.changeValueForm(
      "isValidTruckingNumberMess",
      isValidTruckingNumberMess,
    );
  };

  changeTruckingNumber = () => {
    const { formData } = this.props;
    const { PlanInfoGroups = [] } = formData;
    const totalTruckingNumber = PlanInfoGroups.reduce(
      (pre, next) => pre + numberOf(next?.TruckingTripNumber ?? 0),
      0,
    );
    this.renderValidateTruckingNumber(totalTruckingNumber);
  };

  changeContainers = (item, i) => {
    const { formData, contsDetail } = this.props;
    const { PlanInfoGroups = [], containersSelected } = formData;
    let contNumbers = null;
    if (item) {
      contNumbers = item.length;
    }
    const planInfoGroupCopied = [...PlanInfoGroups];

    const itemUpdate = PlanInfoGroups[i];
    const itemUpdated = {
      ...itemUpdate,
      TruckingTripNumber: contNumbers,
      DailyContainer: item,
    };
    planInfoGroupCopied.splice(i, 1, itemUpdated);
    const contShouldSelect = this.getContContainerIdsSelected(
      planInfoGroupCopied,
      contsDetail,
    );
    const totalTruckingNumber = planInfoGroupCopied.reduce(
      (pre, next) => pre + numberOf(next?.TruckingTripNumber ?? 0),
      0,
    );
    this.renderValidateTruckingNumber(totalTruckingNumber);
    this.changeValueForm("PlanInfoGroups", planInfoGroupCopied);
    this.changeValueForm("containersSelected", contShouldSelect);
  };

  onChangeIsImportFromListCont = (event, index) => {
    const {
      formData: { PlanInfoGroups },
    } = this.props;
    const value = event.target.checked;
    const currentPlan = PlanInfoGroups;
    let plan = currentPlan[index];
    plan = {
      ...plan,
      isImportListCont: value,
      ContCategory: null,
      DailyContainer: null,
    };

    const newPlan = [...currentPlan];
    newPlan.splice(index, 1, plan);

    this.changeValueForm("PlanInfoGroups", newPlan);
  };

  changeValueForm = (field, value) => {
    this.props.change(field, value);
  };

  changeValueRecipientNameDailyTransport = () => {};

  onChangeDetailRoutes = async (index, isEditForm = false) => {
    const { formData } = this.props;
    const { RouteDetails, PlanInfoGroups, IsNeedReloadRouteDetailWhenEdit } =
      formData;
    let routeDetails = [];
    const isRefreshRouteCondition = isEditForm
      ? !IsNeedReloadRouteDetailWhenEdit
      : !PlanInfoGroups[index]?.IsNeedReloadRouteDetail;
    const additionPayloadGetRoute = isEditForm ? [] : PlanInfoGroups[index];
    if (
      !isNullOrEmpty(RouteDetails) &&
      !isNullOrEmpty(RouteDetails[index]) &&
      (isRefreshRouteCondition || formData?.Id)
    ) {
      routeDetails = RouteDetails[index];
    } else {
      const payloadForCreateRoute = { ...formData, ...additionPayloadGetRoute };
      routeDetails = await initRouteDetail({
        formValues: payloadForCreateRoute,
        address: this.props.allAddresses,
      });
    }
    this.openModalRouteDetail(routeDetails, index);
  };

  renderFieldsWithCaseSelectedConsignment() {
    const { formData, onCreateAddressOption, containers } = this.props;
    const { ConsignmentGoodsTypeId, ConsignmentContainer } = formData;
    const containerIdsOfConsignmentDefault = Array.from(
      new Set(ConsignmentContainer?.map((el) => getValue(el?.ContCategoryId))),
    );
    const mapContCategoriesSelectAllow = containers?.map((el) => {
      return {
        ...el,
        isDisabled: !containerIdsOfConsignmentDefault.includes(el?.value),
      };
    });
    return (
      <>
        <FieldArray
          name="PlanInfoGroups"
          component={PlanInfoGroup}
          allAddresses={this.props.allAddresses}
          dispatchPersons={this.props.dispatchPersons}
          listShells={this.props.listShells}
          contsDetail={this.props?.formData?.containersSelected ?? []}
          isExportGoodType={
            getValue(ConsignmentGoodsTypeId) ===
            CONSIGNMENT_GOOD_TYPE.INDUSTRIAL_AREA_EXPORT
          }
          changeContainers={this.changeContainers}
          changeTruckingNumber={this.changeTruckingNumber}
          contCategories={mapContCategoriesSelectAllow}
          calculatingCategories={this.props.calculatingCategories}
          formData={formData}
          onChangeIsImportFromListCont={this.onChangeIsImportFromListCont}
          onCreateAddressOption={onCreateAddressOption}
          setAddressModalVisible={this.setAddressModalVisible}
          changeValueForm={this.changeValueForm}
          onChangeDetailRoutes={this.onChangeDetailRoutes}
          changeIsReloadRouteDetail={this.changeIsReloadRouteDetail}
        />
      </>
    );
  }

  //#region render START
  renderDailyTransportPlanInfo() {
    const {
      consignments,
      customers,
      goodCategories,
      formData,
      onChangeCustomer,
      onCreateCustomerOption,
    } = this.props;
    const {
      ConsignmentId,
      isImportContWhenConsignmentCreated,
      Id = null,
      isValidTruckingNumberMess,
      ConsignmentGoodsTypeId = null,
    } = formData;
    const consignmentIsSelected = !isNull(ConsignmentId);
    const TruckingTypeOptions = this.props.truckingTypes
      ? this.props.truckingTypes.map((e) => {
          e.value = e.Id;
          e.label = e.TruckingType;
          return e;
        })
      : [];
    const isRequiredCutOfDate = CONSIGNMENT_TYPE_OUTPUT_IDS.includes(
      getValue(ConsignmentGoodsTypeId),
    );
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="ConsignmentId">
                Mã lô{" "}
                {ConsignmentId && <span className="text-danger"> * </span>}
              </Label>
              <Field
                defaultValue={
                  this.state.defaultConsignment.id
                    ? this.state.defaultConsignment
                    : null
                }
                defaultOptions={consignments}
                name="ConsignmentId"
                type="select"
                component={InstantSearchSelect}
                loadOptions={this.props.onGetConsignmentOptions}
                placeholder="Nhập vào mã lô"
                onChange={(value) => {
                  this.props.onChangeConsignmentCode(value);
                }}
                // disabled={this.props.initialValues?.Id}
                isDisabled={this.props?.formData?.Id}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="CustomerId">
                Khách hàng <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="CustomerId"
                options={customers}
                component={CreatableSelectInput}
                placeholder="Chọn khách hàng"
                disabled={consignmentIsSelected}
                onChange={onChangeCustomer}
                onCreateOption={(value) =>
                  this.setModalVisible(true, "CustomerId", value)
                }
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="GoodsCategoryId">
                Loại hàng <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="GoodsCategoryId"
                options={goodCategories}
                component={SearchableSelectInput}
                placeholder="Chọn loại hàng"
                disabled={consignmentIsSelected}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="vesselNo">Tên tàu</Label>
              <Field
                name="VesselNo"
                component={renderField}
                type="text"
                placeholder="Nhập tên tàu"
                disabled={consignmentIsSelected}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="ConsignmentGoodsTypeId">
                Loại lô hàng
                <span className="text-danger"> * </span>
              </Label>
              <Field
                name="ConsignmentGoodsTypeId"
                type="select"
                options={this.props.ConsignmentGoodsTypes}
                onChange={(e) => {
                  if (CONSIGNMENT_TYPE_OUTPUT_IDS.includes(getValue(e))) {
                    this.props.change(
                      "CutOffDate",
                      initDateTimeStringLocal(
                        moment().add(1, "days").format("yyyy-MM-DD"),
                      ),
                    );
                  }
                }}
                component={SearchableSelectInput}
                placeholder="Chọn loại lô hàng"
                validate={checkValueSelect}
                disabled={consignmentIsSelected}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="BillBookingNo">Bill/BookingNo</Label>
              <Field
                name="BillBookingNo"
                component={renderField}
                placeholder="Nhập Bill/BookingNo"
                disabled={consignmentIsSelected}
              />
            </FormGroup>
          </Col>
          {/* {ConsignmentId && !isImportContWhenConsignmentCreated && isNull(Id) && (
            <Col>
              <FormGroup>
                <Label for="ApplyDate">Ngày vận chuyển</Label>
                <Field name="ApplyDate" component={renderField} type="date" placeholder="Nhập ngày vận chuyển" />
              </FormGroup>
            </Col>
          )} */}
        </Row>
        <Row from>
          <Col>
            <FormGroup>
              <Label for="CutOffDate">
                Ngày cắt máng{" "}
                {isRequiredCutOfDate && (
                  <span className="text-danger"> * </span>
                )}
              </Label>
              <Field
                name="CutOffDate"
                component={renderField}
                type="datetime-local"
                placeholder="Nhập ngày cắt máng"
                validate={isRequiredCutOfDate ? requiredValue : null}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="CalculateByWeight">Cước VC tính theo ?</Label>
              <Field
                type="select"
                name={`CalculateByWeight`}
                options={TRUCKING_FEE_BY_WEIGHT_OPTIONS}
                component={SearchableSelectInput}
                placeholder="Chọn"
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form style={{ marginTop: "23px" }}>
          <Col md={12}>
            <Label for="no">Hình thức vận chuyển hàng</Label>
          </Col>
        </Row>
        <div style={{ border: "solid 1px #c8ced3", padding: "4px 8px", marginBottom: "4px", borderRadius: "6px" }}>
          <Row form>
            <Col>
              <FormGroup>
                <Label for="TruckingTypeId">
                  Hình thức <span className="text-danger"> * </span>
                </Label>
                <Field
                  type="select"
                  name="TruckingTypeId"
                  options={TruckingTypeOptions}
                  component={SelectInput}
                  placeholder="Chọn hình thức vận chuyển hàng"
                  onChange={(e) =>
                    this.props.onChangeSelectBox(e, SELECT_TYPE.GOODS_TYPES)
                  }
                  disabled={consignmentIsSelected}
                  normalize={(value) => numberOf(value)}
                ></Field>
              </FormGroup>
            </Col>
          </Row>
          {this.props.TruckingTypeId === TRUCKING_TYPE.CONT ? (
            <Fragment>
              {/* {this.props.showMessage && <Alert color="secondary">{this.props.message}</Alert>} */}
              <FieldArray
                name="ConsignmentContainer"
                component={ContCategoryQuantityGroups}
                containers={this.props.containers}
                selectedConts={this.props.selectedConts}
                disabled={consignmentIsSelected}
              />
            </Fragment>
          ) : null}
          {this.props.TruckingTypeId === TRUCKING_TYPE.BULK ||
          this.props.TruckingTypeId == TRUCKING_TYPE.RETAIL ? (
            <Row form>
              <Col>
                <FormGroup>
                  <Label for="TotalWeight">Trọng lượng (kg)</Label>
                  <Field
                    type="text"
                    name="TotalWeight"
                    component={renderField}
                    label="Nhập trọng lượng"
                    // validate={[requiredValue]}
                    normalize={(value) =>
                      normalizeInputToReadableString(value, false, true)
                    }
                    disabled={consignmentIsSelected}
                    onChange={(e) => {
                      if (this.props.TruckingTypeId === TRUCKING_TYPE.BULK)
                        this.props.onChangeTotalWeight(e);
                    }}
                  ></Field>
                </FormGroup>
              </Col>
              {this.props.TruckingTypeId === TRUCKING_TYPE.BULK && (
                <Col>
                  <FormGroup>
                    <Label for="VehicleWeight">
                      Trọng lượng chở mỗi xe (kg)
                    </Label>
                    <Field
                      type="text"
                      name="VehicleWeight"
                      component={renderField}
                      label="Nhập trọng lượng chở mỗi xe"
                      // validate={[requiredValue]}
                      normalize={(value) =>
                        normalizeInputToReadableString(value, false, true)
                      }
                      disabled={consignmentIsSelected}
                      onChange={(e) => this.props.onChangeVehicleWeight(e)}
                    />
                  </FormGroup>
                </Col>
              )}
              {this.props.TruckingTypeId === TRUCKING_TYPE.RETAIL && (
                <Col>
                  <FormGroup>
                    <Label for="PackageQuantity">
                      Số kiện
                      <span className="text-danger"> * </span>
                    </Label>
                    <Field
                      type="text"
                      name="PackageQuantity"
                      component={renderField}
                      label="Nhập số kiện"
                      onBlur={this.onChangePackageQuantity}
                      validate={[requiredValue]}
                      normalize={(value) =>
                        normalizeInputToReadableString(value, false, false)
                      }
                      disabled={consignmentIsSelected}
                    />
                  </FormGroup>
                </Col>
              )}
              <Col>
                <FormGroup>
                  <Label for="VehicleQuantity">
                    Số lượng xe <span className="text-danger"> * </span>
                  </Label>
                  <Field
                    type="text"
                    name="VehicleQuantity"
                    component={renderField}
                    label="Số lượng xe"
                    validate={[requiredValue]}
                    disabled={consignmentIsSelected}
                    normalize={(value) =>
                      normalizeInputToReadableString(value, false, false)
                    }
                    onChange={(e) => {
                      if (this.props.TruckingTypeId === TRUCKING_TYPE.BULK)
                        this.props.onChangeAmountVehicles(e);
                    }}
                  ></Field>
                </FormGroup>
              </Col>
            </Row>
          ) : null}
          {this.props.TruckingTypeId === TRUCKING_TYPE.RETAIL && (
            <Row form>
              <Col>
                <FormGroup>
                  <Label for="Length">Dài (m)</Label>
                  <Field
                    type="text"
                    name="Length"
                    component={renderField}
                    label="Nhập chiều dài kiện"
                    normalize={(value) =>
                      normalizeInputToReadableString(value, false, true)
                    }
                    disabled={consignmentIsSelected}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="Width">Rộng (m)</Label>
                  <Field
                    type="text"
                    name="Width"
                    component={renderField}
                    label="Nhập chiều rộng kiện"
                    normalize={(value) =>
                      normalizeInputToReadableString(value, false, true)
                    }
                    disabled={consignmentIsSelected}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="Height">Cao (m)</Label>
                  <Field
                    type="text"
                    name="Height"
                    component={renderField}
                    label="Nhập chiều cao kiện"
                    normalize={(value) =>
                      normalizeInputToReadableString(value, false, true)
                    }
                    disabled={consignmentIsSelected}
                  />
                </FormGroup>
              </Col>
            </Row>
          )}
        </div>
        {ConsignmentId && !isImportContWhenConsignmentCreated && isNull(Id)
          ? this.renderFieldsWithCaseSelectedConsignment()
          : this.renderFieldWithCaseCreateConsignment()}
        {isValidTruckingNumberMess && (
          <p className="text-danger">{isValidTruckingNumberMess}</p>
        )}
      </Fragment>
    );
  }

  checkDisableCreateTruckingPlan(formData) {
    const {
      TruckingTripNumber,
      DailyContainer,
      ConsignmentGoodsTypeId,
      ConsignmentId,
      isImportContWhenConsignmentCreated,
      PlanInfoGroups,
      Id = null,
      allContainerByConsignment = [],
      isValidTruckingNumberMess = null,
      TruckingTypeId,
    } = formData;
    // const truckingTypeId = ConsignmentId?.TruckingTypeId || TruckingTypeId;
    const isTruckingTypeCont = TruckingTypeId === TRUCKING_TYPE.CONT;
    let isDisable = false;
    const isExportConsignmentType = CONSIGNMENT_TYPE_OUTPUT_IDS.some(
      (el) => el === getValue(ConsignmentGoodsTypeId),
    );

    //TODO: check TH hang roi thi k check dieu kien so luong chuyen
    if (!isTruckingTypeCont) {
      return;
    }

    if (ConsignmentId && !isImportContWhenConsignmentCreated && isNull(Id)) {
      const { ConsignmentContainerCategory = [] } = ConsignmentId;
      const isSelectedTruckingNumber = PlanInfoGroups.every(
        (el) =>
          !isNullOrEmpty(el?.TruckingTripNumber) &&
          el?.TruckingTripNumber !== 0,
      );
      //   const isNotSelectedAddressForCreateTrackingPlan = PlanInfoGroups.some(
      //     (el) => isNullOrEmpty(el?.DestinationId) || isNullOrEmpty(el?.PortId)
      //   );

      const itemsNotSelectCont = isTruckingTypeCont
        ? PlanInfoGroups.filter((el) => !isTrue(el?.isImportListCont))
        : [];
      const totalTruckingNumberWithCaseNotSelectCont =
        itemsNotSelectCont.reduce(
          (pre, next) => pre + numberOf(next?.TruckingTripNumber ?? 0),
          0,
        );
      const totalContInit = ConsignmentContainerCategory.reduce(
        (pre, next) => pre + numberOf(next?.ContQuantity ?? 0),
        0,
      );

      const containersCreatedOfConsignment =
        allContainerByConsignment?.length ?? 0;
      const totalContAcceptCreate =
        totalContInit - containersCreatedOfConsignment;
      const isOverLoadCreateContainers =
        totalTruckingNumberWithCaseNotSelectCont > totalContAcceptCreate &&
        isNull(isValidTruckingNumberMess);
      isDisable = !isSelectedTruckingNumber || isOverLoadCreateContainers;
    } else {
      //   const isNotSelectedAddressForCreateTrackingPlan =
      // isNullOrEmpty(formData?.DestinationId) || isNullOrEmpty(formData?.PortId);

      //   if (isExportConsignmentType) {
      //   if (!TruckingTripNumber || TruckingTripNumber <= 0) isDisable = true;
      //   //   } else {
      //   // if (isTruckingTypeCont) isDisable = true;
      //   //   }
      // }
      // if (PlanInfoGroups) {
      //   let isConcategory = false;
      //   PlanInfoGroups.forEach((item) => {
      //     if (item.ContCategory && !item.isImportListCont) {
      //       isConcategory = true;
      //     }
      //   });
      //   if (isConcategory) {
      //     isDisable = false;
      //   }
      if (ConsignmentId) {
        if (isExportConsignmentType) {
          if (!TruckingTripNumber || TruckingTripNumber <= 0) isDisable = true;
        } else {
          if (isNullOrEmpty(DailyContainer)) isDisable = true;
        }
      } else {
        if (!isExportConsignmentType) {
          if (isNullOrEmpty(DailyContainer)) isDisable = false;
        }
      }
    }

    return isDisable;
  }

  onHandleUpdate = (values) => {
    if (this.state.validateQuantity) {
      this.onUpdateQuantityCars(true, values);
    } else {
      this.props.onHandleSubmit({ ...values, isSaveBtn: true });
    }
  };

  onSaveRouteDetail = (payload) => {
    const { RouteGroups = [], routeGroupDetailIndex } = payload;
    const { RouteDetails = [], Id } = this.props.formData;
    const newRoutes = [...RouteDetails];
    newRoutes.splice(routeGroupDetailIndex, 1, RouteGroups);
    this.changeValueForm("RouteDetails", newRoutes);

    if (isNullOrEmpty(Id)) {
      this.changeValueForm(
        `PlanInfoGroups[${routeGroupDetailIndex}.IsUpdatedRouteDetail]`,
        true,
      );
      this.changeIsReloadRouteDetail(routeGroupDetailIndex, false);
    }
    this.changeValueForm("IsNeedReloadRouteDetailWhenEdit", false);
    this.changeValueForm("IsUpdatedRouteDetailWhenEdit", true);
    this.closeModalRouteDetail();
  };

  changeIsReloadRouteDetail = (index, flag = true) => {
    this.changeValueForm(
      `PlanInfoGroups[${index}.IsNeedReloadRouteDetail]`,
      flag,
    );
  };

  checkSubmitWithDetailRoute = () => {
    const { formData } = this.props;
    const { Id, PlanInfoGroups = [] } = formData;
    if (isNull(Id)) {
      if (!isNullOrEmpty(PlanInfoGroups)) {
        return PlanInfoGroups.some(
          (el) =>
            el?.isMultiplePoint &&
            el?.IsNeedReloadRouteDetail &&
            !el?.IsUpdatedRouteDetail,
        );
      }
    } else {
      const isInvalid =
        formData?.isMultiplePoint &&
        formData?.IsNeedReloadRouteDetailWhenEdit &&
        !formData?.IsUpdatedRouteDetailWhenEdit;
      return isInvalid;
    }
  };

  renderFooterButton() {
    const {
      invalid,
      pristine,
      submitting,
      onCloseModal,
      onHandleSubmit,
      handleSubmit,
      formLoading,
      onCreateDriverPlan,
      formData,
      dailyTransportPlan,
    } = this.props;
    const {
      isImportContWhenConsignmentCreated,
      Id,
      isValidTruckingNumberMess,
    } = formData;
    const isEditFormNotImportCont =
      Id && !isTrue(isImportContWhenConsignmentCreated);
    const isDisableCreateTruckingPlan =
      this.checkDisableCreateTruckingPlan(formData);
    const isDisableSubmitWithDetailRoute = this.checkSubmitWithDetailRoute();

    return (
      <Fragment>
        {/* footer */}
        <div>
          {/*{dailyTransportPlan?.Id && dailyTransportPlan.TruckingTypeId === 2 ? (*/}
          {/*dailyTransportPlan.TruckingTypeId === 2 ? (
            <div
              className="mt-2"
              style={{
                float: 'left',
                paddingRight: '50px',
                opacity: this.props.isFullCont ? '0.5' : '1'
              }}
            >
              <Label for="file-upload" className="custom-file-upload">
                <i className="fa fa-cloud-upload"></i>
                Thêm file excel
              </Label>
              <Input
                id="file-upload"
                type="file"
                onChange={(e) => this.onClickImportExcel(e)}
                style={{ display: 'none' }}
                disabled={this.props.isFullCont}
              />
            </div>
            ) : null*/}
          {dailyTransportPlan.Id ? (
            <Button
              className="float-right  mt-2"
              color="success"
              // type="submit"
              disabled={
                invalid ||
                submitting ||
                pristine ||
                formLoading ||
                isValidTruckingNumberMess ||
                isDisableSubmitWithDetailRoute
              }
              onClick={handleSubmit((values) => this.onHandleUpdate(values))}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
          ) : null}
          <Button
            className="float-right  mt-2"
            color="secondary"
            onClick={() => onCloseModal()}
          >
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
          {!isEditFormNotImportCont ? (
            <Button
              className="float-right  mt-2"
              color="success"
              // type="submit"
              disabled={
                invalid ||
                submitting ||
                pristine ||
                formLoading ||
                isDisableCreateTruckingPlan ||
                isValidTruckingNumberMess ||
                isDisableSubmitWithDetailRoute
              }
              onClick={handleSubmit((values) => {
                // console.log(values);
                onCreateDriverPlan(values);
              })}
            >
              <i className="fa fa-truck"></i>&nbsp; Tạo KHĐX
            </Button>
          ) : null}
        </div>
      </Fragment>
    );
  }

  renderImportExcelModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowImportExcel}
                toggle={() => this.onClickCloseImportExcelModal()}
                className={"modal-primary modal-lg "}
              >
                <ModalHeader toggle={() => this.onClickCloseImportExcelModal()}>
                  Danh sách cont hàng
                </ModalHeader>
                <ModalBody>
                  <ImportExcel
                    sourceConts={this.props.uploadedConts}
                    onCloseModal={() => this.onClickCloseImportExcelModal()}
                    onHandleSubmit={(selected, conts) =>
                      this.onSubmitImportExcel(selected, conts)
                    }
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderRouteDetailModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowChangeRouteDetail}
                className={"modal-primary modal-lg "}
              >
                <ModalHeader>Thay đổi tuyến chi tiết</ModalHeader>
                <ModalBody>
                  <RouteDetailForm
                    address={this.props.allAddresses}
                    formValues={this.state?.routeDetail}
                    handleCloseModal={this.closeModalRouteDetail}
                    onHandleSubmit={this.onSaveRouteDetail}
                    routeGroupDetailIndex={this.state.routeGroupDetailIndex}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderCreateContainerModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                isOpen={this.state.isShowModalCreateCont}
                className={"modal-primary modal-lg "}
              >
                <ModalHeader>Tạo mới cont hàng</ModalHeader>
                <ModalBody>
                  <CreateContSerialNoForm
                    containerDefault={this.props?.formData}
                    contCategories={this.props.containers}
                    handleCloseModal={this.closeModalCreateCont}
                    onHandleSubmit={this.onHandleSubmitCreateCont}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderImportExcelModalConfirm() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowImportExcelConfirm}
                className={"modal-primary modal-lg "}
              >
                <ModalHeader>Thông báo</ModalHeader>
                <ModalBody>
                  <ImportExcelConfirm
                    selected={this.state.importExcelSelected}
                    conts={this.props.uploadedConts}
                    onCloseModal={(conts) =>
                      this.onClickCloseImportExcelModalConfirm(conts)
                    }
                    onHandleSubmit={(selected) =>
                      this.onSubmitImportExcelConfirm(selected)
                    }
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderForm = () => {
    return (
      <OverlayWrapper>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="CustomerName">
                  Tên khách hàng <span className="text-danger">*</span>
                </Label>
                <Field
                  name="CustomerName"
                  type="text"
                  component={renderField}
                  placeholder="Nhập tên khách hàng"
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="PreConsignmentCode">Mã khách hàng</Label>
                <Field
                  name="PreConsignmentCode"
                  type="text"
                  component={renderField}
                  placeholder="Nhập mã khách hàng"
                />
              </FormGroup>
            </Col>
          </Row>
        </Form>
      </OverlayWrapper>
    );
  };

  renderAddressForm = () => {
    const addresses =
      this.props.allAddresses?.map((e) => {
        return {
          value: e.Id,
          label: e.Address,
        };
      }) ?? [];
    return (
      <OverlayWrapper>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="a">
                  Địa chỉ <span className="text-danger">*</span>
                </Label>
                <Field
                  name="Address"
                  type="text"
                  component={renderField}
                  placeholder="Nhập địa chỉ"
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="RelatedAddressId">Địa chỉ mở rộng</Label>
                <Field
                  type="select"
                  name="RelatedAddressId"
                  options={addresses}
                  component={SearchableSelectInput}
                  //   validate={checkValueSelect}
                  placeholder="Chọn địa chỉ mở rộng"
                ></Field>
              </FormGroup>
            </Col>
          </Row>
        </Form>
      </OverlayWrapper>
    );
  };

  setModalVisible = (value, fieldName, defaultValue) => {
    this.setState({
      modalVisible: value,
      fieldNameCreate: fieldName,
      defaultValue,
    });
  };

  onCreateAddress = (formValue) => {
    if (!formValue.Address) return;
    const { fieldNameCreate } = this.state;
    const address = {
      Address: formValue.Address,
      RelatedAddressId: formValue?.RelatedAddressId?.value,
      RelatedAddress: formValue?.RelatedAddressId?.label,
      IsActived: true,
      Latitude: null,
      Longitude: null,
    };
    this.props.createRouteAddress(address).then((res) => {
      let changedValue = res.action.payload.data.data;
      changedValue = {
        ...changedValue,
        value: changedValue.Id,
        label: changedValue.Address,
      };
      this.props.getRouteAddessByPortCategory("").then((res1) => {
        if (typeof fieldNameCreate !== "string") {
          this.props.change(
            `PlanInfoGroups[${fieldNameCreate.index}][${fieldNameCreate.fieldName}]`,
            changedValue,
          );
        } else {
          this.props.change(this.state.fieldNameCreate, changedValue);
        }

        this.setAddressModalVisible(false);
      });
    });
  };

  renderUpdateCancleTable() {
    const quantitied = this.props?.defaultValue?.TruckingTripNumber;
    const quantity = this.props?.formData?.TruckingTripNumber;
    return (
      <OverlayWrapper>
        <div className="pl-3 pr-3">
          <Row>
            <h5>Số chuyến xe đã tạo: {quantitied}</h5>
          </Row>
          <Row>
            <h5>Số chuyến xe sau khi chỉnh sửa: {quantity}</h5>
          </Row>
          <Row>
            <h5 className="text-danger">
              <em>
                Số chuyến xe cần chuyển trạng thái hủy:{" "}
                {Number(quantitied) - Number(quantity)}
              </em>
            </h5>
          </Row>
          <hr />
          <Row>
            <h6>Bảng chọn chuyến xe muốn hủy</h6>
          </Row>
          <Row>
            <CancleDailyTransportPlanTable
              data={this.state.currentPlan?.TruckingPlans}
              conts={this.state.currentPlan?.ConsignmentContainers}
              onClickCheckbox={this.onClickCheckbox}
              status={this.props.status}
            />
          </Row>
        </div>
      </OverlayWrapper>
    );
  }

  onClickCheckbox = (values) => {
    this.setState({
      canclePlans: values,
    });
  };

  onSubmit() {
    const quantitied = this.props?.defaultValue?.TruckingTripNumber;
    const quantity = this.props?.formData?.TruckingTripNumber;
    const quantityNeedCancle = quantitied - quantity;
    if (quantityNeedCancle !== this.state.canclePlans.length) {
      toast.warn(`Số chuyến cho phép hủy là  ${quantityNeedCancle}`);
      return;
    }
    this.props.onHandleSubmit(
      { ...this.state.currentPlan, isSaveBtn: true },
      this.state.canclePlans,
    );
    this.setState({
      modalUpdateQuantityVisible: false,
    });
  }

  linkTotransportPlanCostTruckingFee(item) {
    const truckingPlans = item?.TruckingPlans?.find(
      (it) => it?.DailyTransportPlanId === item?.Id,
    );
    window.open("/management/transport-plan-cost-trucking-fee");
    const LinkTransportPlanCostTruckingFee = {
      DriverPlanCode: truckingPlans?.DriverPlanCode,
      fromDate: item.CreatedDate,
      toDate: item.CreatedDate,
    };
    localStorage.setItem(
      "LinkTransportPlanCostTruckingFee",
      JSON.stringify(LinkTransportPlanCostTruckingFee),
    );
  }

  render() {
    const { onHandleSubmit, handleSubmit, formLoading, formData } = this.props;
    const { TruckingTypeId: truckingTypeId } = formData;
    const isTruckingCont = getValue(truckingTypeId) === TRUCKING_TYPE.CONT;
    const weightSummary = getTotalWeightInput(formData);
    const isDisableAdditionalWeight =
      !isNullOrEmpty(formData?.ConsignmentId) || formData?.Id;
    const isHasAdditionalWeight =
      weightSummary?.pushWeight > 0 &&
      weightSummary?.totalTonInputted > 0 &&
      !weightSummary.isMinusTruckingNumber;
    return (
      <div>
        <OverlayWrapper active={formLoading || this.state.isLoadingModal}>
          <CreateInfosModal
            modalVisible={this.state.modalVisible}
            setModalVisible={this.setModalVisible}
            onSubmit={(formValue) => {
              this.props.onCreateCustomerOption(formValue);
              this.setModalVisible(false);
            }}
            defaultValue={this.state.defaultValue}
          >
            {this.renderForm()}
          </CreateInfosModal>
          <CreateInfosModal
            modalVisible={this.state.modalAddressVisible}
            setModalVisible={this.setAddressModalVisible}
            onSubmit={this.onCreateAddress}
            defaultValue={this.state.defaultValue}
            title="Tạo mới địa chỉ"
          >
            {this.renderAddressForm()}
          </CreateInfosModal>
          <CreateInfosModal
            modalVisible={this.state.modalUpdateQuantityVisible}
            setModalVisible={this.onUpdateQuantityCars}
            onSubmit={() => this.onSubmit()}
            title="Xác nhận danh sách chuyến cần chỉnh sửa"
          >
            {this.renderUpdateCancleTable()}
          </CreateInfosModal>

          <CardBody>
            {this.renderImportExcelModal()}
            {this.renderImportExcelModalConfirm()}
            {this.renderRouteDetailModal()}
            <Form
              id="form-create-driver"
              onSubmit={handleSubmit((values) => onHandleSubmit(values))}
            >
              {this.renderDailyTransportPlanInfo()}
              {!isNull(formData?.Id) ? (
                <Tooltip title="Mở quản lý cước vận chuyển">
                  <span
                    onClick={() => {
                      this.linkTotransportPlanCostTruckingFee(formData);
                    }}
                    className="text-danger font-weight-bold font-italic "
                    style={{ cursor: "pointer" }}
                  >
                    Lưu ý : Khi chỉnh sửa địa điểm đóng, rút, hạ hàng, cần
                    Refresh định mức để cập nhật định mức chi phí mới nhất của
                    KHĐX gắn với KHVC
                  </span>
                </Tooltip>
              ) : (
                ""
              )}
              {!isTruckingCont &&
              isHasAdditionalWeight &&
              isDisableAdditionalWeight ? (
                <>
                  <br />
                  <br />
                  <span className="text-danger">
                    Tổng khối lượng khai báo của lô:{" "}
                    {formatNumberToReadableString(
                      weightSummary?.totalWeightOfConsignment,
                    )}{" "}
                    kg
                  </span>
                  <br />
                  <span className="text-danger">
                    Khối lượng tăng thêm:{" "}
                    {formatNumberToReadableString(weightSummary?.pushWeight)} kg
                  </span>
                  <br />
                  <span className="text-danger font-weight-bold">
                    Xác nhận tăng thêm khối lượng vận chuyển cho lô hàng:{" "}
                    {formatNumberToReadableString(weightSummary?.pushWeight)} kg
                    ?
                  </span>
                </>
              ) : null}
              {this.renderFooterButton()}
              {this.renderCreateContainerModal()}
            </Form>
          </CardBody>
        </OverlayWrapper>
      </div>
    );
  }
  //#endregion
}

DailyTransportPlanForm.propTypes = {
  onCloseModal: PropTypes.func,
  onHandleSubmit: PropTypes.func,
  onCreateDriverPlan: PropTypes.func,
  defaultValue: PropTypes.object,
  formLoading: PropTypes.bool,
};

function initDefaultRouteDetail(props) {
  const { TruckingPlans = [] } = props.defaultValue;
  let result = [[]];
  if (isNullOrEmpty(TruckingPlans)) return [[]];
  const theFirstRoute = TruckingPlans[0]?.Routes ?? [];
  const lengthOfRoute = theFirstRoute.length;
  if (lengthOfRoute > 2) {
    result = [theFirstRoute];
  }
  return result;
}

function checkHaveMultiplePoint(props, routeDetailDefault) {
  const { Id = null } = props?.defaultValue;
  const flag =
    !isNull(Id) &&
    !isNullOrEmpty(routeDetailDefault) &&
    !isNullOrEmpty(routeDetailDefault[0]);
  return flag;
}

function getDefaultCalculateByWeight(props) {
  const truckingTypeId =
    props?.defaultValue?.Consignment?.TruckingTypeId ?? null;
  if (!truckingTypeId) return TRUCKING_FEE_BY_WEIGHT_OPTIONS[0].value;
  const result =
    truckingTypeId === TRUCKING_TYPE.CONT
      ? TRUCKING_FEE_BY_WEIGHT_OPTIONS[0].value
      : TRUCKING_FEE_BY_WEIGHT_OPTIONS[1].value;
  return result;
}

function getInitialValues(state, props) {
  const defaultContainer = props?.defaultValue?.ConsignmentContainers?.map(
    (e) => {
      return { ...e, value: e.Id, label: e.ContSerialNo };
    },
  );

  const routeDetailDefault = initDefaultRouteDetail(props);
  const initialValues = {
    ...props.defaultValue,
    ConsignmentContainer: props.defaultValue?.Consignment
      ?.ConsignmentContainerCategory ?? [{}],
    ApplyDate: props.defaultValue?.ApplyDate
      ? props.defaultValue?.ApplyDate.slice(0, 10)
      : moment().add(1, "days").format("yyyy-MM-DD"),
    TruckingTypeId:
      props.defaultValue?.Consignment?.TruckingTypeId ?? TRUCKING_TYPE.CONT,
    ConsignmentId: props?.defaultValue?.Consignment
      ? {
          ...(props?.defaultValue?.Consignment ?? {}),
          value: props?.defaultValue?.Consignment?.Id,
          label: props?.defaultValue?.Consignment?.ConsignmentCode,
        }
      : null,
    TruckingTripNumber: props.defaultValue?.TruckingTripNumber ?? null,
    OldTruckingTripNumber: props.defaultValue?.TruckingTripNumber ?? 0,
    ShellCategoryId: props.defaultValue?.ShellCategoryId ?? null,
    Ton: props.defaultValue?.Ton ?? null,
    TonOldValue: props.defaultValue?.Ton ?? 0,
    PackingDate: props.defaultValue?.PackingDate
      ? moment(props.defaultValue?.PackingDate).format("HH:mm")
      : moment().format("HH:mm"),
    GoodsReturningDate: props.defaultValue?.GoodsReturningDate
      ? moment(props.defaultValue?.GoodsReturningDate).format("HH:mm")
      : moment().format("HH:mm"),
    DailyContainer: defaultContainer,
    ConsignmentGoodsTypeId:
      props.defaultValue?.Consignment?.ConsignmentGoodsTypeId ??
      CONSIGNMENT_GOOD_TYPE.DOMESTIC,
    CustomerId: props.defaultValue?.Consignment?.CustomerId ?? null,
    GoodsCategoryId: props.defaultValue?.Consignment?.GoodsCategoryId ?? null,
    VesselNo: props.defaultValue?.Consignment?.VesselNo ?? null,
    DestinationId: props.defaultValue?.DestinationId ?? null,
    BillBookingNo: props.defaultValue?.Consignment?.BillBookingNo ?? null,
    PortId: props.defaultValue?.PortId ?? null,
    ContainerYard: props.defaultValue?.ContainerYard ?? null,
    Note: props.defaultValue?.Note ?? null,
    PlanInfoGroups: [],
    RouteDetails: routeDetailDefault,
    isMultiplePoint: checkHaveMultiplePoint(props, routeDetailDefault),
    containersSelected: [],
    isValidTruckingNumberMess: null,
    allContainerByConsignment: [],
    TotalWeight:
      normalizeInputToReadableString(
        props.defaultValue?.Consignment?.TotalWeight,
      ) ?? null,
    PackageQuantity:
      normalizeInputToReadableString(
        props.defaultValue?.Consignment?.PackageQuantity,
      ) ?? null,
    CalculatingCategoryId:
      props?.defaultValue?.TruckingPlans?.[0]?.CalculatingCategoryId ?? null,
    VehicleQuantity:
      normalizeInputToReadableString(
        props.defaultValue?.Consignment?.VehicleQuantity,
      ) ?? null,
    Width:
      normalizeInputToReadableString(props.defaultValue?.Consignment?.Width) ??
      null,
    Height:
      normalizeInputToReadableString(props.defaultValue?.Consignment?.Height) ??
      null,
    Length:
      normalizeInputToReadableString(props.defaultValue?.Consignment?.Length) ??
      null,
    VehicleWeight:
      normalizeInputToReadableString(
        props.defaultValue?.Consignment?.VehicleWeight,
      ) ?? null,
    CutOffDate: initDateTimeStringLocal(props?.defaultValue?.CutOffDate),
    DispatchPersonnelId: props?.defaultValue?.DispatchPersonnel
      ? {
          ...props?.defaultValue?.DispatchPersonnel,
          label:
            props?.defaultValue?.DispatchPersonnel?.FirstName +
            " " +
            props?.defaultValue?.DispatchPersonnel?.LastName,
          value: props?.defaultValue?.DispatchPersonnel?.Id,
        }
      : null,

    UpdateContainer: defaultContainer,
    RouteDetailsString: props?.defaultValue?.MultiPointOfRoutes ?? "",
    CalculateByWeight: getDefaultCalculateByWeight(props),
    IsSplitRoute: false,
  };
  return initialValues;
}

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, DAILY_TRANSPORT_PLAN_FORM_NAME);
  const selectedConts = formData.ConsignmentContainer;
  return {
    initialValues: getInitialValues(state, props),
    formData,
    selectedConts: selectedConts,
    TruckingTypeId: formData.TruckingTypeId,
    customers: normalizeToOptions(
      state.customerStore?.allCustomersByType?.data ?? [],
      "CustomerName",
    ),
    consignments: normalizeToOptions(
      state.orderManagementStore?.input?.data ?? [],
      "ConsignmentCode",
    ),
    calculatingCategories: normalizeToOptions(
      state.commonStore?.calculatingCategories,
      "Name",
    ),
    status: state.statusInfoStore.statusInfoDriverPlan.data,
    // select options END
  };
}

const isVehicleQuantityLessthanTotalCont = (values) => (value) => {
  const TruckingTripNumber = values.TruckingTripNumber
    ? Number(values.TruckingTripNumber)
    : 0;
  const { Id = null } = values;
  const isEditForm = !isNull(Id);
  let VehicleQuantity = 0;
  if (values.TruckingTypeId === 2) {
    if (values.ConsignmentContainer)
      values.ConsignmentContainer.map((element) => {
        const contQuantity = element.ContQuantity
          ? Number(element.ContQuantity)
          : 0;
        VehicleQuantity = VehicleQuantity + contQuantity;
        return 1;
      });
  } else {
    VehicleQuantity = values.VehicleQuantity
      ? Number(values.VehicleQuantity)
      : 0;
  }
  return TruckingTripNumber > VehicleQuantity && !isEditForm
    ? "Số xe điều vận phải nhỏ hơn hoặc bằng số lượng xe"
    : undefined;
};

function validateFieldContCategory(values, errors) {
  let currentQuantity = values?.ConsignmentId?.CurrentContQuantity || 0;
  (values?.PlanInfoGroups ?? []).forEach((item) => {
    if (item?.ContCategory) currentQuantity += 1;
  });
  const errPlanInfoGroups = (values?.PlanInfoGroups ?? []).map((item) => {
    const quantity = values?.ConsignmentId?.ContQuantity - currentQuantity;
    if (quantity < 0) {
      return {
        ContCategory: "Số lượng CONT vượt quá số lượng khai báo của lô",
      };
    }
    return {};
  });
  errors.PlanInfoGroups = errPlanInfoGroups;
}

function validate(values) {
  const errors = {};
  // validateField(values, 'Note', [hasMaxLength('', 500)], errors);

  validateFieldContCategory(values, errors);
  validateField(
    values,
    "TruckingTripNumber",
    [isVehicleQuantityLessthanTotalCont(values)],
    errors,
  );
  return errors;
}
function mapDispatchToProps(dispatch) {
  const functionsMap = {
    createDailyTransportPlan,
    actionGetCalculatingCategory,
    actionGetOrderManagementByCustomsClearanceCompleted:
      actionGetOrderManagementByCustomsClearanceCompleted,
    createRouteAddress: createRouteAddress,
    getRouteAddessByPortCategory: getRouteAddessByPortCategory,
    getStatusInfoOfDriverPlan: actionGetStatusInfoOfDriverPlan,
    actionCreateOrderManagement,
  };

  return dispatchFunctionMap(functionsMap)(dispatch);
}
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(
  reduxForm({ form: DAILY_TRANSPORT_PLAN_FORM_NAME, validate })(
    DailyTransportPlanForm,
  ),
);
