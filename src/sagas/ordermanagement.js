import { ORDER_MANAGEMENT_ACTIONS } from "actions/ordermanagement";
import { PAGE_SIZE } from "const/common";
import { put, takeEvery } from "redux-saga/effects";
import { getOrderManagementPerPage } from "services/ordermanagement";

function* putActionUpdateInputData(actions) {
    yield put({
        type: ORDER_MANAGEMENT_ACTIONS.GET_ORDER_MANAGEMENT_INPUT_PER_PAGE,
        payload: getOrderManagementPerPage(1, actions.meta.currentPage, PAGE_SIZE)
    });
}

function* putActionUpdateOutputData(actions) {
    yield put({
        type: ORDER_MANAGEMENT_ACTIONS.GET_ORDER_MANAGEMENT_OUTPUT_PER_PAGE,
        payload: getOrderManagementPerPage(2, actions.meta.currentPage, PAGE_SIZE)
    });
}

// export function* actionUpdateOrderManagementOuputData() {
//     yield takeEvery(
//         [
//             ORDER_MANAGEMENT_ACTIONS.DELETE_ORDER_MANAGEMENT_FULFILLED,
//             ORDER_MANAGEMENT_ACTIONS.CREATE_ORDER_MANAGEMENT_FULFILLED,
//             ORDER_MANAGEMENT_ACTIONS.UPDATE_ORDER_MANAGEMENT_FULFILLED
//         ],
//         putActionUpdateOutputData
//     );
// }

// export function* actionUpdateOrderManagementInputData() {
//     yield takeEvery(
//         [
//             ORDER_MANAGEMENT_ACTIONS.DELETE_ORDER_MANAGEMENT_FULFILLED,
//             ORDER_MANAGEMENT_ACTIONS.CREATE_ORDER_MANAGEMENT_FULFILLED,
//             ORDER_MANAGEMENT_ACTIONS.UPDATE_ORDER_MANAGEMENT_FULFILLED
//         ],
//         putActionUpdateInputData
//     );
// }