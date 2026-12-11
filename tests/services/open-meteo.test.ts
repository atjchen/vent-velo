import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchRouteWindForecast } from '../../src/services/open-meteo/fetch-route-wind';

afterEach(() => vi.restoreAllMocks());

describe('Open-Meteo adapter', () => {
  it('maps hourly wind fields and selected date', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({
      latitude: 48.85,
      longitude: 2.35,
      hourly: {
        time: ['2026-12-11T08:00', '2026-12-12T08:00'],
        wind_speed_10m: [12, 14],
        wind_direction_10m: [180, 190],
      },
    }), { status: 200, headers: { 'Content-Type': 'application/json' } })));
    const result = await fetchRouteWindForecast({
      points: [{ latitude: 48.85, longitude: 2.35 }],
      date: '2026-12-11',
    });
    expect(result).toHaveLength(1);
    expect(result[0].hourly).toEqual([{
      time: '2026-12-11T08:00',
      windSpeedKmh: 12,
      windDirectionDegrees: 180,
    }]);
  });

  it('turns HTTP failures into a typed error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 503 })));
    await expect(fetchRouteWindForecast({
      points: [{ latitude: 48.85, longitude: 2.35 }],
      date: '2026-12-11',
    })).rejects.toThrow('refusé');
  });
});
