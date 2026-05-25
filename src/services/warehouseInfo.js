import httpClient from "HttpClient";
export const getWarehouseInfoPerPage = (pageNo, pageSize) => {
  return httpClient.get(
    `/PortDepotInfo/paging/page?Page=${pageNo}&PageSize=${pageSize}`
  );
};
export const deleteItem = (id) => {
  return httpClient.delete(`/PortDepotInfo/delete/${id}`);
};
