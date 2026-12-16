import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const getWeather = async (city) => {
  const response = await api.get('/weather', {
    params: { city }
  });

  return response.data;
};

export default api;
