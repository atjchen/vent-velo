import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchStartWeather } from '../../src/services/open-meteo/fetch-start-weather';
import { OpenMeteoError } from '../../src/services/open-meteo/types';

afterEach(() => vi.restoreAllMocks());
const request = { point: { latitude: 47.18, longitude: -1.43 }, date: '2026-12-12' };
const reply = (body: unknown, status = 200) =>
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })));

describe('fetchStartWeather', () => {
  it('mappe météo, pluie, ressenti et soleil, et ignore les autres jours', async () => {
    reply({
      hourly: {
        time: ['2026-12-12T08:00', '2026-12-13T08:00'], temperature_2m: [5.5, 7], weather_code: [3, 0],
        wind_speed_10m: [18, 10], wind_gusts_10m: [32, 20],
        apparent_temperature: [2.1, 4], precipitation_probability: [40, 0], precipitation: [0.6, 0],
      },
      daily: { sunrise: ['2026-12-12T08:23'], sunset: ['2026-12-12T17:03'] },
    });
    expect(await fetchStartWeather(request)).toEqual({
      hours: [{
        time: '2026-12-12T08:00', temperatureC: 5.5, weatherCode: 3, windSpeedKmh: 18, gustsKmh: 32,
        apparentC: 2.1, rainProbability: 40, rainMm: 0.6,
      }],
      sun: { sunrise: '2026-12-12T08:23', sunset: '2026-12-12T17:03' },
    });
  });

  it('garde l’heure quand le vent, la pluie ou le soleil manquent', async () => {
    reply({ hourly: {
      time: ['2026-12-12T08:00'], temperature_2m: [5], weather_code: [0], wind_speed_10m: [null], wind_gusts_10m: [-1],
    } });
    const { hours, sun } = await fetchStartWeather(request);
    expect(hours).toHaveLength(1);
    expect(hours[0].windSpeedKmh).toBeUndefined();
    expect(hours[0].gustsKmh).toBeUndefined();
    expect(hours[0].rainProbability).toBeUndefined();
    expect(sun).toEqual({ sunrise: undefined, sunset: undefined });
  });

  it('rejette des tableaux de longueurs différentes', async () => {
    reply({ hourly: { time: ['2026-12-12T08:00'], temperature_2m: [5], weather_code: [], wind_speed_10m: [1], wind_gusts_10m: [2] } });
    await expect(fetchStartWeather(request)).rejects.toBeInstanceOf(OpenMeteoError);
  });

  it('transforme une erreur HTTP en erreur typée', async () => {
    reply({}, 503);
    await expect(fetchStartWeather(request)).rejects.toBeInstanceOf(OpenMeteoError);
  });
});
