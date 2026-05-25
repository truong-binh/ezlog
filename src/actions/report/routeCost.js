import httpClient from "HttpClient";
// define const actions
export const ROUTE_COST_REPORT_ACTIONS = {
  GET_ROUTE_COST_REPORT_PER_PAGE: "GET_ROUTE_COST_REPORT_PER_PAGE",
  GET_ROUTE_COST_REPORT_PER_PAGE_PENDING:
    "GET_ROUTE_COST_REPORT_PER_PAGE_PENDING",
  GET_ROUTE_COST_REPORT_PER_PAGE_FULFILLED:
    "GET_ROUTE_COST_REPORT_PER_PAGE_FULFILLED",
  GET_ROUTE_COST_REPORT_PER_PAGE_REJECTED:
    "GET_ROUTE_COST_REPORT_PER_PAGE_REJECTED",

  GET_ALL_REPAIR: "GET_ALL_REPAIR",
  GET_ALL_REPAIR_PENDING: "GET_ALL_REPAIR_PENDING",
  GET_ALL_REPAIR_FULFILLED: "GET_ALL_REPAIR_FULFILLED",
  GET_ALL_REPAIR_REJECTED: "GET_ALL_REPAIR_REJECTED",

  SEARCH_DATA: "SEARCH_DATA",
  SEARCH_DATA_PENDING: "SEARCH_DATA_PENDING",
  SEARCH_DATA_FULFILLED: "SEARCH_DATA_FULFILLED",
  SEARCH_DATA_REJECTED: "SEARCH_DATA_REJECTED",

  UPDATE_DATA: "UPDATE_DATA",
  UPDATE_DATA_PENDING: "UPDATE_DATA_PENDING",
  UPDATE_DATA_FULFILLED: "UPDATE_DATA_FULFILLED",
  UPDATE_DATA_REJECTED: "UPDATE_DATA_REJECTED",

  GET_ALL_REPORT_ROUTECOST: "GET_ALL_REPORT_ROUTECOST",
  GET_ALL_REPORT_ROUTECOST_PENDING: "GET_ALL_REPORT_ROUTECOST_PENDING",
  GET_ALL_REPORT_ROUTECOST_FULFILLED: "GET_ALL_REPORT_ROUTECOST_FULFILLED",
  GET_ALL_REPORT_ROUTECOST_REJECTED: "GET_ALL_REPORT_ROUTECOST_REJECTED",
};

// define actions
export const getDataPerPage = (id, time, pageNo, pageSize) => (dispatch) => {
  return dispatch({
    type: ROUTE_COST_REPORT_ACTIONS.GET_ROUTE_COST_REPORT_PER_PAGE,
    payload: httpClient.get(
      `/SparePartReport?spartPartId=${id}&monthYear=${time}&Page=${pageNo}&Pagesize=${pageSize}`,
    ),
  });
};

export const getAllSparepartInfo = () => (dispatch) => {
  return dispatch({
    type: ROUTE_COST_REPORT_ACTIONS.GET_ALL_REPAIR,
    payload: httpClient.get(`/sparepartinfo/getAll`),
  });
};

// export const updateShowAlert = () => {
//   return {
//     type: "UPDATE_SHOW_ALERT",
//   };
// };

export const actionSearchData = (id, time, pageNo, pageSize) => (dispatch) => {
  return dispatch({
    type: ROUTE_COST_REPORT_ACTIONS.SEARCH_DATA,
    payload: httpClient.get(
      `/SparePartReport?spartPartId=${id}&monthYear=${time}&Page=${pageNo}&Pagesize=${pageSize}`,
    ),
  });
};

export const getAllData = (id, time) => (dispatch) => {
  return dispatch({
    type: ROUTE_COST_REPORT_ACTIONS.GET_ALL_REPORT_ROUTECOST,
    payload: httpClient.get(
      `/SparePartReport/getList?spartPartId=${id}&monthYear=${time}`,
    ),
  });
};

export const updateData = (payload) => (dispatch) => {
  return dispatch({
    type: ROUTE_COST_REPORT_ACTIONS.UPDATE_DATA,
    payload: httpClient.put(`/SparePartReport/update`, payload),
  });
};
