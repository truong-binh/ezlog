import { REPAIR_ACTIONS } from "actions/repair/repairManagement";
import { put, takeEvery } from "redux-saga/effects";
import { getRepairPerPage } from "services/repair/repairManagement";

function* putActionUpdateData() {
  const pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
  yield put({
    type: REPAIR_ACTIONS.GET_REPAIR_PER_PAGE,
    payload: getRepairPerPage(1, pageSize),
  });
}

export function* actionUpdateRepairData() {
  yield takeEvery([
    REPAIR_ACTIONS.UPDATE_REPAIR_FULFILLED,
    REPAIR_ACTIONS.CREATE_REPAIR_FULFILLED,
    REPAIR_ACTIONS.DELETE_REPAIR_FULFILLED,
  ]);
}
