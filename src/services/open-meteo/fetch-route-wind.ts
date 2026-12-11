import type { ForecastRequest, WindForecast } from './types';
import { OpenMeteoError } from './types';
interface OpenMeteoLocation {
  latitude?: number; longitude?: number; location_id?: number;
  hourly?: { time?: string[]; wind_speed_10m?: number[]; wind_direction_10m?: number[] };
}
export async function fetchRouteWindForecast(request: ForecastRequest): Promise<readonly WindForecast[]> {
  if (request.points.length === 0) throw new OpenMeteoError('Aucun point de parcours à analyser.');
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', request.points.map((point) => point.latitude).join(','));
  url.searchParams.set('longitude', request.points.map((point) => point.longitude).join(','));
  url.searchParams.set('hourly', 'wind_speed_10m,wind_direction_10m');
  url.searchParams.set('start_date', request.date);
  url.searchParams.set('end_date', request.date);
  url.searchParams.set('timezone', 'auto');
  let response: Response;
  try { response = await fetch(url); } catch { throw new OpenMeteoError('Les prévisions sont momentanément indisponibles.'); }
  if (!response.ok) throw new OpenMeteoError('Le service météorologique a refusé la demande.');
  const payload: unknown = await response.json();
  const locations = Array.isArray(payload) ? payload : [payload];
  return locations.map((location: unknown, index: number) => {
    const data = location as OpenMeteoLocation;
    if (typeof data.latitude !== 'number' || typeof data.longitude !== 'number' || !data.hourly
      || !Array.isArray(data.hourly.time) || !Array.isArray(data.hourly.wind_speed_10m)
      || !Array.isArray(data.hourly.wind_direction_10m))
      throw new OpenMeteoError('Réponse météorologique incomplète.');
    const pointIndex = typeof data.location_id === 'number' ? data.location_id : index;
    const point = request.points[pointIndex] ?? request.points[index];
    const hourly = data.hourly.time.map((time, hourlyIndex) => ({
      time,
      windSpeedKmh: data.hourly?.wind_speed_10m?.[hourlyIndex] ?? Number.NaN,
      windDirectionDegrees: data.hourly?.wind_direction_10m?.[hourlyIndex] ?? Number.NaN,
    })).filter((item) =>
      item.time.startsWith(request.date) && Number.isFinite(item.windSpeedKmh)
      && item.windSpeedKmh >= 0 && Number.isFinite(item.windDirectionDegrees)
      && item.windDirectionDegrees >= 0 && item.windDirectionDegrees <= 360);
    return { point, hourly };
  });
}
