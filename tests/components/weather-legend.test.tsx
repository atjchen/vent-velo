// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WeatherLegend } from '../../src/components/map/WeatherLegend';

describe('weather legend', () => {
  it('shows the three sky conditions', () => {
    render(<WeatherLegend />);
    expect(screen.getByText(/Soleil/)).toBeVisible();
    expect(screen.getByText(/Nuageux/)).toBeVisible();
    expect(screen.getByText(/Pluie/)).toBeVisible();
  });
});
