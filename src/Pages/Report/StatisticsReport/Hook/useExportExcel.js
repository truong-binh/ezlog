import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { exportExcel, getAntinStatisticCarReportAll } from 'actions';
import { GetAllDataDowload } from 'commons/GetAllDataDowload';
import { SCREEN_NAME } from 'const/common';
import { convertParams } from 'Pages/Report/StatisticsReport/utils';

import { mapData } from './mapData';
import { formatRow } from './utils';

export default function useExportExcel({ valueSearch }) {
  const dispatch = useDispatch();
  const { displayColumns } = useSelector((state) => state.setupDialogStore);
  const { dataItems } = useSelector((state) => state.settingInfoStore);
  const { data: containers } = useSelector((state) => state.containerStore.containersData);
  const { consignmentGoodsType: listConsignmentGoodsType } = useSelector((state) => state.goodsTypeStore);

  const exportExcelAll = useCallback(async () => {
    try {
      const getAll = (payload) => dispatch(getAntinStatisticCarReportAll(payload));
      const params = convertParams(valueSearch);
      const resultAll = await GetAllDataDowload(params, getAll);
      dispatch(
        exportExcel({
          data: mapData({ data: resultAll, containers, listConsignmentGoodsType, isExportFile: true }),
          displayColumnInfos: displayColumns,
          sheetName: SCREEN_NAME.STATISTICS_REPORT.value,
          title: SCREEN_NAME.STATISTICS_REPORT.value,
          companyInfo: dataItems,
          formatRow: formatRow(resultAll)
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
