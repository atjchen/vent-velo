import type { Slot, SunTimes } from '../types';

export type SlotOrder = 'conditions' | 'time';

export const NIGHT_START_HOUR = 20;
export const NIGHT_END_HOUR = 8;

// Heures et lever/coucher sont des chaînes locales d'Open-Meteo (AAAA-MM-JJTHH:MM) : comparées telles quelles,
// sans passer par le fuseau du navigateur. Sans données de soleil, repli sur 20h–8h.
export function isNightSlot(departureHour: string, sun?: SunTimes): boolean {
  if (sun?.sunrise && sun.sunset) return departureHour < sun.sunrise || departureHour >= sun.sunset;
  const hour = Number(departureHour.slice(11, 13));
  return hour >= NIGHT_START_HOUR || hour < NIGHT_END_HOUR;
}

export function filterSlots(
  slots: readonly Slot[],
  options: { hideDiscouraged: boolean; showNight: boolean; showReverse: boolean; sun?: SunTimes },
): Slot[] {
  return slots.filter((slot) =>
    (options.showNight || !isNightSlot(slot.recommendation.departureHour, options.sun))
    && (options.showReverse || slot.recommendation.direction === 'forward')
    && (!options.hideDiscouraged || slot.verdict !== 'discouraged'));
}

const verdictRank = { ideal: 0, ok: 1, discouraged: 2 } as const;

// Verdict d'abord (idéal, correct, déconseillé), puis meilleur score
export const compareByConditions = (a: Slot, b: Slot): number =>
  verdictRank[a.verdict] - verdictRank[b.verdict] || b.recommendation.score - a.recommendation.score;

// Le tri est stable : à égalité, l'ordre reçu est conservé
export function sortSlots(slots: readonly Slot[], order: SlotOrder): Slot[] {
  return [...slots].sort(order === 'time'
    ? (a, b) => a.recommendation.departureHour.localeCompare(b.recommendation.departureHour)
    : compareByConditions);
}
