import {
  Sun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudDrizzle,
  CloudLightning,
  CloudFog
} from 'lucide-react';

function getWeatherInfo(code) {
  if (code === 0) return { label: 'Clear Sky', Icon: Sun };
  if ([1, 2, 3].includes(code)) return { label: 'Cloudy', Icon: Cloud };
  if ([45, 48].includes(code)) return { label: 'Fog', Icon: CloudFog };
  if ([51, 53, 55, 56, 57].includes(code)) {
    return { label: 'Drizzle', Icon: CloudDrizzle };
  }
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return { label: 'Rain', Icon: CloudRain };
  }
  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return { label: 'Snow', Icon: CloudSnow };
  }
  if ([95, 96, 99].includes(code)) {
    return { label: 'Thunderstorm', Icon: CloudLightning };
  }

  return { label: 'Unknown', Icon: Cloud };
}

function Forecast({ data }) {
  const forecast = data?.forecast;
  const units = data?.forecastUnits;

  if (
    !Array.isArray(forecast?.time) ||
    !Array.isArray(forecast?.weather_code) ||
    !Array.isArray(forecast?.temperature_2m_max) ||
    !Array.isArray(forecast?.temperature_2m_min)
  ) {
    return null;
  }

  return (
    <section className="forecast-section">
      <h2>7-Day Forecast</h2>
      <p className="forecast-subtitle">Daily weather outlook</p>

      <div className="forecast-grid">
        {forecast.time.map((date, index) => {
          const maxTemp = forecast.temperature_2m_max[index];
          const minTemp = forecast.temperature_2m_min[index];
          const code = forecast.weather_code[index];

          if (
            !Number.isFinite(maxTemp) ||
            !Number.isFinite(minTemp) ||
            !Number.isFinite(code)
          ) {
            return null;
          }

          const { label, Icon } = getWeatherInfo(code);

          const day = new Date(`${date}T12:00:00`).toLocaleDateString(
            'en-US',
            { weekday: 'short' }
          );

          return (
            <article className="forecast-card" key={date}>
              <span className="forecast-day">
                {index === 0 ? 'Today' : day}
              </span>

              <Icon size={34} />

              <span className="forecast-condition">{label}</span>

              <strong>
                {Math.round(maxTemp)}
                {units?.temperature_2m_max || '°C'}
              </strong>

              <span className="forecast-min">
                {Math.round(minTemp)}
                {units?.temperature_2m_min || '°C'}
              </span>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default Forecast;
