import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useEffect, useRef, useState } from 'react';

import {
  Send,
  Bot,
  Sparkles,
  User,
  LoaderCircle,
  RotateCcw
} from 'lucide-react';

import { postAIChat } from '../services/api';
import './AIWeatherAssistant.css';

const INITIAL_MESSAGE = {
  role: 'assistant',
  content:
    "Hi! I'm your AI Weather Assistant. Ask me anything about your weather, forecast, or air quality."
};

const suggestions = [
  'Is it a good day for outdoor activities?',
  'Should I carry an umbrella?',
  'Explain the current weather conditions.',
  'How is the air quality today?'
];

function AIWeatherAssistant({ weather, airQuality }) {
  // Chat state
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastFailedQuestion, setLastFailedQuestion] = useState('');

  // Automatic scrolling reference
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end'
    });
  }, [messages, loading]);

  // Start a fresh conversation
  const startNewChat = () => {
    if (loading) return;

    setMessages([INITIAL_MESSAGE]);
    setQuestion('');
    setError('');
    setLastFailedQuestion('');
  };

  // Send a question or retry a failed request
  const sendMessage = async (text = question, isRetry = false) => {
    const userQuestion = text.trim();

    if (!userQuestion || loading) return;

    if (!weather) {
      setError('Please search for a city or detect your location first.');
      return;
    }

    // Prepare context from actual weather API data
    const weatherContext = {
      city: weather.location?.name || 'Current location',
      current: weather.current,
      currentUnits: weather.currentUnits,
      forecast: weather.forecast,
      forecastUnits: weather.forecastUnits,
      airQuality: airQuality?.airQuality || airQuality
    };

    // Add user message only for a new request
    if (!isRetry) {
      setMessages((previous) => [
        ...previous,
        {
          role: 'user',
          content: userQuestion
        }
      ]);
    }

    setQuestion('');
    setError('');
    setLoading(true);

    try {
      const response = await postAIChat(
        userQuestion,
        weatherContext
      );

      if (!response.success || !response.answer) {
        throw new Error('The AI assistant returned an empty response.');
      }

      setMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          content: response.answer
        }
      ]);

      setLastFailedQuestion('');
    } catch (err) {
      setLastFailedQuestion(userQuestion);

      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to reach the AI assistant. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="ai-assistant">

      {/* Assistant header */}
      <div className="ai-header">

        <div className="ai-icon">
          <Sparkles size={22} />
        </div>

        <div>
          <h2>AI Weather Assistant</h2>
          <p>Powered by intelligent weather insights</p>
        </div>

        <span className="ai-status">
          ● Online
        </span>

        <button
          type="button"
          className="ai-new-chat"
          onClick={startNewChat}
          disabled={loading}
          title="Start a new conversation"
        >
          <RotateCcw size={14} />
          New Chat
        </button>

      </div>

      {/* Chat messages */}
      <div className="ai-messages">

        {messages.map((message, index) => (
          <div
            key={index}
            className={`ai-message ${message.role}`}
          >

            <div className="message-avatar">
              {message.role === 'assistant' ? (
                <Bot size={18} />
              ) : (
                <User size={18} />
              )}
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

        {/* Loading indicator */}
        {loading && (
          <div className="ai-message assistant">

            <div className="message-avatar">
              <Bot size={18} />
            </div>

            <div className="message-content typing">
              <LoaderCircle
                size={17}
                className="ai-spinner"
              />
              Analyzing weather...
            </div>

          </div>
        )}

        {/* Scroll anchor */}
        <div ref={messagesEndRef} />

      </div>

      {/* Suggested questions */}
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

      {/* Error message and Retry */}
      {error && (
        <div className="ai-error">

          <span>{error}</span>

          {lastFailedQuestion && (
            <button
              type="button"
              onClick={() => sendMessage(lastFailedQuestion, true)}
              disabled={loading}
            >
              <RotateCcw size={14} />
              Retry
            </button>
          )}

        </div>
      )}

      {/* Chat input */}
      <form
        className="ai-input-area"
        onSubmit={(event) => {
          event.preventDefault();
          sendMessage();
        }}
      >

        <input
          type="text"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask about your weather..."
          maxLength={1000}
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading || !question.trim()}
          aria-label="Send message"
        >
          {loading ? (
            <LoaderCircle
              size={18}
              className="ai-spinner"
            />
          ) : (
            <Send size={18} />
          )}
        </button>

      </form>

      {/* Disclaimer */}
      <p className="ai-disclaimer">
        AI-generated insights. Always verify important weather alerts
        with official sources.
      </p>

    </section>
  );
}

export default AIWeatherAssistant;
