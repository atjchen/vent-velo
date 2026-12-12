import type { SkyCondition, StartWeather } from '../types';
import type { StartWeatherHour } from '../../services/open-meteo/types';

// Codes WMO d'Open-Meteo ; toute précipitation (bruine, neige, averses, orage) compte comme pluie
export function classifyWeatherCode(code: number): SkyCondition | undefined {
  if (!Number.isInteger(code)) return undefined;
  if (code === 0 || code === 1) return 'sun';
  if (code === 2 || code === 3 || code === 45 || code === 48) return 'cloud';
  if ((code >= 51 && code <= 67) || (code >= 71 && code <= 77) || (code >= 80 && code <= 86) || (code >= 95 && code <= 99))
    return 'rain';
  return undefined;
}

export function pickWeatherAtHour(hours: readonly StartWeatherHour[], hour: string): StartWeather | undefined {
  const match = hours.find((item) => item.time === hour);
  const sky = match && classifyWeatherCode(match.weatherCode);
  return match && sky
    ? {
      temperatureC: match.temperatureC, sky, windSpeedKmh: match.windSpeedKmh, gustsKmh: match.gustsKmh,
      apparentC: match.apparentC, rainProbability: match.rainProbability, rainMm: match.rainMm,
    }
    : undefined;
}
