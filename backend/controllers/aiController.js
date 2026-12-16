const { generateWeatherResponse } = require('../services/aiService');

const chatWithWeatherAssistant = async (req, res, next) => {
    try {
        const { question, weatherContext } = req.body;

        if (
            typeof question !== 'string' ||
            !question.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a question.'
            });
        }

        if (question.trim().length > 1000) {
            return res.status(400).json({
                success: false,
                message: 'Question must not exceed 1000 characters.'
            });
        }

        if (
            !weatherContext ||
            typeof weatherContext !== 'object' ||
            Array.isArray(weatherContext)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Valid weather context is required.'
            });
        }

        const answer = await generateWeatherResponse(
            question.trim(),
            weatherContext
        );

        res.status(200).json({
            success: true,
            answer
        });

    } catch (error) {
        next(error);
    }
};

module.exports = { chatWithWeatherAssistant };
