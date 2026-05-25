import React from 'react';
import ContentEditable from 'react-contenteditable';
import { Link } from 'react-router-dom';
import { Button, Input } from 'reactstrap';
import { Checkbox } from 'antd';
import { formatedNumber } from 'commons/formatedNumber';
import { formatNumberToReadableString, numberOf } from 'commons/MathUtils';
import { toMoneyText } from 'commons/numberFormatToMoney';
import { renderSignatureBlock } from 'commons/pdfUtils';
import {
  composeDriverName,
  formatDateTime,
  formmatDateToDDMMYYYYY,
  isNullOrEmpty,
  mapValueToFieldReport,
  renderHeaderReportPrint
} from 'commons/utils';
import { dataImg } from 'file/logo-image';
import moment from 'moment';
import { columnsHeaderForPayment, columnViewFile } from 'Pages/Accountant/AdvanceManagement/column';
import { findIndexColumnsInArray } from 'Pages/Report/BussinessResultReport/Form/utils';
import DeletePopConfirm from 'views/DeletePopConfirm/DeletePopConfirm';

import { ADVANCE_REPORT, FUND_MANAGEMENT, PEMISSION_ADVANCE_PAYMENT } from '..';
import { mapName } from '.';
import Select from './Select';
import { EditOutlined, PrinterOutlined } from '@ant-design/icons';

const date = new Date();

function createTableDataPayment(item, index) {
  const isStyleCurrency = ['TotalMoney', 'UnitPrice'];
  const styleCenter = ['STT', 'Quantity'];
  return columnViewFile.map((column, i) => {
    return {
      text: mapValueDisplayDocumentPayment(column.index, index ? index : i, item),
      fontSize: 10,
      alignment: isStyleCurrency.includes(column.index + '')
        ? 'right'
        : styleCenter.includes(column.index + '')
        ? 'center'
        : ''
    };
  });
}

function mapValueDisplayDocumentPayment(indexValue, i, item) {
  switch (indexValue) {
    case 'STT':
      return i + 1;
    case 'Content':
      return item.Content ?? '';
    case 'Quantity':
      return item.Amount ?? '';
    case 'UnitPrice':
      return item.Price ? formatedNumber(item.Price) : null;
    case 'TotalMoney':
      return item.TotalMoney ? formatedNumber(item.TotalMoney) : null;
    case 'OrderNum':
      return item.OrderNum ?? '';
    case 'Note':
      return item.Description ?? '';
    default:
      return '';
  }
}
export function createDocDefinitionAdvance(report, props) {
  const arr = createTableDataPayment(report);
  const Date = date.getDate();
  const Month = date.getMonth() + 1;
  const Year = date.getFullYear();
  const companyName = mapValueToFieldReport(props.dataItems, 'Report_Company_Name');
  const employee = report?.Receiver ? `${report?.Receiver?.FirstName} ${report?.Receiver?.LastName}` : '';
  const EmployeeCode = report?.Receiver?.EmployeeCode ?? '';
  const content = report.Content ?? '';
  const BillBookingNo = report?.Consignment?.BillBookingNo ?? '';
  const ConsignmentCode = report?.Consignment?.ConsignmentCode ?? '';
  const ConsignmentCustomsDeclarationNo = report?.Consignment?.CustomsDeclarationNo ?? '';
  const ConsignmentCustomerName = report?.Consignment?.CustomerName ?? '';
  const ConsignmentNote = report?.Consignment?.Note ?? '';
  const ifFWD = props?.columns?.some((i) => i.ColumnName === 'ConsignmentCustomerName')
    ? [
        {
          margin: [0, 0, 0, 5],
          columns: [
            {
              text: `Mã lô: ${ConsignmentCode}`,
              alignment: 'left',
              fontSize: 12
            },
            {
              text: `FWD: ${ConsignmentCustomerName}`,
              alignment: 'left',
              fontSize: 12
            }
          ]
        },

        {
          margin: [0, 0, 0, 5],
          columns: [
            {
              text: `Số tờ khai	: ${ConsignmentCustomsDeclarationNo}`,
              alignment: 'left',
              fontSize: 12
            },

            {
              text: `Khách hàng: ${ConsignmentNote}`,
              alignment: 'left',
              fontSize: 12
            }
          ]
        },
        {
          text: `Bill/Booking: ${BillBookingNo}`,
          alignment: 'left',
          fontSize: 12,
          margin: [0, 0, 0, 5]
        }
      ]
    : [];
  const signature = renderSignatureBlock({
    userLogin: 'Root'
  });
  const docDefinition =
    report.TravelType === 2
      ? {
          pageSize: 'A3',
          pageOrientation: 'portrait',
          content: [
            renderHeaderReportPrint(props.dataItems, dataImg),
            { text: 'PHIẾU ĐỀ NGHỊ TẠM ỨNG', style: 'header' },
            '',
            '',
            {
              text: `Ngày ${Date} tháng ${Month} năm ${Year}`,
              alignment: 'center',
              margin: [0, 0, 0, 10]
            },
            '',
            {
              text: `Kính gửi: BGĐ ${companyName !== undefined && companyName !== null ? companyName : ''}`,
              alignment: 'left',
              margin: [0, 0, 0, 5],
              style: 'sendto'
            },
            {
              margin: [0, 0, 0, 5],
              columns: [
                {
                  width: '50%',
                  text: `Tên tôi là : ${employee}`,
                  alignment: 'left',
                  fontSize: 12
                }
                // {
                //   width: '50%',
                //   text: `MNV: ${EmployeeCode}`,
                //   alignment: 'left',
                //   fontSize: 12
                // }
              ],
              columnGap: 10
            },
            {
              text: `Bộ phận: ${report?.Receiver?.DepartmentName ?? ''}`,
              alignment: 'left',
              margin: [0, 0, 0, 10],
              fontSize: 12
            },
            {
              text: `Đề nghị tạm ứng số tiền : ${
                report.TotalMoney !== undefined && report.TotalMoney !== null
                  ? formatNumberToReadableString(report.TotalMoney)
                  : ''
              } VNĐ`,
              alignment: 'left',
              margin: [0, 0, 0, 5],
              fontSize: 12
            },
            {
              text: `Số tiền bằng chữ: : ${
                report.TotalMoney !== undefined && report.TotalMoney !== null ? toMoneyText(report.TotalMoney) : ''
              } VNĐ`,
              alignment: 'left',
              margin: [0, 0, 0, 5],
              fontSize: 12
            },
            {
              text: `Số bill: ${BillBookingNo}`,
              alignment: 'left',
              margin: [0, 0, 0, 5],
              fontSize: 12
            },
            {
              text: `Lý do: ${content}`,
              alignment: 'left',
              margin: [0, 0, 0, 5],
              fontSize: 12
            },
            renderSigns()
          ],
          styles: {
            title: {
              fontSize: 18,
              bold: true,
              margin: [100, 0, 0, 5],
              alignment: 'left'
            },
            subtitle: {
              fontSize: 14,
              bold: true,
              alignment: 'left'
            },
            header: {
              fontSize: 15,
              bold: true,
              margin: [0, 40, 5, 10],
              alignment: 'center'
            },
            subheader: {
              fontSize: 14,
              bold: true,
              margin: [100, 0, 0, 5],
              alignment: 'left'
            },
            tableExample: {
              margin: [0, 0, 0, 5]
            },
            author: {
              italics: true,
              alignment: 'right'
            }
          },
          defaultStyle: {}
        }
      : {
          pageSize: 'A3',
          pageOrientation: 'portrait',
          content: [
            renderHeaderReportPrint(props.dataItems, dataImg),
            { text: 'PHIẾU ĐỀ NGHỊ THANH TOÁN', style: 'header' },
            '',
            '',
            {
              text: `Ngày ${Date} tháng ${Month} năm ${Year}`,
              alignment: 'center',
              margin: [0, 0, 0, 10]
            },
            '',
            // {
            //   text: `Kính gửi: BGĐ ${companyName !== undefined && companyName !== null ? companyName : ''}`,
            //   alignment: 'left',
            //   margin: [0, 0, 0, 5],
            //   style: 'sendto'
            // },
            {
              margin: [0, 0, 0, 5],
              columns: [
                {
                  width: '50%',
                  text: `Tên tôi là : ${employee}`,
                  alignment: 'left',
                  fontSize: 12
                }
                // {
                //   width: '50%',
                //   text: `MNV: ${EmployeeCode}`,
                //   alignment: 'left',
                //   fontSize: 12
                // }
              ],
              columnGap: 10
            },
            // {
            //   text: `Bộ phận: ${report?.Receiver?.DepartmentName ?? ''}`,
            //   alignment: 'left',
            //   margin: [0, 0, 0, 10],
            //   fontSize: 12
            // },
            ...ifFWD,

            {
              text: `Đề nghị thanh toán số tiền : ${
                report.TotalMoney !== undefined && report.TotalMoney !== null
                  ? formatNumberToReadableString(report.TotalMoney)
                  : ''
              } VNĐ`,
              alignment: 'left',
              margin: [0, 0, 0, 5],
              fontSize: 12
            },
            {
              text: `Số tiền bằng chữ : ${
                report.TotalMoney !== undefined && report.TotalMoney !== null ? toMoneyText(report.TotalMoney) : ''
              } VNĐ`,
              alignment: 'left',
              margin: [0, 0, 0, 5],
              fontSize: 12
            },
            {
              text: `Lý do: ${content}`,
              alignment: 'left',
              margin: [0, 0, 0, 5],
              fontSize: 12
            },
            {
              table: {
                widths: [30, '*', 70, 80, 80, 90, 100],
                body: [columnsHeaderForPayment, arr]
              }
            },
            renderSigns()
          ],
          styles: {
            title: {
              fontSize: 18,
              bold: true,
              margin: [100, 0, 0, 5],
              alignment: 'left'
            },
            subtitle: {
              fontSize: 14,
              bold: true,
              alignment: 'left'
            },
            header: {
              fontSize: 15,
              bold: true,
              margin: [0, 40, 5, 10],
              alignment: 'center'
            },
            subheader: {
              fontSize: 14,
              bold: true,
              margin: [100, 0, 0, 5],
              alignment: 'left'
            },
            tableExample: {
              margin: [0, 0, 0, 5]
            },
            author: {
              italics: true,
              alignment: 'right'
            }
          },
          defaultStyle: {}
        };
  return docDefinition;
}

export function createDocDefinitionsAdvance(report, props) {
  const arrRow = [];

  const BillBookingNo = report[0]?.Consignment?.BillBookingNo ?? '';
  const ConsignmentCode = report[0]?.Consignment?.ConsignmentCode ?? '';
  const ConsignmentCustomsDeclarationNo = report[0]?.Consignment?.CustomsDeclarationNo ?? '';
  const ConsignmentCustomerName = report[0]?.Consignment?.CustomerName ?? '';
  const ConsignmentNote = report[0]?.Consignment?.Note ?? '';
  const ifFWD = props?.columns?.some((i) => i.ColumnName === 'ConsignmentCustomerName')
    ? [
        {
          margin: [0, 0, 0, 5],
          columns: [
            {
              text: `Mã lô: ${ConsignmentCode}`,
              alignment: 'left',
              fontSize: 12
            },
            {
              text: `FWD: ${ConsignmentCustomerName}`,
              alignment: 'left',
              fontSize: 12
            }
          ]
          // columnGap: 10
        },

        {
          margin: [0, 0, 0, 5],
          columns: [
            {
              text: `Số tờ khai	: ${ConsignmentCustomsDeclarationNo}`,
              alignment: 'left',
              fontSize: 12
            },
            {
              text: `Khách hàng: ${ConsignmentNote}`,
              alignment: 'left',
              fontSize: 12
            }
          ]
        },
        {
          text: `Bill/Booking: ${BillBookingNo}`,
          alignment: 'left',
          fontSize: 12,
          margin: [0, 0, 0, 5]
        }
      ]
    : [
        {
          margin: [0, 0, 0, 5],
          columns: [
            {
              text: `Mã lô: ${ConsignmentCode}`,
              alignment: 'left',
              fontSize: 12
            }
          ]
          // columnGap: 10
        }
      ];

  const newReport = [...report];
  const total = report.reduce(
    (prev, next) => {
      prev.TotalMoney += numberOf(next?.TotalMoney ?? 0);
      return prev;
    },
    {
      TotalMoney: 0
    }
  );
  newReport.push({ Content: 'Tổng', TotalMoney: total.TotalMoney });

  newReport
    .map((item) => ({ ...item, OrderNum: item.OrderNumText }))
    .forEach((item, i) => {
      const arr = createTableDataPayment(item, i);
      arrRow.push(arr);
    });

  const Date = date.getDate();
  const Month = date.getMonth() + 1;
  const Year = date.getFullYear();
  const companyName = mapValueToFieldReport(props.dataItems, 'Report_Company_Name');
  const isOneOrManyEmployee = report.every(
    (val, i, arr) => val.ReceiverId !== 0 && val.ReceiverId === arr[0].ReceiverId
  );
  let employee = '';
  let EmployeeCode = '';
  if (isOneOrManyEmployee) {
    employee = report?.[0].Receiver ? `${report?.[0].Receiver?.FirstName} ${report?.[0].Receiver?.LastName}` : '';
    EmployeeCode = report?.[0].Receiver?.EmployeeCode ?? '';
  }
  const content = report.Content ?? '';
  const totalPayment = report.reduce((total, obj) => {
    if (isNullOrEmpty(obj.TotalMoney) || obj.TotalMoney === 0) {
      return total + 0;
    } else return total + Number(obj.TotalMoney.replace(/[^0-9.-]+/g, ''));
  }, 0);
  const DepartmentName = report.map((item) => item?.Receiver?.DepartmentName).join(',');
  const docDefinition =
    report[0].TravelType === 2
      ? {
          pageSize: 'A3',
          pageOrientation: 'portrait',
          content: [
            renderHeaderReportPrint(props.dataItems, dataImg),
            { text: 'PHIẾU ĐỀ NGHỊ TẠM ỨNG', style: 'header' },
            '',
            '',
            {
              text: `Ngày ${Date} tháng ${Month} năm ${Year}`,
              alignment: 'center',
              margin: [0, 0, 0, 10]
            },
            '',
            {
              text: `Kính gửi: BGĐ ${companyName !== undefined && companyName !== null ? companyName : ''}`,
              alignment: 'left',
              margin: [0, 0, 0, 5],
              style: 'sendto'
            },
            {
              margin: [0, 0, 0, 5],
              columns: [
                {
                  width: '50%',
                  text: `Tên tôi là : ${employee}`,
                  alignment: 'left',
                  fontSize: 12
                }
                // {
                //   width: '50%',
                //   text: `MNV: ${EmployeeCode}`,
                //   alignment: 'left',
                //   fontSize: 12
                // }
              ],
              columnGap: 10
            },
            {
              text: `Bộ phận: ${DepartmentName ?? ''}`,
              alignment: 'left',
              margin: [0, 0, 0, 10],
              fontSize: 12
            },
            {
              text: `Đề nghị thanh toán số tiền : ${formatNumberToReadableString(totalPayment)} VNĐ`,
              alignment: 'left',
              margin: [0, 0, 0, 5],
              fontSize: 12
            },
            {
              text: `Số tiền bằng chữ: ${toMoneyText(totalPayment)} VNĐ`,
              alignment: 'left',
              margin: [0, 0, 0, 5],
              fontSize: 12
            },
            {
              text: `Lý do: ${content}`,
              alignment: 'left',
              margin: [0, 0, 0, 5],
              fontSize: 12
            },
            {
              table: {
                widths: [30, '*', 70, 80, 80, 90, 100],
                body: [columnsHeaderForPayment, ...arrRow]
              }
            },
            renderSigns()
          ],
          styles: {
            title: {
              fontSize: 18,
              bold: true,
              margin: [100, 0, 0, 5],
              alignment: 'left'
            },
            subtitle: {
              fontSize: 14,
              bold: true,
              alignment: 'left'
            },
            header: {
              fontSize: 15,
              bold: true,
              margin: [0, 40, 5, 10],
              alignment: 'center'
            },
            subheader: {
              fontSize: 14,
              bold: true,
              margin: [100, 0, 0, 5],
              alignment: 'left'
            },
            tableExample: {
              margin: [0, 0, 0, 5]
            },
            author: {
              italics: true,
              alignment: 'right'
            }
          },
          defaultStyle: {}
        }
      : {
          pageSize: 'A3',
          pageOrientation: 'portrait',
          content: [
            renderHeaderReportPrint(props.dataItems, dataImg),
            { text: 'PHIẾU ĐỀ NGHỊ THANH TOÁN', style: 'header' },
            '',
            '',
            {
              text: `Ngày ${Date} tháng ${Month} năm ${Year}`,
              alignment: 'center',
              margin: [0, 0, 0, 10]
            },
            '',
            // {
            //   text: `Kính gửi: BGĐ ${companyName !== undefined && companyName !== null ? companyName : ''}`,
            //   alignment: 'left',
            //   margin: [0, 0, 0, 5],
            //   style: 'sendto'
            // },
            {
              margin: [0, 0, 0, 5],
              columns: [
                {
                  width: '50%',
                  text: `Tên tôi là : ${employee}`,
                  alignment: 'left',
                  fontSize: 12
                }
                // {
                //   width: '50%',
                //   text: `MNV: ${EmployeeCode}`,
                //   alignment: 'left',
                //   fontSize: 12
                // }
              ],
              columnGap: 10
            },
            ...ifFWD,
            // {
            //   text: `Bộ phận: ` + report?.Receiver?.DepartmentName,
            //   alignment: 'left',
            //   margin: [0, 0, 0, 10],
            //   fontSize: 12
            // },
            {
              text: `Đề nghị thanh toán số tiền : ${formatNumberToReadableString(totalPayment)} VNĐ`,
              alignment: 'left',
              margin: [0, 0, 0, 5],
              fontSize: 12
            },
            {
              text: `Số tiền bằng chữ: ${toMoneyText(totalPayment)} VNĐ`,
              alignment: 'left',
              margin: [0, 0, 0, 5],
              fontSize: 12
            },
            {
              text: `Lý do: ${content}`,
              alignment: 'left',
              margin: [0, 0, 0, 5],
              fontSize: 12
            },
            {
              table: {
                widths: [30, '*', 70, 80, 80, 90, 100],
                body: [columnsHeaderForPayment, ...arrRow]
              }
            },
            renderSigns()
          ],
          styles: {
            title: {
              fontSize: 18,
              bold: true,
              margin: [100, 0, 0, 5],
              alignment: 'left'
            },
            subtitle: {
              fontSize: 14,
              bold: true,
              alignment: 'left'
            },
            header: {
              fontSize: 15,
              bold: true,
              margin: [0, 40, 5, 10],
              alignment: 'center'
            },
            subheader: {
              fontSize: 14,
              bold: true,
              margin: [100, 0, 0, 5],
              alignment: 'left'
            },
            tableExample: {
              margin: [0, 0, 0, 5]
            },
            author: {
              italics: true,
              alignment: 'right'
            }
          },
          defaultStyle: {}
        };

  return docDefinition;
}

function renderSigns() {
  return {
    margin: [0, 30, 0, 50],
    style: 'sign',
    columns: [
      {
        width: '20%',
        text: 'Người lập phiếu',
        alignment: 'center'
      },
      {
        width: '20%',
        text: 'Người nhận tiền',
        alignment: 'center'
      },
      {
        width: '20%',
        text: 'Kế toán',
        alignment: 'center'
      },
      {
        width: '20%',
        text: 'Thủ quỹ',
        alignment: 'center'
      },
      {
        width: '20%',
        text: 'Giám đốc',
        alignment: 'center'
      }
    ],
    columnGap: 10
  };
}

export const mapDataDownPayment = (item, columnIndex, indexRow, startIndexRow) => {
  switch (columnIndex) {
    case 'STT':
      return indexRow + 1;
    case 'Date':
      return item.Month + '/' + item.Year;
    case 'FeeName':
      return 'Tính tồn:';
    case 'Receiver':
      return composeDriverName(item.Receiver);
    case 'TotalMoney':
      return item?.TotalMoney ? formatNumberToReadableString(item.TotalMoney) : '';
    case 'ResidualMoney':
      // return '0';
      return item?.TotalMoney ? formatNumberToReadableString(item.TotalMoney) : '';
    default:
      return '';
  }
};
export const columnsRenderDataDownPayment = [
  {
    startIndex: 'STT',
    endIndex: 'Date',
    columnIndex: 'STT',
    alignment: 'right'
  },
  {
    startIndex: 'Date',
    endIndex: 'ConsignmentCode',
    columnIndex: 'Date',
    alignment: 'center'
  },
  {
    startIndex: 'ConsignmentCode',
    endIndex: 'ReceivedName',
    columnIndex: 'FeeName',
    alignment: 'left'
  },
  {
    startIndex: 'ReceivedName',
    endIndex: 'ReceivedName',
    columnIndex: 'Receiver',
    alignment: 'left'
  },
  {
    startIndex: 'Accountant',
    endIndex: 'Accountant',
    columnIndex: '',
    alignment: 'left'
  },
  {
    startIndex: 'RemainMoney',
    endIndex: 'RemainMoney',
    columnIndex: 'TotalMoney',
    alignment: 'right'
  },
  {
    startIndex: 'ResidualMoney',
    endIndex: 'ResidualMoney',
    columnIndex: 'ResidualMoney',
    alignment: 'right'
  },
  {
    startIndex: 'ResidualMoney',
    // endIndex: 'Date',
    columnIndex: '',
    alignment: 'left'
  }
];

export const renderAddingRow = (item, index, startIndex, columnsRenderData, displayColumnInfos, mapData) => {
  const dataRender = columnsRenderData.map((itemCol) => {
    const start = findIndexColumnsInArray(displayColumnInfos, itemCol.startIndex);
    const end = findIndexColumnsInArray(displayColumnInfos, itemCol.endIndex);
    const exitColumn = start !== -1;
    const notColSpan = itemCol.startIndex === itemCol.endIndex;
    // nếu tồn tại column => tính colspan, k tồn tại => colSpan =0 => k render
    // nếu startIndex = endIndex => colSpan = 1
    // nếu k có endIndex => gộp từ column đó đến hết bảng
    // khó hiểu
    const colSpan = exitColumn
      ? itemCol.endIndex
        ? notColSpan
          ? 1
          : end - start
        : displayColumnInfos.length - start
      : 0;
    const data = mapData(item, itemCol.columnIndex, index, startIndex);
    return {
      alignment: itemCol.alignment,
      data,
      colSpan
    };
  });

  return (
    <React.Fragment>
      <tr style={{ fontWeight: 'bold', fontStyle: 'italic' }} key={index}>
        {dataRender.map((data, indexTD) => {
          return data.colSpan ? (
            <td colSpan={data.colSpan} style={{ textAlign: data.alignment }} key={`${index}${indexTD}`}>
              {data.data}
            </td>
          ) : null;
        })}
      </tr>
    </React.Fragment>
  );
};

export const columnsRenderDataFund = [
  {
    startIndex: 'STT',
    endIndex: 'Date',
    columnIndex: 'STT',
    alignment: 'right'
  },
  {
    startIndex: 'Date',
    endIndex: 'Content',
    columnIndex: 'Date',
    alignment: 'center'
  },
  {
    startIndex: 'Content',
    endIndex: 'Receiver',
    columnIndex: 'Content',
    alignment: 'left'
  },
  // {
  //   startIndex: 'Spender',
  //   endIndex: 'Receiver',
  //   columnIndex: '',
  //   alignment: 'left'
  // },
  {
    startIndex: 'Receiver',
    endIndex: 'TotalMoney',
    columnIndex: 'Receiver',
    alignment: 'left'
  },
  {
    startIndex: 'TotalMoney',
    endIndex: 'ResidualMoney',
    columnIndex: '',
    alignment: 'left'
  },
  {
    startIndex: 'ResidualMoney',
    endIndex: 'ResidualMoney',
    columnIndex: 'ResidualMoney',
    alignment: 'right'
  },
  {
    startIndex: 'ResidualMoney',
    // endIndex: 'Date',
    columnIndex: '',
    alignment: 'left'
  }
];
export const mapDataFund = (item, columnIndex, indexRow, startIndexRow) => {
  switch (columnIndex) {
    case 'STT':
      return indexRow + 1;
    case 'Date':
      return item.Month + '/' + item.Year;
    case 'Content':
      return 'Tính tồn:';
    case 'Receiver':
      return composeDriverName(item.Receiver);
    case 'ResidualMoney':
      return item?.TotalMoney ? formatNumberToReadableString(item.TotalMoney) : '';
    default:
      return '';
  }
};

export const mapFundsManagementReport = (
  preprocessingReports,
  editFunc,
  DeleteFunc,
  onClickPrintPdfAdvance,
  onLockFunds,
  permission
) => {
  if (!preprocessingReports || !preprocessingReports.length) return preprocessingReports;
  let disabled = false;
  (permission ?? []).forEach((item) => {
    if (FUND_MANAGEMENT.includes(item?.Id)) {
      disabled = true;
    }
  });
  return preprocessingReports?.map((report, index) => {
    const isLockedFunds = report.LockedFunds;
    return {
      ...report,
      STT: index + 1,
      AdvanceDate: report.AdvanceDate ? formmatDateToDDMMYYYYY(report.AdvanceDate) : null,
      Date: formmatDateToDDMMYYYYY(report.DateImport) || null,
      CreatedDate: report.CreatedDate ? formatDateTime(report.CreatedDate) : null,
      ModifiedDate: report.ModifiedDate ? formatDateTime(report.ModifiedDate) : null,
      Changing:
        report.TravelType === 1
          ? report.DifferingMoney
            ? formatNumberToReadableString(report.DifferingMoney)
            : 0
          : '',
      Content: report.TravelType === 1 ? mapName(report) : report.Content ? report.Content : '',
      Receiver:
        report.Receiver && report.Receiver.FirstName && report.Receiver.LastName
          ? `${report.Receiver.FirstName} ${report.Receiver.LastName}`
          : '',
      TotalMoney: report.TotalMoney
        ? report.TravelType === 1
          ? formatNumberToReadableString(0 - report.TotalMoney)
          : formatNumberToReadableString(report.TotalMoney)
        : 0,
      ResidualMoney: formatNumberToReadableString(report.CurrentMoney),
      CurrentMoneyChecked: formatNumberToReadableString(report.CurrentMoneyChecked),
      Note: report.Description,
      LockedFunds: (
        <Checkbox key={index} checked={isLockedFunds} className="ml-4" onChange={() => onLockFunds(report)} />
      ),
      Actions:
        report.TravelType === 3 ? (
          <React.Fragment>
            <div className='action-btn'>
              <Button
                disabled={!disabled}
                className="button-action"
                onClick={(event) => {
                  onClickPrintPdfAdvance(report);
                }}
              >
                <PrinterOutlined/>
              </Button>

              <Button
                disabled={!disabled}
                className="button-action"
                onClick={() => editFunc(report)}
              >
                <EditOutlined/>
              </Button>
              <DeletePopConfirm
                onOk={() => DeleteFunc(report.Id)}
                onCancel={() => {}}
                confirmTitle={'Xóa dữ liệu?'}
                okText={'Xác nhận'}
                cancelText={'Hủy'}
                okIcon={'fa fa-check'}
                cancelIcon={'fa fa-times'}
                className="button-action"
                disabled={!disabled}
              />
            </div>
          </React.Fragment>
        ) : (
          <React.Fragment>
            <div className='action-btn'>
              <DeletePopConfirm
                onOk={() => DeleteFunc(report.Id, report.TravelType)}
                onCancel={() => {}}
                confirmTitle={'Xóa dữ liệu?'}
                okText={'Xác nhận'}
                cancelText={'Hủy'}
                okIcon={'fa fa-check'}
                cancelIcon={'fa fa-times'}
                className="button-action"
                disabled={!disabled}
              />
            </div>
          </React.Fragment>
        )
    };
  });
};

export const mapAdvanceReportReport = (preprocessingReports, advanceFunction, onClickPrintPdfAdvance, permission) => {
  if (!preprocessingReports || !preprocessingReports.length) return preprocessingReports;
  return preprocessingReports?.map((report, index) => {
    // phân quyền nếu thuộc nhóm quản lí quỹ thì hiện các nút chỉnh sửa, xóa
    let disabled = false;
    (permission ?? []).forEach((item) => {
      if (ADVANCE_REPORT.includes(item?.Id)) {
        disabled = true;
      }
    });
    return {
      ...report,
      ConsignmentCustomsDeclarationNo: report?.Consignment?.CustomsDeclarationNo || null,
      ConsignmentNote: report?.Consignment?.Note || null,
      ConsignmentCustomerName: report?.Consignment?.CustomerName || null,
      SettlementDate: report.SettlementDate ? moment(report.SettlementDate).format('DD/MM/yyyy') : null,
      BillBookingNo: report?.Consignment?.BillBookingNo,
      STT: index + 1,
      Date: report.DateImport ? moment(report.DateImport).format('DD/MM/yyyy') : null,
      CreatedDate: report.CreatedDate ? formatDateTime(report.CreatedDate) : null,
      ModifiedDate: report.ModifiedDate ? formatDateTime(report.ModifiedDate) : null,
      ConsignmentCode: (
        <Link to={`/accounting/settlement-of-order/${report?.ConsignmentId}/${report?.Consignment?.ConsignmentCode}`}>
          {report.Consignment ? report.Consignment.ConsignmentCode : ''}
        </Link>
      ),
      FeeName: report.Content ? report.Content : '',
      Changing:
        report.TravelType === 1
          ? report.DifferingMoney
            ? formatNumberToReadableString(report.DifferingMoney)
            : 0
          : '',
      Unit: report.Unit ? report.Unit.UnitName : '',
      OrderNum: report.OrderNum || '',
      OrderNumText: report.OrderNum || '',
      TotalMoney: report.TotalMoney ? formatNumberToReadableString(report.TotalMoney) : 0,
      DeliveryDate: report.OrderDate ? moment(report.OrderDate).format('DD/MM/yyyy') : null,
      RemainMoney: report.PreMonthMoneyExists ? formatNumberToReadableString(report.PreMonthMoneyExists) : 0,
      Accountant: composeDriverName(report.Accountant),
      // report.Accountant && report.Accountant.FirstName && report.Accountant.LastName
      //   ? `${report.Accountant.FirstName} ${report.Accountant.LastName}`
      //   : '',
      ReceivedName: composeDriverName(report.Receiver),
      // report.Receiver && report.Receiver.FirstName && report.Receiver.LastName
      //   ? `${report.Receiver.FirstName} ${report.Receiver.LastName}`
      //   : '',
      Quantity: report.Amount,
      UnitPrice: formatNumberToReadableString(report.Price),
      ResidualMoney: formatNumberToReadableString(report.CurrentMoney),
      Note: report.Description,
      Actions: (
        <React.Fragment>
          <div className='action-btn'>
            <Button
              className="button-action"
              onClick={(event) => {
                onClickPrintPdfAdvance(report);
              }}
            >
              <PrinterOutlined/>
            </Button>
            <Button
              className="button-action"
              onClick={() => advanceFunction.onEditAdvance(report)}
              disabled={!disabled}
            >
              <EditOutlined/>
            </Button>

            <DeletePopConfirm
              onOk={() => advanceFunction.onClickDeleteAdvance(report.Id)}
              onCancel={() => {}}
              confirmTitle={report.TravelType === 1 ? 'Hủy thanh toán?' : 'Xóa dữ liệu?'}
              okText={'Xác nhận'}
              cancelText={'Hủy'}
              okIcon={'fa fa-check'}
              cancelIcon={'fa fa-times'}
              className="button-action"
              // style={{ display: report?.CreatedBy ? 'none' : 'block' }}
              disabled={!disabled}

              // disabled={!moment(report.DateImport).isSame(new Date(), 'month')}
            />
          </div>
        </React.Fragment>
      )
    };
  });
};

export const FeeCategory = {
  14: 'Phí dịch vụ',
  1: 'Phí hải quan',
  2: 'Phí chi hộ trả hộ',
  3: 'Phí cược vỏ',
  6: 'Phí dịch vụ hải quan',
  8: 'Dịch vụ thông quan',
  9: 'Chứng từ',
  7: 'Phí khác'
};

const getTotalSelected = (report, selections) => {
  let render = false;
  Object.keys(selections).forEach((key) => {
    if (selections[key] && report.Id === Number(key)) {
      render = true;
    }
  });
  if (render) {
    return report.TotalMoney ? formatNumberToReadableString(report.TotalMoney) : 0;
  }
  return 0;
};

export const mapAdvancePaymentReport = (
  preprocessingReports,
  listSelection,
  advanceFunction,
  selections,
  _that,
  isEmployee,
  onClickPrintPdfAdvance,
  permission,
  isExcel
) => {
  if (!preprocessingReports || !preprocessingReports.length) return preprocessingReports;
  let disabled = false;
  (permission ?? []).forEach((item) => {
    if (PEMISSION_ADVANCE_PAYMENT.includes(item?.Id)) {
      disabled = true;
    }
  });
  return preprocessingReports?.map((report, index) => {
    const selectedItem = listSelection.find((item) => item.Id === report.Id);
    return {
      ...report,

      ConsignmentCustomsDeclarationNo: report?.Consignment?.CustomsDeclarationNo || null,
      ConsignmentNote: report?.Consignment?.Note || null,
      ConsignmentCustomerName: report?.Consignment?.CustomerName || null,
      BillBookingNo: report?.Consignment?.BillBookingNo,
      CreatedDate: report.CreatedDate ? formatDateTime(report.CreatedDate) : null,
      ModifiedDate: report.ModifiedDate ? formatDateTime(report.ModifiedDate) : null,
      SettlementDate: report.SettlementDate ? moment(report.SettlementDate).format('DD/MM/yyyy') : null,
      STT: index + 1,
      Date: report.DateImport ? moment(report.DateImport).format('DD/MM/yyyy') : null,
      ConsignmentCodePayment: report.Consignment ? report.Consignment.ConsignmentCode : '',
      FeeName: report.Content ? report.Content : '',
      Changing:
        report.TravelType === 1
          ? report.DifferingMoney
            ? formatNumberToReadableString(report.DifferingMoney)
            : 0
          : '',
      Unit: report.Unit ? report.Unit.UnitName : '',
      ContSerialNo: isExcel ? (
        report?.ConsignmentContainers?.map((item) => item?.ContSerialNo).join(', ')
      ) : (
        <Select report={report} onSearchData={advanceFunction.onSearchData} />
      ),
      PackageQuantity: report?.Consignment?.PackageQuantity,
      CustomsDeclarationNo: report?.Consignment?.CustomsDeclarationNo,
      OrderNum: (
        <ContentEditable
          className="payment_color"
          html={report.OrderNum ? report.OrderNum : ''}
          disabled={!disabled}
          onBlur={(e) => {
            advanceFunction.onUpdateOrderNum(e, report, index);
          }}
        />
      ),
      OrderNumText: report.OrderNum ? report.OrderNum : '',
      TotalSelected: getTotalSelected(report, selections),
      TotalMoney: report.TotalMoney ? formatNumberToReadableString(report.TotalMoney) : 0,
      DeliveryDate: report.OrderDate ? moment(report.OrderDate).format('DD/MM/yyyy') : null,
      RemainMoney: report.PreMonthMoneyExists ? formatNumberToReadableString(report.PreMonthMoneyExists) : 0,
      Accountant: composeDriverName(report.Accountant),
      // report.Accountant && report.Accountant.FirstName && report.Accountant.LastName
      //   ? `${report.Accountant.FirstName} ${report.Accountant.LastName}`
      //   : '',
      ReceivedName: composeDriverName(report.Receiver),
      // report.Receiver && report.Receiver.FirstName && report.Receiver.LastName
      //   ? `${report.Receiver.FirstName} ${report.Receiver.LastName}`
      //   : '',
      Quantity: (
        <ContentEditable
          className="payment_color"
          disabled={!disabled}
          html={String(report.Amount ? report.Amount : 0)}
          onChange={(e) => advanceFunction.onChangeAmount(e, report, index)}
        />
      ),
      UnitPrice: (
        <ContentEditable
          className="payment_color"
          disabled={!disabled}
          html={String(report.Price ? formatNumberToReadableString(report.Price) : 0)}
          onBlur={(e) => advanceFunction.onChangePrice(e, report, index)}
        />
      ),
      ResidualMoney: formatNumberToReadableString(report.CurrentMoney),
      Note: (
        <ContentEditable
          className="payment_color"
          disabled={!disabled}
          html={String(report.Description ? report.Description : '')}
          onBlur={(e) => advanceFunction.onUpdateNote(e, report, index)}
        />
      ),
      Selection: (
        <div style={{ textAlign: 'center' }}>
          <input
            className={'size_checkbox'}
            disabled={isEmployee === '' || !disabled}
            type="checkbox"
            id={report.Id}
            checked={selectedItem ? true : false}
            onChange={(e) => {
              const selection = { ...selections, [report.Id]: e.target.checked };
              _that.setState({ selections: selection });
              advanceFunction.onChangeCheckbox(report.Id, report, 'Selection', e);
            }}
          />
        </div>
      ),
      DateBill: (
        <div style={{ textAlign: 'center' }}>
          <Input
            type="date"
            disabled={!disabled}
            defaultValue={report?.SettlementDate?.slice(0, 10) || null}
            onBlur={(e) => {
              advanceFunction.onChangeDateBill(e, report, index);
            }}
          />
          <span style={{ display: 'none' }}>{report?.SettlementDate?.slice(0, 10) || null}</span>
        </div>
      ),
      IsLicense: (
        <div style={{ textAlign: 'center' }}>
          <input
            className={'size_checkbox'}
            disabled={!selections[`${report.Id}`] || !disabled}
            type="checkbox"
            id={report.Id}
            onChange={(e) => advanceFunction.onChangeCheckbox(report.Id, report, 'IsLicense', e)}
          />
        </div>
      ),
      Actions: (
        <React.Fragment>
          <div className='action-btn'>
            <Button
              disabled={!disabled}
              className="button-action"
              onClick={(event) => onClickPrintPdfAdvance(report)}
              color="secondary"
            >
              <PrinterOutlined/>
            </Button>
            {/* <Button  className="button-action mr-1" onClick={() => advanceFunction.onEditAdvance(report)} color="warning">
              {' '}
              <i className="fa fa-edit" aria-hidden="true"></i>{' '}
            </Button> */}

            <DeletePopConfirm
              onOk={() => advanceFunction.onClickDeleteAdvance(report.Id)}
              onCancel={() => {}}
              confirmTitle={'Hủy thanh toán?'}
              okText={'Xác nhận'}
              cancelText={'Hủy'}
              okIcon={'fa fa-check'}
              cancelIcon={'fa fa-times'}
              className="button-action"
              disabled={!disabled}

              // disabled={
              //   this.props.screenName === 'AdvanceReport' && !moment(report.DateImport).isSame(new Date(), 'month')
              // }
            />
          </div>
        </React.Fragment>
      ),
      FeeCategory: FeeCategory[report.FeeCategoryId] || ''
    };
  });
};
