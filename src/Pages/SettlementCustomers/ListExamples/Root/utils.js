export const SETTLEMENT_EXAMPLES_IS_DEFAULT = '0';
export const SETTLEMENT_EXAMPLES_IS_EX1 = '1';
export const SETTLEMENT_EXAMPLES_IS_EX2 = '2';
export function getRouteSamples(companyName) {
  const routes = routesSample.filter((el) => {
    // return el.companyName === companyName && el.display;
    return el.companyName && el.display;
  });
  return routes;
}
export const routesSample = [
  {
    title: 'Mẫu hàng cám',
    value: '1',
    imgSrc: '/assets/img/ex_default.png',
    display: true,
    companyName: 'NTC'
  },
  {
    title: 'Mẫu hàng gỗ',
    value: '2',
    imgSrc: '/assets/img/ex_default.png',
    display: true,
    companyName: 'NTC'
  }
  //TODO: route sample for Lam Son Thai Binh
  //   {
  //     title: 'Mẫu 1',
  //     value: '1',
  //     imgSrc: '/assets/img/ex_default.png',
  //     display: true,
  //     companyName: 'LS'
  //   },
  //   {
  //     title: 'Mẫu 2',
  //     value: '2',
  //     imgSrc: '/assets/img/ex_default.png',
  //     display: true,
  //     companyName: 'LS'
  //   }
  //   {
  //     title: 'Mẫu 3',
  //     value: '3',
  //     imgSrc: '/assets/img/ex_default.png',
  //     display: true,
  //     companyName: 'LS'
  //   }
];
