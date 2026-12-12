import { describe, expect, it } from 'vitest';
import { classifyWeatherCode, pickWeatherAtHour } from '../../src/domain/weather/classify-weather';

describe('classifyWeatherCode', () => {
  it.each([[0, 'sun'], [1, 'sun'], [2, 'cloud'], [3, 'cloud'], [45, 'cloud'], [61, 'rain'], [71, 'rain'], [80, 'rain'], [95, 'rain']])(
    'classe le code %i en %s', (code, sky) => expect(classifyWeatherCode(code)).toBe(sky));

  it.each([999, 4, 50, Number.NaN, 1.5])('ignore le code invalide %s', (code) =>
    expect(classifyWeatherCode(code)).toBeUndefined());
});

describe('pickWeatherAtHour', () => {
  const hours = [
    { time: '2026-12-12T08:00', temperatureC: 4, weatherCode: 3, windSpeedKmh: 18, gustsKmh: 32 },
    { time: '2026-12-12T09:00', temperatureC: 6, weatherCode: 61 },
    { time: '2026-12-12T10:00', temperatureC: 8, weatherCode: 999 },
  ];

  it('retourne la météo de l’heure demandée et suit le changement d’heure', () => {
    expect(pickWeatherAtHour(hours, '2026-12-12T08:00')).toEqual({ temperatureC: 4, sky: 'cloud', windSpeedKmh: 18, gustsKmh: 32 });
    expect(pickWeatherAtHour(hours, '2026-12-12T09:00')).toEqual({ temperatureC: 6, sky: 'rain' });
  });

  it('retourne undefined si l’heure est absente ou le code inconnu', () => {
    expect(pickWeatherAtHour(hours, '2026-12-12T23:00')).toBeUndefined();
    expect(pickWeatherAtHour(hours, '2026-12-12T10:00')).toBeUndefined();
  });
});
