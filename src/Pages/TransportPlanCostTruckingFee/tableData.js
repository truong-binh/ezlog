import React, { useEffect } from 'react';
import { connect, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { Button } from 'reactstrap';
import { actionGetAllContainers } from 'actions/container';
import { updateCompanyPaidWeightLoss } from 'actions/driverSalaryInfo';
import { fetchSetting } from 'actions/FieldSettingAction';
import { fetchSetupDialogColumns } from 'actions/setupDialogAction';
import { actionGetStatusInfoOfDriverPlan, getReceiveStatus } from 'actions/statusinfo';
import { actionGetTruckingFeePerPage, actionUpdateTruckingFee, updateDataTable } from 'actions/truckingfee';
import { Tooltip } from 'antd';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { reselectGetOptions } from 'commons/selectorUtils';
import {
  debounce,
  detectPointsOnRoutes,
  formatDateToDDMMYYHHmm,
  formmatDateToDDMMYYYYY,
  getModeSettings,
  isNull,
  mapAddressNameWithPointType
} from 'commons/utils';
import { fommatCurrency } from 'commons/ValidateEditable';
import {
  BACKGROUND_DISABLE_ACTIONS,
  DRIVER_PLAN_HIGHLIGHT_COLORS,
  GROUP_SETTING_INFOS,
  IS_DELIVERY_POINT,
  IS_PACKING_POINT,
  IS_PICK_CONTAINER_POINT,
  IS_PRIMARY_COMPANY,
  LOCK_EDITABLE_TRANSPORT_PLAN_COST,
  SHOW_ROUTES_IN_TRANSPORT_FEE,
  TIME_SHOW_ALERT_MESS
} from 'const/common';
import { styleWithScrollTable } from 'const/styleConstant';
import { intersectionBy } from 'lodash';
import moment from 'moment';
import { HISTORY_TYPE } from 'Pages/History/const';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import { default as InputTableCustom } from 'views/ContentEdit/InputTable';
import CustomizeTable from 'views/CustomizeTable/CustomizeTableCost';

import InputTable from './Form/ContentEdit';
import DateFormTable from './Form/DateFormTable';
import SelectInputTable from './Form/Select';
import SelectStatus from './Form/SelectStatus';
import { getRoutesHasFee } from './Form/utils';
import {
  getAddress,
  getContCategory,
  getContSerialNo,
  getCustomerName,
  getDepartureDate,
  getDistance,
  getGoodsCategory,
  getIndex,
  getItemDetail,
  getItemDetailTravelAllowance,
  getItemFeeDetail,
  getItemFomatCurrency,
  getListAddingFee,
  getOverTimeFee,
  getStandardOil,
  getTotalArr,
  getTotalArrNotRelocate,
  getTotalArrRelocate,
  getTractorTrailer,
  getTransportCompany,
  getTruckingFee,
  getTruckingType,
  renderDeliveryWeightCalculating
} from './utils';
import { HistoryOutlined, LockOutlined, ReloadOutlined, RollbackOutlined, UnlockOutlined } from '@ant-design/icons';

import './style.css';

const aggregations = [
  'StandardOilTotal',
  'TravelAllowanceFeeTotal',
  'RentedTruckingFeeTotal',
  'TruckingFeeTotal',
  'TruckingFeeContractTotal',
  'ScaledOverallReceiveWeight',
  'ScaledOverallDeliveryWeight',
  'NetWeight',
  'ReceiveWeight',
  'DeliveryWeight',
  'CostIncurred',
  // 'OverTimePrice',
  'OverTime',
  'CostIncurred',
  'OverTimeFee',
  'Distance',
  // 'RentedBulkUnitPrice',
  'RentedTruckingFee',
  // 'RealTransportFeePrice',
  'TruckingFee',
  // 'ContractTransportFeePrice',
  'TruckingFeeContract',
  // 'OilNorm',
  'StandardOil',
  // 'OilPrice',
  'TicketFee',
  'MealAllowance',
  'LawFee',
  'TyreFee',
  'OtherFee',
  'TravelAllowance',
  'LiftOnPayment',
  'LiftOffPayment',
  'LawPayment',
  'IncurredPayment',
  'OtherPayment',
  'CustomerAdvance',
  'TravelAllowanceWithoutOtherFee',
  'AdditionalOil',
  'RentedIncurredFee',
  'DiscountMoney',
  'LossWeight',
  'CompanyPaidWeightLoss',
  'DriverPaidWeightLoss',
  'DriverPaidLoss',
  'IncurredTruckingFee',
  'IncurredFee',
  'CustomerDeposit',
  'BackDeposit'
];
let isShowAllRoutes = null;
const DRIVER_PLAN_SCREEN_NAME = 'TransportationPlanCostManagementIntegration';
export function Index(props) {
  useEffect(() => {
    // props.getTruckingFeePerPage(1, PAGE_SIZE);
    props.getReceiveStatus();
    props.fetchSetting(DRIVER_PLAN_SCREEN_NAME);
    props.getStatusInfoOfDriverPlan();

    props.getAllContainers();
  }, []);

  const getContSerialNo = (item) => {
    if (!item || !item.ContSerialNo1 || !item.ContSerialNo1.ContSerialNo) return null;
    let result = item.ContSerialNo1.ContSerialNo;
    if (item.ContSerialNo2 && item.ContSerialNo2.ContSerialNo) {
      result += `\n ${item.ContSerialNo2.ContSerialNo}`;
    }
    return result;
  };

  const renderDeliveryWeightCalculating = (item) => {
    return !!item.IsDeliveryWeightCalculating ? 'Giao' : 'Nhận';
  };

  const getOverTimeFee = (item) => {
    const OverTime = item.OverTime === undefined ? 0 : item.OverTime;
    const OverTimePrice = item.OverTimePrice === undefined ? 0 : item.OverTimePrice;
    const OverTimeFee = Math.round(OverTime * OverTimePrice);
    return <div className="align-center-right-text">{fommatCurrency(OverTimeFee)}</div>;
  };

  const handleOnChangePage = (page = props?.truckingFee?.pagination?.pageNo) => {
    if (page) {
      props.onChangePage(page);
      props.setCurrentPage(page);
    } else props.onChangePage();
  };

  const handleOnChangePageSize = (page) => {
    props.handleOnChangePageSize(page);
  };

  const renderStatus = (item) => {
    if (!item || !item.TrunckingStatus) return null;
    return <SelectStatus item={item} options={props.driverPlanStatuses} handleSearchFuncs={handleOnChangePage} />;
  };

  const renderInput = (params = {}) => {
    //TODO: 2021/05/13 Chinhnv check editable fields
    const paramsValue = { ...params };
    const isEditableTruckingFee = checkEditableFieldWithAllActions(
      paramsValue.isDetail ? paramsValue.itemParent : paramsValue.item
    );
    const param = { ...params, handleSearchFuncs: handleOnChangePage };
    param.disabled = !isEditableTruckingFee;
    return <InputTable {...param} />;
  };
  const renderDateInput = (params) => {
    //TODO: 2021/05/13 Chinhnv check editable fields
    const paramsValue = { ...params, handleSearchFuncs: handleOnChangePage };
    const isEditableTruckingFee = checkEditableFieldWithAllActions(paramsValue.item);
    paramsValue.disabled = !isEditableTruckingFee;
    return <DateFormTable {...paramsValue} />;
  };

  const getItemDetailInput = (
    listDataDetail = [],
    fieldName,
    type,
    itemParent,
    isDoubleUpdate,
    priceCalculate,
    fieldParentUpdate
  ) => {
    const params = {
      fieldName,
      type,
      itemParent,
      isDetail: true,
      isDoubleUpdate,
      priceCalculate,
      fieldParentUpdate,
      allSettingInfos: props.allSettingInfos,
      handleSearchFuncs: handleOnChangePage
    };
    const data = getItemDetail(listDataDetail, fieldName, type);
    return listDataDetail.map((item, index) => {
      return <>{renderInput({ value: data[index], ...params, item })}</>;
    });
  };

  const checkEditableFieldWithAllActions = (item) => {
    const isEditableTruckingFee =
      item.EditableTruckingFee === LOCK_EDITABLE_TRANSPORT_PLAN_COST.Enable || item.EditableTruckingFee === null;
    return isEditableTruckingFee;
  };

  const openTabHistory = (item) => {
    const DriverPlanCode = item?.DriverPlanCode.replaceAll('/', '|');
    window.open(`/history/${HISTORY_TYPE?.TRANSPORT_PLAN_COST_TRUCKING_FEE}/${item?.Id}/${DriverPlanCode}`);
  };

  const renderActions = (item) => {
    const isEditableTruckingFee = checkEditableFieldWithAllActions(item);
    const itemHasFee = getRoutesHasFee(item?.ListAddingFee ?? []);
    const isHasFeeCanUpdate = itemHasFee.length > 0 ? true : false;
    {
      /*TODO: 2021/06/02 Chinhnv check co ma chuyen ghep*/
    }
    const isHasJoiningTruckingPlanId = item.JoiningTruckingPlanId ? true : false;
    //TODO: check car is outer
    const transportCompanyId = item?.TransportCompany?.Id ?? null;
    const isOuterVehicle = transportCompanyId !== IS_PRIMARY_COMPANY;
    return (
      <div>
        {/* <Tooltip title="Tính lại định mức">
          <Button className="button-action" onClick={() => props.refetchNorm(item)} disabled={!isEditableTruckingFee}>
            <ReloadOutlined/>
          </Button>
        </Tooltip> */}
        <Tooltip title="Khóa chỉnh sửa">
          <Button className="button-action" onClick={() => props.lockActions(item)}>
            {isEditableTruckingFee ? <LockOutlined/> : <UnlockOutlined/>}
          </Button>
        </Tooltip>
        <Tooltip title="Xem lịch sử chỉnh sửa">
          <Button onClick={() => openTabHistory(item)} className="button-action">
            <HistoryOutlined/>
          </Button>
        </Tooltip>
        {/* <Tooltip title="Lưu ngược ĐM">
          <Button
            className="button-action"
            onClick={() => props.updateCommonNormInfo(item)}
            disabled={!isEditableTruckingFee}
          >
            <RollbackOutlined/>
          </Button>
        </Tooltip> */}
      </div>
    );
  };
  const handleSubmitInputTableLossCompensation = (payload) => {
    props
      .updateCompanyPaidWeightLoss(payload)
      .then(() => {
        handleOnChangePage();
        toast.info('Cập nhật dữ liệu thành công!', {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
      })
      .catch(() => {
        toast.error('Cập nhật dữ liệu thất bại!', {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  };

  const modeShowRoutesOfTrucking = getModeSettings(
    props.allSettingInfos,
    GROUP_SETTING_INFOS.Show_Transport_Cost_With_Route_Type.GroupId,
    GROUP_SETTING_INFOS.Show_Transport_Cost_With_Route_Type.Name
  );
  isShowAllRoutes = modeShowRoutesOfTrucking === SHOW_ROUTES_IN_TRANSPORT_FEE.TwoRoutes;
  //👋 khi thay đổi hoặc thêm bớt thì làm tự với function mapTableNotEditData nha ae 😡😡😡
  const mapTableEditData = (data) => {
    const value = data ? data : props.truckingFee?.data;
    const newData = value?.map((item, i) => {
      //TODO: 2021/05/13 Chinhnv check editable fields
      const isEditableTruckingFee = checkEditableFieldWithAllActions(item);
      const TotalIncurredTruckingFee = item.IncurredTruckingFee;
      const isShowAllRoutesTotalIncurredTruckingFee = item.VisibleNonLoad;

      const ListAddingFee = getListAddingFee(
        item.ListAddingFee,
        isShowAllRoutes || isShowAllRoutesTotalIncurredTruckingFee
      );
      const ConsignmentCode =
        item.Consignment && item.Consignment.ConsignmentCode ? item.Consignment.ConsignmentCode : null;

      const CustomerName = getCustomerName(item);
      const GoodsCategory = getGoodsCategory(item);
      const ContCategory = getContCategory(item, props.containers) || '';
      const TruckingType = getTruckingType(ListAddingFee, item);
      const StartingPoint = getAddress(ListAddingFee, 'StartingPoint');
      const Destination = getAddress(ListAddingFee, 'Destination');
      const PointsOnRoutes = detectPointsOnRoutes(item?.ListAddingFee, {
        consignmentGoodTypeId: item?.Consignment?.ConsignmentGoodsTypeId
      });
      const DeliveryPoint = mapAddressNameWithPointType(PointsOnRoutes, IS_DELIVERY_POINT);
      const StartingPointTxt = mapAddressNameWithPointType(PointsOnRoutes, IS_PACKING_POINT);
      const DestinationTxt = mapAddressNameWithPointType(PointsOnRoutes, IS_DELIVERY_POINT);
      const ContainterReturnYard = mapAddressNameWithPointType(PointsOnRoutes, IS_PICK_CONTAINER_POINT);
      const ConsignmentGoodsType = item?.Consignment?.GoodType?.Type;

      const Distance = getDistance(ListAddingFee);
      const TransportCompany = getTransportCompany(item);
      const TransportCompanyAbbr = getTransportCompany(item, 'Abbr');
      const LicencePlate = getTractorTrailer(item);
      const ContSerialNo = getContSerialNo(item);
      const IsDeliveryWeightCalculating = renderDeliveryWeightCalculating(item);
      const Status = renderStatus(item);
      // const index = getIndex(i, props?.truckingFee?.pagination);
      const index = i + 1;
      const ReceiveTruckingFeeDate = item.RentedTruckingFeeDate
        ? item.RentedTruckingFeeDate.substring(0, 10)
        : undefined;
      const ReturnTruckingFeeDate = item.ReturnTruckingFeeDate
        ? item.ReturnTruckingFeeDate.substring(0, 10)
        : undefined;
      const RealTransportFeePrice = getItemDetailInput(ListAddingFee, 'RealTransportFeePrice', 'Currency', item);
      const IncurredTruckingFee = getItemDetailInput(ListAddingFee, 'IncurredTruckingFee', 'Currency', item);
      // const TruckingFee = getItemFeeDetail('RealTransportFeePrice', ListAddingFee, item);
      const TruckingFee = getTruckingFee(ListAddingFee);

      const ContractTransportFeePrice = getItemDetailInput(
        ListAddingFee,
        'ContractTransportFeePrice',
        'Currency',
        item,
        true,
        'TruckingFeeContract',
        'IncurredFee'
      );
      const TruckingFeeContract =
        ListAddingFee && ListAddingFee.length > 0
          ? ListAddingFee.map((item) => {
              return fommatCurrency(item?.TruckingFeeContract);
            })
          : null;
      //nếu có phí và k có đơn giá => hiển thị đơn giá  & k cho sửa đơn giá,
      const RentedBulkUnitPrice = getItemDetailInput(ListAddingFee, 'RentedBulkUnitPrice', 'Currency', item);
      // const RentedTruckingFee = getItemFeeDetail('RentedBulkUnitPrice', ListAddingFee, item)
      // const RentedTruckingFee = getItemFeeDetail('RentedBulkUnitPrice', ListAddingFee, item);
      const RentedTruckingFee = getItemDetail(ListAddingFee, 'RentedTruckingFee', 'Currency');
      const OverTimePrice = getItemFomatCurrency(item.OverTimePrice);
      const OverTimeFee = getOverTimeFee(item);
      const TicketFee = getItemDetailInput(ListAddingFee, 'TicketFee', 'Currency', item);
      const MealAllowance = getItemDetailInput(ListAddingFee, 'MealAllowance', 'Currency', item);
      const LawFee = getItemDetailInput(ListAddingFee, 'LawFee', 'Currency', item);
      const TyreFee = getItemDetailInput(ListAddingFee, 'TyreFee', 'Currency', item);
      const OtherFee = getItemDetailInput(ListAddingFee, 'OtherFee', 'Currency', item);
      const TravelAllowance = getItemDetailTravelAllowance(ListAddingFee, 'TravelAllowance', 'Currency');
      const TravelAllowanceWithoutOtherFee = ListAddingFee?.map((item, index) => {
        const TravelAllowanceWithoutOtherFee =
          Math.round(((item.TravelAllowance ?? 0) - (item.OtherFee ?? 0)) * 100) / 100;
        return getItemFomatCurrency(TravelAllowanceWithoutOtherFee);
      });

      //   const ReceiveTruckingFee = item.ReceiveStatus ? item.ReceiveStatus.StatusName : '';
      // const ReturnTruckingFee = getItemFomatCurrency(item.ReturnTruckingFee)
      const TravelAllowanceFeeTotal = getTotalArr(TravelAllowance, 'Currency');

      const OilNorm = getItemDetailInput(ListAddingFee, 'OilNorm', 'number', item);
      const StandardOil = getStandardOil(ListAddingFee, item.DriverPlanTypeId);
      const AdditionalOil = getItemDetail(ListAddingFee, 'AdditionalOil', 'number');
      const OutsourcedDeposit = getItemDetailInput(ListAddingFee, 'OutsourcedDeposit', 'Currency', item);
      const StandardOilTotal = Math.round(getTotalArr(StandardOil) + getTotalArr(AdditionalOil));
      const RentedTruckingFeeTotal = getTotalArr(RentedTruckingFee, 'Currency');
      const TruckingFeeTotal = getTotalArr(TruckingFee, 'Currency');
      const TruckingFeeContractTotal = getTotalArrNotRelocate(TruckingFeeContract, 'Currency');
      //const IncurredFee = getTotalArrRelocate(ListAddingFee, 'TruckingFeeContract');
      const IncurredFee = getItemFomatCurrency(item.IncurredFee);
      //console.log(IncurredFee);
      const DepartureDate = getDepartureDate(item);
      // const UnitPriceIncurred = getUnitPriceIncurred(CostIncurred, item)
      // const TruckingType = getTruckingType
      const ScaledOverallReceiveWeight = getItemFomatCurrency(item.ScaledOverallReceiveWeight);
      const ScaledOverallDeliveryWeight = getItemFomatCurrency(item.ScaledOverallDeliveryWeight);
      const NetWeight = getItemFomatCurrency(item.NetWeight);
      const ReceiveWeight = getItemFomatCurrency(item.ReceiveWeight);
      const BackDeposit = getItemFomatCurrency(item.BackDeposit);
      const CustomerDeposit = getItemFomatCurrency(item.CustomerDeposit);
      const DeliveryWeight = getItemFomatCurrency(item.DeliveryWeight);
      // TODO: them cot giá dau
      const OilPrice = getItemFomatCurrency(item.OilPrice);

      const LiftOnPayment = getItemFomatCurrency(item.LiftOnPayment);
      const LiftOffPayment = getItemFomatCurrency(item.LiftOffPayment);
      const LawPayment = getItemFomatCurrency(item.LawPayment);
      const IncurredPayment = getItemFomatCurrency(item.IncurredPayment);
      const OtherPayment = getItemFomatCurrency(item.OtherPayment);
      const CustomerAdvance = getItemFomatCurrency(item.AdvancesPaidByCustomers);
      const DiscountMoney = getItemDetailInput(ListAddingFee, 'DiscountMoney', 'Currency', item);
      const RentedIncurredFee = getItemDetailInput(ListAddingFee, 'RentedIncurredFee', 'Currency', item);
      const greater = item.ReceiveWeight ? Math.round(item.ReceiveWeight * 100) / 100 : 0;
      const smaller = item.DeliveryWeight ? Math.round(item.DeliveryWeight * 100) / 100 : 0;
      const LossWeight = Math.round((greater - smaller) * 100) / 100;
      let LossCompensation = LossWeight - (item.Consignment?.WastageRate * greater) / 100;
      LossCompensation = LossCompensation < 0 ? 0 : Math.round(LossCompensation * 100) / 100;
      const DriverPaidWeightLoss = LossCompensation - item.CompanyPaidWeightLoss;
      const DriverPaidLoss = Math.round(DriverPaidWeightLoss > 0 ? DriverPaidWeightLoss * item.CompensationPrice : 0);
      let AllowModifyTruckingCompensationPrice = props.allSettingInfos?.filter(
        (item) => item.Name === 'Allow_Modify_Trucking_Compensation_Price'
      )[0]?.CurrentValue;
      AllowModifyTruckingCompensationPrice = AllowModifyTruckingCompensationPrice
        ? parseInt(AllowModifyTruckingCompensationPrice)
        : 0;
      const truckingNote = item?.TruckingNote ?? null;
      const CalculatingCategory = item?.CalculatingCategory?.Name ?? null;
      const GoodsTakingDate = formatDateToDDMMYYHHmm(item?.GoodsTakingDate);

      return {
        ...item,
        index,
        TotalIncurredTruckingFee,
        OutsourcedDeposit,
        // disabledSelectButton: !isEditableTruckingFee,
        CalculatingCategory,
        DepartureDate: DepartureDate,
        ConsignmentCode: ConsignmentCode,
        DriverPlanCode: item.DriverPlanCode,
        LicencePlate: LicencePlate,
        Customer: CustomerName,
        CustomerDeposit: CustomerDeposit,
        TransportCompany: TransportCompany,
        TransportCompanyAbbr: TransportCompanyAbbr,
        ReturnTruckingFeeDate: renderDateInput({
          fieldName: 'ReturnTruckingFeeDate',
          value: ReturnTruckingFeeDate,
          item
        }),
        ReceiveTruckingFee: (
          <SelectInputTable
            name="ReceiveStatusId"
            options={props.receiveStatuses}
            placeholder="Chọn trạng thái trả cước"
            item={item}
            value={item?.ReceiveStatusId ?? undefined}
            isDisable={!isEditableTruckingFee}
            handleSearchFuncs={handleOnChangePage}
          />
        ),
        ReceiveTruckingFeeDate: renderDateInput({
          fieldName: 'RentedTruckingFeeDate',
          value: ReceiveTruckingFeeDate,
          item
        }),
        OverTimeFee: OverTimeFee,
        OverTimePrice: renderInput({
          value: OverTimePrice,
          fieldName: 'OverTimePrice',
          type: 'price',
          item
        }),
        OverTime: renderInput({
          value: item.OverTime,
          fieldName: 'OverTime',
          item,
          type: 'number'
        }),
        IsDeliveryWeightCalculating: IsDeliveryWeightCalculating,
        StandardOilTotal: StandardOilTotal || 0,
        TravelAllowanceFeeTotal: TravelAllowanceFeeTotal || 0,
        RealTransportFeePrice,
        RentedBulkUnitPrice,
        RentedTruckingFee,
        TruckingFee,
        ContractTransportFeePrice,
        TruckingFeeContract,
        DeliveryPoint,
        ConsignmentGoodsType,
        TruckingFeeContractTotal: TruckingFeeContractTotal,
        RentedTruckingFeeTotal: RentedTruckingFeeTotal,
        TruckingFeeTotal: TruckingFeeTotal,
        Status: Status,
        ContSerialNo: ContSerialNo,
        ContCategory: ContCategory,
        NetWeight: renderInput({
          value: NetWeight,
          fieldName: 'NetWeight',
          type: 'price',
          item
        }),
        ScaledOverallReceiveWeight: renderInput({
          value: ScaledOverallReceiveWeight,
          fieldName: 'ScaledOverallReceiveWeight',
          type: 'price',
          item
        }),
        ScaledOverallDeliveryWeight: renderInput({
          value: ScaledOverallDeliveryWeight,
          fieldName: 'ScaledOverallDeliveryWeight',
          type: 'price',
          item
        }),
        IncurredFee: renderInput({
          value: IncurredFee,
          fieldName: 'IncurredFee',
          type: 'price',
          item
        }),
        ReceiveWeight: renderInput({
          value: ReceiveWeight,
          fieldName: 'ReceiveWeight',
          type: 'price',
          item
        }),
        BackDeposit: renderInput({
          value: BackDeposit,
          fieldName: 'BackDeposit',
          type: 'price',
          item
        }),
        DeliveryWeight: renderInput({
          value: DeliveryWeight,
          fieldName: 'DeliveryWeight',
          item,
          type: 'price'
        }),
        OilPrice: renderInput({
          value: OilPrice,
          fieldName: 'OilPrice',
          item,
          type: 'price'
        }),
        OilNorm,
        StartingPoint,
        Destination,
        StartingPointTxt,
        DestinationTxt,
        ContainterReturnYard,
        Distance,
        TruckingType,
        TicketFee,
        MealAllowance,
        LawFee,
        TyreFee,
        TravelAllowance,
        TravelAllowanceWithoutOtherFee,
        OtherFee,
        StandardOil,
        DeliveryDate: item.DeliveryDate ? moment(item.DeliveryDate).format('DD/MM/YYYY') : '',
        BillBookingNo: item?.Consignment?.BillBookingNo || '',
        ShippingLine: item?.Consignment?.ShippingLine?.ShippingLine || '',
        LiftOnPayment: renderInput({
          value: LiftOnPayment,
          fieldName: 'LiftOnPayment',
          type: 'price',
          item
        }),
        LiftOffPayment: renderInput({
          value: LiftOffPayment,
          fieldName: 'LiftOffPayment',
          type: 'price',
          item
        }),
        LawPayment: renderInput({
          value: LawPayment,
          fieldName: 'LawPayment',
          type: 'price',
          item
        }),
        IncurredPayment: renderInput({
          value: IncurredPayment,
          fieldName: 'IncurredPayment',
          type: 'price',
          item
        }),
        OtherPayment: renderInput({
          value: OtherPayment,
          fieldName: 'OtherPayment',
          type: 'price',
          item
        }),
        CustomerAdvance: renderInput({
          value: CustomerAdvance,
          fieldName: 'AdvancesPaidByCustomers',
          type: 'price',
          item
        }),
        Note: renderInput({
          value: item.Note,
          fieldName: 'Note',
          type: 'text',
          item
        }),
        AdditionalOil: getItemDetailInput(ListAddingFee, 'AdditionalOil', 'number', item),
        // ContSerialNo
        actions: props.disableRenderActions ? renderActions(item) : null,
        DiscountMoney,
        RentedIncurredFee,
        WastageRate: item?.Consignment?.WastageRate,
        LossWeight: LossWeight > 0 ? formatNumberToReadableString(LossWeight) : 0,
        DriverPaidWeightLoss: DriverPaidWeightLoss > 0 ? formatNumberToReadableString(DriverPaidWeightLoss) : 0,
        DriverPaidLoss: formatNumberToReadableString(DriverPaidLoss),
        CompensationPrice: (
          <InputTableCustom
            type="Currency"
            value={formatNumberToReadableString(item.CompensationPrice)}
            fieldName="CompensationPrice"
            item={item}
            handleSubmit={handleSubmitInputTableLossCompensation}
            disabled={!isEditableTruckingFee || !AllowModifyTruckingCompensationPrice}
          />
        ),
        CompanyPaidWeightLoss: (
          <InputTableCustom
            type="Currency"
            value={formatNumberToReadableString(item.CompanyPaidWeightLoss)}
            fieldName="CompanyPaidWeightLoss"
            item={item}
            handleSubmit={handleSubmitInputTableLossCompensation}
            disabled={!isEditableTruckingFee}
            isAcceptNegative={true}
          />
        ),
        IncurredTruckingFee,
        GoodsTakingDate
      };
    });
    return newData;
  };

  const setValueSearchAndSearch = debounce((data) => {
    props.setValueSearchAndSearch(data);
  });
  const onClickCheckbox = (data) => {
    let list = [];
    if (props?.truckingFee?.data && props.truckingFee.data.length) {
      const allData = props.truckingFee.data;
      list = intersectionBy(allData, data, 'Id');
    }
    props.setSelectedDriverPLan(list);
  };

  const findTruckingPlanMerge = (driverPlanCode, truckings) => {
    const truckingPlanCodeMerge = truckings.map((el) => el?.JoiningTruckingPlanId);
    const isHaveTruckingPlanMerge = truckingPlanCodeMerge.includes(driverPlanCode);
    return isHaveTruckingPlanMerge;
  };

  const fetchMoreData = () => {
    setTimeout(() => {
      if (props?.pagination?.pageNo < props?.pagination?.totalPage) {
        props.onSearch(props?.pagination?.pageNo + 1, 50);
      } else return;
    }, 200);
  };

  const tableEditDataValues = mapTableEditData();
  const { isLoadingFetchList } = useSelector((state) => state.truckingFeeStore);
  const { displayColumns } = useSelector((state) => state.setupDialogStore);
  return (
    <OverlayWrapper active={isLoadingFetchList}>
      <CustomizeTable
        keepPositionWhenChangeData
        hover
        bordered
        striped
        responsive
        columnsFixed={0}
        // ref={table}
        // loading={isLoadingFetchList}
        defaultSearch={props.defaultSearch}
        dataSource={tableEditDataValues}
        pageSize={props?.truckingFee?.pagination?.pageSize || 1000000}
        column={displayColumns}
        // className="max-content-carmanage tableScroll"
        className={`${styleWithScrollTable('max-content-carmanage')} ${props.classNameTable}`}
        pagination={{
          customizable: true,
          //   onChange: handleOnChangePage,
          total: props?.truckingFee?.pagination?.totalRecord,
          current: props?.truckingFee?.pagination?.pageNo
          // onChangePageSize: handleOnChangePageSize
        }}
        allowSelection
        formatRow={[
          ...props.formatRow,
          {
            condition: (record, i) => findTruckingPlanMerge(record?.Id, tableEditDataValues),
            style: {
              backgroundColor: DRIVER_PLAN_HIGHLIGHT_COLORS.JOINING_DRIVER_PLAN,
              fontWeight: 500
            }
          }
        ]}
        summaryBy={{
          label: 'Tổng',
          aggregations: aggregations.map((item) => {
            return {
              index: item,
              func: 'sum',
              getValue: getRenderInputValue
            };
          })
        }}
        deleteBulk={{
          field: 'Id',
          onClickCheckbox: onClickCheckbox,
          isRenderRowDelete: false
        }}
        filterBy={{
          DriverPlanCode: 'input',
          ConsignmentCode: 'input',
          LicencePlate: 'select',
          ContSerialNo: 'input',
          BillBookingNo: 'input',
          Customer: 'input',
          StartingPoint: 'input',
          Destination: 'input',
          DepartureDate: 'date',
          TransportCompany: 'input',
          VehicleName: 'input',
          ContCategory: 'input',
          CalculatingCategory: 'input',
          Note: 'input',
          DestinationTxt: 'input',
          ConsignmentGoodsType: 'input',
          // DepartureDate: 'date',
          onSearch: setValueSearchAndSearch
        }}
        maxPageSize={500}
        fetchMoreData={fetchMoreData}
        useVirtualize
      ></CustomizeTable>
    </OverlayWrapper>
  );
}
const getContainer = (state) => state.containerStore.containersData.data;
const getReceiveStatuses = (state) => state.statusInfoStore.receiveStatuses;
const getDriverPlanStatuses = (state) => state.statusInfoStore.statusInfoDriverPlan.data;

const mapStateToProps = (state) => ({
  ...state,
  // truckingFee: state.truckingFeeStore.truckingFee,
  originalSettings: state.fieldSettingStore.originalSettings,
  allSettingInfos: state.settingInfoStore.dataSettings,
  receiveStatuses: reselectGetOptions(getReceiveStatuses)(state, 'StatusName'),
  containers: reselectGetOptions(getContainer)(state, 'Abbr'),
  driverPlanStatuses: reselectGetOptions(getDriverPlanStatuses)(state, 'StatusName')
});

const mapDispatchToProps = {
  getSetupDialogColumns: fetchSetupDialogColumns,
  getTruckingFeePerPage: actionGetTruckingFeePerPage,
  updateTruckingFee: actionUpdateTruckingFee,
  updateDataTable: updateDataTable,
  getReceiveStatus: getReceiveStatus,
  fetchSetting: fetchSetting,
  getAllContainers: actionGetAllContainers,
  getStatusInfoOfDriverPlan: actionGetStatusInfoOfDriverPlan,
  updateCompanyPaidWeightLoss: updateCompanyPaidWeightLoss
};

// export default connect(mapStateToProps, mapDispatchToProps)(React.memo(Index), areEqual);
// export const TableData = connect(mapStateToProps, mapDispatchToProps)(Index);
export const TableData = connect(mapStateToProps, mapDispatchToProps)(React.memo(Index, areEqual));

function equalArray(a, b, type) {
  if (a.length === 0 && b.length === 0) return true;
  if (a.length !== b.length) {
    return false;
  } else {
    for (let i = 0; i < a.length; i++) {
      if (type) {
        if (a[i].ColumnName !== b[i].ColumnName) {
          return false;
        }
      } else {
        if (a[i].Id !== b[i].Id) {
          return false;
        }
      }
    }
    return true;
  }
}
function areEqual(prevProps, nextProps) {
  const isNotChangeFieldTruckingFee = ['truckingFee'].some((field) => prevProps[field] === nextProps[field]);
  const isNotChangeDisplayColumns = prevProps.displayColumns === nextProps.displayColumns;
  const isNotChangeField = isNotChangeDisplayColumns && isNotChangeFieldTruckingFee;
  if (isNotChangeField) {
    return true;
  } else {
    return false;
  }
}

function getRenderInputValue(item, fieldName) {
  const isNotHtmlObject = typeof item !== 'object';
  let children = item?.props?.children;
  children = typeof children === 'number' || typeof children === 'string' ? children : 0;
  let value = item?.props?.value;
  value = typeof value === 'number' || typeof value === 'string' ? value : 0;
  let valueChild = item?.props?.children?.props?.value;
  valueChild = typeof valueChild === 'number' || typeof valueChild === 'string' ? valueChild : 0;
  const result = isNotHtmlObject ? item : children || value || valueChild;
  return result;
}

export const mapTableNotEditData = (data, containers, pagination) => {
  const result = data?.map((item, i) => {
    const isShowAllRoutesTotalIncurredTruckingFee = item.VisibleNonLoad;
    const ListAddingFee = getListAddingFee(
      item.ListAddingFee,
      isShowAllRoutes || isShowAllRoutesTotalIncurredTruckingFee
    );
    const TotalIncurredTruckingFee = item.IncurredTruckingFee;
    const ConsignmentCode =
      item.Consignment && item.Consignment.ConsignmentCode ? item.Consignment.ConsignmentCode : null;
    const DepartureDate = getDepartureDate(item);
    const CustomerName = getCustomerName(item);
    const GoodsCategory = getGoodsCategory(item);
    const ContCategory = getContCategory(item, containers) || '';
    const TruckingType = getTruckingType(ListAddingFee, item);
    const StartingPoint = getAddress(ListAddingFee, 'StartingPoint');
    const Destination = getAddress(ListAddingFee, 'Destination');
    const Distance = getDistance(ListAddingFee);
    const TransportCompany = getTransportCompany(item);
    const TransportCompanyAbbr = getTransportCompany(item, 'Abbr');
    const LicencePlate = getTractorTrailer(item);
    const ContSerialNo = getContSerialNo(item);
    const IsDeliveryWeightCalculating = renderDeliveryWeightCalculating(item);
    const Status = item?.TrunckingStatus?.StatusName;
    const index = getIndex(i, pagination);
    const ReceiveTruckingFeeDate = item.RentedTruckingFeeDate
      ? formmatDateToDDMMYYYYY(item.RentedTruckingFeeDate)
      : null;
    const ReturnTruckingFeeDate = item.ReturnTruckingFeeDate
      ? formmatDateToDDMMYYYYY(item.ReturnTruckingFeeDate)
      : null;
    const RealTransportFeePrice = getItemDetail(ListAddingFee, 'RealTransportFeePrice', 'Currency');
    const IncurredTruckingFee = getItemDetail(ListAddingFee, 'IncurredTruckingFee', 'Currency');
    // const TruckingFee = getItemFeeDetail('RealTransportFeePrice', ListAddingFee, item);
    const TruckingFee = getTruckingFee(ListAddingFee);
    const ContractTransportFeePrice = getItemDetail(ListAddingFee, 'ContractTransportFeePrice', 'Currency');
    const TruckingFeeContract = getItemFeeDetail('ContractTransportFeePrice', ListAddingFee, item);
    const RentedBulkUnitPrice = getItemDetail(ListAddingFee, 'RentedBulkUnitPrice', 'Currency');
    // const RentedTruckingFee = getItemFeeDetail('RentedBulkUnitPrice', ListAddingFee, item);
    const RentedTruckingFee = getItemDetail(ListAddingFee, 'RentedTruckingFee', 'Currency');
    const OverTimePrice = getItemFomatCurrency(item.OverTimePrice);
    const OverTimeFee = getOverTimeFee(item);
    const TicketFee = getItemDetail(ListAddingFee, 'TicketFee', 'Currency');
    const MealAllowance = getItemDetail(ListAddingFee, 'MealAllowance', 'Currency');
    const LawFee = getItemDetail(ListAddingFee, 'LawFee', 'Currency');
    const TyreFee = getItemDetail(ListAddingFee, 'TyreFee', 'Currency');
    const OtherFee = getItemDetail(ListAddingFee, 'OtherFee', 'Currency');
    const TravelAllowance = getItemDetailTravelAllowance(ListAddingFee, 'TravelAllowance', 'Currency');
    const TravelAllowanceFeeTotal = getTotalArr(TravelAllowance, 'Currency');
    const OilNorm = getItemDetail(ListAddingFee, 'OilNorm', 'number');
    const StandardOil = getStandardOil(ListAddingFee, item.DriverPlanTypeId);
    const AdditionalOil = getItemDetail(ListAddingFee, 'AdditionalOil', 'number');
    const StandardOilTotal = Math.round(getTotalArr(StandardOil) + getTotalArr(AdditionalOil));
    // const RentedTruckingFeeTotal = getTotalArr(ListAddingFee, 'RentedTruckingFee', 'Currency')
    // const TruckingFeeTotal = getItemFomatCurrency(item.TruckingFee)
    // const TruckingFeeContractTotal = getItemFomatCurrency(item.TruckingFeeContract)
    const RentedTruckingFeeTotal = getTotalArr(RentedTruckingFee, 'Currency');
    const TruckingFeeTotal = getTotalArr(TruckingFee, 'Currency');
    const TruckingFeeContractTotal = getTotalArrNotRelocate(TruckingFeeContract);
    // const IncurredFee = getTotalArrRelocate(ListAddingFee, 'TruckingFeeContract');
    const IncurredFee = getItemFomatCurrency(item.IncurredFee);
    // console.log(IncurredFee);
    const ReceiveStatus = item.ReceiveStatus?.StatusName;

    const ScaledOverallReceiveWeight = getItemFomatCurrency(item.ScaledOverallReceiveWeight);
    const ScaledOverallDeliveryWeight = getItemFomatCurrency(item.ScaledOverallDeliveryWeight);
    const NetWeight = getItemFomatCurrency(item.NetWeight);
    const ReceiveWeight = getItemFomatCurrency(item.ReceiveWeight);
    const CustomerDeposit = getItemFomatCurrency(item.CustomerDeposit);
    const BackDeposit = getItemFomatCurrency(item.BackDeposit);
    const DeliveryWeight = getItemFomatCurrency(item.DeliveryWeight);
    // TODO: them cot giá dau
    const OilPrice = getItemFomatCurrency(item.OilPrice);

    const LiftOnPayment = getItemFomatCurrency(item.LiftOnPayment);
    const LiftOffPayment = getItemFomatCurrency(item.LiftOffPayment);
    const LawPayment = getItemFomatCurrency(item.LawPayment);
    const IncurredPayment = getItemFomatCurrency(item.IncurredPayment);
    const OtherPayment = getItemFomatCurrency(item.OtherPayment);
    const CustomerAdvance = getItemFomatCurrency(item.AdvancesPaidByCustomers);
    const TravelAllowanceWithoutOtherFee = ListAddingFee?.map((item, index) => {
      const TravelAllowanceWithoutOtherFee =
        Math.round(((item.TravelAllowance ?? 0) - (item.OtherFee ?? 0)) * 100) / 100;
      return getItemFomatCurrency(TravelAllowanceWithoutOtherFee);
    });
    const DiscountMoney = getItemDetail(ListAddingFee, 'DiscountMoney', 'Currency');
    const RentedIncurredFee = getItemDetail(ListAddingFee, 'RentedIncurredFee', 'Currency');
    const greater = item.ReceiveWeight;
    const smaller = item.DeliveryWeight;
    const LossWeight = greater - smaller;
    let LossCompensation = LossWeight - (item?.Consignment?.WastageRate * greater) / 100;
    LossCompensation = LossCompensation < 0 ? 0 : Math.round(LossCompensation);
    const DriverPaidWeightLoss = LossCompensation - item.CompanyPaidWeightLoss;
    const DriverPaidLoss = DriverPaidWeightLoss > 0 ? DriverPaidWeightLoss * item.CompensationPrice : 0;
    const CalculatingCategory = item?.CalculatingCategory?.Name ?? null;
    const truckingNote = item?.TruckingNote ?? null;
    const DeliveryPoint = mapAddressNameWithPointType(
      detectPointsOnRoutes(item?.ListAddingFee, {
        consignmentGoodTypeId: item?.Consignment?.ConsignmentGoodsTypeId
      }),
      IS_DELIVERY_POINT
    );
    const PointsOnRoutes = detectPointsOnRoutes(item?.ListAddingFee, {
      consignmentGoodTypeId: item?.Consignment?.ConsignmentGoodsTypeId
    });
    const StartingPointTxt = mapAddressNameWithPointType(PointsOnRoutes, IS_PACKING_POINT);
    const DestinationTxt = mapAddressNameWithPointType(PointsOnRoutes, IS_DELIVERY_POINT);
    const ContainterReturnYard = mapAddressNameWithPointType(PointsOnRoutes, IS_PICK_CONTAINER_POINT);
    const ConsignmentGoodsType = item?.Consignment?.GoodType?.Type;
    return {
      ...item,
      index,
      StartingPointTxt,
      DestinationTxt,
      ContainterReturnYard,
      TotalIncurredTruckingFee,
      Note: item.Note,
      ConsignmentGoodsType,
      DeliveryPoint,
      BackDeposit,
      CustomerDeposit,
      CalculatingCategory,
      DepartureDate: DepartureDate,
      ConsignmentCode: ConsignmentCode,
      DriverPlanCode: item.DriverPlanCode,
      LicencePlate: LicencePlate,
      Customer: CustomerName,
      TransportCompany: TransportCompany,
      TransportCompanyAbbr: TransportCompanyAbbr,
      ReturnTruckingFeeDate: ReturnTruckingFeeDate,
      ReceiveTruckingFee: ReceiveStatus,
      ReceiveTruckingFeeDate: ReceiveTruckingFeeDate,
      OverTimeFee: OverTimeFee,
      OverTimePrice: OverTimePrice,
      OverTime: item.OverTime,
      IsDeliveryWeightCalculating: IsDeliveryWeightCalculating,
      StandardOilTotal: StandardOilTotal || 0,
      TravelAllowanceFeeTotal: TravelAllowanceFeeTotal || 0,
      RealTransportFeePrice,
      RentedBulkUnitPrice,
      RentedTruckingFee,
      TruckingFee,
      ContractTransportFeePrice,
      TruckingFeeContract,
      TruckingFeeContractTotal: TruckingFeeContractTotal,
      RentedTruckingFeeTotal: RentedTruckingFeeTotal,
      TruckingFeeTotal: TruckingFeeTotal,
      Status: Status,
      ContSerialNo: ContSerialNo,
      ContCategory: ContCategory,
      NetWeight: NetWeight,
      ScaledOverallReceiveWeight: ScaledOverallReceiveWeight,
      ScaledOverallDeliveryWeight: ScaledOverallDeliveryWeight,
      CostIncurred: IncurredFee,
      ReceiveWeight: ReceiveWeight,
      DeliveryWeight: DeliveryWeight,
      OilPrice,
      AdditionalOil,
      StartingPoint,
      Destination,
      Distance,
      TruckingType,
      TicketFee,
      MealAllowance,
      LawFee,
      TyreFee,
      TravelAllowance,
      OtherFee,
      StandardOil,
      DeliveryDate: item.DeliveryDate ? moment(item.DeliveryDate).format('DD/MM/YYYY') : '',
      BillBookingNo: item?.Consignment?.BillBookingNo,
      ShippingLine: item?.Consignment?.ShippingLine?.ShippingLine || '',
      LiftOnPayment: LiftOnPayment,
      LiftOffPayment: LiftOffPayment,
      LawPayment: LawPayment,
      IncurredPayment: IncurredPayment,
      OtherPayment: OtherPayment,
      CustomerAdvance: CustomerAdvance,
      TravelAllowanceWithoutOtherFee: TravelAllowanceWithoutOtherFee,
      DiscountMoney,
      IncurredFee,
      RentedIncurredFee,
      WastageRate: item?.Consignment?.WastageRate,
      LossWeight: LossWeight > 0 ? formatNumberToReadableString(LossWeight) : 0,
      DriverPaidWeightLoss: DriverPaidWeightLoss > 0 ? formatNumberToReadableString(DriverPaidWeightLoss) : 0,
      DriverPaidLoss: formatNumberToReadableString(DriverPaidLoss),
      CompensationPrice: formatNumberToReadableString(item.CompensationPrice),
      CompanyPaidWeightLoss: formatNumberToReadableString(item.CompanyPaidWeightLoss),
      IncurredTruckingFee
    };
  });
  return result;
};
