import type { SunTimes } from '../../domain/types';
export interface ForecastRequest { points: readonly { latitude: number; longitude: number }[]; date: string }
export interface WindForecast {
  point: { latitude: number; longitude: number };
  hourly: readonly { time: string; windSpeedKmh: number; windDirectionDegrees: number }[];
}
export class OpenMeteoError extends Error {
  constructor(message: string) { super(message); this.name = 'OpenMeteoError'; }
}
export interface StartWeatherHour {
  time: string; temperatureC: number; weatherCode: number; windSpeedKmh?: number; gustsKmh?: number;
  apparentC?: number; rainProbability?: number; rainMm?: number;
}
export interface StartForecast { hours: readonly StartWeatherHour[]; sun: SunTimes }
