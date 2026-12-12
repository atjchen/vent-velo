import type { StartWeather } from '../domain/types';

export const formatKmh = (value?: number): string => value === undefined ? 'n/d' : `${Math.round(value)} km/h`;

// Rien à afficher quand aucune pluie n'est annoncée
export function formatRain(weather: StartWeather): string | undefined {
  if ((weather.rainProbability ?? 0) === 0 && (weather.rainMm ?? 0) === 0) return undefined;
  const parts: string[] = [];
  if (weather.rainProbability !== undefined) parts.push(`${Math.round(weather.rainProbability)} %`);
  if (weather.rainMm !== undefined) parts.push(`${weather.rainMm.toFixed(1).replace('.', ',')} mm`);
  return parts.length > 0 ? `Pluie ${parts.join(' · ')}` : undefined;
}

export const formatApparent = (weather: StartWeather): string | undefined =>
  weather.apparentC === undefined ? undefined : `ressenti ${Math.round(weather.apparentC)} °C`;

export const timeLabel = (localIso?: string): string | undefined => localIso?.slice(11, 16);
