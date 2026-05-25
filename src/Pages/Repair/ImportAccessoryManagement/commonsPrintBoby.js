export const getTimeBill = () => {
  let date = new Date();
  let dateCurrent = date.getDate();
  let monthCurrent = date.getMonth() + 1;
  let yearCurrent = date.getFullYear();
  let result = {
    date: dateCurrent < 10 ? '0' + dateCurrent : dateCurrent,
    month: monthCurrent < 10 ? '0' + monthCurrent : monthCurrent,
    year: yearCurrent
  };
  return result;
};

export const contentSettlement = {
  title: 'PHIẾU NHẬP KHO',
  titlePaymentbehaft: 'PHIẾU NHẬP KHO',
  date: `Ngày ${getTimeBill().date} tháng ${getTimeBill().month} năm ${getTimeBill().year}`,
  footer: 'Vậy đề nghị BGĐ cho tôi được thanh toán số tiền trên (Đề nghị tạm ứng có hóa đơn kèm theo)'
};

export function renderSignBill() {
  return {
    margin: [0, 5, 0, 0],
    style: 'sign',
    columns: [
      {
        width: '20%',
        text: 'Người đề nghị',
        alignment: 'center'
      },
      {
        width: '20%',
        text: 'Người giao hàng',
        alignment: 'center'
      },
      {
        width: '20%',
        text: 'Phụ trách bộ phận',
        alignment: 'center'
      },
      {
        width: '20%',
        text: 'Kế toán',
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

export function renderSignTypeBill() {
  return {
    margin: [0, 0, 0, 50],
    style: 'sign',
    columns: [
      {
        width: '20%',
        text: '(Ký, họ tên)',
        alignment: 'center'
      },
      {
        width: '20%',
        text: '(Ký, họ tên)',
        alignment: 'center'
      },
      {
        width: '20%',
        text: '(Ký, họ tên)',
        alignment: 'center'
      },
      {
        width: '20%',
        text: '(Ký, họ tên)',
        alignment: 'center'
      },
      {
        width: '20%',
        text: '(Ký, họ tên)',
        alignment: 'center'
      }
    ],
    columnGap: 10
  };
}
export const contentViewFile = {
  title: 'PHIẾU ĐỀ NGHỊ MUA HÀNG',
  // titlePaymentbehaft: 'PHIẾU NHẬP KHO',
  date: `Ngày ${getTimeBill().date} tháng ${getTimeBill().month} năm ${getTimeBill().year}`
};

export function renderSignViewFile(approvedSigns) {
  const widths = [];
  const size = approvedSigns?.length !== 0 ? `${100 / Math.floor(approvedSigns?.length)}%` : '100%';
  const SignatureColumns = approvedSigns?.map((e) => {
    widths.push('*');
    return {
      width: size,
      alignment: approvedSigns?.length === 2 ? 'center' : 'right',
      text: listSignatureTitles[e.SignPosition]
    };
  });
  return {
    style: 'tableExample',
    table: {
      width: 500,
      headerRows: 0,
      widths: widths,
      body: [SignatureColumns]
    },
    layout: 'noBorders'
  };
}

const listSignatureTitles = [
  {},
  { text: 'Lãnh đạo công ty' },
  { text: 'Thủ kho' },
  { text: 'Trưởng bộ phận' },
  { text: 'Kế toán thanh toán' },
  { text: 'Người yêu cầu' }
];

export function renderSignature(approvedSigns) {
  const widths = [];
  const SignatureColumns = approvedSigns?.map((e) => {
    widths.push('*');
    return {
      image: e.img,
      width: 50,
      height: 50,
      alignment: approvedSigns?.length === 2 ? 'center' : 'right'
    };
  });
  return {
    style: 'tableExample',
    table: {
      width: 500,
      headerRows: 0,
      widths: widths,
      body: [SignatureColumns]
    },
    layout: 'noBorders'
  };
}

export function renderSignatureName(approvedSigns) {
  const widths = [];
  const size = approvedSigns?.length !== 0 ? `${100 / Math.floor(approvedSigns?.length)}%` : '100%';
  const SignatureColumns = approvedSigns?.map((e) => {
    widths.push('*');
    return { width: size, alignment: approvedSigns?.length === 2 ? 'center' : 'right', text: e.name };
  });
  return {
    style: 'tableExample',
    table: {
      width: 500,
      headerRows: 0,
      widths: widths,
      body: [SignatureColumns]
    },
    layout: 'noBorders'
  };
}
