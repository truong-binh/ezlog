import { actionGetCalculatingCategory, actionGetRoutes, getTransportFeePhase } from "actions";
import { borderStyles } from 'commons/export/utils';
import { isEmptyArray } from 'commons/utils';
import { PHASE_CATEGORY_ID } from "const/common";
import ExcelJS from 'exceljs';
import FileSaver from 'file-saver';
import React, { memo, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button } from 'reactstrap';
import { LOAD } from "./FormNormManagement";

const initialValue = {
  STT: 1,
  Route: null,
  TransportFeePhase: null,
  ApplyFor: null,
  StatusCar: null,
  TaxOil: 0,
  FeeRate: 0,
  FeeRate2: 0,
  FeeRate3: 0,
  AllocationRate: 0
}

const COUNT_ROW = 1000

const ExportSampleExcel = () => {
  const dispatch = useDispatch()
  const { displayColumns } = useSelector((state) => state.setupDialogStore);
  const { listRoute } = useSelector(state => state.oilNormReducers)
  const { calculatingCategories } = useSelector(state => state.commonStore)
  const { TransportFeePhase } = useSelector(state => state.transportCostReducers)
  const sliceListRoute = listRoute && listRoute.length > COUNT_ROW ? listRoute.slice(0, COUNT_ROW) : listRoute;
  const mapRoute = sliceListRoute && sliceListRoute.map(item => item.RouteName)
  const mapCalculatingCategories = calculatingCategories && calculatingCategories.map(item => item.Name)
  const mapTransportFeePhase = TransportFeePhase && TransportFeePhase.map(item => item.PhaseName)
  const mapLoad = LOAD.map(item => item.label)

  const initialData = []
  const newArray = new Array(COUNT_ROW).fill(null)
  newArray.forEach((item, index) => {
    initialData.push({ ...initialValue, STT: index + 1 })
  })

  const exportExcel = () => {
    // Tạo một workbook mới
    const workbook = new ExcelJS.Workbook();
    // Tạo một worksheet mới
    const worksheet = workbook.addWorksheet('Data');
    const headerNone = []
    const header = {}
    const getHeader = (displayColumns) => {
      displayColumns.forEach(item => {
        if (item.ColumnName === "Actions") return
        if (item.DisplayStatus && isEmptyArray(item.SysSettingGrids)) {
          header[item.ColumnName] = item.DisplayText
          headerNone.push({
            header: item.ColumnName,
            key: item.ColumnName,
            width: item.Size / 10,
          })
        } else {
          getHeader(item.SysSettingGrids)
        }
      })
    }
    getHeader(displayColumns)
    worksheet.columns = headerNone
    worksheet.getRow(1).hidden = true
    const mergeData = [header, ...initialData]

    // Thêm dữ liệu và css vào worksheet  
    mergeData.forEach((item, index) => {
      const row = worksheet.addRow({
        ...item
      });

      row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
        cell.border = borderStyles;
        if (index === 0) {
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: {
              argb: '3399ff'
            },
          }
          cell.font = { name: 'Times New Roman', size: 12, bold: true, color: { argb: 'FFFFFF' }, }
        }
      })
    });

    //tạo cột để lấy select
    const columnW = worksheet.getColumn("W")
    columnW.values = mapRoute
    columnW.hidden = true

    //thêm option
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber > 1) { // Bỏ qua dòng tiêu đề
        const cellRoute = row.getCell('Route');
        const formulae = `INDIRECT("W1:W${mapRoute.length + 1}")`;
        cellRoute.dataValidation = {
          type: 'list',
          allowBlank: true,
          formulae: [formulae]
        };

        const cellCalculatingCategories = row.getCell('ApplyFor');
        cellCalculatingCategories.dataValidation = {
          type: 'list',
          allowBlank: true,
          formulae: [`"${mapCalculatingCategories?.join(",")}"`]
        };
        const cellTransportFeePhase = row.getCell('TransportFeePhase');
        cellTransportFeePhase.dataValidation = {
          type: 'list',
          allowBlank: true,
          formulae: [`"${mapTransportFeePhase?.join(",")}"`]
        };
        const StatusCar = row.getCell('StatusCar');
        StatusCar.dataValidation = {
          type: 'list',
          allowBlank: true,
          formulae: [`"${mapLoad?.join(",")}"`]
        };
      }
    });


    // Tạo một buffer để lưu trữ workbook
    workbook.xlsx.writeBuffer().then((buffer) => {
      // Tạo một blob từ buffer
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      // Lưu file Excel
      FileSaver.saveAs(blob, 'file mẫu.xlsx');
    });
  }

  useEffect(() => {
    dispatch(actionGetRoutes())
    dispatch(actionGetCalculatingCategory())
    dispatch(getTransportFeePhase({ PhaseCategoryId: PHASE_CATEGORY_ID.NORM_MANAGEMENT }))
  }, [])

  return <Button color="secondary"
    onClick={() => exportExcel()}
    className="btn ml-2">
    <i className="fa fa-download text-dark" aria-hidden="true"></i> File Mẫu
  </Button>
};

export default memo(ExportSampleExcel)