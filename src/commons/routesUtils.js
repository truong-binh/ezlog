import { isNull, isNullOrEmpty } from './utils';

export function getAddress(address, field) {
  return address?.[field]?.Address ?? null;
}

export function getRouteNameUtils(routes) {
  if (isNullOrEmpty(routes)) return '';
  let address = [];
  routes.forEach((element, i) => {
    if (i === 0) {
      const startPonint = getAddress(element, 'StartingPoint');
      const endPoint = getAddress(element, 'Destination');
      address = [...address, startPonint, endPoint];
    } else {
      const endPointTheNext = getAddress(element, 'Destination');
      address = [...address, endPointTheNext];
    }
  });
  const removeAddressNull = address.filter((el) => !isNull(el));
  return removeAddressNull.join('-');
}

export function getRouteNameIsLoadUtils(routes) {
  if (isNullOrEmpty(routes)) return '';
  let address = [];
  const routesIsLoad = routes.filter((element) => element.IsLoad);
  routesIsLoad.forEach((element, i) => {
    if (i === 0) {
      const startPonint = getAddress(element, 'StartingPoint');
      const endPoint = getAddress(element, 'Destination');
      address = [...address, startPonint, endPoint];
    } else {
      const endPointTheNext = getAddress(element, 'Destination');
      address = [...address, endPointTheNext];
    }
  });
  const removeAddressNull = address.filter((el) => !isNull(el));
  return removeAddressNull.join('-');
}
