import { exportExcel } from 'actions';
import { actionGetNormManagementAll } from 'actions/normmanagementAction';
import { GetAllDataDowload } from 'commons/GetAllDataDowload';
import { SCREEN_NAME } from 'const/common';
import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { mapData } from './mapData';

export default function useExportExcel({ valueSearch }) {
  const dispatch = useDispatch();
  const { displayColumns } = useSelector((state) => state.setupDialogStore);
  const { dataItems } = useSelector((state) => state.settingInfoStore);

  const exportExcelAll = useCallback(async () => {
    try {
      const getAll = (payload) => dispatch(actionGetNormManagementAll(payload));
      const params = {
      };
      const resultAll = await GetAllDataDowload(params, getAll);
      dispatch(
        exportExcel({
          data: mapData({ data: resultAll }),
          displayColumnInfos: displayColumns,
          sheetName: SCREEN_NAME.NORM_MANAGEMENT.value,
          title: SCREEN_NAME.NORM_MANAGEMENT.value,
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
