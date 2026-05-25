import { getModeSettings } from 'commons/utils';
import { GROUP_SETTING_INFOS } from 'const/common';

import { addCell } from './getHtmlTable';
import { addRowNull, borderStyles, dataSheet, footerSheet, footerSignature, headerStyle } from './utils';
function getAlphabetFromNumber(number) {
  var numeric = (number - 1) % 26;
  var letter = chr(65 + numeric);
  var number2 = parseInt((number - 1) / 26);
  if (number2 > 0) {
    return getAlphabetFromNumber(number2) + letter;
  } else {
    return letter;
  }
}
function chr(codePt) {
  if (codePt > 0xffff) {
    codePt -= 0x10000;
    return String.fromCharCode(0xd800 + (codePt >> 10), 0xdc00 + (codePt & 0x3ff));
  }
  return String.fromCharCode(codePt);
}
function getBankInfo({ workbook, worksheet, companyInfo }) {
  const DefaultValue = getModeSettings(
    companyInfo,
    GROUP_SETTING_INFOS.Settlemet_Report_Footer.GroupId,
    GROUP_SETTING_INFOS.Settlemet_Report_Footer.Name
  );
  const inforBank = JSON.parse(DefaultValue);
  // console.log(inforBank);
  if (inforBank) {
    const bank = workbook.worksheets[0].rowCount;
    const columnLength = worksheet.columnCount;
    const rowCount = worksheet.rowCount;
    const row = worksheet.getRow(+rowCount);
    // row.getCell(2).value = footerSignature[0];
    // row.getCell(+columnLength - 1).value = footerSignature[1];
    addCell(row.getCell(2), headerStyle);
    addCell(row.getCell(+columnLength - 1), headerStyle);
    addRowNull(worksheet, 3);
    const bankHeader = workbook.worksheets[0].getCell(`${getAlphabetFromNumber(2)}${bank + 4}`);
    bankHeader.value =
      'Kính đề nghị quý khách hàng kiểm tra, đối chiếu và thanh toán cho chúng tôi theo số tài khoản sau:';
    bankHeader.font = { italic: true, bold: true };
    // bank account number company
    const rowCount3 = workbook.worksheets[0].rowCount;
    const cellFooter5 = workbook.worksheets[0].getCell(`${getAlphabetFromNumber(2)}${rowCount3 + 1}`);
    const cellFooter6 = workbook.worksheets[0].getCell(`${getAlphabetFromNumber(2)}${rowCount3 + 2}`);
    const cellFooter7 = workbook.worksheets[0].getCell(`${getAlphabetFromNumber(2)}${rowCount3 + 3}`);
    const cellFooter8 = workbook.worksheets[0].getCell(`${getAlphabetFromNumber(2)}${rowCount3 + 4}`);
    cellFooter5.value = inforBank.title;
    cellFooter6.value = inforBank.accountNumber;
    cellFooter7.value = inforBank.accountHolder;
    cellFooter8.value = inforBank.Bank;
    cellFooter5.font = { bold: true, color: { argb: 'FF0000' }, underline: true };
    // bank account number personal
    const rowCount4 = workbook.worksheets[0].rowCount;
    const cellFooter9 = workbook.worksheets[0].getCell(`${getAlphabetFromNumber(2)}${rowCount4 + 2}`);
    const cellFooter10 = workbook.worksheets[0].getCell(`${getAlphabetFromNumber(2)}${rowCount4 + 3}`);
    const cellFooter11 = workbook.worksheets[0].getCell(`${getAlphabetFromNumber(2)}${rowCount4 + 4}`);
    const cellFooter12 = workbook.worksheets[0].getCell(`${getAlphabetFromNumber(2)}${rowCount4 + 5}`);
    cellFooter9.value = inforBank.title2;
    cellFooter10.value = inforBank.accountNumber2;
    cellFooter11.value = inforBank.accountHolder2;
    cellFooter12.value = inforBank.Bank2;
    cellFooter9.font = { bold: true, color: { argb: 'FF0000' }, underline: true };
  }
}
export { getAlphabetFromNumber, chr };
export default getBankInfo;
