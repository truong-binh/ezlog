import api from "HttpClient/index";

export const getAllUnitType = () => {
  return api.get(`/Unit/getAll`);
};

export const getUnitTypeByCategory = (id) => {
  return api.get(`/Unit/getUnitByCategory?unitCategoryId=${id}`);
};
