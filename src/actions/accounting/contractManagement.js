import httpClient from "HttpClient";

export const CONTRACT_MANAGEMENT_ACTIONS = {
  GET_CONTRACT_LIST: "GET_CONTRACT_LIST",
  GET_CONTRACT_LIST_PENDING: "GET_CONTRACT_LIST_PENDING",
  GET_CONTRACT_LIST_FULFILLED: "GET_CONTRACT_LIST_FULFILLED",
  GET_CONTRACT_LIST_REJECTED: "GET_CONTRACT_LIST_REJECTED",

  CREATE_CONTRACT: "CREATE_CONTRACT",
  CREATE_CONTRACT_PENDING: "CREATE_CONTRACT_PENDING",
  CREATE_CONTRACT_FULFILLED: "CREATE_CONTRACT_FULFILLED",
  CREATE_CONTRACT_REJECTED: "CREATE_CONTRACT_REJECTED",

  UPDATE_CONTRACT: "UPDATE_CONTRACT",
  UPDATE_CONTRACT_PENDING: "UPDATE_CONTRACT_PENDING",
  UPDATE_CONTRACT_FULFILLED: "UPDATE_CONTRACT_FULFILLED",
  UPDATE_CONTRACT_REJECTED: "UPDATE_CONTRACT_REJECTED",

  DELETE_CONTRACT: "DELETE_CONTRACT",
  DELETE_CONTRACT_PENDING: "DELETE_CONTRACT_PENDING",
  DELETE_CONTRACT_FULFILLED: "DELETE_CONTRACT_FULFILLED",
  DELETE_CONTRACT_REJECTED: "DELETE_CONTRACT_REJECTED",

  GET_CUSTOMER_LIST: "GET_CONTRACT_CUSTOMER_LIST",
  GET_CUSTOMER_LIST_PENDING: "GET_CONTRACT_CUSTOMER_LIST_PENDING",
  GET_CUSTOMER_LIST_FULFILLED: "GET_CONTRACT_CUSTOMER_LIST_FULFILLED",
  GET_CUSTOMER_LIST_REJECTED: "GET_CONTRACT_CUSTOMER_LIST_REJECTED",

  UPLOAD_CONTRACT_FILE: "UPLOAD_CONTRACT_FILE",
  UPLOAD_CONTRACT_FILE_PENDING: "UPLOAD_CONTRACT_FILE_PENDING",
  UPLOAD_CONTRACT_FILE_FULFILLED: "UPLOAD_CONTRACT_FILE_FULFILLED",
  UPLOAD_CONTRACT_FILE_REJECTED: "UPLOAD_CONTRACT_FILE_REJECTED",

  DELETE_ATTACHMENT: "DELETE_CONTRACT_ATTACHMENT",
  DELETE_ATTACHMENT_PENDING: "DELETE_CONTRACT_ATTACHMENT_PENDING",
  DELETE_ATTACHMENT_FULFILLED: "DELETE_CONTRACT_ATTACHMENT_FULFILLED",
  DELETE_ATTACHMENT_REJECTED: "DELETE_CONTRACT_ATTACHMENT_REJECTED",

  GET_CUSTOMER_BY_ID: "GET_CONTRACT_CUSTOMER_BY_ID",
  GET_CUSTOMER_BY_ID_FULFILLED: "GET_CONTRACT_CUSTOMER_BY_ID_FULFILLED",
};

export const getContractList = (page = 1, pageSize = 20, filters = {}) => (dispatch) => {
  const params = new URLSearchParams();
  params.append("page", page);
  params.append("pageSize", pageSize);
  if (filters.contractNumber) params.append("contractNumber", filters.contractNumber);
  if (filters.customerName) params.append("customerName", filters.customerName);
  if (filters.dateFrom) params.append("dateFrom", filters.dateFrom);
  if (filters.dateTo) params.append("dateTo", filters.dateTo);
  return dispatch({
    type: CONTRACT_MANAGEMENT_ACTIONS.GET_CONTRACT_LIST,
    payload: httpClient.get(`/CustomerContract/search?${params.toString()}`),
  });
};

export const createContract = (formData) => (dispatch) => {
  return dispatch({
    type: CONTRACT_MANAGEMENT_ACTIONS.CREATE_CONTRACT,
    payload: httpClient.post(`/CustomerContract/create`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  });
};

export const updateContract = (id, data) => (dispatch) => {
  return dispatch({
    type: CONTRACT_MANAGEMENT_ACTIONS.UPDATE_CONTRACT,
    payload: httpClient.put(`/CustomerContract/update/${id}`, data),
  });
};

export const deleteContract = (id) => (dispatch) => {
  return dispatch({
    type: CONTRACT_MANAGEMENT_ACTIONS.DELETE_CONTRACT,
    payload: httpClient.delete(`/CustomerContract/delete/${id}`),
  });
};

export const getCustomerList = () => (dispatch) => {
  return dispatch({
    type: CONTRACT_MANAGEMENT_ACTIONS.GET_CUSTOMER_LIST,
    payload: httpClient.get(`/customerinfo/search?customerType=1&Page=1&PageSize=100`),
  });
};

export const uploadContractFile = (formData) => (dispatch) => {
  return dispatch({
    type: CONTRACT_MANAGEMENT_ACTIONS.UPLOAD_CONTRACT_FILE,
    payload: httpClient.post(`/CustomerContract/createContactAttachment`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  });
};

export const deleteAttachment = (attachmentId) => (dispatch) => {
  return dispatch({
    type: CONTRACT_MANAGEMENT_ACTIONS.DELETE_ATTACHMENT,
    payload: httpClient.delete(`/CustomerContract/deleteAttachment/${attachmentId}`),
  });
};

export const getCustomerById = (id) => (dispatch) => {
  return dispatch({
    type: CONTRACT_MANAGEMENT_ACTIONS.GET_CUSTOMER_BY_ID,
    payload: httpClient.get(`/customerinfo/getById/${id}`),
  });
};
