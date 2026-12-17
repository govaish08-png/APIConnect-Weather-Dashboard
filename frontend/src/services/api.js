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

export const getAirQuality = async (city) => {
  const response = await api.get('/weather/air-quality', {
    params: { city }
  });

  return response.data;
};

export const getGlobalWeather = async () => {
  const response = await api.get('/weather/global');
  return response.data;
};

export const getWeatherByCoordinates = async (latitude, longitude) => {
  const response = await api.get('/weather/coordinates', {
    params: { latitude, longitude }
  });

  return response.data;
};

export const postAIChat = async (question, weatherContext) => {
  const response = await api.post('/ai/chat', {
    question,
    weatherContext
  });

  return response.data;
};

export default api;
