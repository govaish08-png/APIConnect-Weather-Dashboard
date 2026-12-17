const {
    getCityCoordinates,
    getCurrentWeather,
    getAirQuality
} = require('../services/weatherService');

const getWeather = async (req, res, next) => {
    try {
        const { city } = req.query;

        if (!city || !city.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a city name'
            });
        }

        const location = await getCityCoordinates(city.trim());

        const weather = await getCurrentWeather(
            location.latitude,
            location.longitude
        );

        res.status(200).json({
            success: true,

            location: {
                name: location.name,
                country: location.country,
                latitude: location.latitude,
                longitude: location.longitude
            },

            weather: weather.current,
            units: weather.current_units,

            hourly: weather.hourly,
            hourlyUnits: weather.hourly_units,

            forecast: weather.daily,
            forecastUnits: weather.daily_units
        });

    } catch (error) {
        next(error);
    }
};

const getGlobalWeather = async (req, res, next) => {
    try {
        const cities = await require('../services/weatherService')
            .getGlobalWeather();

        res.status(200).json({
            success: true,
            count: cities.length,
            cities
        });
    } catch (error) {
        next(error);
    }
};

const getCityAirQuality = async (req, res, next) => {
    try {
        const { city } = req.query;

        if (!city || !city.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a city name'
            });
        }

        const location = await getCityCoordinates(city.trim());

        const airQuality = await getAirQuality(
            location.latitude,
            location.longitude
        );

        res.status(200).json({
            success: true,
            location: {
                name: location.name,
                country: location.country,
                latitude: location.latitude,
                longitude: location.longitude
            },
            airQuality: airQuality.current,
            units: airQuality.current_units
        });

    } catch (error) {
        next(error);
    }
};

const getWeatherByCoordinates = async (req, res, next) => {
    try {
        const latitude = Number(req.query.latitude);
        const longitude = Number(req.query.longitude);

        if (
            req.query.latitude === undefined ||
            req.query.longitude === undefined ||
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            latitude < -90 ||
            latitude > 90 ||
            longitude < -180 ||
            longitude > 180
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide valid latitude and longitude'
            });
        }

        const [weather, airQuality] = await Promise.all([
            getCurrentWeather(latitude, longitude),
            getAirQuality(latitude, longitude)
        ]);

        res.status(200).json({
            success: true,

            location: {
                name: 'Your Location',
                country: '',
                latitude,
                longitude
            },

            weather: weather.current,
            units: weather.current_units,

            hourly: weather.hourly,
            hourlyUnits: weather.hourly_units,

            forecast: weather.daily,
            forecastUnits: weather.daily_units,

            airQuality: airQuality.current,
            airQualityUnits: airQuality.current_units
        });

    } catch (error) {
        next(error);
    }
};

module.exports = { 
    getWeather,
    getGlobalWeather,
    getCityAirQuality,
    getWeatherByCoordinates
};
