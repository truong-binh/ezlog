import api from 'HttpClient';

export const getAllOperationStatus = () => {
    return api.get(`/vehicleoperationstatus/getAll`)
  }