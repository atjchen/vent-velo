// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WindLegend } from '../../src/components/map/WindLegend';
import { segmentStyles } from '../../src/components/map/segmentStyles';

describe('accessible wind legend', () => {
  it('shows all three route condition labels', () => {
    render(<WindLegend />);
    expect(screen.getByText('Vent de face')).toBeVisible();
    expect(screen.getByText('Vent favorable')).toBeVisible();
    expect(screen.getByText('Travers / faible')).toBeVisible();
  });

  it('uses distinct segment colors', () => {
    expect(segmentStyles.headwind.color).not.toBe(segmentStyles.tailwind.color);
    expect(segmentStyles.crosswind.color).not.toBe(segmentStyles.tailwind.color);
  });
});
