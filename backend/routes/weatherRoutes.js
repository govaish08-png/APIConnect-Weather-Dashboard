
const express = require('express');
const router = express.Router();

const {
    getWeather,
    getGlobalWeather,
    getCityAirQuality
} = require('../controllers/weatherController');

router.get('/global', getGlobalWeather);
router.get('/air-quality', getCityAirQuality);
router.get('/', getWeather);

module.exports = router;
