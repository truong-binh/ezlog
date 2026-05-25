import React from 'react';
import { CONSIGNMENT_TYPE_INPUT_IDS, IS_DELIVERY_POINT } from 'const/common';
import moment from 'moment';
import DateInputTable from 'views/ContentEdit/DateInputTable';
import InputTable from 'views/ContentEdit/InputTable';
import SelectEditTable from 'views/ContentEdit/SelectEditTable';

import { formatNumberToReadableString, sum } from './MathUtils';
import {
  detectPointsOnRoutes,
  formmatDateToDDMMYYYYY,
  getCarOwnerName,
  getDestination,
  getRoute,
  getStartingPoint,
  isNull,
  mapAddressNameWithPointType
} from './utils';

export function preprocessingTruckingFeeReportsByCustomer(reports, pagination) {
  if (!Array.isArray(reports)) return [];
  const convertedReports = reports
    .map((report, index) => preprocessingTruckingFeeReportByCustomer(report, index, pagination))
    .reduce((acc, report) => {
      return [...acc, ...report];
    }, []);
  return convertedReports;
}

export function preprocessingTruckingFeeReportsByTransportCompany(reports, pagination) {
  const convertedReports = reports
    .map((report, index) => preprocessingTruckingFeeReportByTransportCompany(report, index, pagination))
    .reduce((acc, report) => {
      return [...acc, ...report];
    }, []);
  return convertedReports;
}

export function preprocessingTruckingFeeReportDeliverySummary(reports, pagination, extendParams) {
  const convertedReports = reports
    .map((report, index) => mappingTruckingFeeReportsDeliverySummary(report, index, pagination, extendParams))
    .reduce((acc, report) => {
      return [...acc, ...report];
    }, []);
  // console.log(reports);
  return convertedReports;
}

function getContSerialNo(plan) {
  // số cont lấy từ list
  const ContSerialNo1 = plan.ContSerialNo1 || '';
  const ContSerialNo2 = plan.ContSerialNo2 || '';
  let result = '';
  result += ContSerialNo1;
  result += ContSerialNo1 && ContSerialNo2 ? ', ' : '';
  result += ContSerialNo2;
  // số cont nhập tay
  const FullContSerialNo1 = plan.FullContSerialNo1 || '';
  const FullContSerialNo2 = plan.FullContSerialNo2 || '';
  result = result ? result : FullContSerialNo1;
  result += ContSerialNo1 || ContSerialNo2 ? '' : FullContSerialNo1 && FullContSerialNo2 ? ', ' : '';
  result += ContSerialNo1 || ContSerialNo2 ? '' : FullContSerialNo2;
  return result;
}

function getContCategory(plan) {
  // số cont lấy từ list
  const ContCategory1 = plan.ContCategory1 || '';
  const ContCategory2 = plan.ContCategory2 || '';
  let result = '';
  result += ContCategory1;
  result += ContCategory1 && ContCategory2 ? ', ' : '';
  result += ContCategory2;
  // số cont nhập tay
  const FullContCategory1 = plan.FullContCategory1 || '';
  const FullContCategory2 = plan.FullContCategory2 || '';
  result = result ? result : FullContCategory1;
  result += ContCategory1 || ContCategory2 ? '' : FullContCategory1 && FullContCategory2 ? ', ' : '';
  result += ContCategory1 || ContCategory2 ? '' : FullContCategory2;
  return result;
}

function caculatorDeffFee(fee1, fee2) {
  const parseFee1 = fee1 !== undefined && fee1 !== null ? parseInt(fee1) : 0;
  const parseFee2 = fee2 !== undefined && fee2 !== null ? parseInt(fee2) : 0;
  const result = parseFee1 - parseFee2;
  return result;
}

function preprocessingTruckingFeeReportByCustomer(report, index, pagination) {
  const convertedReport = [];

  if (!isNull(report.CustomerTruckingReport)) {
    report.CustomerTruckingReport.forEach((customerTruckingByConsignment, i) => {
      const consignmentReport = {
        Customer: [],
        ConsignmentCode: [],
        BillBookingNo: [],
        TransportCompany: [],
        PlateNo: [],
        StartingPoint: [],
        Destination: [],
        DeliveryDate: [],
        GoodCategory: [],
        ContSerialNo: [],
        ReceiveWeight: [],
        DeliveryWeight: [],
        TruckingFee: [],
        TruckingFeeContract: [],
        RentedTruckingFee: [],
        SavedShift: [],
        TicketMoney: [],
        MealMoney: [],
        LawMoney: [],
        IncurredMoney: [],
        OtherMoney: [],
        LiftingFees: [],
        PuttingFees: [],
        LawFees: [],
        IncurredFees: [],
        OtherFees: [],
        ContCategory: [],
        OilMoney: [],
        IncurredTransfer: [],
        ContShellNo: [],
        PackageNo: [],
        LoadDistance: [],
        TravelAllowance: [],
        TravelAllowanceWithoutOtherFee: [],
        OtherFee: [],
        StandardOilTotal: [],
        DriverName: [],
        OilPrice: [],
        GoodsTakingDate: [],
        DepartureDate: [],
        Note: [],
        Total: [],
        Deff: [],
        DiffCost: [],
        CustomsDeclarationDate: [],
        CustomsDeclarationNo: [],
        DiscountMoney: [],
        SendThePrice: [],
        RouteAddess: [],
        DestinationTxt: [],
        DeliveryBillNo: []
      };
      // consignmentReport.Customer = report.CustomerName;
      // const consignmentGoodsTypeId = customerTruckingByConsignment?.ConsignmentGoodsTypeId;
      const consignmentGoodsTypeId = customerTruckingByConsignment?.GoodTypeId;
      const inputConsimant = CONSIGNMENT_TYPE_INPUT_IDS.includes(consignmentGoodsTypeId);
      consignmentReport.TotalPayment = calculateTotalPayment(customerTruckingByConsignment.TruckingPlan);

      customerTruckingByConsignment.TruckingPlan.forEach((plan, index) => {
        const transportCompany = plan.TransportCompanyInfo;
        const department = plan.DepartmentInfo;

        consignmentReport.DeliveryBillNo.push(plan.DeliveryBillNo);
        consignmentReport.Customer = [...consignmentReport.Customer, report.CustomerName];
        consignmentReport.ConsignmentCode.push(customerTruckingByConsignment.ConsignmentCode);
        consignmentReport.BillBookingNo.push(customerTruckingByConsignment.BillBookingNo);
        consignmentReport.TransportCompany.push(getCarOwnerName(department, transportCompany));
        consignmentReport.PlateNo.push(plan.PlateNo ? plan.PlateNo : '-');
        consignmentReport.StartingPoint.push(
          getStartingPoint(plan.Routes, { consignmentGoodTypeId: customerTruckingByConsignment.GoodTypeId })
        );
        consignmentReport.Destination.push(
          getDestination(plan.Routes, { consignmentGoodTypeId: customerTruckingByConsignment.GoodTypeId })
        );
        consignmentReport.RouteAddess.push(
          getRoute(plan.Routes, { consignmentGoodTypeId: customerTruckingByConsignment.GoodTypeId }, true)
        );
        consignmentReport.DestinationTxt.push(
          mapAddressNameWithPointType(
            detectPointsOnRoutes(plan.Routes, { consignmentGoodTypeId: customerTruckingByConsignment.GoodTypeId }),
            IS_DELIVERY_POINT
          )
        );
        consignmentReport.DeliveryDate.push(formmatDateToDDMMYYYYY(plan.DeliveryDate));
        consignmentReport.GoodCategory.push(customerTruckingByConsignment.GoodsCategoryName);
        consignmentReport.ContSerialNo.push(getContSerialNo(plan));
        consignmentReport.ReceiveWeight.push(plan.ReceiveWeight);
        consignmentReport.DeliveryWeight.push(plan.DeliveryWeight);
        consignmentReport.TruckingFee.push(plan.TruckingFee);
        consignmentReport.TruckingFeeContract.push(plan.TruckingFeeContract);
        consignmentReport.RentedTruckingFee.push(plan.RentedTruckingFee);
        consignmentReport.SavedShift.push(plan.OverTimePrice ? plan.OverTimePrice * plan.OverTime : 0);
        consignmentReport.TicketMoney.push(plan.TicketFee ? plan.TicketFee : 0);
        consignmentReport.MealMoney.push(plan.MealAllowance ? plan.MealAllowance : 0);
        consignmentReport.LawMoney.push(plan.LawFee ? plan.LawFee : 0);
        consignmentReport.IncurredMoney.push(plan.TyreFee ? plan.TyreFee : 0);
        consignmentReport.OtherMoney.push(plan.OtherFee ? plan.OtherFee : 0);
        consignmentReport.LiftingFees.push(plan.LiftOnPayment ? plan.LiftOnPayment : 0);
        consignmentReport.PuttingFees.push(plan.LiftOffPayment ? plan.LiftOffPayment : 0);
        consignmentReport.LawFees.push(plan.LawPayment ? plan.LawPayment : 0);
        consignmentReport.IncurredFees.push(plan.IncurredPayment ? plan.IncurredPayment : 0);
        consignmentReport.OtherFees.push(plan.OtherPayment ? plan.OtherPayment : 0);
        consignmentReport.ContCategory.push(getContCategory(plan));
        consignmentReport.OilMoney.push(plan.OilMoney ? Math.round(plan.OilMoney) : 0);
        consignmentReport.IncurredTransfer.push(plan.IncurredFee ? plan.IncurredFee : 0);
        consignmentReport.ContShellNo.push(plan.ContShellSerialNo ? plan.ContShellSerialNo : '');
        consignmentReport.PackageNo.push(plan.PackageQuantity ? plan.PackageQuantity : '');
        consignmentReport.LoadDistance.push(plan.LoadDistance ? plan.LoadDistance : '');
        consignmentReport.TravelAllowance.push(plan.TravelAllowance ? plan.TravelAllowance : '');
        consignmentReport.TravelAllowanceWithoutOtherFee.push(
          Math.round(((plan.TravelAllowance ?? 0) - (plan.OtherFee ?? 0)) * 100) / 100
        );
        consignmentReport.OtherFee.push(plan.OtherFee ? plan.OtherFee : '');
        consignmentReport.StandardOilTotal.push(plan.StandardOil ? Math.round(plan.StandardOil) : '');
        consignmentReport.DriverName.push(plan.Employee ? plan.Employee : '');
        consignmentReport.OilPrice.push(plan.OilPrice ? plan.OilPrice : '');
        consignmentReport.DepartureDate.push(plan.DepartureDate ? formmatDateToDDMMYYYYY(plan.DepartureDate) : '');
        consignmentReport.GoodsTakingDate.push(
          plan.GoodsTakingDate ? formmatDateToDDMMYYYYY(plan.GoodsTakingDate) : ''
        );
        consignmentReport.Note.push(plan.Note ? plan.Note : '');
        consignmentReport.Total.push(
          calculateTotalPayment(customerTruckingByConsignment.TruckingPlan)?.[index] +
            calculateInput(customerTruckingByConsignment.TruckingPlan)?.[index]
        );
        consignmentReport.Deff.push(caculatorDeffFee(plan.TruckingFee, plan.RentedTruckingFee));
        consignmentReport.DiffCost.push(caculatorDeffFee(plan.TruckingFeeContract, plan.TruckingFee));
        consignmentReport.CustomsDeclarationDate.push(
          formmatDateToDDMMYYYYY(customerTruckingByConsignment.CustomsDeclarationDate)
        );
        consignmentReport.CustomsDeclarationNo.push(customerTruckingByConsignment.CustomsDeclarationNo);
        consignmentReport.DiscountMoney.push(plan.DiscountMoney);
        consignmentReport.SendThePrice.push(
          caculatorDeffFee(plan.TruckingFeeContract, plan.TruckingFee + plan.DiscountMoney)
        );
      });

      consignmentReport.TypeConsignmentGoods = inputConsimant ? 'Hàng nhập' : 'Hàng xuất';
      consignmentReport.STT = pagination
        ? String((pagination.pageNo - 1) * pagination.pageSize + index + 1) + '.' + String(i + 1)
        : String(index + 1) + '.' + String(i + 1);
      consignmentReport.TotalTruckingFee = calculateProfit(customerTruckingByConsignment.TruckingPlan);
      consignmentReport.VAT = customerTruckingByConsignment.Vat;
      consignmentReport.TotalInput = calculateInput(customerTruckingByConsignment.TruckingPlan);
      consignmentReport.TotalOutput = calculateOutput(customerTruckingByConsignment.TruckingPlan);

      convertedReport.push(consignmentReport);
      // consignmentReport.ConsignmentCode = customerTruckingByConsignment.ConsignmentCode;
      // consignmentReport.VAT = customerTruckingByConsignment.TruckingPlan.map((plan) => (plan.VAT ? plan.VAT : ''));
      // consignmentReport.TotalTruckingFee = sum(...consignmentReport.TruckingFee);
      consignmentReport.VatFee =
        (consignmentReport?.TotalInput?.reduce((total, index) => total + index || 0, 0) * +consignmentReport.VAT || 0) /
        100;
    });
  }

  return convertedReport;
}

function calculateTotalPayment(plan) {
  const total = plan.map((item) => {
    const LiftOnPayment = item.LiftOnPayment ? item.LiftOnPayment : 0;
    const LiftOffPayment = item.LiftOffPayment ? item.LiftOffPayment : 0;
    const LawPayment = item.LawPayment ? item.LawPayment : 0;
    const IncurredPayment = item.IncurredPayment ? item.IncurredPayment : 0;
    const OtherPayment = item.OtherPayment ? item.OtherPayment : 0;
    return LiftOnPayment + LiftOffPayment + LawPayment + IncurredPayment + OtherPayment;
  });
  return total;
}

function calculateInput(plan) {
  const total = plan.map((item) => {
    const TruckingFee = item.TruckingFee ? item.TruckingFee : 0;
    const OverTime = item.OverTime ? item.OverTime : 0;
    const OverTimePrice = item.OverTimePrice ? item.OverTimePrice : 0;
    const SavedShift = OverTime * OverTimePrice;
    // const IncurredTransfer = item.IncurredFee ? item.IncurredFee : 0;
    return TruckingFee + SavedShift;
  });
  return total;
}

function calculateOutput(plan) {
  const total = plan.map((item) => {
    const RentedTruckingFee = item.RentedTruckingFee ? item.RentedTruckingFee : 0;
    const OtherFee = item.OtherFee ? item.OtherFee : 0;
    const OilMoney = item.OilMoney ? item.OilMoney : 0;
    const TicketFee = item.TicketFee ? item.TicketFee : 0;
    const MealAllowance = item.MealAllowance ? item.MealAllowance : 0;
    const LawFee = item.LawFee ? item.LawFee : 0;
    const IncurredMoney = item.TyreFee ? item.TyreFee : 0;
    return RentedTruckingFee + OtherFee + OilMoney + TicketFee + MealAllowance + LawFee + IncurredMoney;
  });
  return total;
}

function calculateProfit(plan) {
  const total = plan.map((item) => {
    //input
    const TruckingFee = item.TruckingFee ? item.TruckingFee : 0;
    const OverTime = item.OverTime ? item.OverTime : 0;
    const OverTimePrice = item.OverTimePrice ? item.OverTimePrice : 0;
    const SavedShift = OverTime * OverTimePrice;
    // const IncurredTransfer = item.IncurredFee ? item.IncurredFee : 0;

    //output
    const RentedTruckingFee = item.RentedTruckingFee ? item.RentedTruckingFee : 0;
    const OtherFee = item.OtherFee ? item.OtherFee : 0;
    const OilMoney = item.OilMoney ? item.OilMoney : 0;
    const TicketFee = item.TicketFee ? item.TicketFee : 0;
    const MealAllowance = item.MealAllowance ? item.MealAllowance : 0;
    const LawFee = item.LawFee ? item.LawFee : 0;
    const IncurredMoney = item.TyreFee ? item.TyreFee : 0;
    return Math.round(
      TruckingFee +
        SavedShift -
        (RentedTruckingFee + OtherFee + OilMoney + TicketFee + MealAllowance + LawFee + IncurredMoney)
    );
  });
  return total;
}

function preprocessingTruckingFeeReportByTransportCompany(report, index, pagination) {
  const convertedReport = [];
  if (!isNull(report.TransportCompanyReport)) {
    report.TransportCompanyReport.forEach((transportCompanyReportByConsignment, i) => {
      const consignmentReport = {};
      consignmentReport.TransportCompany = getCarOwnerName(report.DepartmentInfo, report.TransportCompanyInfo);
      const consignmentGoodsTypeId = transportCompanyReportByConsignment.ConsignmentGoodsTypeId;
      const inputConsimant = CONSIGNMENT_TYPE_INPUT_IDS.includes(consignmentGoodsTypeId);
      consignmentReport.TypeConsignmentGoods = inputConsimant ? 'Hàng nhập' : 'Hàng xuất';
      //thay 1
      consignmentReport.StartingPoint = transportCompanyReportByConsignment.TruckingPlan.map((plan) => {
        return getStartingPoint(plan.Routes, { consignmentGoodTypeId: transportCompanyReportByConsignment.GoodTypeId });
      });
      consignmentReport.Destination = transportCompanyReportByConsignment.TruckingPlan.map((plan) =>
        getDestination(plan.Routes, { consignmentGoodTypeId: transportCompanyReportByConsignment.GoodTypeId })
      );
      consignmentReport.RouteAddress = transportCompanyReportByConsignment.TruckingPlan.map((plan) =>
        getRoute(plan.Routes, { consignmentGoodTypeId: transportCompanyReportByConsignment.GoodTypeId }, true)
      );
      consignmentReport.DestinationTxt = transportCompanyReportByConsignment.TruckingPlan.map((plan) =>
        mapAddressNameWithPointType(
          detectPointsOnRoutes(plan.Routes, { consignmentGoodTypeId: transportCompanyReportByConsignment.GoodTypeId }),
          IS_DELIVERY_POINT
        )
      );

      consignmentReport.Customer = transportCompanyReportByConsignment.TruckingPlan.map(
        (plan) => transportCompanyReportByConsignment.CustomerName
      );
      consignmentReport.DeliveryBillNo = transportCompanyReportByConsignment.TruckingPlan.map(
        (plan) => plan.DeliveryBillNo
      );
      consignmentReport.GoodsTakingDate = transportCompanyReportByConsignment.TruckingPlan.map((plan) =>
        formmatDateToDDMMYYYYY(plan.GoodsTakingDate)
      );
      consignmentReport.ConsignmentCode = transportCompanyReportByConsignment.ConsignmentCode;
      consignmentReport.PlateNo = transportCompanyReportByConsignment.TruckingPlan.map((plan) =>
        plan.PlateNo ? plan.PlateNo : '-'
      );
      consignmentReport.DeliveryDate = transportCompanyReportByConsignment.TruckingPlan.map((plan) =>
        formmatDateToDDMMYYYYY(plan.DeliveryDate)
      );
      consignmentReport.GoodCategory = transportCompanyReportByConsignment.TruckingPlan.map(
        (plan) => transportCompanyReportByConsignment.GoodsCategoryName
      );
      consignmentReport.ContSerialNo = transportCompanyReportByConsignment.TruckingPlan.map((plan) =>
        getContSerialNo(plan)
      );
      consignmentReport.ReceiveWeight = transportCompanyReportByConsignment.TruckingPlan.map(
        (plan) => plan.ReceiveWeight
      );
      consignmentReport.DeliveryWeight = transportCompanyReportByConsignment.TruckingPlan.map(
        (plan) => plan.DeliveryWeight
      );
      consignmentReport.TruckingFee = transportCompanyReportByConsignment.TruckingPlan.map((plan) => plan.TruckingFee);
      consignmentReport.TruckingFeeContract = transportCompanyReportByConsignment.TruckingPlan.map(
        (plan) => plan.TruckingFeeContract
      );
      consignmentReport.RentedTruckingFee = transportCompanyReportByConsignment.TruckingPlan.map(
        (plan) => plan.RentedTruckingFee
      );
      consignmentReport.STT = pagination
        ? String((pagination.pageNo - 1) * pagination.pageSize + index + 1) + '.' + String(i + 1)
        : String(index + 1) + '.' + String(i + 1);

      consignmentReport.Deff = transportCompanyReportByConsignment.TruckingPlan.map((plan) =>
        caculatorDeffFee(plan.TruckingFee, plan.RentedTruckingFee)
      );
      consignmentReport.DiffCost = transportCompanyReportByConsignment.TruckingPlan.map((plan) =>
        caculatorDeffFee(plan.TruckingFeeContract, plan.TruckingFee)
      );
      consignmentReport.VAT = transportCompanyReportByConsignment.Vat ?? '';
      consignmentReport.TotalTruckingFee = sum(...consignmentReport.TruckingFee);
      consignmentReport.BillBookingNo = transportCompanyReportByConsignment.TruckingPlan.map(
        (plan) => transportCompanyReportByConsignment.BillBookingNo
      );
      consignmentReport.CustomsDeclarationDate = transportCompanyReportByConsignment.TruckingPlan.map((plan) =>
        formmatDateToDDMMYYYYY(transportCompanyReportByConsignment.CustomsDeclarationDate)
      );
      consignmentReport.CustomsDeclarationNo = transportCompanyReportByConsignment.TruckingPlan.map(
        (plan) => transportCompanyReportByConsignment.CustomsDeclarationNo
      );
      convertedReport.push(consignmentReport);
    });
  }

  return convertedReport;
}

function mappingTruckingFeeReportsDeliverySummary(report, index, pagination, extendParams) {
  const convertedReport = [];
  if (!isNull(report.DetailTruckingFeeListByCustomer) && report?.DetailTruckingFeeListByCustomer?.length > 0) {
    // console.log(report.DetailTruckingFeeListByCustomer);
    report.DetailTruckingFeeListByCustomer.forEach((DetailTruckingFeeListByCustomer, i) => {
      const consignmentReport = { ...DetailTruckingFeeListByCustomer };

      const incurredFee = DetailTruckingFeeListByCustomer.IncurredFee ? DetailTruckingFeeListByCustomer.IncurredFee : 0;
      const overTime = DetailTruckingFeeListByCustomer.OverTime ? DetailTruckingFeeListByCustomer.OverTime : 0;
      const overTimePrice = DetailTruckingFeeListByCustomer.OverTimePrice
        ? DetailTruckingFeeListByCustomer.OverTimePrice
        : 0;
      const consignmentGoodsTypeId = DetailTruckingFeeListByCustomer?.Consignment?.ConsignmentGoodsTypeId;
      const inputConsimant = CONSIGNMENT_TYPE_INPUT_IDS.includes(consignmentGoodsTypeId);

      consignmentReport.Route = getRoute(DetailTruckingFeeListByCustomer.Routes, {
        consignmentGoodTypeId: DetailTruckingFeeListByCustomer.GoodTypeId
      });
      consignmentReport.RouteAddress = getRoute(
        DetailTruckingFeeListByCustomer.Routes,
        {
          consignmentGoodTypeId: DetailTruckingFeeListByCustomer.GoodTypeId
        },
        true
      );
      consignmentReport.DestinationTxt = mapAddressNameWithPointType(
        detectPointsOnRoutes(DetailTruckingFeeListByCustomer.Routes, {
          consignmentGoodTypeId: DetailTruckingFeeListByCustomer.GoodTypeId
        }),
        IS_DELIVERY_POINT
      );

      consignmentReport.TypeConsignmentGoods = inputConsimant ? 'Hàng nhập' : 'Hàng xuất';
      consignmentReport.CustomerName = report.CustomerName;
      consignmentReport.DeliveryDate = DetailTruckingFeeListByCustomer.DeliveryDate
        ? moment(DetailTruckingFeeListByCustomer.DeliveryDate).format('DD-MM-yyyy')
        : '';
      consignmentReport.TruckingStartDate = DetailTruckingFeeListByCustomer.DepartureDate
        ? moment(DetailTruckingFeeListByCustomer.DepartureDate).format('DD-MM-yyyy')
        : '';
      consignmentReport.GoodsTakingDate = DetailTruckingFeeListByCustomer.GoodsTakingDate
        ? moment(DetailTruckingFeeListByCustomer.GoodsTakingDate).format('DD-MM-yyyy')
        : '';
      consignmentReport.Car = DetailTruckingFeeListByCustomer.PlateNo;

      consignmentReport.ContractCost = DetailTruckingFeeListByCustomer.TruckingFeeContract
        ? DetailTruckingFeeListByCustomer.TruckingFeeContract
        : 0;
      consignmentReport.Note = DetailTruckingFeeListByCustomer.Note ? DetailTruckingFeeListByCustomer.Note : '';
      consignmentReport.TotalFee = DetailTruckingFeeListByCustomer.TotalFee
        ? DetailTruckingFeeListByCustomer.TotalFee
        : 0;
      consignmentReport.IncurredFee = parseInt(incurredFee) + parseInt(overTime) * parseInt(overTimePrice);

      consignmentReport.PaymentFee = DetailTruckingFeeListByCustomer.PaymentFee
        ? DetailTruckingFeeListByCustomer.PaymentFee
        : 0;

      const ContSerialNo2 = DetailTruckingFeeListByCustomer.ContSerialNo2
        ? DetailTruckingFeeListByCustomer.ContSerialNo2
        : '';
      const ContSerialNo1 = DetailTruckingFeeListByCustomer.ContSerialNo1
        ? ContSerialNo2
          ? `${DetailTruckingFeeListByCustomer.ContSerialNo1}`
          : DetailTruckingFeeListByCustomer.ContSerialNo1
        : '';
      consignmentReport.ContNo = ContSerialNo1 + (ContSerialNo1 && ContSerialNo2 ? ', ' : '') + ContSerialNo2;
      const ContCategory2 = DetailTruckingFeeListByCustomer.ContCategory2
        ? DetailTruckingFeeListByCustomer.ContCategory2
        : DetailTruckingFeeListByCustomer.FullContCategory2 ?? '';
      const ContCategory1 = DetailTruckingFeeListByCustomer.ContCategory1
        ? DetailTruckingFeeListByCustomer.ContCategory1
        : DetailTruckingFeeListByCustomer.FullContCategory1 ?? '';
      consignmentReport.ContType = ContCategory1 + (ContCategory1 && ContCategory2 ? ', ' : '') + ContCategory2;

      const CustomerAdvance = DetailTruckingFeeListByCustomer.AdvancesPaidByCustomers
        ? DetailTruckingFeeListByCustomer.AdvancesPaidByCustomers
        : 0;

      consignmentReport.Remain =
        consignmentReport.TotalFee - (DetailTruckingFeeListByCustomer?.ReceiveTruckingFeeDate ? CustomerAdvance : 0);
      consignmentReport.Status = DetailTruckingFeeListByCustomer.ReceiveStatus
        ? DetailTruckingFeeListByCustomer.ReceiveStatus.StatusName
        : '';
      consignmentReport.BillBookingNo = DetailTruckingFeeListByCustomer.Consignment?.BillBookingNo;
      consignmentReport.CustomsDeclarationDate = formmatDateToDDMMYYYYY(
        DetailTruckingFeeListByCustomer.Consignment?.CustomsDeclarationDate
      );
      consignmentReport.CustomsDeclarationNo = DetailTruckingFeeListByCustomer.Consignment?.CustomsDeclarationNo;
      const TotalCustomeFee = DetailTruckingFeeListByCustomer.Consignment?.CustomerSettlementCustomClearance ?? 0;
      const TruckingCount = DetailTruckingFeeListByCustomer.Consignment?.TruckingCount ?? 1;
      consignmentReport.CustomeFee = Math.round(TotalCustomeFee / TruckingCount);

      consignmentReport.Vat = (consignmentReport.TotalFee * DetailTruckingFeeListByCustomer.Consignment?.Vat) / 100;
      consignmentReport.Total = consignmentReport.Vat + consignmentReport.TotalFee;
      // consignmentReport.TotalTruckingFee = sum(...consignmentReport.TruckingFee);
      consignmentReport.STT = pagination
        ? String((pagination.pageNo - 1) * pagination.pageSize + index + 1) + '.' + String(i + 1)
        : String(index + 1) + '.' + String(i + 1);
      consignmentReport.CustomerName = report.CustomerName;
      consignmentReport.CustomerAdvance = pagination ? (
        <InputTable
          value={formatNumberToReadableString(CustomerAdvance)}
          fieldName="AdvancesPaidByCustomers"
          type="price"
          item={DetailTruckingFeeListByCustomer}
          handleSubmit={extendParams?.handleSubmit}
        />
      ) : (
        formatNumberToReadableString(CustomerAdvance)
      );
      consignmentReport.CustomerPaymentReceiver = pagination ? (
        <SelectEditTable
          value={DetailTruckingFeeListByCustomer?.CustomerPaymentReceiver?.Id}
          item={DetailTruckingFeeListByCustomer}
          fieldName="CustomerPaymentReceiverId"
          options={extendParams?.employees}
          placeholder="Chọn người nhận tiền"
          handleSubmit={extendParams?.handleSubmit}
        />
      ) : DetailTruckingFeeListByCustomer?.CustomerPaymentReceiver ? (
        DetailTruckingFeeListByCustomer?.CustomerPaymentReceiver?.FirstName +
        ' ' +
        DetailTruckingFeeListByCustomer?.CustomerPaymentReceiver?.LastName
      ) : (
        ''
      );
      consignmentReport.CustomerPaymentReceiver2 = DetailTruckingFeeListByCustomer.CustomerPaymentReceiver
        ? DetailTruckingFeeListByCustomer?.CustomerPaymentReceiver?.FirstName +
          ' ' +
          DetailTruckingFeeListByCustomer?.CustomerPaymentReceiver?.LastName
        : '';
      consignmentReport.CustomerPaymentDate = pagination ? (
        <DateInputTable
          value={DetailTruckingFeeListByCustomer?.SettlementPaymentDate?.slice(0, 10)}
          item={DetailTruckingFeeListByCustomer}
          fieldName="SettlementPaymentDate"
          handleSubmit={extendParams?.handleSubmit}
        />
      ) : (
        DetailTruckingFeeListByCustomer?.SettlementPaymentDate?.slice(0, 10)
      );
      convertedReport.push(consignmentReport);
    });
  }
  return convertedReport;
}
