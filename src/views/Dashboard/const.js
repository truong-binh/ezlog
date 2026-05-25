export const TIME_SETUP_LABEL = [
  {
    key: 0,
    label: "Week",
  },
  {
    key: 1,
    label: "Month",
  },
];

export const CAR_INFOMATION_TABLE = [
  {
    label: "Số xe",
    index: "carPlateNumber",
  },
  {
    label: "Số chuyến",
    index: "tripNumber",
  },
  {
    label: "Quãng đường",
    index: "distance",
  },
  {
    label: "Chi phí",
    index: "cost",
  },
  {
    label: "Doanh thu",
    index: "revenue",
  },
];
export const CAR_REPAIR_TABLE = [
  {
    label: "Số xe",
    index: "carPlateNumber",
  },
  {
    label: "Số lần sửa",
    index: "repairTurns",
  },
  {
    label: "Quãng đường",
    index: "distance",
  },
  {
    label: "Thời gian sửa",
    index: "repairTime",
  },
  {
    label: "Chi phí",
    index: "repairCost",
  },
];

function formatNumber(num) {
  return num.toString().replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1,");
}

const randomCarPlate = () => {
  const firstSet = Math.floor(89 * Math.random() + 10);
  const middleLetter = "H";
  const lastSet = Math.floor(89999 * Math.random() + 10000);
  const tripNumber = Math.floor(40 * Math.random() + 10);
  const distance = Math.floor(2300 * Math.random() + 200);
  const cost = Math.floor(90 * Math.random() + 10) * 100000;
  const repairCost = Math.floor(90 * Math.random() + 10) * 10000;
  const repairTurns = Math.floor(19 * Math.random() + 1);
  const repairTime = Math.floor(5 * Math.random());
  const revenue =
    Math.floor((1 + Math.random()) * (90 * Math.random() + 10)) * 100000;
  return {
    carPlateNumber: `${firstSet}${middleLetter}${lastSet}`,
    tripNumber,
    distance,
    cost: `VND ${formatNumber(cost)} `,
    revenue: `VND ${formatNumber(revenue)} `,
    repairCost: `VND ${formatNumber(repairCost)} `,
    repairTurns,
    repairTime,
  };
};
const randomArr = Array(50)
  .fill(0)
  .map((e) => randomCarPlate());
export const MOCK_DATA = (dataNumber) => {
  return randomArr;
};
export const randomArr2 = Array(6)
  .fill(0)
  .map((e) => randomCarPlate());

export function random(min, max) {
  return Math.floor(Math.random() * (max - min + 1) + min);
}
