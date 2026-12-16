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

function WeatherCard({ data, isFavorite, onToggleFavorite }) {
  if (!data) return null;

  const { location, weather, units } = data;
  const { label, Icon } = getWeatherInfo(weather.weather_code);

  return (
    <section className="weather-card">
      <div className="weather-location">
        <MapPin size={18} />
        <span>{location.name}, {location.country}</span>

        <button
          type="button"
          className={`favorite-button ${isFavorite ? 'is-favorite' : ''}`}
          onClick={onToggleFavorite}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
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
            {Math.round(weather.temperature_2m)}
            {units.temperature_2m}
          </h1>
          <p className="feels-like">
            Feels like {weather.apparent_temperature}
            {units.apparent_temperature}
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
