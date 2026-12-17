const axios = require('axios');

const geocodingAPI =
    'https://geocoding-api.open-meteo.com/v1/search';

const weatherAPI =
    'https://api.open-meteo.com/v1/forecast';

const airQualityAPI =
    'https://air-quality-api.open-meteo.com/v1/air-quality';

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
                'weather_code',
                'precipitation'
            ].join(','),

            hourly: [
                'temperature_2m',
                'relative_humidity_2m',
                'precipitation_probability',
                'precipitation',
                'wind_speed_10m'
            ].join(','),

            daily: [
                'weather_code',
                'temperature_2m_max',
                'temperature_2m_min',
                'sunrise',
                'sunset'
            ].join(','),

            forecast_days: 7,
            forecast_hours: 24,
            timezone: 'auto'
        },
        timeout: 10000
    });

    return response.data;
};


const getAirQuality = async (latitude, longitude) => {
    const response = await axios.get(airQualityAPI, {
        params: {
            latitude,
            longitude,
            current: [
                'us_aqi',
                'european_aqi',
                'pm2_5',
                'pm10',
                'carbon_monoxide',
                'nitrogen_dioxide',
                'ozone'
            ].join(','),
            timezone: 'auto'
        },
        timeout: 10000
    });

    return response.data;
};

// Global cities for the weather map
const globalCities = [
    { name: 'New York', country: 'USA', latitude: 40.7128, longitude: -74.0060 },
    { name: 'London', country: 'UK', latitude: 51.5072, longitude: -0.1276 },
    { name: 'São Paulo', country: 'Brazil', latitude: -23.5505, longitude: -46.6333 },
    { name: 'Cairo', country: 'Egypt', latitude: 30.0444, longitude: 31.2357 },
    { name: 'Delhi', country: 'India', latitude: 28.6139, longitude: 77.2090 },
    { name: 'Cape Town', country: 'South Africa', latitude: -33.9249, longitude: 18.4241 },
    { name: 'Tokyo', country: 'Japan', latitude: 35.6762, longitude: 139.6503 },
    { name: 'Sydney', country: 'Australia', latitude: -33.8688, longitude: 151.2093 }
];

// Fetch current weather for all global cities
const getGlobalWeather = async () => {
    const results = await Promise.all(
        globalCities.map(async (city) => {
            const weather = await getCurrentWeather(
                city.latitude,
                city.longitude
            );

            return {
                ...city,
                temperature: weather.current.temperature_2m,
                humidity: weather.current.relative_humidity_2m,
                windSpeed: weather.current.wind_speed_10m,
                weatherCode: weather.current.weather_code,
                time: weather.current.time,
                precipitation: weather.current.precipitation
            };
        })
    );

    return results;
};

module.exports = {
    getCityCoordinates,
    getCurrentWeather,
    getGlobalWeather,
    getAirQuality
};
