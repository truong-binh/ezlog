export const getTimeBill = () => {
  let date = new Date();
  let dateCurrent = date.getDate();
  let monthCurrent = date.getMonth() + 1;
  let yearCurrent = date.getFullYear();
  let result = {
    date: dateCurrent < 10 ? "0" + dateCurrent : dateCurrent,
    month: monthCurrent < 10 ? "0" + monthCurrent : monthCurrent,
    year: yearCurrent,
  };
  return result;
};

export const contentSettlement = {
    title: "PHIẾU XUẤT KHO",
    titlePaymentbehaft: 'PHIẾU XUẤT KHO',
    date: `Ngày ${getTimeBill().date} tháng ${getTimeBill().month} năm ${getTimeBill().year
      }`,
    footer:
      "Vậy đề nghị BGĐ cho tôi được thanh toán số tiền trên (Đề nghị tạm ứng có hóa đơn kèm theo)",
};

export function renderSignBill() {
  return {
    margin: [0, 5, 0, 0],
    style: "sign",
    columns: [
      {
        width: "20%",
        text: "Người đề nghị",
        alignment: "center",
      },
      {
        width: "20%",
        text: "Người nhận hàng",
        alignment: "center",
      },
      {
        width: "20%",
        text: "Phụ trách bộ phận",
        alignment: "center",
      },
      {
        width: "20%",
        text: "Kế toán",
        alignment: "center",
      },
      {
        width: "20%",
        text: "Giám đốc",
        alignment: "center",
      },
    ],
    columnGap: 10,
  };
}

export function renderSignTypeBill() {
  return {
    margin: [0, 0, 0, 50],
    style: "sign",
    columns: [
      {
        width: "20%",
        text: "(Ký, họ tên)",
        alignment: "center",
      },
      {
        width: "20%",
        text: "(Ký, họ tên)",
        alignment: "center",
      },
      {
        width: "20%",
        text: "(Ký, họ tên)",
        alignment: "center",
      },
      {
        width: "20%",
        text: "(Ký, họ tên)",
        alignment: "center",
      },
      {
        width: "20%",
        text: "(Ký, họ tên)",
        alignment: "center",
      },
    ],
    columnGap: 10,
  };
}

