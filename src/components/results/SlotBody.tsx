import type { Slot, SlotVerdict, WindPreference } from '../../domain/types';
import { skyStyles } from '../map/skyStyles';
import { formatApparent, formatKmh, formatRain } from '../format';

const verdictLabels: Record<SlotVerdict, string> = { ideal: 'Idéal', ok: 'Correct', discouraged: 'Déconseillé' };
const hourLabel = (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

export function SlotBody({ slot, windPreference = 'headwind-first' }: { slot: Slot; windPreference?: WindPreference }) {
  const { recommendation, weather } = slot;
  const known = weather && weather !== 'unavailable' ? weather : undefined;
  return (
    <>
      <span className="slot-top">
        <strong className="slot-hour">{hourLabel(recommendation.departureHour)}</strong>
        <span className="slot-direction">{recommendation.direction === 'forward' ? 'Sens normal' : 'Sens inverse'}</span>
        <span className={`badge ${slot.verdict}`}>{verdictLabels[slot.verdict]}</span>
      </span>
      <span className="slot-meta">
        {known
          ? <span><span aria-hidden="true">{skyStyles[known.sky].icon}</span> {skyStyles[known.sky].label} · {Math.round(known.temperatureC)} °C{formatApparent(known) && ` (${formatApparent(known)})`}</span>
          : <span>{weather === 'unavailable' ? 'Météo indisponible' : 'Météo…'}</span>}
        {known && <span>Vent {formatKmh(known.windSpeedKmh)} · rafales {formatKmh(known.gustsKmh)}</span>}
        {known && formatRain(known) && <span>{formatRain(known)}</span>}
      </span>
      {slot.reasons.length > 0 && <span className="slot-reasons">{slot.reasons.join(' · ')}</span>}
      {slot.verdict === 'ideal' && (
        <span className="slot-note">
          {windPreference === 'headwind-first' ? 'Vent de face au début, de dos au retour' : 'Vent de dos au début, de face au retour'}
        </span>
      )}
    </>
  );
}
