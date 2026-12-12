import type { UserSettings } from '../domain/types';

export const DEFAULT_SETTINGS: UserSettings = { gustLimitKmh: 50, windPreference: 'headwind-first' };
export const GUST_LIMIT_RANGE = { min: 30, max: 80, step: 5 } as const;
const STORAGE_KEY = 'vent-velo:settings';

export function normalizeSettings(value: unknown): UserSettings {
  const raw = (value && typeof value === 'object' ? value : {}) as Partial<UserSettings>;
  const gust = typeof raw.gustLimitKmh === 'number' && Number.isFinite(raw.gustLimitKmh)
    ? Math.min(GUST_LIMIT_RANGE.max, Math.max(GUST_LIMIT_RANGE.min, Math.round(raw.gustLimitKmh)))
    : DEFAULT_SETTINGS.gustLimitKmh;
  const windPreference = raw.windPreference === 'tailwind-first' ? 'tailwind-first' : DEFAULT_SETTINGS.windPreference;
  return { gustLimitKmh: gust, windPreference };
}

export function loadSettings(): UserSettings {
  try { return normalizeSettings(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')); }
  catch { return DEFAULT_SETTINGS; }
}

export function saveSettings(settings: UserSettings): void {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch { /* stockage indisponible : réglage valable pour la session */ }
}
