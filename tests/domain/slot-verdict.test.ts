import { describe, expect, it } from 'vitest';
import { buildSlots, judgeSlot } from '../../src/domain/wind/slot-verdict';
import { nextDays } from '../../src/domain/dates';
import type { DepartureRecommendation } from '../../src/domain/types';

const sun = { sky: 'sun', temperatureC: 12, windSpeedKmh: 15, gustsKmh: 25 } as const;

describe('judgeSlot', () => {
  it('juge idéal ou correct selon la confiance quand rien ne gêne', () => {
    expect(judgeSlot('high', sun).verdict).toBe('ideal');
    expect(judgeSlot('medium', sun).verdict).toBe('ok');
    expect(judgeSlot('high', undefined).verdict).toBe('ideal');
  });

  it('déconseille pluie, rafales à 50 km/h et vent peu favorable, avec la raison', () => {
    expect(judgeSlot('high', { ...sun, sky: 'rain' })).toEqual({ verdict: 'discouraged', reasons: ['Pluie'] });
    expect(judgeSlot('high', { ...sun, gustsKmh: 50 }).reasons).toEqual(['Rafales 50 km/h']);
    expect(judgeSlot('high', { ...sun, gustsKmh: 49 }).verdict).toBe('ideal');
    expect(judgeSlot('low', sun).reasons).toEqual(['Vent peu favorable']);
  });

  it('cumule les raisons', () => {
    expect(judgeSlot('low', { ...sun, sky: 'rain' }).reasons).toEqual(['Pluie', 'Vent peu favorable']);
  });
});

describe('buildSlots', () => {
  const recommendation: DepartureRecommendation = {
    direction: 'forward', departureHour: '2026-12-12T08:00', score: 9, outwardHeadwindScore: 5,
    returnTailwindScore: 4, segments: [], confidence: 'high',
  };
  const hours = [{ time: '2026-12-12T08:00', temperatureC: 9, weatherCode: 61 }];

  it('associe la météo de l’heure et déconseille la pluie', () => {
    const [slot] = buildSlots([recommendation], hours);
    expect(slot.verdict).toBe('discouraged');
    expect(slot.key).toBe('forward-2026-12-12T08:00');
  });

  it('garde la météo indéterminée ou indisponible sans bloquer le créneau', () => {
    expect(buildSlots([recommendation], undefined)[0].weather).toBeUndefined();
    expect(buildSlots([recommendation], 'unavailable')[0].weather).toBe('unavailable');
    expect(buildSlots([recommendation], [])[0].weather).toBe('unavailable');
  });
});

describe('nextDays', () => {
  it('commence par aujourd’hui en date locale', () => {
    const days = nextDays(3, new Date(2026, 11, 12, 23, 30));
    expect(days.map((day) => day.iso)).toEqual(['2026-12-12', '2026-12-13', '2026-12-14']);
    expect(days[0].weekday).toBe('Auj.');
    expect(days[1].weekday).toBe('Dem.');
  });
});
