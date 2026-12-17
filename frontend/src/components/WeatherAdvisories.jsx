import {
  AlertTriangle,
  CloudRain,
  Wind,
  ThermometerSun,
  Activity,
  CheckCircle2
} from 'lucide-react';

function WeatherAdvisories({ data, airQuality }) {
  const advisories = [];

  const hourly = data?.hourly;
  const forecast = data?.forecast;

  // Precipitation advisory: probability >= 70%
  const rainProbabilities = hourly?.precipitation_probability || [];
  const maxRainProbability = Math.max(
    0,
    ...rainProbabilities.filter(Number.isFinite)
  );

  if (maxRainProbability >= 70) {
    advisories.push({
      type: 'rain',
      title: 'High Rain Probability',
      message: `Rain probability may reach ${maxRainProbability}% in the next 24 hours.`,
      Icon: CloudRain,
      level: 'warning'
    });
  }

  // High wind advisory: speed >= 40 km/h
  const windSpeeds = hourly?.wind_speed_10m || [];
  const maxWindSpeed = Math.max(
    0,
    ...windSpeeds.filter(Number.isFinite)
  );

  if (maxWindSpeed >= 40) {
    advisories.push({
      type: 'wind',
      title: 'Strong Wind Conditions',
      message: `Forecast wind speed may reach ${Math.round(maxWindSpeed)} km/h.`,
      Icon: Wind,
      level: 'warning'
    });
  }

  // High temperature advisory: daily maximum >= 38°C
  const maxTemperatures = forecast?.temperature_2m_max || [];
  const highestTemperature = Math.max(
    0,
    ...maxTemperatures.filter(Number.isFinite)
  );

  if (highestTemperature >= 38) {
    advisories.push({
      type: 'heat',
      title: 'High Temperature',
      message: `The forecast maximum temperature may reach ${Math.round(highestTemperature)}°C.`,
      Icon: ThermometerSun,
      level: 'warning'
    });
  }

  // Air quality advisory: US AQI >= 101
  const aqi = Number(airQuality?.airQuality?.us_aqi);

  if (Number.isFinite(aqi) && aqi >= 101) {
    advisories.push({
      type: 'air',
      title: 'Poor Air Quality',
      message: `US AQI is ${Math.round(aqi)}. Consider reducing prolonged outdoor exertion.`,
      Icon: Activity,
      level: 'warning'
    });
  }

  return (
    <section className="advisories-section">
      <div className="advisories-heading">
        <div>
          <p className="section-eyebrow">WEATHER INTELLIGENCE</p>
          <h2>Weather Advisories</h2>
          <p>Automated heads-up based on available forecast and air-quality data.</p>
        </div>

        <AlertTriangle size={25} />
      </div>

      {advisories.length === 0 ? (
        <div className="advisory-clear">
          <CheckCircle2 size={22} />
          <div>
            <strong>No threshold-based advisories</strong>
            <p>No configured advisory thresholds were reached in the available data.</p>
          </div>
        </div>
      ) : (
        <div className="advisories-list">
          {advisories.map((advisory) => {
            const Icon = advisory.Icon;

            return (
              <article
                className={`advisory-card advisory-${advisory.level}`}
                key={advisory.type}
              >
                <div className="advisory-icon">
                  <Icon size={23} />
                </div>

                <div className="advisory-content">
                  <span className="advisory-label">ADVISORY</span>
                  <h3>{advisory.title}</h3>
                  <p>{advisory.message}</p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="advisory-disclaimer">
        These are automated informational advisories, not official weather
        warnings or emergency alerts. Thresholds are indicative and do not
        replace local meteorological or public-health guidance.
      </p>
    </section>
  );
}

export default WeatherAdvisories;
