import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchWindRecord } from '../../src/services/route-wind';
import type { RouteSegment } from '../../src/domain/types';

afterEach(() => vi.restoreAllMocks());

const segments = (lat: number): RouteSegment[] => [{
  start: { latitude: lat, longitude: 2 }, end: { latitude: lat + 0.01, longitude: 2 },
  bearingDegrees: 0, distanceMeters: 1000, phase: 'outward',
}];
const okResponse = () => new Response(JSON.stringify({
  latitude: 1, longitude: 2, hourly: { time: ['2026-12-12T08:00'], wind_speed_10m: [10], wind_direction_10m: [90] },
}), { status: 200 });

describe('fetchWindRecord', () => {
  it('ne rappelle pas Open-Meteo pour le même parcours et le même jour', async () => {
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(okResponse()));
    vi.stubGlobal('fetch', fetchMock);
    const route = segments(10);
    await fetchWindRecord(route, '2026-12-12');
    await fetchWindRecord(route, '2026-12-12');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await fetchWindRecord(route, '2026-12-13');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('ne garde pas un échec en cache', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response('', { status: 429 }))
      .mockImplementation(() => Promise.resolve(okResponse()));
    vi.stubGlobal('fetch', fetchMock);
    const route = segments(20);
    await expect(fetchWindRecord(route, '2026-12-12')).rejects.toBeTruthy();
    await expect(fetchWindRecord(route, '2026-12-12')).resolves.toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
