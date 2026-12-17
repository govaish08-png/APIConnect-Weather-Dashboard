const { generateWeatherResponse } = require('../services/aiService');

const chatWithWeatherAssistant = async (req, res, next) => {
    try {
        const { question, weatherContext } = req.body || {};

        // Validate question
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

        // Validate weather context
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

        // Limit weather context size
        const contextSize = Buffer.byteLength(
            JSON.stringify(weatherContext),
            'utf8'
        );

        if (contextSize > 25 * 1024) {
            return res.status(413).json({
                success: false,
                message: 'Weather context is too large.'
            });
        }

        // Generate AI response
        const answer = await generateWeatherResponse(
            question.trim(),
            weatherContext
        );

        return res.status(200).json({
            success: true,
            answer
        });

    } catch (error) {
        next(error);
    }
};

module.exports = { chatWithWeatherAssistant };
