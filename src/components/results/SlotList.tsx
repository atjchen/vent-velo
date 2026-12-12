import type { Slot } from '../../domain/types';
import type { WindPreference } from '../../domain/types';
import { SlotBody } from './SlotBody';


interface SlotListProps {
  slots: readonly Slot[];
  activeKey?: string;
  onSelect: (key: string) => void;
  hiddenCount: number;
  onShowAll: () => void;
  loading: boolean;
  windPreference?: WindPreference;
}

export function SlotList({ slots, activeKey, onSelect, hiddenCount, onShowAll, loading, windPreference = 'headwind-first' }: SlotListProps) {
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
          return (
            <li key={slot.key}>
              <button
                type="button"
                className={`slot ${slot.verdict}`}
                aria-pressed={slot.key === activeKey}
                onClick={() => onSelect(slot.key)}
              >
                <SlotBody slot={slot} windPreference={windPreference} />
              </button>
            </li>
          );
        })}
      </ul>
      {hiddenCount > 0 && <p className="hidden-note">{hiddenCount} créneau{hiddenCount > 1 ? 'x' : ''} masqué{hiddenCount > 1 ? 's' : ''} par les filtres.</p>}
    </div>
  );
}
