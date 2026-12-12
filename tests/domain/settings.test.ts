import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, normalizeSettings } from '../../src/services/settings';

describe('normalizeSettings', () => {
  it('retombe sur les valeurs par défaut quand la donnée est invalide', () => {
    expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(normalizeSettings({ gustLimitKmh: 'x', windPreference: 'autre' })).toEqual(DEFAULT_SETTINGS);
  });

  it('borne le seuil de rafales et garde la préférence valide', () => {
    expect(normalizeSettings({ gustLimitKmh: 5 }).gustLimitKmh).toBe(30);
    expect(normalizeSettings({ gustLimitKmh: 500 }).gustLimitKmh).toBe(80);
    expect(normalizeSettings({ gustLimitKmh: 42.4, windPreference: 'tailwind-first' }))
      .toEqual({ gustLimitKmh: 42, windPreference: 'tailwind-first' });
  });
});
