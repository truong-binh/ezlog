import api from "HttpClient/index";

export const getAllPortCategory = () => {
    return api.get(`/PortCategoryInfo/getAll`);
};