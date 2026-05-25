import { footerSignature } from 'commons/export/utils';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { toMoneyText } from 'commons/numberFormatToMoney';
import { mapValueToFieldReport } from 'commons/utils';
import { nb } from 'date-fns/esm/locale';
import moment from 'moment';

const styles = {
  header: { fontSize: 10 },
  basic: {
    fontSize: 10,
    lineHeight: 2
  },
  headerTitle: {
    fontSize: 10,
    bold: true
  },
  tableExample: {},
  footer: {
    alignment: 'center',
    fontSize: 12,
    bold: true
  },
  footerSignature: { alignment: 'center', italics: true, fontSize: 8 }
};
const defaultStyles = {
  pageSize: 'A5',
  pageOrientation: 'landscape'
};

export const C30_BB = ({ item, dataHeader }) => {
  const companyName = mapValueToFieldReport(dataHeader, 'Report_Company_Name');
  const address = mapValueToFieldReport(dataHeader, 'Report_Company_Address');
  const phone = mapValueToFieldReport(dataHeader, 'Report_Company_Phone');
  const sample = 'C30-BB';
  const PaymentDate = moment(item?.PaymentDate);

  const mm = moment();
  const headerContent = [
    {
      style: 'tableExample',
      table: {
        widths: ['33%', '33%', '33%'],
        body: [
          [
            {
              text: [
                // { text: 'Đơn vị: ', style: 'header' },
                { text: companyName, style: 'headerTitle' }
              ],
              colSpan: 2
            },
            {},
            {
              // alignment: 'center'
              // text: [{ text: 'Mẫu số ' }, { text: sample, fontSize: 14 }]
            }
          ],

          [
            {
              text: [
                { text: 'Địa chỉ: ', style: 'header' },
                { text: address, style: 'header' }
              ],
              colSpan: 2
            },
            {},
            {
              // alignment: 'center'
              // text: [{ text: 'QĐ số: ' }, { text: '19/2006/QĐ-BTC', style: 'header' }]
            }
          ],
          [
            {},
            {},
            {
              // alignment: 'center'
              // text: [
              //   { text: 'Ngày ', style: 'header' },
              //   { text: 30, style: 'header' },
              //   { text: ' tháng ', style: 'header' },
              //   { text: 3, style: 'header' },
              //   { text: ' năm ', style: 'header' },
              //   { text: 2006, style: 'header' }
              // ]
            }
          ],
          [
            {},
            {},
            {
              // alignment: 'center'
              // text: [{ text: 'của Bộ trưởng BCT ', style: 'header' }]
            }
          ],
          ['', '', ''],
          [
            {},
            { text: 'PHIẾU THU', fontSize: 18, alignment: 'center', bold: true },
            {
              // text: [{ text: 'Quyển số:..........' }]
            }
          ],
          [
            {},
            {
              alignment: 'center',
              italics: true,
              text: [
                { text: 'Ngày ', style: 'header' },
                { text: mm.date(), style: 'header' },
                { text: ' tháng ', style: 'header' },
                { text: mm.month() + 1, style: 'header' },
                { text: ' năm ', style: 'header' },
                { text: mm.weekYear(), style: 'header' }
              ]
            },
            {
              // text: [
              //   'Số: ',
              //   {
              //     text: '\n\n',
              //     fontSize: 14,
              //     bold: true
              //   }
              // ]
            }
          ]
        ]
      },

      layout: 'noBorders'
    },

    {
      text: [{ text: 'Người nộp tiền: ' }, { text: item?.DefaultCustomer ?? '' }],
      style: 'basic'
    },
    { text: [{ text: 'Địa chỉ: ' }, { text: address ?? '' }], style: 'basic' },
    {
      text: [{ text: 'Lý do nộp: ' }, { text: item?.PaymentNote ?? 'Thu phí ' + item?.FeeName ?? '' }],
      style: 'basic'
    },
    {
      text: [{ text: 'Số tiền: ' }, { text: formatNumberToReadableString(item?.Amount ?? 0) + 'đ ' }],
      style: 'basic'
    },
    {
      text: [{ text: '(Viết bằng chữ: ', italics: true }, { text: toMoneyText(item?.Amount ?? '0') + ' đồng) \n' }],
      style: 'basic'
    },
    {
      text: [{ text: 'Kèm theo: ' }, { text: '...................................' }, { text: 'Chứng từ \n' }],
      style: 'basic'
    },
    {
      style: 'tableExample',
      table: {
        widths: ['20%', '20%', '20%', '20%', '20%'],
        body: [
          [
            {
              text: 'Kế toán',
              style: 'footer'
            },
            {
              text: 'Người nộp tiền',
              style: 'footer'
            },
            {
              text: 'Người lập phiếu',
              style: 'footer'
            },
            {
              text: 'Thủ quỹ',
              style: 'footer'
            },
            {
              text: 'Giám đốc',
              style: 'footer'
            }
          ],
          [
            {
              text: '(Ký, họ tên)',

              style: 'footerSignature'
            },
            {
              text: '(Ký, họ tên)',

              style: 'footerSignature'
            },
            {
              text: '(Ký, họ tên)',

              style: 'footerSignature'
            },
            {
              text: '(Ký, họ tên)',

              style: 'footerSignature'
            },
            {
              text: '(Ký, họ tên, đóng dấu)',

              style: 'footerSignature'
            }
          ]
        ]
      },
      layout: 'noBorders'
    }
  ];

  return {
    content: [...headerContent],
    styles,
    ...defaultStyles
  };
};

export const C31_BB = ({ item, dataHeader }) => {
  const companyName = mapValueToFieldReport(dataHeader, 'Report_Company_Name');
  const address = mapValueToFieldReport(dataHeader, 'Report_Company_Address');
  const phone = mapValueToFieldReport(dataHeader, 'Report_Company_Phone');
  const sample = 'C31-BB';
  const PaymentDate = moment(item?.PaymentDate);

  const mm = moment();
  const headerContent = [
    {
      style: 'tableExample',
      table: {
        widths: ['33%', '33%', '33%'],
        body: [
          [
            {
              text: [
                // { text: 'Đơn vị: ', style: 'header' },
                { text: companyName, style: 'headerTitle' }
              ],
              colSpan: 2
            },
            {},
            {
              // alignment: 'center'
              // text: [{ text: 'Mẫu số ' }, { text: sample, fontSize: 14 }]
            }
          ],

          [
            {
              text: [
                { text: 'Địa chỉ: ', style: 'header' },
                { text: address, style: 'header' }
              ],
              colSpan: 2
            },
            {},
            {
              // alignment: 'center'
              // text: [{ text: 'QĐ số: ' }, { text: '19/2006/QĐ-BTC', style: 'header' }]
            }
          ],
          [
            {},
            {},
            {
              // alignment: 'center'
              // text: [
              //   { text: 'Ngày ', style: 'header' },
              //   { text: 30, style: 'header' },
              //   { text: ' tháng ', style: 'header' },
              //   { text: 3, style: 'header' },
              //   { text: ' năm ', style: 'header' },
              //   { text: 2006, style: 'header' }
              // ]
            }
          ],
          [
            {},
            {},
            {
              // alignment: 'center'
              // text: [{ text: 'của Bộ trưởng BCT ', style: 'header' }]
            }
          ],
          ['', '', ''],
          [
            {},
            { text: 'PHIẾU CHI', fontSize: 18, alignment: 'center', bold: true },
            {
              // text: [{ text: 'Quyển số:..........' }]
            }
          ],
          [
            {},
            {
              alignment: 'center',
              italics: true,
              text: [
                { text: 'Ngày ', style: 'header' },
                { text: mm.date(), style: 'header' },
                { text: ' tháng ', style: 'header' },
                { text: mm.month() + 1, style: 'header' },
                { text: ' năm ', style: 'header' },
                { text: mm.weekYear(), style: 'header' }
              ]
            },
            {
              // text: [
              //   'Số: ',
              //   {
              //     text: '\n\n',
              //     fontSize: 14,
              //     bold: true
              //   }
              // ]
            }
          ]
        ]
      },

      layout: 'noBorders'
    },

    {
      text: [{ text: 'Người nhận tiền: ' }, { text: item?.DefaultCustomer ?? '' }],
      style: 'basic'
    },
    { text: [{ text: 'Địa chỉ: ' }, { text: address ?? '' }], style: 'basic' },
    {
      text: [{ text: 'Lý do nộp: ' }, { text: item?.PaymentNote ?? 'Thu phí ' + item?.FeeName ?? '' }],
      style: 'basic'
    },
    {
      text: [{ text: 'Số tiền: ' }, { text: formatNumberToReadableString(item?.Amount ?? 0) + 'đ ' }],
      style: 'basic'
    },
    {
      text: [{ text: '(Viết bằng chữ: ', italics: true }, { text: toMoneyText(item?.Amount ?? '0') + ' đồng) \n' }],
      style: 'basic'
    },
    {
      text: [{ text: 'Kèm theo: ' }, { text: '...................................' }, { text: 'Chứng từ kế toán \n' }],
      style: 'basic'
    },
    {
      style: 'tableExample',
      table: {
        widths: ['20%', '20%', '20%', '20%', '20%'],
        body: [
          [
            {
              text: 'Kế toán',
              style: 'footer'
            },

            {
              text: 'Người lập phiếu',
              style: 'footer'
            },
            {
              text: 'Thủ quỹ',
              style: 'footer'
            },
            {
              text: 'Người nhận tiền',
              style: 'footer'
            },
            {
              text: 'Giám đốc',
              style: 'footer'
            }
          ],
          [
            {
              text: '(Ký, họ tên)',

              style: 'footerSignature'
            },
            {
              text: '(Ký, họ tên)',

              style: 'footerSignature'
            },
            {
              text: '(Ký, họ tên)',

              style: 'footerSignature'
            },
            {
              text: '(Ký, họ tên)',

              style: 'footerSignature'
            },
            {
              text: '(Ký, họ tên, đóng dấu)',

              style: 'footerSignature'
            }
          ]
        ]
      },
      layout: 'noBorders'
    }
  ];

  return {
    content: [...headerContent],
    styles,
    ...defaultStyles
  };
};
