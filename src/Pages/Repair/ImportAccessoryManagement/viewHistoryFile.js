import {
  formmatDateToDDMMYYYYY,
  renderHeaderReportPrint,
} from "commons/utils.js";
import { dataImg } from "file/logo-image";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";

import { styleExportFile } from "./columRenderFile.js";
import {
  contentViewFile,
  renderSignature,
  renderSignatureName,
  renderSignViewFile,
} from "./commonsPrintBoby.js";
pdfMake.vfs = pdfFonts;
export default async function viewHistoryFile(
  data,
  dataItems,
  Approved,
  approvedSigns = [],
  ApprovedHistories,
) {
  const docDefinitionPaymentBehaft = await createDocDefinition(
    data,
    dataItems,
    Approved,
    approvedSigns,
    ApprovedHistories,
  );
  return pdfMake.createPdf(docDefinitionPaymentBehaft).open();
}

const mapApprovedHistories = (ApprovedHistories) => {
  let data = [];
  const result = ApprovedHistories.map((item) => {
    const concatData = [
      {
        text: `Người yêu cầu : ${item?.Requester?.DisplayName ?? ""}`,
        alignment: "left",
        fontSize: "10",
        margin: [0, 0, 0, 5],
      },
      {
        text: `Người phê duyệt : ${item?.Approver?.DisplayName ?? ""}`,
        alignment: "left",
        fontSize: "10",
        margin: [0, 0, 0, 5],
      },
      {
        text: `Nội dung phê duyệt: ${item?.Description ?? ""}`,
        alignment: "left",
        fontSize: "10",
        margin: [0, 0, 0, 5],
      },
      {
        text: ``,
        alignment: "left",
        margin: [0, 0, 0, 5],
        style: "sendto",
      },
    ];
    data = [...data, ...concatData];
    return item;
  });
  return data;
};

const createDocDefinition = async (
  data,
  dataItems,
  Approved,
  approvedSigns,
  ApprovedHistories,
) => {
  const approvedHistories = mapApprovedHistories(ApprovedHistories);
  //check trạng thái approve
  const appovedStatuses = [3, 5, 6];
  const contentSettlementObj = appovedStatuses.some(
    (e) => e === Approved?.ApprovedStatusId,
  )
    ? "PHIẾU DUYỆT ĐỀ XUẤT"
    : "PHIẾU ĐỀ XUẤT";
  const Requester =
    Approved?.Requester?.DisplayName ||
    data?.Approved?.Requester?.DisplayName ||
    "";
  const Subject = Approved?.Subject || data?.Approved?.Subject || "";
  const ApprovedDeadline =
    Approved?.ApprovedDeadline || data?.Approved?.ApprovedDeadline || null;
  const ApprovedDeadlineFormat = ApprovedDeadline
    ? formmatDateToDDMMYYYYY(ApprovedDeadline)
    : "";

  const docDefinitionPaymentBehaft = {
    pageSize: "A4",
    pageOrientation: "portrait",
    content: [
      renderHeaderReportPrint(dataItems, dataImg),
      { text: contentSettlementObj, style: "header_payment" },
      {
        text: `Số: ${data?.Code ?? ""}`,
        alignment: "center",
        margin: [0, 0, 0, 10],
        fontSize: "10",
        italics: true,
      },
      {
        text: contentViewFile?.date ?? "",
        alignment: "center",
        margin: [0, 0, 0, 10],
        fontSize: "10",
        italics: true,
      },
      {
        text: `Người đề xuất : ${Requester ?? ""}`,
        alignment: "left",
        margin: [0, 0, 0, 5],
        style: "sendto",
      },
      {
        text: `Bộ phận : Thu mua`,
        alignment: "left",
        margin: [0, 0, 0, 5],
        style: "sendto",
      },
      {
        text: `Mục địch sử dụng: ${Subject ?? ""}`,
        alignment: "left",
        margin: [0, 0, 0, 5],
        style: "sendto",
      },
      {
        text: `Định mức ngày có : ${ApprovedDeadlineFormat ?? ""}`,
        alignment: "left",
        margin: [0, 0, 0, 5],
        style: "sendto",
      },
      {
        text: ``,
        alignment: "left",
        margin: [0, 0, 0, 5],
        style: "sendto",
      },
      {
        text: `Chi tiết phê duyệt:`,
        alignment: "left",
        margin: [0, 0, 0, 5],
        fontSize: "10",
        style: "sendto",
      },
      ...approvedHistories,
      renderSignViewFile(approvedSigns),
      renderSignature(approvedSigns),
      renderSignatureName(approvedSigns),
    ],
    styles: styleExportFile,
    defaultStyle: {
      // alignment: 'justify'
    },
  };
  return docDefinitionPaymentBehaft;
};
