import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import ReactTooltip from 'react-tooltip';
import { Button, Card, CardBody, CardHeader, Col, Modal, ModalBody, ModalHeader, Row } from 'reactstrap';
import { CBadge } from '@coreui/react';
import {
  actionGetAllContainers,
  actionGetAllCustomBranch,
  actionGetAllPortCategory,
  actionGetAllProductCategory,
  actionGetAllRouters,
  actionGetAllTruckType,
  actionGetConsignmentGoodsTypeById,
  actionGetStatusInfoOfContNo,
  actionGetUnitTypeByCategory,
  exportExcel,
  setOpenDailyTransportPlanModal
} from 'actions';
import { actionGetGoodCategory } from 'actions/customerAction';
import { getDeclarationFlow } from 'actions/CustomerServiceAction';
import { getDataNormSetting } from 'actions/norm/NormSetting';
import {
  actionCreateOrderManagement,
  actionDeleteOrderManagementByID,
  actionGetOrderManagementInputPerPage,
  actionSearchOrderManagementInputPerPage,
  actionSearchOrderManagementInputPerPageAll,
  actionUpdateOrderManagement,
  resetData
} from 'actions/ordermanagement';
import { actionGetPortDepotsByCustomBranch } from 'actions/portdepot';
import { getRouteAddessByPortCategory } from 'actions/RouteAddressAction';
import { getSettingInfoByGroupId } from 'actions/settingInfo';
import { fetchSetupDialogColumns, resetSetupColumns } from 'actions/setupDialogAction';
import { getAll } from 'actions/shippingLine';
import { Tooltip } from 'antd';
// import export excel
import { convertToNumber } from 'commons/formatedNumber';
import { GetAllDataDowload } from 'commons/GetAllDataDowload';
import { numberOf } from 'commons/MathUtils';
import { makeReselectState, reselectGetOptions } from 'commons/selectorUtils';
import { getValue } from 'commons/SelectUtils';
import {
  checkRedirectDownpaymentTheFirst,
  detectPointsOnRoutes,
  formatConsignmentCode,
  formmatDateToDDMMYYYYY,
  getCustomerAndAbbrName,
  mapAddressNameWithPointType,
  removeSpecialCharacterUrl,
  retrieveFormValues
} from 'commons/utils';
import { fommatCurrency } from 'commons/ValidateEditable';
import {
  BTN_SAVE_AND_CONTINUE,
  GOOD_TYPE,
  IS_DELIVERY_POINT,
  IS_PACKING_POINT,
  IS_PICK_CONTAINER_POINT,
  LOCAL_STORAGE_ITEM_TITLE,
  ORDER_MNG_CONTEXT_MENU,
  ORDER_MNG_IN_COMMON_OTHER_ADDRESSES,
  PAGE_SIZE,
  SCREEN_NAME,
  SHOW_ALERT,
  TIME_SHOW_ALERT_MESS,
  UNIT_TYPE_CATEGORY
} from 'const/common';
import { styleWithCard, styleWithScrollTable } from 'const/styleConstant.js';
import moment from 'moment';
import { HISTORY_TYPE } from 'Pages/History/const';
import { QUOTATION_LIST_NOTIFICATION_TOAST } from 'Pages/Repair/PurchasingAndQuotation/components';
import { change, reset } from 'redux-form';
import Emitter from 'services/emitter';
import { ConditionalWrapper } from 'views/ConditionalWrapper';
import CopyableLabel from 'views/CopyableLabel';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';
import { toastError } from 'views/renderToast';
import { CustomBtn } from 'views/UtitButton/CustomBtn';

import { DETAIL_CLICK } from './const';
import EditOrderManagementInput from './form/edit';
import Search from './form/search';

import './style.css';

const DeletePopConfirm = React.lazy(() => import('../../views/DeletePopConfirm/DeletePopConfirm'));
const ScriptTool = React.lazy(() => import('Pages/ScriptTool.js'));
const CustomAlert = React.lazy(() => import('views/CustomAlert'));
const SetupDialog = React.lazy(() => import('views/SetupDialog'));
const HeaderCardTitleAndZoom = React.lazy(() => import('containers/HeaderCardTitleAndZoom'));

const TITLE_EDIT_FORM = 'Sửa thông tin quản lý lô hàng';
const TITLE_CREATE_FORM = 'Thêm quản lý lô hàng';
const TITLE_SCRIPTTOOL_FORM = 'Tiện ích bổ sung';

const DEFAULT_SEARCH = {
  status: [
    { value: 4, label: 'Đang nhập dữ liệu' },
    { value: 6, label: 'Có thể vận chuyển' }
  ]
};

class OrderManagementInput extends React.Component {
  constructor(props) {
    super(props);
    const payloadSearchOrderInput = localStorage.getItem(LOCAL_STORAGE_ITEM_TITLE.OrderInput);
    const payloadSaved = JSON.parse(payloadSearchOrderInput);
    this.state = {
      isLoading: false,
      openScripTool: false,
      dataSources: [],
      currentPage: payloadSaved?.currentPage ?? 1,
      totalRecord: 1,
      pagination: {
        customizable: true
      },

      searchPayload: {
        value: '',
        startDate: moment(),
        endDate: moment()
      },
      editTitle: '',
      isEdit: false,
      editType: 'create',
      isShowSetupModal: false,
      searchParams: DEFAULT_SEARCH,
      PerPage: null
    };

    // initial table
    this.table = React.createRef();
  }
  mapData(data) {
    return data?.map((item, i) => {
      //   const isRedirectDownpaymentFirst = checkRedirectDownpaymentTheFirst(
      //     item.InstalmentsNumber,
      //     item.PaymentOnBehalfStatusId
      //   );
      return {
        ...item,
        index: i + 1 + (this.state.currentPage - 1) * PAGE_SIZE,
        portExport: item?.PortExport?.Address ?? '',
        customerTxt: getCustomerAndAbbrName(item?.Customer),
        goodsTxt: this.isNull(item.GoodsCategoryInfo) ? '' : item.GoodsCategoryInfo.GoodsCategoryName,
        ConsignmentGoodName: item.Good && item.Good.GoodsName ? item.Good.GoodsName : '',
        shippingLineTxt: item.ShippingLine ? item.ShippingLine.ShippingLine : '',
        portTxt: !item.PortDeport ? this.getOtherAddress(item, 'PortId') : item.PortDeport.Address,
        status:
          item.ConsignmentStatus === undefined || item.ConsignmentStatus === null
            ? ''
            : item.ConsignmentStatus.StatusName,
        PaymentOnBehalfAmount: fommatCurrency(item.PaymentOnBehalfAmount),
        InternalSettlementAmount: fommatCurrency(item.InternalSettlementAmount),
        SettlementAmount: fommatCurrency(item.SettlementAmount),
        ConsignmentGoodsType: this.isNull(item.SysConsignmentGoodsType)
          ? null
          : item.SysConsignmentGoodsType.ConsignmentGoodsType,
        progress: <Tooltip title="Lượng đã bán / Lượng đã điều / Lượng khai báo">{this.renderProgress(item)}</Tooltip>,
        actions: this.renderActions(item),
        TruckingTypeTxt: item.TruckingType ? item.TruckingType.TruckingType : '',
        SupervisionCustomBranch: item.SupervisionCustomBranch ? item.SupervisionCustomBranch.CustomsBranch : '',
        ExecutionCustomBranch: item.ExecutionCustomBranch ? item.ExecutionCustomBranch.CustomsBranch : '',
        destinationTxt: item.Destination ? item.Destination.Address : '',
        containerYardTxt: item.ContYard ? item.ContYard.Address : this.getOtherAddress(item, 'ContainerYard'),
        containerReturnYardTxt: item.ContReturnYard
          ? item.ContReturnYard.Address
          : this.getOtherAddress(item, 'ContainerReturnYard'),
        CustomsDeclarationDate: formmatDateToDDMMYYYYY(item.CustomsDeclarationDate),
        BillBookingDate: formmatDateToDDMMYYYYY(item.BillBookingDate),
        CustomsClearanceDate: formmatDateToDDMMYYYYY(item.CustomClearanceDate),
        QuarantineDate: formmatDateToDDMMYYYYY(item.QuarantineDate),
        QualityCheckDate: formmatDateToDDMMYYYYY(item.QualityCheckDate),
        RecievingResultDate: formmatDateToDDMMYYYYY(item.RecievingResultDate),
        DemurrageDeadline: formmatDateToDDMMYYYYY(item.DemurrageDeadline),
        ContainerReturnDeadline: formmatDateToDDMMYYYYY(item.ContainerReturnDeadline),
        StorageDeadline: formmatDateToDDMMYYYYY(item.StorageDeadline),
        ReceivingDODate: formmatDateToDDMMYYYYY(item.ReceivingDODate),
        ContType: this.getContType(item.ConsignmentContainer),
        Weight: item.TotalWeight,
        WeightPerCar: item.VehicleWeight,
        PackageQuantity: item.PackageQuantity,
        CarNumberByPackage: item.VehicleQuantity,
        Note: item.Note ?? ''
      };
    });
  }

  exportExcel = async () => {
    try {
      this.setState({ disableExcel: true });
      const searchPayload = this.getSearchPayLoad(this.state.searchParams, this.props.searchFormData);
      const resultsAll = await GetAllDataDowload(
        { ...searchPayload, pageSize: PAGE_SIZE },
        this.props?.searchOrderManagementInputPerPageAll
      );
      const aggregations = {
        PaymentOnBehalfAmount: 'sum',
        InternalSettlementAmount: 'sum',
        SettlementAmount: 'sum',
        Weight: 'sum',
        PackageQuantity: 'sum',
        CarNumberByPackage: 'sum',
        ContQuantity: 'sum'
      };
      this.props.exportExcel({
        data: this.mapData(resultsAll),
        displayColumnInfos: this.props.displayColumns,
        sheetName: 'BÁO CÁO LÔ HÀNG KINH DOANH',
        title: `QUẢN LÝ LÔ HÀNG KINH DOANH`,
        seachTime: {
          fromDate: moment(searchPayload.fromDate).format('l'),
          toDate: moment(searchPayload.toDate).format('l')
        },
        companyInfo: this.props.dataItems,
        formulas: aggregations
      });

      // downloadExcelAll(
      //   this.mapData(resultsAll),
      //   `BÁO CÁO LÔ HÀNG KINH DOANH.xlsx`,
      //   'Data',
      //   this.props.displayColumns,
      //   `QUẢN LÝ LÔ HÀNG KINH DOANH`,
      //   this.props.dataItems
      // );
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      this.toastError('Lấy dữ liệu thất bại');
    }
  };

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, QUOTATION_LIST_NOTIFICATION_TOAST);
  };

  saveDataSearch(data) {
    localStorage.setItem(LOCAL_STORAGE_ITEM_TITLE.OrderInput, JSON.stringify(data));
  }

  getSearchPayLoad = (searchParams, searchFormData) => {
    const {
      DateRange: { startDate, endDate }
    } = searchFormData;
    const searchPayload = {
      fromDate: startDate ? startDate.format('YYYY-MM-DD') : '',
      toDate: endDate ? endDate.format('YYYY-MM-DD') : '',
      ConsignmentCode: searchParams.ConsignmentCode || '',
      CustomerName: searchParams.customerTxt || '',
      BillBookingNo: searchParams.BillBookingNo || '',
      ConsignmentGoodsType: searchParams.ConsignmentGoodsType,
      ConsignmentGoodName: searchParams.ConsignmentGoodName,
      CreatedBy: searchParams.CreatedBy,
      CustomsDeclarationNo: searchParams.CustomsDeclarationNo,
      StartingPoint: searchParams.takeDepositeOrGood,
      Destination: searchParams.destinationTxt,
      containerReturnYard: searchParams.containerYardOrGoodTxt,
      Note: searchParams.Note,
      Abbr: searchParams.ContType,
      ShippingLine: searchParams.shippingLineTxt,
      StatusIds: (searchParams?.status ?? []).map((item) => getValue(item)).join(',')

      //   goodTypeId: GOOD_TYPE.INPUT_ODR_MNG
    };
    return searchPayload;
  };

  onSearch = (page, searchParams = this.state.searchParams, searchFormData = this.props.searchFormData) => {
    let currentPage = page ?? this.state.currentPage;
    const searchPayload = this.getSearchPayLoad(searchParams, searchFormData);
    this.saveDataSearch({ currentPage, ...searchPayload });
    this.setState(
      {
        currentPage: currentPage
      },
      () => {
        setTimeout(
          function () {
            if (!searchPayload) {
              this.props.getOrderManagementInputPerPage(currentPage, PAGE_SIZE);
              return;
            }
            this.props.searchOrderManagementInputPerPage(searchPayload, currentPage, PAGE_SIZE).then((res) => {
              this.setState({
                PerPage: res.value.data.pagination.totalPage
              });
            });
          }.bind(this),
          100
        );
      }
    );
  };

  onChangePage = (e) => {
    this.setState(
      {
        currentPage: e
      },
      () => {
        this.onSearch(e);
      }
    );
  };

  isObject(val) {
    if (val === null || val === undefined) {
      return false;
    }
    return typeof val === 'object';
  }

  isNull(val) {
    if (val === null || val === undefined) {
      return true;
    }
    return false;
  }

  getValue(DestinationId) {
    if (!DestinationId) return null;
    if (this.isObject(DestinationId)) {
      return DestinationId.value;
    }
    return DestinationId;
  }

  onSubmitEdit = (values, submitType) => {
    try {
      const payload = { ...values };
      payload.CustomerId = this.isObject(payload.CustomerId)
        ? payload.CustomerId.Id
        : this.isNull(payload.Customer)
        ? payload.CustomerId
        : payload.Customer.Id;

      payload.GoodTypeId = 1;
      payload.ContQuantity =
        payload?.ConsignmentContainer?.reduce((prev, next) => {
          return (prev += Number(next.ContQuantity));
        }, 0) ?? null;

      payload.TruckingTypeId = this.isNull(payload.TruckingTypeId) ? null : parseInt(payload.TruckingTypeId);
      payload.IsContBulk = !!payload.IsContBulk;

      payload.TotalWeight = numberOf(payload.TotalWeight);
      payload.VehicleQuantity = numberOf(payload.VehicleQuantity);
      payload.PackageQuantity = numberOf(payload.PackageQuantity);
      payload.VehicleWeight = numberOf(payload.VehicleWeight);
      payload.Length = numberOf(payload.Length);
      payload.Width = numberOf(payload.Width);
      payload.Height = numberOf(payload.Height);
      payload.PortExportId = getValue(payload.PortExportId);
      payload.DeclarationFlow = getValue(payload.DeclarationFlow);

      payload.PortId = this.isObject(payload.PortId)
        ? payload.PortId.Id
        : this.isNull(payload.PortDeport)
        ? payload.PortId
        : payload.PortDeport.Id;
      payload.ShippingLineId = this.isObject(payload.ShippingLineId)
        ? payload.ShippingLineId.Id
        : this.isNull(payload.ShippingLine)
        ? payload.ShippingLineId
        : payload.ShippingLine.Id;

      payload.GoodId = this.isObject(payload.GoodId) ? payload.GoodId.Id : payload.GoodId;

      payload.ExecutionCustomBranchId = this.isObject(payload.ExecutionCustomBranchId)
        ? payload.ExecutionCustomBranchId.Id
        : this.isNull(payload.ExecutionCustomBranch)
        ? payload.ExecutionCustomBranchId
        : payload.ExecutionCustomBranch.Id;

      payload.SupervisionCustomBranchId = this.isObject(payload.SupervisionCustomBranchId)
        ? payload.SupervisionCustomBranchId.Id
        : this.isNull(payload.SupervisionCustomBranch)
        ? payload.SupervisionCustomBranchId
        : payload.SupervisionCustomBranch.Id;

      payload.UnitId = this.isObject(payload.UnitId)
        ? payload.UnitId.Id
        : this.isNull(payload.Unit)
        ? payload.UnitId
        : payload.Unit.Id;

      payload.ConsignmentGoodsTypeId = this.getValue(payload.ConsignmentGoodsType);

      if (payload.ConsignmentStatusId) payload.ConsignmentStatusId = parseInt(payload.ConsignmentStatusId);

      const ConsignmentContainer = payload.ConsignmentContainer.map((group) => {
        const contCategoryId = this.isObject(group.ContCategoryId) ? group.ContCategoryId.Id : group.ContCategoryId;
        const contQuantity = !isNaN(group.ContQuantity) ? parseInt(group.ContQuantity) : 0;
        const Abbr = this.isObject(group.ContCategoryId) ? group.ContCategoryId.Abbr : group.Abbr;
        const result = {
          ContCategoryId: contCategoryId,
          ContQuantity: contQuantity,
          Abbr: Abbr
        };
        return result;
      });
      payload.ConsignmentContainer = ConsignmentContainer;
      /* 2020/07/13 LyLV Change RouteId to DestimationId START */
      // payload.RouteId = this.isObject(payload.RouteId)
      //   ? payload.RouteId.Id
      //   : this.isNull(payload.Route)
      //   ? payload.RouteId
      //   : payload.Route.Id;
      payload.DestinationId = this.getValue(payload.DestinationId);
      /* 2020/07/13 LyLV Change RouteId to DestimationId END */
      /* 2020/07/14 LyLV Add ContainerYard START */
      payload.ContainerYard = this.getValue(payload.ContainerYard);
      payload.ContainerReturnYard = this.getValue(payload.ContainerReturnYard);
      /* 2020/07/13 LyLV Add ContainerYard END */
      payload.GoodsCategoryId = this.getValue(payload.GoodsCategoryId);
      payload.CustomsDeclarationNo = payload.CustomsDeclarationNo ? payload.CustomsDeclarationNo.join(',') : '';
      payload.WastageRate = this.isNull(payload.WastageRate) ? null : Number(payload.WastageRate);
      payload.CompensationPrice = this.isNull(payload.CompensationPrice) ? null : numberOf(payload.CompensationPrice);
      payload.AcceptableWastageWeight = this.isNull(payload.AcceptableWastageWeight)
        ? null
        : numberOf(payload.AcceptableWastageWeight);
      payload.Vat = payload.Vat ? convertToNumber(payload.Vat) : null;
      payload.ReceivingDODate = payload.ReceivingDODate == '' ? null : payload.ReceivingDODate;
      payload.DemurrageDeadline = payload.DemurrageDeadline == '' ? null : payload.DemurrageDeadline;
      payload.ContainerReturnDeadline = payload.ContainerReturnDeadline == '' ? null : payload.ContainerReturnDeadline;
      payload.StorageDeadline = payload.StorageDeadline == '' ? null : payload.StorageDeadline;
      payload.CustomsDeclarationDate = payload.CustomsDeclarationDate == '' ? null : payload.CustomsDeclarationDate;
      payload.CustomClearanceDate = payload.CustomClearanceDate == '' ? null : payload.CustomClearanceDate;
      payload.QuarantineDate = payload.QuarantineDate == '' ? null : payload.QuarantineDate;
      payload.QualityCheckDate = payload.QualityCheckDate == '' ? null : payload.QualityCheckDate;
      payload.RecievingResultDate = payload.RecievingResultDate == '' ? null : payload.RecievingResultDate;
      payload.IsDeliveryWeightCalculating = getValue(payload.IsDeliveryWeightCalculating);
      payload.BillBookingDate = payload.BillBookingDate == '' ? null : payload.BillBookingDate;
      payload.PortExportId = getValue(payload.PortExportId);
      // call api
      payload.currentPage = this.state.currentPage;
      let actionPromise = null;
      if (this.state.editType === 'create') {
        actionPromise = this.props.createOrderManagement(payload);
      } else {
        actionPromise = this.props.updateOrderManagement(payload);
      }
      actionPromise.then((res) => {
        this.onSearch();
        if (submitType !== BTN_SAVE_AND_CONTINUE) {
          this.setState({
            isEdit: false
          });
        } else {
          this.props.reset('EditOrderManagementInput');
        }
        if (submitType === DETAIL_CLICK) {
          const consignment = res.action.payload.data.data;
          this.props.history.push(
            `/management/order-management-input/detail/${consignment.Id}/${consignment.ConsignmentCode}`
          );
        }
      });
    } catch (err) {
      // console.log('ERR: ', err);
    }
  };

  componentDidMount = () => {
    const payloadSearchOrderInput = localStorage.getItem(LOCAL_STORAGE_ITEM_TITLE.OrderInput);
    const payloadSaved = JSON.parse(payloadSearchOrderInput);
    if (payloadSaved && payloadSaved.fromDate && payloadSaved.toDate) {
      this.props.change('SearchOderManagement', 'DateRange', {
        startDate: moment(payloadSaved.fromDate),
        endDate: moment(payloadSaved.toDate)
      });
      this.props.change('SearchOderManagement', 'value', payloadSaved?.value ?? '');
    }
    // this.props.getSettingInfoByGroupId(2);
    this.props.getSetupDialogColumns(SCREEN_NAME.ORDER_MANAGEMENT_INPUT.key).then((res) => {
      this.onSearch(1);
      this.props.getRouteAddessByPortCategory('');
      // lấy thông tin địa chỉ khác
      this.props.getPortDepotsByCustomBranch(5, ORDER_MNG_IN_COMMON_OTHER_ADDRESSES);
      // lấy thông tin loại hàng
      this.props.getAllGoodCategories();
      this.props.getDeclarationFlow();
      //lấy thông tin trạng thái
      this.props.getStatusInfoOfContNo();
    });

    this.props.getDataNormSetting();
    this.props.getAllGoodCategories();
    this.props.getAllRouters();
    this.props.getAllProductCategory();
    this.props.getAllPortCategory();
    this.props.getAllCustomBranch();
    this.props.getAllShippingLine();
    this.props.getAllContainers();
    this.props.getUnitTypeByCategory(UNIT_TYPE_CATEGORY.WEIGHT_UNIT);
    this.props.getConsignmentGoodsTypeById(GOOD_TYPE.INPUT_ODR_MNG);
    this.props.actionGetAllTruckType();
    // this.props.getRouteAddessByPortCategory('');

    // listen show alert
    Emitter.on(SHOW_ALERT, (payload) => {
      this.setState({
        ...payload
        // isAlert: payload.typeMessage === 'success' ? false : true
      });
      // refresh state to default after show alert:)
      setTimeout(() => {
        this.setState({
          isAlert: false
        });
      }, TIME_SHOW_ALERT_MESS);
    });
  };

  componentDidUpdate() {
    ReactTooltip.rebuild();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isInputEmpty = nextProps.pritateState.input !== undefined ? false : true;

    let newIsLoading = nextProps.pritateState !== undefined ? nextProps.pritateState.isLoadingGetList : false;

    let dataSources = isInputEmpty ? [] : nextProps.pritateState.input.data;
    let totalRecord = isInputEmpty
      ? 0
      : this.isNull(nextProps.pritateState.input.pagination)
      ? 0
      : nextProps.pritateState.input.pagination === undefined
      ? 0
      : nextProps.pritateState.input.pagination.totalRecord || 0;
    let currentPage = isInputEmpty
      ? 0
      : nextProps.pritateState.input.pagination === undefined
      ? 0
      : nextProps.pritateState.input.pagination.pageNo || 0;
    let pagination = {
      customizable: true
    };

    if (totalRecord > PAGE_SIZE) {
      pagination = {
        total: totalRecord,
        current: currentPage,
        onChange: (e) => this.onChangePage(e)
      };
    }

    // console.log("dataSources===================", dataSources)

    // // update state
    this.setState({
      isLoading: newIsLoading,
      dataSources: dataSources,
      currentPage: currentPage,
      totalRecord: totalRecord,
      pagination: pagination
    });
  }

  componentWillUnmount() {
    this.props.resetData();
    // this.props.resetSetupColumns();
  }

  onClickLinkRedirect = (name, value) => {
    localStorage.setItem(name, value);
  };

  onClickDelete = (item) => {
    let msg = null;
    // check by status of consignments
    switch (item.ConsignmentStatusId) {
      case 7:
        msg = 'Không xóa được lô hàng đã vận chuyển';
        break;
      case 8:
        msg = 'Không xóa được lô hàng đã quyết toán';
        break;
      default:
        break;
    }

    // check by status of payments
    switch (item.PaymentOnBehalfStatusId) {
      case 3:
        msg = 'Không xóa được lô hàng đã tạm ứng';
        break;
      default:
        break;
    }

    if (msg !== null) {
      this.setState({
        isAlert: true,
        message: msg,
        typeMessage: 'error'
      });
      setTimeout(() => {
        this.setState({
          isAlert: false
        });
      }, 2000);
      return;
    }

    let id = item.Id;
    let currentPage =
      this.state.dataSources.length > 1
        ? this.state.currentPage
        : this.state.currentPage === 1
        ? this.state.currentPage
        : this.state.currentPage - 1;
    let pagination = { ...this.state.pagination };
    pagination.current = currentPage;
    this.setState({
      pagination: pagination,
      currentPage: currentPage
    });
    this.props.deleteOrderManagement(id, currentPage).then((res) => {
      this.onSearch();
    });
  };

  onClickEdit = (item) => {
    if (item.ConsignmentStatusId === 8) {
      this.setState({
        isAlert: true,
        message: 'Không cập nhật được lô hàng đã quyết toán',
        typeMessage: 'error'
      });
      setTimeout(() => {
        this.setState({
          isAlert: false
        });
      }, 2000);
      return;
    }

    const itemWithConsignmentContainerInfo = item;
    if (item.ConsignmentContainer.length === 0) {
      itemWithConsignmentContainerInfo.ConsignmentContainer.push({});
    }

    this.setState({
      editTitle: TITLE_EDIT_FORM,
      isEdit: true,
      editType: 'update',
      modalUD: itemWithConsignmentContainerInfo
    });
  };

  onClickAdd = () => {
    this.setState({
      editTitle: TITLE_CREATE_FORM,
      isEdit: true,
      editType: 'create',
      modalUD: {}
    });
  };

  onClickCloseEditModal = () => {
    this.setState({
      isEdit: false
    });
  };

  onClickDetail = (item) => {
    let urlLink = `/management/order-management-input/detail/${item.Id}/${removeSpecialCharacterUrl(
      item.ConsignmentCode
    )}`;
    this.props.history.push(urlLink);
  };

  onClickCopy = (item) => {
    const data = {
      ...item,
      ConsignmentCode: formatConsignmentCode(
        item?.Customer?.PreConsignmentCode ?? null,
        item?.SysConsignmentGoodsType?.Abbr ?? null
      )
    };
    delete data.Id;
    this.setState({
      editTitle: TITLE_CREATE_FORM,
      isEdit: true,
      editType: 'create',
      modalUD: data
    });
  };

  linkToDailyTransportPlan(item) {
    window.open('/management/daily-transport-plan-management');
    const LinkConsignment = {
      ...item,
      ConsignmentContainerCategory: item.ConsignmentContainer
    };
    localStorage.setItem('LinkConsignment', JSON.stringify(LinkConsignment));
    // this.props.setOpenDailyTransportPlanModal({ LinkConsignment });
  }

  openTabHistory(item) {
    const ConsignmentCode = item?.ConsignmentCode.replaceAll('/', '|');
    window.open(`/history/${HISTORY_TYPE.ORDER_MANAGEMENT}/${item?.Id}/${ConsignmentCode}`);
  }

  renderActions = (item) => {
    let url = `/management/order-management-input/detail/${item.Id}/${removeSpecialCharacterUrl(item.ConsignmentCode)}`;
    return (
      <Fragment>
        <Tooltip title="Chi tiết">
          <Link to={url}>
            <Button className="button-action mr-1" onClick={() => this.onClickDetail(item)} color="primary">
              {' '}
              <i className="fa fa-info-circle" aria-hidden="true"></i>{' '}
            </Button>
          </Link>
        </Tooltip>
        <Tooltip title="Cập nhật">
          <Button className="button-action mr-1" onClick={() => this.onClickEdit(item)} color="warning">
            {' '}
            <i className="fa fa-edit" aria-hidden="true"></i>{' '}
          </Button>
        </Tooltip>
        <Tooltip title="Tạo KHVC">
          <Button
            onClick={() => {
              this.linkToDailyTransportPlan(item);
            }}
            className="button-action mr-1"
            color="info"
          >
            <i className="fa fa-link"></i>
          </Button>
        </Tooltip>
        <Tooltip title="Xem lịch sử chỉnh sửa">
          <Button onClick={() => this.openTabHistory(item)} className="button-action mr-1" color="secondary">
            <i className="fa fa-history" aria-hidden="true" />
          </Button>
        </Tooltip>

        <DeletePopConfirm
          onOk={() => this.onClickDelete(item)}
          onCancel={() => {}}
          button={{
            color: 'danger'
          }}
          confirmTitle={'Thông báo'}
          okText={'Xóa'}
          cancelText={'Hủy'}
          okIcon={'fa fa-check'}
          cancelIcon={'fa fa-times'}
          className="button-action"
        />
      </Fragment>
    );
  };

  renderAlert() {
    return (
      <Fragment>
        {this.state.isAlert ? <CustomAlert type={this.state.typeMessage} message={this.state.message} /> : null}
      </Fragment>
    );
  }

  // get address for cảng,nơi lưu giữ vỏ,... nếu dữ liệu chỉ trả về id
  getOtherAddress(item, attribute) {
    const allAddresses = this.props.allAddresses;
    const address = allAddresses?.find?.((e) => e.Id === item[attribute]);
    let result = address?.PortDepotName;
    return result;
  }

  getContType = (conts) => {
    if (!conts || conts.length === 0) return '';
    return conts.map((item) => item.Abbr).join(',');
  };

  handleClickContextMenu = (event, action) => {
    const {
      type,
      payload: { recordId, index }
    } = action;
    // console.log('handleClickContextMenu', action, type);

    const record = this.state.dataSources.find((item) => item.Id === recordId);
    if (type === ORDER_MNG_CONTEXT_MENU.EDIT) {
      this.onClickEdit(record);
    } else if (type === ORDER_MNG_CONTEXT_MENU.DELETE) {
      let isAgreed = window.confirm('Bạn có chắc muốn xóa dòng này không?');
      if (isAgreed) {
        this.onClickDelete(record);
      }
    } else if (type === ORDER_MNG_CONTEXT_MENU.DETAIL) {
      this.onClickDetail(record);
    } else if (type === ORDER_MNG_CONTEXT_MENU.COPY) {
      this.onClickCopy(record);
    }
  };

  setSearchParams = (searchParams) => {
    const searchData = { ...this.state.searchParams, ...searchParams };
    this.setState({ searchParams: searchData });
    const pageNo = 1;

    this.onSearch(pageNo, searchData);
  };

  renderTableContent() {
    const pagination = this.props.pritateState.input.pagination;
    const pageNo = pagination?.pageNo ?? 0;
    return (
      <Fragment>
        <CustomizeTable
          hover
          bordered
          striped
          responsive
          columnsFixed={2}
          loading={this.state.isLoading}
          ref={this.table}
          dataSource={this.state.dataSources.map((item, i) => {
            const isRedirectDownpaymentFirst = checkRedirectDownpaymentTheFirst(
              item.InstalmentsNumber,
              item.PaymentOnBehalfStatusId
            );
            const pathListDownpayment = `/management/order-management-input/accounting/down-payment-order-list/${item?.Id}/${item?.ConsignmentCode}`;
            const pathDownpaymentTheFirst = `/management/order-management-input/accounting/down-payment-order/${item?.Id}/${item?.ConsignmentCode}/first/0`;
            const pointDetected = detectPointsOnRoutes(item?.DefaultRoute, {
              consignmentGoodTypeId: item?.ConsignmentGoodsTypeId
            });

            return {
              ...item,
              index: i + 1 + (this.state.currentPage - 1) * PAGE_SIZE,
              portExport: item?.PortExport?.Address ?? '',
              ModifiedDate: moment(item.ModifiedDate).format('DD-MM-YYYY'),
              CreateDate: moment(item.CreatedDate).format('DD-MM-YYYY'),
              customerTxt: getCustomerAndAbbrName(item?.Customer),
              goodsTxt: this.isNull(item.GoodsCategoryInfo) ? '' : item.GoodsCategoryInfo.GoodsCategoryName,
              ConsignmentGoodName: item.Good && item.Good.GoodsName ? item.Good.GoodsName : '',
              shippingLineTxt: item.ShippingLine ? item.ShippingLine.ShippingLine : '',
              status:
                item.ConsignmentStatus === undefined || item.ConsignmentStatus === null ? null : (
                  <Fragment>
                    <h5>
                      <CBadge color="warning" className="mfs-auto rounded-pill">
                        {item.ConsignmentStatus === undefined || item.ConsignmentStatus === null
                          ? ''
                          : item.ConsignmentStatus.StatusName}
                      </CBadge>
                    </h5>
                    {/* <Button color="warning" disabled>
                      {item.ConsignmentStatus === undefined ||
                      item.ConsignmentStatus === null
                        ? ""
                        : item.ConsignmentStatus.StatusName}
                    </Button> */}
                  </Fragment>
                ),
              PaymentOnBehalfAmount: (
                <Fragment>
                  <Tooltip title="👉 Click để quản lý tạm ứng , làm hàng">
                    <Link
                      className="link"
                      onClick={(e) => this.onClickLinkRedirect('statusPaymentBehaft', item.PaymentOnBehalfStatusId)}
                      to={isRedirectDownpaymentFirst === true ? pathDownpaymentTheFirst : pathListDownpayment}
                    >
                      {fommatCurrency(item.PaymentOnBehalfAmount)}
                    </Link>
                  </Tooltip>
                </Fragment>
              ),
              InternalSettlementAmount: (
                <Fragment>
                  <Tooltip title="👉 Click để quản lý quyết toán nội bộ">
                    <Link
                      className="link"
                      onClick={(e) =>
                        this.onClickLinkRedirect('statusSettlementOrder', item.InternalSettlementStatusId)
                      }
                      to={`/management/order-management-input/accounting/settlement-of-order/${
                        item.Id
                      }/${removeSpecialCharacterUrl(item.ConsignmentCode)}`}
                    >
                      {fommatCurrency(item.InternalSettlementAmount)}
                    </Link>
                  </Tooltip>
                </Fragment>
              ),
              SettlementAmount: (
                <Fragment>
                  <Tooltip title="👉 Click để quản lý quyết toán KH">
                    <Link
                      className="link"
                      onClick={(e) => this.onClickLinkRedirect('statusSettlementCustomer', item.SettlementStatusId)}
                      to={`/management/order-management-input/accounting/settlement-customer/${
                        item.Id
                      }/${removeSpecialCharacterUrl(item.ConsignmentCode)}`}
                    >
                      {fommatCurrency(item.SettlementAmount)}
                    </Link>
                  </Tooltip>
                </Fragment>
              ),
              ConsignmentGoodsType: this.isNull(item.SysConsignmentGoodsType)
                ? null
                : item.SysConsignmentGoodsType.ConsignmentGoodsType,
              progress: (
                <Tooltip title="Lượng đã bán / Lượng đã điều / Lượng khai báo">{this.renderProgress(item)}</Tooltip>
              ),
              actions: this.renderActions(item),
              TruckingTypeTxt: item.TruckingType ? item.TruckingType.TruckingType : '',
              SupervisionCustomBranch: item.SupervisionCustomBranch ? item.SupervisionCustomBranch.CustomsBranch : '',
              ExecutionCustomBranch: item.ExecutionCustomBranch ? item.ExecutionCustomBranch.CustomsBranch : '',
              CustomsDeclarationDate: formmatDateToDDMMYYYYY(item.CustomsDeclarationDate),
              BillBookingDate: formmatDateToDDMMYYYYY(item.BillBookingDate),
              takeDepositeOrGood: mapAddressNameWithPointType(pointDetected, IS_PACKING_POINT),
              destinationTxt: mapAddressNameWithPointType(pointDetected, IS_DELIVERY_POINT),
              containerYardOrGoodTxt: mapAddressNameWithPointType(pointDetected, IS_PICK_CONTAINER_POINT),
              CustomsClearanceDate: formmatDateToDDMMYYYYY(item.CustomClearanceDate),
              QuarantineDate: formmatDateToDDMMYYYYY(item.QuarantineDate),
              QualityCheckDate: formmatDateToDDMMYYYYY(item.QualityCheckDate),
              RecievingResultDate: formmatDateToDDMMYYYYY(item.RecievingResultDate),
              DemurrageDeadline: formmatDateToDDMMYYYYY(item.DemurrageDeadline),
              ContainerReturnDeadline: formmatDateToDDMMYYYYY(item.ContainerReturnDeadline),
              StorageDeadline: formmatDateToDDMMYYYYY(item.StorageDeadline),
              ReceivingDODate: formmatDateToDDMMYYYYY(item.ReceivingDODate),
              ContType: this.getContType(item.ConsignmentContainer),
              Weight: item.TotalWeight,
              WeightPerCar: item.VehicleWeight,
              PackageQuantity: item.PackageQuantity,
              CarNumberByPackage: item.VehicleQuantity,
              ConsignmentCode: <CopyableLabel>{item?.ConsignmentCode}</CopyableLabel>,
              Note: (
                <ConditionalWrapper
                  condition={(item.Note?.length ?? null) > 50}
                  wrapper={(children) => (
                    <Fragment>
                      <ReactTooltip place="top" id={`${item.Id}-Note`} />
                      <p data-tip={children} data-for={`${item.Id}-Note`}>
                        {item.Note?.slice(0, 50) ?? null}...
                      </p>
                    </Fragment>
                  )}
                >
                  {item.Note ?? ''}
                </ConditionalWrapper>
              )
            };
          })}
          pageSize={PAGE_SIZE}
          column={this.props.displayColumns}
          className={styleWithScrollTable('max-content-carmanage')}
          pagination={{
            // customizable: this.state.isLoading || pagination?.totalPage <= 1,
            customizable: true,
            // onChange: (pageNo) => this.onChangePage(pageNo),
            total: pagination?.totalRecord ?? 0,
            current: pageNo
          }}
          allowSelection
          contextMenuProps={{
            showContextMenu: true,
            contextMenus: [
              {
                icon: 'fa fa-info-circle',
                color: 'info',
                text: 'Chi tiết'
              },
              {
                icon: 'fa fa-edit',
                color: 'warning',
                text: 'Sửa'
              },
              {
                icon: 'fa fa-trash',
                color: 'danger',
                text: 'Xóa'
              },
              {
                icon: 'fa fa-copy',
                color: 'success',
                text: 'Nhân bản'
              }
            ],
            handleClick: this.handleClickContextMenu
          }}
          filterBy={{
            ConsignmentCode: 'input',
            BillBookingNo: 'input',
            customerTxt: 'input',
            ConsignmentGoodsType: 'input',
            ConsignmentGoodName: 'input',
            CreatedBy: 'input',
            CustomsDeclarationNo: 'input',
            takeDepositeOrGood: 'input',
            destinationTxt: 'input',
            containerYardOrGoodTxt: 'input',
            Note: 'input',
            ContType: 'input',
            shippingLineTxt: 'input',
            actions: 'buttonDelete',
            status: {
              options: this.props.statusInfoContNo.map((item) => ({ label: item.StatusName, value: item.Id })),
              isNotMulti: false
            },
            // goodsTxt: { options: this.props.goods, isNotMulti: true },
            onSearch: this.setSearchParams
          }}
          defaultSearch={this.state.searchParams}
          // searchByFilter={true}
          summaryBy={{
            label: 'Tổng',
            aggregations: [
              'PaymentOnBehalfAmount',
              'InternalSettlementAmount',
              'SettlementAmount',
              'Weight',
              'PackageQuantity',
              'CarNumberByPackage',
              'ContQuantity'
            ].map((field) => ({
              index: field,
              func: 'sum'
            }))
          }}
        />
      </Fragment>
    );
  }

  renderProgress(item) {
    const { TruckingCount, ContQuantity, VehicleQuantity, ContSolds } = item;
    const progress = (ContSolds || 0) + '/' + (TruckingCount || 0) + '/' + (ContQuantity || VehicleQuantity || 0);
    return progress;
  }

  renderEditModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isEdit}
                toggle={() => this.onClickCloseEditModal()}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseEditModal()}>{this.state.editTitle}</ModalHeader>
                <ModalBody>
                  <EditOrderManagementInput
                    dataItems={this.props.dataItems}
                    editType={this.state.editType}
                    defaultValue={this.state.modalUD}
                    onSubmitEdit={this.onSubmitEdit}
                    onCloseModal={this.onClickCloseEditModal}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderScriptToolModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.openScripTool}
                toggle={() => this.onClickCloseScriptTool()}
                className={'modal-primary modal-xl ' + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseScriptTool()}>{this.state.editTitle}</ModalHeader>
                <ModalBody>
                  <ScriptTool onSearchOrdermanagermantInput={this.onSearch} />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  onClickOpenScriptTool() {
    this.setState({
      editTitle: TITLE_SCRIPTTOOL_FORM,
      openScripTool: true
    });
  }

  onClickCloseScriptTool() {
    this.setState({
      editTitle: TITLE_SCRIPTTOOL_FORM,
      openScripTool: false
    });
    this.props.getSetupDialogColumns(SCREEN_NAME.ORDER_MANAGEMENT_INPUT.key);
  }

  renderCarHeader() {
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <HeaderCardTitleAndZoom title="Lô hàng kinh doanh" />
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: 'right' }}>
              <Link to={{ pathname: '/management/extends-function', query: { activeTab: '2' } }} target="_blank">
                <Button
                  color="secondary"
                  //onClick={() => this.onClickOpenScriptTool()}
                >
                  <i className="fa fa-plus" /> Tiện ích bổ sung
                </Button>
              </Link>
              <CustomBtn
                icon={'fa fa-file-excel'}
                name={'Excel'}
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExcel();
                }}
              />
              <Button color="secondary" className="btn" onClick={this.onClickSetup}>
                <i className="fa fa-cog" aria-hidden="true"></i> Cài đặt
              </Button>
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  // setup
  onClickSetup = () => {
    this.setState({
      isShowSetupModal: true
    });
  };

  handleCloseSetupModal = () => {
    this.setState({
      isShowSetupModal: false
    });
  };

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={SCREEN_NAME.ORDER_MANAGEMENT_INPUT.key}
          handleCloseModal={this.handleCloseSetupModal}
        />
      </div>
    );
  }
  // end setup

  render() {
    return (
      <div>
        {this.renderAlert()}
        <Row>
          <Col xl={12}>
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderCarHeader()}</CardHeader>
              <CardBody>
                <Search
                  onClickAdd={this.onClickAdd}
                  onSearch={this.onSearch}
                  IsAdd={true}
                  placeholder="Nhập mã lô, tên khách hàng, số booking/ vận đơn"
                  pagination={this.props?.pritateState?.input?.pagination}
                  onChangePage={this.onChangePage}
                />
                {this.renderTableContent()}
              </CardBody>
            </Card>
          </Col>
        </Row>
        {this.renderSetupDialog()}
        {this.renderEditModal()}
        {this.renderScriptToolModal()}
      </div>
    );
  }
}
const mapColumns = (state, props) => {
  return state.setupDialogStore?.displayColumns.map((column) => {
    const styledColumn = column;
    if (column.index === 'status') {
      styledColumn.bodyClassName = 'text-center';
    }
    return styledColumn;
  });
};

const getGoodOptions = (state) => state.customerStore.goods.data;

const mapStateToProps = (state) => {
  const searchFormData = retrieveFormValues(state, 'SearchOderManagement');

  return {
    ...state,
    dataItems: state.settingInfoStore.dataItems,
    pritateState: state.orderManagementStore,
    portDeportState: state.portDepotStore.otherAddresses,
    statusInfoContNo: state.statusInfoStore?.statusInfoContNo?.data,
    allAddresses: state.addressStore.allAddresses,
    displayColumns: makeReselectState(mapColumns)(state),
    searchFormData,
    goods: reselectGetOptions(getGoodOptions)(state, 'GoodsCategoryName')
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllGoodCategories: () => dispatch(actionGetGoodCategory()),
    getAllRouters: () => dispatch(actionGetAllRouters()),
    getAllProductCategory: () => dispatch(actionGetAllProductCategory()),
    getAllPortCategory: () => dispatch(actionGetAllPortCategory()),
    getAllCustomBranch: () => dispatch(actionGetAllCustomBranch()),
    getAllShippingLine: () => dispatch(getAll()),
    getAllContainers: () => dispatch(actionGetAllContainers()),
    getUnitTypeByCategory: (params) => dispatch(actionGetUnitTypeByCategory(params)),
    getConsignmentGoodsTypeById: (params) => dispatch(actionGetConsignmentGoodsTypeById(params)),
    actionGetAllTruckType: () => dispatch(actionGetAllTruckType()),

    deleteOrderManagement: (id, currentPage) => dispatch(actionDeleteOrderManagementByID(id, currentPage)),
    updateOrderManagement: (payload) => dispatch(actionUpdateOrderManagement(payload)),
    getDeclarationFlow: (payload) => dispatch(getDeclarationFlow(payload)),
    createOrderManagement: (payload) => dispatch(actionCreateOrderManagement(payload)),
    getRouteAddessByPortCategory: getRouteAddessByPortCategory,

    getOrderManagementInputPerPage: (pageNo, pageSize) =>
      dispatch(actionGetOrderManagementInputPerPage(pageNo, pageSize)),
    exportExcel: (data) => dispatch(exportExcel(data)),
    searchOrderManagementInputPerPage: (payload, pageNo, pageSize) =>
      dispatch(actionSearchOrderManagementInputPerPage(payload, pageNo, pageSize)),

    searchOrderManagementInputPerPageAll: (payload, pageNo, pageSize) =>
      dispatch(actionSearchOrderManagementInputPerPageAll(payload, pageNo, pageSize)),

    getSetupDialogColumns: (screenName) => dispatch(fetchSetupDialogColumns(screenName)),
    getSettingInfoByGroupId: (groupId) => dispatch(getSettingInfoByGroupId(groupId)),
    getPortDepotsByCustomBranch: (id, type) => dispatch(actionGetPortDepotsByCustomBranch(id, type)),
    resetData: () => dispatch(resetData()),
    change: (...payload) => dispatch(change(...payload)),
    getDataNormSetting: () => dispatch(getDataNormSetting()),
    reset: (formName) => dispatch(reset(formName)),
    getStatusInfoOfContNo: () => dispatch(actionGetStatusInfoOfContNo()),
    resetSetupColumns: () => dispatch(resetSetupColumns()),
    setOpenDailyTransportPlanModal: (payload) => dispatch(setOpenDailyTransportPlanModal(payload))
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(OrderManagementInput);
