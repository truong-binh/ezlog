// const categoryShip = ['COSCO', 'MSC', 'Maersk'];
// const ml = ['LG', '1011', '1101', '1110', '1111', '0111', '0101']
// const categoryContainer = ['Cont thường 20', 'Cont Lạnh 40'];
// const price = ['70.000.000', '20.000.000', '30.000.000', '15.000.000'];
// const customer = ['Mạnh Cường', 'Kiêm Lộc', 'Văn Hải', 'Viết Chinh', 'Huyền Trang'];
// const contNumber = [10, 12, 15, 17, 18, 20, 30, 35, 23];
// const bookingNumber = ['0012', '1021', '2101', '1210', '0012', '0211', '0201'];
// const consigner = ['Mạnh Cường', 'Kiêm Lộc', 'Văn Hải', 'Viết Chinh', 'Huyền Trang'];
// const status = ['Hoàn tiền', 'Chờ cược', 'Lấy cược', 'Đợi phơi phiếu'];
// const contCategory = ['Cont thường', 'Cont lạnh 20', 'Cont lạnh 40']

// function randomDate(start, end) {
//   return formatDate(new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime())));
// };

// function formatDate(date) {
//   var d = new Date(date),
//       month = '' + (d.getMonth() + 1),
//       day = '' + d.getDate(),
//       year = d.getFullYear();

//   if (month.length < 2)
//       month = '0' + month;
//   if (day.length < 2)
//       day = '0' + day;

//   return [year, month, day].join('-');
// }

// var DepositShellInfor = [];

// for(let i = 1 ; i < 15; i ++) {
//   DepositShellInfor.push(
//       {
//         stt: i,
//         ml:`${ml[Math.floor(Math.random() * ml.length)]}`,
//         shipCategory:`${categoryShip[Math.floor(Math.random() * categoryShip.length)]}`,
//         customer:`${customer[Math.floor(Math.random() * customer.length)]}`,
//         contNumber:contNumber[Math.floor(Math.random() * contNumber.length)],
//         categoryContainer: `${categoryContainer[Math.floor(Math.random() * categoryContainer.length)]}`,
//         downPayment: `${price[Math.floor(Math.random() * price.length)]}`,
//         bookingNumber: `${bookingNumber[Math.floor(Math.random() * bookingNumber.length)]}`,
//         takenDate: `${randomDate(new Date(2020, 0, 1), new Date(2021, 4, 1))}`,
//         returnDate: `${randomDate(new Date(2020, 4, 1), new Date(2021, 8, 1))}`,
//         consigner: `${consigner[Math.floor(Math.random() * consigner.length)]}`,
//         status: `${status[Math.floor(Math.random() * status.length)]}`,
//         contCategory: `${contCategory[Math.floor(Math.random() * contCategory.length)]}`,
//         note: ''
//       }
//   )
// }
// export default DepositShellInfor;

export const EXAMPLES_DATA = [
  {
    stt: 1,
    Type: "Vật tư",
    Code: "VT001",
    Name: "Lốp sau",
    From: "USA",
    Unit: "Chiếc",
    Status: "Mới",
    restFirst: "10",
    Input: "15",
    Output: "10",
    Rest: "15",
    CountCurrent: "15",
    different: "0",
    price: "1,000,000 VNĐ",
    total: "15,000,000 VNĐ",
    note: "",
  },
  {
    stt: 2,
    Type: "Vật tư",
    Code: "VT0054",
    Name: "Đèn xe",
    From: "TQ",
    Unit: "Chiếc",
    Status: "Mới",
    restFirst: "8",
    Input: "15",
    Output: "10",
    Rest: "13",
    CountCurrent: "15",
    different: "0",
    price: "1,000,000 VNĐ",
    total: "13,000,000 VNĐ",
    note: "",
  },
  {
    stt: 3,
    Type: "Vật tư",
    Code: "VT0015",
    Name: "Phanh",
    From: "USA",
    Unit: "Chiếc",
    Status: "Mới",
    restFirst: "10",
    Input: "15",
    Output: "10",
    Rest: "15",
    CountCurrent: "15",
    different: "0",
    price: "500,000VNĐ",
    total: "7,500,000 VNĐ",
    note: "",
  },
  {
    stt: 4,
    Type: "Vật tư",
    Code: "VT004",
    Name: "Lốp trước",
    From: "USA",
    Unit: "Chiếc",
    Status: "Mới",
    restFirst: "10",
    Input: "15",
    Output: "10",
    Rest: "15",
    CountCurrent: "15",
    different: "0",
    price: "1,000,000 VNĐ",
    total: "15,000,000 VNĐ",
    note: "",
  },
];
