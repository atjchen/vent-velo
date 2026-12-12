import { useMemo, useState } from 'react';
import type { DepartureRecommendation, GpxLoop, RouteSegment } from '../../domain/types';
import type { StartWeatherHour } from '../../services/open-meteo/types';
import { buildSlots } from '../../domain/wind/slot-verdict';
import { filterSlots, sortSlots, type SlotOrder } from '../../domain/wind/slot-filter';
import { Feedback } from '../Feedback';
import { RouteMap } from '../map/RouteMap';
import { DayPicker } from './DayPicker';
import { SlotList } from './SlotList';

interface ResultsPageProps {
  loop: GpxLoop;
  segments: readonly RouteSegment[];
  recommendations: readonly DepartureRecommendation[];
  weatherHours: readonly StartWeatherHour[] | 'unavailable' | undefined;
  date: string;
  onDateChange: (date: string) => void;
  onBack: () => void;
  loading: boolean;
  message: string;
}

export function ResultsPage({
  loop, segments, recommendations, weatherHours, date, onDateChange, onBack, loading, message,
}: ResultsPageProps) {
  const [hideDiscouraged, setHideDiscouraged] = useState(false);
  const [showNight, setShowNight] = useState(false);
  const [showReverse, setShowReverse] = useState(false);
  const [order, setOrder] = useState<SlotOrder>('conditions');
  const [selectedKey, setSelectedKey] = useState<string>();
  const slots = useMemo(() => buildSlots(recommendations, weatherHours), [recommendations, weatherHours]);
  const visible = useMemo(
    () => sortSlots(filterSlots(slots, { hideDiscouraged, showNight, showReverse }), order),
    [slots, hideDiscouraged, showNight, showReverse, order],
  );
  // Une sélection masquée ou obsolète (autre jour) retombe sur le premier créneau visible
  const active = visible.find((slot) => slot.key === selectedKey) ?? visible[0];
  const relativeWinds = useMemo(() => {
    const winds = active?.recommendation.segments;
    return winds && active.recommendation.direction === 'reverse' ? [...winds].reverse() : winds;
  }, [active]);

  return (
    <>
      <div className="results-head">
        <button type="button" className="button ghost" onClick={onBack}>← Changer de parcours</button>
        <h1>{loop.name}</h1>
        <p>{(loop.distanceMeters / 1000).toFixed(1)} km</p>
      </div>
      <section className="card filters" aria-label="Filtres">
        <DayPicker value={date} onChange={onDateChange} />
        <div className="filter-row">
          <label className="switch">
            <input type="checkbox" role="switch" checked={hideDiscouraged} onChange={(event) => setHideDiscouraged(event.target.checked)} />
            <span>Masquer les horaires déconseillés</span>
          </label>
          <label className="switch">
            <input type="checkbox" role="switch" checked={showNight} onChange={(event) => setShowNight(event.target.checked)} />
            <span>Afficher les créneaux de nuit (20h–8h)</span>
          </label>
          <label className="switch">
            <input type="checkbox" role="switch" checked={showReverse} onChange={(event) => setShowReverse(event.target.checked)} />
            <span>Afficher le sens inverse</span>
          </label>
          <div className="sort" role="radiogroup" aria-label="Trier par">
            <span>Trier par</span>
            {(['conditions', 'time'] as const).map((value) => (
              <button key={value} type="button" role="radio" aria-checked={order === value} className="day-chip sort-chip" onClick={() => setOrder(value)}>
                {value === 'conditions' ? 'Conditions' : 'Heure'}
              </button>
            ))}
          </div>
        </div>
      </section>
      <Feedback message={message} loading={loading} />
      <div className="results-grid">
        <SlotList
          slots={visible}
          activeKey={active?.key}
          onSelect={setSelectedKey}
          hiddenCount={slots.length - visible.length}
          onShowAll={() => { setHideDiscouraged(false); setShowNight(true); setShowReverse(true); }}
          loading={loading}
        />
        <RouteMap
          loop={loop}
          segments={segments}
          relativeWinds={relativeWinds}
          reversed={active?.recommendation.direction === 'reverse'}
          startWeather={active?.weather}
        />
      </div>
    </>
  );
}
