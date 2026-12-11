import { segmentStyles } from './segmentStyles';
export function WindLegend() {
  return (
    <div className="wind-legend" aria-label="Légende des conditions de vent">
      {Object.entries(segmentStyles).map(([category, style]) => (
        <span key={category}>
          <i style={{ backgroundColor: style.color }} aria-hidden="true" />
          {style.label}
        </span>
      ))}
    </div>
  );
}
