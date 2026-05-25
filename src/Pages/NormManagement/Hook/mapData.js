import { formatNumberToReadableString, isNumber } from 'commons/MathUtils';

export const mapData = ({ data, renderActions }) => {
  const result = data.map((item, index) => {
    const resultObject = {
      ...item,
      STT: index + 1,
      Route: item?.Route?.RouteName,
      TransportFeePhase: item?.Phase?.PhaseName,
      ApplyFor: item?.Calculating?.Name,
      StatusCar: item.IsLoad ? 'Có tải' : 'Không tải',
      TaxOil: item.OilTax,
      FeeRate: item.FeeRate1,
      AllocationRate: item.RatioPhase,
      Actions: renderActions && renderActions(item)
    };
    Object.keys(resultObject).forEach((key) => {
      if (isNumber(resultObject[key]) && !['ApplyFor'].includes(key)) {
        resultObject[key] = formatNumberToReadableString(resultObject[key]);
      }
    });

    return resultObject;
  });

  return result;
};
