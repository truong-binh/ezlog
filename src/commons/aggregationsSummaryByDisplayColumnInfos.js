import { extractDisplayColumnInfo } from './columnTreeUtils';

export function aggregationsSummaryByDisplayColumnInfos(displayColumnInfos = [], func, masks) {
  if (!displayColumnInfos || displayColumnInfos.length === 0) return [];
  const aggregationsSummary = extractDisplayColumnInfo(displayColumnInfos)?.reduce((total, item) => {
    const { index, Formula } = item;
    const maskIndex = masks?.[index] ?? null;

    const maskIndexObj = maskIndex ? { maskIndex } : {};

    if (Formula === '' || typeof Formula === 'undefined' || typeof Formula === 'number') return total;
    if (func) {
      total.push({ index, func: func, ...maskIndexObj });
      return total;
    } else {
      total.push({ index, func: Formula, ...maskIndexObj });
      return total;
    }
  }, []);
  return aggregationsSummary;
}
