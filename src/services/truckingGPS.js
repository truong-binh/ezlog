import Axios from 'axios';

const user = { username: 'ttsonline', password: 'qlvttoiuu' };
const token = Buffer.from(`${user.username}:${user.password}`, 'utf8').toString('base64');
const CARS_DATA = import.meta.env.REACT_APP_CARS_DATA;

export const getOdoIndexFromGPSSrv = (params) => {
  return Axios.post(`${CARS_DATA}/QLVT/getKmInDay`, params, {
    headers: {
      Authorization: `Basic ${token}`
    }
  });
};
