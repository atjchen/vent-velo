import { describe, expect, it } from 'vitest';
import { haversineDistanceMeters, normalizeDegrees, validateGeoPoint } from '../../src/domain/route/geometry';

describe('route geometry', () => {
  it('normalizes angles across the 360-degree boundary', () => {
    expect(normalizeDegrees(-1)).toBe(359);
    expect(normalizeDegrees(361)).toBe(1);
  });
  it('rejects out-of-range geographic coordinates', () => {
    expect(validateGeoPoint({ latitude: 91, longitude: 2 })).toBe(false);
    expect(validateGeoPoint({ latitude: 48, longitude: -181 })).toBe(false);
  });
  it('calculates a positive finite distance', () => {
    const distance = haversineDistanceMeters(
      { latitude: 48.8566, longitude: 2.3522 },
      { latitude: 48.8666, longitude: 2.3622 },
    );
    expect(distance).toBeGreaterThan(0);
  });
});
