import type { StartWeather } from '../../domain/types';
import { skyStyles } from './skyStyles';
import { formatApparent, formatKmh, formatRain } from '../format';

export function StartWeatherPanel({ weather }: { weather: StartWeather | 'unavailable' }) {
  if (weather === 'unavailable')
    return <div className="start-weather" role="status">Météo au départ indisponible</div>;
  const sky = skyStyles[weather.sky];
  return (
    <div className="start-weather" aria-label="Météo au départ">
      <strong><span aria-hidden="true">{sky.icon}</span> {sky.label}, {Math.round(weather.temperatureC)} °C</strong>
      {formatApparent(weather) && <span>Ressenti {Math.round(weather.apparentC ?? 0)} °C</span>}
      <span>Vent {formatKmh(weather.windSpeedKmh)}</span>
      <span>Rafales {formatKmh(weather.gustsKmh)}</span>
      {formatRain(weather) && <span>{formatRain(weather)}</span>}
    </div>
  );
}
