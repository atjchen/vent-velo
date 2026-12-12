// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SlotList } from '../../src/components/results/SlotList';
import type { Slot } from '../../src/domain/types';

const slot = (hour: string, overrides: Partial<Slot> = {}): Slot => ({
  key: `forward-${hour}`,
  recommendation: {
    direction: 'forward', departureHour: `2026-12-12T${hour}`, score: 9, outwardScore: 5,
    returnScore: 4, segments: [], confidence: 'high',
  },
  weather: { sky: 'sun', temperatureC: 11.6, windSpeedKmh: 18, gustsKmh: 32 },
  verdict: 'ideal',
  reasons: [],
  ...overrides,
});

describe('slot list', () => {
  it('shows weather, wind, verdict and selects a slot', () => {
    const onSelect = vi.fn();
    render(<SlotList slots={[slot('08:00'), slot('09:00', { verdict: 'discouraged', reasons: ['Pluie'] })]}
      activeKey="forward-08:00" onSelect={onSelect} hiddenCount={0} onShowAll={vi.fn()} loading={false} />);
    expect(screen.getAllByText(/12 °C/)).toHaveLength(2);
    expect(screen.getAllByText(/Vent 18 km\/h · rafales 32 km\/h/)).toHaveLength(2);
    expect(screen.getByText('Idéal')).toBeVisible();
    expect(screen.getByText('Déconseillé')).toBeVisible();
    fireEvent.click(screen.getAllByRole('button')[1]);
    expect(onSelect).toHaveBeenCalledWith('forward-09:00');
  });

  it('offers to show hidden slots when everything is discouraged', () => {
    const onShowAll = vi.fn();
    render(<SlotList slots={[]} onSelect={vi.fn()} hiddenCount={3} onShowAll={onShowAll} loading={false} />);
    fireEvent.click(screen.getByRole('button', { name: /Afficher tous les créneaux/ }));
    expect(onShowAll).toHaveBeenCalledOnce();
  });
});

describe('slot list details', () => {
  it('shows rain probability, amount and feels-like temperature', () => {
    const weather = { sky: 'cloud', temperatureC: 8, apparentC: 4.2, rainProbability: 40, rainMm: 0.6, windSpeedKmh: 10, gustsKmh: 20 } as const;
    render(<SlotList slots={[slot('09:00', { weather })]} onSelect={vi.fn()} hiddenCount={0} onShowAll={vi.fn()} loading={false} />);
    expect(screen.getByText(/ressenti 4 °C/)).toBeVisible();
    expect(screen.getByText('Pluie 40 % · 0,6 mm')).toBeVisible();
  });

  it('describes the tailwind-first preference on ideal slots', () => {
    render(<SlotList slots={[slot('09:00')]} onSelect={vi.fn()} hiddenCount={0} onShowAll={vi.fn()} loading={false} windPreference="tailwind-first" />);
    expect(screen.getByText('Vent de dos au début, de face au retour')).toBeVisible();
  });
});
