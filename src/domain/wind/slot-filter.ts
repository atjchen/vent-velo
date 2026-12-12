import type { Slot } from '../types';

export type SlotOrder = 'conditions' | 'time';

export const NIGHT_START_HOUR = 20;
export const NIGHT_END_HOUR = 8;

// L'heure est lue dans la chaîne locale d'Open-Meteo (AAAA-MM-JJTHH:MM), sans passer par le fuseau du navigateur
export function isNightSlot(departureHour: string): boolean {
  const hour = Number(departureHour.slice(11, 13));
  return hour >= NIGHT_START_HOUR || hour < NIGHT_END_HOUR;
}

export function filterSlots(
  slots: readonly Slot[],
  options: { hideDiscouraged: boolean; showNight: boolean; showReverse: boolean },
): Slot[] {
  return slots.filter((slot) =>
    (options.showNight || !isNightSlot(slot.recommendation.departureHour))
    && (options.showReverse || slot.recommendation.direction === 'forward')
    && (!options.hideDiscouraged || slot.verdict !== 'discouraged'));
}

const verdictRank = { ideal: 0, ok: 1, discouraged: 2 } as const;

// 'conditions' : verdict d'abord (idéal, correct, déconseillé), puis meilleur score ; le tri est stable
export function sortSlots(slots: readonly Slot[], order: SlotOrder): Slot[] {
  return [...slots].sort(order === 'time'
    ? (a, b) => a.recommendation.departureHour.localeCompare(b.recommendation.departureHour)
    : (a, b) => verdictRank[a.verdict] - verdictRank[b.verdict] || b.recommendation.score - a.recommendation.score);
}
