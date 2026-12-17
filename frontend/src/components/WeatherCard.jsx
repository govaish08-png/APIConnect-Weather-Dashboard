import {
  Cloud,
  Sun,
  CloudRain,
  CloudSnow,
  CloudDrizzle,
  CloudLightning,
  CloudFog,
  MapPin,
  Star
} from 'lucide-react';

import { formatTemperature } from '../utils/weatherUnits';

function getWeatherInfo(code) {
  if (code === 0) return { label: 'Clear Sky', Icon: Sun };

  if (code >= 1 && code <= 3) {
    return { label: 'Partly Cloudy', Icon: Cloud };
  }

  if (code <= 48) return { label: 'Foggy', Icon: CloudFog };
  if (code <= 57) return { label: 'Drizzle', Icon: CloudDrizzle };
  if (code <= 67) return { label: 'Rainy', Icon: CloudRain };
  if (code <= 77) return { label: 'Snowy', Icon: CloudSnow };
  if (code <= 82) return { label: 'Rain Showers', Icon: CloudRain };
  if (code <= 86) return { label: 'Snow Showers', Icon: CloudSnow };

  return { label: 'Thunderstorm', Icon: CloudLightning };
}

function WeatherCard({
  data,
  isFavorite,
  onToggleFavorite,
  settings = {}
}) {
  if (!data?.weather) return null;

  const { location, weather } = data;

  const temperatureUnit = settings.temperatureUnit || 'C';

  const { label, Icon } = getWeatherInfo(weather.weather_code);

  return (
    <section className="weather-card">

      <div className="weather-location">
        <MapPin size={18} />

        <span>
          {location.name}, {location.country}
        </span>

        <button
          type="button"
          className={`favorite-button ${
            isFavorite ? 'is-favorite' : ''
          }`}
          onClick={onToggleFavorite}
          aria-label={
            isFavorite
              ? 'Remove from favorites'
              : 'Add to favorites'
          }
          title={
            isFavorite
              ? 'Remove from favorites'
              : 'Add to favorites'
          }
        >
          <Star
            size={21}
            fill={isFavorite ? 'currentColor' : 'none'}
          />
        </button>
      </div>

      <div className="weather-main">
        <div>
          <p className="weather-label">{label}</p>

          <h1>
            {formatTemperature(
              weather.temperature_2m,
              temperatureUnit
            )}
          </h1>

          <p className="feels-like">
            Feels like{' '}
            {formatTemperature(
              weather.apparent_temperature,
              temperatureUnit
            )}
          </p>
        </div>

        <Icon size={110} strokeWidth={1.3} />
      </div>

      <p className="weather-updated">
        Updated: {new Date(weather.time).toLocaleString()}
      </p>

    </section>
  );
}

export default WeatherCard;
