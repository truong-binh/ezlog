import { addProperty, extractDisplayColumnInfo } from 'commons/columnTreeUtils';
import { differenceInDays } from 'date-fns';
import moment from 'moment';
export function preprocessingReportsFuncForMaintenanceReport(reports, pagination, displayColumns) {
  if (!reports || !reports.length) return reports;
  const dataSample = reports[0];
  if (dataSample.Processed) return reports;
  const monthAmount = 13;
  let displayColumnInfos = [];
  let columnMonthYear = [];
  if (displayColumns) {
    displayColumnInfos = extractDisplayColumnInfo(displayColumns);
  }
  if (displayColumnInfos && displayColumnInfos.length) {
    const indexStart = displayColumnInfos.findIndex((item) => item.IsAdditionColumns);
    columnMonthYear = displayColumnInfos.splice(indexStart, monthAmount);
  }

  const indexedReports = reports.map((report, index) => {
    let reportCopy = report;
    const stt = pagination.pageSize * (pagination.pageNo - 1) + index + 1;
    //map data by month

    columnMonthYear.forEach((item, index2) => {
      const dataByMonth = report.MaintenanceTimesPerMonth?.[index2];
      reportCopy[item.index] = dataByMonth ? mapDatabyMonth2(dataByMonth.Maintenances) : null;
    });
    // calculate OldKilometer and NumberOfDaysOld
    // reverse method will change the array => calculate OldKilometer and NumberOfDaysOld after map data by month
    let OldKilometer = null;
    let NumberOfDaysOld = null;
    const MaintenanceData = report.MaintenanceTimesPerMonth;
    // reverse to find the two most recent maintenance or repair
    const MaintenanceReverse = MaintenanceData?.reverse();
    const lastIndex = MaintenanceReverse?.findIndex((item) => item);
    const lastMaintenance = MaintenanceReverse ? MaintenanceReverse[lastIndex] : '';
    if (lastMaintenance?.Maintenances?.length > 1) {
      // if two most recent maintenance or repair in a month
      OldKilometer = lastMaintenance.Maintenances[0].OdometerIndex - lastMaintenance.Maintenances[1].OdometerIndex;
      const lastDate = new Date(lastMaintenance.Maintenances[0].RepairFinishDate);
      const preLastDate = new Date(lastMaintenance.Maintenances[1].RepairFinishDate);
      NumberOfDaysOld = differenceInDays(lastDate, preLastDate);
    } else if (lastMaintenance?.Maintenances?.length === 1) {
      // if two most recent maintenance or repair in two different month
      //removes the last maintenance or repair from the array
      const MaintenanceReverseNew = MaintenanceReverse.slice(lastIndex + 1);
      //find the last in new array
      const preLastMaintenance = MaintenanceReverseNew.find((item) => item);

      OldKilometer = preLastMaintenance
        ? lastMaintenance.Maintenances[0].OdometerIndex - preLastMaintenance.Maintenances[0].OdometerIndex
        : lastMaintenance.Maintenances[0].OdometerIndex;
      const lastDate = new Date(lastMaintenance.Maintenances[0].RepairFinishDate);
      const preLastDate = preLastMaintenance ? new Date(preLastMaintenance.Maintenances[0].RepairFinishDate) : null;
      NumberOfDaysOld = preLastDate ? differenceInDays(lastDate, preLastDate) : 0;
    }

    reportCopy.Warning = mapStatus(report.Warning);
    reportCopy.STT = stt;
    reportCopy.index = stt;
    reportCopy.CarType = 'Xe đầu kéo';
    reportCopy.OldKilometer = OldKilometer;
    reportCopy.NumberOfDaysOld = NumberOfDaysOld;
    reportCopy.Processed = true;
    return reportCopy;
  });
  return indexedReports;
}

const mapStatus = (reportWarning) => {
  if (typeof reportWarning === 'string') return reportWarning;
  switch (reportWarning) {
    case 1:
      return null;
    case 2:
      return 'Cần thay thế';
    case 3:
      return 'Quá hạn';
    default:
      break;
  }
};

const mapDatabyMonth2 = (data = []) => {
  let result = null;
  result = data.map((item2) => `${moment(item2.RepairFinishDate).format('DD/MM/YYYY')}\n${item2.OdometerIndex + 'km'}`);
  return result;
};
const itemSample = {
  AllowFormula: false,
  DisplayInFormular: false,
  DisplayStatus: true,
  DisplayStatusInFormula: false,
  Formula: '',
  LastIndex: false,
  RequirementValue: false,
  ScreenDisplayText: null,
  ScreenName: 'MaintenanceRepairReport',
  Size: 120,
  TableRef: null,
  UserId: 2,
  bodyStyle: { maxWidth: 100, minWidth: 100 },
  headerStyle: { maxWidth: 100, minWidth: 100 },
  SysSettingGrids: [],
  IsAdditionColumns: true
};
export function mapColumns(fromDate, columns, screenName) {
  const ScreenName = ['MaintenanceRepairReport'];
  if (ScreenName.includes(screenName) && columns.length > 1) {
    let monthOFromDate = new Date(fromDate).getMonth() + 1;
    let currentMonth = new Date().getMonth() + 1;
    let yearAmount = new Date().getFullYear() - new Date(fromDate).getFullYear();
    let col = [];
    let toYear = new Date().getFullYear();
    for (let i = yearAmount; i >= 0; i--) {
      let yearCol = toYear - i;
      let SysSettingGrids = [];
      let itemParent = {
        index: yearCol + '',
        label: yearCol + '',
        ColumnName: yearCol + '',
        DisplayText: yearCol + '',
        ...itemSample
      };
      const exist = columns.find((item) => item.index === itemParent.index);
      if (exist) continue;
      let j = yearAmount !== i ? 1 : monthOFromDate;
      for (j; j <= 12; j++) {
        SysSettingGrids.push({
          index: yearCol + '' + j,
          label: 'T' + j,
          ParentColumn: itemParent.index,
          ColumnName: yearCol + '' + j,
          DisplayText: 'T' + j,
          ...itemSample
        });
        if (j === currentMonth && i === 0) {
          break;
        }
      }

      itemParent.SysSettingGrids = SysSettingGrids;
      col.push(itemParent);
    }
    let columnsDisplay = [...columns.slice(0, columns?.length - 2), ...col, ...columns.slice(columns?.length - 2)];
    return columnsDisplay;
  }
  return columns;
}
export function checkAddPropertiesColumns(columns, customSetting) {
  const result = customSetting ? addProperty(columns, customSetting) : columns;
  return result;
}
export const setting = (displayColumnInfos) => {
  let result = {};
  if (displayColumnInfos && displayColumnInfos.length > 1) {
    result.all = { disableMoving: true };
    const indexStart = displayColumnInfos.findIndex((item) => item.IsAdditionColumns);
    const columns = displayColumnInfos.splice(indexStart, 13);
    columns.forEach((item) => {
      result[item.index] = {
        bodyClassName: 'text-center',
        disableBtnCheckbox: true
      };
    });
  }
  return result;
};
