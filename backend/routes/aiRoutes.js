const express = require('express');
const router = express.Router();

const {
    chatWithWeatherAssistant
} = require('../controllers/aiController');

router.post('/chat', chatWithWeatherAssistant);

module.exports = router;
