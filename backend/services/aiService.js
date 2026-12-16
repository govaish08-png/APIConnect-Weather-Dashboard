const OpenAI = require('openai');

const generateWeatherResponse = async (question, weatherContext) => {
    if (!process.env.GROQ_API_KEY) {
        const error = new Error('AI service is not configured.');
        error.status = 503;
        throw error;
    }

    const groq = new OpenAI({
        apiKey: process.env.GROQ_API_KEY,
        baseURL: 'https://api.groq.com/openai/v1'
    });

    const model = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';

    try {
        const completion = await groq.chat.completions.create({
            model,
            messages: [
                {
                    role: 'system',
                    content: `You are APIConnect Weather Assistant.

Help users understand weather, forecasts and air quality.

Rules:
- Use the supplied weather context when answering.
- Never invent weather measurements or claim to have live data beyond the supplied context.
- If information is missing, clearly say so.
- Explain weather information in simple, friendly language.
- Give practical, cautious suggestions.
- Do not present automated advisories as official government warnings.
- Keep answers concise and useful.`
                },
                {
                    role: 'user',
                    content: `Weather context:
${JSON.stringify(weatherContext, null, 2)}

User question:
${question}`
                }
            ],
            temperature: 0.5,
            max_tokens: 700
        });

        return completion.choices[0]?.message?.content ||
            'Sorry, I could not generate a response.';
    } catch (err) {
        console.error('Groq API request failed:', err.status || err.message);

        const error = new Error(
            err.status === 429
                ? 'AI request limit reached. Please try again later.'
                : 'The AI assistant is temporarily unavailable.'
        );

        error.status = err.status === 429 ? 429 : 502;
        throw error;
    }
};

module.exports = { generateWeatherResponse };
