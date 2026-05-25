import api from "HttpClient/index";

export const postReport = (url, params, payload) => {
  let search = "";
  if (params) {
    Object.keys(params).forEach((field, index) => {
      search += (index === 0 ? "?" : "&") + field + "=" + (params[field] || "");
    });
  }
  const urlPost = url
    ? import.meta.env.REACT_APP_HOST_URL + "/api/" + url + search
    : "";
  return api.post(urlPost, payload);
};
