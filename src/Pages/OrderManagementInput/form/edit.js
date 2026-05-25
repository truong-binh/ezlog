import React, { Fragment } from "react";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import {
  Alert,
  // Input
  Button,
  CardBody,
  Col,
  Form,
  FormGroup,
  Label,
  Nav,
  NavItem,
  NavLink,
  Row,
  TabContent,
  TabPane,
} from "reactstrap";
import { actionGetAllContainers } from "actions/container";
import { actionGetAllCustomBranch } from "actions/custombranch";
import {
  actionGetAllCustomersByType,
  actionGetGoodCategory,
  createCustomer,
} from "actions/customerAction";
import { actionGetConsignmentGoodsTypeById } from "actions/goodstype";
// import { actionGetPortDepotsByCustomBranch } from '../../../actions/portdepot';
import { actionGetAllPortCategory } from "actions/portcategory";
import {
  actionCreateProductCategory,
  actionGetAllProductCategory,
  actionGetProductCategoryPerPage,
} from "actions/productcategory";
import {
  createRouteAddress,
  fetchAllRouteAddresses,
  getRouteAddessByPortCategory,
} from "actions/RouteAddressAction";
import { actionGetAllRouters } from "actions/router";
import { actionCreateShippingLine, getAll } from "actions/shippingLine";
import { actionGetStatusInfoOfContNo } from "actions/statusinfo";
import { actionGetAllTruckType } from "actions/truckingType";
import { actionGetUnitTypeByCategory } from "actions/unittype";
import classnames from "classnames";
import { formatedNumber } from "commons/formatedNumber";
import { normalizeInputToReadableString, numberOf } from "commons/MathUtils";
import {
  getValue,
  normalizeToOption,
  normalizeToOptions,
} from "commons/SelectUtils";
import {
  dispatchFunctionMap,
  formatConsignmentCode,
  formmatDateToYYYYMMDD,
  getCustomerOptionsLabel,
  isNull,
  isNullOrEmpty,
  retrieveFormValues,
  valueOrDefault,
} from "commons/utils";
import {
  checkValueSelect,
  maxLength,
  maxValue,
  required,
} from "commons/ValidateType";
import { hasMaxLength, validateField } from "commons/ValidateUtils";
import {
  ADDRESS_TYPES,
  BTN_SAVE_AND_CONTINUE,
  BUSINESS_CONSIGNMENT_TYPE,
  CONSIGNMENT_GOOD_TYPE,
  CUSTOMER_TYPE,
  DEFAULT_VEHICLE_WEIGHT,
  GET_NAME_CONSIMENT_KEY,
  NOT_FOLLOW_BY_DECLARATION_ID,
  ORDER_MNG_IN_CONTAINER_YARD_TYPE,
  ORDER_MNG_IN_DESTINATION_TYPE,
  ORDER_MNG_IN_SAVE_GOOD_TYPE,
  TRUCKING_TYPE,
} from "const/common";
import httpClient from "HttpClient";
import moment from "moment";
import { DETAIL_CLICK } from "Pages/OrderManagementInput/const";
import {
  change,
  Field,
  FieldArray,
  formValueSelector,
  reduxForm,
} from "redux-form";
// import renderCheckboxField from '../../../views/FormComponent/renderCheckboxField';
import { OverlayWrapper } from "views/ConditionalWrapper";
import CreateInfosModal from "views/CreateInfosModal/CreateInfosModal";
import SelectInput from "views/CustomInput/SelectInput";
import renderField from "views/CustomInput/ValidateField";
import CreatableSelectInput from "views/FormComponent/CreatableSelectInput";
import renderTagsInput from "views/FormComponent/renderTagsInput";
import SearchableSelectInput from "views/FormComponent/SearchableSelectInput";
import { toastError, toastInfo } from "views/renderToast";

import ContCategoryQuantityGroups from "./ContCategoryQuantityGroups";

// const max21 = maxLength(21);
const max15 = maxLength(15);
const value100 = maxValue(100);
const ADDRESS_ORTHER = 5;
const PORT_ADDRESS = 1;

// const GOOD_TYPE_BULK_CARGO = 1;
const DRIVER_PLAN_EDIT_NOTIFICATION_TOAST = "DriverPlanEditNotificationToast";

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

// const CONT_TRUCKING_TYPE = '2';
// const BULK_TRUCKING_TYPE = 1;
const OTHER_ADDRESS_TYPE_ID = 5;
export const WEIGHT_CALCULATING_OPTIONS = [
  {
    value: true,
    label: "Lượng lái xe giao",
  },
  {
    value: false,
    label: "Lượng lái xe nhận",
  },
];
class EditOrderManagementInput extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      customers: [],
      routers: [],
      productCategories: [],
      portDeports: [],
      customBranchs: [],
      shippingLines: [],
      statusInfo: [],
      containers: [],
      unitTypes: [],
      portCategories: [],
      productName: [],
      portDepot1: [],
      portDepot2: [],
      ContainerYard: [],
      ContainerReturnYard: [],
      isShowDepot: false,
      isShowDepot1: false,
      depotPlaceholder: "Chọn điểm lưu giữ",
      depotPlaceholder1: "Chọn điểm lưu giữ",

      activeTab: "1",
      goodsType: -1,
      isStatusDisabled: false,
      isDisableByPaymentStatus: false,

      vehicleQuantity: 0,
      loading: true,
      showMessage: false,

      checkConsigmentType: false,
      BillBookingWarning: null,
      isLoadingCreateGoodName: false,
      modalVisible: false,
      fieldNameCreate: "",
    };
  }

  isNull(val) {
    if (val === null || val === undefined) {
      return true;
    }
    return false;
  }

  componentDidMount = () => {
    Promise.all([this.props.getAllCustomers(CUSTOMER_TYPE.CUSTOMER)])
      .then((res) => {
        this.setState({ loading: false });
      })
      .catch((err) => {
        this.setState({ loading: false });
      });
    // this.props.getAllGoodCategories();
    //this.props.getAllRouters();
    //this.props.getAllProductCategory();
    // this.props.getAllPortCategory();
    // this.props.getAllCustomBranch();
    //this.props.getAllShippingLine();
    // this.props.getAllContainers();
    // this.props.getUnitTypeByCategory(UNIT_TYPE_CATEGORY.WEIGHT_UNIT);
    // this.props.getConsignmentGoodsTypeById(GOOD_TYPE.INPUT_ODR_MNG);
    // this.props.actionGetAllTruckType();
    this.props.getRouteAddessByPortCategory("");

    if (this.props.editType === "create") {
      this.setState({
        portDeports: [],
      });
    } else {
      // this.props.getTransportationPlanListByConsignmentIDPerPage(this.props.defaultValue.Id, 1, 20);
      // this.props.dispatch(
      //   change(
      //     'EditOrderManagementInput',
      //     'GoodCategoryID',
      //     this.isNull(this.props.initialValues.Good) || this.isNull(this.props.initialValues.Good.GoodsCategoryId)
      //       ? null
      //       : this.props.initialValues.Good.GoodsCategoryId
      //   )
      // );
      // this.props.dispatch(
      //   change(
      //     'EditOrderManagementInput',
      //     'GoodId',
      //     this.isNull(this.props.initialValues.Good) ? null : this.props.initialValues.Good.Id
      //   )
      // );

      let isStatusDisabled =
        (this.isNull(this.props.initialValues.CurrentContQuantity) ||
          this.props.initialValues.CurrentContQuantity === 0) &&
        !this.isNull(this.props.initialValues.TruckingTypeId) &&
        this.props.initialValues.TruckingTypeId === 2
          ? true
          : false;

      this.setState({
        isShowDepot: true,
        isShowDepot1: true,
        isStatusDisabled: isStatusDisabled,
        isDisableByPaymentStatus: this.isNull(
          this.props.initialValues.PaymentOnBehalfStatusId,
        )
          ? false
          : this.props.initialValues.PaymentOnBehalfStatusId === 3
            ? true
            : false,
      });

      // let portCategoryID = getPortCategoryFromPortDepot(this.props.defaultValue);
      // if (!this.isNull(portCategoryID))
      //   this.props.getPortDepotsByCustomBranch(portCategoryID, ORDER_MNG_IN_SAVE_GOOD_TYPE);

      // let containerYardCategoryId = getYardCategoryFromContYard(this.props.defaultValue);
      // if (containerYardCategoryId) {
      //   this.props.getPortDepotsByCustomBranch(containerYardCategoryId, ORDER_MNG_IN_CONTAINER_YARD_TYPE);
      // }
    }

    if (
      this.props.initialValues !== undefined &&
      this.props.initialValues !== null &&
      this.props.initialValues.TruckingTypeId !== null &&
      this.props.initialValues.TruckingTypeId !== undefined
    ) {
      this.setState({
        goodsType: this.props.initialValues.TruckingTypeId,
      });
    }
  };

  getContainerYardCategory() {
    let containerYardCategory = this.props.initialValues.ContYardCategory;
    let containerYardCategoryId = null;
    if (!containerYardCategory) {
      const contYard = this.props.initialValues.ContYard;
      if (contYard) {
        containerYardCategoryId = contYard.PortCategoryId;
      }
    } else {
      containerYardCategoryId = containerYardCategory.Id;
    }
    return containerYardCategoryId;
  }

  filtedAddress(allAddresses, portCategory) {
    if (!allAddresses || !portCategory) return [];
    let portDeports = allAddresses.filter((item) => {
      const portCategoryId =
        item.PortCategory && item.PortCategory.Id
          ? item.PortCategory.Id
          : // Other address
            5;
      return portCategoryId == portCategory;
    });
    portDeports = portDeports.map((e) => {
      e.value = e.Id;
      e.label = e.Address;
      return e;
    });
    return portDeports;
  }

  onChangePortCategory(e, type, relatedField) {
    const allAddresses = this.props.allAddresses;
    if (type === ORDER_MNG_IN_SAVE_GOOD_TYPE) {
      this.props.dispatch(change("EditOrderManagementInput", "PortId", null));
      let portDeports = this.filtedAddress(allAddresses, e?.Id);
      this.setState({
        isShowDepot: !!e,
        depotPlaceholder: "Chọn điểm lưu giữ",
        portDeports: portDeports,
      });
    } else {
      this.props.dispatch(
        change("EditOrderManagementInput", relatedField, null),
      );
      let portDepot1 = this.filtedAddress(allAddresses, e?.Id);
      this.setState({
        isShowDepot1: !!e,
        [relatedField]: portDepot1,
        depotPlaceholder1: "Chọn điểm lưu giữ",
      });
    }
    if (!e) {
      return;
    }
    // this.props.getPortDepotsByCustomBranch(e.Id, type);
  }

  onChangePort(e) {
    if (this.isNull(e) || this.isNull(e.CustomsBranch)) {
      return;
    }

    // update data
    let customBranch = { ...e.CustomsBranch };
    customBranch.value = customBranch.Id;
    customBranch.label = customBranch.CustomsBranch;

    this.props.dispatch(
      change(
        "EditOrderManagementInput",
        "ExecutionCustomBranchId",
        customBranch,
      ),
    );

    this.props.dispatch(
      change(
        "EditOrderManagementInput",
        "SupervisionCustomBranchId",
        customBranch,
      ),
    );
  }

  isObject(val) {
    if (val === null || val === undefined) {
      return false;
    }
    return typeof val === "object";
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    // console.log("nextprops: ", nextProps);

    // port category
    let isPortCategoryEmpty =
      nextProps.portCategoryState.portCategory !== undefined ? false : true;

    let portCategories = isPortCategoryEmpty
      ? []
      : nextProps.portCategoryState.portCategory.data;
    portCategories = portCategories.map((e) => {
      e.value = e.Id;
      e.label = e.PortCategoryName;
      return e;
    });

    // routers
    let isRoutersEmpty =
      nextProps.routersState.allRouter !== undefined ? false : true;

    let routers = isRoutersEmpty ? [] : nextProps.routersState.allRouter.data;
    routers.map((e) => {
      e.value = e.Id;
      e.label = e.RouteName;
      return e;
    });

    // customers
    let isCustomersEmpty =
      nextProps.customerState.allCustomersByType !== undefined &&
      nextProps.customerState.allCustomersByType.data !== undefined
        ? false
        : true;

    let customers = isCustomersEmpty
      ? []
      : nextProps.customerState.allCustomersByType.data;
    customers.map((e) => {
      e.value = e.Id;
      e.label = getCustomerOptionsLabel(e);
      return e;
    });

    // product category
    let isProductCategoryEmpty =
      nextProps.customerState.goods !== undefined &&
      nextProps.customerState.goods.data !== undefined
        ? false
        : true;

    let productCategories = isProductCategoryEmpty
      ? []
      : nextProps.customerState.goods.data;
    productCategories.map((e) => {
      e.value = e.Id;
      e.label = e.GoodsCategoryName;
      return e;
    });
    let product = this.isNull(nextProps.GoodsCategoryId)
      ? null
      : this.isObject(nextProps.GoodsCategoryId)
        ? nextProps.GoodsCategoryId
        : productCategories.find(
            (element) => element.Id === nextProps.GoodsCategoryId,
          );

    let productName = this.isNull(product) ? [] : product.Goods;
    productName.map((e) => {
      e.value = e.Id;
      e.label = e.GoodsName;
      return e;
    });

    if (this.props.allAddresses != nextProps.allAddresses) {
      let allAddresses = nextProps.allAddresses;
      let portDeports = this.filtedAddress(
        allAddresses,
        nextProps.initialValues?.portCategory,
      );
      let portDepot2 = this.filtedAddress(
        allAddresses,
        nextProps.initialValues?.destinationCategoryId,
      );
      let ContainerYard = this.filtedAddress(
        allAddresses,
        nextProps.initialValues?.yardCategory,
      );
      let ContainerReturnYard = this.filtedAddress(
        allAddresses,
        nextProps.initialValues?.yardCategoryReturn,
      );
      this.setState({
        portDeports: portDeports,
        ContainerYard: ContainerYard,
        portDepot2: portDepot2,
        ContainerReturnYard: ContainerReturnYard,
      });
    }

    // custom branchs
    let isCustomBranchsEmpty =
      nextProps.customBranchState.customBranch !== undefined &&
      nextProps.customBranchState.customBranch.data !== undefined
        ? false
        : true;

    let customBranchs = isCustomBranchsEmpty
      ? []
      : nextProps.customBranchState.customBranch.data;
    customBranchs.map((e) => {
      e.value = e.Id;
      e.label = e.CustomsBranch;
      return e;
    });

    // shipping lines
    let isShippingLinesEmpty =
      nextProps.shippingLineState.listAll !== undefined ? false : true;

    let shippingLines = isShippingLinesEmpty
      ? []
      : nextProps.shippingLineState.listAll;
    shippingLines.map((e) => {
      e.value = e.Id;
      e.label = e.ShippingLine;
      return e;
    });

    // status info
    let isStatusInfoEmpty =
      nextProps.statusInfoState.statusInfoContNo !== undefined &&
      nextProps.statusInfoState.statusInfoContNo.data !== undefined
        ? false
        : true;

    let statusInfo = isStatusInfoEmpty
      ? []
      : nextProps.statusInfoState.statusInfoContNo.data;
    statusInfo.map((e) => {
      e.value = e.Id;
      e.label = e.StatusName;
      return e;
    });

    // containers
    let isContainersEmpty =
      nextProps.containerState.containersData !== undefined &&
      nextProps.containerState.containersData.data !== undefined
        ? false
        : true;

    let containers = isContainersEmpty
      ? []
      : nextProps.containerState.containersData.data;
    containers.map((e) => {
      e.value = e.Id;
      // e.label = e.ContCategoryName;
      e.label = e.Abbr;
      return e;
    });

    // unit types
    let isUnitTypesEmpty =
      nextProps.unitTypeState.unitType !== undefined &&
      nextProps.unitTypeState.unitType.data !== undefined
        ? false
        : true;

    let unitTypes = isUnitTypesEmpty
      ? []
      : nextProps.unitTypeState.unitType.data;
    unitTypes.map((e) => {
      e.value = e.Id;
      e.label = e.UnitName;
      return e;
    });
    if (this.props.vehicleQuantity !== nextProps.vehicleQuantity) {
      this.props.change("VehicleQuantity", nextProps.vehicleQuantity);
    }

    // update state
    this.setState({
      unitTypes:
        this.state.unitTypes.length === 0 ? unitTypes : this.state.unitTypes,

      containers:
        this.state.containers.length === 0 ? containers : this.state.containers,

      statusInfo:
        this.state.statusInfo.length === 0 ? statusInfo : this.state.statusInfo,

      shippingLines:
        this.state.shippingLines.length === 0
          ? shippingLines
          : this.state.shippingLines,

      customBranchs:
        this.state.customBranchs.length === 0
          ? customBranchs
          : this.state.customBranchs,

      productCategories:
        this.state.productCategories.length === 0
          ? productCategories
          : this.state.productCategories,
      customers:
        this.state.customers.length === 0 ? customers : this.state.customers,
      routers: this.state.routers.length === 0 ? routers : this.state.routers,

      portCategories:
        this.state.portCategories.length === 0
          ? portCategories
          : this.state.portCategories,

      productName: productName,

      // vehicleQuantity: isNaN(nextProps.vehicleQuantity)
      //   ? ""
      //   : nextProps.vehicleQuantity
    });
  }

  onChangeExecutionCustomBanchs(e) {
    if (this.isNull(e)) {
      return;
    }

    // auto update supper vision custom branch
    let supperVisionCustomBranch = { ...e };
    supperVisionCustomBranch.value = e.Id;
    supperVisionCustomBranch.label = e.CustomsBranch;
    this.props.dispatch(
      change(
        "EditOrderManagementInput",
        "SupervisionCustomBranchId",
        supperVisionCustomBranch,
      ),
    );
  }

  onChangeSuperVisionCustomBranch(e) {
    if (!this.isNull(e)) {
      let executionCustomBranch = { ...e };
      executionCustomBranch.value = e.Id;
      executionCustomBranch.label = e.CustomsBranch;
      this.props.dispatch(
        change(
          "EditOrderManagementInput",
          "ExecutionCustomBranchId",
          executionCustomBranch,
        ),
      );
      return;
    }
    this.props.dispatch(
      change("EditOrderManagementInput", "SupervisionCustomBranchId", null),
    );
    this.props.dispatch(
      change("EditOrderManagementInput", "SupervisionCustomBranch", null),
    );
  }

  onClickClose = () => {
    this.props.onCloseModal();
  };

  onChangeSelectBox = (event, type) => {
    switch (type) {
      case SELECT_TYPE.GOODS_TYPES: {
        this.setState({
          goodsType:
            event.target.value === undefined || event.target.value === null
              ? null
              : parseInt(event.target.value),
        });

        //  update unit default 1 if goods type equals 1
        let goodsType = parseInt(event.target.value);
        if (goodsType === 1) {
          let unit = this.state.unitTypes.find((element) => element.Id === 21);
          this.props.dispatch(
            change("EditOrderManagementInput", "UnitId", unit),
          );
          this.props.dispatch(
            change("EditOrderManagementInput", "ConsignmentContainer", [{}]),
          );

          // let Weight = normalizeInputToReadableString(DEFAULT_VEHICLE_WEIGHT);
          let dataItems = this.props.dataItems;
          let Weight = dataItems.filter(
            (item) => item.Name === "Default_Weight_Per_Vehicle",
          )[0]?.CurrentValue;
          Weight = normalizeInputToReadableString(
            Weight ? parseInt(Weight) : DEFAULT_VEHICLE_WEIGHT,
          );
          this.props.dispatch(
            change("EditOrderManagementInput", "VehicleWeight", Weight),
          );
        }

        break;
      }

      default:
        break;
    }
  };

  onChangeTabs = (tab) => {
    if (this.state.activeTab !== tab) {
      this.setState({ activeTab: tab });
    }
  };

  checkBriefDebitData = (dataItems) => {
    const printStyle = dataItems
      ? dataItems.find((element) => element.Name === "Pdf_Print_Style")
      : "";
    if (printStyle?.CurrentValue === "1") {
      return true;
    } else {
      return false;
    }
  };

  updateConsignmentCode(customer, consignmentGoodsTypeAbbr) {
    if (customer.PreConsignmentCode && consignmentGoodsTypeAbbr) {
      const calFunction = this.props.functions[GET_NAME_CONSIMENT_KEY];
      calFunction({
        customer,
        moment,
        consignmentGoodsTypeAbbr,
        isNull,
      })(httpClient).then((res) => {
        console.log(res);
        const { ConsignmentCode, preConsignmentCode } = res;
        this.props.dispatch(
          change(
            "EditOrderManagementInput",
            "ConsignmentCode",
            ConsignmentCode,
          ),
        );
        if (!preConsignmentCode) {
          this.props.dispatch(
            change(
              "EditOrderManagementInput",
              "PreConsignmentCode",
              ConsignmentCode,
            ),
          );
        }
      });
    }
  }

  changeStartEndPoint(customers, type) {
    if (customers && type) {
      const startingPoint = customers?.StartingPointId ?? null;
      const destination = customers?.DestinationPointId ?? null;
      // nếu customers có StartingPoint => lấy theo customers (TH PortCategory =null <=> PortCategory = ADDRESS_ORTHER ),
      // k có StartingPoint => hàng nhập : PORT_ADDRESS, khác : _ORTHER
      const startingPointCategory =
        (customers?.StartingPoint?.PortCategory?.Id ??
        (type === BUSINESS_CONSIGNMENT_TYPE.KD_NHAP &&
          !customers?.StartingPoint))
          ? PORT_ADDRESS
          : ADDRESS_ORTHER;
      const destinationCategory =
        customers?.DestinationPoint?.PortCategory?.Id ?? ADDRESS_ORTHER;

      const categories = [startingPointCategory, destinationCategory];
      const values = [categories[0], startingPoint, destination];
      let fields = [];
      let typeCategoryStartPoint = null;
      if (type === BUSINESS_CONSIGNMENT_TYPE.KD_NHAP) {
        fields = ["portCategory", "PortId", "DestinationId"];
        typeCategoryStartPoint = ORDER_MNG_IN_SAVE_GOOD_TYPE;
      } else if (type === BUSINESS_CONSIGNMENT_TYPE.KD_XUAT) {
        fields = ["yardCategory", "ContainerYard", "DestinationId"];
        typeCategoryStartPoint = ORDER_MNG_IN_DESTINATION_TYPE;
      } else {
        fields = ["portCategory", "PortId", "DestinationId"];
        typeCategoryStartPoint = ORDER_MNG_IN_SAVE_GOOD_TYPE;
      }
      fields.forEach((el, i) => {
        if (i === 0) {
          this.onChangePortCategory({ Id: values[0] }, typeCategoryStartPoint);
          this.props.change(el, values[i]);
        }
        this.props.change(el, values[i]);
      });
    }
  }

  onChangeCustomers(e) {
    const consignmentGoodsType = this.props.ConsignmentGoodsType;
    this.props.dispatch(change("EditOrderManagementInput", "Vat", e.Vat || 0));
    if (this.isNull(e)) {
      this.props.dispatch(
        change("EditOrderManagementInput", "ConsignmentCode", null),
      );
      this.props.dispatch(
        change("EditOrderManagementInput", "ConsignmentCode", null),
      );
      this.props.dispatch(
        change("EditOrderManagementInput", "ConsignmentCode", null),
      );
      this.props.dispatch(
        change("EditOrderManagementInput", "IsDeliveryWeightCalculating", null),
      );
      this.props.dispatch(change("EditOrderManagementInput", "Note", null));

      return;
    }
    if (consignmentGoodsType) {
      // this.props.dispatch(change('EditOrderManagementInput', 'ConsignmentCode', e.PreConsignmentCode));
      this.updateConsignmentCode(e, consignmentGoodsType.Abbr);
    }
    this.props.change("GoodsCategoryId", e.GoodsCategoryId);
    this.changeStartEndPoint(e, consignmentGoodsType?.Id ?? null);

    //TODO: change calculate weight mode 20/10/2021 by Chinhnv
    if (!isNull(e)) {
      this.props.dispatch(
        change(
          "EditOrderManagementInput",
          "IsDeliveryWeightCalculating",
          e.IsDeliveryWeightCalculating ?? null,
        ),
      );
      this.props.dispatch(
        change("EditOrderManagementInput", "Note", e?.Note ?? null),
      );
    }
  }

  onChangeProductCategory(e) {
    if (this.isNull(e)) {
      this.setState({
        productName: [],
      });
      return;
    }
    let goods = e.Goods;
    goods.map((e) => {
      e.value = e.Id;
      e.label = e.GoodsName;
      return e;
    });
    let defaultGoodId = goods?.[0]?.value ?? null;
    this.props.dispatch(
      change("EditOrderManagementInput", "GoodId", defaultGoodId),
    );
    this.setState({
      productName: goods,
    });
  }

  onCreateCustomerOption = (value) => {
    const trimValue = value.CustomerName.trim();
    const customer = {
      ...value,
      Vat: parseInt(value?.Vat ?? 0),
      CustomerName: trimValue,
      CustomerCategories: [
        {
          CustomerTypeId: CUSTOMER_TYPE.CUSTOMER,
        },
      ],
    };
    return this.props.createCustomer(customer).then((res) => {
      // console.log('create new customer successfully', res);
      // this.props.change('CustomerId', res.value.data.data.Id);
      this.props
        .getAllCustomers(CUSTOMER_TYPE.CUSTOMER)
        .then((allCustomersData) => {
          const allCustomers = allCustomersData.value.data.data;
          const customer = allCustomers.find(
            (item) => item.CustomerName === trimValue,
          );
          const customerValue = normalizeToOption(customer, "CustomerName");
          this.props.change("CustomerId", customerValue);
          this.props.dispatch(
            change("EditOrderManagementInput", "ConsignmentCode", null),
          );
          this.setState({ customers: allCustomers, modalVisible: false });
        });
    });
  };

  setModalVisible = (value, fieldName, defaultValue) => {
    this.setState({
      modalVisible: value,
      fieldNameCreate: fieldName,
      defaultValue,
    });
  };

  onCreateAddress = (value, fieldName) => {
    const trimValue = value.trim();
    const address = {
      Address: trimValue,
    };
    this.props.createRouteAddress(address).then((res) => {
      const value = res.value.data.data;
      const changedValue = { ...value, value: value.Id, label: value.Address };
      // const changedValue = {value: value.Id};
      this.props.getRouteAddessByPortCategory("").then((res1) => {
        this.props.change(fieldName, changedValue);
      });
    });
  };

  onCreateDestinationId = (value) => {
    this.onCreateAddress(value, "DestinationId");
  };

  isContQuantityIsValid(values) {
    if (
      isNull(this.props.defaultValue.Id) ||
      this.props.TruckingTypeId !== TRUCKING_TYPE.CONT
    ) {
      return true;
    }
    const ConsignmentContainer = values.ConsignmentContainer;
    const contQuantity = ConsignmentContainer.reduce((acc, element) => {
      const elementContQuantity = element.ContQuantity;
      return acc + elementContQuantity;
    }, 0);
    const currentInputContNumber =
      this.props.contsDetail?.pagination?.totalRecord;
    return contQuantity >= currentInputContNumber;
  }

  onSubmitEdit = (values, type) => {
    // console.log('onSubmitEdit START', values, type);
    // remove wrong condition
    // this condition checked on server
    const contQuantityIsValid = true; // this.isContQuantityIsValid(values);
    if (contQuantityIsValid) {
      this.props.onSubmitEdit(values, type);
    } else {
      const message =
        "Số lượng cont ít hơn số cont đã nhập. Xóa bớt cont hoặc nhập lại só lượng cont";
      this.toastError(message);
      // console.log('onSubmitEdit END');
    }
  };

  componentWillUnmount() {
    if (this.timeout) {
      clearTimeout(this.timeout);
    }
  }

  onCreateOtherAddressType = (value, fieldName, type) => {
    const trimValue = value.trim();
    const address = {
      Address: trimValue,
    };
    this.props.createRouteAddress(address).then((res) => {
      let changedValue = res.action.payload.data.data;
      changedValue = {
        ...changedValue,
        value: changedValue.Id,
        label: changedValue.Address,
      };
      this.props.getRouteAddessByPortCategory("").then((res1) => {
        this.props.change(fieldName, changedValue);
      });
    });
  };

  onChangePackageQuantity = (event) => {
    const value = this.props.formData.PackageQuantity;
    const vehicleQuantity = this.props.formData.VehicleQuantity;
    if (isNullOrEmpty(vehicleQuantity) || vehicleQuantity <= 0) {
      this.props.change("VehicleQuantity", value);
    }
  };

  onSelectConsType = (value) => {
    if (value?.value === 3) {
      this.setState({
        checkConsigmentType: true,
      });
    } else
      this.setState({
        checkConsigmentType: false,
      });
    const CustomerId = this.props.CustomerId;

    if (value && CustomerId) {
      this.updateConsignmentCode(CustomerId, value.Abbr);
      this.changeStartEndPoint(CustomerId, value?.value);
    } else {
      this.props.dispatch(
        change("EditOrderManagementInput", "ConsignmentCode", null),
      );
    }
  };

  onCreateShipOption = (value) => {
    const newShip = {
      ShippingLine: value,
      Abbr: value,
      Note: "",
    };
    this.props.createShippingLine(newShip).then((res) => {
      this.props.getAllShippingLine().then((res) => {
        this.setState({
          shippingLines: res.action.payload.data.data,
        });
        const shippingId = this.state.shippingLines.filter(
          (item) => item.ShippingLine === value,
        );
        this.props.change("ShippingLineId", shippingId);
      });
    });
  };

  onCreateGoodName = (value) => {
    const { formData } = this.props;
    if (formData.GoodsCategoryId) {
      this.setState({ isLoadingCreateGoodName: true });
      const newGoodName = {
        GoodsCategoryId: getValue(formData?.GoodsCategoryId),
        GoodsName: value,
      };
      this.props.createProductCategory(newGoodName).then((res) => {
        this.props.getAllGoodCategories();
        this.props.change(
          "GoodsCategoryId",
          getValue(formData?.GoodsCategoryId),
        );
        this.props
          .getProductCategoryPerPage(
            1,
            parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
          )
          .then((res) => {
            const goods = res.action.payload.data.data;
            const goodId = goods.find((item) => item.GoodsName === value);
            this.props.change("GoodId", goodId.Id);
            this.setState({ isLoadingCreateGoodName: false });
          });
      });
    }
  };

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, DRIVER_PLAN_EDIT_NOTIFICATION_TOAST);
  };

  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, DRIVER_PLAN_EDIT_NOTIFICATION_TOAST);
  };

  renderAlert() {
    return (
      <React.Fragment>
        <ToastContainer
          enableMultiContainer={false}
          containerId={DRIVER_PLAN_EDIT_NOTIFICATION_TOAST}
          position={toast.POSITION.TOP_CENTER}
        />
      </React.Fragment>
    );
  }

  renderConsignmentRouteInfo() {
    const {
      formData: { ConsignmentGoodsType },
    } = this.props;
    const consigmentnGoodTypeId = getValue(ConsignmentGoodsType);
    const consignmentIsImport = [
      CONSIGNMENT_GOOD_TYPE.BUSINESS_IMPORT,
      CONSIGNMENT_GOOD_TYPE.DOMESTIC,
    ].includes(consigmentnGoodTypeId);
    return consignmentIsImport
      ? this.renderImportConsigmentRouteInfo()
      : this.renderExportConsignmentRouteInfo();
  }

  renderImportConsigmentRouteInfo() {
    return (
      <Fragment>
        {this.renderPortInfo(true)}
        {this.renderDestinationInfo(true)}
        {this.renderYardInfo(true)}
      </Fragment>
    );
  }

  renderExportConsignmentRouteInfo() {
    return (
      <Fragment>
        {this.renderYardInfo(false)}
        {this.renderPortInfo(false)}
        {this.renderDestinationInfo(false)}
      </Fragment>
    );
  }

  renderPortInfo(isImportConsignment) {
    const {
      formData: { portCategory, ConsignmentGoodsType },
    } = this.props;
    const portCategoryIsNotNull = !isNull(portCategory);
    const isDomesticConsignment =
      getValue(ConsignmentGoodsType) === CONSIGNMENT_GOOD_TYPE.DOMESTIC;
    const portCategories = [
      ...this.state.portCategories,
      {
        label: "Địa chỉ khác",
        value: OTHER_ADDRESS_TYPE_ID,
        Id: OTHER_ADDRESS_TYPE_ID,
      },
    ];
    const portCategoryLabel = isImportConsignment
      ? "Nơi lấy hàng"
      : "Nơi đóng hàng";
    const portCategoryPlaceHolder = `Chọn ${portCategoryLabel.toLowerCase()}`;

    const portIdLabel = isImportConsignment
      ? "Điểm lấy hàng"
      : "Điểm đóng hàng";
    const portIdPlaceHolder = `Chọn ${portIdLabel.toLowerCase()}`;

    return (
      <Row form>
        <Col md={portCategoryIsNotNull ? 6 : 12}>
          <FormGroup>
            <Label for="no">{portCategoryLabel}</Label>
            {!isDomesticConsignment && <span className="text-danger"> * </span>}
            <Field
              type="select"
              name="portCategory"
              options={portCategories}
              component={SearchableSelectInput}
              placeholder={portCategoryPlaceHolder}
              onChange={(e) =>
                this.onChangePortCategory(e, ORDER_MNG_IN_SAVE_GOOD_TYPE)
              }
              validate={isDomesticConsignment ? [] : [checkValueSelect]}
            ></Field>
          </FormGroup>
        </Col>
        {portCategoryIsNotNull ? (
          <Col md={6}>
            <FormGroup>
              <Label for="no">{portIdLabel}</Label>
              {!isDomesticConsignment && (
                <span className="text-danger"> * </span>
              )}
              <Field
                type="select"
                name="PortId"
                options={this.state.portDeports}
                component={
                  getValue(this.props.formData.portCategory) ===
                  OTHER_ADDRESS_TYPE_ID
                    ? CreatableSelectInput
                    : SearchableSelectInput
                }
                onCreateOption={(value) =>
                  this.onCreateOtherAddressType(
                    value,
                    "PortId",
                    ORDER_MNG_IN_DESTINATION_TYPE,
                  )
                }
                placeholder={portIdPlaceHolder}
                onChange={(e) => this.onChangePort(e)}
                validate={isDomesticConsignment ? [] : [checkValueSelect]}
              ></Field>
            </FormGroup>
          </Col>
        ) : null}
      </Row>
    );
  }

  renderYardInfo(isImportConsignment) {
    const {
      formData: { yardCategory },
    } = this.props;

    const yardCategoryIsNotNull = !isNull(yardCategory);
    const portCategories = [
      ...this.state.portCategories,
      {
        label: "Địa chỉ khác",
        value: OTHER_ADDRESS_TYPE_ID,
        Id: OTHER_ADDRESS_TYPE_ID,
      },
    ];

    const yardCategoryLabel = isImportConsignment ? "Nơi hạ vỏ" : "Nơi lấy vỏ";
    // const yardCategoryPlaceHolder = `Chọn ${yardCategoryLabel.toLowerCase()}`;

    const containerYardLabel = isImportConsignment
      ? "Điểm hạ vỏ"
      : "Điểm lấy vỏ";
    // const containerYardPlaceHolder = `Chọn ${containerYardLabel.toLowerCase()}`;
    return (
      <>
        <Row form>
          {this.state.goodsType === TRUCKING_TYPE.CONT && (
            <Col md={yardCategoryIsNotNull ? 6 : 12}>
              <FormGroup>
                <Label for="no">Nơi lấy vỏ</Label>
                <Field
                  type="select"
                  name="yardCategory"
                  options={portCategories}
                  component={SearchableSelectInput}
                  placeholder="Chọn nơi lấy vỏ"
                  onChange={(e) =>
                    this.onChangePortCategory(
                      e,
                      ORDER_MNG_IN_CONTAINER_YARD_TYPE,
                      "ContainerYard",
                    )
                  }
                  // validate={[checkValueSelect]}
                ></Field>
              </FormGroup>
            </Col>
          )}
          {this.state.goodsType === TRUCKING_TYPE.CONT &&
            yardCategoryIsNotNull && (
              <Col md={6}>
                <FormGroup>
                  <Label for="no">Điểm lấy vỏ</Label>
                  <Field
                    type="select"
                    name="ContainerYard"
                    options={this.state.ContainerYard}
                    component={
                      getValue(this.props.formData.yardCategory) ===
                      OTHER_ADDRESS_TYPE_ID
                        ? CreatableSelectInput
                        : SearchableSelectInput
                    }
                    onCreateOption={(value) =>
                      this.onCreateOtherAddressType(
                        value,
                        "ContainerYard",
                        ORDER_MNG_IN_DESTINATION_TYPE,
                      )
                    }
                    placeholder="Chọn điểm lấy vỏ"
                  ></Field>
                </FormGroup>
              </Col>
            )}
        </Row>
        <Row form>
          {this.state.goodsType === TRUCKING_TYPE.CONT && (
            <Col md={yardCategoryIsNotNull ? 6 : 12}>
              <FormGroup>
                <Label for="no">Nơi hạ vỏ</Label>
                <Field
                  type="select"
                  name="yardCategoryReturn"
                  options={portCategories}
                  component={SearchableSelectInput}
                  placeholder="Chọn nơi hạ vỏ"
                  onChange={(e) =>
                    this.onChangePortCategory(
                      e,
                      ORDER_MNG_IN_CONTAINER_YARD_TYPE,
                      "ContainerReturnYard",
                    )
                  }
                  // validate={[checkValueSelect]}
                ></Field>
              </FormGroup>
            </Col>
          )}
          {this.state.goodsType === TRUCKING_TYPE.CONT &&
            yardCategoryIsNotNull && (
              <Col md={6}>
                <FormGroup>
                  <Label for="no">Điểm hạ vỏ</Label>
                  <Field
                    type="select"
                    name="ContainerReturnYard"
                    options={this.state.ContainerReturnYard}
                    component={
                      getValue(this.props.formData.yardCategory) ===
                      OTHER_ADDRESS_TYPE_ID
                        ? CreatableSelectInput
                        : SearchableSelectInput
                    }
                    onCreateOption={(value) =>
                      this.onCreateOtherAddressType(
                        value,
                        "ContainerYard",
                        ORDER_MNG_IN_DESTINATION_TYPE,
                      )
                    }
                    placeholder="Chọn điểm hạ vỏ"
                  ></Field>
                </FormGroup>
              </Col>
            )}
        </Row>
      </>
    );
  }

  renderDestinationInfo(isImportConsignment) {
    const destinationLabel = isImportConsignment
      ? "Nơi giao hàng"
      : "Nơi hạ hàng";
    const destinationPlaceHolder = `Chọn ${destinationLabel.toLowerCase()}`;

    return (
      <Row>
        <Col>
          <FormGroup>
            <Label for="no">{destinationLabel}</Label>
            <Field
              type="select"
              name="DestinationId"
              options={this.props.allAddresses.map((address) => ({
                ...address,
                label: address.Address,
                value: address.Id,
              }))}
              component={CreatableSelectInput}
              placeholder={destinationPlaceHolder}
              onCreateOption={this.onCreateDestinationId}
            ></Field>
          </FormGroup>
        </Col>
      </Row>
    );
  }

  checkBillBookingNo = () => {
    const BillBookingNo = this.props.formData.BillBookingNo;
    return httpClient
      .get(`/Consignment/checkBillBookingNo?BillBookingNo=${BillBookingNo}`)
      .then((res) => {
        if (res?.data?.data === false) {
          this.setState({
            BillBookingWarning: "Mã này đã tồn tại",
          });
        } else {
          this.setState({
            BillBookingWarning: undefined,
          });
        }
      });
  };

  onChangeWidth = (e) => {
    const { Length, Height } = this.props.formData;
    const v = Length * Height * e.target.value;
    this.props.dispatch(
      change(
        "EditOrderManagementInput",
        "V",
        normalizeInputToReadableString(v),
      ),
    );
  };

  onChangeLength = (e) => {
    const { Width, Height } = this.props.formData;
    const v = Width * Height * e.target.value;
    this.props.dispatch(
      change(
        "EditOrderManagementInput",
        "V",
        normalizeInputToReadableString(v),
      ),
    );
  };

  onChangeHeight = (e) => {
    const { Length, Width } = this.props.formData;
    const v = Length * Width * e.target.value;
    this.props.dispatch(
      change(
        "EditOrderManagementInput",
        "V",
        normalizeInputToReadableString(v),
      ),
    );
  };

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
          <Row>
            <Col>
              <FormGroup>
                <Label for="Vat">Vat</Label>
                <Field
                  name="Vat"
                  type="number"
                  component={renderField}
                  placeholder="Nhập Vat"
                />
              </FormGroup>
            </Col>
          </Row>
        </Form>
      </OverlayWrapper>
    );
  };

  render = () => {
    const {
      invalid,
      pristine,
      submitting,
      onCloseModal,
      handleSubmit,
      formData: { CustomerId, ConsignmentGoodsType, Id, GoodsCategoryId },
      DeclarationFlow,
    } = this.props;
    const TruckingTypeOptions = this.props.truckingTypes.map((e) => {
      e.value = e.Id;
      e.label = e.TruckingType;
      return e;
    });
    const isDomesticConsignment =
      getValue(this.props.formData.ConsignmentGoodsType) ===
      CONSIGNMENT_GOOD_TYPE.DOMESTIC;
    const customerHasBeenInputed = !isNull(CustomerId);
    const consignmentGoodsTypeHasBeenInputed = !isNull(ConsignmentGoodsType);
    const consignmentGoodsType = getValue(ConsignmentGoodsType);
    const isLabelBooking = [
      CONSIGNMENT_GOOD_TYPE.BUSINESS_IMPORT,
      CONSIGNMENT_GOOD_TYPE.DOMESTIC,
    ].includes(consignmentGoodsType);
    const lableBooking = isLabelBooking ? "Mã vận đơn" : "Số Booking";
    const dateBooking = isLabelBooking ? "Ngày vận đơn" : "Ngày Booking";
    return (
      <div>
        {this.renderAlert()}
        <OverlayWrapper
          active={this.state.loading || this.state.isLoadingCreateGoodName}
        >
          <CreateInfosModal
            modalVisible={this.state.modalVisible}
            setModalVisible={this.setModalVisible}
            onSubmit={(formValue) => this.onCreateCustomerOption(formValue)}
            defaultValue={this.state.defaultValue}
          >
            {this.renderForm()}
          </CreateInfosModal>
          <CardBody>
            <Form onSubmit={handleSubmit(this.onSubmitEdit)}>
              {/* tabs */}
              <Nav tabs>
                <NavItem>
                  <NavLink
                    className={classnames({
                      active: this.state.activeTab === "1",
                    })}
                    onClick={() => {
                      this.onChangeTabs("1");
                    }}
                  >
                    Thông tin chi tiết
                  </NavLink>
                </NavItem>
                <NavItem>
                  <NavLink
                    className={classnames({
                      active: this.state.activeTab === "2",
                    })}
                    onClick={() => {
                      this.onChangeTabs("2");
                    }}
                  >
                    Thông tin mở rộng
                  </NavLink>
                </NavItem>
              </Nav>
              {/* end tabs */}
              <TabContent activeTab={this.state.activeTab}>
                <TabPane tabId="1">
                  <Row form>
                    <Col>
                      <FormGroup>
                        <Label for="no">
                          Khách hàng <span className="text-danger"> * </span>
                        </Label>
                        <Field
                          type="select"
                          name="CustomerId"
                          options={this.state.customers}
                          component={CreatableSelectInput}
                          placeholder="Chọn khách hàng"
                          validate={[checkValueSelect]}
                          onChange={(e) => this.onChangeCustomers(e)}
                          loading={this.props.customerLoading}
                          onCreateOption={(value) =>
                            this.setModalVisible(true, "CustomerId", value)
                          }
                        ></Field>
                      </FormGroup>
                    </Col>
                    <Col>
                      <Label>
                        Luồng tờ khai
                        <span style={{ color: "red" }}> *</span>
                      </Label>
                      <Field
                        type="input"
                        name={`DeclarationFlow`}
                        placeholder="Chọn luồng tờ khai"
                        options={DeclarationFlow}
                        component={SearchableSelectInput}
                        validate={[required]}
                      ></Field>
                    </Col>
                  </Row>
                  <Row>
                    <Col>
                      <FormGroup>
                        <Label for="no">
                          Loại lô hàng <span className="text-danger"> * </span>
                        </Label>
                        <Field
                          name="ConsignmentGoodsType"
                          type="select"
                          options={this.props.consignmentGoodTypes.map(
                            (item) => {
                              return {
                                ...item,
                                value: item.Id,
                                label: item.ConsignmentGoodsType,
                              };
                            },
                          )}
                          component={SearchableSelectInput}
                          placeholder="Chọn loại lô hàng"
                          validate={[required]}
                          onChange={(value) => this.onSelectConsType(value)}
                        />
                      </FormGroup>
                    </Col>
                    {customerHasBeenInputed &&
                      consignmentGoodsTypeHasBeenInputed && (
                        <Col>
                          <FormGroup>
                            <Label for="no">
                              Mã lô <span className="text-danger"> * </span>
                            </Label>
                            <Field
                              name="PreConsignmentCode"
                              type="hidden"
                              component={renderField}
                            />
                            <Field
                              name="ConsignmentCode"
                              type="text"
                              component={renderField}
                              label="Nhập mã lô"
                              validate={[required]}
                              showOnUnTouch
                            />
                          </FormGroup>
                        </Col>
                      )}
                  </Row>
                  <Row form style={{ marginTop: "23px" }}>
                    <Col md={12}>
                      <Label for="no">Hình thức vận chuyển hàng</Label>
                    </Col>
                  </Row>
                  <CardBody style={{ border: "solid 1px #c8ced3" }}>
                    <Row form>
                      <Col>
                        <FormGroup>
                          <Label for="numberOfCar">
                            Hình thức <span className="text-danger"> * </span>
                          </Label>
                          <Field
                            type="select"
                            name="TruckingTypeId"
                            options={TruckingTypeOptions}
                            component={SelectInput}
                            placeholder="Chọn hình thức vận chuyển hàng"
                            onChange={(e) =>
                              this.onChangeSelectBox(e, SELECT_TYPE.GOODS_TYPES)
                            }
                            validate={[checkValueSelect]}
                            isDisable={this.state.isDisableByPaymentStatus}
                            normalize={(value) => numberOf(value)}
                          ></Field>
                        </FormGroup>
                      </Col>
                    </Row>
                    {this.state.goodsType === TRUCKING_TYPE.CONT ? (
                      <Fragment>
                        {this.state.showMessage && (
                          <Alert color="secondary">{this.state.message}</Alert>
                        )}
                        <FieldArray
                          name="ConsignmentContainer"
                          component={ContCategoryQuantityGroups}
                          containers={this.state.containers}
                          selectedConts={this.props.selectedConts}
                        />
                      </Fragment>
                    ) : null}
                    {this.props.TruckingTypeId == TRUCKING_TYPE.BULK ||
                    this.props.TruckingTypeId == TRUCKING_TYPE.RETAIL ? (
                      <Row form>
                        <Col>
                          <FormGroup>
                            <Label for="goodtype">
                              Trọng lượng (kg)
                              <span className="text-danger">*</span>
                            </Label>
                            <Field
                              type="text"
                              name="TotalWeight"
                              component={renderField}
                              label="Nhập trọng lượng"
                              validate={[required]}
                              normalize={(value) =>
                                normalizeInputToReadableString(
                                  value,
                                  false,
                                  true,
                                )
                              }
                              // onChange={e => this.onChangeTotalWeight(e)}
                            ></Field>
                          </FormGroup>
                        </Col>
                        {this.props.TruckingTypeId == TRUCKING_TYPE.BULK && (
                          <Col>
                            <FormGroup>
                              <Label for="goodtype">
                                Trọng lượng chở mỗi xe (kg)
                                <span className="text-danger"> * </span>
                              </Label>
                              <Field
                                type="text"
                                name="VehicleWeight"
                                component={renderField}
                                label="Nhập trọng lượng chở mỗi xe"
                                validate={[required]}
                                normalize={(value) =>
                                  normalizeInputToReadableString(
                                    value,
                                    false,
                                    true,
                                  )
                                }
                              />
                            </FormGroup>
                          </Col>
                        )}
                        {this.props.TruckingTypeId == TRUCKING_TYPE.RETAIL && (
                          <Col>
                            <FormGroup>
                              <Label for="goodtype">
                                Số kiện
                                <span className="text-danger"> * </span>
                              </Label>
                              <Field
                                type="text"
                                name="PackageQuantity"
                                component={renderField}
                                label="Nhập số kiện"
                                onBlur={this.onChangePackageQuantity}
                                validate={[required]}
                                normalize={(value) =>
                                  normalizeInputToReadableString(
                                    value,
                                    false,
                                    false,
                                  )
                                }
                              />
                            </FormGroup>
                          </Col>
                        )}
                        <Col>
                          <FormGroup>
                            <Label for="no">
                              Số lượng xe
                              {this.props.TruckingTypeId ==
                                TRUCKING_TYPE.RETAIL && (
                                <span className="text-danger"> * </span>
                              )}
                            </Label>
                            <Field
                              type="text"
                              name="VehicleQuantity"
                              component={renderField}
                              label="Số lượng xe"
                              disabled={
                                this.props.TruckingTypeId == TRUCKING_TYPE.BULK
                              }
                              normalize={(value) =>
                                normalizeInputToReadableString(
                                  value,
                                  false,
                                  false,
                                )
                              }
                            ></Field>
                          </FormGroup>
                        </Col>
                      </Row>
                    ) : null}
                    {this.props.TruckingTypeId == TRUCKING_TYPE.RETAIL && (
                      <Row form>
                        <Col>
                          <FormGroup>
                            <Label for="no">Dài (m)</Label>
                            <Field
                              type="text"
                              name="Length"
                              component={renderField}
                              label="Nhập chiều dài kiện"
                              normalize={(value) =>
                                normalizeInputToReadableString(
                                  value,
                                  false,
                                  true,
                                )
                              }
                              onChange={(e) => this.onChangeLength(e)}
                            />
                          </FormGroup>
                        </Col>
                        <Col>
                          <FormGroup>
                            <Label for="no">Rộng (m)</Label>
                            <Field
                              type="text"
                              name="Width"
                              component={renderField}
                              label="Nhập chiều rộng kiện"
                              normalize={(value) =>
                                normalizeInputToReadableString(
                                  value,
                                  false,
                                  true,
                                )
                              }
                              onChange={(e) => this.onChangeWidth(e)}
                            />
                          </FormGroup>
                        </Col>
                        <Col>
                          <FormGroup>
                            <Label for="no">Cao (m)</Label>
                            <Field
                              type="text"
                              name="Height"
                              component={renderField}
                              label="Nhập chiều cao kiện"
                              normalize={(value) =>
                                normalizeInputToReadableString(
                                  value,
                                  false,
                                  true,
                                )
                              }
                              onChange={(e) => this.onChangeHeight(e)}
                            />
                          </FormGroup>
                        </Col>
                        <Col>
                          <FormGroup>
                            <Label for="no">Số khối (m3)</Label>
                            <Field
                              type="text"
                              name="V"
                              component={renderField}
                              label="Số khối"
                              normalize={(value) =>
                                normalizeInputToReadableString(
                                  value,
                                  false,
                                  true,
                                )
                              }
                              disabled
                            />
                          </FormGroup>
                        </Col>
                      </Row>
                    )}
                  </CardBody>
                  <Row form style={{ marginTop: "23px" }}>
                    <Col>
                      <FormGroup>
                        <Label for="no">
                          {
                            // hàng nhập = 1 && hàng xuất = 2
                            lableBooking
                          }
                        </Label>
                        <Field
                          name="BillBookingNo"
                          type="text"
                          component={renderField}
                          label={
                            // hàng nhập = 1 && hàng xuất = 2
                            `Nhập ${lableBooking}`
                          }
                          onBlur={() => this.checkBillBookingNo()}
                          warning={this.state.BillBookingWarning}
                        />
                      </FormGroup>
                    </Col>
                    <Col>
                      <FormGroup>
                        <Label for="no">{dateBooking}</Label>
                        <Field
                          name="BillBookingDate"
                          type="date"
                          component={renderField}
                          label={`Nhập ${dateBooking}`}
                          // validate={[required]}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row form>
                    <Col>
                      <FormGroup>
                        <Label for="no">Cảng xuất</Label>
                        <Field
                          type="select"
                          name="PortExportId"
                          options={normalizeToOptions(
                            this.props.allAddresses,
                            "Address",
                          )}
                          component={SearchableSelectInput}
                          placeholder="Chọn cảng xuất"
                        ></Field>
                      </FormGroup>
                    </Col>
                  </Row>
                  {this.renderConsignmentRouteInfo()}
                  <Row form>
                    <Col md={6}>
                      <FormGroup>
                        <Label for="no">
                          Hãng tàu
                          {this.state.goodsType === TRUCKING_TYPE.CONT &&
                          !isDomesticConsignment ? (
                            <span className="text-danger"> * </span>
                          ) : null}
                        </Label>
                        {!this.state.checkConsigmentType ? (
                          <Field
                            type="select"
                            name="ShippingLineId"
                            options={this.state.shippingLines}
                            component={SearchableSelectInput}
                            placeholder="Chọn hãng tàu"
                            isDisable={this.state.isDisableByPaymentStatus}
                            validate={
                              this.state.goodsType === TRUCKING_TYPE.CONT &&
                              !isDomesticConsignment
                                ? [required]
                                : []
                            }
                          ></Field>
                        ) : (
                          <Field
                            type="select"
                            name="ShippingLineId"
                            options={this.state.shippingLines}
                            component={CreatableSelectInput}
                            placeholder="Chọn hãng tàu"
                            isDisable={this.state.isDisableByPaymentStatus}
                            validate={
                              this.state.goodsType === TRUCKING_TYPE.CONT &&
                              !isDomesticConsignment
                                ? [required]
                                : []
                            }
                            onCreateOption={(value) =>
                              this.onCreateShipOption(value)
                            }
                          ></Field>
                        )}
                      </FormGroup>
                    </Col>
                    <Col md={6}>
                      <FormGroup>
                        <Label for="custom">
                          Tên tàu
                          {this.state.goodsType === TRUCKING_TYPE.BULK &&
                          !isDomesticConsignment ? (
                            <span className="text-danger">*</span>
                          ) : null}
                        </Label>
                        <Field
                          type="text"
                          name="VesselNo"
                          component={renderField}
                          label="Nhập tên tàu"
                          validate={
                            this.state.goodsType === TRUCKING_TYPE.BULK &&
                            !isDomesticConsignment
                              ? [required]
                              : []
                          }
                        ></Field>
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row form>
                    <Col md={6}>
                      <FormGroup>
                        <Label for="numberOfCar">
                          Loại hàng{" "}
                          {!isDomesticConsignment && (
                            <span className="text-danger"> * </span>
                          )}
                        </Label>
                        <Field
                          type="select"
                          name="GoodsCategoryId"
                          options={this.state.productCategories}
                          component={SearchableSelectInput}
                          placeholder="Chọn loại hàng"
                          validate={
                            isDomesticConsignment ? [] : [checkValueSelect]
                          }
                          onChange={(e) => this.onChangeProductCategory(e)}
                        ></Field>
                      </FormGroup>
                    </Col>
                    <Col md={6}>
                      <FormGroup>
                        <Label for="numberOfCar">
                          Tên hàng{" "}
                          {!isDomesticConsignment && (
                            <span className="text-danger"> * </span>
                          )}
                        </Label>
                        {GoodsCategoryId ? (
                          <Field
                            type="select"
                            name="GoodId"
                            options={this.state.productName}
                            component={CreatableSelectInput}
                            placeholder="Chọn tên hàng"
                            validate={
                              isDomesticConsignment ? [] : [checkValueSelect]
                            }
                            onCreateOption={(value) =>
                              this.onCreateGoodName(value)
                            }
                          ></Field>
                        ) : (
                          <Field
                            type="select"
                            name="GoodId"
                            options={this.state.productName}
                            component={SearchableSelectInput}
                            placeholder="Chọn tên hàng"
                            validate={
                              isDomesticConsignment ? [] : [checkValueSelect]
                            }
                          ></Field>
                        )}
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row form>
                    <Col>
                      <FormGroup>
                        <Label for="no"> Hải quan giám sát </Label>
                        <Field
                          type="number"
                          name="SupervisionCustomBranchId"
                          options={this.state.customBranchs}
                          component={SearchableSelectInput}
                          placeholder="Chọn hải quạn giám sát"
                          onChange={(e) =>
                            this.onChangeSuperVisionCustomBranch(e)
                          }
                          isDisable={true}
                        ></Field>
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row form>
                    <Col md={6}>
                      <FormGroup>
                        <Label for="no"> Nơi mở tờ khai </Label>
                        <Field
                          type="select"
                          name="ExecutionCustomBranchId"
                          options={this.state.customBranchs}
                          component={SearchableSelectInput}
                          placeholder="Chọn nơi mở tờ khai"
                          // onChange={e => this.onChangeExecutionCustomBanchs(e)}
                          isDisable={this.state.isDisableByPaymentStatus}
                        ></Field>
                      </FormGroup>
                    </Col>
                    <Col md={6}>
                      <FormGroup>
                        <Label for="goodsType">
                          {getValue(
                            this.props.formData.ConsignmentGoodsType,
                          ) === CONSIGNMENT_GOOD_TYPE.EXPORT
                            ? "Ngày giờ cắt máng"
                            : "Ngày giờ tàu đến"}
                        </Label>
                        <Field
                          type="datetime-local"
                          name="DepartureArivalDate"
                          component={renderField}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  {this.props.editType === "update" ? (
                    <Row form>
                      <Col md={12}>
                        <FormGroup>
                          <Label for="exampleSelect">
                            {" "}
                            Trạng thái lô hàng{" "}
                          </Label>
                          <Field
                            type="select"
                            name="ConsignmentStatusId"
                            options={this.state.statusInfo}
                            component={SelectInput}
                            // placeholder="Chọn trạng thái"
                            isDisable={this.state.isStatusDisabled}
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                  ) : null}
                </TabPane>
                <TabPane tabId="2">
                  <Row form>
                    <Col>
                      <FormGroup>
                        <Label for="goodtype"> Hao hụt cho phép (kg) </Label>
                        <Field
                          name="AcceptableWastageWeight"
                          type="text"
                          component={renderField}
                          label="Nhập hao hụt cho phép"
                          validate={[max15]}
                          normalize={(value) =>
                            normalizeInputToReadableString(value, false, true)
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col>
                      <FormGroup>
                        <Label for="goodtype"> Tỷ lệ hao hụt (%) </Label>
                        <Field
                          name="WastageRate"
                          type="text"
                          component={renderField}
                          label="Nhập tỷ lệ hao hụt"
                          validate={[value100]}
                          normalize={(value) =>
                            normalizeInputToReadableString(value, false, true)
                          }
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row form>
                    <Col>
                      <FormGroup>
                        <Label for="goodtype">
                          {" "}
                          Giá đền bù hàng rời (VNĐ/kg){" "}
                        </Label>
                        <Field
                          type="text"
                          name="CompensationPrice"
                          component={renderField}
                          label="Nhập giá đền bù hàng rời"
                          normalize={(value) => formatedNumber(value)}
                          validate={[max15]}
                        />
                      </FormGroup>
                    </Col>
                    <Col>
                      <FormGroup>
                        <Label for="goodtype"> VAT (%) </Label>
                        <Field
                          name="Vat"
                          type="text"
                          component={renderField}
                          label="Nhập VAT"
                          validate={[value100]}
                          normalize={(value) =>
                            normalizeInputToReadableString(value, false, true)
                          }
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row form>
                    <Col>
                      <FormGroup>
                        <Label for="goodtype"> Số tờ khai </Label>
                        <Field
                          name="CustomsDeclarationNo"
                          type="text"
                          component={renderTagsInput}
                          placeholder="Nhập số tờ khai"
                          // validate={[required]}
                        />
                      </FormGroup>
                    </Col>
                    <Col>
                      <FormGroup>
                        <Label for="countNote"> Ngày làm tờ khai </Label>
                        <Field
                          type="date"
                          name="CustomsDeclarationDate"
                          component={renderField}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row form>
                    <Col>
                      <FormGroup>
                        <Label for="countNote"> Số kiểm tra chất lượng </Label>
                        <Field
                          type="text"
                          name="QualityCheckNo"
                          component={renderField}
                          label="Nhập số kiếm tra chất lượng"
                        />
                      </FormGroup>
                    </Col>
                    <Col>
                      <FormGroup>
                        <Label for="IsDeliveryWeightCalculating">
                          {" "}
                          Tính theo ?{" "}
                        </Label>
                        <Field
                          type="select"
                          name="IsDeliveryWeightCalculating"
                          options={WEIGHT_CALCULATING_OPTIONS}
                          component={SearchableSelectInput}
                          placeholder="Chọn cách tính"
                          isClearable={false}
                        ></Field>
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row form>
                    <Col>
                      <FormGroup>
                        <Label for="goodsType"> Ngày thông quan </Label>
                        <Field
                          type="date"
                          name="CustomClearanceDate"
                          component={renderField}
                        />
                      </FormGroup>
                    </Col>
                    <Col>
                      <FormGroup>
                        <Label for="goodsType"> Ngày kiểm dịch </Label>
                        <Field
                          type="date"
                          name="QuarantineDate"
                          component={renderField}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row form>
                    <Col>
                      <FormGroup>
                        <Label for="goodsType">
                          {" "}
                          Ngày kiểm tra chất lượng{" "}
                        </Label>
                        <Field
                          type="date"
                          name="QualityCheckDate"
                          component={renderField}
                        />
                      </FormGroup>
                    </Col>
                    <Col>
                      <FormGroup>
                        <Label for="goodsType"> Ngày trả kết quả </Label>
                        <Field
                          type="date"
                          name="RecievingResultDate"
                          component={renderField}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  {this.state.goodsType === 2 ? (
                    <Row form style={{ marginTop: "23px" }}>
                      <Col md={12}>
                        <Label for="no">Hạn lưu</Label>
                      </Col>
                    </Row>
                  ) : null}
                  {this.state.goodsType === 2 ? (
                    <CardBody style={{ border: "solid 1px #c8ced3" }}>
                      <Row form>
                        <Col>
                          <FormGroup>
                            <Label for="countNote"> Hạn lưu Cont </Label>
                            <Field
                              type="date"
                              name="DemurrageDeadline"
                              component={renderField}
                            ></Field>
                          </FormGroup>
                        </Col>
                        <Col>
                          <FormGroup>
                            <Label for="no"> Hạn lưu vỏ </Label>
                            <Field
                              type="date"
                              name="ContainerReturnDeadline"
                              component={renderField}
                            ></Field>
                          </FormGroup>
                        </Col>
                        <Col>
                          <FormGroup>
                            <Label for="no"> Hạn lưu bãi </Label>
                            <Field
                              type="date"
                              name="StorageDeadline"
                              component={renderField}
                            ></Field>
                          </FormGroup>
                        </Col>
                      </Row>
                    </CardBody>
                  ) : null}
                  <Row form style={{ marginTop: "23px" }}>
                    {this.state.goodsType === 2 ? (
                      <Col>
                        <FormGroup>
                          <Label for="ReceivingDODate"> Ngày lấy lệnh </Label>
                          <Field
                            type="date"
                            name="ReceivingDODate"
                            component={renderField}
                          />
                        </FormGroup>
                      </Col>
                    ) : null}
                    <Col>
                      <FormGroup>
                        <Label for="PaymentExpirationDate">
                          {" "}
                          Hạn thanh toán{" "}
                        </Label>
                        <Field
                          type="date"
                          name="PaymentExpirationDate"
                          component={renderField}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row form>
                    <Col md={12}>
                      <FormGroup>
                        <Label for="bill"> Ghi chú </Label>
                        <Field
                          type="textarea"
                          name="Note"
                          label="Nhập ghi chú"
                          component={renderField}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row form>
                    <Col md={12}>
                      <FormGroup>
                        <Label for="ExtendNote"> Ghi chú phát sinh</Label>
                        <Field
                          type="textarea"
                          name="ExtendNote"
                          label="Nhập ghi chú phát sinh"
                          component={renderField}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                </TabPane>
                {/* footer form */}
                <Link
                  to=""
                  className="float-left mt-2"
                  style={
                    invalid || submitting || pristine
                      ? { pointerEvents: "none" }
                      : null
                  }
                  onClick={handleSubmit((values) =>
                    this.onSubmitEdit(values, DETAIL_CLICK),
                  )}
                >
                  Chi tiết &gt;&gt;&gt;
                </Link>
                <Button
                  className="float-right mt-2"
                  color="success"
                  // type="submit"
                  disabled={invalid || submitting || pristine}
                  onClick={handleSubmit((values) => this.onSubmitEdit(values))}
                >
                  <i className="fa fa-save"> </i>&nbsp; Lưu
                </Button>
                {!Id ? (
                  <Button
                    className="float-right mt-2"
                    color="success"
                    // type="submit"
                    disabled={invalid || submitting || pristine}
                    onClick={handleSubmit((values) =>
                      this.onSubmitEdit(values, BTN_SAVE_AND_CONTINUE),
                    )}
                  >
                    <i className="fa fa-save"> </i>&nbsp; Lưu và tiếp tục
                  </Button>
                ) : null}
                <Button
                  className="float-right mt-2"
                  color="secondary"
                  onClick={() => onCloseModal()}
                >
                  <i className="fa fa-times"> </i>&nbsp; Đóng
                </Button>
                {/* end footer form */}
              </TabContent>
            </Form>
          </CardBody>
        </OverlayWrapper>
      </div>
    );
  };
}

function getYardCategoryFromContYard(defaultValue, fieldName, relatedField) {
  // Namtraco: mặc định nơi lấy vỏ là depot =2
  if (
    !defaultValue ||
    (Object.keys(defaultValue).length === 0 &&
      defaultValue.constructor === Object)
  )
    return 2;
  const contYardCategory = defaultValue[fieldName];
  // const portCategoryId = defaultValue.PortCategoryId;
  const containeryard = defaultValue[relatedField];
  let result = ADDRESS_TYPES.DEPOT; // Mac dinh ha vo = depot
  if (contYardCategory && (contYardCategory.Id || contYardCategory.Id === 0)) {
    result = contYardCategory.Id;
  } else if (containeryard) {
    result = ADDRESS_TYPES.OTHER;
  }
  return result;
}

function getPortCategoryFromPortDepot(defaultValue) {
  // Namtraco: mặc định nơi lấy vỏ là cảng =1
  if (
    !defaultValue ||
    (Object.keys(defaultValue).length === 0 &&
      defaultValue.constructor === Object)
  )
    return 1;
  // const portDepot = defaultValue.PortCategory;
  const portCategory = defaultValue.PortCategory;
  const PortCategoryId = defaultValue.PortCategoryId;
  const portId = defaultValue.PortId;
  let result = ADDRESS_TYPES.PORT; // Mac dinh lay hang = cang
  if (!isNull(PortCategoryId)) {
    result = PortCategoryId;
  } else if (portCategory && portCategory.Id) {
    result = portCategory.Id;
  } else if (!isNull(portId)) {
    result = ADDRESS_TYPES.OTHER;
  }
  return result;
}

const selector = formValueSelector("EditOrderManagementInput");

function getVehicleQuantity(formValues, totalWeight, vehicleWeight) {
  const totalWeightNum = isNullOrEmpty(totalWeight)
    ? 0
    : parseFloat(totalWeight);
  const vehicleWeightNum = isNullOrEmpty(vehicleWeight)
    ? 0
    : parseFloat(vehicleWeight);
  let vehicleQuantity = 0;
  if (formValues.TruckingTypeId === TRUCKING_TYPE.RETAIL) {
    vehicleQuantity = formValues.VehicleQuantity;
  } else if (vehicleWeight !== 0 && totalWeightNum !== 0) {
    const ratio = totalWeightNum / vehicleWeightNum;
    if (ratio < 1) {
      vehicleQuantity = 1;
    } else {
      if (ratio - parseInt(ratio) > 0) {
        vehicleQuantity = parseInt(ratio) + 1;
      } else {
        vehicleQuantity = parseInt(ratio);
      }
    }
  }
  return vehicleQuantity;
}

const mapStateToProps = (state, props) => {
  let formValues = retrieveFormValues(state, "EditOrderManagementInput");
  let totalWeight = numberOf(formValues.TotalWeight);
  let vehicleWeight = formValues.VehicleWeight
    ? numberOf(formValues.VehicleWeight)
    : 0;
  const vehicleQuantity = getVehicleQuantity(
    formValues,
    totalWeight,
    vehicleWeight,
  );
  const selectedConts = selector(state, "ConsignmentContainer");
  const TruckingTypeId = selector(state, "TruckingTypeId");
  const ConsignmentGoodsType = selector(state, "ConsignmentGoodsType");
  const CustomerId = selector(state, "CustomerId");
  // Có thể cấu hình trong DB
  // const consignmentGoodTypes = normalizeToOptions(
  //   state.goodsTypeStore.consignmentGoodsType,
  //   'ConsignmentGoodsType'
  // ).reduce((acc, goodType) => {
  //   if (FULL_CONSIGNMENT_GOOD_CATEGORIES.includes(goodType.Id)) {
  //     acc.push(goodType);
  //   }
  //   return acc;
  // }, []);
  const consignmentGoodTypes = state.goodsTypeStore.consignmentGoodsType;
  return {
    ...props,
    vehicleQuantity: vehicleQuantity,
    GoodsCategoryId:
      formValues === undefined || formValues === null
        ? null
        : formValues.GoodsCategoryId,
    initialValues: {
      ConsignmentContainer: [{}],
      ...props.defaultValue,
      GoodId: props.defaultValue.GoodId || 39,
      ExecutionCustomBranchId:
        props.defaultValue.ExecutionCustomBranchId || 999,
      TruckingTypeId: valueOrDefault(
        props.defaultValue.TruckingTypeId,
        TRUCKING_TYPE.CONT,
      ),
      GoodsCategoryId:
        props.defaultValue && props.defaultValue.GoodsCategoryId
          ? props.defaultValue.GoodsCategoryId
          : 16,

      portCategory: getPortCategoryFromPortDepot(props.defaultValue),
      yardCategory: getYardCategoryFromContYard(
        props.defaultValue,
        "ContYardCategory",
        "ContainerYard",
      ),
      yardCategoryReturn: getYardCategoryFromContYard(
        props.defaultValue,
        "ContReturnYardCategory",
        "ContainerReturnYard",
      ),
      DemurrageDeadline: formmatDateToYYYYMMDD(
        props?.defaultValue?.DemurrageDeadline,
      ),
      ContainerReturnDeadline: formmatDateToYYYYMMDD(
        props?.defaultValue?.ContainerReturnDeadline,
      ),
      StorageDeadline: formmatDateToYYYYMMDD(
        props?.defaultValue?.StorageDeadline,
      ),
      CustomClearanceDate: formmatDateToYYYYMMDD(
        props?.defaultValue?.CustomClearanceDate,
      ),
      QuarantineDate: formmatDateToYYYYMMDD(
        props?.defaultValue?.QuarantineDate,
      ),
      QualityCheckDate: formmatDateToYYYYMMDD(
        props?.defaultValue?.QualityCheckDate,
      ),
      ReceivingDODate: formmatDateToYYYYMMDD(
        props?.defaultValue?.ReceivingDODate,
      ),
      PaymentExpirationDate: formmatDateToYYYYMMDD(
        props?.defaultValue?.PaymentExpirationDate,
      ),
      RecievingResultDate: formmatDateToYYYYMMDD(
        props?.defaultValue?.RecievingResultDate,
      ),
      CustomsDeclarationDate: formmatDateToYYYYMMDD(
        props?.defaultValue?.CustomsDeclarationDate,
      ),
      ConsignmentGoodsType: props.defaultValue.ConsignmentGoodsTypeId,
      CustomsDeclarationNo: props.defaultValue.CustomsDeclarationNo
        ? props.defaultValue.CustomsDeclarationNo.split(",")
        : [],
      TotalWeight: normalizeInputToReadableString(
        props?.defaultValue?.TotalWeight || 0,
      ),
      VehicleWeight: normalizeInputToReadableString(
        props?.defaultValue?.VehicleWeight || 0,
      ),
      VehicleQuantity: normalizeInputToReadableString(
        props?.defaultValue?.VehicleQuantity || 0,
      ),
      PackageQuantity: normalizeInputToReadableString(
        props?.defaultValue?.PackageQuantity || 0,
      ),
      Length: normalizeInputToReadableString(props?.defaultValue?.Length || 0),
      Width: normalizeInputToReadableString(props?.defaultValue?.Width || 1),
      Height: normalizeInputToReadableString(props?.defaultValue?.Height || 1),
      CompensationPrice: normalizeInputToReadableString(
        props.defaultValue.CompensationPrice,
      ),
      AcceptableWastageWeight: normalizeInputToReadableString(
        props.defaultValue.AcceptableWastageWeight,
      ),
      PreConsignmentCode: formatConsignmentCode(
        props.defaultValue?.Customer?.PreConsignmentCode ?? null,
        props.defaultValue?.SysConsignmentGoodsType?.Abbr ?? null,
      ),
      BillBookingDate: props.defaultValue?.BillBookingDate
        ? moment(props.defaultValue?.BillBookingDate).format("yyyy-MM-DD")
        : null,
      IsDeliveryWeightCalculating:
        props.defaultValue?.IsDeliveryWeightCalculating ?? false,
      // DeclarationFlow: props?.defaultValue?.DeclarationFlow ?? NOT_FOLLOW_BY_DECLARATION_ID // mac dinh luong k phu thuoc to khai
      DeclarationFlow: props?.defaultValue?.DeclarationFlow ?? 1, // mac dinh luong k phu thuoc to khai
    },
    customerState: state.customerStore,
    routersState: state.routersStore,
    productCategoryState: state.productCategoryStore,
    portDeportState: state.portDepotStore,
    customBranchState: state.customBranchStore,
    shippingLineState: state.shippingLineReducers,
    statusInfoState: state.statusInfoStore,
    containerState: state.containerStore,
    unitTypeState: state.unitTypeStore,
    portCategoryState: state.portCategoryStore,
    allAddresses: state.addressStore.allAddresses,
    portDepot1: state.portDepotStore.portDepot1, // yard
    portDepot2: state.portDepotStore.portDepot2, // destination
    selectedConts: selectedConts,
    TruckingTypeId: TruckingTypeId,
    ConsignmentGoodsType: ConsignmentGoodsType,
    CustomerId: CustomerId,
    customerLoading: state.customerStore.loading,
    contsDetail: state.transportationPlanStore.contsDetail,
    consignmentGoodTypes,
    formData: formValues,
    truckingTypes: state.truckingTypeStore.truckingTypes,
    DeclarationFlow: state.CustomerServiceReducer.DeclarationFlow,
    functions: state.normSettingStore.functions,
  };
};

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    getAllGoodCategories: actionGetGoodCategory,
    getAllRouters: actionGetAllRouters,
    getAllProductCategory: actionGetAllProductCategory,
    getAllPortCategory: actionGetAllPortCategory,
    getAllCustomBranch: actionGetAllCustomBranch,
    getAllShippingLine: getAll,
    getAllContainers: actionGetAllContainers,
    getUnitTypeByCategory: actionGetUnitTypeByCategory,
    getConsignmentGoodsTypeById: actionGetConsignmentGoodsTypeById,
    actionGetAllTruckType,
    getRouteAddessByPortCategory: getRouteAddessByPortCategory,

    getAllCustomers: actionGetAllCustomersByType,
    getStatusInfoOfContNo: actionGetStatusInfoOfContNo,
    fetchAllRouteAddresses,
    createCustomer,
    createRouteAddress,
    // getTransportationPlanListByConsignmentIDPerPage: actionGetTransportationPlanListByConsignmentIDPerPage,
    createShippingLine: actionCreateShippingLine,
    createProductCategory: actionCreateProductCategory,
    getProductCategoryPerPage: actionGetProductCategoryPerPage,
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

const isConsignmentChanged = (values) => (value) => {
  const PreConsignmentCode = values.PreConsignmentCode;
  return value === PreConsignmentCode
    ? "Bạn cần thay đổi mã lô này"
    : undefined;
};

function validate(values) {
  const errors = {};
  validateField(
    values,
    "ConsignmentCode",
    [isConsignmentChanged(values)],
    errors,
  );
  validateField(values, "Note", [hasMaxLength("Note", 1000)], errors);
  validateField(
    values,
    "ExtendNote",
    [hasMaxLength("ExtendNote", 1000)],
    errors,
  );
  return errors;
}

function asyncValidate(values, dispatch, props, blurredField) {
  switch (blurredField) {
    case "ConsignmentCode": {
      const consignmentCode = getValue(values.ConsignmentCode);
      return httpClient
        .get(`/Consignment/getByCode`, { params: { code: consignmentCode } })
        .then((res) => {
          const consignmentHasExisted = !isNullOrEmpty(res.data.data);
          const isCreateCase = isNull(values.Id);
          if (isCreateCase && consignmentHasExisted) {
            throw Object.assign({
              ConsignmentCode: "Mã lô này đã tồn tại",
            });
          }
        });
    }
    // case 'BillBookingNo':
    //   const BillBookingNo = values.BillBookingNo;
    //   return httpClient.get(`/Consignment/checkBillBookingNo?BillBookingNo=${BillBookingNo}`).then((res) => {
    //     if (res?.data?.data === false) {
    //       throw Object.assign({
    //         BillBookingNo: 'Mã đã tồn tại'
    //       });
    //     }
    //   });
    default:
      return new Promise((resolve) => resolve());
  }
}

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(
  reduxForm({
    form: "EditOrderManagementInput",
    validate,
    asyncValidate,
    asyncBlurFields: ["ConsignmentCode", "BillBookingNo"],
  })(EditOrderManagementInput),
);
