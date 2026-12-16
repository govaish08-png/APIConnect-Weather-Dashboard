import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';

import {
  Thermometer,
  Droplets,
  Wind
} from 'lucide-react';

import './HourlyAnalytics.css';

function HourlyAnalytics({ data }) {
  const hourly = data?.hourly;
  const units = data?.hourlyUnits;

  if (!Array.isArray(hourly?.time)) return null;

  const chartData = hourly.time.slice(0, 24).map((time, index) => ({
    time: new Date(time).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      hour12: true
    }),
    temperature: hourly.temperature_2m?.[index],
    precipitation: hourly.precipitation_probability?.[index],
    wind: hourly.wind_speed_10m?.[index]
  }));

  const validData = chartData.filter(item =>
    Number.isFinite(item.temperature) ||
    Number.isFinite(item.precipitation) ||
    Number.isFinite(item.wind)
  );

  if (!validData.length) return null;

  return (
    <section className="hourly-analytics">
      <div className="hourly-heading">
        <div>
          <span className="analytics-eyebrow">
            WEATHER ANALYTICS
          </span>
          <h2>Next 24 Hours</h2>
          <p>Explore hourly weather trends for this location.</p>
        </div>
        <span className="hourly-live">24H FORECAST</span>
      </div>

      <div className="hourly-chart-grid">

        <article className="hourly-chart-card">
          <div className="chart-title">
            <Thermometer size={20} />
            <div>
              <h3>Temperature</h3>
              <span>Hourly temperature trend</span>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={validData}>
              <CartesianGrid stroke="#ffffff12" vertical={false} />
              <XAxis
                dataKey="time"
                stroke="#8494b1"
                tick={{ fontSize: 10 }}
                interval={3}
              />
              <YAxis
                stroke="#8494b1"
                tick={{ fontSize: 10 }}
                unit={units?.temperature_2m || '°C'}
                width={48}
              />
              <Tooltip
                contentStyle={{
                  background: '#15233a',
                  border: '1px solid #344968',
                  borderRadius: '10px',
                  color: '#fff'
                }}
              />
              <Line
                type="monotone"
                dataKey="temperature"
                name="Temperature"
                stroke="#8caaff"
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 5 }}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        </article>

        <article className="hourly-chart-card">
          <div className="chart-title">
            <Droplets size={20} />
            <div>
              <h3>Rain Probability</h3>
              <span>Chance of precipitation</span>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={230}>
            <AreaChart data={validData}>
              <CartesianGrid stroke="#ffffff12" vertical={false} />
              <XAxis
                dataKey="time"
                stroke="#8494b1"
                tick={{ fontSize: 10 }}
                interval={3}
              />
              <YAxis
                stroke="#8494b1"
                tick={{ fontSize: 10 }}
                unit="%"
                domain={[0, 100]}
              />
              <Tooltip
                contentStyle={{
                  background: '#15233a',
                  border: '1px solid #344968',
                  borderRadius: '10px',
                  color: '#fff'
                }}
              />
              <Area
                type="monotone"
                dataKey="precipitation"
                name="Rain probability"
                stroke="#5cc9e8"
                fill="#5cc9e8"
                fillOpacity={0.2}
                connectNulls
              />
            </AreaChart>
          </ResponsiveContainer>
        </article>

        <article className="hourly-chart-card">
          <div className="chart-title">
            <Wind size={20} />
            <div>
              <h3>Wind Speed</h3>
              <span>Hourly wind conditions</span>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={validData}>
              <CartesianGrid stroke="#ffffff12" vertical={false} />
              <XAxis
                dataKey="time"
                stroke="#8494b1"
                tick={{ fontSize: 10 }}
                interval={3}
              />
              <YAxis
                stroke="#8494b1"
                tick={{ fontSize: 10 }}
                unit=" km/h"
                width={55}
              />
              <Tooltip
                contentStyle={{
                  background: '#15233a',
                  border: '1px solid #344968',
                  borderRadius: '10px',
                  color: '#fff'
                }}
              />
              <Bar
                dataKey="wind"
                name="Wind speed"
                fill="#b49aff"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </article>

      </div>
    </section>
  );
}

export default HourlyAnalytics;
