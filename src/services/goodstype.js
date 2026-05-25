import api from "HttpClient/index";

export const getAllGoodsType = () => {
  return api.get(`/goodtypeinfo/getAll`);
};
