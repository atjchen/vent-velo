// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StartWeatherPanel } from '../../src/components/map/StartWeatherPanel';

describe('start weather panel', () => {
  it('shows sky, temperature, wind and gusts', () => {
    render(<StartWeatherPanel weather={{ sky: 'rain', temperatureC: 6.4, windSpeedKmh: 18, gustsKmh: 32 }} />);
    expect(screen.getByText(/Pluie, 6 °C/)).toBeVisible();
    expect(screen.getByText('Vent 18 km/h')).toBeVisible();
    expect(screen.getByText('Rafales 32 km/h')).toBeVisible();
  });

  it('flags missing values and unavailable weather', () => {
    const { rerender } = render(<StartWeatherPanel weather={{ sky: 'sun', temperatureC: 10 }} />);
    expect(screen.getByText('Vent n/d')).toBeVisible();
    rerender(<StartWeatherPanel weather="unavailable" />);
    expect(screen.getByText('Météo au départ indisponible')).toBeVisible();
  });
});
