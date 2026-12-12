import { useEffect, useMemo, useState } from 'react';
import './App.css';
import type { DepartureRecommendation, GpxLoop, WindSample } from './domain/types';
import { GpxParseError, parseGpxText } from './domain/gpx/parse-gpx';
import { sampleRouteSegments } from './domain/route/geometry';
import { rankRecommendations } from './domain/wind/rank-recommendations';
import { readGpxFile } from './services/gpx/import-gpx';
import { fetchRouteWindForecast } from './services/open-meteo/fetch-route-wind';
import { GpxImport } from './components/import/GpxImport';
import { DateSelector } from './components/import/DateSelector';
import { RouteMap } from './components/map/RouteMap';
import { RecommendationPanel } from './components/recommendation/RecommendationPanel';
import { Feedback } from './components/Feedback';

const today = new Date().toISOString().slice(0, 10);

function App() {
  const [loop, setLoop] = useState<GpxLoop>();
  const [fileName, setFileName] = useState('');
  const [selectedDate, setSelectedDate] = useState(today);
  const [recommendations, setRecommendations] = useState<readonly DepartureRecommendation[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const segments = useMemo(() => loop ? sampleRouteSegments(loop.points) : [], [loop]);

  async function handleFile(file: File) {
    setMessage('');
    setLoading(true);
    try {
      const text = await readGpxFile(file);
      const parsed = parseGpxText(text);
      setLoop(parsed);
      setFileName(file.name);
      setRecommendations([]);
    } catch (error) {
      setLoop(undefined);
      setRecommendations([]);
      setMessage(error instanceof GpxParseError || error instanceof Error ? error.message : 'Impossible de lire ce fichier.');
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!loop) return;
    let cancelled = false;
    const points = segments.map((segment) => ({
      latitude: (segment.start.latitude + segment.end.latitude) / 2,
      longitude: (segment.start.longitude + segment.end.longitude) / 2,
    }));
    fetchRouteWindForecast({ points, date: selectedDate }).then((forecasts) => {
      if (cancelled) return;
      const forecastRecord: Record<string, readonly WindSample[]> = {};
      forecasts.forEach((forecast, index) => {
        forecastRecord[String(index)] = forecast.hourly.map((hour) => ({
          point: forecast.point,
          hour: hour.time,
          windSpeedKmh: hour.windSpeedKmh,
          windDirectionDegrees: hour.windDirectionDegrees,
        }));
      });
      const ranked = rankRecommendations({ segments, forecasts: forecastRecord });
      setRecommendations(ranked);
      setSelectedIndex(0);
      if (ranked.length === 0) setMessage('Aucune prévision horaire exploitable pour cette journée.');
    }).catch((error: unknown) => {
      if (!cancelled) setMessage(error instanceof Error ? error.message : 'Prévisions indisponibles.');
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, [loop, selectedDate, segments]);

  const selected = recommendations[selectedIndex];
  const relativeWinds = useMemo(
    () => selected?.direction === 'reverse' ? [...selected.segments].reverse() : selected?.segments,
    [selected],
  );
  return (
    <main className="app-shell">
      <header>
        <p className="eyebrow">Vent-Velo</p>
        <h1>Planifiez votre boucle selon le vent</h1>
      </header>
      <section className="controls" aria-label="Paramètres de sortie">
        <GpxImport onFile={handleFile} fileName={fileName} />
        <DateSelector
          value={selectedDate}
          onChange={(date) => {
            setLoading(true);
            setMessage('');
            setRecommendations([]);
            setSelectedIndex(0);
            setSelectedDate(date);
          }}
        />
      </section>
      <Feedback message={message} loading={loading} />
      {loop && (
        <div className="result-layout">
          <RecommendationPanel recommendations={recommendations} selectedIndex={selectedIndex} onSelect={setSelectedIndex} />
          <RouteMap
            loop={loop}
            segments={segments}
            relativeWinds={relativeWinds}
            reversed={selected?.direction === 'reverse'}
          />
        </div>
      )}
    </main>
  );
}
export default App;
