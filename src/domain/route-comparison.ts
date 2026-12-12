import type { GpxLoop, Slot, SunTimes } from './types';
import { compareByConditions, filterSlots } from './wind/slot-filter';

export interface RouteOutcome { id: string; loop: GpxLoop; best?: Slot; unavailable?: boolean }

// Meilleur départ de la journée : de jour, dans les deux sens
export function bestDaySlot(slots: readonly Slot[], sun?: SunTimes): Slot | undefined {
  return filterSlots(slots, { hideDiscouraged: false, showNight: false, showReverse: true, sun }).sort(compareByConditions)[0];
}

// Les parcours sans créneau exploitable passent en dernier ; le reste suit le même ordre que les créneaux
export function compareRoutes(outcomes: readonly RouteOutcome[]): RouteOutcome[] {
  return [...outcomes].sort((a, b) => {
    if (!a.best || !b.best) return Number(!a.best) - Number(!b.best);
    return compareByConditions(a.best, b.best);
  });
}
