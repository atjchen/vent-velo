import type { UserSettings, WindPreference } from '../../domain/types';
import { GUST_LIMIT_RANGE } from '../../services/settings';

const preferences: readonly { value: WindPreference; label: string }[] = [
  { value: 'headwind-first', label: 'Face au début, dos au retour' },
  { value: 'tailwind-first', label: 'Dos au début, face au retour' },
];

interface SettingsPanelProps { settings: UserSettings; onChange: (settings: UserSettings) => void }

export function SettingsPanel({ settings, onChange }: SettingsPanelProps) {
  return (
    <details className="settings">
      <summary>Réglages</summary>
      <div className="settings-body">
        <div role="radiogroup" aria-label="Préférence de vent" className="settings-group">
          <span>Je préfère</span>
          {preferences.map((item) => (
            <button
              key={item.value}
              type="button"
              role="radio"
              aria-checked={settings.windPreference === item.value}
              className="day-chip sort-chip"
              onClick={() => onChange({ ...settings, windPreference: item.value })}
            >{item.label}</button>
          ))}
        </div>
        <label className="settings-group">
          <span>Rafales déconseillées dès <strong>{settings.gustLimitKmh} km/h</strong></span>
          <input
            type="range"
            min={GUST_LIMIT_RANGE.min}
            max={GUST_LIMIT_RANGE.max}
            step={GUST_LIMIT_RANGE.step}
            value={settings.gustLimitKmh}
            onChange={(event) => onChange({ ...settings, gustLimitKmh: Number(event.target.value) })}
          />
        </label>
      </div>
    </details>
  );
}
