import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import {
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
  TabPane
} from 'reactstrap';
import { actionGetAllRouters, createRouteAddress, getAllSettingInfo, getAreas, getEmployeesByPosition } from 'actions';
import { actionGetAllContainers } from 'actions/container';
import { actionGetAllCustomBranch } from 'actions/custombranch';
import { actionGetAllCustomersByType, actionGetGoodCategory, createCustomer } from 'actions/customerAction';
import { actionGetConsignmentGoodsTypeById } from 'actions/goodstype';
// import { actionGetPortDepotsByCustomBranch } from '../../../actions/portdepot';
import { actionGetAllPortCategory } from 'actions/portcategory';
// import { actionGetAllRouters } from '../../../actions/router';
import { actionCreateProductCategory, actionGetAllProductCategory } from 'actions/productcategory';
import { getRouteAddessByPortCategory } from 'actions/RouteAddressAction';
import { actionCreateShippingLine, getAll } from 'actions/shippingLine';
// import { actionGetUnitTypeByCategory } from '../../../actions/unittype';
import { actionGetStatusInfoOfContNo } from 'actions/statusinfo';
import { actionGetAllTruckType } from 'actions/truckingType';
import classnames from 'classnames';
import { formatedNumber } from 'commons/formatedNumber';
import { normalizeInputToReadableString, numberOf } from 'commons/MathUtils';
import { reselectGetOptions } from 'commons/selectorUtils';
import { getValue, normalizeToOption, normalizeToOptions } from 'commons/SelectUtils';
import {
  dispatchFunctionMap,
  formatConsignmentCode,
  formmatDateToYYYYMMDD,
  getCustomerOptionsLabel,
  getModeSettings,
  initDateTimeStringLocal,
  isNull,
  isNullOrEmpty,
  retrieveFormValues,
  valueOrDefault
} from 'commons/utils';
import { checkValueSelect, maxLength, maxValue, required } from 'commons/ValidateType';
import { hasMaxLength, validateField } from 'commons/ValidateUtils';
import {
  ADDRESS_TYPES,
  BTN_SAVE_AND_CONTINUE,
  CONSIGNMENT_GOOD_TYPE,
  CUSTOMER_TYPE,
  DEFAULT_VEHICLE_WEIGHT,
  GET_NAME_CONSIMENT_KEY,
  GROUP_SETTING_INFOS,
  INDUSTRY_CONSIGNMENT_TYPE,
  NOT_FOLLOW_BY_DECLARATION_ID,
  ORDER_MNG_IN_CONTAINER_YARD_TYPE,
  ORDER_MNG_IN_DESTINATION_TYPE,
  ORDER_MNG_IN_SAVE_GOOD_TYPE,
  SEA_TRANSPORT_DISPLAY,
  TRUCKING_TYPE
} from 'const/common';
import httpClient from 'HttpClient';
import moment from 'moment';
import { change, Field, FieldArray, formValueSelector, reduxForm } from 'redux-form';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import CreateInfosModal from 'views/CreateInfosModal/CreateInfosModal';
import SelectInput from 'views/CustomInput/SelectInput';
import renderField from 'views/CustomInput/ValidateField';
import CreatableSelectInput from 'views/FormComponent/CreatableSelectInput';
import renderCheckboxField from 'views/FormComponent/renderCheckboxField';
import renderTagsInput from 'views/FormComponent/renderTagsInput';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import ContCategoryQuantityGroups from './ContCategoryQuantityGroups';

import './style.css';

const max15 = maxLength(15);
const value100 = maxValue(100);
// const GOOD_TYPE_BULK_CARGO = 1;
const ADDRESS_ORTHER = 5;
const PORT_ADDRESS = 1;

const SELECT_TYPE = {
  CUSTOMER: 1,
  PORTDEPOT: 2,
  SHIPPINGLINE: 3,
  GOODS_TYPES: 4,
  CONT_TYPE: 5,
  EXCECUTION_CUSTOM_BRANCH: 6,
  SUPERVISION_CUSTOMERE_BRANCH: 7,
  STATUS: 7
};

// const CONT_TRUCKING_TYPE = '2';
// const BULK_TRUCKING_TYPE = 1;
// const OTHER_ADDRESS_TYPE_ID = 5;

export const WEIGHT_CALCULATING_OPTIONS = [
  {
    value: true,
    label: 'Lượng lái xe giao'
  },
  {
    value: false,
    label: 'Lượng lái xe nhận'
  }
];

class EditOrderManagementRetail extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      customers: [],
      routers: [],
      productCategories: [],
      truckingTypes: [],
      portDeports: [],
      customBranchs: [],
      shippingLines: [],
      statusInfo: [],
      containers: [],
      unitTypes: [],
      portCategories: [],
      portDepot1: [],
      portDepot2: [],
      ContainerYard: [],
      ContainerReturnYard: [],
      isShowDepot: false,
      isShowDepot1: false, // Yard
      isShowDepot2: false, // Destination
      depotPlaceholder: 'Chọn cảng',
      depotPlaceholder1: 'Chọn cảng',

      activeTab: '1',
      goodsType: -1,
      isStatusDisabled: false,
      isDisableByPaymentStatus: false,

      vehicleQuantity: 0,
      loading: true,

      ConsignmentGoodsTypeId: null,
      showTruckingType: props.editType === 'create' ? false : true,
      BillBookingWarning: null,
      isLoadingCreateGoodName: false,
      goodOptions: [],
      modalVisible: false,
      fieldNameCreate: ''
    };
  }

  isNull(val) {
    if (val === null || val === undefined) {
      return true;
    }
    return false;
  }

  componentDidMount = () => {
    // get data default
    this.props
      .getAllCustomers(CUSTOMER_TYPE.CUSTOMER)
      .then((res) => {
        this.setState({ loading: false });
      })
      .catch((err) => {
        this.setState({ loading: false });
      });
    //tuấn đưa sang index
    // this.props.getAllGoodCategories();
    // this.props.actionGetAllTruckType();
    // this.props.getAllCustomBranch();
    // this.props.getAllShippingLine();
    // this.props.getAllSettingInfo();
    // this.props.getAllPortCategory();
    // this.props.getAllContainers();
    // this.props.getConsignmentGoodsTypeById(2);
    // this.props.getAreas();
    //đóng
    this.props.getAllProductCategory();
    this.props.getRouteAddessByPortCategory('');
    this.props.getEmployeesByPosition(7);

    if (this.props.editType === 'create') {
      this.setState({
        portDeports: []
      });
    } else {
      this.setState({
        isShowDepot: true,
        isShowDepot1: true,
        isShowDepot2: true,
        isStatusDisabled: false,
        isDisableByPaymentStatus: this.isNull(this.props.initialValues.PaymentOnBehalfStatusId)
          ? false
          : this.props.initialValues.PaymentOnBehalfStatusId === 3
          ? true
          : false
      });

      // let portCategoryID = this.getPortDepotCategory();
      // if (!this.isNull(portCategoryID))
      //   this.props.getPortDepotsByCustomBranch(portCategoryID, ORDER_MNG_IN_SAVE_GOOD_TYPE);

      // let containerYardCategoryId = this.getContainerYardCategory();
      // if (containerYardCategoryId) {
      //   this.props.getPortDepotsByCustomBranch(containerYardCategoryId, ORDER_MNG_IN_CONTAINER_YARD_TYPE);
      // }

      // let destinationCategoryId = this.getDestinationCategory();
      // if (destinationCategoryId) {
      //   this.props.getPortDepotsByCustomBranch(destinationCategoryId, ORDER_MNG_IN_DESTINATION_TYPE);
      // }
    }

    if (
      this.props.initialValues !== undefined &&
      this.props.initialValues !== null &&
      this.props.initialValues.TruckingTypeId !== null &&
      this.props.initialValues.TruckingTypeId !== undefined
    ) {
      this.setState({
        goodsType: this.props.initialValues.TruckingTypeId
      });
    }
  };

  onCreateCustomerOption = (value) => {
    const trimValue = value.CustomerName.trim();
    const customer = {
      ...value,
      CustomerName: trimValue,
      Vat: parseInt(value?.Vat ?? 0),
      CustomerCategories: [
        {
          CustomerTypeId: CUSTOMER_TYPE.CUSTOMER
        }
      ]
    };
    return this.props.createCustomer(customer).then((res) => {
      // console.log('create new customer successfully', res);
      // this.props.change('CustomerId', res.value.data.data.Id);
      this.props.getAllCustomers(CUSTOMER_TYPE.CUSTOMER).then((allCustomersData) => {
        const allCustomers = allCustomersData.value.data.data;
        const customer = allCustomers.find((item) => item.CustomerName === trimValue);
        const customerValue = normalizeToOption(customer, 'CustomerName');
        this.props.dispatch(change('EditOrderManagementRetail', 'ConsignmentCode', null));
        this.props.change('CustomerId', customerValue);
        this.setState({ customers: allCustomers, modalVisible: false });
      });
    });
  };

  getPortDepotCategory() {
    // const portDepot = this.props.initialValues.PortDeport;
    // let portCategoryId = null;
    // if (portDepot) {

    // }
    // this.isNull(this.props.initialValues.PortDeport)
    // ? null
    // : this.isNull(this.props.initialValues.PortDeport.PortCategoryId)
    // ? null
    // : this.props.initialValues.PortDeport.PortCategoryId;
    return this.props.initialValues.portCategory;
  }

  getContainerYardCategory() {
    // let containerYardCategory = this.props.initialValues.ContYardCategory;
    // let containerYardCategoryId = null;
    // if (!containerYardCategory) {
    //   const contYard = this.props.initialValues.ContYard;
    //   if (contYard) {
    //     containerYardCategoryId = contYard.PortCategoryId;
    //   }
    //   else {
    //     const containerYard = this.props.initialValues.ContainerYard;
    //     if (!isNullOrEmpty(containerYard)) {
    //       containerYardCategoryId = 5;
    //     }
    //   }
    // }
    // else {
    //   containerYardCategoryId = containerYardCategory.Id;
    // }
    // return containerYardCategoryId;
    return this.props.initialValues.yardCategory;
  }

  getDestinationCategory() {
    return this.props.initialValues.destinationCategoryId;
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
      this.props.change('EditOrderManagementRetail', 'PortId', null);
      let portDeports = this.filtedAddress(allAddresses, e?.Id);
      this.setState({
        isShowDepot: !!e,
        depotPlaceholder: 'Chọn cảng',
        portDeports: portDeports
      });
    } else if (type === ORDER_MNG_IN_CONTAINER_YARD_TYPE) {
      this.props.change('EditOrderManagementRetail', relatedField, null);
      let portDepot1 = this.filtedAddress(allAddresses, e?.Id);
      this.setState({
        isShowDepot1: !!e,
        [relatedField]: portDepot1
      });
    } else if (type === ORDER_MNG_IN_DESTINATION_TYPE) {
      this.props.change('EditOrderManagementRetail', 'DestinationId', null);
      let portDepot2 = this.filtedAddress(allAddresses, e?.Id);
      this.setState({
        isShowDepot2: !!e,
        portDepot2: portDepot2
      });
    }
    if (!e) {
      return;
    }
    // this.props.getPortDepotsByCustomBranch(e.Id, type);
  }

  onCreateOtherAddressType = (value, fieldName, type) => {
    const trimValue = value.trim();
    const address = {
      Address: trimValue
    };
    this.props.createRouteAddress(address).then((res) => {
      let changedValue = res.action.payload.data.data;
      changedValue = {
        ...changedValue,
        value: changedValue.Id,
        label: changedValue.Address
      };
      this.props.getRouteAddessByPortCategory('').then((res1) => {
        this.props.change(fieldName, changedValue);
      });
    });
  };

  onChangePort(e) {
    if (this.isNull(e) || this.isNull(e.CustomsBranch)) {
      return;
    }

    // update data
    let customBranch = { ...e.CustomsBranch };
    customBranch.value = customBranch.Id;
    customBranch.label = customBranch.CustomsBranch;

    this.props.dispatch(change('EditOrderManagementRetail', 'ExecutionCustomBranchId', customBranch));

    this.props.dispatch(change('EditOrderManagementRetail', 'SupervisionCustomBranchId', customBranch));
  }

  isObject(val) {
    if (val === null || val === undefined) {
      return false;
    }
    return typeof val === 'object';
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    // console.log("nextprops: ", nextProps);

    // port category
    let isPortCategoryEmpty = nextProps.portCategoryState.portCategory !== undefined ? false : true;

    let portCategories = isPortCategoryEmpty
      ? []
      : nextProps.portCategoryState.portCategory?.data ?? [];
    portCategories = (portCategories || []).map((e) => {
      e.value = e.Id;
      e.label = e.PortCategoryName;
      return e;
    });

    // routers
    let isRoutersEmpty = nextProps.routersState.allRouter !== undefined ? false : true;

    let routers = isRoutersEmpty ? [] : nextProps.routersState.allRouter?.data ?? [];
    (routers || []).map((e) => {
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
      : nextProps.customerState.allCustomersByType?.data ?? [];
    (customers || []).map((e) => {
      e.value = e.Id;
      e.label = getCustomerOptionsLabel(e);
      return e;
    });

    // product category
    let isProductCategoryEmpty =
      nextProps.customerState.goods !== undefined && nextProps.customerState.goods.data !== undefined ? false : true;

    let productCategories = isProductCategoryEmpty
      ? []
      : nextProps.customerState.goods?.data ?? [];
    (productCategories || []).map((e) => {
      e.value = e.Id;
      e.label = e.GoodsCategoryName;
      return e;
    });
    // console.log(nextProps.productCategory);
    const goodCategories = this.props.productCategory;
    const nextGoodCategories = nextProps.productCategory;
    if (goodCategories !== nextGoodCategories) {
      const nextGood = nextGoodCategories?.data ?? [];
      const goodOptions = normalizeToOptions(nextGood, 'GoodsName');
      this.setState({ goodOptions: goodOptions });
    }

    if (this.props.allAddresses != nextProps.allAddresses) {
      let allAddresses = nextProps.allAddresses;
      let portDeports = this.filtedAddress(allAddresses, nextProps.initialValues?.portCategory);
      let portDepot2 = allAddresses;
      // let portDepot1 = this.filtedAddress(allAddresses, nextProps.initialValues?.yardCategory);
      let ContainerYard = this.filtedAddress(allAddresses, nextProps.initialValues?.yardCategory);
      let ContainerReturnYard = this.filtedAddress(allAddresses, nextProps.initialValues?.yardCategoryReturn);
      this.setState({
        portDeports: portDeports,
        // portDepot1: portDepot1,
        portDepot2: portDepot2,
        ContainerYard,
        ContainerReturnYard
      });
      // get 1st item if default value is not ready
      //   const findContainerYard = ContainerYard.find((item) => item.Id == nextProps.initialValues?.ContainerYard);
      //   const findContainerReturnYard = ContainerReturnYard.find(
      //     (item) => item.Id == nextProps.initialValues?.ContainerYard
      //   );
      //   const findPortId = portDeports.find((item) => item.Id == nextProps.initialValues?.PortId);
      // const findDestinationId = portDepot2.find((item) => item.Id == nextProps.initialValues?.DestinationId);
      // if (!findContainerYard && !nextProps.initialValues.Id) {
      //   this.props.change('ContainerYard', ContainerYard[0]?.Id);
      // }
      // if (!findContainerReturnYard && !nextProps.initialValues.Id) {
      //   this.props.change('ContainerReturnYard', ContainerReturnYard[0]?.Id);
      // }
      // if (!findPortId && !nextProps.initialValues.Id) {
      //   this.props.change('PortId', portDeports[0]?.Id);
      // }
      // if (!findDestinationId) {
      //   this.props.change('DestinationId', portDepot2[0]?.Id);
      // }
    }

    // custom branchs
    let isCustomBranchsEmpty =
      nextProps.customBranchState.customBranch !== undefined &&
      nextProps.customBranchState.customBranch.data !== undefined
        ? false
        : true;

    let customBranchs = isCustomBranchsEmpty
      ? []
      : nextProps.customBranchState.customBranch?.data ?? [];
    (customBranchs || []).map((e) => {
      e.value = e.Id;
      e.label = e.CustomsBranch;
      return e;
    });

    // shipping lines
    let isShippingLinesEmpty = nextProps.shippingLineState.listAll !== undefined ? false : true;

    let shippingLines = isShippingLinesEmpty
      ? []
      : nextProps.shippingLineState.listAll ?? [];
    (shippingLines || []).map((e) => {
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
      : nextProps.statusInfoState.statusInfoContNo?.data ?? [];
    (statusInfo || []).map((e) => {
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
      : nextProps.containerState.containersData?.data ?? [];
    (containers || []).map((e) => {
      e.value = e.Id;
      // e.label = e.ContCategoryName;
      e.label = e.Abbr;
      return e;
    });

    // unit types
    let isUnitTypesEmpty =
      nextProps.unitTypeState.unitType !== undefined && nextProps.unitTypeState.unitType.data !== undefined
        ? false
        : true;

    let unitTypes = isUnitTypesEmpty
      ? []
      : nextProps.unitTypeState.unitType?.data ?? [];
    (unitTypes || []).map((e) => {
      e.value = e.Id;
      e.label = e.UnitName;
      return e;
    });
    if (this.props.vehicleQuantity !== nextProps.vehicleQuantity) {
      this.props.change('VehicleQuantity', nextProps.vehicleQuantity);
    }

    // update state
    this.setState({
      unitTypes: this.state.unitTypes.length === 0 ? unitTypes : this.state.unitTypes,

      containers: this.state.containers.length === 0 ? containers : this.state.containers,

      statusInfo: this.state.statusInfo.length === 0 ? statusInfo : this.state.statusInfo,

      shippingLines: this.state.shippingLines.length === 0 ? shippingLines : this.state.shippingLines,

      customBranchs: this.state.customBranchs.length === 0 ? customBranchs : this.state.customBranchs,

      productCategories: this.state.productCategories.length === 0 ? productCategories : this.state.productCategories,
      customers: this.state.customers.length === 0 ? customers : this.state.customers,
      routers: this.state.routers.length === 0 ? routers : this.state.routers,

      portCategories: this.state.portCategories.length === 0 ? portCategories : this.state.portCategories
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
    this.props.dispatch(change('EditOrderManagementRetail', 'SupervisionCustomBranchId', supperVisionCustomBranch));
  }

  onChangeSuperVisionCustomBranch(e) {
    if (!this.isNull(e)) {
      let executionCustomBranch = { ...e };
      executionCustomBranch.value = e.Id;
      executionCustomBranch.label = e.CustomsBranch;
      this.props.dispatch(change('EditOrderManagementRetail', 'ExecutionCustomBranchId', executionCustomBranch));
      return;
    }
    this.props.dispatch(change('EditOrderManagementRetail', 'SupervisionCustomBranchId', null));
    this.props.dispatch(change('EditOrderManagementRetail', 'SupervisionCustomBranch', null));
  }

  onClickClose = () => {
    this.props.onCloseModal();
  };

  onChangeSelectBox = (event, type) => {
    switch (type) {
      case SELECT_TYPE.GOODS_TYPES: {
        this.setState({
          goodsType:
            event.target.value === undefined || event.target.value === null ? null : parseInt(event.target.value)
        });

        //  update unit default 1 if goods type equals 1
        let goodsType = parseInt(event.target.value);
        if (goodsType === 1) {
          let unit = this.state.unitTypes.find((element) => element.Id === 21);
          this.props.dispatch(change('EditOrderManagementRetail', 'UnitId', unit));
          this.props.dispatch(change('EditOrderManagementRetail', 'ConsignmentContainer', [{}]));

          // let Weight = normalizeInputToReadableString(DEFAULT_VEHICLE_WEIGHT);
          let dataItems = this.props.dataItems ?? [];
          let Weight = dataItems.filter((item) => item.Name === 'Default_Weight_Per_Vehicle')[0]?.CurrentValue;
          Weight = normalizeInputToReadableString(Weight ? parseInt(Weight) : DEFAULT_VEHICLE_WEIGHT);
          this.props.dispatch(change('EditOrderManagementRetail', 'VehicleWeight', Weight));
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

  selectConsignmentCode(customerAbbr, consignmentGoodsTypeAbbr) {
    if (isNull(customerAbbr) || isNull(consignmentGoodsTypeAbbr)) return null;
    if (consignmentGoodsTypeAbbr === 'LGE') {
      return customerAbbr + 'E';
    } else if (consignmentGoodsTypeAbbr === 'KCNN') {
      return customerAbbr + 'N';
    } else if (consignmentGoodsTypeAbbr === 'CBU') {
      return 'CBU';
    } else {
      return customerAbbr;
    }
  }

  checkBriefDebitData = (dataItems) => {
    const printStyle = dataItems ? dataItems.find((element) => element.Name === 'Pdf_Print_Style') : '';
    if (printStyle?.CurrentValue === '1') {
      return true;
    } else {
      return false;
    }
  };

  updateConsignmentCode(customer, consignmentGoodsTypeAbbr) {
    if (customer.PreConsignmentCode && consignmentGoodsTypeAbbr) {
      const calFunction = this.props.functions?.[GET_NAME_CONSIMENT_KEY];
      if (typeof calFunction !== 'function') {
        return;
      }
      calFunction({
        customer,
        moment,
        consignmentGoodsTypeAbbr,
        isNull
      })(httpClient).then((res) => {
        console.log(res);
        const { ConsignmentCode, preConsignmentCode } = res;
        this.props.dispatch(change('EditOrderManagementRetail', 'ConsignmentCode', ConsignmentCode));
        if (!preConsignmentCode) {
          this.props.dispatch(change('EditOrderManagementRetail', 'PreConsignmentCode', ConsignmentCode));
        }
      });
    }
  }

  changeStartEndPoint(customers, type) {
    if (customers && type) {
      const startingPoint = customers?.StartingPointId ?? null;
      const destination = customers?.DestinationPointId ?? null;
      const startingPointCategory = customers?.StartingPoint?.PortCategory?.Id ?? ADDRESS_ORTHER;
      // nếu customers có DestinationPoint => lấy theo customers (TH PortCategory =null <=> PortCategory = ADDRESS_ORTHER ),
      // k có DestinationPoint => hàng nhập, CBU : PORT_ADDRESS, khác : _ORTHER
      const destinationCategory =
        customers?.DestinationPoint?.PortCategory?.Id ??
        ((type === INDUSTRY_CONSIGNMENT_TYPE.KCN_NHAP || type === INDUSTRY_CONSIGNMENT_TYPE.CBU) &&
          customers?.DestinationPoint)
          ? PORT_ADDRESS
          : ADDRESS_ORTHER;

      let typeCategoryStartPoint = null;
      let typeCategoryEndPoint = null;

      const values = [startingPointCategory, destinationCategory, startingPoint, destination];
      let fields = [];
      switch (type) {
        case INDUSTRY_CONSIGNMENT_TYPE.KCN_NHAP:
          fields = ['destinationCategoryId', 'portCategory', 'DestinationId', 'PortId'];
          typeCategoryStartPoint = ORDER_MNG_IN_DESTINATION_TYPE;
          typeCategoryEndPoint = ORDER_MNG_IN_SAVE_GOOD_TYPE;
          break;
        case INDUSTRY_CONSIGNMENT_TYPE.KCN_XUAT:
          fields = ['yardCategory', 'portCategory', 'ContainerYard', 'PortId'];
          typeCategoryStartPoint = ORDER_MNG_IN_CONTAINER_YARD_TYPE;
          typeCategoryEndPoint = ORDER_MNG_IN_SAVE_GOOD_TYPE;
          break;
        case INDUSTRY_CONSIGNMENT_TYPE.XUAT_LGE:
          fields = ['yardCategory', 'portCategory', 'ContainerYard', 'PortId'];
          typeCategoryStartPoint = ORDER_MNG_IN_CONTAINER_YARD_TYPE;
          typeCategoryEndPoint = ORDER_MNG_IN_SAVE_GOOD_TYPE;
          break;
        case INDUSTRY_CONSIGNMENT_TYPE.CBU:
          fields = ['destinationCategoryId', 'portCategory', 'DestinationId', 'PortId'];
          typeCategoryStartPoint = ORDER_MNG_IN_DESTINATION_TYPE;
          typeCategoryEndPoint = ORDER_MNG_IN_SAVE_GOOD_TYPE;
          break;
        default:
          fields = ['destinationCategoryId', 'portCategory', 'DestinationId', 'PortId'];
          typeCategoryStartPoint = ORDER_MNG_IN_DESTINATION_TYPE;
          typeCategoryEndPoint = ORDER_MNG_IN_SAVE_GOOD_TYPE;
          break;
      }
      fields.forEach((el, i) => {
        if (i === 0 || i === 1) {
          this.onChangePortCategory({ Id: values[0] }, typeCategoryStartPoint);
          this.onChangePortCategory({ Id: values[1] }, typeCategoryEndPoint);
          this.props.dispatch(change('EditOrderManagementRetail', el, values[i]));
        }
        this.props.dispatch(change('EditOrderManagementRetail', el, values[i]));
      });
    }
  }

  onChangeCustomers(e) {
    this.props.dispatch(change('EditOrderManagementRetail', 'Vat', e?.Vat || 0));
    const consignmentGoodsType = this.props.ConsignmentGoodsType;
    if (this.isNull(e)) {
      this.props.dispatch(change('EditOrderManagementRetail', 'ConsignmentCode', null));
      this.props.dispatch(change('EditOrderManagementRetail', 'IsDeliveryWeightCalculating', null));
      this.props.dispatch(change('EditOrderManagementRetail', 'Note', null));
      return;
    }

    if (consignmentGoodsType) {
      // this.props.dispatch(change('EditOrderManagementInput', 'ConsignmentCode', e.PreConsignmentCode));
      this.updateConsignmentCode(e, consignmentGoodsType.Abbr);
    }
    this.props.change('GoodsCategoryId', e.GoodsCategoryId);
    this.changeStartEndPoint(e, consignmentGoodsType?.Id ?? null);

    //TODO: change calculate weight mode 20/10/2021 by Chinhnv
    if (!isNull(e)) {
      this.props.dispatch(
        change('EditOrderManagementRetail', 'IsDeliveryWeightCalculating', e.IsDeliveryWeightCalculating ?? null)
      );
      this.props.dispatch(change('EditOrderManagementRetail', 'Note', e?.Note ?? null));
    }
    // TODO: change PortId and DestinationId 07/04/2022 by HuongPT

    this.props.change('portCategory', e?.StartingPoint?.PortCategory?.Id);
    const PortDepotInfo = e?.StartingPoint?.PortDepotInfo;
    const port = PortDepotInfo
      ? { ...PortDepotInfo, value: PortDepotInfo?.Id, label: PortDepotInfo?.PortDepotName }
      : null;
    this.props.change('PortId', port);
    this.props.change('DestinationId', e?.DestinationPointId);
  }

  onChangeProductCategory(e) {
    this.props.dispatch(change('EditOrderManagementRetail', 'GoodId', null));
    if (this.isNull(e)) {
      return;
    }
  }

  onChangePackageQuantity = (event) => {
    const value = this.props.formData.PackageQuantity;
    const vehicleQuantity = this.props.formData.VehicleQuantity;
    if (isNullOrEmpty(vehicleQuantity) || vehicleQuantity <= 0) {
      this.props.change('VehicleQuantity', value);
    }
  };
  onCreateShipOption = (value) => {
    const newShip = {
      ShippingLine: value,
      Abbr: value,
      Note: ''
    };
    this.props.createShippingLine(newShip).then((res) => {
      this.props.getAllShippingLine().then((res) => {
        this.setState({
          shippingLines: res.action.payload.data.data
        });
        const shippingId = this.state.shippingLines.filter((item) => item.ShippingLine === value);
        this.props.change('ShippingLineId', shippingId);
      });
    });
  };

  getFormData = () => this.props.formData || {};

  renderConsignmentRouteInfo(isDisplaySeaTransport) {
    const { ConsignmentGoodsType } = this.getFormData();
    const consigmentnGoodTypeId = getValue(ConsignmentGoodsType);
    const IMPORT_GOOD_TYPES = [
      CONSIGNMENT_GOOD_TYPE.INDUSTRIAL_AREA_IMPORT,
      CONSIGNMENT_GOOD_TYPE.CBU,
      CONSIGNMENT_GOOD_TYPE.DOMESTIC
    ];
    const consignmentIsImport = IMPORT_GOOD_TYPES.includes(consigmentnGoodTypeId);
    return consignmentIsImport
      ? this.renderImportConsigmentRouteInfo(isDisplaySeaTransport)
      : this.renderExportConsignmentRouteInfo(isDisplaySeaTransport);
  }

  onCreateGoodName = (value) => {
    this.setState({ isLoadingCreateGoodName: true });
    const newGoodName = {
      GoodsCategoryId: 1, // fix good category
      GoodsName: value
    };
    this.props.createProductCategory(newGoodName).then(() => {
      this.props.change('GoodsCategoryId', 1); // fix good category
      this.props.getAllProductCategory().then((res) => {
        const goods = res.action.payload.data.data;
        const goodId = goods.find((item) => item.GoodsName === value);
        this.props.change('GoodId', goodId.Id);
        this.setState({ isLoadingCreateGoodName: false });
      });
    });
  };

  renderImportConsigmentRouteInfo(isDisplaySeaTransport) {
    return (
      <Fragment>
        {this.renderPortInfo(true)}
        {this.renderDestinationInfo(true)}
        {this.renderYardInfo(true)}
        {this.renderIsShippingLine(isDisplaySeaTransport)}
      </Fragment>
    );
  }

  renderExportConsignmentRouteInfo(isDisplaySeaTransport) {
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="no">Cảng xuất</Label>
              <Field
                type="select"
                name="PortExportId"
                options={normalizeToOptions(this.props.allAddresses, 'Address')}
                component={SearchableSelectInput}
                placeholder="Chọn cảng xuất"
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        {this.renderYardInfo(false)}
        {this.renderPortInfo(false)}
        {this.renderDestinationInfo(false)}
        {this.renderIsShippingLine(isDisplaySeaTransport)}
      </Fragment>
    );
  }
  renderPortInfo(isImportConsignment) {
    const { portCategory, ConsignmentGoodsType } = this.getFormData();
    const portCategoryIsNotNull = !isNull(portCategory);
    // const isDomesticConsignment = getValue(ConsignmentGoodsType) === CONSIGNMENT_GOOD_TYPE.DOMESTIC;
    const portCategories = [
      ...this.state.portCategories,
      { label: 'Địa chỉ khác', value: ADDRESS_TYPES.OTHER, Id: ADDRESS_TYPES.OTHER }
    ];
    const portCategoryLabel = isImportConsignment ? 'Nơi lấy hàng' : 'Nơi đóng hàng';
    const portCategoryPlaceHolder = `Chọn ${portCategoryLabel.toLowerCase()}`;

    const portIdLabel = isImportConsignment ? 'Điểm lấy hàng' : 'Điểm đóng hàng';
    const portIdPlaceHolder = `Chọn ${portIdLabel.toLowerCase()}`;
    return (
      <Row form>
        {
          // PhuongHTM : cho đủ 3 trường điểm đi, đến, vỏ đối với cả hàng rút gọn
          // this.state.goodsType === 2 &&
          <Col md={portCategoryIsNotNull ? 6 : 12}>
            <FormGroup>
              <Label for="no">{portCategoryLabel}</Label>
              <Field
                type="select"
                name="portCategory"
                options={portCategories}
                component={SearchableSelectInput}
                placeholder={portCategoryPlaceHolder}
                onChange={(e) => this.onChangePortCategory(e, ORDER_MNG_IN_SAVE_GOOD_TYPE)}
              ></Field>
            </FormGroup>
          </Col>
        }
        {
          // PhuongHTM : cho đủ 3 trường điểm đi, đến, vỏ đối với cả hàng rút gọn
          // !this.isNull(this.state.goodsType) && this.state.goodsType === 2 &&
          portCategoryIsNotNull ? (
            <Col md={6}>
              <FormGroup>
                <Label for="no">{portIdLabel}</Label>
                <Field
                  type="select"
                  name="PortId"
                  options={this.state.portDeports}
                  component={
                    getValue(this.props.formData.portCategory) === ADDRESS_TYPES.OTHER
                      ? CreatableSelectInput
                      : SearchableSelectInput
                  }
                  onCreateOption={(value) =>
                    this.onCreateOtherAddressType(value, 'PortId', ORDER_MNG_IN_SAVE_GOOD_TYPE)
                  }
                  placeholder={portIdPlaceHolder}
                  // onChange={(e) => this.onChangePort(e)}
                  // validate={[checkValueSelect]}
                ></Field>
              </FormGroup>
            </Col>
          ) : null
        }
      </Row>
    );
  }

  renderIsShippingLine(isDisplaySeaTransport) {
    return (
      isDisplaySeaTransport && (
        <Fragment>
          <Row className="mt-3">
            <Col>
              <FormGroup>
                <Field
                  name="UseSeaTransport"
                  type="checkbox"
                  component={renderCheckboxField}
                  label="Vận tải biển ?"
                  idName="UseSeaTransport"
                  // onChange={() => this.onChangeIsOuterCar()}
                ></Field>
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="SeaRoute">Tuyến vận tải biển</Label>
                <Field
                  type="select"
                  name="SeaRoute"
                  options={this.props.allRouter}
                  component={SearchableSelectInput}
                  placeholder="Chọn tuyến vận chuyển"
                ></Field>
              </FormGroup>
            </Col>
          </Row>
        </Fragment>
      )
    );
  }

  renderYardInfo(isImportConsignment) {
    const { yardCategory, ContainerReturnYard, yardCategoryReturn } =
      this.getFormData();
    const portCategories = [
      ...this.state.portCategories,
      { label: 'Địa chỉ khác', value: ADDRESS_TYPES.OTHER, Id: ADDRESS_TYPES.OTHER }
    ];

    // const yardCategoryLabel = isImportConsignment ? 'Nơi hạ vỏ' : 'Nơi lấy vỏ';
    // const yardCategoryPlaceHolder = `Chọn ${yardCategoryLabel.toLowerCase()}`;

    // const containerYardLabel = isImportConsignment ? 'Điểm hạ vỏ' : 'Điểm lấy vỏ';
    // const containerYardPlaceHolder = `Chọn ${containerYardLabel.toLowerCase()}`;

    const yardCategoryHasData = !isNull(yardCategory);
    const containerReturnYard = !isNull(ContainerReturnYard);
    const isNullyardCategoryReturn = !isNull(yardCategoryReturn);
    return (
      <>
        {!isImportConsignment && (
          <Row form>
            <Col md={yardCategoryHasData ? 6 : 12}>
              <FormGroup>
                <Label for="no">Nơi lấy vỏ</Label>
                <Field
                  type="select"
                  name="yardCategory"
                  options={portCategories}
                  component={SearchableSelectInput}
                  placeholder="Chọn nơi lấy vỏ"
                  onChange={(e) => this.onChangePortCategory(e, ORDER_MNG_IN_CONTAINER_YARD_TYPE, 'ContainerYard')}
                ></Field>
              </FormGroup>
            </Col>
            {yardCategoryHasData ? (
              <Col md={6}>
                <FormGroup>
                  <Label for="no">Điểm lấy vỏ</Label>
                  {/* ChinhHT: bỏ required */}
                  <Field
                    type="select"
                    name="ContainerYard"
                    options={this.state.ContainerYard}
                    component={
                      getValue(this.props.formData.yardCategory) === ADDRESS_TYPES.OTHER
                        ? CreatableSelectInput
                        : SearchableSelectInput
                    }
                    onCreateOption={(value) =>
                      this.onCreateOtherAddressType(value, 'ContainerYard', ORDER_MNG_IN_CONTAINER_YARD_TYPE)
                    }
                    placeholder="Chọn điểm lấy vỏ"
                    // onChange={e => this.onChangePort(e)}
                    // validate={!isNull(this.props.formData.yardCategory) ? [checkValueSelect] : []}
                  ></Field>
                </FormGroup>
              </Col>
            ) : null}
          </Row>
        )}
        {/*hạ vỏ */}
        {isImportConsignment && (
          <Row form>
            <Col md={yardCategoryHasData ? 6 : 12}>
              <FormGroup>
                <Label for="no">Nơi hạ vỏ</Label>
                <Field
                  type="select"
                  name="yardCategoryReturn"
                  options={portCategories}
                  component={SearchableSelectInput}
                  placeholder="Chọn nơi hạ vỏ"
                  onChange={(e) =>
                    this.onChangePortCategory(e, ORDER_MNG_IN_CONTAINER_YARD_TYPE, 'ContainerReturnYard')
                  }
                ></Field>
              </FormGroup>
            </Col>
            {yardCategoryHasData || containerReturnYard || isNullyardCategoryReturn ? (
              <Col md={yardCategoryHasData ? 6 : 12}>
                <FormGroup>
                  <Label for="no">Điểm hạ vỏ</Label>
                  {/* ChinhHT: bỏ required */}
                  {/* {yardCategoryHasData
              && <span className="text-danger"> * </span>} */}
                  <Field
                    type="select"
                    name="ContainerReturnYard"
                    options={this.state.ContainerReturnYard}
                    component={
                      getValue(this.props.formData.yardCategory) === ADDRESS_TYPES.OTHER
                        ? CreatableSelectInput
                        : SearchableSelectInput
                    }
                    onCreateOption={(value) =>
                      this.onCreateOtherAddressType(value, 'ContainerYard', ORDER_MNG_IN_CONTAINER_YARD_TYPE)
                    }
                    placeholder="Chọn điểm hạ vỏ"
                    // onChange={e => this.onChangePort(e)}
                    // validate={!isNull(this.props.formData.yardCategory) ? [checkValueSelect] : []}
                  ></Field>
                </FormGroup>
              </Col>
            ) : null}
          </Row>
        )}
      </>
    );
  }

  renderDestinationInfo(isImportConsignment) {
    const { ConsignmentGoodsType, destinationCategoryId, DestinationId } =
      this.getFormData();
    // const portCategories = [
    //   ...this.state.portCategories,
    //   { label: 'Địa chỉ khác', value: ADDRESS_TYPES.OTHER, Id: ADDRESS_TYPES.OTHER }
    // ];
    const destinationCategoryLabel = isImportConsignment ? 'Nơi giao hàng' : 'Nơi hạ hàng';
    // const destinationCategoryPlaceHolder = `Chọn ${destinationCategoryLabel.toLowerCase()}`;

    const destinationIdLabel = isImportConsignment ? 'Điểm giao hàng' : 'Điểm hạ hàng';
    const destinationIdPlaceHolder = `Chọn ${destinationIdLabel.toLowerCase()}`;

    const destinationCategoryHasData = !isNull(DestinationId);
    return (
      <Row form>
        <Col>
          <FormGroup>
            <Label for="no">{destinationIdLabel}</Label>
            {/* ChinhHT: bỏ required */}
            {/* {destinationCategoryHasData && <span className="text-danger"> * </span>} */}
            <Field
              type="select"
              name="DestinationId"
              options={normalizeToOptions(this.props.allAddresses, 'Address')}
              component={
                getValue(this.props.initialValues.DestinationId) === ADDRESS_TYPES.OTHER
                  ? CreatableSelectInput
                  : SearchableSelectInput
              }
              onCreateOption={(value) =>
                this.onCreateOtherAddressType(value, 'DestinationId', ORDER_MNG_IN_DESTINATION_TYPE)
              }
              placeholder={destinationIdPlaceHolder}
              onChange={(e) => this.onChangePort(e)}
              // validate={!isNull(this.props.formData.destinationCategoryId) ? [checkValueSelect] : []}
            ></Field>
          </FormGroup>
        </Col>
      </Row>
    );
  }

  onChangeGood = (good) => {
    // const goooCategories = this.state.goodRender ?? [];
    // const GoodOptions = normalizeToOptions(goooCategories.reduce((acc, item) => {
    //   return [...acc, ...item.Goods];
    // }, []), 'GoodsName');
    const goodCategoryId = good?.GoodsCategoryId;
    this.props.change('GoodsCategoryId', goodCategoryId);
  };

  checkBillBookingNo = () => {
    const BillBookingNo = this.props.formData.BillBookingNo;
    return httpClient.get(`/Consignment/checkBillBookingNo?BillBookingNo=${BillBookingNo}`).then((res) => {
      if (res?.data?.data === false) {
        this.setState({
          BillBookingWarning: 'Mã này đã tồn tại'
        });
      } else {
        this.setState({
          BillBookingWarning: undefined
        });
      }
    });
  };

  onChangeWidth = (e) => {
    const { Length, Height } = this.props.formData;
    const v = Length * Height * e.target.value;
    this.props.dispatch(change('EditOrderManagementRetail', 'V', normalizeInputToReadableString(v)));
  };

  onChangeLength = (e) => {
    const { Width, Height } = this.props.formData;
    const v = Width * Height * e.target.value;
    this.props.dispatch(change('EditOrderManagementRetail', 'V', normalizeInputToReadableString(v)));
  };

  onChangeHeight = (e) => {
    const { Length, Width } = this.props.formData;
    const v = Length * Width * e.target.value;
    this.props.dispatch(change('EditOrderManagementRetail', 'V', normalizeInputToReadableString(v)));
  };

  setModalVisible = (value, fieldName, defaultValue) => {
    this.setState({
      modalVisible: value,
      fieldNameCreate: fieldName,
      defaultValue
    });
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
                <Field name="CustomerName" type="text" component={renderField} placeholder="Nhập tên khách hàng" />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="PreConsignmentCode">Mã khách hàng</Label>
                <Field name="PreConsignmentCode" type="text" component={renderField} placeholder="Nhập mã khách hàng" />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="Vat">Vat</Label>
                <Field name="Vat" type="number" component={renderField} placeholder="Nhập Vat" />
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
      onSubmitEdit,
      handleSubmit,
      DeclarationFlow = [],
    } = this.props;
    const { CustomerId, ConsignmentGoodsType, Id } = this.getFormData();
    const customerHasBeenInputed = !isNull(CustomerId);
    const consignmentGoodsTypeHasBeenInputed = !isNull(ConsignmentGoodsType);
    const seaTransportDisplayMode = getModeSettings(
      this.props.allSettingInfos,
      GROUP_SETTING_INFOS.Sea_Transport_Display.GroupId,
      GROUP_SETTING_INFOS.Sea_Transport_Display.Name
    );
    const isDisplaySeaTransport = seaTransportDisplayMode === SEA_TRANSPORT_DISPLAY.Enable;
    return (
      <div>
        <OverlayWrapper active={this.state.loading || this.state.isLoadingCreateGoodName}>
          <CreateInfosModal
            modalVisible={this.state.modalVisible}
            setModalVisible={this.setModalVisible}
            onSubmit={(formValue) => this.onCreateCustomerOption(formValue)}
            defaultValue={this.state.defaultValue}
          >
            {this.renderForm()}
          </CreateInfosModal>
          <CardBody>
            <Form onSubmit={this.props.handleSubmit(onSubmitEdit)}>
              {/* tabs */}
              <Nav
                tabs
                style={{
                  position: 'sticky',
                  top: 0,
                  zIndex: 10,
                  background: '#fff',
                  borderBottom: '1px solid #dee2e6',
                  marginBottom: 0,
                }}
              >
                <NavItem>
                  <NavLink
                    className={classnames({ active: this.state.activeTab === '1' })}
                    onClick={() => { this.onChangeTabs('1'); }}
                  >
                    Thông tin chi tiết
                  </NavLink>
                </NavItem>
                <NavItem>
                  <NavLink
                    className={classnames({ active: this.state.activeTab === '2' })}
                    onClick={() => { this.onChangeTabs('2'); }}
                  >
                    Thông tin mở rộng
                  </NavLink>
                </NavItem>
                {isDisplaySeaTransport && (
                  <NavItem>
                    <NavLink
                      style={{ cursor: 'pointer' }}
                      className={classnames({ active: this.state.activeTab === '3' })}
                      onClick={() => { this.onChangeTabs('3'); }}
                    >
                      Vận tải biển
                    </NavLink>
                  </NavItem>
                )}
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
                          onCreateOption={(value) => this.setModalVisible(true, 'CustomerId', value)}
                        ></Field>
                      </FormGroup>
                    </Col>
                    <Col>
                      <Label>
                        Luồng tờ khai
                        <span style={{ color: 'red' }}> *</span>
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
                          Loại lô hàng
                          <span className="text-danger"> * </span>
                        </Label>
                        <Field
                          name="ConsignmentGoodsType"
                          type="select"
                          options={this.props.ConsignmentGoodsTypes}
                          component={SearchableSelectInput}
                          placeholder="Chọn loại lô hàng"
                          validate={[checkValueSelect, required]}
                          onChange={(e) => {
                            const CustomerId = this.props.CustomerId;
                            if (e && CustomerId) {
                              this.updateConsignmentCode(CustomerId, e.Abbr);
                              // this.changeStartEndPoint(CustomerId, e?.value);
                            } else {
                              this.props.dispatch(change('EditOrderManagementRetail', 'ConsignmentCode', null));
                            }
                            this.setState({
                              ConsignmentGoodsTypeId: e?.value,
                              showTruckingType: true
                            });
                          }}
                        />
                      </FormGroup>
                    </Col>
                    {customerHasBeenInputed && consignmentGoodsTypeHasBeenInputed && (
                      <Col>
                        <FormGroup>
                          <Label for="no">
                            Mã lô <span className="text-danger"> * </span>
                          </Label>
                          <Field name="PreConsignmentCode" type="hidden" component={renderField} />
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
                  <Row>
                    <Col>
                      <Col>
                        <FormGroup tag="fieldset" row>
                          <legend className="col-form-label col-sm-4 route-border">
                            Hình thức vận chuyển hàng <span style={{ color: 'red' }}>*</span>
                          </legend>
                          <Col sm={12}>
                            <Row>
                              <Col>
                                <FormGroup>
                                  <Label for="numberOfCar">
                                    Hình thức <span className="text-danger"> * </span>
                                  </Label>
                                  <Field
                                    type="select"
                                    name="TruckingTypeId"
                                    options={(this.props.truckingTypes ?? []).map((e) => {
                                      e.value = e.Id;
                                      e.label = e.TruckingType;
                                      return e;
                                    })}
                                    component={SelectInput}
                                    placeholder="Chọn hình thức vận chuyển hàng"
                                    onChange={(e) => this.onChangeSelectBox(e, SELECT_TYPE.GOODS_TYPES)}
                                    validate={[checkValueSelect]}
                                    isDisable={this.state.isDisableByPaymentStatus}
                                    normalize={(value) => numberOf(value)}
                                  ></Field>
                                </FormGroup>
                              </Col>
                            </Row>
                            {this.props.TruckingTypeId == TRUCKING_TYPE.CONT ? (
                              <FieldArray
                                name="ConsignmentContainer"
                                component={ContCategoryQuantityGroups}
                                containers={this.state.containers}
                                selectedConts={this.props.selectedConts}
                              />
                            ) : null}
                            {this.props.TruckingTypeId == TRUCKING_TYPE.BULK ||
                            this.props.TruckingTypeId == TRUCKING_TYPE.RETAIL ? (
                              <Row form>
                                <Col>
                                  <FormGroup>
                                    <Label for="goodtype">
                                      Trọng lượng (kg) <span className="text-danger">*</span>
                                    </Label>
                                    <Field
                                      type="text"
                                      name="TotalWeight"
                                      component={renderField}
                                      label="Nhập trọng lượng"
                                      validate={[required]}
                                      normalize={(value) => normalizeInputToReadableString(value, false, true)}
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
                                        normalize={(value) => normalizeInputToReadableString(value, false, true)}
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
                                        normalize={(value) => normalizeInputToReadableString(value, false, false)}
                                      />
                                    </FormGroup>
                                  </Col>
                                )}
                                <Col>
                                  <FormGroup>
                                    <Label for="no"> Số lượng xe</Label>
                                    <Field
                                      type="text"
                                      name="VehicleQuantity"
                                      component={renderField}
                                      label="Số lượng xe"
                                      disabled={this.props.TruckingTypeId == TRUCKING_TYPE.BULK}
                                      normalize={(value) => normalizeInputToReadableString(value, false, false)}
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
                                      normalize={(value) => normalizeInputToReadableString(value, false, true)}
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
                                      normalize={(value) => normalizeInputToReadableString(value, false, true)}
                                      onChange={(e) => this.onChangeWidth(e)}
                                    />
                                  </FormGroup>
                                </Col>
                                <Col>
                                  <FormGroup>
                                    <Label for="no">Cao (m)</Label>
                                    <Field
                                      type="number"
                                      name="Height"
                                      component={renderField}
                                      label="Nhập chiều cao kiện"
                                      normalize={(value) => normalizeInputToReadableString(value, false, true)}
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
                                      normalize={(value) => normalizeInputToReadableString(value, false, true)}
                                      disabled
                                    />
                                  </FormGroup>
                                </Col>
                              </Row>
                            )}
                          </Col>
                        </FormGroup>
                      </Col>
                    </Col>
                  </Row>
                  <Row form>
                    <Col md={6}>
                      <FormGroup>
                        {/* change here */}
                        <Label for="no">
                          {
                            [
                              CONSIGNMENT_GOOD_TYPE.INDUSTRIAL_AREA_IMPORT,
                              CONSIGNMENT_GOOD_TYPE.CBU,
                              CONSIGNMENT_GOOD_TYPE.DOMESTIC
                            ].includes(getValue(this.props.formData.ConsignmentGoodsType))
                              ? 'Mã vận đơn'
                              : 'Số booking'
                            // hàng nhập = 4, hàng CBU = 7, hàng xuất = 5,6
                          }
                        </Label>
                        <Field
                          name="BillBookingNo"
                          type="text"
                          component={renderField}
                          label={
                            // hàng nhập = 4, hàng CBU = 7, hàng xuất = 5,6
                            [
                              CONSIGNMENT_GOOD_TYPE.INDUSTRIAL_AREA_IMPORT,
                              CONSIGNMENT_GOOD_TYPE.CBU,
                              CONSIGNMENT_GOOD_TYPE.DOMESTIC
                            ].includes(getValue(this.props.formData.ConsignmentGoodsType))
                              ? 'Nhập mã vận đơn'
                              : 'Nhập số booking'
                          }
                          onBlur={() => this.checkBillBookingNo()}
                          warning={this.state.BillBookingWarning}
                        />
                      </FormGroup>
                    </Col>
                    <Col md={6}>
                      <FormGroup>
                        <Label for="numberOfCar">Tên hàng</Label>
                        <Field
                          type="select"
                          name="GoodId"
                          options={this.state.goodOptions}
                          component={CreatableSelectInput}
                          placeholder="Chọn tên hàng"
                          onChange={this.onChangeGood}
                          onCreateOption={(value) => this.onCreateGoodName(value)}
                        ></Field>
                        <Field name="GoodsCategoryId" component={renderField} type="hidden" />
                      </FormGroup>
                    </Col>
                    {/* <Col md={6}>
                      <FormGroup>
                        <Label for="no">
                          Loại hàng
                          <span className="text-danger"> * </span>
                        </Label>
                        <Field
                          name="GoodsCategoryId"
                          type="select"
                          // doi thanh hang LCL,....
                          options={goodRender}
                          component={SearchableSelectInput}
                          placeholder="Chọn loại hàng"
                          validate={[checkValueSelect, required]}
                          onChange={(e) => this.setState({ goodType: e.value })}
                        />
                      </FormGroup>
                    </Col> */}
                  </Row>

                  {this.renderConsignmentRouteInfo(isDisplaySeaTransport)}

                  {this.props.editType === 'update' ? (
                    <Row form>
                      <Col md={12}>
                        <FormGroup>
                          <Label for="exampleSelect"> Trạng thái lô hàng </Label>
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
                          normalize={(value) => normalizeInputToReadableString(value, false, true)}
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
                          normalize={(value) => normalizeInputToReadableString(value, false, true)}
                        />
                      </FormGroup>
                    </Col>
                    {/* <Col>
                      <FormGroup>
                        <Label for="goodtype"> Giá đền bù hàng rời (VNĐ/kg) </Label>
                        <Field
                          type="text"
                          name="CompensationPrice"
                          component={renderField}
                          label="Nhập giá đền bù hàng rời"
                          normalize={(value) => formatedNumber(value)}
                          validate={[max15]}
                        />
                      </FormGroup>
                    </Col> */}
                  </Row>
                  <Row form>
                    <Col md={6}>
                      <FormGroup>
                        <Label for="goodtype"> Giá đền bù hàng rời (VNĐ/kg) </Label>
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
                    <Col md={6}>
                      <FormGroup>
                        <Label for="goodtype"> VAT (%) </Label>
                        <Field
                          name="Vat"
                          type="text"
                          component={renderField}
                          label="Nhập VAT"
                          validate={[value100]}
                          normalize={(value) => normalizeInputToReadableString(value, false, true)}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row form>
                    <Col md={6}>
                      <FormGroup>
                        <Label for="no">
                          Hãng tàu
                          {/* {this.state.goodsType === 2 ? (
                          <span className="text-danger">*</span>
                        ) : null} */}
                        </Label>
                        <Field
                          type="select"
                          name="ShippingLineId"
                          options={this.state.shippingLines}
                          component={CreatableSelectInput}
                          placeholder="Chọn hãng tàu"
                          isDisable={this.state.isDisableByPaymentStatus}
                          onCreateOption={(value) => this.onCreateShipOption(value)}
                          // validate={this.state.goodsType === 2 ? [required] : []}
                        ></Field>
                      </FormGroup>
                    </Col>
                    <Col md={6}>
                      <FormGroup>
                        <Label for="custom">
                          Tên tàu
                          {/* {this.state.goodsType === 1 ? (
                          <span className="text-danger">*</span>
                        ) : null} */}
                        </Label>
                        <Field
                          type="text"
                          name="VesselNo"
                          component={renderField}
                          label="Nhập tên tàu"
                          // validate={this.state.goodsType === 1 ? [required] : []}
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
                        <Label for="goodsType"> Ngày giờ tàu đến </Label>
                        <Field type="datetime-local" name="DepartureArivalDate" component={renderField} />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row>
                    <Col>
                      <FormGroup>
                        <Label for="IsDeliveryWeightCalculating"> Tính theo ? </Label>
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
                  </Row>
                  <Row form>
                    <Col>
                      <FormGroup>
                        <Label for="ImportBill"> Người làm lệnh </Label>
                        <Field
                          type="select"
                          options={this.props.customerService}
                          name="DispatchPersonnelId"
                          component={SearchableSelectInput}
                          placeholder="Chọn người làm lệnh"
                          label="Người làm lệnh"
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row form>
                    <Col>
                      <FormGroup>
                        <Label for="ImportBill"> Số phiếu nhập </Label>
                        <Field type="text" name="ImportBill" component={renderField} label="Nhập số phiếu nhập" />
                      </FormGroup>
                    </Col>
                    <Col>
                      <FormGroup>
                        <Label for="ExportBill"> Số phiếu xuất </Label>
                        <Field type="text" name="ExportBill" component={renderField} label="Nhập số phiếu xuất" />
                      </FormGroup>
                    </Col>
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
                  </Row>
                  <Row form>
                    <Col>
                      <FormGroup>
                        <Label for="countNote"> Ngày làm tờ khai </Label>
                        <Field type="date" name="CustomsDeclarationDate" component={renderField} />
                      </FormGroup>
                    </Col>
                    <Col>
                      <FormGroup>
                        <Label for="goodsType"> Hạn lấy vỏ </Label>
                        <Field type="date" name="ContainerReturnDeadline" component={renderField} />
                      </FormGroup>
                    </Col>
                    <Col>
                      <FormGroup>
                        <Label for="goodsType"> Ngày cắt máng </Label>
                        <Field type="datetime-local" name="CutOffDate" component={renderField} />
                      </FormGroup>
                    </Col>
                  </Row>
                  <div style={{ border: 'solid 1px #c8ced3' }}>
                    <Row form>
                      <Col>
                        <FormGroup>
                          <Label for="countNote"> Hạn lưu Cont </Label>
                          <Field type="date" name="DemurrageDeadline" component={renderField}></Field>
                        </FormGroup>
                      </Col>
                      <Col>
                        <FormGroup>
                          <Label for="no"> Hạn lưu vỏ </Label>
                          <Field type="date" name="ContainerReturnDeadline" component={renderField}></Field>
                        </FormGroup>
                      </Col>
                      <Col>
                        <FormGroup>
                          <Label for="no"> Hạn lưu bãi </Label>
                          <Field type="date" name="StorageDeadline" component={renderField}></Field>
                        </FormGroup>
                      </Col>
                    </Row>
                  </div>
                  <Row form>
                    <Col>
                      <FormGroup>
                        <Label for="PaymentExpirationDate"> Hạn thanh toán </Label>
                        <Field type="date" name="PaymentExpirationDate" component={renderField} />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row form>
                    <Col md={12}>
                      <FormGroup>
                        <Label for="bill"> Ghi chú </Label>
                        <Field type="textarea" name="Note" label="Nhập ghi chú" component={renderField} />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row form>
                    <Col md={12}>
                      <FormGroup>
                        <Label for="bill"> Ghi chú phát sinh </Label>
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
                {isDisplaySeaTransport && (
                  <TabPane tabId="3">
                    <Row form className="mt-3">
                      <Col md={6}>
                        <FormGroup>
                          <Label for="SeaTransportDate"> Ngày giờ đi </Label>
                          <Field type="datetime-local" name="SeaTransportDate" component={renderField} />
                        </FormGroup>
                      </Col>
                      <Col md={6}>
                        <FormGroup>
                          <Label for="ShipName">Tên tàu</Label>
                          <Field type="text" name="ShipName" component={renderField} label="Nhập vào tên tàu"></Field>
                        </FormGroup>
                      </Col>
                    </Row>
                  </TabPane>
                )}

                {/* footer form */}
                <FormGroup className="submitSection">
                  <Button
                    className="float-right mt-2"
                    color="success"
                    type="submit"
                    disabled={invalid || submitting }
                  >
                    <i className="fa fa-save"> </i>&nbsp; Lưu
                  </Button>
                  {!Id ? (
                    <Button
                      className="float-right mt-2"
                      color="success"
                      // type="submit"
                      disabled={invalid || submitting}
                      onClick={handleSubmit((values) => this.props.onSubmitEdit(values, BTN_SAVE_AND_CONTINUE))}
                    >
                      <i className="fa fa-save"> </i>&nbsp; Lưu và tiếp tục
                    </Button>
                  ) : null}
                  <Button className="float-right mt-2" color="secondary" onClick={() => onCloseModal()}>
                    <i className="fa fa-times"> </i>&nbsp; Đóng
                  </Button>
                </FormGroup>
                {/* end footer form */}
              </TabContent>
            </Form>
          </CardBody>
        </OverlayWrapper>
      </div>
    );
  };
}

function getDestinationCategoryFromDestination(defaultValue, editType) {
  // namtraco: mặc định = cảng =1
  // if (!defaultValue || (Object.keys(defaultValue).length === 0 && defaultValue.constructor === Object)) return 1;
  const destinationCategory = defaultValue?.DestinationCategory ?? null;
  // const destination = defaultValue.Destination;
  // const portCategoryId = defaultValue.PortCategoryId;
  let result = null;
  if (editType === 'update' && !isNullOrEmpty(destinationCategory)) {
    result = destinationCategory.Id;
  } else {
    result = ADDRESS_TYPES.PORT;
  }

  return result;
}

function getYardCategoryFromContYard(defaultValue, fieldName, relatedField) {
  // Namtraco: mặc định nơi hạ vỏ là depot = 2
  if (!defaultValue || (Object.keys(defaultValue).length === 0 && defaultValue.constructor === Object)) return 2;
  const contYardCategory = defaultValue[fieldName];
  // const portCategoryId = defaultValue.PortCategoryId;
  const containeryard = defaultValue[relatedField];
  // let result = ADDRESS_TYPES.DEPOT; // Mac dinh ha vo = depot
  let result = null;
  if (contYardCategory && (contYardCategory.Id || contYardCategory.Id === 0)) {
    result = contYardCategory.Id;
  } else if (containeryard) {
    result = ADDRESS_TYPES.OTHER;
  }

  return result;
}

function getPortCategoryFromPortDepot(defaultValue) {
  // mặc định là cảng = 1
  if (!defaultValue || (Object.keys(defaultValue).length === 0 && defaultValue.constructor === Object)) return 1;
  // const portDepot = defaultValue.PortCategory;
  const portCategory = defaultValue.PortCategory;
  const PortCategoryId = defaultValue.PortCategoryId;
  const portId = defaultValue.PortId;
  // let result = ADDRESS_TYPES.PORT; // Mac dinh lay hang = cang
  let result = null;
  if (!isNull(PortCategoryId)) {
    result = PortCategoryId;
  } else if (portCategory && portCategory.Id) {
    result = portCategory.Id;
  } else if (!isNull(portId)) {
    result = ADDRESS_TYPES.OTHER;
  }
  return result;
}

const selector = formValueSelector('EditOrderManagementRetail');

function getVehicleQuantity(formValues, totalWeight, vehicleWeight) {
  const totalWeightNum = isNullOrEmpty(totalWeight) ? 0 : parseFloat(totalWeight);
  const vehicleWeightNum = isNullOrEmpty(vehicleWeight) ? 0 : parseFloat(vehicleWeight);
  let vehicleQuantity = 0;
  if (!formValues) return vehicleQuantity;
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

function getDestinationId(defaultValue) {
  // hard code cho namtraco = cảng/deport không xác định
  if (isNull(defaultValue) || isNull(defaultValue?.Id)) return 1;
  const result = defaultValue?.Destination?.Id || null;
  return result;
}

const mapStateToProps = (state, props) => {
  const defaultValue = props.defaultValue ?? {};
  let formValues = retrieveFormValues(state, 'EditOrderManagementRetail');
  let totalWeight = numberOf(formValues.TotalWeight);
  let vehicleWeight = numberOf(formValues.VehicleWeight);
  const selectedConts = selector(state, 'ConsignmentContainer');
  const TruckingTypeId = selector(state, 'TruckingTypeId');
  const vehicleQuantity = getVehicleQuantity(formValues, totalWeight, vehicleWeight);
  const ConsignmentGoodsType = selector(state, 'ConsignmentGoodsType');
  const CustomerId = selector(state, 'CustomerId');

  let ConsignmentGoodsTypes =
    state.goodsTypeStore && state.goodsTypeStore.consignmentGoodsType
      ? state.goodsTypeStore.consignmentGoodsType.map((item, i) => {
          return {
            ...item,
            label: item.ConsignmentGoodsType,
            value: item.Id,
            Id: item.Id
          };
        })
      : [];
  const getRouteOptions = (state) => state.routersStore?.allRouter?.data ?? [];
  const customerService = (state) =>
    state?.employeesReducer?.customerService?.map((item) => ({
      value: item.Id,
      label: item.FirstName + ' ' + item.LastName
    }));

  // Đã thay đổi để cấu hình trong db
  // Chỉ cho phép lựa chọn các loại hàng khác trừ hàng xuất và hàng nhập
  // ConsignmentGoodsType = ConsignmentGoodsType.length > 0 ? ConsignmentGoodsType.splice(2) : ConsignmentGoodsType;
  return {
    ...props,
    form: undefined,
    vehicleQuantity: vehicleQuantity,
    goodCategoryID: formValues === undefined || formValues === null ? null : formValues.GoodCategoryID,
    initialValues: {
      ConsignmentContainer: [{}],
      ...defaultValue,
      // PhuongHTM: cảng/deport không xác định, nơi mở tờ khai = Chi cục HQ KCX và KCN
      ContainerYard: defaultValue?.ContainerYard,
      PortId: defaultValue?.PortId,
      ExecutionCustomBranchId: defaultValue?.Id
        ? defaultValue?.ExecutionCustomBranchId
        : 999,
      TruckingTypeId: valueOrDefault(defaultValue?.TruckingTypeId, TRUCKING_TYPE.CONT),
      ConsignmentGoodsType:
        defaultValue?.SysConsignmentGoodsType?.Id ??
        (props.editType === 'create' ? CONSIGNMENT_GOOD_TYPE.DOMESTIC : null),
      portCategory: getPortCategoryFromPortDepot(defaultValue),
      yardCategory: getYardCategoryFromContYard(defaultValue, 'ContYardCategory', 'ContainerYard'),
      yardCategoryReturn: getYardCategoryFromContYard(
        defaultValue,
        'ContReturnYardCategory',
        'ContainerReturnYard'
      ),
      destinationCategoryId: getDestinationCategoryFromDestination(defaultValue, props.editType),
      DestinationId: getDestinationId(defaultValue),

      DemurrageDeadline: formmatDateToYYYYMMDD(defaultValue.DemurrageDeadline),
      ContainerReturnDeadline: formmatDateToYYYYMMDD(defaultValue.ContainerReturnDeadline),
      StorageDeadline: formmatDateToYYYYMMDD(defaultValue.StorageDeadline),
      CustomClearanceDate: formmatDateToYYYYMMDD(defaultValue.CustomClearanceDate),

      QuarantineDate: formmatDateToYYYYMMDD(defaultValue.QuarantineDate),

      QualityCheckDate: formmatDateToYYYYMMDD(defaultValue.QualityCheckDate),

      ReceivingDODate: formmatDateToYYYYMMDD(defaultValue.ReceivingDODate),

      RecievingResultDate: formmatDateToYYYYMMDD(defaultValue.RecievingResultDate),

      CustomsDeclarationDate: formmatDateToYYYYMMDD(defaultValue.CustomsDeclarationDate),
      PaymentExpirationDate: formmatDateToYYYYMMDD(defaultValue.PaymentExpirationDate),
      CutOffDate: initDateTimeStringLocal(defaultValue.CutOffDate),
      CustomsDeclarationNo:
        defaultValue.CustomsDeclarationNo
          ? defaultValue.CustomsDeclarationNo.split(',')
          : [],
      AreaId: defaultValue.AreaId ? defaultValue.AreaId : 1,
      TotalWeight: isNullOrEmpty(defaultValue.TotalWeight ? defaultValue.TotalWeight : null)
        ? 0
        : normalizeInputToReadableString(defaultValue.TotalWeight),
      VehicleWeight: isNullOrEmpty(defaultValue.VehicleWeight ? defaultValue.VehicleWeight : null)
        ? 0
        : normalizeInputToReadableString(defaultValue.VehicleWeight),
      VehicleQuantity: isNullOrEmpty(defaultValue.VehicleQuantity ? defaultValue.VehicleQuantity : null)
        ? 0
        : normalizeInputToReadableString(defaultValue.VehicleQuantity),
      PackageQuantity: isNullOrEmpty(defaultValue.PackageQuantity ? defaultValue.PackageQuantity : null)
        ? 0
        : normalizeInputToReadableString(defaultValue.PackageQuantity),
      Length: isNullOrEmpty(defaultValue.Length ? defaultValue.Length : null)
        ? 0
        : normalizeInputToReadableString(defaultValue.Length),
      Width: isNullOrEmpty(defaultValue.Width ? defaultValue.Width : null)
        ? 1
        : normalizeInputToReadableString(defaultValue.Width),
      Height: isNullOrEmpty(defaultValue.Height ? defaultValue.Height : null)
        ? 1
        : normalizeInputToReadableString(defaultValue.Height),
      CompensationPrice: normalizeInputToReadableString(defaultValue.CompensationPrice),
      AcceptableWastageWeight: normalizeInputToReadableString(defaultValue.AcceptableWastageWeight),
      PreConsignmentCode: formatConsignmentCode(
        defaultValue?.Customer?.PreConsignmentCode ?? null,
        defaultValue?.SysConsignmentGoodsType?.Abbr ?? null
      ),
      IsDeliveryWeightCalculating: defaultValue?.IsDeliveryWeightCalculating ?? false,
      SeaTransportDate: defaultValue?.SeaTransportDate ?? moment().format('YYYY-MM-DDTHH:mm:ss.SSS'),
      SeaRoute: defaultValue?.SeaRouteId ?? null,
      DeclarationFlow: defaultValue?.DeclarationFlow ?? 1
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
    portDepot1: state.portDepotStore.portDepot1, // Yard
    portDepot2: state.portDepotStore.portDepot2, // destination
    destinationData: state.portDepotStore.destinationData,
    selectedConts: selectedConts ?? [{}],
    TruckingTypeId: TruckingTypeId,
    ConsignmentGoodsType: ConsignmentGoodsType,
    ConsignmentGoodsTypes: ConsignmentGoodsTypes,
    CustomerId: CustomerId,
    goods: state.customerStore.goods,
    formData: retrieveFormValues(state, 'EditOrderManagementRetail'),
    areaList: state.orderManagementStore?.areaList?.data ?? [],
    truckingTypes: state.truckingTypeStore?.truckingTypes ?? [],
    productCategory: state.productCategoryStore.productCategory,
    allRouter: reselectGetOptions(getRouteOptions)(state, 'RouteName'),
    customerService: customerService(state) ?? [],
    DeclarationFlow: state.CustomerServiceReducer?.DeclarationFlow ?? [],
    allSettingInfos: state.settingInfoStore?.dataSettings ?? [],
    functions: state.normSettingStore?.functions ?? {}
  };
};

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    getAllGoodCategories: actionGetGoodCategory,
    getAllCustomers: actionGetAllCustomersByType,
    getAllProductCategory: actionGetAllProductCategory,
    getAllCustomBranch: actionGetAllCustomBranch,
    getAllShippingLine: getAll,
    getAllContainers: actionGetAllContainers,
    getStatusInfoOfContNo: actionGetStatusInfoOfContNo,
    getAllPortCategory: actionGetAllPortCategory,
    getConsignmentGoodsTypeById: actionGetConsignmentGoodsTypeById,
    createCustomer,
    getAreas: getAreas,
    getRouteAddessByPortCategory: getRouteAddessByPortCategory,
    createRouteAddress,
    actionGetAllTruckType,
    createShippingLine: actionCreateShippingLine,
    createProductCategory: actionCreateProductCategory,
    actionGetAllRouters: actionGetAllRouters,
    getEmployeesByPosition,
    getAllSettingInfo
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

const isConsignmentChanged = (values) => (value) => {
  const PreConsignmentCode = values?.PreConsignmentCode;
  return value === PreConsignmentCode ? 'Bạn cần thay đổi mã lô này' : undefined;
};

function validate(values) {
  const safeValues = values || {};
  const errors = {};

  validateField(safeValues, 'ConsignmentCode', [isConsignmentChanged(safeValues)], errors);
  validateField(safeValues, 'Note', [hasMaxLength('Note', 1000)], errors);
  validateField(safeValues, 'ExtendNote', [hasMaxLength('ExtendNote', 1000)], errors);
  //   const funcCheckBookingNo = [
  //     CONSIGNMENT_GOOD_TYPE.INDUSTRIAL_AREA_EXPORT,
  //     CONSIGNMENT_GOOD_TYPE.LGE_EXPORT,
  //     CONSIGNMENT_GOOD_TYPE.INDUSTRIAL_AREA_IMPORT
  //   ].includes(getValue(values.ConsignmentGoodsType));

  //   if (funcCheckBookingNo) {
  //     validateField(values, 'BillBookingNo', [requiredValidate('BillBookingNo')], errors);
  //   }
  return errors;
}

function asyncValidate(values, dispatch, props, blurredField) {
  const safeValues = values || {};
  switch (blurredField) {
    case 'ConsignmentCode': {
      const consignmentCode = getValue(safeValues, 'ConsignmentCode');
      return httpClient.get(`/Consignment/getByCode`, { params: { code: consignmentCode } }).then((res) => {
        const consignmentHasExisted = !isNullOrEmpty(res.data.data);
        const isCreateCase = isNull(safeValues.Id);
        if (isCreateCase && consignmentHasExisted) {
          throw Object.assign({
            ConsignmentCode: 'Mã lô này đã tồn tại'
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
  mapDispatchToProps
)(
  reduxForm({
    form: 'EditOrderManagementRetail',
    validate,
    asyncValidate,
    asyncBlurFields: ['ConsignmentCode'],
    enableReinitialize: true,
  })(EditOrderManagementRetail)
);
