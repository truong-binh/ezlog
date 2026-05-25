import api from 'HttpClient/index';

export const getStatusInfoByCategoryID = (categoryID) => {
  return api.get(`/StatusInfo/getBySatusCategoryId/${categoryID}`);
};

export const getAllStatus = () => {
  return api.get('/StatusInfo/getall');
};
