import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchWorkings } from 'actions';
import { getValue } from 'commons/SelectUtils';
import moment from 'moment';

export default function useSearch(routeParams) {
  const dispatch = useDispatch();
  const { workings, pagination, listLoading } = useSelector((state) => state.workingStore);

  const [valueSearch, setValueSearch] = useState({
    startDate: routeParams?.date ? moment(routeParams.date) : moment().subtract(1, 'months').startOf('month'),
    endDate: routeParams?.date ? moment(routeParams.date) : moment(),
    IsRepair: true,
    workGroupId: 5,
    Mode: routeParams?.plateNo ? 2 : 1,
    LicensePlates: routeParams?.plateNo ?? null,
    ApprovalLeader: 'Chờ duyệt'
  });

  const handleSetSearchValue = useCallback(
    (value) => {
      setValueSearch({
        ...valueSearch,
        ...value
      });
    },
    [valueSearch]
  );

  const handleSearch = useCallback(() => {
    const params = {
      toDate: moment(valueSearch.endDate).format('YYYY-MM-DD'),
      fromDate: moment(valueSearch.startDate).format('YYYY-MM-DD'),
      IsRepair: valueSearch.IsRepair,
      workGroupId: valueSearch.workGroupId,
      Mode: valueSearch.Mode,
      PageSize: valueSearch?.pageSize ?? 50,
      Page: valueSearch?.page ?? 1,
      Requester: valueSearch?.Requester,
      LicensePlates: valueSearch?.LicensePlates,
      Content: valueSearch?.Content,
      Status: valueSearch?.Status,
      Approver: valueSearch?.Approver,
      ApprovedContent: valueSearch?.ApprovedContent,
      RepairPlace: valueSearch?.RepairPlace,
      Accountant: valueSearch?.Accountant,
      Note: valueSearch?.Note,
      InvoiceStatus: valueSearch?.InvoiceStatus,
      ApprovalLeader: [1, 3].includes(valueSearch.Mode) ? null : getValue(valueSearch?.ApprovalLeader)
    };
    dispatch(fetchWorkings(params));
  }, [valueSearch]);

  useEffect(() => {
    handleSearch();
  }, [valueSearch]);

  return { data: workings, pagination, isLoading: listLoading, valueSearch, handleSetSearchValue, handleSearch };
}
