import Forecast from './components/Forecast';
import { useState } from 'react';
import { CloudSun, AlertCircle, LoaderCircle } from 'lucide-react';

import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import WeatherDetails from './components/WeatherDetails';
import { getWeather } from './services/api';

import './App.css';

function App() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const searchWeather = async (city) => {
    setLoading(true);
    setError('');

    try {
      const data = await getWeather(city);
      setWeather(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to fetch weather. Please try again.'
      );
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app-container">
      <header className="app-header">
        <div className="brand">
          <CloudSun size={32} />
          <span>APIConnect</span>
        </div>
        <span className="header-tag">LIVE WEATHER DASHBOARD</span>
      </header>

      <section className="hero-section">
        <p className="eyebrow">YOUR WEATHER, SIMPLIFIED</p>
        <h1>Explore the weather<br />around the world.</h1>
        <p className="hero-description">
          Real-time weather information powered by Open-Meteo.
        </p>

        <SearchBar onSearch={searchWeather} loading={loading} />
      </section>

      {loading && (
        <div className="status-message">
          <LoaderCircle className="spin" size={25} />
          Fetching weather data...
        </div>
      )}

      {error && (
        <div className="error-message">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {weather && !loading && (
        <section className="results-section">
          <WeatherCard data={weather} />
          <WeatherDetails data={weather} />
          <Forecast data={weather} />
        </section>
      )}

      {!weather && !loading && !error && (
        <div className="empty-state">
          <CloudSun size={55} />
          <p>Search for a city to discover its current weather.</p>
        </div>
      )}

      <footer>
        <p>APIConnect © 2026 | Powered by Open-Meteo</p>
      </footer>
    </main>
  );
}

export default App;
