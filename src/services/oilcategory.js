import api from "HttpClient/index";

export const getAllOilCategory = () => {
  return api.get(`/OilCategoryInfo/getAll`);
};
