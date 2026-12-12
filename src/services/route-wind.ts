import type { RouteSegment, WindSample } from '../domain/types';
import { fetchRouteWindForecast } from './open-meteo/fetch-route-wind';

export type WindRecord = Readonly<Record<string, readonly WindSample[]>>;

// Open-Meteo compte chaque point comme un appel : on garde les requêtes réussies pour la session
const cache = new Map<string, Promise<WindRecord>>();

// Un point de prévision au milieu de chaque tronçon ; la clé du résultat est l'indice du tronçon
export function fetchWindRecord(segments: readonly RouteSegment[], date: string): Promise<WindRecord> {
  if (segments.length === 0) return Promise.resolve({});
  const key = `${segments[0].start.latitude},${segments[0].start.longitude}|${segments.length}|${date}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const request = requestWindRecord(segments, date);
  cache.set(key, request);
  request.catch(() => cache.delete(key));
  return request;
}

async function requestWindRecord(segments: readonly RouteSegment[], date: string): Promise<WindRecord> {
  const points = segments.map((segment) => ({
    latitude: (segment.start.latitude + segment.end.latitude) / 2,
    longitude: (segment.start.longitude + segment.end.longitude) / 2,
  }));
  const forecasts = await fetchRouteWindForecast({ points, date });
  const record: Record<string, readonly WindSample[]> = {};
  forecasts.forEach((forecast, index) => {
    record[String(index)] = forecast.hourly.map((hour) => ({
      point: forecast.point,
      hour: hour.time,
      windSpeedKmh: hour.windSpeedKmh,
      windDirectionDegrees: hour.windDirectionDegrees,
    }));
  });
  return record;
}
