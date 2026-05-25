import { isNull } from 'commons/utils';
import { findTruckingPlanMerge } from 'Pages/DriverPlan/utils';

const { DRIVER_PLAN_HIGHLIGHT_COLORS } = require('const/common');

export const formatRow = (data) => [
  {
    condition: (item, index) => !isNull(item.JoiningTruckingPlanId) || findTruckingPlanMerge(item?.Id, data),
    style: {
      backgroundColor: DRIVER_PLAN_HIGHLIGHT_COLORS.JOINING_DRIVER_PLAN,
      fontWeight: 500
    }
  }
];
