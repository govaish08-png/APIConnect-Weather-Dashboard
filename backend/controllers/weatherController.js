const {
    getCityCoordinates,
    getCurrentWeather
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

            forecast: weather.daily,
            forecastUnits: weather.daily_units
        });

    } catch (error) {
        next(error);
    }
};

module.exports = { getWeather };
