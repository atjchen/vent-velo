import { describe, expect, it } from 'vitest';
import { calculateRelativeWind } from '../../src/domain/wind/calculate-wind';
import { getWindCategory } from '../../src/domain/wind/categories';

describe('relative wind', () => {
  it('identifies a tailwind, headwind and crosswind', () => {
    expect(getWindCategory(10)).toBe('tailwind');
    expect(getWindCategory(-10)).toBe('headwind');
    expect(getWindCategory(0)).toBe('crosswind');
  });

  it('computes tailwind from the meteorological origin direction', () => {
    const segment = {
      start: { latitude: 48, longitude: 2 },
      end: { latitude: 48.01, longitude: 2 },
      bearingDegrees: 0,
      distanceMeters: 1000,
      phase: 'outward' as const,
    };
    const northToSouth = {
      point: { latitude: 48, longitude: 2 },
      hour: '2026-12-11T08:00',
      windSpeedKmh: 20,
      windDirectionDegrees: 180,
    };
    expect(calculateRelativeWind(segment, northToSouth).category).toBe('tailwind');
  });
});
