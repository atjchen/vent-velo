import { useEffect, useMemo, useState } from 'react';
import type { GpxLoop, RouteSegment, UserSettings } from '../../domain/types';
import { sampleRouteSegments } from '../../domain/route/geometry';
import { bestDaySlot, compareRoutes, type RouteOutcome } from '../../domain/route-comparison';
import { rankRecommendations } from '../../domain/wind/rank-recommendations';
import { buildSlots } from '../../domain/wind/slot-verdict';
import { loadAllRoutes, type RouteEntry } from '../../services/gpx/library';
import { fetchStartWeather } from '../../services/open-meteo/fetch-start-weather';
import type { StartForecast } from '../../services/open-meteo/types';
import { fetchWindRecord, type WindRecord } from '../../services/route-wind';
import { DayPicker } from '../results/DayPicker';
import { SlotBody } from '../results/SlotBody';

interface RouteAnalysis { entry: RouteEntry; segments: readonly RouteSegment[]; record?: WindRecord; forecast?: StartForecast | 'unavailable' }

interface ComparePageProps {
  initialDate: string;
  settings: UserSettings;
  onOpen: (loop: GpxLoop, date: string, slotKey?: string) => void;
  onBack: () => void;
}

export function ComparePage({ initialDate, settings, onOpen, onBack }: ComparePageProps) {
  const [date, setDate] = useState(initialDate);
  const [routes, setRoutes] = useState<readonly RouteEntry[]>();
  const [analysis, setAnalysis] = useState<{ date: string; items: readonly RouteAnalysis[] }>();

  useEffect(() => {
    let cancelled = false;
    void loadAllRoutes().then((entries) => { if (!cancelled) setRoutes(entries); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!routes) return;
    let cancelled = false;
    void Promise.all(routes.map(async (entry): Promise<RouteAnalysis> => {
      const segments = sampleRouteSegments(entry.loop.points);
      try {
        const [record, forecast] = await Promise.all([
          fetchWindRecord(segments, date),
          fetchStartWeather({ point: entry.loop.points[0], date }).catch(() => 'unavailable' as const),
        ]);
        return { entry, segments, record, forecast };
      } catch { return { entry, segments }; }
    })).then((items) => { if (!cancelled) setAnalysis({ date, items }); });
    return () => { cancelled = true; };
  }, [routes, date]);

  const current = analysis?.date === date ? analysis : undefined;
  const outcomes = useMemo(() => {
    if (!current) return [];
    return compareRoutes(current.items.map((item): RouteOutcome => {
      if (!item.record) return { id: item.entry.id, loop: item.entry.loop, unavailable: true };
      const recommendations = rankRecommendations({ segments: item.segments, forecasts: item.record, preference: settings.windPreference });
      const slots = buildSlots(recommendations, item.forecast, settings.gustLimitKmh);
      const sun = item.forecast && item.forecast !== 'unavailable' ? item.forecast.sun : undefined;
      return { id: item.entry.id, loop: item.entry.loop, best: bestDaySlot(slots, sun) };
    }));
  }, [current, settings]);

  return (
    <>
      <div className="results-head">
        <button type="button" className="button ghost" onClick={onBack}>← Accueil</button>
        <h1>Quel parcours choisir ?</h1>
        <p>Le meilleur départ de jour de chaque parcours, du plus favorable au moins favorable.</p>
      </div>
      <section className="card filters" aria-label="Jour">
        <DayPicker value={date} onChange={setDate} />
      </section>
      {(!routes || !current) && <p className="empty" role="status">Analyse des parcours…</p>}
      {routes?.length === 0 && <p className="empty">Aucun parcours à comparer.</p>}
      <ol className="compare-list">
        {outcomes.map((outcome, index) => (
          <li key={outcome.id}>
            <button
              type="button"
              className={`slot route-result ${outcome.best?.verdict ?? 'none'}`}
              onClick={() => onOpen(outcome.loop, date, outcome.best?.key)}
            >
              <span className="route-result-head">
                <span className="rank" aria-label={`Rang ${index + 1}`}>{index + 1}</span>
                <strong>{outcome.loop.name}</strong>
                <span className="route-meta">{(outcome.loop.distanceMeters / 1000).toFixed(1)} km</span>
              </span>
              {outcome.best
                ? <SlotBody slot={outcome.best} windPreference={settings.windPreference} />
                : <span className="slot-reasons">{outcome.unavailable ? 'Prévisions indisponibles pour ce parcours.' : 'Aucun créneau de jour exploitable.'}</span>}
            </button>
          </li>
        ))}
      </ol>
    </>
  );
}
