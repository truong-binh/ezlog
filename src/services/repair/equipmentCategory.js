import api from 'HttpClient';

export const getAllEquipmentCategory = () => {
    return api.get(`/EquipmentCategory/getAll`)
}
