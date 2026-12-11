interface DateSelectorProps {
  value: string;
  onChange: (date: string) => void;
}
const today = new Date().toISOString().slice(0, 10);

export function DateSelector({ value, onChange }: DateSelectorProps) {
  return (
    <label className="date-control">
      <span>Jour de sortie</span>
      <input
        type="date"
        value={value}
        min={today}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
