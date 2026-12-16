import {
  Droplets,
  Wind,
  Thermometer,
  Sunrise,
  Sunset
} from 'lucide-react';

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

function WeatherDetails({ data }) {
  if (!data?.weather) return null;

  const { weather, units, forecast } = data;

  const details = [
    {
      label: 'Humidity',
      value: weather.relative_humidity_2m != null
        ? `${weather.relative_humidity_2m}${units?.relative_humidity_2m || '%'}`
        : 'N/A',
      Icon: Droplets
    },
    {
      label: 'Wind Speed',
      value: weather.wind_speed_10m != null
        ? `${weather.wind_speed_10m} ${units?.wind_speed_10m || 'km/h'}`
        : 'N/A',
      Icon: Wind
    },
    {
      label: 'Feels Like',
      value: weather.apparent_temperature != null
        ? `${weather.apparent_temperature}${units?.apparent_temperature || '°C'}`
        : 'N/A',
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
