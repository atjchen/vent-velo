// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GpxImport } from '../../src/components/import/GpxImport';
import { DayPicker } from '../../src/components/results/DayPicker';
import { toLocalIsoDate } from '../../src/domain/dates';

describe('import controls', () => {
  it('emits a selected GPX file', () => {
    const onFile = vi.fn();
    render(<GpxImport onFile={onFile} />);
    const input = screen.getByLabelText('Importer une boucle GPX');
    const file = new File(['<gpx/>'], 'boucle.gpx', { type: 'application/gpx+xml' });
    fireEvent.change(input, { target: { files: [file] } });
    expect(onFile).toHaveBeenCalledWith(file);
  });
});

describe('day picker', () => {
  it('preselects the given day and emits the chosen one', () => {
    const onChange = vi.fn();
    const today = toLocalIsoDate(new Date());
    render(<DayPicker value={today} onChange={onChange} />);
    expect(screen.getAllByRole('radio')).toHaveLength(7);
    expect(screen.getByRole('radio', { name: /Auj\./ })).toBeChecked();
    fireEvent.click(screen.getByRole('radio', { name: /Dem\./ }));
    expect(onChange).toHaveBeenCalledOnce();
    expect(onChange.mock.calls[0][0]).not.toBe(today);
  });
});
