const axios = require('axios');

const geocodingAPI =
    'https://geocoding-api.open-meteo.com/v1/search';

const weatherAPI =
    'https://api.open-meteo.com/v1/forecast';

// Search city and get coordinates
const getCityCoordinates = async (city) => {
    const response = await axios.get(geocodingAPI, {
        params: {
            name: city,
            count: 1,
            language: 'en',
            format: 'json'
        },
        timeout: 10000
    });

    const location = response.data.results?.[0];

    if (!location) {
        const error = new Error('City not found');
        error.status = 404;
        throw error;
    }

    return location;
};

// Get current weather and 7-day forecast
const getCurrentWeather = async (latitude, longitude) => {
    const response = await axios.get(weatherAPI, {
        params: {
            latitude,
            longitude,

            current: [
                'temperature_2m',
                'relative_humidity_2m',
                'apparent_temperature',
                'wind_speed_10m',
                'weather_code'
            ].join(','),

            daily: [
                'weather_code',
                'temperature_2m_max',
                'temperature_2m_min',
                'sunrise',
                'sunset'
            ].join(','),

            forecast_days: 7,
            timezone: 'auto'
        },
        timeout: 10000
    });

    return response.data;
};

module.exports = {
    getCityCoordinates,
    getCurrentWeather
};
