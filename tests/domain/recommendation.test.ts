import { describe, expect, it } from 'vitest';
import { rankRecommendations } from '../../src/domain/wind/rank-recommendations';
import type { RouteSegment, WindSample } from '../../src/domain/types';

function segment(index: number): RouteSegment {
  return {
    start: { latitude: 48 + index / 1000, longitude: 2 },
    end: { latitude: 48 + (index + 1) / 1000, longitude: 2 },
    bearingDegrees: 0,
    distanceMeters: 100,
    phase: index < 2 ? 'outward' : 'return',
  };
}

describe('recommendation ranking', () => {
  it('ranks the direction and hour with the strongest headwind-tailwind pattern', () => {
    const segments = [segment(0), segment(1), segment(2), segment(3)];
    const forecasts: Record<string, readonly WindSample[]> = {};
    segments.forEach((item, index) => {
      forecasts[String(index)] = [{
        point: item.start,
        hour: '2026-12-11T08:00',
        windSpeedKmh: index < 2 ? 20 : 20,
        windDirectionDegrees: index < 2 ? 0 : 180,
      }];
    });
    const result = rankRecommendations({ segments, forecasts });
    expect(result.length).toBeGreaterThan(0);
    expect(result[0].direction).toBe('forward');
    expect(result[0].confidence).not.toBe('low');
  });

  it('returns no recommendation when no shared hourly forecast is complete', () => {
    const segments = [segment(0), segment(1)];
    const result = rankRecommendations({
      segments,
      forecasts: {
        '0': [{ point: segments[0].start, hour: '2026-12-11T08:00', windSpeedKmh: 10, windDirectionDegrees: 180 }],
      },
    });
    expect(result).toHaveLength(0);
  });

  it('inverse le classement avec la préférence vent de dos au début', () => {
    const segments = [segment(0), segment(1), segment(2), segment(3)];
    const forecasts: Record<string, readonly WindSample[]> = {};
    segments.forEach((item, index) => {
      forecasts[String(index)] = [{
        point: item.start, hour: '2026-12-11T08:00', windSpeedKmh: 20, windDirectionDegrees: index < 2 ? 0 : 180,
      }];
    });
    expect(rankRecommendations({ segments, forecasts })[0].direction).toBe('forward');
    expect(rankRecommendations({ segments, forecasts, preference: 'tailwind-first' })[0].direction).toBe('reverse');
  });
});
