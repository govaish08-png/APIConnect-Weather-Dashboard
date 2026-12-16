import { useEffect, useState } from 'react';
import {
  CloudSun,
  LayoutDashboard,
  Map,
  ChartNoAxesCombined,
  Star,
  Settings,
  Bell,
  Menu,
  X,
  Search,
  MapPin,
  Clock3,
  Sparkles
} from 'lucide-react';

import WeatherAdvisories from './components/WeatherAdvisories';
import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import WeatherDetails from './components/WeatherDetails';
import Forecast from './components/Forecast';
import { 
  getWeather, 
  getAirQuality,
  getWeatherByCoordinates
} from './services/api';
import GlobalWeatherMap from './components/GlobalWeatherMap';
import HourlyAnalytics from './components/HourlyAnalytics';
import AirQuality from './components/AirQuality';
import AIWeatherAssistant from './components/AIWeatherAssistant';

import './App.css';

function App() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [airQuality, setAirQuality] = useState(null);
  
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('apiconnect-favorites')) || [];
    } catch {
      return [];
    }
  });
  
  useEffect(() => {
    localStorage.setItem('apiconnect-favorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (city) => {
    setFavorites((previous) => {
      const exists = previous.some(
        (item) => item.toLowerCase() === city.toLowerCase()
      );

      return exists
        ? previous.filter(
            (item) => item.toLowerCase() !== city.toLowerCase()
          )
        : [...previous, city];
    });
  };

  const loadFavorite = (city) => {
    searchWeather(city);
    setSidebarOpen(false);
  };

  const searchWeather = async (city) => {
    setLoading(true);
    setError('');
    setAirQuality(null);

    try {
      const data = await getWeather(city);
      setWeather(data);

      try {
        const airData = await getAirQuality(city);
        setAirQuality(airData);
      } catch (airError) {
        console.error('Air quality fetch failed:', airError);
      }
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
  
  const detectMyLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setLoading(true);
    setError('');
    setAirQuality(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          const data = await getWeatherByCoordinates(
            latitude,
            longitude
          );

          setWeather(data);

          if (data.airQuality) {
            setAirQuality({
              airQuality: data.airQuality,
              units: data.airQualityUnits,
              location: data.location
            });
          }
        } catch (err) {
          setError(
            err.response?.data?.message ||
            'Unable to fetch weather for your location.'
          );
          setWeather(null);
        } finally {
          setLoading(false);
        }
      },
      (geoError) => {
        const messages = {
          1: 'Location permission denied. Please allow location access in your browser.',
          2: 'Your current location is unavailable. Please try again.',
          3: 'Location request timed out. Please try again.'
        };

        setError(
          messages[geoError.code] ||
          'Unable to detect your location.'
        );
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000
      }
    );
  };

  const navigation = [
    { label: 'Overview', icon: LayoutDashboard, href: '#overview' },
    { label: 'Weather Map', icon: Map, href: '#weather-map' },
    { label: 'Analytics', icon: ChartNoAxesCombined, href: '#analytics' },
    { label: 'Favorites', icon: Star, href: '#favorites' }
  ];

  return (
    <div className="dashboard-shell">

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <CloudSun size={25} />
          </div>
          <span>API<span className="brand-highlight">Connect</span></span>
          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          {navigation.map(({ label, icon: Icon, href }, index) => (
            <a
              key={label}
              href={href}
              className={`nav-link ${index === 0 ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={19} />
              <span>{label}</span>
            </a>
          ))}
        </nav>
        
        <div className="sidebar-favorites" id="favorites">
          <div className="sidebar-label">SAVED CITIES</div>
          
          {favorites.length === 0 ? (
            <p className="favorites-empty">
              No favorite cities yet.
            </p>
            
          ) : (
          <div className="favorites-list">
            {favorites.map((city) => (
              <div className="favorite-city" key={city}>
                <button
                  type="button"
                  className="favorite-city-load"
                  onClick={() => loadFavorite(city)}
                >
                  <MapPin size={16} />
                  <span>{city}</span>
                  </button>
                  
                  <button
                    type="button"
                    className="favorite-city-remove"
                    onClick={() => toggleFavorite(city)}
                    aria-label={`Remove ${city} from favorites`}
                    title="Remove favorite"
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
              </div>
            )}
          </div>

        <div className="sidebar-bottom">
          <div className="sidebar-label">PREFERENCES</div>
          <a href="#settings" className="nav-link">
            <Settings size={19} />
            <span>Settings</span>
          </a>

          <div className="sidebar-profile">
            <div className="profile-avatar">AC</div>
            <div>
              <strong>Weather Explorer</strong>
              <span>Free workspace</span>
            </div>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      {/* Main dashboard */}
      <main className="dashboard-main">

        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="topbar-greeting">WEATHER INTELLIGENCE</p>
              <h2>Dashboard</h2>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="live-indicator">
              <span />
              LIVE DATA
            </div>

            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
            </button>

            <div className="topbar-avatar">AC</div>
          </div>
        </header>

        <div className="dashboard-content" id="overview">

          {/* Welcome section */}
          <section className="welcome-section">
            <div>
              <p className="section-eyebrow">
                <Sparkles size={15} />
                YOUR PERSONAL WEATHER HUB
              </p>

              <h1>Weather, at a glance.</h1>

              <p className="welcome-description">
                Explore real-time conditions and forecasts from around the world.
              </p>
            </div>

            <div className="date-widget">
              <Clock3 size={17} />
              <span>
                {new Date().toLocaleDateString('en-IN', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </span>
            </div>
          </section>

          {/* Search */}
          <section className="search-section">
            <div className="search-heading">
              <div>
                <h3>Explore a location</h3>
                <p>Search any city to discover its weather.</p>
              </div>
              <MapPin size={21} />
            </div>

            <div className="search-actions">
              <SearchBar onSearch={searchWeather} loading={loading} />
              
              <button
                type="button"
                className="location-button"
                onClick={detectMyLocation}
                disabled={loading}
              >
                <MapPin size={18} />
                  {loading ? 'Detecting location...' : 'Use My Location'}
              </button>
            </div>
          </section>

          {/* Status messages */}
          {loading && (
            <div className="status-message">
              <div className="loading-spinner" />
              Fetching weather information...
            </div>
          )}

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {/* Existing working weather components */}
          {weather && !loading && (
            <section className="weather-results">
              <div className="results-heading">
                <div>
                  <p className="section-eyebrow">LOCATION OVERVIEW</p>
                  <h2>Current conditions</h2>
                </div>

                <div className="data-source">
                  <span />
                  Open-Meteo
                </div>
              </div>

              <div className="weather-overview-grid">
                <WeatherCard
                  data={weather}
                  isFavorite={favorites.some(
                    (city) => city.toLowerCase() === weather.location.name.toLowerCase()
                  )}
                  onToggleFavorite={() => toggleFavorite(weather.location.name)}
                />
                <WeatherDetails data={weather} />
              </div>

              {airQuality && (
                <AirQuality data={airQuality} />
              )}

              {/* AI Weather Assistant */}
              <AIWeatherAssistant
                weather={weather}
                airQuality={airQuality}
              />

              <WeatherAdvisories
                data={weather}
                airQuality={airQuality}
              />

              <div id="analytics" className="forecast-container">
                <HourlyAnalytics data={weather} />
                <Forecast data={weather} />
              </div>
            </section>
          )}

          {!weather && !loading && !error && (
            <section className="welcome-empty-state">
              <div className="empty-icon">
                <CloudSun size={45} />
              </div>
              <h2>Your weather journey starts here</h2>
              <p>
                Search for a city above to see its current weather,
                atmospheric conditions and seven-day forecast.
              </p>
            </section>
          )}

          {/* Future feature sections */}
          <section id="weather-map" className="future-section">
            <GlobalWeatherMap />
          </section>

          <footer className="dashboard-footer">
            <div className="footer-brand">
              <CloudSun size={19} />
              APIConnect
            </div>
            <p>Weather intelligence powered by Open-Meteo.</p>
            <span>© 2026 APIConnect</span>
          </footer>

        </div>
      </main>
    </div>
  );
}

export default App;
