import type { StartForecast, StartWeatherHour } from './types';
import { OpenMeteoError } from './types';

interface StartWeatherRequest { point: { latitude: number; longitude: number }; date: string }
interface StartWeatherPayload {
  hourly?: Record<string, unknown>;
  daily?: { sunrise?: unknown; sunset?: unknown };
}

const nonNegative = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : undefined;
const finite = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) ? value : undefined;
const valueAt = (values: unknown, index: number): unknown => Array.isArray(values) ? values[index] as unknown : undefined;
const firstString = (values: unknown, date: string): string | undefined => {
  const value = valueAt(values, 0);
  return typeof value === 'string' && value.startsWith(date) ? value : undefined;
};

export async function fetchStartWeather(request: StartWeatherRequest): Promise<StartForecast> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(request.point.latitude));
  url.searchParams.set('longitude', String(request.point.longitude));
  url.searchParams.set('hourly', 'temperature_2m,weather_code,wind_speed_10m,wind_gusts_10m,apparent_temperature,precipitation_probability,precipitation');
  url.searchParams.set('daily', 'sunrise,sunset');
  url.searchParams.set('start_date', request.date);
  url.searchParams.set('end_date', request.date);
  url.searchParams.set('timezone', 'auto');
  let response: Response;
  try { response = await fetch(url); } catch { throw new OpenMeteoError('Les prévisions sont momentanément indisponibles.'); }
  if (!response.ok) throw new OpenMeteoError('Le service météorologique a refusé la demande.');
  const { hourly, daily } = (await response.json()) as StartWeatherPayload;
  const { time, temperature_2m: temperatures, weather_code: codes, wind_speed_10m: speeds, wind_gusts_10m: gusts } = hourly ?? {};
  if (!Array.isArray(time) || !Array.isArray(temperatures) || !Array.isArray(codes)
    || !Array.isArray(speeds) || !Array.isArray(gusts)
    || [temperatures, codes, speeds, gusts].some((values) => values.length !== time.length))
    throw new OpenMeteoError('Réponse météorologique incomplète.');
  const hours: StartWeatherHour[] = [];
  time.forEach((hourTime: unknown, index) => {
    const temperatureC: unknown = temperatures[index];
    const weatherCode: unknown = codes[index];
    if (typeof hourTime === 'string' && hourTime.startsWith(request.date)
      && typeof temperatureC === 'number' && Number.isFinite(temperatureC)
      && typeof weatherCode === 'number' && Number.isInteger(weatherCode))
      hours.push({
        time: hourTime, temperatureC, weatherCode,
        windSpeedKmh: nonNegative(speeds[index]), gustsKmh: nonNegative(gusts[index]),
        // Champs facultatifs : leur absence n'invalide pas l'heure
        apparentC: finite(valueAt(hourly?.apparent_temperature, index)),
        rainProbability: nonNegative(valueAt(hourly?.precipitation_probability, index)),
        rainMm: nonNegative(valueAt(hourly?.precipitation, index)),
      });
  });
  return { hours, sun: { sunrise: firstString(daily?.sunrise, request.date), sunset: firstString(daily?.sunset, request.date) } };
}
