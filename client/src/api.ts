import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:5000/api' });

export const getAppointments = () => API.get('/appointments');
export const createAppointment = (data: any) => API.post('/appointments', data);
