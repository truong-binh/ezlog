import React, { Fragment } from 'react';
import { Col, Label, Row, Table } from 'reactstrap';
import { formatNumberToReadableString, numberOf, toFloat } from 'commons/MathUtils';
import { getValue } from 'commons/SelectUtils';
import {
  caculatorTotalColumns,
  composePlateNo,
  composeRouteName,
  detectPointsOnRoutes,
  formmatDateToDDMMYYYYY,
  getDestination,
  getModeSettings,
  getRoute,
  groupByLodash,
  isEmptyArray,
  isNull,
  isNullOrEmpty,
  mapAddressNameWithPointType,
  unique
} from 'commons/utils';
import { fommatCurrency } from 'commons/ValidateEditable';
import {
  AVERAGE_OF_PAYMENT_BEHAFT_BY_TRUCKING,
  GROUP_SETTING_INFOS,
  IS_DELIVERY_POINT,
  IS_PACKING_POINT,
  SERVICE_REPORT_BY_TRUCKING,
  TRUCKING_TYPE
} from 'const/common';
import _ from 'lodash';
import moment from 'moment';

export function preprocessingSettlementCustomerEx2(reports, pagination, allSettingInfos) {
  const convertedReports = reports.map((report, index) =>
    preprocessingTransportFees(report, index, pagination, allSettingInfos)
  );
  return convertedReports;
}

export function preprocessingSettlementCustomerEx1(reports, pagination, allSettingInfos) {
  if (isNull(reports) || !Array.isArray(reports)) return [];
  const data = reports.filter((el) => {
    return !isEmptyArray(el.AdvanceOnConsignments);
  });

  if (isNull(data) || !Array.isArray(data)) return [];
  const reportsResult = data.map((report, index) => {
    const customsDeclarationNo = report?.CustomsDeclarationNo ?? null;
    const AdvanceOnConsignments = report?.AdvanceOnConsignments?.filter(
      (item) => item.FeeCategoryId === PAY_ON_BEHALF_FEE_ID
    );
    return {
      ...report,
      no: pagination ? pagination.pageSize * (pagination.pageNo - 1) + index + 1 : index + 1,
      Date: formmatDateToDDMMYYYYY(report.CustomsDeclarationDate),
      Cont: <>{splitRow(customsDeclarationNo)}</>,
      GoodType: report.Type ?? '',
      Content:
        AdvanceOnConsignments?.map((el, i) => {
          return el.FeeName ? el.FeeName ?? '' : el.StandardFeeName ?? '';
        }) ?? [],
      ContainerType: report?.ContCategoryName ? `${report.ContCategoryName}       ` : '',
      BillDate:
        AdvanceOnConsignments?.map((el, i) => {
          return formmatDateToDDMMYYYYY(el.SettlementDate) ?? '';
        }) ?? [],
      BillNo:
        AdvanceOnConsignments?.map((el, i) => {
          return el.BillNo ?? '';
        }) ?? [],
      Total:
        AdvanceOnConsignments?.map((el, i) => {
          return el.ContractTotalAmount ?? '';
        }) ?? [],
      Note:
        AdvanceOnConsignments?.map((el, i) => {
          return el.Note ?? '';
        }) ?? [],
      DateImport:
        AdvanceOnConsignments?.map((el, i) => {
          return formmatDateToDDMMYYYYY(el.DateImport) ?? '';
        }) ?? [],
      TotalAmount: caculatorTotalColumns(AdvanceOnConsignments ?? [], 'ContractTotalAmount'),
      CreateDate: formmatDateToDDMMYYYYY(report.CreatedDate),
      BillBookingNo: report.BillBookingNo ?? ''
    };
  });
  return reportsResult;
}

// const TRANSPORT_FEE_TYPE = 4;
// const OVERTIME_FEE_NAME = 'Lưu ca';

// function filterFeeEmpty(report) {
//   if (report && report.AdvanceOnConsignments) {
//     let checkId = '';
//     const filterFeeNotEmpty = report.AdvanceOnConsignments.filter((el) => {
//       const isTransportFeeEmpty = el.FeeCategoryId === TRANSPORT_FEE_TYPE;
//       if (checkId === el?.TruckingPlan?.Id) {
//         return false;
//       } else {
//         checkId = el?.TruckingPlan?.Id;
//         return isTransportFeeEmpty;
//       }
//     });
//     return { ...report, AdvanceOnConsignments: filterFeeNotEmpty };
//   } else {
//     return {};
//   }
// }

// function getRoute(addingfee) {
//   const list = getAddingFee(addingfee);
//   if (isEmptyArray(list)) {
//     return '';
//   } else {
//     const RouteObj = _.minBy(list, 'SortIndex');
//     const start = RouteObj?.StartingPoint?.RelatedAddress
//       ? RouteObj?.StartingPoint?.RelatedAddress
//       : RouteObj?.StartingPoint?.Address ?? '';
//     const end = RouteObj?.Destination?.Address ?? '';
//     const route = start + '-' + end;
//     const moving = [];
//     for (let i = 1; i < list?.length - 1; i++) {
//       moving.push(list[i].Destination?.Address ?? '');
//     }
//     return (
//       <span>
//         {route}
//         {moving?.length >= 1 ? (
//           <span>
//             <br />
//             {moving.join(', ')}
//           </span>
//         ) : null}
//       </span>
//     );
//   }
// }

export function preprocessingSettlementCustomerEx4(reports, pagination) {
  if (isNull(reports) || !Array.isArray(reports)) return [];
  const reportsResult = reports.map((report, index) => {
    const IncurredFee = report.IncurredFee ? report.IncurredFee : 0;
    const OverTimePrice = report.OverTimePrice ? report.OverTimePrice : 0;
    const OverTime = report.OverTime ? report.OverTime : 0;
    const TruckingFeeContract = report.TruckingFeeContract ? report.TruckingFeeContract : 0;

    const LiftOnPayment = report.LiftOnPayment ?? 0;
    const LiftOffPayment = report.LiftOffPayment ?? 0;

    const LawPayment = report.LawPayment ?? 0;
    const IncurredPayment = report.IncurredPayment ?? 0;
    const OtherPayment = report.OtherPayment ?? 0;
    const ConsignmentCode = report?.Consignment?.ConsignmentCode ?? '';
    const BillBookingNo = report?.Consignment?.BillBookingNo ?? '';
    const TyreFee = report.TyreFee ?? 0;
    const VAT = report?.Consignment?.Vat ?? 0;
    const TotalTruckingFeeNoVat = report.TruckingFee ?? 0;
    const TotalTruckingFee = TotalTruckingFeeNoVat + (TotalTruckingFeeNoVat * VAT) / 100;
    const IncurredTruckingFee = report?.IncurredTruckingFee || 0;
    const IncurredFees =
      IncurredFee +
      OverTimePrice * OverTime +
      //LiftOnPayment + // nâng hàng
      //LiftOffPayment + // hạ hàng
      LawPayment +
      IncurredPayment +
      OtherPayment;

    const OverTimeMoney = OverTimePrice * OverTime;

    const Route = getRoute(report?.ListAddingFee, {
      consignmentGoodTypeId: getValue(report?.Consignment?.ConsignmentGoodsType?.Id)
    });
    const RouteAddress = getRoute(
      report?.ListAddingFee,
      {
        consignmentGoodTypeId: getValue(report?.Consignment?.ConsignmentGoodsType?.Id)
      },
      true
    );
    const DestinationTxt = mapAddressNameWithPointType(
      detectPointsOnRoutes(report?.ListAddingFee, {
        consignmentGoodTypeId: getValue(report?.Consignment?.ConsignmentGoodsType?.Id)
      }),
      IS_DELIVERY_POINT
    );
    return {
      ...report,
      no: pagination ? pagination.pageSize * (pagination.pageNo - 1) + index + 1 : index + 1,
      Date: report.DepartureDate ? formmatDateToDDMMYYYYY(report.DepartureDate) : '',
      IncurredFees: IncurredFees,
      Fees: TruckingFeeContract,
      Total: TruckingFeeContract + IncurredFees + LiftOnPayment + LiftOffPayment + IncurredTruckingFee + TyreFee,
      CarsNo: composePlateNo(report.TractorTrailer ?? ''),
      ContSerials: concatContSerialNo(report ?? null),
      ContAmount: concatContCategory(report ?? null),
      Route: Route,
      RouteAddress,
      DestinationTxt,
      Note: report?.Note || report?.TruckingNote || '',
      ReceiveWeight: formatNumberToReadableString(report.ReceiveWeight),
      DeliveryWeight: formatNumberToReadableString(report.DeliveryWeight),
      LiftOnPayment,
      LiftOffPayment,
      IncurredFee,
      OverTimeMoney,
      ConsignmentCode,
      LawPayment,
      IncurredPayment,
      OtherPayment,
      BillBookingNo,
      TyreFee,
      VAT,
      TotalTruckingFeeNoVat,
      TotalTruckingFee
    };
  });
  return reportsResult;
}

function splitRow(value) {
  const arr = value ? (Array.isArray(value) ? value : value.split(',')) : [];
  let arrCopied = [...arr];
  arr.forEach((el, i) => {
    const element = (
      <>
        <span key={i}>{el}</span>
        <br />
      </>
    );
    arrCopied[i] = element;
  });
  return arrCopied;
}

// function getAddingFee(addingfee) {
//   if (isNull(addingfee) || isEmptyArray(addingfee)) return [];
//   const fees = addingfee.filter((el) => {
//     return !el.IsCancel;
//   });
//   return fees;
// }

// function getRouteByAddingFee(addingfee) {
//   const list = getAddingFee(addingfee);
//   if (isEmptyArray(list)) {
//     return '';
//   } else {
//     return getRouteName(list[0]);
//   }
// }

// function getRouteName(routes) {
//   const start = routes?.StartingPoint?.Address ?? '';
//   const end = routes?.Destination?.Address ?? '';
//   const route = start + '-' + end;
//   return route;
// }

function checkCount(avg1, avg2) {
  if (avg1) {
    if (avg2) {
      return 2;
    }
    return 1;
  }
}

function getWeightValue(item) {
  const truckingType = item?.Consignment?.TruckingTypeId ?? null;
  if (!truckingType) return 0;
  const truckingTypeIsCont = truckingType === TRUCKING_TYPE.CONT;
  const ReceiveWeight = item?.ReceiveWeight ?? 0;
  let count = 0;
  if (truckingTypeIsCont) {
    const cont1 = item?.ContSerialNoId1 ?? null;
    const cont2 = item?.ContSerialNoId2 ?? null;
    const fullCont1 = item?.FullContCategoryId1 ?? null;
    const fullCont2 = item?.FullContCategoryId2 ?? null;
    if (cont1) {
      count = checkCount(cont1, cont2);
    } else {
      count = checkCount(fullCont1, fullCont2);
    }
  } else {
    count = ReceiveWeight;
  }
  return count;
}

function concatContSerialNo(report) {
  const contSerialNo1 = report?.ContSerialNo1?.ContSerialNo ?? '';
  const contSerialNo2 = report?.ContSerialNo2?.ContSerialNo ?? '';
  const cont = contSerialNo2 ? contSerialNo1 + ' ,' + contSerialNo2 : contSerialNo1;
  return cont;
}

function concatContCategory(report) {
  const FullContCategory1 = report?.FullContCategory1
    ? report?.FullContCategory1
    : report?.ContSerialNo1?.ContCategory?.Abbr ?? '';
  const FullContCategory2 = report?.FullContCategory2
    ? report?.FullContCategory2
    : report?.ContSerialNo2?.ContCategory?.Abbr ?? '';
  const cont = FullContCategory2 ? FullContCategory1 + ' ,' + FullContCategory2 : FullContCategory1;
  return cont;
}

// function mapTruckingPlan(plans) {
//   if (isNullOrEmpty(plans)) return [];
//   const results = plans.map((el, i) => {
//     return {
//       cont: concatContSerialNo(el),
//       car: composePlateNo(el.TractorTrailer)
//     };
//   });
//   return results;
// }

function preprocessingTransportFees(report, index, pagination, allSettingInfos) {
  const modeSetting = getModeSettings(
    allSettingInfos,
    GROUP_SETTING_INFOS.Service_Report_By_Trucking.GroupId,
    GROUP_SETTING_INFOS.Service_Report_By_Trucking.Name
  );
  const serviceReportByTrucking = modeSetting === SERVICE_REPORT_BY_TRUCKING.ByTrucking;
  if (isNull(report)) return {};
  // const plateNo = report?.TractorTrailer?.PlateNo ?? '';
  // const prePlateNo = report?.TractorTrailer?.PrePlateNo ?? '';
  const receiveWeight = report?.ReceiveWeight ?? 0;
  const deliveryWeight = report?.DeliveryWeight ?? 0;
  //   const truckingTypeIsCont = report?.Consignment?.TruckingTypeId === ODR_MNG_INPUT_TRUCKING_TYPE_OPTIONS[1].value;
  const liftOnPayment = report?.LiftOnPayment ?? 0;
  const liftOffPayment = report?.LiftOffPayment ?? 0;
  const lawPayment = report?.LawPayment ?? 0;
  const incurredPayment = report?.IncurredPayment ?? 0;
  const otherPayment = report?.OtherPayment ?? 0;
  const serviceFee =
    parseInt(liftOnPayment) +
    parseInt(liftOffPayment) +
    parseInt(lawPayment) +
    parseInt(incurredPayment) +
    parseInt(otherPayment);
  //   const truckingFeeContract = report.TruckingFeeContract ? report.TruckingFeeContract : 0;
  //   const incurredFee = report.IncurredFee ? report.IncurredFee : 0;
  const diff = parseFloat(deliveryWeight) - parseFloat(receiveWeight);
  const cont = concatContSerialNo(report);
  const customClearanceServices = report?.CustomClearanceServices ?? 0;
  const count = getWeightValue(report);
  const serviceFeeDisplay = serviceReportByTrucking ? customClearanceServices * parseInt(count) : serviceFee;

  const Car = composePlateNo(report?.TractorTrailer);
  const no = pagination ? pagination.pageSize * (pagination.pageNo - 1) + index + 1 : index + 1;
  const Diff = Math.round(diff * 100) / 100;
  let UnitPrice = report.ContractBulkUnitPrice ?? 0;
  UnitPrice = Math.round(UnitPrice * 10) / 10;
  let TransportFee = report.TruckingFeeContract ? report.TruckingFeeContract : 0;
  TransportFee = Math.round(TransportFee * 10) / 10;
  let ExtendsFee = report.IncurredFee + report.IncurredTruckingFee + report.OverTime * report.OverTimePrice || 0;
  ExtendsFee = Math.round(ExtendsFee * 10) / 10;
  //route
  const Content = getRoute(report?.ListAddingFee, {
    consignmentGoodTypeId: report?.Consignment?.ConsignmentGoodsType?.Id
  });
  const ConsignmentCode = report?.Consignment?.ConsignmentCode ?? '';
  let consignmentReport = {
    ...report,
    ConsignmentCode,
    no,
    Car,
    Content,
    Diff,
    UnitPrice,
    TransportFee,
    ExtendsFee,
    ServiceFee: Math.round(serviceFeeDisplay * 10) / 10,
    Total: Math.round((parseInt(serviceFeeDisplay) + TransportFee + parseInt(ExtendsFee)) * 10) / 10,
    Date: report.DepartureDate ? formmatDateToDDMMYYYYY(report.DepartureDate) : '',
    Note: cont
    // index: no
  };

  return consignmentReport;
}

export function preprocessingSettlementCustomerEx3(reports, pagination, allSettingInfos) {
  const modeSetting = getModeSettings(
    allSettingInfos,
    GROUP_SETTING_INFOS.Average_Of_Payment_Behalf_By_Trucking.GroupId,
    GROUP_SETTING_INFOS.Average_Of_Payment_Behalf_By_Trucking.Name
  );
  const avergareOfPaymentBehaft = modeSetting === AVERAGE_OF_PAYMENT_BEHAFT_BY_TRUCKING.ByTrucking;
  if (isNull(reports) || !Array.isArray(reports)) return [];
  const filteredReports = _.uniqBy(reports, 'Id');
  const reportsResult = filteredReports.map((report, index) => {
    const paymentBehalfByTrucking = report?.PaymentBehalfByTrucking ?? 0;
    const paymentFee = avergareOfPaymentBehaft ? Math.round(paymentBehalfByTrucking) : report.PaymentBehalf ?? 0;
    let transportFee = report?.IncurredFee || 0;
    if (report.ListAddingFee && report.ListAddingFee.length) {
      const TruckingFeeContractTotal = report.ListAddingFee.reduce((sum, route) => {
        return sum + route?.TruckingFeeContract;
      }, 0);
      transportFee += TruckingFeeContractTotal;
    }
    transportFee += report?.OverTimeMoney;
    const total = paymentFee + transportFee;
    const contSerialNo1 =
      report && report.ConsignmentContainers ? report?.ConsignmentContainers[0]?.ContSerialNo ?? '' : '';
    const contSerialNo2 =
      report && report.ConsignmentContainers ? report?.ConsignmentContainers[1]?.ContSerialNo ?? '' : '';
    const contSerialNoCategory1 =
      report && report.ConsignmentContainers
        ? report?.ConsignmentContainers[0]?.ContCategory?.ContCategoryName ?? ''
        : '';
    const contSerialNoCategory2 =
      report && report.ConsignmentContainers
        ? report?.ConsignmentContainers[1]?.ContCategory?.ContCategoryName ?? ''
        : '';
    const cont = contSerialNo2 ? contSerialNo1 + ' ,' + contSerialNo2 : contSerialNo1;
    const contCategory = contSerialNoCategory2
      ? contSerialNoCategory1 + ' ,' + contSerialNoCategory2
      : contSerialNoCategory1;
    const ConsignmentGoodsType = report?.SysConsignmentGoodsType?.ConsignmentGoodsType;
    const Content = getRoute(report?.ListAddingFee, {
      consignmentGoodTypeId: report?.SysConsignmentGoodsType?.Id
    });

    return {
      ...report,
      no: pagination ? pagination.pageSize * (pagination.pageNo - 1) + index + 1 : index + 1,
      Date: formmatDateToDDMMYYYYY(report.DepartureDate),
      Cont: report.PlateNo ?? '',
      GoodType: report.Type ?? '',
      Content: Content,
      Container: cont,
      PaymentFee: paymentFee,
      // TransportFee: report.TruckingFee ?? 0,
      TransportFee: transportFee,
      Total: total,
      TotalAmount: total,
      Note: contCategory,
      ConsignmentGoodsType: ConsignmentGoodsType
    };
  });
  return reportsResult;
}

export const getTimeBill = () => {
  let date = new Date();
  let dateCurrent = date.getDate();
  let monthCurrent = date.getMonth() + 1;
  let yearCurrent = date.getFullYear();
  let result = {
    date: dateCurrent < 10 ? '0' + dateCurrent : dateCurrent,
    month: monthCurrent < 10 ? '0' + monthCurrent : monthCurrent,
    year: yearCurrent
  };
  return result;
};
const dateReport = `Ngày ${getTimeBill().date} tháng ${getTimeBill().month} năm ${getTimeBill().year}`;
const monthReport = `Tháng ${getTimeBill().month} năm ${getTimeBill().year}`;
const dotReportEmpty = '................';

export const extendsInfoDocumentForSample2 = {
  header: {
    title: 'BẢNG KÊ THANH TOÁN CƯỚC VẬN TẢI',
    index: `Số ${dotReportEmpty}  Ngày ${dotReportEmpty}`,
    contractTitle: '',
    isRenderMonthIndex: false,
    isRenderMonthTitle: true
  },
  customer: {
    title: 'Kính gửi',
    des: 'Trân trọng gửi đến Quý công ty BẢNG KÊ THANH TOÁN CƯỚC VẬN TẢI như sau:',
    address: 'Địa chỉ',
    tax: ''
  },
  contentPayment: {
    title: ''
  },
  sign: {
    isInternal: false
  }
};

export const extendsInfoDocumentForSample1 = {
  header: {
    title: 'QUYẾT TOÁN CHI HỘ',
    index: monthReport,
    isRenderMonthIndex: false,
    isRenderMonthTitle: true
  },
  customer: {
    title: 'Kính gửi',
    des: 'Trân trọng gửi đến Quý công ty bảng Quyết toán như sau:',
    address: 'Địa chỉ',
    tax: '',
    consignment: 'Mã lô'
  },
  contentPayment: {
    title: ''
  },
  sign: {
    isInternal: false
  }
};

export const extendsInfoDocumentForSample3 = {
  header: {
    title: 'BẢNG KÊ THANH TOÁN CƯỚC VẬN CHUYỂN',
    index: `Số ${dotReportEmpty} ${dateReport}`,
    contractTitle: `(Kèm theo HĐ ${dotReportEmpty} ngày          tháng         năm 20        )`,
    isRenderMonthIndex: false,
    isRenderMonthTitle: true
  },
  customer: {
    title: 'Kính gửi',
    des: 'Trân trọng gửi đến Quý công ty bảng Quyết toán như sau:',
    address: 'Địa chỉ',
    tax: '',
    consignment: 'Mã lô'
  },
  contentPayment: {
    title: `- Đơn giá đã bao gôm VAT
            - Note: Bản ký qua Fax có giá trị như bản chính
        `
  },
  sign: {
    isInternal: false
  }
};

export function renderSignBillWithCustomer(customer, transportCompany) {
  return {
    margin: [0, 25, 0, 0],
    columns: [
      {
        width: '50%',
        text: `${customer ? customer.toUpperCase() : ''}`,
        alignment: 'center',
        bold: true
      },
      {
        width: '50%',
        text: `${transportCompany ? transportCompany.toUpperCase() : ''}`,
        alignment: 'center',
        bold: true
      }
    ],
    columnGap: 10
  };
}

export function renderGeneralSignBill(customer, transportCompany) {
  return {
    margin: [0, 25, 0, 0],
    columns: [
      {
        width: '50%',
        text: 'BÊN THUÊ VẬN TẢI',
        alignment: 'center',
        bold: true
      },
      {
        width: '50%',
        text: 'BÊN VẬN TẢI',
        alignment: 'center',
        bold: true
      }
    ],

    columnGap: 10
  };
}

export function renderSignBillInternal() {
  return {
    text: `Người lập`,
    alignment: 'right',
    margin: [0, 25, 0, 0],
    bold: true
  };
}

export const extendsInfoDocumentForSample4 = {
  header: {
    title: 'BẢNG ĐỐI CHIẾU CƯỚC VẬN CHUYỂN',
    index: `Số ${dotReportEmpty}  Ngày ${dotReportEmpty}`,
    contractTitle: '',
    isRenderMonthIndex: false,
    isRenderMonthTitle: true
  },
  customer: {
    title: 'Kính gửi',
    des: 'Trân trọng gửi đến Quý công ty BẢNG ĐỐI CHIẾU CƯỚC VẬN CHUYỂN như sau:',
    address: 'Địa chỉ',
    tax: '',
    consignment: 'Mã lô'
  },
  contentPayment: {
    title: ''
  },
  sign: {
    isInternal: false
  }
};

export const extendsInfoDocumentForSample5 = {
  header: {
    title: 'BẢNG KÊ TẬP HỢP CHI PHÍ LÀM HÀNG',
    index: `${dateReport}`,
    contractTitle: '',
    isRenderMonthIndex: false,
    isRenderMonthTitle: false
  },
  customer: {
    title: 'Kính gửi',
    des: `Tháng ***, Công ty chúng tôi thực hiện việc giao nhận hàng hoá nhập khẩu cụ thể như sau : `,
    address: '',
    tax: ''
  },
  contentPayment: {
    title: `Đề nghị Quý Công ty sớm thanh toán cho Công ty chúng tôi số tiền trên.
            Trân trọng cảm ơn.
        `
  },
  sign: {
    isInternal: false,
    title: 'Người lập'
  }
};

const CUSTOMS_CLEARANCE_FEE_ID = 8;
// const SERVICE_CUSTOMS_FEE_ID = 6;
const SERVICE_FEE_ID = 14;
// const OVERtIME_FEE_ID = 5;
const TRUCKING_FEE_ID = 4;
const TRANSTPORT_FEE = [1, 7, 8, 14]; // phí hải quan
const PAY_ON_BEHALF_FEE_ID = 2; // CHI HỘ TRẢ HỘ
// const ContInfo = ['ContSerialNo1', 'ContSerialNo2'];
const Cont20 = '5';
const Cont40 = '6';

function getRouteOfHandlingFee(groups) {
  let points = [];
  if (isNullOrEmpty(groups)) return '';
  groups.forEach((el) => {
    const startPoint = el?.StartingPoint?.RelatedAddress ?? '';
    const endPoint = el?.Destination?.RelatedAddress ?? '';
    points.push(startPoint);
    points.push(endPoint);
  });
  const filterPoints = Array.from(new Set(points));
  return filterPoints.filter((point) => !isNullOrEmpty(point)).join(' -> ');
}

function renderRoutesOfHandlingFee(groups) {
  let routes = [];
  if (isNullOrEmpty(groups)) return '';
  groups.forEach((el) => {
    if (!isNullOrEmpty(el?.groupData)) {
      routes.push(getRouteOfHandlingFee(el?.groupData));
    }
  });
  return routes.join('\n');
}

function getDestinationHandlingFee(groupByLisAddingFee, record, isGetRelatedAdd) {
  if (isNullOrEmpty(groupByLisAddingFee)) return '';
  const pointDetecteds = groupByLisAddingFee.map((item) => {
    const pointDetected = detectPointsOnRoutes(
      item?.groupData,
      {
        consignmentGoodTypeId: record.ConsignmentGoodsTypeId
      },
      isGetRelatedAdd
    );
    return mapAddressNameWithPointType(pointDetected, IS_DELIVERY_POINT);
  });

  const destinations = (
    <>
      {unique(pointDetecteds).map((item) => (
        <>
          <>{item}</>
          <br />
        </>
      ))}
    </>
  );
  return destinations;
}
function getRouteAddressHandlingFee(groupByLisAddingFee, record, isGetRelatedAdd) {
  if (isNullOrEmpty(groupByLisAddingFee)) return '';
  const pointDetecteds = groupByLisAddingFee.map((item) => {
    const pointDetected = getRoute(
      item?.groupData,
      {
        consignmentGoodTypeId: record.ConsignmentGoodsTypeId
      },
      isGetRelatedAdd
    );
    return pointDetected;
  });

  const destinations = (
    <>
      {unique(pointDetecteds).map((item) => (
        <>
          <>{item}</>
          <br />
        </>
      ))}
    </>
  );
  return destinations;
}

export function preprocessingHandlingFee(reports, pagination) {
  const reportHaveAdvanceOnConsignments = reports.filter(
    (record) => record.AdvanceOnConsignments && record.AdvanceOnConsignments.length
  );
  const results = reportHaveAdvanceOnConsignments.map((record, indexRecord) => {
    const index = pagination ? pagination.pageSize * (pagination.pageNo - 1) + indexRecord + 1 : indexRecord + 1;

    const BillNo = record.BillBookingNo;
    // trucking plan info
    const TruckingRecord = record.AdvanceOnConsignments.filter((item) => item.FeeCategoryId === TRUCKING_FEE_ID);
    const Date = record.CreatedDate ? formmatDateToDDMMYYYYY(record.CreatedDate) : null;
    let TruckingPlan = TruckingRecord.map((item) => item.TruckingPlan);
    TruckingPlan = _.uniqBy(TruckingPlan, 'Id');
    // declare field
    const Destination = [];
    const ContSerialNo = [];
    const LiftOnOffPayment = {
      StandardFeeName: 'Phí nâng, hạ hàng',
      ActualTotalAmount: 0
    };
    const LawPayment = {
      StandardFeeName: 'Luật',
      ActualTotalAmount: 0
    };
    const IncurredPayment = {
      StandardFeeName: 'Chi phí phát sinh',
      ActualTotalAmount: 0
    };
    const OtherPayment = {
      StandardFeeName: 'Chi phí phát sinh',
      ActualTotalAmount: 0
    };

    // assign value
    TruckingPlan.forEach((item) => {
      if (item?.ContSerialNo1) {
        ContSerialNo.push(item.ContSerialNo1);
      }
      if (item?.ContSerialNo2) {
        ContSerialNo.push(item.ContSerialNo2);
      }
      Destination.push(composeRouteName(item?.StartingPoint, item?.Destination));
      LiftOnOffPayment.ActualTotalAmount += item?.LiftOffPayment + item?.LiftOnPayment;
      LawPayment.ActualTotalAmount += item?.LawPayment;
      IncurredPayment.ActualTotalAmount += item?.IncurredPayment;
      OtherPayment.ActualTotalAmount += item?.OtherPayment;
    });
    const IncurredFeeAndOverTimeMoney = (record?.IncurredFee || 0) + (record?.OvertimeMoney || 0);
    const incurredTruckingFee = record.IncurredTruckingFee || 0;
    const IncurredFee = record?.IncurredFee || 0;
    const OverTimeMoney = record?.OvertimeMoney || 0;
    const AuxiliaryFee = record?.AuxiliaryFee || 0;
    const Vat = record.Vat || 0;

    const ContNo = ContSerialNo && ContSerialNo.length ? _.map(ContSerialNo, 'ContSerialNo') : null;
    const ContCategory = _.countBy(ContSerialNo, 'ContCategory.UnitId');
    const Cont20Amount = ContCategory[Cont20];
    const Cont40Amount = ContCategory[Cont40];
    const LCL = record.TruckingTypeId === TRUCKING_TYPE.BULK ? _.uniqBy(TruckingRecord, 'TruckingPlanId').length : null;
    //cước vận chuyển
    const TruckingFees = record.AdvanceOnConsignments.filter((item) => item.FeeCategoryId === TRUCKING_FEE_ID);
    const TruckingFeeName = _.map(TruckingFees, 'StandardFeeName');
    const TruckingFeeRoute = [];
    const TruckingFeeCont = [];
    const TruckingFeePlanCode = [];
    const TruckingFeeMoney = [];
    const TruckingFeeVAT = [];
    let TruckingFeeTotalMoney = 0;
    let TruckingFeeTotalNoVat = 0;
    const TruckingFeeContCategory = [];
    const TruckingFeePackAndDeliveryPosition = [];
    let TruckingFeeDepartureDate = [];
    TruckingFees.forEach((item) => {
      const TruckingPlan = item?.TruckingPlan;
      const ContSerialNo1 = TruckingPlan?.ContSerialNo1?.ContSerialNo ?? '';
      const ContSerialNo2 = TruckingPlan?.ContSerialNo2?.ContSerialNo ?? '';
      const TruckingFeeContCategory1 = TruckingPlan?.ContSerialNo1?.ContCategory?.Abbr ?? '';
      const TruckingFeeContCategory2 = TruckingPlan?.ContSerialNo2?.ContCategory?.Abbr ?? '';
      TruckingFeeContCategory.push(
        TruckingFeeContCategory1 +
          (TruckingFeeContCategory1 !== '' && TruckingFeeContCategory2 !== '' ? '/' : '') +
          TruckingFeeContCategory2
      );
      TruckingFeeRoute.push(
        `${TruckingPlan?.StartingPoint?.Address ?? ''} - ${TruckingPlan?.Destination?.Address ?? ''}`
      );
      TruckingFeePackAndDeliveryPosition.push(
        record?.ConsignmentCategoryId === 1
          ? TruckingPlan?.Destination?.Address ?? ''
          : TruckingPlan?.StartingPoint?.Address ?? ''
      );
      TruckingFeeDepartureDate.push(moment(TruckingPlan?.DepartureDate).format('YYYY-MM-DD'));
      TruckingFeeCont.push(ContSerialNo1 + (ContSerialNo1 !== '' && ContSerialNo2 !== '' ? ',' : '') + ContSerialNo2);
      TruckingFeePlanCode.push(TruckingPlan?.DriverPlanCode);
      TruckingFeeMoney.push(formatNumberToReadableString((item?.ContractUnitPrice || 0) * (item?.ActualQuantity || 0)));
      TruckingFeeVAT.push((item?.Vat || 0) + '%');
      TruckingFeeTotalMoney += item.ContractTotalAmount;
      TruckingFeeTotalNoVat += (item?.ContractUnitPrice || 0) * (item?.ActualQuantity || 0);
    });
    const totalIncurred = OverTimeMoney + AuxiliaryFee + IncurredFee + incurredTruckingFee;
    TruckingFeeTotalNoVat += totalIncurred;
    TruckingFeeTotalMoney += (totalIncurred * Vat) / 100 + totalIncurred;
    //phí hải quan
    const TranstportFees = record.AdvanceOnConsignments.filter((item) => TRANSTPORT_FEE.includes(item.FeeCategoryId));
    const TranstportFeeName = _.map(TranstportFees, 'StandardFeeName');
    const OrderDateTranstportFee = [];
    const ContactNoTranstportFee = [];
    const MoneyTranstportFee = [];
    const VATTranstportFee = [];
    let TotalTranstportFee = 0;
    let TranstportFeesTotalNoVat = 0;

    TranstportFees.forEach((item) => {
      ContactNoTranstportFee.push(item.BillNo ? item.BillNo : '');
      OrderDateTranstportFee.push(formmatDateToDDMMYYYYY(item.SettlementDate));
      MoneyTranstportFee.push(
        formatNumberToReadableString((item?.ContractUnitPrice || 0) * (item?.ActualQuantity || 0))
      );
      VATTranstportFee.push((item?.Vat || 0) + '%');
      TotalTranstportFee += item.ContractTotalAmount;
      TranstportFeesTotalNoVat += (item?.ContractUnitPrice || 0) * (item?.ActualQuantity || 0);
    });

    //Phí DO, THC, lưu cont, lưu bãi, nâng hạ, VSCN…
    let PaymOnBehalfFee = record.AdvanceOnConsignments.filter((item) => item.FeeCategoryId === PAY_ON_BEHALF_FEE_ID);
    PaymOnBehalfFee = [...PaymOnBehalfFee];
    PaymOnBehalfFee = PaymOnBehalfFee.filter((item) => item.ContractTotalAmount);
    const FeeName = _.map(PaymOnBehalfFee, 'StandardFeeName');
    const ContactNo = [];
    const OrderDate = [];
    const Money = [];
    let Total = 0;
    let TotalNoVat = 0;
    let FeeTotalNoVat = 0;
    const FeesVat = [];
    PaymOnBehalfFee.forEach((item) => {
      ContactNo.push(item.BillNo ? item.BillNo : '');
      OrderDate.push(formmatDateToDDMMYYYYY(item.SettlementDate));
      Money.push(formatNumberToReadableString((item?.ContractUnitPrice || 0) * (item?.ActualQuantity || 0)));
      FeesVat.push((item?.Vat || 0) + '%');
      Total += item.ContractTotalAmount;
      TotalNoVat += item.ContractUnitPrice * item.ActualQuantity;
      FeeTotalNoVat += (item?.ContractUnitPrice || 0) * (item?.ActualQuantity || 0);
    });
    const DeliveryServiceFee = record.DeliveryServiceFee ?? 0;
    const DeliveryFee = record.TransportFee;
    const VatDeliveryService = record.VatDeliveryService;
    const VatDelivery = record.VatDelivery;
    const Summary = Total + TotalTranstportFee + TruckingFeeTotalMoney;
    const groupByLisAddingFee = groupByLodash(record?.ListAddingFee, 'TruckingPlanId');
    const destination = getDestinationHandlingFee(groupByLisAddingFee, record);
    const DestinationTxt = getDestinationHandlingFee(groupByLisAddingFee, record);
    const routeName = renderRoutesOfHandlingFee(groupByLisAddingFee);
    const RouteAddress = getRouteAddressHandlingFee(groupByLisAddingFee, record, true);
    const goodsTxt = record?.Type ?? '';
    const SumAdvancesPaidByCustomers = fommatCurrency(Math.round(record.SumAdvancesPaidByCustomers));
    return {
      ...record,
      TruckingFeeContCategory,
      TruckingFeePackAndDeliveryPosition,
      TruckingFeeDepartureDate,
      goodsTxt,
      index,
      Destination: destination,
      FeeName,
      Money,
      Total,
      BillNo,
      DeliveryServiceFee,
      DeliveryFee,
      Summary,
      VatDeliveryService: fommatCurrency(VatDeliveryService),
      VatDelivery: fommatCurrency(VatDelivery),
      Vat,
      ContactNo,
      ContNo,
      FeesVat,
      ['20']: Cont20Amount,
      ['40']: Cont40Amount,
      LCL,
      Date,
      OrderDate,
      IncurredFeeAndOverTimeMoney,
      IncurredFee,
      OverTimeMoney,
      SumAdvancesPaidByCustomers,
      TotalNoVat,
      RouteName: routeName,
      RouteAddress,
      DestinationTxt,
      FeeTotalNoVat,
      //phí hải quan
      TranstportFeeName,
      OrderDateTranstportFee,
      ContactNoTranstportFee,
      MoneyTranstportFee,
      VATTranstportFee,
      TotalTranstportFee,
      TranstportFeesTotalNoVat,
      //cước vận chuyển
      TruckingFeeName,
      TruckingFeeRoute,
      TruckingFeeCont,
      TruckingFeePlanCode,
      TruckingFeeMoney,
      TruckingFeeVAT,
      TruckingFeeTotalMoney,
      TruckingFeeTotalNoVat
    };
  });
  return results;
}

export function extendTableHandlingFee(record, type) {
  const cont20 = record.reduce((sum, item) => (item['20'] || 0) + sum, 0);
  const cont40 = record.reduce((sum, item) => (item['40'] || 0) + sum, 0);
  const LCL = record.reduce((sum, item) => (item.LCL || 0) + sum, 0);

  //Phí dịch vụ giao nhận hàng nhập khẩu
  const TruckingFee = record.reduce((sum, item) => {
    // return numberOf(item.DeliveryServiceFee) + sum;
    return numberOf(item.TranstportFeesTotalNoVat) + sum;
    // +
    // numberOf(item.DeliveryFee) +
    // numberOf(item.LawPayment) +
    // numberOf(item.LiftOffPayment) +
    // numberOf(item.LiftOnPayment) +
    // numberOf(item.OtherPayment) +
    // numberOf(item.TyreFee) +
    // numberOf(item.IncurredPayment) +
    // numberOf(item.IncurredFeeAndOverTimeMoney) +
  }, 0);
  const TruckingFeeAndVat = record.reduce((sum, item) => {
    return (sum += numberOf(item.TotalTranstportFee));
    // return (sum += numberOf(item.DeliveryServiceFee) + numberOf(item.VatDeliveryService));
  }, 0);
  //Chi phí vận chuyển
  const DeliveryFee = record.reduce((sum, item) => {
    return numberOf(item.DeliveryFee) + sum;
  }, 0);
  const DeliveryFeeAndVat = record.reduce((sum, item) => {
    return (sum += numberOf(item.DeliveryFee) + numberOf(item.VatDelivery));
  }, 0);
  //Lưu ca
  const OverTimeMoney = record.reduce((sum, item) => {
    return numberOf(item.OverTimeMoney) + sum;
  }, 0);
  const OverTimeMoneyAndVAT = record.reduce((sum, item) => {
    return (sum += numberOf(item.OverTimeMoney) + (numberOf(item.OverTimeMoney) * numberOf(item.Vat)) / 100);
  }, 0);
  const IncurredFee = record.reduce((sum, item) => {
    return numberOf(item.IncurredFee) + sum;
  }, 0);
  const IncurredFeeAndVAT = record.reduce((sum, item) => {
    return (sum += numberOf(item.IncurredFee) + (numberOf(item.IncurredFee) * numberOf(item.Vat)) / 100);
  }, 0);

  const IncurredTruckingFee = record.reduce((sum, item) => numberOf(item.IncurredTruckingFee) + sum, 0);
  const IncurredTruckingFeeAndVAT = record.reduce((sum, item) => {
    return (sum +=
      numberOf(item.IncurredTruckingFee) + (numberOf(item.IncurredTruckingFee) * numberOf(item.Vat)) / 100);
  }, 0);
  const ServiceFeeAndVat = record.reduce((sum, item) => numberOf(item.Total) + sum, 0);
  const ServiceFee = record.reduce((sum, item) => numberOf(item.TotalNoVat) + sum, 0);
  const Total = TruckingFee + ServiceFee + DeliveryFee + OverTimeMoney + IncurredFee + IncurredTruckingFee;
  const TotalAndVat =
    TruckingFeeAndVat +
    ServiceFeeAndVat +
    DeliveryFeeAndVat +
    OverTimeMoneyAndVAT +
    IncurredTruckingFeeAndVAT +
    IncurredFeeAndVAT;

  return (
    <div style={{ display: type === 'render' ? 'block' : 'none' }}>
      <hr />
      <br />
      <Label style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 20 }}>Tổng kết trang</Label>
      <Row>
        <Col md={6}>
          {record.length > 0 ? (
            <Table bordered id={`HandlingFeeExtendTable`}>
              <thead>
                {type === 'excel' ? (
                  <>
                    <tr></tr>
                    <tr></tr>
                    <tr>
                      <td colSpan={7} style={{ fontWeight: 'bold' }}>
                        Tổng kết trang
                      </td>
                    </tr>
                  </>
                ) : null}
                <tr>
                  <th rowSpan={2}>STT</th>
                  <th rowSpan={2}>Nội dung</th>
                  <th colSpan={3}>Số lượng</th>
                  <th colSpan={2}>Thành tiền</th>
                </tr>
                <tr>
                  <th>20&#39; </th>
                  <th>40&#39;</th>
                  <th>LCL</th>
                  <th>Trước VAT</th>
                  <th>Sau VAT</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td rowSpan={6}>1</td>
                  <td>- Phí dịch vụ giao nhận hàng nhập khẩu</td>
                  <td rowSpan={6}>{cont20}</td>
                  <td rowSpan={6}>{cont40}</td>
                  <td rowSpan={6}>{LCL}</td>
                  <td>{formatNumberToReadableString(toFloat(TruckingFee))}</td>
                  <td>{formatNumberToReadableString(toFloat(TruckingFeeAndVat))}</td>
                </tr>
                <tr>
                  <td>- Chi phí vận chuyển</td>
                  <td>{formatNumberToReadableString(toFloat(DeliveryFee))}</td>
                  <td>{formatNumberToReadableString(toFloat(DeliveryFeeAndVat))}</td>
                </tr>
                <tr>
                  <td>- Lưu ca</td>
                  <td>{formatNumberToReadableString(toFloat(OverTimeMoney))}</td>
                  <td>{formatNumberToReadableString(OverTimeMoney)}</td>
                </tr>
                <tr>
                  <td>- Phát sinh chuyển điểm</td>
                  <td>{formatNumberToReadableString(toFloat(IncurredFee))}</td>
                  <td>{formatNumberToReadableString(IncurredFeeAndVAT)}</td>
                </tr>

                <tr>
                  <td>- Chi phí làm thủ tục giám định đối với công việc(chi trả hộ)</td>
                  <td>{formatNumberToReadableString(toFloat(ServiceFee))}</td>
                  <td>{formatNumberToReadableString(toFloat(ServiceFeeAndVat))}</td>
                </tr>
                <tr>
                  <td>- Phí phát sinh (lạch huyện)</td>
                  <td>{formatNumberToReadableString(toFloat(IncurredTruckingFee))}</td>
                  <td>{formatNumberToReadableString(toFloat(IncurredTruckingFeeAndVAT))}</td>
                </tr>
                <tr>
                  <td>Tổng cộng</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td>{formatNumberToReadableString(toFloat(Total))}</td>
                  <td>{formatNumberToReadableString(toFloat(TotalAndVat))}</td>
                </tr>
                <tr style={{ display: 'none' }}>
                  <td>(Chi tiết theo bảng kê đính kèm)</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
              </tbody>
            </Table>
          ) : (
            <Fragment>Không có dữ liệu cần tổng kết</Fragment>
          )}
        </Col>
      </Row>
      <hr />
    </div>
  );
}
