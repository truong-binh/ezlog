import { DRIVER_PLAN_ACTIONS } from 'actions/driverplan';
import { PAGE_SIZE } from 'const/common';
import { put, takeEvery } from 'redux-saga/effects';
import { getDriverPlanPerPage } from 'services/driverplan';

function* putActionUpdateData(actions) {
  // yield put({
  //     type: DRIVER_PLAN_ACTIONS.GET_DRIVER_PLAN_PER_PAGE,
  //     payload: getDriverPlanPerPage(actions.meta.currentPage, PAGE_SIZE)
  // });
}

export function* actionUpdateDriverPlanData() {
  yield takeEvery(
    [
      DRIVER_PLAN_ACTIONS.CREATE_DRIVER_PLAN_FULFILLED,
      DRIVER_PLAN_ACTIONS.CREATE_DRIVER_PLAN_REJECTED,

      DRIVER_PLAN_ACTIONS.UPDATE_DRIVER_PLAN_FULFILLED,
      DRIVER_PLAN_ACTIONS.UPDATE_DRIVER_PLAN_REJECTED,

      DRIVER_PLAN_ACTIONS.DELETE_DRIVER_PLAN_FULFILLED,
      DRIVER_PLAN_ACTIONS.DELETE_DRIVER_PLAN_REJECTED,
      
      DRIVER_PLAN_ACTIONS.UPDATE_INFO_VAT_FULFILLED,
      DRIVER_PLAN_ACTIONS.UPDATE_INFO_VAT_REJECTED,
    ],
    putActionUpdateData
  );
}
