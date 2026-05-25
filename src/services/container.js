import api from "HttpClient/index";

export const getAllContainers = () => {
    return api.get(`/Container/getAll`);
};