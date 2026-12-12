import type { StartWeatherHour } from './types';
import { OpenMeteoError } from './types';

interface StartWeatherRequest { point: { latitude: number; longitude: number }; date: string }
interface StartWeatherPayload {
  hourly?: { time?: unknown; temperature_2m?: unknown; weather_code?: unknown };
}

export async function fetchStartWeather(request: StartWeatherRequest): Promise<readonly StartWeatherHour[]> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(request.point.latitude));
  url.searchParams.set('longitude', String(request.point.longitude));
  url.searchParams.set('hourly', 'temperature_2m,weather_code');
  url.searchParams.set('start_date', request.date);
  url.searchParams.set('end_date', request.date);
  url.searchParams.set('timezone', 'auto');
  let response: Response;
  try { response = await fetch(url); } catch { throw new OpenMeteoError('Les prévisions sont momentanément indisponibles.'); }
  if (!response.ok) throw new OpenMeteoError('Le service météorologique a refusé la demande.');
  const { hourly } = (await response.json()) as StartWeatherPayload;
  const { time, temperature_2m: temperatures, weather_code: codes } = hourly ?? {};
  if (!Array.isArray(time) || !Array.isArray(temperatures) || !Array.isArray(codes)
    || temperatures.length !== time.length || codes.length !== time.length)
    throw new OpenMeteoError('Réponse météorologique incomplète.');
  const hours: StartWeatherHour[] = [];
  time.forEach((hourTime: unknown, index) => {
    const temperatureC: unknown = temperatures[index];
    const weatherCode: unknown = codes[index];
    if (typeof hourTime === 'string' && hourTime.startsWith(request.date)
      && typeof temperatureC === 'number' && Number.isFinite(temperatureC)
      && typeof weatherCode === 'number' && Number.isInteger(weatherCode))
      hours.push({ time: hourTime, temperatureC, weatherCode });
  });
  return hours;
}
