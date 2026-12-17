import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap
} from 'react-leaflet';

import {
  Globe2,
  Wind,
  Droplets,
  Thermometer,
  LoaderCircle,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

import { getGlobalWeather } from '../services/api';
import 'leaflet/dist/leaflet.css';

function MapResize() {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();

    const resizeMap = () => {
      map.invalidateSize({ animate: false });
    };

    const observer = new ResizeObserver(resizeMap);
    observer.observe(container);

    const timer = setTimeout(resizeMap, 250);

    window.addEventListener('resize', resizeMap);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener('resize', resizeMap);
    };
  }, [map]);

  return null;
}

const layerConfig = {
  temperature: {
    label: 'Temperature',
    unit: '°C',
    icon: Thermometer,
    getValue: city => city.temperature,
    legend: [
      { color: '#8a9aff', label: 'Cool' },
      { color: '#64c9e9', label: 'Mild' },
      { color: '#f2bd65', label: 'Warm' },
      { color: '#ff8a65', label: 'Hot' }
    ],
    getColor: value => {
      if (value >= 30) return '#ff8a65';
      if (value >= 20) return '#f2bd65';
      if (value >= 10) return '#64c9e9';
      return '#8a9aff';
    }
  },

  wind: {
    label: 'Wind Speed',
    unit: 'km/h',
    icon: Wind,
    getValue: city => city.windSpeed,
    legend: [
      { color: '#4dd8b2', label: 'Light' },
      { color: '#eeb85e', label: 'Moderate' },
      { color: '#ef7777', label: 'Strong' }
    ],
    getColor: value => {
      if (value >= 25) return '#ef7777';
      if (value >= 12) return '#eeb85e';
      return '#4dd8b2';
    }
  },

  rainfall: {
    label: 'Precipitation',
    unit: 'mm',
    icon: Droplets,
    getValue: city => city.precipitation ?? 0,
    legend: [
      { color: '#8795ac', label: 'Low' },
      { color: '#55c9e8', label: 'Moderate' },
      { color: '#4388ff', label: 'High' }
    ],
    getColor: value => {
      if (value >= 5) return '#4388ff';
      if (value >= 1) return '#55c9e8';
      return '#8795ac';
    }
  }
};

function GlobalWeatherMap() {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [layer, setLayer] = useState('temperature');
  const [retryCount, setRetryCount] = useState(0);

  const loadCities = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await getGlobalWeather();
      const cityData = response?.cities;

      if (!Array.isArray(cityData)) {
        throw new Error('Invalid global weather response.');
      }

      const validCities = cityData.filter(city =>
        Number.isFinite(Number(city.latitude)) &&
        Number.isFinite(Number(city.longitude)) &&
        Number.isFinite(Number(city.temperature)) &&
        Number(city.latitude) >= -90 &&
        Number(city.latitude) <= 90 &&
        Number(city.longitude) >= -180 &&
        Number(city.longitude) <= 180
      );

      setCities(validCities);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to load global weather data.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCities();
  }, [loadCities, retryCount]);

  const activeLayer = layerConfig[layer];
  const LayerIcon = activeLayer.icon;

  const validCityCount = cities.length;

  const mapCenter = useMemo(() => [20, 10], []);

  const formatValue = value => {
    const number = Number(value);
    return Number.isFinite(number)
      ? `${number.toFixed(1)} ${activeLayer.unit}`
      : 'Not available';
  };

  return (
    <section className="global-map-section" id="weather-map">
      <div className="map-header">
        <div>
          <p className="section-eyebrow">
            <Globe2 size={15} />
            GLOBAL WEATHER INTELLIGENCE
          </p>

          <h2>Explore the world</h2>

          <p className="map-description">
            Explore live weather readings from selected cities worldwide.
          </p>
        </div>

        <span className="map-city-count">
          {validCityCount} CITIES
        </span>
      </div>

      <div className="map-toolbar">
        <div className="map-layer-controls">
          {Object.entries(layerConfig).map(([key, config]) => {
            const Icon = config.icon;

            return (
              <button
                key={key}
                type="button"
                className={layer === key ? 'selected' : ''}
                onClick={() => setLayer(key)}
                aria-pressed={layer === key}
              >
                <Icon size={16} />
                {config.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="map-refresh-button"
          onClick={() => setRetryCount(count => count + 1)}
          disabled={loading}
        >
          {loading
            ? <LoaderCircle size={15} className="spin" />
            : <RefreshCw size={15} />}
          Refresh
        </button>
      </div>

      {error && (
        <div className="map-error">
          <AlertCircle size={18} />
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setRetryCount(count => count + 1)}
          >
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <div className="map-loading">
          <LoaderCircle className="spin" size={25} />
          Loading global weather...
        </div>
      ) : !error && cities.length === 0 ? (
        <div className="map-loading">
          No valid city weather data is currently available.
        </div>
      ) : !error ? (
        <div className="map-container">
          <MapContainer
            center={mapCenter}
            zoom={2}
            minZoom={2}
            maxZoom={8}
            scrollWheelZoom={false}
            worldCopyJump
            preferCanvas
            className="weather-leaflet-map"
          >
            <MapResize />

            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              maxZoom={19}
            />

            {cities.map(city => {
              const value = Number(activeLayer.getValue(city));

              if (!Number.isFinite(value)) return null;

              const color = activeLayer.getColor(value);

              return (
                <CircleMarker
                  key={`${city.name}-${city.latitude}-${city.longitude}`}
                  center={[
                    Number(city.latitude),
                    Number(city.longitude)
                  ]}
                  radius={9}
                  pathOptions={{
                    color,
                    fillColor: color,
                    fillOpacity: 0.9,
                    weight: 2
                  }}
                >
                  <Popup>
                    <div className="map-popup">
                      <strong>
                        {city.name}
                        {city.country ? `, ${city.country}` : ''}
                      </strong>

                      <p style={{ color }}>
                        {formatValue(value)}
                      </p>

                      <small>
                        Temperature: {city.temperature ?? 'N/A'}°C
                      </small>
                      <br />

                      <small>
                        Humidity: {city.humidity ?? 'N/A'}%
                      </small>
                      <br />

                      <small>
                        Wind: {city.windSpeed ?? 'N/A'} km/h
                      </small>
                      <br />

                      <small>
                        Precipitation: {city.precipitation ?? 0} mm
                      </small>
                      <br />

                      <small>
                        Observed: {city.time || 'Not available'}
                      </small>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>
        </div>
      ) : null}

      <div className="map-legend">
        <span className="map-legend-title">
          <LayerIcon size={14} />
          {activeLayer.label}:
        </span>

        {activeLayer.legend.map(item => (
          <span className="legend-item" key={item.label}>
            <i style={{ background: item.color }} />
            {item.label}
          </span>
        ))}
      </div>

      <p className="map-data-note">
        <span className="map-live-dot" />
        Weather readings are supplied by the APIConnect global weather service.
        Rainfall represents reported precipitation, not live radar imagery.
      </p>
    </section>
  );
}

export default GlobalWeatherMap;
