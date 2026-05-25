import api from "HttpClient/index";

export const getAllCustomBranch = () => {
  return api.get(`/CustomBranchInfo/getAll`);
};
