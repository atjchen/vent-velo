// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GpxImport } from '../../src/components/import/GpxImport';
import { DateSelector } from '../../src/components/import/DateSelector';

describe('import controls', () => {
  it('emits a selected GPX file', () => {
    const onFile = vi.fn();
    render(<GpxImport onFile={onFile} />);
    const input = screen.getByLabelText('Importer une boucle GPX');
    const file = new File(['<gpx/>'], 'boucle.gpx', { type: 'application/gpx+xml' });
    fireEvent.change(input, { target: { files: [file] } });
    expect(onFile).toHaveBeenCalledWith(file);
  });

  it('emits date changes', () => {
    const onChange = vi.fn();
    render(<DateSelector value="2026-12-11" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Jour de sortie'), { target: { value: '2026-12-12' } });
    expect(onChange).toHaveBeenCalledWith('2026-12-12');
  });
});
