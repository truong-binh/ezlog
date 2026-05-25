import { combinePlateNo, formmatDateToDDMMYYYYY } from 'commons/utils';

export function filterOutputReportItems(consignments) {
  let displayReports = [];
  let loop = { consignmentContainerIds: [], createdDate: [], departureDates: [], vehicles: [] };
  consignments.forEach((el) => {
    const { ConsignmentContainerId: consignmentContainerId, CreatedDate: createDate, ConsignmentContainer } = el;
    const departureDate = ConsignmentContainer?.TruckingPlan?.DepartureDate ?? null;
    const plateNo = combinePlateNo(ConsignmentContainer?.TruckingPlan?.TractorTrailer ?? null);
    const dataCheck = { consignmentContainerId, createDate, departureDate, plateNo };
    const loopKeys = Object.keys(loop);
    const loopValues = Object.values(loop);
    const dataCheckValues = Object.values(dataCheck);

    const isNotHaveConsignment = consignmentContainerId && !loopValues[0].some((el) => el === consignmentContainerId);
    const isNotLoopValues =
      !loopValues[0].some((el) => el === createDate) ||
      !loopValues[1].some((el) => el === departureDate) ||
      !loopValues[2].some((el) => el === plateNo);

    if (isNotHaveConsignment || isNotLoopValues) {
      displayReports = [...displayReports, el];
      loopKeys.forEach((field, i) => {
        loop[field] = [...loop[field], dataCheckValues[i]];
      });
    }
  });

  return displayReports;
}

function filterInputReportItems(consignments) {
  let displayReports = [];
  let loop = { billBookings: [], createdDate: [] };
  consignments.forEach((el) => {
    const { BillBookingNo: billBookingNo, CreatedDate: createDate } = el;

    const dataCheck = { billBookingNo, createDate };
    const loopKeys = Object.keys(loop);
    const loopValues = Object.values(loop);
    const dataCheckValues = Object.values(dataCheck);

    const isNotLoopValues =
      !loopValues[0].some((el) => el === billBookingNo) || !loopValues[1].some((el) => el === createDate);

    if (isNotLoopValues) {
      displayReports = [...displayReports, el];
      loopKeys.forEach((field, i) => {
        loop[field] = [...loop[field], dataCheckValues[i]];
      });
    }
  });

  return displayReports;
}

export const preprocessingReportsForExportOutput = (reports, pagination) => {
  return reports.map((el, indexItem) => {
    const advanceOnConsignmentsProps = el?.AdvanceOnConsignment ?? [];
    const advanceOnConsignments = filterOutputReportItems(advanceOnConsignmentsProps);
    const item = { ...el, AdvanceOnConsignment: advanceOnConsignments };
    const { AdvanceOnConsignment: advanceOnConsignment = [] } = item;

    return {
      ...item,
      index: (pagination ? pagination?.pageSize * (pagination?.pageNo - 1) : 0) + indexItem + 1,
      BillBookingNo: item?.BillBookingNo ?? '',
      // BillBookingNo: advanceOnConsignment?.map((el) => el?.ConsignmentContainer?.BillBookingNo ?? null),
      Customer: item?.CustomerName ?? '',
      ContSerialNo: advanceOnConsignment?.map((el) => el?.ConsignmentContainer?.ContSerialNo ?? null),
      ContCategory: advanceOnConsignment?.map((el) => el?.ConsignmentContainer?.ContCategory?.Abbr ?? null),
      AdvancePaymentDate: advanceOnConsignment?.map((el) => formmatDateToDDMMYYYYY(el?.CreatedDate)),
      DepartureDate: advanceOnConsignment?.map((el) =>
        formmatDateToDDMMYYYYY(el?.ConsignmentContainer?.TruckingPlan?.DepartureDate ?? null)
      ),
      PlateNo: advanceOnConsignment?.map((el) =>
        combinePlateNo(el?.ConsignmentContainer?.TruckingPlan?.TractorTrailer ?? null)
      )
    };
  });
};

export const preprocessingReportsForImportOutput = (reports, pagination) => {
  return reports.map((el, indexItem) => {
    const advanceOnConsignmentsProps = el?.AdvanceOnConsignment ?? [];
    const advanceOnConsignments = filterInputReportItems(advanceOnConsignmentsProps);
    const item = { ...el, AdvanceOnConsignment: advanceOnConsignments };
    const { AdvanceOnConsignment: advanceOnConsignment = [] } = item;
    return {
      ...item,
      index: (pagination ? pagination?.pageSize * (pagination?.pageNo - 1) : 0) + indexItem + 1,
      Customer: item?.CustomerName ?? '',
      BillBookingNo: advanceOnConsignment?.map((advance) => advance?.BillBookingNo),
      ContPerBill: item?.ContQuantity,
      ContCategory: item.ContCategoryName,
      Date: advanceOnConsignment?.map((advance) => formmatDateToDDMMYYYYY(advance?.CreatedDate))
    };
  });
};
