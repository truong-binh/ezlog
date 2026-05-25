import React from 'react';
import { addProperty } from 'commons/columnTreeUtils';
import { convertToNumber } from 'commons/formatedNumber';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { getValue } from 'commons/SelectUtils';
import { formmatDateToDDMMYYYYY, formmatDateToYYYYMMDD } from 'commons/utils';
import { SEARCH_MODE } from 'Pages/Report/TheChargeControl';
import DateInputTable from 'views/ContentEdit/DateInputTable';
import InputTable from 'views/ContentEdit/InputTable';
import SelectEditTable from 'views/ContentEdit/SelectEditTable';
import WarningBadge from 'views/WarningBadge';

export const findIndexColumnsInArray = (columns, columnName) => {
  if (columns && columns.length === 0) return 0;
  const indexColumn = columns.findIndex((item) => {
    return item.ColumnName === columnName;
  });
  return indexColumn;
};

export const countColumns = (index, columns) => {
  if (columns && columns.length === 0) return [];
  const columnsCopied = [...columns];
  columnsCopied.splice(0, index);
  return columnsCopied.length;
};

export function preprocessingReportsForDetailChargeControlReport(reports, pagination, search, extendParams, isPrint) {
  if (reports && reports.length === 0) return [];
  const result = reports.map((item, i) => {
    const deliveryWeight = getNumber(item.DeliveryWeight) ? getNumber(item.DeliveryWeight) : 0;
    const receiveWeight = getNumber(item.ReceiveWeight) ? getNumber(item.ReceiveWeight) : 0;
    const diffWeight = parseInt(deliveryWeight) - parseInt(receiveWeight);
    const contNo1 =
      item.ConsignmentContainer && item.ConsignmentContainer[0] ? item.ConsignmentContainer[0].ContSerialNo : '';
    const contNo2 =
      item.ConsignmentContainer && item.ConsignmentContainer[1] ? ' ,' + item.ConsignmentContainer[1].ContSerialNo : '';
    const contCategory1 =
      item.ConsignmentContainer && item.ConsignmentContainer[0] && item.ConsignmentContainer[0].ContCategory
        ? item.ConsignmentContainer[0].ContCategory.Abbr
        : '';
    const contCategory2 =
      item.ConsignmentContainer && item.ConsignmentContainer[1] && item.ConsignmentContainer[1].ContCategory
        ? ' ,' + item.ConsignmentContainer[1].ContCategory.Abbr
        : '';
    const contNo = contNo1 + '' + contNo2;
    const contCategory = contCategory1 + '' + contCategory2;

    if (search.valueSelectType === SEARCH_MODE.BAO_CAO_DOI_SOAT) {
      const transportCompany = item?.IsPrimaryCompany;
      if (transportCompany) {
        item.OutCostSumary =
          convertToNumber(item?.OutCostSumary ?? 0) -
          convertToNumber(item?.RentedTruckingFee ?? 0) -
          convertToNumber(item?.RentedIncurredFee ?? 0);
        item.RentedTruckingFee = 0;
        item.RentedIncurredFee = 0;
      }

      if (!transportCompany) {
        if (getValue(search.SearchCustomerId) === item?.CustomerId) {
          item.OutCostSumary =
            convertToNumber(item?.OutCostSumary ?? 0) -
            convertToNumber(item?.RentedTruckingFee ?? 0) -
            convertToNumber(item?.RentedIncurredFee ?? 0);
          item.RentedTruckingFee = 0;
          item.RentedIncurredFee = 0;
        } else {
          item.TruckingFeeSumary =
            convertToNumber(item?.TruckingFeeSumary ?? 0) -
            convertToNumber(item?.TruckingFee ?? 0) -
            convertToNumber(item?.IncurredTruckingFee ?? 0) -
            convertToNumber(item?.IncurredFee ?? 0);
          item.TruckingFee = 0;
          item.IncurredTruckingFee = 0;
          item.IncurredFee = 0;
        }
      }
    }
    // thu khach = cuoc + luu ca + chuyển diểm + chi tra ho theo chuyến
    // thu khách phát sinh = luu ca + chuyển diểm + chi tra ho theo chuyến
    // const CollectCustomer =
    //   // (item.TruckingFee ?? 0) +
    //   (item.OverTimeMoney ?? 0) +
    //   (item.CostIncurred ?? 0) +
    //   (item.LiftOnPayment ?? 0) +
    //   (item.LiftOffPayment ?? 0) +
    //   (item.LawPayment ?? 0) +
    //   (item.IncurredPayment ?? 0) +
    //   (item.OtherPayment ?? 0);
    const paymentFromCustomer =
      getNumber(item?.TruckingFee) + getNumber(item?.IncurredTruckingFee) + getNumber(item?.IncurredFee);
    const paymentForOutCustomer = getNumber(item?.RentedTruckingFee) + getNumber(item?.RentedIncurredFee);
    const paymentDiff = parseFloat(paymentFromCustomer) - parseFloat(paymentForOutCustomer);
    const DiffWithOverTime = paymentDiff + item?.OverTimeMoney;
    let Route = item.Route?.RouteName ?? '';
    for (let i = 0; i < item.ListAddingFee?.length; i++) {
      const element = item.ListAddingFee[i];
      if (element?.HasRelocatedNewDestination && !element.IsCancel) {
        const routeName = `${element?.StartingPoint?.Address} - ${element?.Destination?.Address}`;
        // IncurredRoute.push(routeName);
        Route += `\n${routeName}`;
      }
    }
    item.ContNo = contNo?.includes('null') ? '' : contNo;

    return {
      ...item,
      STT: i + 1 + (pagination ? (pagination.page - 1) * pagination.pageSize : 0),
      ReceivedDate: item.ReceiveDate ? item.ReceiveDate : '',
      DeliveryDate: item.DeliveryDate ? item.DeliveryDate : '',
      Car: item.PlateNo ? item.PlateNo : '',
      Company: item.TransportCompany ? item.TransportCompany : '',
      Route: <span style={{ whiteSpace: 'break-spaces' }}>{Route}</span>,
      GoodType: item.GoodsCategoryName ? item.GoodsCategoryName : '',
      ContType: contCategory,
      DeliveryWeight: getNumber(item.DeliveryWeight),
      ReceiveWeight: getNumber(item.ReceiveWeight),
      DiffWeight: diffWeight,
      Diff: paymentDiff,
      DiffWithOverTime,
      Status: item.StatusName ? <WarningBadge label={item.StatusName} /> : '',
      Note: item.Note,
      Customer: item.CustomerName ? item.CustomerName : '',
      IncurredTruckingFee: item?.IncurredTruckingFee ?? 0,
      RentedTruckingFee: item.RentedTruckingFee ?? 0,
      IncurredFee: item.IncurredFee ?? 0,
      RentedIncurredFee: item.RentedIncurredFee ?? 0,
      VendorPaymentAmount: (
        <InputTable
          value={formatNumberToReadableString(item?.VendorPaymentAmount)}
          fieldName="VendorPaymentAmount"
          item={item}
          type="price"
          handleSubmit={extendParams.handleSubmit}
        />
      ),
      VendorPaymentPayer: isPrint ? (
        item?.VendorPaymentPayer?.FirstName + ' ' + item?.VendorPaymentPayer?.LastName
      ) : (
        <SelectEditTable
          fieldName="VendorPaymentPayerId"
          placeholder="Chọn người trả tiền"
          item={item}
          handleSubmit={extendParams.handleSubmit}
          value={item.VendorPaymentPayerId}
          options={extendParams.employees}
        />
      ),
      VendorPaymentDate: isPrint ? (
        formmatDateToDDMMYYYYY(item.VendorPaymentDate)
      ) : (
        <DateInputTable
          fieldName="VendorPaymentDate"
          item={item}
          handleSubmit={extendParams.handleSubmit}
          value={item.VendorPaymentDate?.slice(0, 10)}
        />
      ),
      DiffVendor: paymentForOutCustomer - (item?.VendorPaymentDate ? item?.VendorPaymentAmount : 0)
    };
  });

  return result;
}

export const getNumber = (value) => {
  if (value) {
    return value;
  } else {
    if (value === 0) {
      return value;
    } else {
      return '';
    }
  }
};

export function checkAddPropertiesColumns(columns, customSetting) {
  const result = customSetting ? addProperty(columns, customSetting) : columns;
  return result;
}
