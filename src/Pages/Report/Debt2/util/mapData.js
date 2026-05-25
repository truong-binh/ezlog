import React from 'react';
import { Link } from 'react-router-dom';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { formmatDateToDDMMYYYYY, formmatDateToYYYYMMDD, isEmptyArray } from 'commons/utils';
import { chain } from 'lodash';
import moment from 'moment';

export const mapDataMonth = ({ data, excel, state, getInputLockedFunds, getInput, getActions }) => {
  return (
    data
      // .filter(
      //   (item) =>
      //check xem phát sinh trong kì có mới hiện ra
      // item.TotalAmount ||
      // item.TotalDebts ||
      //     item.DebtsOwned || item.DebtsIncurredInPeriod || item.AmountIncurredInPeriod || item.DebtsPaidByCustomer
      // )
      .map((item, index) => {
        // const C131 = (item.StartPeriodResidualAmount ?? 0) + (item.DebtsOwned ?? 0);
        // const N131 = (item.StartPeriodResidualDebt ?? 0) + (item.DebtsIncurredInPeriod ?? 0);
        const C131 = (item.StartPeriodResidualAmount ?? 0) + (item.DebtsIncurredInPeriod ?? 0);
        const N131 = (item.StartPeriodResidualDebt ?? 0) + (item.DebtsOwned ?? 0);
        const total131 = C131 - N131;

        const C331 = (item.StartPeriodResidualDebtByCustomer ?? 0) + (item.DebtsPaidByCustomer ?? 0);
        const N331 = (item.StartPeriodResidualAmountByCustomer ?? 0) + (item.AmountIncurredInPeriod ?? 0);
        const total331 = C331 - N331;
        const fromDate = item.LockedFromDate
          ? formmatDateToYYYYMMDD(item.LockedFromDate)
          : moment(state.searchValue.monthYear, 'YYYY-MM').startOf('month').format('YYYY-MM-DD');
        const toDate = item.LockedToDate
          ? formmatDateToYYYYMMDD(item.LockedToDate)
          : moment(state.searchValue.monthYear, 'YYYY-MM').endOf('month').format('YYYY-MM-DD');
        return {
          ...item,
          Stt: index + 1,
          CustomerCode: item?.Customer?.PreConsignmentCode,
          CustomerName: item?.Customer?.CustomerName,
          LockedFromDate: getInputLockedFunds({
            item,
            value: item.LockedFromDate ?? moment(state.searchValue.monthYear).startOf('month'),
            field: 'LockedFromDate',
            type: 'date',
            index,
            disabled: item.LockedFunds
          }),
          LockedToDate: getInputLockedFunds({
            item,
            value: item.LockedToDate ?? moment(state.searchValue.monthYear).endOf('month'),
            field: 'LockedToDate',
            type: 'date',
            index,
            disabled: item.LockedFunds
          }),
          //nợ khách hàng 131
          N131: total131 < 0 ? formatNumberToReadableString(Math.abs(total131).toFixed()) : 0,
          C131: total131 > 0 ? formatNumberToReadableString(Math.abs(total131).toFixed()) : 0,
          N2_131: (
            <Link
              to={`/report/Debt2/PeriodResidualDebt/${item.Id}/${item?.Customer?.Id}/1/${item?.LockedFunds ?? false}/${
                item?.Customer?.PreConsignmentCode ?? item?.Customer?.CustomerName
              }/${fromDate}/${toDate}`}
            >
              {formatNumberToReadableString(item.DebtsOwned)}
            </Link>
          ),
          C3_131: (
            <Link
              to={`/report/Debt2/DebtsIncurred/${item?.Customer?.Id ?? ''}/${
                item?.Customer?.PreConsignmentCode ?? item?.Customer?.CustomerName
              }/${fromDate}/${toDate}`}
            >
              {formatNumberToReadableString(item.DebtsIncurredInPeriod)}
            </Link>
          ),
          N1_131: excel
            ? formatNumberToReadableString(item.StartPeriodResidualDebt)
            : getInput({
                item,
                value: item.StartPeriodResidualDebt ?? 0,
                field: 'StartPeriodResidualDebt',
                type: 'number',
                index,
                disabled: item.LockedFunds
              }),
          C1_131: excel
            ? formatNumberToReadableString(item.StartPeriodResidualAmount)
            : getInput({
                item,
                value: item.StartPeriodResidualAmount ?? 0,
                field: 'StartPeriodResidualAmount',
                type: 'number',
                index,
                disabled: item.LockedFunds
              }),
          //Khách hàng nợ
          N331: total331 < 0 ? formatNumberToReadableString(Math.abs(total331).toFixed()) : 0,
          C331: total331 > 0 ? formatNumberToReadableString(Math.abs(total331).toFixed()) : 0,
          N1_331: excel
            ? formatNumberToReadableString(item.StartPeriodResidualDebtByCustomer)
            : getInput({
                item,
                value: item.StartPeriodResidualDebtByCustomer ?? 0,
                field: 'StartPeriodResidualDebtByCustomer',
                type: 'number',
                index,
                disabled: item.LockedFunds
              }),
          C1_331: excel
            ? formatNumberToReadableString(item.StartPeriodResidualAmountByCustomer)
            : getInput({
                item,
                value: item.StartPeriodResidualAmountByCustomer ?? 0,
                field: 'StartPeriodResidualAmountByCustomer',
                type: 'number',
                index,
                disabled: item.LockedFunds
              }),
          C2_331: (
            <Link
              to={`/report/Debt2/PeriodResidualDebt/${item.Id}/${item?.Customer?.Id}/2/${item?.LockedFunds ?? false}/${
                item?.Customer?.PreConsignmentCode ?? item?.Customer?.CustomerName
              }/${fromDate}/${toDate}`}
            >
              {formatNumberToReadableString(item.DebtsPaidByCustomer)}
            </Link>
          ),
          N2_331: (
            <Link
              to={`/report/Debt2/AmountIncurred/${item?.Customer?.Id ?? ''}/${
                item?.Customer?.PreConsignmentCode ?? item?.Customer?.CustomerName
              }/${fromDate}/${toDate}`}
            >
              {formatNumberToReadableString(item.AmountIncurredInPeriod.toFixed())}
            </Link>
          ),
          Note: excel
            ? formatNumberToReadableString(item.Note)
            : getInput({
                item,
                value: item.Note,
                field: 'Note',
                type: 'text',
                index,
                disabled: item.LockedFunds
              }),
          PaymentTerm: excel
            ? item.PaymentDeadline
              ? moment(item.PaymentDeadline).format('YYYY-DD-MM')
              : null
            : getInput({
                item,
                value: item.PaymentDeadline ? moment(item.PaymentDeadline).format('YYYY-DD-MM') : null,
                field: 'PaymentDeadline',
                type: 'date',
                index,
                disabled: item.LockedFunds
              }),
          actions: getActions(item)
        };
      })
  );
};

const getTotalQuarterAndYear = (data, field) => {
  if (isEmptyArray(data)) return 0;
  const result = data.reduce((prev, next) => {
    return (prev += next[field] ?? 0);
  }, 0);
  return result;
};

export const mapDataQuarterAndYear = ({ data, excel }) => {
  //group data theo CustomerId
  const groupData = chain(data)
    .groupBy('CustomerId')
    .map((value, key) => ({ CustomerId: key, data: value }))
    .value();

  //tổng lại các trường của quý
  const totalData = [];
  groupData.forEach((item) => {
    const obj = {};
    obj.AmountIncurredInPeriod = getTotalQuarterAndYear(item.data, 'AmountIncurredInPeriod');
    obj.DebtsIncurredInPeriod = getTotalQuarterAndYear(item.data, 'DebtsIncurredInPeriod');
    obj.DebtsOwned = getTotalQuarterAndYear(item.data, 'DebtsOwned');
    obj.DebtsPaidByCustomer = getTotalQuarterAndYear(item.data, 'DebtsPaidByCustomer');
    obj.StartPeriodResidualAmount = getTotalQuarterAndYear(item.data, 'StartPeriodResidualAmount');
    obj.StartPeriodResidualAmountByCustomer = getTotalQuarterAndYear(item.data, 'StartPeriodResidualAmountByCustomer');
    obj.StartPeriodResidualDebt = getTotalQuarterAndYear(item.data, 'StartPeriodResidualDebt');
    obj.StartPeriodResidualDebtByCustomer = getTotalQuarterAndYear(item.data, 'StartPeriodResidualDebtByCustomer');
    obj.TotalAmount = getTotalQuarterAndYear(item.data, 'TotalAmount');
    obj.TotalDebts = getTotalQuarterAndYear(item.data, 'TotalDebts');
    obj.Customer = item?.data?.[0]?.Customer ?? {};
    totalData.push(obj);
  });
  //map các trường
  const newData = totalData
    .filter((item) => item.TotalAmount || item.TotalDebts)
    .map((item, index) => {
      return {
        ...item,
        Stt: index + 1,
        CustomerCode: item.Customer.PreConsignmentCode,
        CustomerName: item.Customer.CustomerName,
        //nợ khách hàng 131
        N131: item.TotalAmount < 0 ? formatNumberToReadableString(Math.abs(item.TotalAmount).toFixed()) : 0,
        C131: item.TotalAmount > 0 ? formatNumberToReadableString(Math.abs(item.TotalAmount).toFixed()) : 0,
        N2_131: formatNumberToReadableString(item.DebtsOwned),
        C3_131: formatNumberToReadableString(item.DebtsIncurredInPeriod),
        N1_131: formatNumberToReadableString(item.StartPeriodResidualDebt),
        C1_131: formatNumberToReadableString(item.StartPeriodResidualAmount ?? 0),
        //Khách hàng nợ
        N331: item.TotalDebts < 0 ? formatNumberToReadableString(Math.abs(item.TotalDebts).toFixed()) : 0,
        C331: item.TotalDebts > 0 ? formatNumberToReadableString(Math.abs(item.TotalDebts).toFixed()) : 0,
        N1_331: formatNumberToReadableString(item.StartPeriodResidualDebtByCustomer),
        C1_331: formatNumberToReadableString(item.StartPeriodResidualAmountByCustomer ?? 0),
        C2_331: formatNumberToReadableString(item.DebtsPaidByCustomer),
        N2_331: formatNumberToReadableString(item.AmountIncurredInPeriod),
        Note: item.Note,
        PaymentTerm: item.PaymentDeadline ? moment(item.PaymentDeadline).format('YYYY-DD-MM') : null
      };
    });

  return newData;
};

export const mapDebtFund = (data) => {
  return data.map((item, index) => {
    return {
      Stt: index + 1,
      CreateDate: formmatDateToDDMMYYYYY(item.PaymentDate),
      RecorDate: formmatDateToDDMMYYYYY(item.CreatedDate),
      DocumentNumber: item.DocumentNo,
      Interpret: item?.BankInfo?.BankAccountNo,
      BankInfo: item?.BankInfo?.BankBranch?.Name,
      Exist: formatNumberToReadableString(item.FundsAfterDeducted),
      FundsAfterDeducted: item.FundsAfterDeducted,
      Revenue: item.PaymentTypeId === 2 ? formatNumberToReadableString(item.Amount) : 0,
      RevenueAmount: item.PaymentTypeId === 2 ? item.Amount : 0,
      Expenditure: item.PaymentTypeId === 1 ? formatNumberToReadableString(item.Amount) : 0,
      ExpenditureAmount: item.PaymentTypeId === 1 ? item.Amount : 0
    };
  });
};

export const mapDebtBankInfo = ({ data, getActionsBankInfo }) => {
  return data.map((item, index) => {
    return {
      stt: index + 1,
      BankInfo: item.BankBranch?.Name,
      BankAccount: item.BankAccountNo,
      TotalMoney: item?.TotalMoney?.toLocaleString(),
      TotalMoneyNumber: item?.TotalMoney,
      Action: getActionsBankInfo(item)
    };
  });
};

export const SUM_DEBT = [
  {
    index: 'N331',
    func: 'sum'
  },
  {
    index: 'C331',
    func: 'sum'
  },
  {
    index: 'N131',
    func: 'sum'
  },
  {
    index: 'C131',
    func: 'sum'
  },
  {
    index: 'N1_131',
    func: 'sum',
    maskIndex: 'StartPeriodResidualDebt'
  },
  {
    index: 'C1_131',
    func: 'sum',
    maskIndex: 'StartPeriodResidualAmount'
  },
  {
    index: 'C3_131',
    func: 'sum',
    maskIndex: 'DebtsIncurredInPeriod'
  },
  {
    index: 'N2_331',
    func: 'sum',
    maskIndex: 'AmountIncurredInPeriod'
  },
  {
    index: 'N2_131',
    func: 'sum',
    maskIndex: 'DebtsOwned'
  },
  {
    index: 'C2_331',
    func: 'sum',
    maskIndex: 'DebtsPaidByCustomer'
  },
  {
    index: 'C1_331',
    func: 'sum',
    maskIndex: 'StartPeriodResidualAmountByCustomer'
  },
  {
    index: 'N1_331',
    func: 'sum',
    maskIndex: 'StartPeriodResidualDebtByCustomer'
  },
  {
    index: 'Revenue',
    func: 'sum',
    maskIndex: 'RevenueAmount'
  },
  {
    index: 'Expenditure',
    func: 'sum',
    maskIndex: 'ExpenditureAmount'
  }
  // {
  //   index: 'Exist',
  //   func: 'sum',
  //   maskIndex: 'FundsAfterDeducted'
  // },
  // {
  //   index: 'TotalMoney',
  //   func: 'sum',
  //   maskIndex: 'TotalMoneyNumber'
  // }
];
