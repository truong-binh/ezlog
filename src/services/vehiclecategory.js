import api from "HttpClient";
export const getAllVehicleCategory = () => {
  return api.get(`/VehicleCategoryInfo/getAll`)
};