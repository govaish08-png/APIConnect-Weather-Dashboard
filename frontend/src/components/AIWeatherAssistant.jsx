import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useEffect, useRef, useState } from 'react';
import { postAIChat } from '../services/api';
import { Send, Bot, Sparkles, User, LoaderCircle } from 'lucide-react';

import './AIWeatherAssistant.css';


const suggestions = [
  'Is it a good day for outdoor activities?',
  'Should I carry an umbrella?',
  'Explain the current weather conditions.',
  'How is the air quality today?'
];

function AIWeatherAssistant({ weather, airQuality }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hi! I'm your AI Weather Assistant. Ask me anything about your weather, forecast, or air quality."
    }
  ]);

  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);
  
    useEffect(() => {
      messagesEndRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'end'
    });
  }, [messages, loading]);

  const sendMessage = async (text = question) => {
    const userQuestion = text.trim();

    if (!userQuestion || loading) return;

    if (!weather) {
      setError('Please search for a city or detect your location first.');
      return;
    }

    const weatherContext = {
      city: weather.location?.name || 'Current location',
      current: weather.current,
      currentUnits: weather.currentUnits,
      forecast: weather.forecast,
      forecastUnits: weather.forecastUnits,
      airQuality: airQuality?.airQuality || airQuality
    };

    setMessages(prev => [
      ...prev,
      { role: 'user', content: userQuestion }
    ]);

    setQuestion('');
    setError('');
    setLoading(true);

    try {
      const response = await postAIChat(userQuestion, weatherContext);

      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: response.answer
        }
      ]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to reach the AI assistant. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="ai-assistant">
      <div className="ai-header">
        <div className="ai-icon">
          <Sparkles size={22} />
        </div>

        <div>
          <h2>AI Weather Assistant</h2>
          <p>Powered by intelligent weather insights</p>
        </div>

        <span className="ai-status">● Online</span>
      </div>

      <div className="ai-messages">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`ai-message ${message.role}`}
          >
            <div className="message-avatar">
              {message.role === 'assistant'
                ? <Bot size={18} />
                : <User size={18} />}
            </div>

            <div className="message-content">
                {message.role === 'assistant' ? (
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {message.content}
                    </ReactMarkdown>
                ) : (
                    message.content
                    )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="ai-message assistant">
            <div className="message-avatar">
              <Bot size={18} />
            </div>

            <div className="message-content typing">
              <LoaderCircle size={17} className="ai-spinner" />
              Analyzing weather...
            </div>
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {messages.length === 1 && (
        <div className="ai-suggestions">
          <p>Try asking</p>

          {suggestions.map((item, index) => (
            <button
              key={index}
              type="button"
              onClick={() => sendMessage(item)}
              disabled={loading}
            >
              {item}
            </button>
          ))}
        </div>
      )}

      {error && <p className="ai-error">{error}</p>}

      <form
        className="ai-input-area"
        onSubmit={event => {
          event.preventDefault();
          sendMessage();
        }}
      >
        <input
          value={question}
          onChange={event => setQuestion(event.target.value)}
          placeholder="Ask about your weather..."
          maxLength={1000}
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading || !question.trim()}
          aria-label="Send message"
        >
          <Send size={18} />
        </button>
      </form>

      <p className="ai-disclaimer">
        AI-generated insights. Always verify important weather alerts
        with official sources.
      </p>
    </section>
  );
}

export default AIWeatherAssistant;
