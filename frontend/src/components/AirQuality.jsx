import {
  Wind,
  Activity,
  Cloud,
  Factory,
  AlertTriangle
} from 'lucide-react';

function getAQIStatus(aqi) {
  if (aqi <= 50) return { label: 'Good', color: '#34d399' };
  if (aqi <= 100) return { label: 'Moderate', color: '#fbbf24' };
  if (aqi <= 150) {
    return { label: 'Unhealthy for Sensitive Groups', color: '#fb923c' };
  }
  if (aqi <= 200) return { label: 'Unhealthy', color: '#f87171' };
  if (aqi <= 300) return { label: 'Very Unhealthy', color: '#c084fc' };
  return { label: 'Hazardous', color: '#be123c' };
}

function AirQuality({ data }) {
  if (!data?.airQuality) return null;

  const { airQuality, units } = data;
  const aqi = airQuality.us_aqi;

  const status = getAQIStatus(aqi);

  const metrics = [
    {
      label: 'PM2.5',
      value: airQuality.pm2_5,
      unit: units?.pm2_5 || 'µg/m³',
      Icon: Wind
    },
    {
      label: 'PM10',
      value: airQuality.pm10,
      unit: units?.pm10 || 'µg/m³',
      Icon: Cloud
    },
    {
      label: 'Ozone',
      value: airQuality.ozone,
      unit: units?.ozone || 'µg/m³',
      Icon: Activity
    },
    {
      label: 'Nitrogen Dioxide',
      value: airQuality.nitrogen_dioxide,
      unit: units?.nitrogen_dioxide || 'µg/m³',
      Icon: Factory
    }
  ];

  return (
    <section className="air-quality-section">
      <div className="air-quality-heading">
        <div>
          <p className="section-eyebrow">ATMOSPHERIC CONDITIONS</p>
          <h2>Air Quality Index</h2>
          <p>Understand the air quality around this location.</p>
        </div>
        <Wind size={25} />
      </div>

      <div className="aqi-main-card">
        <div>
          <span className="aqi-label">US AIR QUALITY INDEX</span>
          <h3 style={{ color: status.color }}>{aqi ?? 'N/A'}</h3>
          <span
            className="aqi-status"
            style={{ color: status.color }}
          >
            <AlertTriangle size={15} />
            {status.label}
          </span>
        </div>
        <div className="aqi-scale">
          <span>Good</span>
          <span>Moderate</span>
          <span>Unhealthy</span>
          <div className="aqi-scale-bar" />
        </div>
      </div>

      <div className="air-quality-grid">
        {metrics.map(({ label, value, unit, Icon }) => (
          <article className="air-metric-card" key={label}>
            <Icon size={23} />
            <span>{label}</span>
            <strong>
              {value ?? 'N/A'}
              <small> {unit}</small>
            </strong>
          </article>
        ))}
      </div>

      <p className="aqi-timestamp">
        Updated: {airQuality.time || 'Unavailable'}
      </p>
    </section>
  );
}

export default AirQuality;
