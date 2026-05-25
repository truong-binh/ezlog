import React, { Fragment } from "react";
import { connect } from "react-redux";
import {
  Button,
  Card,
  CardImg,
  Col,
  Form,
  FormGroup,
  Label,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
} from "reactstrap";
import { actionGetAllMoocs } from "actions/mooc";
import { actionGetAllEquipmentCategory } from "actions/repair/equipmentCategory";
import { getOldSerialNo } from "actions/repair/expirationDate";
import { getSparepartReceivingById } from "actions/repair/importSparePartManagement";
import { actionGetRepairById } from "actions/repair/repairManagement";
import {
  getDefaultValueSparepart,
  getPositionTypeRepair,
  getSparepartDetailByProviderAndSparepartId,
} from "actions/repair/sparepartDetail";
import {
  actionGetAllSparePart,
  actionGetSparePartById,
} from "actions/repair/sparePartsManagement";
import { getAllSuppier, getSuppierBySparepart } from "actions/repair/supplier";
import { actionGetAllVehicles } from "actions/vehicleInfoManagementActions";
import {
  actionGetWarehouseExportPerPage,
  getBillNoteBySparepart,
} from "actions/warehouseExport";
import { normalizeInputToReadableString } from "commons/MathUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  combinePlateNo,
  dispatchFunctionMap,
  isNull,
  isNullOrEmpty,
} from "commons/utils";
import { fommatCurrency } from "commons/ValidateEditable";
import {
  CheckRepairedDateAndRepairExpirationDate,
  checkValueSelect,
  maxLength,
  maxValue,
  minValue,
  required,
} from "commons/ValidateType";
import {
  hasMaxValue,
  hasMinValue,
  required as requiredFromUtils,
  validateField,
} from "commons/ValidateUtils";
import { CUSTOMER_TYPE, SUA_CHUA_BAO_DUONG_FIELDS } from "const/common";
import { BTN_SAVE_AND_CONTINUE } from "const/common";
import moment from "moment";
import { Field, getFormValues, reduxForm } from "redux-form";
import { getOdoIndexFromGPSSrv } from "services/truckingGPS";

import "Pages/Repair/RepairDetails/styles.css";
import { formatCurrency } from "commons/formatedNumber";
import httpClient from "HttpClient";
import { el } from "date-fns/locale";

const renderField = React.lazy(() => import("views/CustomInput/ValidateField"));
const CreatableSelectInput = React.lazy(
  () => import("views/FormComponent/CreatableSelectInput"),
);
const renderCheckboxField = React.lazy(
  () => import("views/FormComponent/renderCheckboxField"),
);
const renderRadioField = React.lazy(
  () => import("views/FormComponent/renderRadioField"),
);
const SearchableSelectInput = React.lazy(
  () => import("views/FormComponent/SearchableSelectInput"),
);

const changeFieldWithValueNull = [
  "ReplacementSparePartId",
  "SparePartDetailId",
  "CustomerId",
  "WarrantyPeriod",
  "TyrePositionId",
  // 'OdometerIndex',
  "SparePartName",
  "SparePartId",
  "SerialNo",
  "UnitPrice",
  "RepairFee",
  "ProcessingFee",
  "ReplacementExpirationDate",
  "OldSerialNo",
];
const EQUIPMENT_TIRE_ID = 6;
const max250 = maxLength(250);
const maxValue60 = maxValue(60);
const minValue0 = minValue(0);
const maxLength14 = maxLength(14);
const maxLength12 = maxLength(12);
const maxValue100 = maxValue(100);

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
      UnitPrice: null,
      WarrantyPeriod: null,
      RepairFee: null,
      //   ReplacementExpirationDate: null,
      isShowModal: false,
      modalUD: {},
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
    this.props.getAllSparePart().then((res) => {
      const unitName = res.value.data.data.find(
        (item) => item.Id === this?.props?.defaultValue?.SparePartId,
      );
      this.props.change("UnitName", unitName?.UnitModel?.UnitName ?? "");
    });
    this.props.getAllVehicles();
    this.props.getAllEquipmentCategory();
    this.props.getAllSuppier(CUSTOMER_TYPE.SPAREPART_PROVIDER);
    this.props.getPositionTypeRepair();
    this.props.getWarehouseExportPerPage(
      1,
      parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
    );
    if (this.props?.defaultValue?.SparePartId) {
      this.props.getSuppierBySparepart(this.props.defaultValue.SparePartId);
    }

    // const { repairDetail } = this.props;
    // this.initOdometer(repairDetail);
  };

  initOdometer = async (repairDetail) => {
    let totalKm = 0;
    let odometter = 0;
    const paramsGetOddoIndex = this.getOdoMetterIndexParams(repairDetail);
    if (paramsGetOddoIndex?.oddoIndex && paramsGetOddoIndex?.DateStart) {
      totalKm = await getOdoIndexFromGPSSrv(paramsGetOddoIndex)
        .then((res) => {
          return res?.data?.TotalKM ?? 0;
        })
        .catch(() => {
          return 0;
        });
      const endDate = new Date();
      const startDate = new Date(paramsGetOddoIndex.DateStartCompare);
      if (startDate.getTime() < endDate.getTime()) {
        odometter = totalKm - paramsGetOddoIndex.oddoIndex;
      } else if (startDate.getTime() > endDate.getTime()) {
        odometter = paramsGetOddoIndex.oddoIndex - totalKm;
      } else {
        odometter = 0;
      }
      this.props.change("OdometerIndex", odometter);
    }
  };

  getOdoMetterIndexParams(repairingDetail) {
    const oddoIndex = repairingDetail?.TractorTrailer?.OdometerIndex ?? 0;
    const oddoDateUpdate =
      repairingDetail?.TractorTrailer?.UpdateOdometerDate ?? null;
    const tractorTrailer = combinePlateNo(repairingDetail?.TractorTrailer);
    const params = {
      NumberPlate: tractorTrailer,
      DateStart: oddoDateUpdate
        ? moment(oddoDateUpdate).format("DD/MM/YYYY")
        : null,
      DateStartCompare: oddoDateUpdate
        ? moment(oddoDateUpdate).format("YYYY-MM-DD")
        : null,
      DateEnd: moment().format("DD/MM/YYYY"),
      oddoIndex,
    };
    return params;
  }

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

    if (nextProps.serialValueSelected !== this.props.serialValueSelected) {
      //   this.props.change('SerialNo', nextProps.serialValueSelected);
    }
  }

  openModalChangeImage = (isEnableAndRequirePositionField) => {
    if (!isEnableAndRequirePositionField) {
      return;
    }
    this.setState({
      isShowModal: !this.state.isShowModal,
    });
  };

  handleOpenModal() {
    this.setState({
      isShowModal: !this.state.isShowModal,
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false,
    });
  }

  renderShowModalImageCar() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal()}>
                  Vị trí lắp đặt
                </ModalHeader>
                <ModalBody>
                  <Card>
                    <CardImg src="/assets/img/car_new.jpg" alt="carimage" />
                  </Card>
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  getRepairFeeSuggestion = async (sparePartId, providerId) => {
    const params = { providerId: providerId, SparePartId: sparePartId };
    if (isNullOrEmpty(sparePartId)) return 0;
    return new Promise((resolve) => {
      httpClient
        .get("/RepairFeeSuggestion/getAll", { params })
        .then((res) => {
          resolve(res?.data?.data?.[0]?.RepairFee ?? 0);
        })
        .catch(() => {
          resolve(0);
        });
    });
  };

  onHandleChangeSparePartName = async (item, EquipmentCategoryId) => {
    this.props.change("SerialNo", null);
    this.props.change("ReplacementExpirationDate", null);
    this.setDefaultUsagePercentAndLifeSpan();
    const isOutSource = this.getValueIsOutSource();
    const providerValue = this.getProviderValue();
    const { repairDetail } = this.props;
    const carId =
      repairDetail && repairDetail.TractorTrailerId
        ? repairDetail.TractorTrailerId
        : null;
    const moocId =
      repairDetail && repairDetail.SemiTrailerId
        ? repairDetail.SemiTrailerId
        : null;
    const positionId = this.getPositionValue();
    const equipment = this.getEquipmentValue();
    const positionValue =
      equipment && equipment === EQUIPMENT_TIRE_ID && positionId
        ? positionId
        : null;
    const unitPriceHistory = item?.UnitPrice ?? 0;
    this.props.change("SerialNo", null);
    this.props.change("UnitName", item?.UnitModel?.UnitName ?? "");
    if (!item) {
      this.changeValueFields(changeFieldWithValueNull, null);
    } else {
      const isHasChild = item?.HasChild ?? null;
      this.props.getSuppierBySparepart(item.value);
      this.getListSerialOld(carId, item.value, moocId, positionValue);
      if (isOutSource) {
        if (this.props.repairById.RepairPlaceId) {
          this.props.change("CustomerId", this.props.repairById.RepairPlaceId);
          const repairFeeSuggess = await this.getRepairFeeSuggestion(
            item.value,
            this.props.repairById.RepairPlaceId,
          );
          if ([5, 7].includes(EquipmentCategoryId)) {
            this.changeValueDefault(fommatCurrency(repairFeeSuggess), 0, null);
          } else {
            this.changeValueDefault(0, formatCurrency(unitPriceHistory), null);
          }
          return;
        }
        if ([5, 7].includes(EquipmentCategoryId)) {
          const repairFeeSuggess = await this.getRepairFeeSuggestion(
            item.value,
            providerValue,
          );
          this.changeValueDefault(fommatCurrency(repairFeeSuggess), 0, null);
        } else {
          this.changeValueDefault(0, formatCurrency(unitPriceHistory), null);
        }
      } else {
        if (providerValue) {
          let repairFeeSuggess = 0; //
          if ([5, 7].includes(EquipmentCategoryId)) {
            repairFeeSuggess = await this.getRepairFeeSuggestion(
              item.value,
              providerValue,
            );
          }
          // TODO: fetch api get default value with sparepart and provider
          const data = await this.getDefaultValueWithSparepartAndProvider(
            item.value,
            providerValue,
          );
          this.changeDefaultValueWithSparepartAndProvider(
            item.value,
            data,
            isHasChild,
            providerValue,
            repairFeeSuggess,
          );
        }
        this.props.change("CustomerId", null);
      }
      //TODO: Init giá gần nhất của phụ tùng vào ô đơn giá
      if ([5, 7].includes(EquipmentCategoryId)) {
        const repairFeeSuggess = await this.getRepairFeeSuggestion(
          item.value,
          null,
        );
        this.changeValueDefault(fommatCurrency(repairFeeSuggess), 0, null);
      } else {
        this.props.change("UnitPrice", formatCurrency(unitPriceHistory));
      }
    }
  };

  getDefaultValueWithSparepartAndProvider = async (sparepartId, providerId) => {
    let data = {
      repairFee: 0,
      unitPrice: 0,
      warrantyPeriod: 0,
    };
    await this.props
      .getDefaultValueSparepart(sparepartId, providerId)
      .then((res) => {
        data = {
          ...data,
          repairFee: fommatCurrency(
            res?.value?.data?.data?.SparePartInfo?.RepairFee ?? 0,
          ),
          unitPrice: fommatCurrency(res?.value?.data?.data?.Price ?? 0),
          warrantyPeriod: res?.value?.data?.data?.WarrantyPeriod ?? 0,
        };
      })
      .catch((err) => {
        console.log(err);
      });
    this.setValueReplacementExpirationDate(data.warrantyPeriod);
    this.setState({
      RepairFee: data.repairFee,
      WarrantyPeriod: data.warrantyPeriod,
    });
    return data;
  };

  changeDefaultValueWithSparepartAndProvider = (
    sparepartId,
    data,
    isHasChild,
    providerValue,
    repairFeeSuggess,
  ) => {
    const { repairFee, unitPrice, warrantyPeriod } = data;
    const repairFeeApply = repairFeeSuggess > 0 ? repairFeeSuggess : repairFee;
    if (!isHasChild) {
      this.changeValueDefault(
        fommatCurrency(repairFeeApply),
        unitPrice,
        warrantyPeriod,
      );
    } else {
      this.changeValueDefault(
        fommatCurrency(repairFeeApply),
        0,
        warrantyPeriod,
      );
      if (providerValue) {
        // TODO: fetch api get list new serial
        this.getListSerialSparepartDetail(sparepartId, providerValue);
      }
    }
  };

  getListSerialOld = (carId, sparepartId, moocId, tyrePositionId) => {
    this.props.getOldSerialNo(carId, sparepartId, moocId, tyrePositionId);
  };

  changeValueDefault = (repairFee, unitPrice, warrantyPeriod) => {
    this.props.change("RepairFee", repairFee);
    this.props.change("UnitPrice", unitPrice);
    this.props.change("WarrantyPeriod", warrantyPeriod);
  };

  changeSerialSelectInput = (item) => {
    if (item) {
      const repairFee = this.state.RepairFee;
      const unitPrice = fommatCurrency(item.ExportPrice);
      const warrantyPeriod = item.DepreciationBackDate;
      this.changeValueDefault(repairFee, unitPrice, warrantyPeriod);
      this.fixValueQuantityField(1);
      this.setValueReplacementExpirationDate(warrantyPeriod);
      this.props.change("DepreciationBackDate", item.DepreciationBackDate);
      this.props.change("LifeSpan", item.LifeSpan);
      this.props.change("UsagePercent", item.UsagePercent);
    } else {
      this.fixValueQuantityField(null);
      this.changeValueDefault(0, 0, 0);
      this.props.change("DepreciationBackDate", null);
      this.props.change("ReplacementExpirationDate", null);
      this.props.change("LifeSpan", null);
      this.props.change("UsagePercent", null);
    }
  };

  changeSerialTextInput = (event) => {
    const value = event.target.value;
    if (value) {
      this.fixValueQuantityField(1);
    } else {
      this.fixValueQuantityField(null);
    }
  };

  onChangeEquipmentCategoryId = (equipmentCategory) => {
    this.changeValueFields(changeFieldWithValueNull, null);
    this.setDefaultUsagePercentAndLifeSpan();
    // this.onHandleChangeSparePartName(null);
  };

  onChangeWarrantyPeriodvalue = (event) => {
    const value = event.target.value;
    if (value) {
      this.setValueReplacementExpirationDate(value);
    }
  };

  changeProvider = async (item) => {
    this.props.change("ReplacementExpirationDate", null);
    const sparepartSelected = this.getValueSparepart();
    const isHasChild = this.getHasChildValueSparepart();
    if (item) {
      if (sparepartSelected) {
        const repairFeeSuggess = await this.getRepairFeeSuggestion(
          sparepartSelected,
          item.value,
        );
        // TODO: fetch api get list new serial
        this.getListSerialSparepartDetail(sparepartSelected, item.value);
        // TODO: fetch api get default value with sparepart and provider
        const sparepartInfo =
          await this.getDefaultValueWithSparepartAndProvider(
            sparepartSelected,
            item.value,
          );
        this.changeDefaultValueWithSparepartAndProvider(
          sparepartSelected,
          sparepartInfo,
          isHasChild,
          item.value,
          repairFeeSuggess,
        );
      }
    } else {
      this.props.change("HasCreateBillExport", false);
      return;
    }
  };

  changeValueFields(fields, value) {
    if (fields && fields.length === 0) return;
    fields.forEach((field) => {
      return this.props.change(`${field}`, value);
    });
  }

  addWarrantyPeriodNumber = (value) => {
    let dateResult = "";
    let dt = new Date();
    let date = moment();
    date = date.add(value, "months").format("YYYY-MM-DD");
    // dt.setMonth(dt.getMonth() + value);
    // dateResult = initDateValueForInputDate(dt);
    return date;
  };

  setValueReplacementExpirationDate = (warrantyPeriodNumber) => {
    // const warrantyPeriod = this.getWarrantyPeriodValue();
    if (!warrantyPeriodNumber || warrantyPeriodNumber === 0) {
      this.props.change("ReplacementExpirationDate", null);
    } else {
      const warrantyPeriodNumberAdded =
        this.addWarrantyPeriodNumber(warrantyPeriodNumber);
      this.props.change("ReplacementExpirationDate", warrantyPeriodNumberAdded);
    }
  };

  changePositionValue = (item) => {
    const { repairDetail } = this.props;
    const carId =
      repairDetail && repairDetail.TractorTrailerId
        ? repairDetail.TractorTrailerId
        : null;
    const moocId =
      repairDetail && repairDetail.SemiTrailerId
        ? repairDetail.SemiTrailerId
        : null;
    const sparepartId = this.getValueSparepart();
    if (item) {
      // TODO: fetch api get old serial
      this.props
        .getOldSerialNo(carId, sparepartId, moocId, item.value)
        .then((res) => {
          const serials = res?.value?.data?.data ?? [];
          const serialValue =
            serials && serials.length > 0 ? serials[0].Id : null;
          const serialLabel =
            serials && serials.length > 0 ? serials[0].SerialNo : null;

          this.props.change("ReplacementSparePartId", serialValue);
          this.props.change("OldSerialNo", serialLabel);
        })
        .catch((err) => console.log(err));
    } else {
      this.props.change("ReplacementSparePartId", null);
      this.props.change("OldSerialNo", null);
    }
  };

  changeOldSerial = (item) => {
    if (item) {
      this.props.change("OldSerialNo", item.label);
    } else {
      this.props.change("OldSerialNo", null);
    }
  };

  getListSerialSparepartDetail(sparepartId, providerId) {
    this.props.getSparepartDetailByProviderAndSparepartId(
      sparepartId,
      providerId,
    );
  }

  getValueIsOutSource() {
    const { formData } = this.props;
    const isOutSourceValue = !isNull(formData) ? formData.IsOutSource : null;
    const isOutSource =
      isOutSourceValue && isOutSourceValue === "true" ? true : false;
    return isOutSource;
  }

  getHasChildValueSparepart() {
    const { formData } = this.props;
    const sparePart = !isNull(formData) ? formData.SparePartId : null;
    const hasChild =
      sparePart && sparePart.HasChild ? sparePart.HasChild : null;
    return hasChild;
  }

  getValueSparepart() {
    const { formData } = this.props;
    const sparePart = !isNull(formData) ? getValue(formData.SparePartId) : null;
    return sparePart;
  }

  getEquipmentValue() {
    const { formData } = this.props;
    const equipment = !isNull(formData)
      ? getValue(formData.EquipmentCategoryId)
      : null;
    return equipment;
  }

  getIsHasNewSerialValue() {
    const { formData } = this.props;
    const equipment = !isNull(formData) ? formData.SerialNo : null;
    return equipment;
  }

  getProviderValue() {
    const { formData } = this.props;
    const provider = !isNull(formData) ? getValue(formData.CustomerId) : null;
    return provider;
  }

  getWarrantyPeriodValue() {
    const { formData } = this.props;
    const warrantyPeriod = !isNull(formData)
      ? getValue(formData.WarrantyPeriod)
      : null;
    return warrantyPeriod;
  }

  getPositionValue() {
    const { formData } = this.props;
    const position = !isNull(formData)
      ? getValue(formData.TyrePositionId)
      : null;
    return position;
  }

  getValueLifeSpan() {
    const { formData } = this.props;
    const longevity = !isNull(formData) ? formData.LifeSpan : null;
    return longevity;
  }

  getValueUsagePercent() {
    const { formData } = this.props;
    const usedPercent = !isNull(formData) ? formData.UsagePercent : null;
    return usedPercent;
  }

  hasUserSelectedMaintainanceFields() {
    const formData = this.props.formData;
    if (isNull(formData)) return false;
    const equipmentCategoryId = getValue(
      this.props.formData.EquipmentCategoryId,
    );
    const result = SUA_CHUA_BAO_DUONG_FIELDS.includes(equipmentCategoryId);
    return result;
  }

  checkEnableAndRequireKilometerField(equipment) {
    if (equipment === EQUIPMENT_TIRE_ID) {
      return true;
    } else {
      return false;
    }
  }

  checkEnableAndRequiredPositionField(equipment, isHasChild, isHasNewSerial) {
    if (equipment === EQUIPMENT_TIRE_ID && isHasChild && isHasNewSerial) {
      return true;
    } else {
      return false;
    }
  }

  checkDisplaySelectInputNewSerialField(isOutSource, isHasChild) {
    if (!isOutSource && isHasChild) {
      return true;
    } else {
      return false;
    }
  }

  checkRequireNewSerialField(isOutSource, isHasChild) {
    // if (!isOutSource) {
    if (isHasChild) {
      return true;
    } else {
      return false;
    }
  }

  checkEnableNewSerialField(isOutSource, isHasChild, hasProvider) {
    if (isOutSource) {
      return true;
    } else {
      if (isHasChild && hasProvider) {
        return true;
      } else {
        return false;
      }
    }
  }

  checkEnableProviderField(isOutSource, sparepartSelected) {
    if (!sparepartSelected) return false;
    // if (isOutSource) {
    //   return false;
    // } else {
    //   return true;
    // }
    return true;
  }

  checkRequireProviderField(isOutSource, isHasChild) {
    if (isOutSource) {
      return false;
    } else {
      if (isHasChild) return true;
      return false;
    }
  }

  checkEnableAndRequireOldSerialField(equipment, isOutSource, isHasChild) {
    if (equipment === EQUIPMENT_TIRE_ID) {
      return false;
    } else {
      if (isHasChild) return true;
      return false;
    }
  }

  checkEnableQuantityField(isOutSource, isHasNewSerial) {
    if (isHasNewSerial) {
      return false;
    } else {
      return true;
    }
  }

  checkEnableUnitPriceField(isSelectMaintainanceFields) {
    if (isSelectMaintainanceFields) {
      return true;
    } else {
      return false;
    }
  }
  checkDisableUsedPercentAndLifeSpanField(isOutSource, isHasChild) {
    if (isOutSource) {
      if (isHasChild) {
        return false;
      }
      return true;
    }
    return true;
  }

  fixValueQuantityField(value) {
    this.props.change("Quantity", value);
  }

  changeValueRadio = (item) => {
    this.props.change("CustomerId", null);
    this.props.change("DepreciationBackDate", null);
    this.setDefaultUsagePercentAndLifeSpan();
  };

  setDefaultUsagePercentAndLifeSpan() {
    this.props.change("UsagePercent", null);
    this.props.change("LifeSpan", null);
  }

  setWarrantyPeriodDefault() {
    this.props.change("DepreciationBackDate", null);
    this.props.change("WarrantyPeriod", null);
  }

  onChangeLifeSpan = (value) => {
    if (!value) {
      this.setWarrantyPeriodDefault();
    } else {
      const usedPercent = this.getValueUsagePercent();
      if (usedPercent) {
        const warrantyPeriod = (value * usedPercent) / 100;
        this.props.change("DepreciationBackDate", warrantyPeriod);
        this.props.change("WarrantyPeriod", warrantyPeriod);
        this.setValueReplacementExpirationDate(warrantyPeriod);
      } else {
        this.setWarrantyPeriodDefault();
        this.props.change("ReplacementExpirationDate", null);
      }
    }
  };

  onChangeUsagePercent = (value) => {
    const valueLifeSpan = this.getValueLifeSpan();
    if (!value) {
      this.setWarrantyPeriodDefault();
    } else {
      if (valueLifeSpan) {
        const depreciationBackDate = (value * valueLifeSpan) / 100;
        this.props.change("DepreciationBackDate", depreciationBackDate);
        this.props.change("WarrantyPeriod", depreciationBackDate);
        this.setValueReplacementExpirationDate(depreciationBackDate);
      } else {
        this.setWarrantyPeriodDefault();
        this.props.change("ReplacementExpirationDate", null);
      }
    }
  };

  onCreateCustomerOption = (value) => {
    const formData = this.props.formData;
    const modalUD = {
      SparePartName: value ?? "",
      EquipmentCategoryId: formData.EquipmentCategoryId?.value ?? null,
    };
    this.props.handleOpenModalAddingSpareParts(modalUD);
  };

  getSparePartOptions = (equipmentCategoryId) => {
    const { allSparePart } = this.state;
    let result = allSparePart.filter(
      (equipment) =>
        equipment.EquipmentCategoryId === equipmentCategoryId &&
        equipmentCategoryId,
    );
    if ([5, 7].includes(equipmentCategoryId)) result = allSparePart;
    return result;
  };

  render() {
    const {
      pristine,
      submitting,
      handleCloseModal,
      onHandleSubmit,
      modalStatus,
      oldSerialNos,
      defaultValue,
      EquipmentCategory,
      suppliers,
      positionTypes,
      sparepartDetails,
      invalid,
      repairById,
      suppliersAll,
      formData,
    } = this.props;
    const EquipmentCategoryId = !isNull(this.props.formData)
      ? getValue(this.props.formData.EquipmentCategoryId)
      : null;

    // TODO: check dieu kien hien thi khi chon ds loai vt la 'sua chua'
    const isSelectMaintainanceFields = this.hasUserSelectedMaintainanceFields();

    // TODO: check hien thi truong khi edit form
    const disableFieldFormEdit = modalStatus === "edit";
    const hasReplaceId = repairById.RepairPlaceId;
    const companyName = localStorage.getItem("abbrCompanyName");

    const isOutSource = this.getValueIsOutSource();
    const isHasChild = this.getHasChildValueSparepart();
    const isHasNewSerial = this.getIsHasNewSerialValue();
    const hasProvider = this.getProviderValue();
    const equipment = this.getEquipmentValue();
    const sparepartSelected = this.getValueSparepart();

    const isEnableProviderField = this.checkEnableProviderField(
      isOutSource,
      sparepartSelected,
    );
    const isRequireProviderField = this.checkRequireProviderField(
      isOutSource,
      isHasChild,
    );
    const isEnableNewSerialField = this.checkEnableNewSerialField(
      isOutSource,
      isHasChild,
      hasProvider,
    );
    const isRequireNewSerialField = this.checkRequireNewSerialField(
      isOutSource,
      isHasChild,
    );
    const isDisplaySelectInputNewSerial =
      this.checkDisplaySelectInputNewSerialField(isOutSource, isHasChild);
    const isEnabelAndRequireOldSerial =
      this.checkEnableAndRequireOldSerialField(
        equipment,
        isOutSource,
        isHasChild,
      );
    const isEnableQuantityField = this.checkEnableQuantityField(
      isOutSource,
      isHasNewSerial,
    );
    const isEnableAndRequireKilometerField =
      this.checkEnableAndRequireKilometerField(equipment);
    const isEnableAndRequirePositionField =
      this.checkEnableAndRequiredPositionField(
        equipment,
        isHasChild,
        isHasNewSerial,
      );
    const isEnabelUnitPriceField = this.checkEnableUnitPriceField(
      isSelectMaintainanceFields,
    );
    const isDisableUsedPercentAndLifeSpanField =
      this.checkDisableUsedPercentAndLifeSpanField(isOutSource, isHasChild);
    const oldSerialNosRender = normalizeToOptions(oldSerialNos, "SerialNo");
    const suppliersData = !isOutSource ? suppliers : suppliersAll;
    const dataSuppliers = suppliersData
      ? suppliersData.map((el) => {
          return {
            ...el,
            value: el.Id,
            label: !isOutSource
              ? companyName + " - " + el.CustomerName
              : el.CustomerName,
          };
        })
      : [];

    const positionTypeRender = normalizeToOptions(positionTypes, "Name");
    const sparepartDetailsRender = normalizeToOptions(
      sparepartDetails,
      "Serial",
    );
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)} id="2">
        {this.renderShowModalImageCar()}
        <React.Fragment>
          <Row className="">
            <Col>
              <Label for="IsOutSourceSparepart">
                Phụ tùng <span style={{ color: "red" }}>*</span>
              </Label>
            </Col>
          </Row>
          <Row className="">
            <Col>
              <FormGroup check className="radio">
                <Field
                  idName="inWarehouse"
                  name="IsOutSource"
                  component={renderRadioField}
                  // className="ml-2"
                  type="radio"
                  label="Phụ tùng trong kho ?"
                  value="false"
                  isDisable={disableFieldFormEdit}
                  onChange={this.changeValueRadio}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup check className="radio">
                <Field
                  idName="outWarehouse"
                  name="IsOutSource"
                  component={renderRadioField}
                  type="radio"
                  // className="ml-2"
                  label="Phụ tùng ngoài kho ?"
                  value="true"
                  isDisable={disableFieldFormEdit}
                  onChange={this.changeValueRadio}
                />
              </FormGroup>
            </Col>
          </Row>
        </React.Fragment>
        <Row>
          <Col>
            <FormGroup>
              <Label for="EquipmentCategoryId">
                Phân loại sửa chữa <span className="text-danger"> * </span>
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
                validate={checkValueSelect}
                placeholder="Chọn phân loại sửa chữa"
                onChange={this.onChangeEquipmentCategoryId}
                isDisable={disableFieldFormEdit}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="SparePartName">Tên phụ tùng</Label>
              <Field
                type="select"
                name="SparePartId"
                options={this.getSparePartOptions(EquipmentCategoryId)}
                // validate={checkValueSelect}
                component={CreatableSelectInput}
                placeholder="Chọn phụ tùng"
                onChange={(e) =>
                  this.onHandleChangeSparePartName(e, EquipmentCategoryId)
                }
                props={{ isDisable: disableFieldFormEdit }}
                onCreateOption={(value) => this.onCreateCustomerOption(value)}
              ></Field>
            </FormGroup>
            {/* {!isSelectMaintainanceFields ? (
              <FormGroup>
                <Label for="SparePartName">
                  Tên phụ tùng <span className="text-danger"> * </span>
                </Label>
                <Field
                  type="select"
                  name="SparePartId"
                  options={this.getSparePartOptions(EquipmentCategoryId)}
                  validate={checkValueSelect}
                  component={CreatableSelectInput}
                  placeholder="Chọn phụ tùng"
                  onChange={(e) => this.onHandleChangeSparePartName(e)}
                  props={{ isDisable: disableFieldFormEdit }}
                  onCreateOption={(value) => this.onCreateCustomerOption(value)}
                ></Field>
              </FormGroup>
            ) : (
              <FormGroup>
                <Label for="SparePartName">
                  Tên phụ tùng <span className="text-danger"> * </span>
                </Label>
                <Field
                  type="text"
                  name="SparePartName"
                  validate={required}
                  component={renderField}
                  label="Nhập vào tên phụ tùng"
                  disabled={disableFieldFormEdit}
                ></Field>
              </FormGroup>
            )} */}
          </Col>
        </Row>
        <Row>
          {!isNullOrEmpty(EquipmentCategoryId) ? (
            <React.Fragment>
              <Col>
                <FormGroup>
                  <Label for="UnitPrice">
                    Đơn vị tính
                    {!isSelectMaintainanceFields ? (
                      <span className="text-danger"> * </span>
                    ) : (
                      ""
                    )}
                  </Label>
                  <Field
                    name="UnitName"
                    type="text"
                    component={renderField}
                    label="Đơn vị tính"
                    disabled
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="UnitPrice">
                    Đơn giá{" "}
                    {this.props?.modalStatus === "edit"
                      ? ""
                      : "(Hiển thị đơn giá gần nhất)"}
                    {!isSelectMaintainanceFields ? (
                      <span className="text-danger"> * </span>
                    ) : (
                      ""
                    )}
                  </Label>
                  <Field
                    name="UnitPrice"
                    type="text"
                    component={renderField}
                    validate={
                      !isSelectMaintainanceFields
                        ? [maxLength14, required]
                        : [maxLength14]
                    }
                    label="Nhập giá sản phẩm"
                    normalize={(value) =>
                      normalizeInputToReadableString(value, true)
                    }
                    disabled={isEnabelUnitPriceField}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="Quantity">
                    Số lượng <span className="text-danger"> * </span>
                  </Label>
                  <Field
                    type="number"
                    name="Quantity"
                    component={renderField}
                    // validate={[required, maxValue1000, minValue1]}
                    label="Nhập số lượng"
                    props={{
                      disabled: !isEnableQuantityField,
                    }}
                  ></Field>
                </FormGroup>
              </Col>
            </React.Fragment>
          ) : null}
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
        <Row>
          <Col>
            <FormGroup>
              <Label for="Note">Ghi chú</Label>
              <Field
                name="Note"
                type="textarea"
                component={renderField}
                validate={max250}
                label="Nhập ghi chú"
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          {!isNullOrEmpty(EquipmentCategoryId) ? (
            <Fragment>
              <Col>
                <FormGroup>
                  <Label for="RepairFee">
                    Phí sửa chữa (đ) (Hiển thị đơn giá gần nhất){" "}
                    {isSelectMaintainanceFields || isOutSource ? (
                      <span className="text-danger"> * </span>
                    ) : (
                      ""
                    )}
                  </Label>
                  <Field
                    type="text"
                    name="RepairFee"
                    component={renderField}
                    label="Nhập phí sửa chữa"
                    // normalize={value => formatedNumber(value,true)}
                    normalize={(value) =>
                      normalizeInputToReadableString(value, true)
                    }
                    // disabled={!isSelectMaintainanceFields && OutSource !== 'true'}
                    validate={
                      isSelectMaintainanceFields || isOutSource
                        ? [required, maxLength14]
                        : [maxLength14]
                    }
                  ></Field>
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="ProcessingFee">Phí gia công (VNĐ)</Label>
                  <Field
                    type="text"
                    name="ProcessingFee"
                    component={renderField}
                    label="Nhập phí gia công"
                    normalize={(value) =>
                      normalizeInputToReadableString(value, true)
                    }
                    validate={maxLength14}
                  ></Field>
                </FormGroup>
              </Col>
            </Fragment>
          ) : null}
        </Row>
        <Row>
          {!isNullOrEmpty(EquipmentCategoryId) ? (
            <React.Fragment>
              <Col>
                <FormGroup>
                  <Label for="CustomerId">
                    Nhập nhà cung cấp{" "}
                    {isRequireProviderField ? (
                      <span className="text-danger"> * </span>
                    ) : (
                      ""
                    )}
                  </Label>
                  <Field
                    type="select"
                    name="CustomerId"
                    options={dataSuppliers}
                    component={SearchableSelectInput}
                    placeholder="Nhà cung cấp"
                    validate={isRequireProviderField ? [checkValueSelect] : []}
                    isDisable={
                      !isEnableProviderField ||
                      isSelectMaintainanceFields ||
                      disableFieldFormEdit
                    }
                    onChange={this.changeProvider}
                  ></Field>
                </FormGroup>
              </Col>
            </React.Fragment>
          ) : null}
          {!isNullOrEmpty(EquipmentCategoryId) && (
            <Col>
              <FormGroup>
                <Label for="TyrePositionId">
                  Vị trí lắp đặt{" "}
                  {isEnableAndRequirePositionField ? (
                    <span className="text-danger"> * </span>
                  ) : (
                    ""
                  )}
                </Label>
                <Row>
                  <Col md={10}>
                    <Field
                      name="TyrePositionId"
                      type="select"
                      component={SearchableSelectInput}
                      placeholder="Chọn vị trí lắp đặt"
                      // onChange={(e) => this.changeSerial(e)}
                      validate={
                        isEnableAndRequirePositionField
                          ? [checkValueSelect]
                          : []
                      }
                      options={positionTypeRender}
                      disabled={
                        !isEnableAndRequirePositionField || disableFieldFormEdit
                      }
                      onChange={this.changePositionValue}
                    />
                  </Col>

                  <Col className="text-center">
                    <CardImg
                      className="custom-show-image"
                      onClick={() =>
                        this.openModalChangeImage(
                          isEnableAndRequirePositionField,
                        )
                      }
                      src="/assets/img/tire.png"
                      alt="carimage1"
                    />
                  </Col>
                </Row>
              </FormGroup>
            </Col>
          )}
        </Row>
        <Row>
          {!isNullOrEmpty(EquipmentCategoryId) ? (
            <React.Fragment>
              <Col>
                {isDisplaySelectInputNewSerial ? (
                  <FormGroup>
                    <Label for="SerialNo">
                      Serial mới / thay thế{" "}
                      {isRequireNewSerialField ? (
                        <span className="text-danger">*</span>
                      ) : null}
                    </Label>
                    <Field
                      name="SerialNo"
                      type="select"
                      component={SearchableSelectInput}
                      placeholder="Nhập vào số serial"
                      onChange={this.changeSerialSelectInput}
                      validate={
                        isRequireNewSerialField ? [checkValueSelect] : []
                      }
                      options={sparepartDetailsRender}
                      isDisable={
                        !isEnableNewSerialField || disableFieldFormEdit
                      }
                    />
                  </FormGroup>
                ) : (
                  <FormGroup>
                    <Label for="SparePartDetailId">
                      Serial mới / thay thế{" "}
                      {isRequireNewSerialField ? (
                        <span className="text-danger">*</span>
                      ) : null}
                    </Label>
                    <Field
                      name="SerialNo"
                      type="text"
                      component={renderField}
                      label="Nhập vào số serial"
                      onChange={(e) => this.changeSerialTextInput(e)}
                      // validate={[this.state.isRequireSerialNo ? required : max100, max100]}
                      validate={
                        isRequireNewSerialField ? [checkValueSelect] : []
                      }
                      disabled={!isEnableNewSerialField || disableFieldFormEdit}
                    />
                  </FormGroup>
                )}
              </Col>

              <Col>
                <FormGroup>
                  <Label for="ReplacementSparePartId">
                    Serial cũ{" "}
                    {/*isEnabelAndRequireOldSerial ? <span className="text-danger"> * </span> : ''*/}
                  </Label>
                  <Field
                    type="select"
                    name="ReplacementSparePartId"
                    options={oldSerialNosRender}
                    component={SearchableSelectInput}
                    // validate={isEnabelAndRequireOldSerial ? [checkValueSelect] : []}
                    placeholder="Chọn serial cũ"
                    onChange={this.changeOldSerial}
                    isDisable={
                      !isEnabelAndRequireOldSerial || disableFieldFormEdit
                    }
                  ></Field>
                </FormGroup>
              </Col>
            </React.Fragment>
          ) : null}
        </Row>
        <Row>
          {!isNullOrEmpty(EquipmentCategoryId) ? (
            <React.Fragment>
              <Col>
                <FormGroup>
                  <Label for="DepreciationDate">Tuổi thọ (Tháng)</Label>
                  <Field
                    name="LifeSpan"
                    type="number"
                    component={renderField}
                    label="Nhập vào tuổi thọ"
                    validate={[maxValue60]}
                    onChange={(e) => this.onChangeLifeSpan(e.target.value)}
                    disabled={isDisableUsedPercentAndLifeSpanField}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="ReplacementExpirationDate">Ngày quá hạn</Label>
                  <Field
                    type="date"
                    name="ReplacementExpirationDate"
                    component={renderField}
                    validate={[CheckRepairedDateAndRepairExpirationDate]}
                  ></Field>
                </FormGroup>
              </Col>
            </React.Fragment>
          ) : null}
        </Row>

        {!isNullOrEmpty(EquipmentCategoryId) ? (
          <Row>
            <Col>
              <FormGroup>
                <Label for="UsagePercent">Phần trăm sử dụng (%)</Label>
                <Field
                  name="UsagePercent"
                  type="number"
                  component={renderField}
                  label="Nhập vào % sử dụng"
                  validate={[maxValue100]}
                  onChange={(e) => this.onChangeUsagePercent(e.target.value)}
                  disabled={isDisableUsedPercentAndLifeSpanField}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="WarrantyPeriod">Thời gian bảo hành (Tháng)</Label>
                <Field
                  name="WarrantyPeriod"
                  type="number"
                  component={renderField}
                  label="Nhập thời gian bảo hành sản phẩm (Tháng)"
                  // disabled={isSelectMaintainanceFields}
                  validate={[maxValue60, minValue0]}
                  onChange={(e) => this.onChangeWarrantyPeriodvalue(e)}
                  step="0.1"
                />
              </FormGroup>
            </Col>
          </Row>
        ) : null}
        <Row>
          {!isNullOrEmpty(EquipmentCategoryId) ? (
            <Fragment>
              {/*<Col>
                <FormGroup>
                  <Label for="RepairFee1">Phí nhân công (VNĐ)</Label>
                  <Field
                    type="text"
                    name="RepairFee1"
                    component={renderField}
                    label="Nhập phí sửa chữa"
                    normalize={(value) => normalizeInputToReadableString(value, true)}
                    validate={[required]}
                    disabled
                  ></Field>
                </FormGroup>
              </Col>*/}
              <Col>
                <FormGroup>
                  <Label for="OdometerIndex ">
                    Chỉ số km{" "}
                    {/*isEnableAndRequireKilometerField ? <span className="text-danger"> * </span> : '' edit.js*/}
                  </Label>
                  <Field
                    type="text"
                    name="OdometerIndex"
                    component={renderField}
                    label="Nhập chỉ số đồng hồ"
                    normalize={(value) =>
                      normalizeInputToReadableString(value, true)
                    }
                    validate={maxLength12}
                    // disabled={!isEnableAndRequireKilometerField}
                  ></Field>
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="modifiedDate ">
                    Ngày nhập
                    {/*isEnableAndRequireKilometerField ? <span className="text-danger"> * </span> : '' edit.js*/}
                  </Label>
                  <Field
                    type="date"
                    name="ModifiedDate"
                    component={renderField}
                    disabled
                    // validate={[CheckRepairedDateAndRepairExpirationDate]}
                  ></Field>
                </FormGroup>
              </Col>
              {/*TODO: 2021/06/14 Chinhnv add check tao hoa don xuat kho */}
              {!isOutSource &&
                !disableFieldFormEdit &&
                hasProvider &&
                !isSelectMaintainanceFields && (
                  <Col>
                    <Label className="pb-3" for="HasCreateBillExport"></Label>
                    <FormGroup>
                      <Field
                        name="HasCreateBillExport"
                        type="checkbox"
                        component={renderCheckboxField}
                        label="Tự động tạo phiếu xuất kho"
                        idName="HasCreateBillExport"
                        // checked={this.props.onChecked()}
                        isDisable={isOutSource}
                      ></Field>
                    </FormGroup>
                  </Col>
                )}
            </Fragment>
          ) : null}
        </Row>
        {/*<Row>
          <Col>
            <Label>
              <Field idName="test4" name="IsHasRomooc" component={renderCheckboxField} label="Sửa rơ-mooc" />
            </Label>
          </Col>
        </Row>*/}

        {/* footer */}
        <FormGroup className="submitSection">
          {modalStatus !== "edit" &&
          !formData?.isOutSource &&
          formData?.HasCreateBillExport &&
          formData?.CustomerId?.SparePartWarehouses &&
          formData.CustomerId.SparePartWarehouses[0] &&
          formData.CustomerId.SparePartWarehouses[0].ResidualAmount <
            formData.Quantity ? (
            <p className="text-danger">Cảnh báo: Số lượng trong kho không đủ</p>
          ) : null}
          <div className="d-flex justify-content-end">
            {" "}
            <Button
              className="submitBtn float-right ml-2"
              color="secondary"
              onClick={() => handleCloseModal()}
            >
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>{" "}
            <Button
              color="success"
              disabled={submitting || pristine || invalid}
              name="save no close"
              onClick={this.props.handleSubmit((value) =>
                this.props.onHandleSubmit({ ...value, BTN_SAVE_AND_CONTINUE }),
              )}
              className=""
            >
              <i className="fa fa-save" /> Lưu và tiếp tục
            </Button>
            <Button
              className="submitBtn float-right"
              type="submit"
              disabled={submitting || pristine || invalid}
              color="success"
            >
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>{" "}
          </div>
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

const initCustomerValue = (modalStatus, defaultValue, repairById, formData) => {
  const customerId = defaultValue?.CustomerId ?? null;
  if (modalStatus === "edit") {
    return customerId;
  } else {
    const isHasReplaceId = repairById && repairById.RepairPlaceId;
    const isOutSource = formData?.IsOutSource ?? "false";
    if (isOutSource) {
      if (isHasReplaceId) {
        return repairById.RepairPlaceId;
      } else {
        return null;
      }
    } else {
      return null;
    }
  }
};

const mapStateToProps = (state, props) => {
  const DamagedDate =
    props.modalStatus === "edit"
      ? parseDateDisplay(props.defaultValue.CreatedDate)
      : null;
  const ReplacementExpirationDate =
    props.modalStatus === "edit"
      ? parseDateDisplay(props.defaultValue.ReplacementExpirationDate)
      : null;
  const RepairDate =
    props.repairDetail && props.repairDetail.RepairDate
      ? parseDateDisplay(props.repairDetail.RepairDate)
      : null;
  const ProcessingFee =
    props.modalStatus === "edit"
      ? props.defaultValue.ProcessingFee !== undefined &&
        props.defaultValue.ProcessingFee !== null
        ? props.defaultValue.ProcessingFee
        : 0
      : 0;
  const isOutSource =
    props.modalStatus === "edit"
      ? props.defaultValue.IsOutSource
        ? "true"
        : "false"
      : "true";
  // const odometerIndex =
  //   props.modalStatus === 'edit'
  //     ? props.defaultValue && props.defaultValue.OdometerIndex
  //       ? fommatCurrency(props.defaultValue.OdometerIndex)
  //       : ''
  //     : props.repairDetail.TractorTrailer.OdometerIndex ?? '';
  const odometerIndex = props?.defaultValue?.OdometerIndex
    ? fommatCurrency(props?.defaultValue?.OdometerIndex)
    : fommatCurrency(props?.repairDetail?.TractorTrailer?.OdometerIndex);
  const ModifiedDate =
    props.modalStatus === "edit"
      ? props.defaultValue && props.defaultValue.ModifiedDate
        ? moment(props.defaultValue.ModifiedDate).format("YYYY-MM-DD")
        : ""
      : moment().format("YYYY-MM-DD");

  const depreciationBackDate =
    props.modalStatus === "edit"
      ? props.defaultValue.DepreciationBackDate
      : null;
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      DamagedDate: DamagedDate,
      ReplacementExpirationDate: ReplacementExpirationDate,
      RepairDate: RepairDate,
      ProcessingFee: ProcessingFee,
      IsOutSource: isOutSource,
      OdometerIndex: odometerIndex,
      ModifiedDate: ModifiedDate,
      CustomerId: initCustomerValue(
        props.modalStatus,
        props.defaultValue,
        state.RepairStore.repairById,
        getFormValues("repairDetailManagement")(state),
      ),
      DepreciationBackDate: depreciationBackDate,
      HasCreateBillExport: false,
      Quantity: props.defaultValue?.Quantity ?? 1,
    },
    dataSparePart: state.SparePartStore.allData,
    dataVehicles: state.vehicleInfoStore.allData,
    sparePartById: state.SparePartStore.sparePartById,
    repairById: state.RepairStore.repairById,
    oldSerialNos: state.expirationDateReducers.oldSerialNos,
    EquipmentCategory: state.EquipmentCategoryStore.EquipmentCategory,
    moocs: normalizeToOptions(state.moocStore.moocData.data, "SemiTrailerNo"),
    billNotes: state.warehouseExportStore.billNotes,
    serialValueSelected: state.SparePartStore.serialValueSelected,
    formData: getFormValues("repairDetailManagement")(state),
    suppliers: state.supplierStore.suppliersBySparepart,
    positionTypes: state.sparepartDetailStore.positionTypes,
    sparepartDetails: state.sparepartDetailStore.sparepartDetails,
    sparepartInfoDefault: state.sparepartDetailStore.sparepartInfoDefault,
    suppliersAll: state.supplierStore.suppliers,
  };
};

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    getAllSparePart: actionGetAllSparePart,
    getAllVehicles: actionGetAllVehicles,
    getSparePartById: actionGetSparePartById,
    getRepairById: actionGetRepairById,
    getOldSerialNo: getOldSerialNo,
    getAllEquipmentCategory: actionGetAllEquipmentCategory,
    getAllMoocs: actionGetAllMoocs,
    getBillNoteBySparepart: getBillNoteBySparepart,
    getAllSuppier: getAllSuppier,
    getSparepartReceivingById,
    getPositionTypeRepair: getPositionTypeRepair,
    getSparepartDetailByProviderAndSparepartId,
    getDefaultValueSparepart,
    getSuppierBySparepart: getSuppierBySparepart,
    getWarehouseExportPerPage: actionGetWarehouseExportPerPage,
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(
  reduxForm({
    form: "repairDetailManagement",
    validate,
  })(MyForm),
);
function validate(values) {
  // console.log('validate START', values);
  const errors = {};
  // Check PhoneNumber
  if (getValue(values.EquipmentCategoryId) === 2) {
    validateField(
      values,
      "Quantity",
      [
        hasMaxValue("số lượng", 1000),
        requiredFromUtils("Quantity"),
        hasMinValue("số lượng", 0.1),
      ],
      errors,
    );
  } else {
    validateField(
      values,
      "Quantity",
      [
        hasMaxValue("số lượng", 1000),
        requiredFromUtils("Quantity"),
        hasMinValue("số lượng", 0.1),
      ],
      errors,
    );
  }

  return errors;
}
