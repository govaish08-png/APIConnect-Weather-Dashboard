
import { useEffect, useState } from 'react';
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
  AlertCircle
} from 'lucide-react';

import { getGlobalWeather } from '../services/api';

import 'leaflet/dist/leaflet.css';

function MapResize() {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => map.invalidateSize(), 150);
    return () => clearTimeout(timer);
  }, [map]);

  return null;
}

function GlobalWeatherMap() {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [layer, setLayer] = useState('temperature');

  useEffect(() => {
    const loadCities = async () => {
      try {
        setLoading(true);
        setError('');

        const data = await getGlobalWeather();
        setCities(data.cities || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load global weather data.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadCities();
  }, []);

  const getValue = (city) => {
    if (layer === 'wind') return `${city.windSpeed} km/h`;

    if (layer === 'rainfall') {
      return `${city.precipitation ?? 0} mm`;
    }

    return `${city.temperature}°C`;
  };

  const getColor = (city) => {
    if (layer === 'wind') {
      if (city.windSpeed >= 25) return '#ef7777';
      if (city.windSpeed >= 12) return '#eeb85e';
      return '#4dd8b2';
    }

    if (layer === 'rainfall') {
      if (city.precipitation >= 5) return '#4388ff';
      if (city.precipitation >= 1) return '#55c9e8';
      return '#8795ac';
    }

    if (city.temperature >= 30) return '#ff8a65';
    if (city.temperature >= 20) return '#f2bd65';
    if (city.temperature >= 10) return '#64c9e9';

    return '#8a9aff';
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
            Live weather readings from selected cities worldwide.
          </p>
        </div>

        <span className="map-city-count">
          {cities.length} CITIES
        </span>
      </div>

      <div className="map-layer-controls">
        <button
          className={layer === 'temperature' ? 'selected' : ''}
          onClick={() => setLayer('temperature')}
        >
          <Thermometer size={16} />
          Temperature
        </button>

        <button
          className={layer === 'wind' ? 'selected' : ''}
          onClick={() => setLayer('wind')}
        >
          <Wind size={16} />
          Wind
        </button>

        <button
          className={layer === 'rainfall' ? 'selected' : ''}
          onClick={() => setLayer('rainfall')}
        >
            <Droplets size={16} />
            Rainfall
        </button>
      </div>

      {error && (
        <div className="map-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {loading ? (
        <div className="map-loading">
          <LoaderCircle className="spin" size={25} />
          Loading global weather...
        </div>
      ) : (
        <div className="map-container">
          <MapContainer
            center={[20, 10]}
            zoom={2}
            minZoom={2}
            maxZoom={8}
            scrollWheelZoom={true}
            worldCopyJump={true}
            style={{ height: '100%', width: '100%' }}
          >
            <MapResize />

            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {cities.map((city) => (
              <CircleMarker
                key={city.name}
                center={[city.latitude, city.longitude]}
                radius={9}
                pathOptions={{
                  color: getColor(city),
                  fillColor: getColor(city),
                  fillOpacity: 0.85,
                  weight: 2
                }}
              >
                <Popup>
                  <div className="map-popup">
                    <strong>{city.name}, {city.country}</strong>
                    <p>{getValue(city)}</p>
                    <small>Humidity: {city.humidity}%</small>
                    <br />
                    <small>Weather code: {city.weatherCode}</small>
                    <br />
                    <small>Precipitation: {city.precipitation ?? 0} mm</small>
                    <br />
                    <small>Observed: {city.time}</small>
                  </div>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
        </div>
      )}

      <div className="map-legend">
        <span>Marker colour:</span>
        <span className="legend-item">
          <i style={{ background: '#8a9aff' }} /> Cool
        </span>
        <span className="legend-item">
          <i style={{ background: '#64c9e9' }} /> Mild
        </span>
        <span className="legend-item">
          <i style={{ background: '#f2bd65' }} /> Warm
        </span>
        <span className="legend-item">
          <i style={{ background: '#ff8a65' }} /> Hot
        </span>
      </div>
    </section>
  );
}

export default GlobalWeatherMap;
