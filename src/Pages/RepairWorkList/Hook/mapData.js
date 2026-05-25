import React from 'react';
import { isNullOrEmpty } from 'commons/utils';
import { orderBy } from 'lodash';
import moment from 'moment';
export default function mapData({ data, actions, PaymentStatus, RenderImage }) {
  const result = data.map((item, index) => {
    const repairPlaces = item?.RepairPlaces ?? [];
    const repairPlacesSorted = orderBy(repairPlaces, ['RepairPlaceId'], ['asc']);
    const descriptions = repairPlacesSorted?.map((el) => el?.Description ?? '');
    return {
      ...item,
      STT: index + 1,
      // Requester: item?.CreatedBy,
      Requester: item?.Assignee?.DisplayName,
      Actions: actions && actions(item),
      LicensePlates: item?.TractorTrailerInfo?.PrePlateNo + ' ' + item?.TractorTrailerInfo?.PlateNo,
      Content: item?.Subject,
      Time: item?.CreatedDate ? moment(item?.CreatedDate).format('DD/MM/YYYY') : null,
      RepairTime: item?.RepairDate ? moment(item?.RepairDate).format('DD/MM/YYYY') : null,
      // Status: item?.WorkingStatusInfo?.Name,
      Approver: item?.Assigner?.DisplayName,
      ApprovedContent: isNullOrEmpty(repairPlaces) ? item?.Description : descriptions,
      Status: <p className="text-center">{item?.WorkingApprovalStatusInfo?.Name}</p>,
      RepairPlace: repairPlacesSorted?.map((el) => el?.RepairPlace ?? ''),
      Image: RenderImage && RenderImage(item),
      PaymentStatus: PaymentStatus ? PaymentStatus(item) : item?.Repairing?.TotalAmount,
      PaymentText: item?.Repairing?.TotalAmount ?? 0,
      Accountant: item?.Approver?.DisplayName,
      Note: item.Note,
      ApprovalLeader: item?.ApprovalLeader?.Name,
      InvoiceStatus: <p className="text-center">{item?.InvoiceStatus?.Name}</p>
    };
  });

  return result;
}
