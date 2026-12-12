import type { Slot, SlotVerdict } from '../../domain/types';
import { skyStyles } from '../map/skyStyles';

const verdictLabels: Record<SlotVerdict, string> = { ideal: 'Idéal', ok: 'Correct', discouraged: 'Déconseillé' };
const kmh = (value?: number) => value === undefined ? 'n/d' : `${Math.round(value)} km/h`;
const hourLabel = (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

interface SlotListProps {
  slots: readonly Slot[];
  activeKey?: string;
  onSelect: (key: string) => void;
  hiddenCount: number;
  onShowAll: () => void;
  loading: boolean;
}

export function SlotList({ slots, activeKey, onSelect, hiddenCount, onShowAll, loading }: SlotListProps) {
  if (slots.length === 0) {
    if (loading) return <div className="slots"><p className="empty">Recherche des meilleurs créneaux…</p></div>;
    return (
      <div className="slots">
        <p className="empty">
          {hiddenCount > 0 ? 'Tous les créneaux de ce jour sont masqués par les filtres.' : 'Aucun créneau exploitable ce jour-là.'}
        </p>
        {hiddenCount > 0 && <button type="button" className="button secondary" onClick={onShowAll}>Afficher tous les créneaux</button>}
      </div>
    );
  }
  return (
    <div className="slots">
      <ul className="slot-list" aria-label="Créneaux de départ">
        {slots.map((slot) => {
          const { recommendation, weather } = slot;
          const known = weather && weather !== 'unavailable' ? weather : undefined;
          return (
            <li key={slot.key}>
              <button
                type="button"
                className={`slot ${slot.verdict}`}
                aria-pressed={slot.key === activeKey}
                onClick={() => onSelect(slot.key)}
              >
                <span className="slot-top">
                  <strong className="slot-hour">{hourLabel(recommendation.departureHour)}</strong>
                  <span className="slot-direction">{recommendation.direction === 'forward' ? 'Sens normal' : 'Sens inverse'}</span>
                  <span className={`badge ${slot.verdict}`}>{verdictLabels[slot.verdict]}</span>
                </span>
                <span className="slot-meta">
                  {known
                    ? <span><span aria-hidden="true">{skyStyles[known.sky].icon}</span> {skyStyles[known.sky].label} · {Math.round(known.temperatureC)} °C</span>
                    : <span>{weather === 'unavailable' ? 'Météo indisponible' : 'Météo…'}</span>}
                  {known && <span>Vent {kmh(known.windSpeedKmh)} · rafales {kmh(known.gustsKmh)}</span>}
                </span>
                {slot.reasons.length > 0 && <span className="slot-reasons">{slot.reasons.join(' · ')}</span>}
                {slot.verdict === 'ideal' && <span className="slot-note">Vent de face au début, de dos au retour</span>}
              </button>
            </li>
          );
        })}
      </ul>
      {hiddenCount > 0 && <p className="hidden-note">{hiddenCount} créneau{hiddenCount > 1 ? 'x' : ''} masqué{hiddenCount > 1 ? 's' : ''} par les filtres.</p>}
    </div>
  );
}
