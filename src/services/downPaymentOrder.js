import httpClient from "HttpClient";
export const getList = (consigmentId) => {
  return httpClient.get(`/advanceonconsignment/getList/${consigmentId}`);
};
