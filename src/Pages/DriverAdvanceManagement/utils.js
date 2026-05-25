import React from "react";
import { Button } from "reactstrap";
import { formatedNumber } from "commons/formatedNumber";
import { formatNumberToReadableString } from "commons/MathUtils.js";
import {
  composeDriverName,
  formatDateToDDMMYYHHmm,
  mapValueToFieldReport,
  renderHeaderReportPrint,
} from "commons/utils";
import { dataImg } from "file/logo-image";
import moment from "moment";
import { findIndexColumnsInArray } from "Pages/Report/BussinessResultReport/Form/utils.js";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";

import { columnsHeaderForPayment, columnViewFile } from "./column";
import { PrinterOutlined, EditOutlined } from '@ant-design/icons';

import "./form/style.css";

pdfMake.vfs = pdfFonts;
const date = new Date();

const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);

function onClickPrintPdfAdvance(report, props) {
  const docDefinition = createDocDefinitionAdvance(report, props);
  pdfMake.createPdf(docDefinition).print();
}

export function mapDataReport(reports, props) {
  const result = reports.map((report, index) => {
    return {
      ...report,
      STT: (
        <div
          className={report.IsPaymentTask ? "payment_color" : "fomat_currency"}
        >
          {index + 1}
        </div>
      ),
      Date: (
        <div
          className={report.IsPaymentTask ? "payment_color" : "fomat_currency"}
        >
          {report.DateImport
            ? moment(report.DateImport).format("DD/MM/yyyy")
            : null}
        </div>
      ),
      IsConfirmDate: (
        <div
          className={report.IsPaymentTask ? "payment_color" : "fomat_currency"}
        >
          {report?.IsConfirmDate
            ? formatDateToDDMMYYHHmm(report?.IsConfirmDate)
            : null}
        </div>
      ),
      AdvanceDate: (
        <div
          className={report.IsPaymentTask ? "payment_color" : "fomat_currency"}
        >
          {report.AdvanceDate
            ? moment(report.AdvanceDate).format("DD/MM/yyyy")
            : null}
        </div>
      ),
      DriverPlanCode: (
        <div
          className={report.IsPaymentTask ? "payment_color" : "fomat_currency"}
        >
          {report.DriverPlanCode ?? ""}
        </div>
      ),
      FeeName: (
        <div
          className={report.IsPaymentTask ? "payment_color" : "fomat_currency"}
        >
          {report.Content ? report.Content : ""}
        </div>
      ),
      Changing: (
        <div
          className={report.IsPaymentTask ? "payment_color" : "fomat_currency"}
        >
          {formatNumberToReadableString(
            (report.TotalMoney ?? 0) - (report.OriginalMoney ?? 0),
          ) ?? 0}
        </div>
      ),
      Unit: (
        <div
          className={report.IsPaymentTask ? "payment_color" : "fomat_currency"}
        >
          {report.Unit ? report.Unit.UnitName : ""}
        </div>
      ),
      OrderNum: (
        <div
          className={report.IsPaymentTask ? "payment_color" : "fomat_currency"}
        >
          {report.OrderNum ? report.OrderNum : ""}
        </div>
      ),
      TotalMoney: (
        <div
          className={report.IsPaymentTask ? "payment_color" : "fomat_currency"}
        >
          {report.TotalMoney
            ? formatNumberToReadableString(report.TotalMoney)
            : 0}
        </div>
      ),
      TotalMoneyText:
        report.TravelType === 2 ? -report.TotalMoney : report.TotalMoney,
      DeliveryDate: (
        <div
          className={report.IsPaymentTask ? "payment_color" : "fomat_currency"}
        >
          {report.OrderDate
            ? moment(report.OrderDate).format("DD/MM/yyyy")
            : null}
        </div>
      ),
      RemainMoney: (
        <div
          className={report.IsPaymentTask ? "payment_color" : "fomat_currency"}
        >
          {report.PreMonthMoneyExists
            ? formatNumberToReadableString(report.PreMonthMoneyExists)
            : 0}
        </div>
      ),
      Accountant: (
        <div
          className={report.IsPaymentTask ? "payment_color" : "fomat_currency"}
        >
          {report.Accountant &&
          report.Accountant.FirstName &&
          report.Accountant.LastName
            ? `${report.Accountant.FirstName} ${report.Accountant.LastName}`
            : ""}
        </div>
      ),
      ReceivedName: (
        <div
          className={report.IsPaymentTask ? "payment_color" : "fomat_currency"}
        >
          {report.Receiver &&
          report.Receiver.FirstName &&
          report.Receiver.LastName
            ? `${report.Receiver.FirstName} ${report.Receiver.LastName}`
            : ""}
        </div>
      ),
      Quantity: (
        <div
          className={report.IsPaymentTask ? "payment_color" : "fomat_currency"}
        >
          {report.Amount ? report.Amount : 0}
        </div>
      ),
      UnitPrice: (
        <div
          className={report.IsPaymentTask ? "payment_color" : "fomat_currency"}
        >
          {report.Price ? formatNumberToReadableString(report.Price) : 0}
        </div>
      ),
      ResidualMoney: (
        <div
          className={report.IsPaymentTask ? "payment_color" : "fomat_currency"}
        >
          {report.CurrentMoney
            ? formatNumberToReadableString(report.CurrentMoney)
            : 0}
        </div>
      ),
      PlateNo: (
        <div
          className={report.IsPaymentTask ? "payment_color" : "fomat_currency"}
        >{`${report.PrePlateNo ?? ""} - ${report.PlateNo ?? ""}`}</div>
      ),
      Note: (
        <div
          className={report.IsPaymentTask ? "payment_color" : "fomat_currency"}
        >
          {report.Description ? report.Description : ""}
        </div>
      ),
      FeeType: (
        <div
          className={report.IsPaymentTask ? "payment_color" : "fomat_currency"}
        >
          {report.TravelType
            ? report.TravelType === 2
              ? "Hoàn ứng"
              : "Chi tạm ứng"
            : ""}
        </div>
      ),

      Actions: (
        <React.Fragment>
          <div className="action-btn">
            <Button
              className="button-action"
              onClick={(event) => onClickPrintPdfAdvance(report, props)}
            >
              <PrinterOutlined />
            </Button>
            <Button
              className="button-action"
              onClick={() => props.advanceFunction.onEditAdvance(report)}
            >
              <EditOutlined/>
            </Button>

            <DeletePopConfirm
              onOk={() => props.advanceFunction.onClickDeleteAdvance(report.Id)}
              onCancel={() => {}}
              confirmTitle={"Hủy thanh toán?"}
              okText={"Xác nhận"}
              cancelText={"Hủy"}
              okIcon={"fa fa-check"}
              cancelIcon={"fa fa-times"}
              className="button-action"
              disabled={
                props.screenName === "DriverAdvanceReport" &&
                !moment(report.DateImport).isSame(new Date(), "month")
              }
            />
          </div>
        </React.Fragment>
      ),
    };
  });
  return result;
}

function createTableDataPayment(item) {
  const isStyleCurrency = ["TotalMoney", "UnitPrice"];
  const styleCenter = ["STT", "Quantity"];
  return columnViewFile.map((column, i) => {
    return {
      text: mapValueDisplayDocumentPayment(column.index, i, item),
      fontSize: 10,
      alignment: isStyleCurrency.includes(column.index + "")
        ? "right"
        : styleCenter.includes(column.index + "")
          ? "center"
          : "",
    };
  });
}

function mapValueDisplayDocumentPayment(indexValue, i, item) {
  switch (indexValue) {
    case "STT":
      return i + 1;
    case "Content":
      return item.Content ?? "";
    case "Quantity":
      return item.Amount ?? "";
    case "UnitPrice":
      return item.Price ? formatedNumber(item.Price) : null;
    case "TotalMoney":
      return item.TotalMoney ? formatedNumber(item.TotalMoney) : null;
    case "OrderNum":
      return item.OrderNum ?? "";
    case "Note":
      return item.Description ?? "";
    default:
      return "";
  }
}
export function createDocDefinitionAdvance(report, props) {
  const arr = createTableDataPayment(report);
  const Date = date.getDate();
  const Month = date.getMonth();
  const Year = date.getFullYear();
  const companyName = mapValueToFieldReport(
    props.dataItems,
    "Report_Company_Name",
  );
  const employee = report?.Receiver
    ? `${report?.Receiver?.FirstName} ${report?.Receiver?.LastName}`
    : "";
  const EmployeeCode = report?.Receiver?.EmployeeCode ?? "";
  const content = report.Content ?? "";
  const docDefinition = !report.IsPaymentTask
    ? {
        pageSize: "A3",
        pageOrientation: "portrait",
        content: [
          renderHeaderReportPrint(props.dataItems, dataImg),
          { text: "PHIẾU ĐỀ NGHỊ TẠM ỨNG", style: "header" },
          "",
          "",
          {
            text: `Ngày ${Date} tháng ${Month} năm ${Year}`,
            alignment: "center",
            margin: [0, 0, 0, 5],
          },
          "",
          {
            text: `Kính gửi: BGĐ ${companyName !== undefined && companyName !== null ? companyName : ""}`,
            alignment: "left",
            margin: [0, 0, 0, 5],
            style: "sendto",
          },
          {
            margin: [0, 0, 0, 5],
            columns: [
              {
                width: "50%",
                text: `Tên tôi là : ${employee}`,
                alignment: "left",
                fontSize: 12,
              },
              {
                width: "50%",
                text: `MNV: ${EmployeeCode}`,
                alignment: "left",
                fontSize: 12,
              },
            ],
            columnGap: 10,
          },
          {
            text: `Bộ phận: Lái xe`,
            alignment: "left",
            margin: [0, 0, 0, 10],
            fontSize: 12,
          },
          {
            text: `Đề nghị tạm ứng số tiền : ${
              report.TotalMoney !== undefined && report.TotalMoney !== null
                ? formatNumberToReadableString(report.TotalMoney)
                : ""
            } VNĐ`,
            alignment: "left",
            margin: [0, 0, 0, 5],
            fontSize: 12,
          },
          {
            text: `Lý do: ${content}`,
            alignment: "left",
            margin: [0, 0, 0, 5],
            fontSize: 12,
          },
          renderSigns(),
        ],
        styles: {
          title: {
            fontSize: 18,
            bold: true,
            margin: [100, 0, 0, 5],
            alignment: "left",
          },
          subtitle: {
            fontSize: 14,
            bold: true,
            alignment: "left",
          },
          header: {
            fontSize: 15,
            bold: true,
            margin: [0, 50, 5, 10],
            alignment: "center",
          },
          subheader: {
            fontSize: 14,
            bold: true,
            margin: [100, 0, 0, 5],
            alignment: "left",
          },
          tableExample: {
            margin: [0, 0, 0, 5],
          },
          author: {
            italics: true,
            alignment: "right",
          },
        },
        defaultStyle: {},
      }
    : {
        pageSize: "A3",
        pageOrientation: "portrait",
        content: [
          renderHeaderReportPrint(props.dataItems, dataImg),
          { text: "PHIẾU ĐỀ NGHỊ THANH TOÁN", style: "header" },
          "",
          "",
          {
            text: `Ngày ${Date} tháng ${Month} năm ${Year}`,
            alignment: "center",
            margin: [0, 0, 0, 5],
          },
          "",
          {
            text: `Kính gửi: BGĐ ${companyName !== undefined && companyName !== null ? companyName : ""}`,
            alignment: "left",
            margin: [0, 0, 0, 5],
            style: "sendto",
          },
          {
            margin: [0, 0, 0, 5],
            columns: [
              {
                width: "50%",
                text: `Tên tôi là : ${employee}`,
                alignment: "left",
                fontSize: 12,
              },
              {
                width: "50%",
                text: `MNV: ${EmployeeCode}`,
                alignment: "left",
                fontSize: 12,
              },
            ],
            columnGap: 10,
          },
          {
            text: `Bộ phận: Lái xe`,
            alignment: "left",
            margin: [0, 0, 0, 10],
            fontSize: 12,
          },
          {
            text: `Đề nghị thanh toán số tiền : ${
              report.TotalMoney !== undefined && report.TotalMoney !== null
                ? formatNumberToReadableString(report.TotalMoney)
                : ""
            } VNĐ`,
            alignment: "left",
            margin: [0, 0, 0, 5],
            fontSize: 12,
          },
          {
            text: `Lý do: ${content}`,
            alignment: "left",
            margin: [0, 0, 0, 5],
            fontSize: 12,
          },
          {
            table: {
              widths: [30, "*", 70, 80, 80, 90, 100],
              body: [columnsHeaderForPayment, arr],
            },
          },
          renderSigns(),
        ],
        styles: {
          title: {
            fontSize: 18,
            bold: true,
            margin: [100, 0, 0, 5],
            alignment: "left",
          },
          subtitle: {
            fontSize: 14,
            bold: true,
            alignment: "left",
          },
          header: {
            fontSize: 15,
            bold: true,
            margin: [0, 50, 5, 10],
            alignment: "center",
          },
          subheader: {
            fontSize: 14,
            bold: true,
            margin: [100, 0, 0, 5],
            alignment: "left",
          },
          tableExample: {
            margin: [0, 0, 0, 5],
          },
          author: {
            italics: true,
            alignment: "right",
          },
        },
        defaultStyle: {},
      };
  return docDefinition;
}

function renderSigns() {
  return {
    margin: [0, 30, 0, 50],
    style: "sign",
    columns: [
      {
        width: "25%",
        text: "Người lập phiếu",
        alignment: "center",
      },
      {
        width: "25%",
        text: "Lái xe",
        alignment: "center",
      },
      {
        width: "25%",
        text: "Kế toán",
        alignment: "center",
      },
      {
        width: "25%",
        text: "Giám đốc",
        alignment: "center",
      },
    ],
    columnGap: 10,
  };
}

export const mapDataDriverAdvanceReport = (
  item,
  columnIndex,
  indexRow,
  startIndexRow,
) => {
  switch (columnIndex) {
    case "STT":
      return indexRow + 1;
    case "Date":
      return item.Month + "/" + item.Year;
    case "FeeName":
      return "Tính tồn:";
    case "Receiver":
      return composeDriverName(item.Receiver);
    case "TotalMoney":
      return item?.TotalMoney
        ? formatNumberToReadableString(item.TotalMoney)
        : "";
    case "ResidualMoney":
      return "0";
    default:
      return "";
  }
};
export const columnsRenderDataDriverAdvanceReportt = [
  {
    startIndex: "STT",
    endIndex: "Date",
    columnIndex: "STT",
    alignment: "right",
  },
  {
    startIndex: "Date",
    endIndex: "PlateNo",
    columnIndex: "Date",
    alignment: "center",
  },
  {
    startIndex: "PlateNo",
    endIndex: "ReceivedName",
    columnIndex: "FeeName",
    alignment: "left",
  },
  {
    startIndex: "ReceivedName",
    endIndex: "ReceivedName",
    columnIndex: "Receiver",
    alignment: "left",
  },
  {
    startIndex: "RemainMoney",
    endIndex: "RemainMoney",
    columnIndex: "TotalMoney",
    alignment: "right",
  },
  {
    startIndex: "ResidualMoney",
    endIndex: "ResidualMoney",
    columnIndex: "ResidualMoney",
    alignment: "right",
  },
  {
    startIndex: "ResidualMoney",
    // endIndex: 'Date',
    columnIndex: "",
    alignment: "left",
  },
];

export const renderAddingRow = (
  item,
  index,
  startIndex,
  columnsRenderData,
  displayColumnInfos,
  mapData,
) => {
  const dataRender = columnsRenderData.map((itemCol) => {
    const start = findIndexColumnsInArray(
      displayColumnInfos,
      itemCol.startIndex,
    );
    const end = findIndexColumnsInArray(displayColumnInfos, itemCol.endIndex);
    const exitColumn = start !== -1;
    const notColSpan = itemCol.startIndex === itemCol.endIndex;
    // nếu tồn tại column => tính colspan, k tồn tại => colSpan =0 => k render
    // nếu startIndex = endIndex => colSpan = 1
    // nếu k có endIndex => gộp từ column đó đến hết bảng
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
      colSpan,
    };
  });

  return (
    <React.Fragment>
      <tr style={{ fontWeight: "bold", fontStyle: "italic" }}>
        {dataRender.map((data) => {
          return data.colSpan ? (
            <td colSpan={data.colSpan} style={{ textAlign: data.alignment }}>
              {data.data}
            </td>
          ) : null;
        })}
      </tr>
    </React.Fragment>
  );
};
