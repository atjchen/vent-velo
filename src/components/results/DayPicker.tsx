import { useMemo } from 'react';
import { nextDays } from '../../domain/dates';

interface DayPickerProps { value: string; onChange: (date: string) => void }

export function DayPicker({ value, onChange }: DayPickerProps) {
  const days = useMemo(() => nextDays(7), []);
  return (
    <div className="day-picker" role="radiogroup" aria-label="Jour de sortie">
      {days.map((day) => (
        <button
          key={day.iso}
          type="button"
          role="radio"
          aria-checked={day.iso === value}
          className="day-chip"
          onClick={() => onChange(day.iso)}
        >
          <strong>{day.weekday}</strong>
          <span>{day.day}</span>
        </button>
      ))}
    </div>
  );
}
