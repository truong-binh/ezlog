import { exportExcel, fetchWorkingsAll } from 'actions';
import { GetAllDataDowload } from 'commons/GetAllDataDowload';
import moment from 'moment';
import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import mapData from './mapData';

export default function useExportExcel({ valueSearch, activeTab }) {
  const dispatch = useDispatch();
  const { displayColumns } = useSelector((state) => state.setupDialogStore);
  const { dataItems } = useSelector((state) => state.settingInfoStore);

  const exportExcelAll = useCallback(async () => {
    try {
      const getAll = (payload) => dispatch(fetchWorkingsAll(payload));
      const params = {
        toDate: moment(valueSearch.endDate).format('YYYY-MM-DD'),
        fromDate: moment(valueSearch.startDate).format('YYYY-MM-DD'),
        IsRepair: valueSearch.IsRepair,
        workGroupId: valueSearch.workGroupId,
        Mode: valueSearch.Mode,
        page: 1
      };
      const resultAll = await GetAllDataDowload(params, getAll);
      await dispatch(
        exportExcel({
          data: mapData({ data: resultAll }),
          displayColumnInfos: displayColumns,
          sheetName: `${activeTab.value}`,
          title: `${activeTab.value}`,
          companyInfo: dataItems
        })
      );
    } catch (err) {
      console.log(err);
    }
  }, [valueSearch, displayColumns, dataItems]);

  return {
    exportExcel: exportExcelAll
  };
}
