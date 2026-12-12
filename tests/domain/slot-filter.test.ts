import { describe, expect, it } from 'vitest';
import { filterSlots, isNightSlot, sortSlots } from '../../src/domain/wind/slot-filter';
import type { Slot } from '../../src/domain/types';

const slot = (hour: string, direction: 'forward' | 'reverse', verdict: Slot['verdict'] = 'ideal'): Slot => ({
  key: `${direction}-${hour}`,
  recommendation: {
    direction, departureHour: `2026-12-12T${hour}`, score: 1, outwardHeadwindScore: 1,
    returnTailwindScore: 0, segments: [], confidence: 'high',
  },
  verdict,
  reasons: [],
});

describe('isNightSlot', () => {
  it.each([['19:00', false], ['20:00', true], ['23:00', true], ['00:00', true], ['07:00', true], ['08:00', false]])(
    '%s → nuit : %s', (hour, night) => expect(isNightSlot(`2026-12-12T${hour}`)).toBe(night));
});

describe('filterSlots', () => {
  const slots = [slot('07:00', 'forward'), slot('09:00', 'forward', 'discouraged'), slot('21:00', 'reverse'), slot('10:00', 'reverse')];

  it('masque la nuit par défaut et les déconseillés à la demande', () => {
    expect(filterSlots(slots, { hideDiscouraged: false, showNight: false, showReverse: true }).map((s) => s.key))
      .toEqual(['forward-09:00', 'reverse-10:00']);
    expect(filterSlots(slots, { hideDiscouraged: true, showNight: false, showReverse: true }).map((s) => s.key)).toEqual(['reverse-10:00']);
  });

  it('réaffiche la nuit quand on l’active', () => {
    expect(filterSlots(slots, { hideDiscouraged: false, showNight: true, showReverse: true })).toHaveLength(4);
  });
});

describe('sens inverse', () => {
  it('masque le sens inverse tant qu’il n’est pas activé', () => {
    const slots = [slot('09:00', 'forward'), slot('09:00', 'reverse')];
    const off = filterSlots(slots, { hideDiscouraged: false, showNight: false, showReverse: false });
    expect(off.map((s) => s.recommendation.direction)).toEqual(['forward']);
    expect(filterSlots(slots, { hideDiscouraged: false, showNight: false, showReverse: true })).toHaveLength(2);
  });
});

describe('sortSlots', () => {
  const slots = [slot('11:00', 'forward'), slot('09:00', 'reverse'), slot('09:00', 'forward')];

  it('trie par heure en gardant l’ordre relatif des égalités', () => {
    expect(sortSlots(slots, 'time').map((s) => s.key)).toEqual([
      'reverse-09:00', 'forward-09:00', 'forward-11:00',
    ]);
  });

  it('trie par conditions : idéal, correct, déconseillé, puis score', () => {
    const ranked = [slot('09:00', 'forward', 'discouraged'), slot('10:00', 'forward', 'ok'), slot('11:00', 'forward', 'ideal')];
    expect(sortSlots(ranked, 'conditions').map((s) => s.recommendation.departureHour.slice(11)))
      .toEqual(['11:00', '10:00', '09:00']);
  });
});
