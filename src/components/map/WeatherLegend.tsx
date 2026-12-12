import { skyStyles } from './skyStyles';
export function WeatherLegend() {
  return (
    <div className="weather-legend" aria-label="Légende de la météo au départ">
      {Object.entries(skyStyles).map(([sky, style]) => (
        <span key={sky}><span aria-hidden="true">{style.icon}</span> {style.label}</span>
      ))}
    </div>
  );
}
