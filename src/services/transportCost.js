import httpClient from 'HttpClient';
export const getTransportCostPerPage = (pageNo, pageSize) => {
  return httpClient.get(`/ContractTransportFeeInfo/managerment/paging/page?Page=${pageNo}&PageSize=${pageSize}`);
};

export const deleteItem = (id) => {
  return httpClient.delete(`/ContractTransportFeeInfo/delete/${id}`);
};
