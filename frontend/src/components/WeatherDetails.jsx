import {
  Droplets,
  Wind,
  Thermometer,
  Sunrise,
  Sunset
} from 'lucide-react';

import {
  formatTemperature,
  formatWindSpeed
} from '../utils/weatherUnits';

function formatTime(dateTime) {
  if (!dateTime) return 'N/A';

  const date = new Date(dateTime);

  if (Number.isNaN(date.getTime())) return 'N/A';

  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
}

function WeatherDetails({ data, settings = {} }) {
  if (!data?.weather) return null;

  const { weather, forecast } = data;

  const temperatureUnit = settings.temperatureUnit || 'C';
  const windUnit = settings.windUnit || 'km/h';

  const details = [
    {
      label: 'Humidity',
      value: weather.relative_humidity_2m != null
        ? `${weather.relative_humidity_2m}%`
        : 'N/A',
      Icon: Droplets
    },
    {
      label: 'Wind Speed',
      value: formatWindSpeed(
        weather.wind_speed_10m,
        windUnit
      ),
      Icon: Wind
    },
    {
      label: 'Feels Like',
      value: formatTemperature(
        weather.apparent_temperature,
        temperatureUnit
      ),
      Icon: Thermometer
    },
    {
      label: 'Sunrise',
      value: formatTime(forecast?.sunrise?.[0]),
      Icon: Sunrise
    },
    {
      label: 'Sunset',
      value: formatTime(forecast?.sunset?.[0]),
      Icon: Sunset
    }
  ];

  return (
    <section className="weather-details">
      <h2>Weather Details</h2>

      <div className="details-grid">
        {details.map(({ label, value, Icon }) => (
          <div className="detail-item" key={label}>
            <Icon size={25} />

            <span>{label}</span>

            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

export default WeatherDetails;
