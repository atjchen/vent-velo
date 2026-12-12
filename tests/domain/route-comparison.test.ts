import { describe, expect, it } from 'vitest';
import { bestDaySlot, compareRoutes, type RouteOutcome } from '../../src/domain/route-comparison';
import type { GpxLoop, Slot } from '../../src/domain/types';

const slot = (hour: string, verdict: Slot['verdict'], score: number, direction: 'forward' | 'reverse' = 'forward'): Slot => ({
  key: `${direction}-${hour}`,
  recommendation: {
    direction, departureHour: `2026-12-12T${hour}`, score, outwardScore: 1, returnScore: 1, segments: [], confidence: 'high',
  },
  verdict,
  reasons: [],
});
const loop = (name: string): GpxLoop => ({ name, points: [], closed: true, distanceMeters: 1000 });
const outcome = (name: string, best?: Slot): RouteOutcome => ({ id: name, loop: loop(name), best });

describe('bestDaySlot', () => {
  const sun = { sunrise: '2026-12-12T08:42', sunset: '2026-12-12T17:15' };

  it('ignore la nuit, garde les deux sens et préfère idéal puis score', () => {
    const slots = [slot('03:00', 'ideal', 99), slot('10:00', 'ok', 20), slot('11:00', 'ideal', 5, 'reverse'), slot('12:00', 'ideal', 8)];
    expect(bestDaySlot(slots, sun)?.key).toBe('forward-12:00');
  });

  it('retourne undefined quand il n’y a que des créneaux de nuit', () => {
    expect(bestDaySlot([slot('22:00', 'ideal', 9)], sun)).toBeUndefined();
  });
});

describe('compareRoutes', () => {
  it('classe par verdict puis score, parcours sans créneau en dernier', () => {
    const ranked = compareRoutes([
      outcome('vide'),
      outcome('pluie', slot('10:00', 'discouraged', 50)),
      outcome('correct', slot('10:00', 'ok', 30)),
      outcome('idéal faible', slot('10:00', 'ideal', 4)),
      outcome('idéal fort', slot('10:00', 'ideal', 9)),
    ]);
    expect(ranked.map((item) => item.id)).toEqual(['idéal fort', 'idéal faible', 'correct', 'pluie', 'vide']);
  });
});
