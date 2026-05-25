// import library
import React, { Component } from "react";
import { connect } from "react-redux";
// import actions
import {
  actionCreateListContainer,
  actionCreateTransportationPlanList,
  actionGetAllConsignmentGoodsType,
  actiongetConsignmentByConsignmentId,
  actionGetCustomsClearanceCompletedByOrderManagementID,
  actionGetTransportationPlanListByConsignmentIDPerPage,
  actionUploadFile,
  createRouteAddress,
  fetchAllCustomers,
  fetchGroupUsers,
  getEmployeesByPosition,
  getRouteAddessByPortCategory,
} from "actions";
import { numberOf } from "commons/MathUtils";
import { normalizeToOptions } from "commons/SelectUtils";
//import custom utils
import {
  composeDriverName,
  dispatchFunctionMap,
  initDateStringForInput,
  initDateTimeStringLocal,
  isEmptyArray,
  retrieveFormValues,
} from "commons/utils";
import {
  CONSIGNMENT_TYPE_INPUT_IDS,
  CONSIGNMENT_TYPE_OUTPUT_IDS,
  JOB_POSITION,
  TRUCKING_FEE_BY_WEIGHT_OPTIONS,
  TRUCKING_TYPE,
} from "const/common";
import httpClient from "HttpClient";
import moment from "moment";
// import custom components
import {
  CreateMultipleTruckingForm,
  DAILY_TRANSPORT_PLAN_FORM_NAME,
  DAILY_TRANSPORT_PLAN_LIST_NOTIFICATION_TOAST,
  DailyTransportPlanForm,
} from "Pages/DailyTransportPlanManagement/components";
import {
  getContainerTitle,
  initPointWhenChangeConsignment,
} from "Pages/DailyTransportPlanManagement/components/utils";
import PropTypes from "prop-types";
import { change } from "redux-form";
import { toastError, toastInfo } from "views/renderToast";

var getConsignmentTimeout = null;
const onGetConsignmentOptions = (value, callback) => {
  clearTimeout(getConsignmentTimeout);
  getConsignmentTimeout = setTimeout(() => {
    httpClient
      .get(`/Consignment/getByConsignmentCode?code=${value}`)
      .then((res) => {
        const consignments = res?.data?.data
          ? res.data.data.map((item) => {
              return {
                ...item,
                value: item.Id,
                label: item.ConsignmentCode,
              };
            })
          : [];
        callback(consignments);
      });
  }, 1000);
};

class DailyTransportPlanFormContainer extends Component {
  //#region life cycle
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
    };
  }
  componentDidMount() {
    const {
      getConsignmentByConsignmentId,
      formData,
      actionGetCustomsClearanceCompletedByOrderManagementID,
    } = this.props;
    const { isMultiCreateTrucking } = formData;
    const getContainerAcs = isMultiCreateTrucking
      ? getConsignmentByConsignmentId
      : actionGetCustomsClearanceCompletedByOrderManagementID;
    const id = this.props.dailyTransportPlan.ConsignmentId ?? null;
    if (id) {
      getContainerAcs(id);
    }
    this.props.actionGetAllConsignmentGoodsType();
    const idConsignment =
      this.props.dailyTransportPlan.ConsignmentId === null
        ? this.props.dailyTransportPlan?.Id || null
        : this.props.dailyTransportPlan.ConsignmentId || null;
    if (idConsignment) {
      const pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
      this.props.actionGetTransportationPlanListByConsignmentIDPerPage(
        idConsignment,
        1,
        pageSize,
      );
    }
    this.props.getEmployeesByPosition(JOB_POSITION.CUS);
  }
  //#endregion

  dispatchChangePersons = (DispatchPersonnelId) => {
    if (DispatchPersonnelId) return DispatchPersonnelId;
    const currentEmployeeId = localStorage.getItem("employeeInfoId");
    const currentEmployeeFullName = localStorage.getItem("employeeFullName");
    const data = {
      Id: +currentEmployeeId,
      PhoneNumber: null,
      CitizenIdNo: null,
      Allowance: null,
      GuaranteeMoney: null,
      MonthlyAmortization: null,
      GuaranteeTotal: null,
      GuaranteeExpried: null,
      GuaranteeMonth: null,
      GuaranteeStartDate: null,
      value: +currentEmployeeId,
      label: currentEmployeeFullName,
    };
    return data;
  };

  updateContDetailWhenChangeConsignment = (consignmentId) => {
    const {
      getConsignmentByConsignmentId,
      formData,
      actionGetCustomsClearanceCompletedByOrderManagementID,
      change,
      contsDetail,
    } = this.props;
    const { isMultiCreateTrucking } = formData;
    const getContainerAcs = isMultiCreateTrucking
      ? getConsignmentByConsignmentId
      : actionGetCustomsClearanceCompletedByOrderManagementID;
    getContainerAcs(consignmentId).then((res) => {
      const dataResponse = res?.value?.data?.data || [];
      const data = normalizeToOptions(dataResponse, getContainerTitle);
      change("DailyTransportPlanForm", "containersSelected", data ?? []);
    });
  };

  //#region  logic START
  onChangeConsignmentCode = (value, isMultiCreateTrucking = false) => {
    const consignmentGoodsTypeId = value?.ConsignmentGoodsTypeId ?? null;
    const isImportConsignment = CONSIGNMENT_TYPE_INPUT_IDS.includes(
      consignmentGoodsTypeId,
    );
    const isExportConsignment = CONSIGNMENT_TYPE_OUTPUT_IDS.includes(
      consignmentGoodsTypeId,
    );
    const updatedData = {
      ConsignmentId: value?.value ?? null,
      CustomerId: value?.CustomerId ?? null,
      GoodsCategoryId: value?.GoodsCategoryId ?? null,
      TruckingTypeId: value?.TruckingTypeId ?? 2,
      CalculateByWeight:
        value?.TruckingTypeId === TRUCKING_TYPE.CONT
          ? TRUCKING_FEE_BY_WEIGHT_OPTIONS[0].value
          : TRUCKING_FEE_BY_WEIGHT_OPTIONS[1].value,
      VesselNo: value?.VesselNo ?? null,
      TotalWeight: value?.TotalWeight ?? null,
      VehicleWeight: value?.VehicleWeight ?? null,
      ConsignmentCode: value?.ConsignmentCode ?? null,
      VehicleQuantity: value?.VehicleQuantity ?? null,
      PackageQuantity: value?.PackageQuantity ?? null,
      ConsignmentContainer: value?.ConsignmentContainerCategory ?? [{}],
      ConsignmentGoodsTypeId: value?.ConsignmentGoodsTypeId ?? null,
      BillBookingNo: value?.BillBookingNo ?? null,
      CutOffDate: initDateTimeStringLocal(
        isExportConsignment
          ? moment().add(1, "days").format("yyyy-MM-DD")
          : value?.CutOffDate,
      ),
      ...initPointWhenChangeConsignment(isImportConsignment, value),
      PlanInfoGroups: [
        {
          ...initPointWhenChangeConsignment(isImportConsignment, value),
          ShellCategoryId: value?.ShellCategoryId,
          DispatchPersonnelId: this.dispatchChangePersons(
            value?.DispatchPersonnelId,
          ),
          PackingDate: value?.PackingDate
            ? moment(value?.PackingDate).format("HH:mm")
            : moment().format("HH:mm"),
          ApplyDate: moment().add(1, "days").format("yyyy-MM-DD"),
        },
      ],
      RouteDetails: [[]],
    };
    if (updatedData.ConsignmentId) {
      this.updateContDetailWhenChangeConsignment(updatedData.ConsignmentId);
    }
    const urlGetContainer = isMultiCreateTrucking
      ? `/ConsignmentContainer/getByConsignmentId?ConsignmentId=${updatedData.ConsignmentId}`
      : `/ConsignmentContainer/getByConsignmentIdNotInDailyTransport?consignmentId=${updatedData.ConsignmentId}`;
    httpClient.get(urlGetContainer).then((res) => {
      const dataResponse = res?.data?.data || [];
      const data = normalizeToOptions(dataResponse, getContainerTitle);
      this.props.change(
        "DailyTransportPlanForm",
        "containersSelected",
        data ?? [],
      );
      if (!isEmptyArray(dataResponse) || isMultiCreateTrucking) {
        updatedData.PlanInfoGroups = updatedData.PlanInfoGroups.map((item) => ({
          ...item,
          isImportListCont: true,
        }));
        this.props.change(
          "DailyTransportPlanForm",
          "PlanInfoGroups",
          updatedData.PlanInfoGroups,
        );
      }
    });

    httpClient
      .get(
        `/ConsignmentContainer/getByConsignmentId?consignmentId=${updatedData.ConsignmentId}`,
      )
      .then((res) => {
        const containers = res?.data?.data ?? [];
        this.props.change(
          "DailyTransportPlanForm",
          "allContainerByConsignment",
          containers,
        );
      })
      .catch(() => {
        return [];
      });
    Object.keys(updatedData).forEach((key) => {
      this.props.change("DailyTransportPlanForm", key, updatedData[key]);
    });
  };

  updateVehicleQuantity(totalWeight, vehicleWeight) {
    const totalWeightNum = numberOf(totalWeight);
    const vehicleWeightNum = numberOf(vehicleWeight);
    const vehicleWeightNumIsZero =
      vehicleWeightNum === null || vehicleWeightNum === 0;
    let vehicleQuantity = 0;
    if (!vehicleWeightNumIsZero) {
      const result = totalWeightNum / vehicleWeightNum;
      vehicleQuantity = Math.ceil(result);
    }
    this.props.change(
      DAILY_TRANSPORT_PLAN_FORM_NAME,
      "VehicleQuantity",
      vehicleQuantity,
    );
  }

  onChangeTotalWeight = (event) => {
    const value = event.target.value;
    const {
      formData: { VehicleWeight },
    } = this.props;
    this.updateVehicleQuantity(value, VehicleWeight);
  };

  onChangeVehicleWeight = (event) => {
    const value = event.target.value;
    const {
      formData: { TotalWeight },
    } = this.props;
    this.updateVehicleQuantity(TotalWeight, value);
  };

  onChangeAmountVehicles = () => {
    this.props.change(DAILY_TRANSPORT_PLAN_FORM_NAME, "TotalWeight", 0);
    this.props.change(DAILY_TRANSPORT_PLAN_FORM_NAME, "VehicleWeight", 0);
  };

  onClickImportExcel = (e) => {
    if (e === null || e === undefined) {
      return;
    }
    const file = e.target.files[0];
    this.props.actionUploadFile(file);
    e.target.value = null;
  };
  createTransportationPlanList = (body, type) => {
    const {
      getConsignmentByConsignmentId,
      formData,
      actionCreateListContainer,
      actionCreateTransportationPlanList,
      actionGetCustomsClearanceCompletedByOrderManagementID,
      change,
      contsDetail,
    } = this.props;
    const { isMultiCreateTrucking } = formData;
    const action = type
      ? actionCreateListContainer
      : actionCreateTransportationPlanList;
    const getContainerAcs = isMultiCreateTrucking
      ? getConsignmentByConsignmentId
      : actionGetCustomsClearanceCompletedByOrderManagementID;
    const initPlanInfoGroups = [
      {
        DispatchPersonnelId: this.dispatchChangePersons(),
        PackingDate: moment().format("HH:mm"),
        ApplyDate: moment().add(1, "days").format("yyyy-MM-DD"),
        PortId: null,
        DestinationId: null,
        ContainerYard: null,
        ShellCategoryId: null,
        ContainerReturnYard: null,
        PortExportId: null,
        Note: null,
        isImportListCont: true,
      },
    ];
    action(body)
      .then((res) => {
        getContainerAcs(body.ConsignmentId).then((res) => {
          const containerOptions = (res?.value?.data?.data ?? []).map((item) => ({
            ...item,
            value: item.Id,
            label: item.ContSerialNo || item.Id,
          }));
          change(
            "DailyTransportPlanForm",
            "containersSelected",
            containerOptions,
          );
        });
        httpClient
          .get(
            `/ConsignmentContainer/getByConsignmentId?consignmentId=${body.ConsignmentId}`,
          )
          .then((res) => {
            const containers = res?.data?.data ?? [];
            change(
              "DailyTransportPlanForm",
              "allContainerByConsignment",
              containers,
            );
            change(
              "DailyTransportPlanForm",
              "PlanInfoGroups",
              initPlanInfoGroups,
            );
          })

          .catch(() => {
            return [];
          });
        this.toastSuccess(this.props.msg || "Thêm dữ liệu thành công");
        return true;
      })
      .catch((err) => {
        this.toastError(this.props.msg ?? "Thêm dữ liệu thất bại");
        return false;
      });
  };
  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, DAILY_TRANSPORT_PLAN_LIST_NOTIFICATION_TOAST);
  };

  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, DAILY_TRANSPORT_PLAN_LIST_NOTIFICATION_TOAST);
  };

  onCreateAddressOption = (value, fieldName, index) => {
    const payload = {
      IsActived: true,
      Address: value,
    };
    this.props
      .createRouteAddress(payload)
      .then((res) => {
        const data = res?.value?.data?.data;
        const dataForm = {
          ...data,
          value: data?.Id,
          label: data?.Address,
        };
        this.props.getRouteAddessByPortCategory("");
        if (index != undefined) {
          const field = `PlanInfoGroups[${index}].${fieldName}`;
          this.props.change(DAILY_TRANSPORT_PLAN_FORM_NAME, field, dataForm);
        } else {
          this.props.change(
            DAILY_TRANSPORT_PLAN_FORM_NAME,
            fieldName,
            dataForm,
          );
        }
      })
      .catch((err) => {
        this.toastError("Thêm dữ liệu thất bại!");
      });
  };
  //#endregion

  render() {
    const { formLoading, defaultValue, isCreateMultipleTruckingForm } =
      this.props;
    const isFullCont =
      this.props.dailyTransportPlan?.ContQuantity ===
      this.props.contsDetail?.length;

    return isCreateMultipleTruckingForm ? (
      <CreateMultipleTruckingForm
        {...this.props.options}
        defaultValue={defaultValue}
        formLoading={formLoading}
        onCloseModal={this.props.onCloseModal}
        onHandleSubmit={this.props.onHandleSubmit}
        truckingTypes={this.props.truckingTypes}
        onChangeSelectBox={this.props.onChangeSelectBox}
        TruckingTypeId={this.props.TruckingTypeId}
        containers={this.props.containers}
        onChangeConsignmentCode={this.onChangeConsignmentCode}
        onCreateCustomerOption={this.props.onCreateCustomerOption}
        onChangeCustomer={this.props.onChangeCustomer}
        customers={this.props.customers}
        onGetConsignmentOptions={onGetConsignmentOptions}
        consignments={this.props.consignments}
        goodCategories={this.props.goodCategories}
        allAddresses={this.props.allAddresses}
        onChangeTotalWeight={this.onChangeTotalWeight}
        onChangeVehicleWeight={this.onChangeVehicleWeight}
        onChangeAmountVehicles={this.onChangeAmountVehicles}
        onClickImportExcel={this.onClickImportExcel}
        uploadedConts={this.props.uploadedConts}
        dailyTransportPlan={this.props.dailyTransportPlan}
        createTransportationPlanList={this.createTransportationPlanList}
        onCreateDriverPlan={this.props.onCreateDriverPlan}
        isFullCont={isFullCont}
        contsDetail={this.props.contsDetail}
        ConsignmentGoodsTypes={this.props.ConsignmentGoodsTypes}
        listShells={this.props.listShells}
        onCreateAddressOption={this.onCreateAddressOption}
        dispatchPersons={this.props.dispatchPersons}
      />
    ) : (
      <DailyTransportPlanForm
        {...this.props.options}
        defaultValue={defaultValue}
        formLoading={formLoading}
        onCloseModal={this.props.onCloseModal}
        onHandleSubmit={this.props.onHandleSubmit}
        truckingTypes={this.props.truckingTypes}
        onChangeSelectBox={this.props.onChangeSelectBox}
        TruckingTypeId={this.props.TruckingTypeId}
        containers={this.props.containers}
        onChangeConsignmentCode={this.onChangeConsignmentCode}
        onCreateCustomerOption={this.props.onCreateCustomerOption}
        onChangeCustomer={this.props.onChangeCustomer}
        customers={this.props.customers}
        onGetConsignmentOptions={onGetConsignmentOptions}
        consignments={this.props.consignments}
        goodCategories={this.props.goodCategories}
        allAddresses={this.props.allAddresses}
        onChangeTotalWeight={this.onChangeTotalWeight}
        onChangeVehicleWeight={this.onChangeVehicleWeight}
        onChangeAmountVehicles={this.onChangeAmountVehicles}
        onClickImportExcel={this.onClickImportExcel}
        uploadedConts={this.props.uploadedConts}
        dailyTransportPlan={this.props.dailyTransportPlan}
        createTransportationPlanList={this.createTransportationPlanList}
        onCreateDriverPlan={this.props.onCreateDriverPlan}
        isFullCont={isFullCont}
        contsDetail={this.props.contsDetail}
        ConsignmentGoodsTypes={this.props.ConsignmentGoodsTypes}
        listShells={this.props.listShells}
        onCreateAddressOption={this.onCreateAddressOption}
        dispatchPersons={this.props.dispatchPersons}
      />
    );
  }
}

DailyTransportPlanFormContainer.propTypes = {
  onHandleSubmit: PropTypes.func,
  onCloseModal: PropTypes.func,
};

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, DAILY_TRANSPORT_PLAN_FORM_NAME);
  let ConsignmentGoodsTypes =
    state.goodsTypeStore && state.goodsTypeStore.consignmentGoodsType
      ? state.goodsTypeStore.consignmentGoodsType.map((item, i) => {
          return {
            ...item,
            label: item.ConsignmentGoodsType,
            value: item.Id,
            Id: item.Id,
          };
        })
      : [];

  return {
    ...state.dailyTransportPlanStore,
    formData,
    options: {
      customers: state.customerStore.allCustomers,
    },
    uploadedConts: state.utilsStore?.conts?.data ?? [],
    contsDetail: normalizeToOptions(
      state.orderManagementStore.customsCleanrances.data,
      getContainerTitle,
    ),
    msg: state.transportationPlanStore.msg,
    listShells: normalizeToOptions(
      state.shellCategoryInfoStore?.listData ?? [],
      "Name",
    ),
    ConsignmentGoodsTypes: ConsignmentGoodsTypes,
    dispatchPersons: normalizeToOptions(
      state.employeesReducer.listAll,
      composeDriverName,
    ),
  };
}

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    fetchAllCustomers,
    change,
    actionGetCustomsClearanceCompletedByOrderManagementID,
    getConsignmentByConsignmentId: actiongetConsignmentByConsignmentId,
    actionUploadFile,
    actionGetAllConsignmentGoodsType,
    actionCreateTransportationPlanList,
    actionGetTransportationPlanListByConsignmentIDPerPage,
    createRouteAddress,
    getRouteAddessByPortCategory,
    getEmployeesByPosition,
    actionCreateListContainer,
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(DailyTransportPlanFormContainer);
