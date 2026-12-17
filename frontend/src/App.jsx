import { useEffect, useRef, useState } from 'react';
import {
  CloudSun, LayoutDashboard, Map, ChartNoAxesCombined,
  Star, Settings, Bell, Menu, X, MapPin, Clock3, Sparkles,
  Thermometer, Wind, Trash2, Save, RotateCcw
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

const DEFAULT_SETTINGS = {
  temperatureUnit: 'C',
  windUnit: 'km/h',
  defaultCity: 'Indore'
};

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [airQuality, setAirQuality] = useState(null);
  const getInitialView = () => {
    const hash = window.location.hash.replace('#', '');

    if (hash === 'settings') return 'settings';
    if (hash === 'weather-map') return 'map';
    if (hash === 'analytics') return 'analytics';

    return 'overview';
  };
 
  const [activeView, setActiveView] = useState(getInitialView);

  const restoreAttempted = useRef(false);

  const [favorites, setFavorites] = useState(() =>
    readStorage('apiconnect-favorites', [])
  );

  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...readStorage('apiconnect-settings', {})
  }));

  useEffect(() => {
    localStorage.setItem(
      'apiconnect-favorites',
      JSON.stringify(favorites)
    );
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(
      'apiconnect-settings',
      JSON.stringify(settings)
    );
  }, [settings]);

  const updateSetting = (key, value) => {
    setSettings(previous => ({
      ...previous,
      [key]: value
    }));
  };

  const toggleFavorite = city => {
    setFavorites(previous => {
      const exists = previous.some(
        item => item.toLowerCase() === city.toLowerCase()
      );

      return exists
        ? previous.filter(
            item => item.toLowerCase() !== city.toLowerCase()
          )
        : [...previous, city];
    });
  };

  const searchWeather = async city => {
    if (!city?.trim()) return false;

    setLoading(true);
    setError('');
    setAirQuality(null);

    try {
      const data = await getWeather(city.trim());
      setWeather(data);

      localStorage.setItem(
        'apiconnect-last-city',
        data.location.name
      );

      try {
        const airData = await getAirQuality(data.location.name);
        setAirQuality(airData);
      } catch (airError) {
        console.error('Air quality fetch failed:', airError);
      }

      return true;
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to fetch weather. Please try again.'
      );
      setWeather(null);
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (restoreAttempted.current) return;

    restoreAttempted.current = true;

    const savedCity =
      localStorage.getItem('apiconnect-last-city') ||
      settings.defaultCity;

    if (savedCity) {
      searchWeather(savedCity);
    }
  }, []);

  const loadFavorite = city => {
    setActiveView('overview');
    setSidebarOpen(false);
    searchWeather(city);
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
      async position => {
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

          localStorage.removeItem('apiconnect-last-city');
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
      geoError => {
        const messages = {
          1: 'Location permission denied. Please allow location access.',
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

  const clearFavorites = () => {
    setFavorites([]);
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
  };

  const navigation = [
    { label: 'Overview', icon: LayoutDashboard, id: 'overview' },
    { label: 'Weather Map', icon: Map, id: 'map' },
    { label: 'Analytics', icon: ChartNoAxesCombined, id: 'analytics' },
    { label: 'Favorites', icon: Star, id: 'favorites' }
  ];

  const navigate = (id) => {
    setSidebarOpen(false);

    const hashMap = {
      overview: 'overview',
      map: 'weather-map',
      analytics: 'analytics',
      favorites: 'favorites',
      settings: 'settings'
    };

    const hash = hashMap[id] || 'overview';

    window.location.hash = hash;
    setActiveView(id);

    if (id === 'settings') return;

    if (id === 'favorites') {
      setTimeout(() => {
        document.getElementById('favorites')?.scrollIntoView({
          behavior: 'smooth'
        });
      }, 100);
      return;
    }

    if (id === 'overview') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({
        behavior: 'smooth'
      });
    }, 100);
  };

  const handleClearHistory = () => {
    localStorage.removeItem('apiconnect-search-history');
    window.dispatchEvent(new Event('apiconnect-history-cleared'));
  };

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');

      if (hash === 'settings') {
        setActiveView('settings');
      } else if (hash === 'weather-map') {
        setActiveView('map');
      } else if (hash === 'analytics') {
        setActiveView('analytics');
      } else {
        setActiveView('overview');
      }
    };

    window.addEventListener('hashchange', handleHashChange);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  return (
    <div className="dashboard-shell">

      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <CloudSun size={25} />
          </div>

          <span>
            Atmos<span className="brand-highlight">IQ</span>
          </span>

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
          {navigation.map(({ label, icon: Icon, id }) => (
            <button
              type="button"
              key={id}
              className={`nav-link ${activeView === id ? 'active' : ''}`}
              onClick={() => navigate(id)}
            >
              <Icon size={19} />
              <span>{label}</span>
            </button>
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
              {favorites.map(city => (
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
                    aria-label={`Remove ${city}`}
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

          <button
            type="button"
            className={`nav-link ${
              activeView === 'settings' ? 'active' : ''
            }`}
            onClick={() => navigate('settings')}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="sidebar-profile">
            <div className="profile-avatar">AI</div>
            <div>
              <strong>AtmosIQ Explorer</strong>
              <span>Personal workspace</span>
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
              <h2>
                {activeView === 'settings' ? 'Settings' : 'Dashboard'}
              </h2>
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

            <div className="topbar-avatar">AI</div>
          </div>
        </header>

        {activeView === 'settings' ? (
          <div className="dashboard-content settings-page" id="settings">

            <section className="welcome-section">
              <div>
                <p className="section-eyebrow">
                  <Settings size={15} />
                  PERSONAL PREFERENCES
                </p>

                <h1>Settings</h1>

                <p className="welcome-description">
                  Customize your AtmosIQ weather experience.
                </p>
              </div>
            </section>

            <section className="settings-card">
              <div className="settings-card-heading">
                <Thermometer size={21} />
                <div>
                  <h3>Weather preferences</h3>
                  <p>Choose how weather measurements are displayed.</p>
                </div>
              </div>

              <div className="setting-row">
                <div>
                  <strong>Temperature unit</strong>
                  <p>Preferred temperature measurement.</p>
                </div>

                <select
                  value={settings.temperatureUnit}
                  onChange={e => updateSetting(
                    'temperatureUnit',
                    e.target.value
                  )}
                >
                  <option value="C">Celsius (°C)</option>
                  <option value="F">Fahrenheit (°F)</option>
                </select>
              </div>

              <div className="setting-row">
                <div>
                  <strong>Wind speed unit</strong>
                  <p>Preferred wind speed measurement.</p>
                </div>

                <select
                  value={settings.windUnit}
                  onChange={e => updateSetting(
                    'windUnit',
                    e.target.value
                  )}
                >
                  <option value="km/h">Kilometres per hour</option>
                  <option value="mph">Miles per hour</option>
                  <option value="m/s">Metres per second</option>
                </select>
              </div>
            </section>

            <section className="settings-card">
              <div className="settings-card-heading">
                <MapPin size={21} />
                <div>
                  <h3>Default location</h3>
                  <p>City to load when opening AtmosIQ.</p>
                </div>
              </div>

              <div className="setting-row">
                <div>
                  <strong>Default city</strong>
                  <p>Used when no previously searched city is available.</p>
                </div>

                <input
                  type="text"
                  value={settings.defaultCity}
                  onChange={e => updateSetting(
                    'defaultCity',
                    e.target.value
                  )}
                  placeholder="Enter city name"
                />
              </div>

              <button
                className="settings-action-button"
                type="button"
                disabled={!settings.defaultCity.trim()}
                onClick={() => {
                  localStorage.setItem(
                    'apiconnect-last-city',
                    settings.defaultCity.trim()
                  );
                  searchWeather(settings.defaultCity);
                  setActiveView('overview');
                }}
              >
                <Save size={16} />
                Set as current weather location
              </button>
            </section>

            <section className="settings-card">
              <div className="settings-card-heading">
                <Wind size={21} />
                <div>
                  <h3>Data and storage</h3>
                  <p>Manage your locally saved application data.</p>
                </div>
              </div>

              <div className="setting-row">
                <div>
                  <strong>Saved cities</strong>
                  <p>{favorites.length} favourite cities saved.</p>
                </div>

                <button
                  type="button"
                  className="settings-danger-button"
                  onClick={clearFavorites}
                  disabled={favorites.length === 0}
                >
                  <Trash2 size={15} />
                  Clear favorites
                </button>
              </div>

              <div className="setting-row">
                <div>
                  <strong>Recent searches</strong>
                  <p>Clear your locally stored search history.</p>
                </div>

                <button
                  type="button"
                  className="settings-danger-button"
                  onClick={handleClearHistory}
                >
                  <Trash2 size={15} />
                  Clear history
                </button>
              </div>
            </section>

            <section className="settings-card">
              <div className="settings-card-heading">
                <RotateCcw size={21} />
                <div>
                  <h3>Reset preferences</h3>
                  <p>Restore the default application preferences.</p>
                </div>
              </div>

              <button
                type="button"
                className="settings-action-button"
                onClick={resetSettings}
              >
                <RotateCcw size={16} />
                Reset settings
              </button>
            </section>

            <p className="settings-save-note">
              <Save size={14} />
              Your preferences are saved automatically on this device.
            </p>

          </div>
        ) : (
          <div className="dashboard-content" id="overview">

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

            {loading && (
              <div className="status-message">
                <div className="loading-spinner" />
                Fetching weather information...
              </div>
            )}

            {error && (
              <div className="error-message">{error}</div>
            )}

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
                    settings={settings}
                    isFavorite={favorites.some(
                      city => city.toLowerCase() ===
                        weather.location.name.toLowerCase()
                    )}
                    onToggleFavorite={() =>
                      toggleFavorite(weather.location.name)
                    }
                  />

                  <WeatherDetails 
                    data={weather} 
                    settings={settings} 
                  />
                </div>

                {airQuality && <AirQuality data={airQuality} />}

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

            <section id="weather-map" className="future-section">
              <GlobalWeatherMap />
            </section>

            <footer className="dashboard-footer">
              <div className="footer-brand">
                <CloudSun size={19} />
                AtmosIQ
              </div>

              <p>Weather intelligence powered by Open-Meteo.</p>
              <span>© 2026 AtmosIQ</span>
            </footer>

          </div>
        )}
      </main>
    </div>
  );
}

export default App;
