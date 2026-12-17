export function convertTemperature(value, unit = 'C') {
  if (value == null || !Number.isFinite(Number(value))) {
    return null;
  }

  const celsius = Number(value);

  return unit === 'F'
    ? (celsius * 9) / 5 + 32
    : celsius;
}

export function convertWindSpeed(value, unit = 'km/h') {
  if (value == null || !Number.isFinite(Number(value))) {
    return null;
  }

  const kmh = Number(value);

  switch (unit) {
    case 'mph':
      return kmh * 0.621371;

    case 'm/s':
      return kmh / 3.6;

    default:
      return kmh;
  }
}

export function formatTemperature(value, unit = 'C') {
  const converted = convertTemperature(value, unit);

  if (converted == null) return 'N/A';

  return `${Math.round(converted)}°${unit}`;
}

export function formatWindSpeed(value, unit = 'km/h') {
  const converted = convertWindSpeed(value, unit);

  if (converted == null) return 'N/A';

  return `${converted.toFixed(1)} ${unit}`;
}
