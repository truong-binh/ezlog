import { renderHeaderReportPrint } from 'commons/utils';
import htmlToPdfmake from 'html-to-pdfmake';

import { processingDomOfSignature } from './processingDom';

export const createPdfDocumentUtils = (
  children = [],
  styles = {},
  pageSize = 'A4',
  pageOrientation = 'portrait',
  isDisplayHeader = false,
  headerData
) => {
  const document = {
    pageSize,
    pageOrientation,
    pageMargins: [30, 15, 30, 15],
    content: [isDisplayHeader ? renderHeaderReportPrint(headerData) : {}, ...children],
    styles: styles
  };
  return document;
};

export function renderSignatureBlock(data) {
  const domTrees = processingDomOfSignature(data);
  console.log('🚀 ~ file: pdfUtils.js:24 ~ renderSignatureBlock ~ domTrees', domTrees);
  const signatureValues = htmlToPdfmake(domTrees, {
    tableAutoSize: true,
    tr: { bold: false, fillColor: '#EEEEEE' },
    td: { bold: false, fillColor: '#EEEEEE' }
  });
  console.log('🚀 ~ file: pdfUtils.js:28 ~ renderSignatureBlock ~ signatureValues', signatureValues);
  return signatureValues;
}
