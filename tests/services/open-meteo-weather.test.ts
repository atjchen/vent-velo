import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchStartWeather } from '../../src/services/open-meteo/fetch-start-weather';
import { OpenMeteoError } from '../../src/services/open-meteo/types';

afterEach(() => vi.restoreAllMocks());
const request = { point: { latitude: 47.18, longitude: -1.43 }, date: '2026-12-12' };
const reply = (body: unknown, status = 200) =>
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })));

describe('fetchStartWeather', () => {
  it('mappe température et code, et ignore les autres jours', async () => {
    reply({ hourly: { time: ['2026-12-12T08:00', '2026-12-13T08:00'], temperature_2m: [5.5, 7], weather_code: [3, 0] } });
    expect(await fetchStartWeather(request)).toEqual([{ time: '2026-12-12T08:00', temperatureC: 5.5, weatherCode: 3 }]);
  });

  it('rejette des tableaux de longueurs différentes', async () => {
    reply({ hourly: { time: ['2026-12-12T08:00'], temperature_2m: [5], weather_code: [] } });
    await expect(fetchStartWeather(request)).rejects.toBeInstanceOf(OpenMeteoError);
  });

  it('transforme une erreur HTTP en erreur typée', async () => {
    reply({}, 503);
    await expect(fetchStartWeather(request)).rejects.toBeInstanceOf(OpenMeteoError);
  });
});
