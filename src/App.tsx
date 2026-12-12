import { useEffect, useMemo, useState } from 'react';
import './App.css';
import type { DepartureRecommendation, GpxLoop, WindSample } from './domain/types';
import { toLocalIsoDate } from './domain/dates';
import { GpxParseError, parseGpxText } from './domain/gpx/parse-gpx';
import { sampleRouteSegments } from './domain/route/geometry';
import { rankRecommendations } from './domain/wind/rank-recommendations';
import { readGpxFile } from './services/gpx/import-gpx';
import { fetchBundledText, saveLoop } from './services/gpx/library';
import { fetchRouteWindForecast } from './services/open-meteo/fetch-route-wind';
import { fetchStartWeather } from './services/open-meteo/fetch-start-weather';
import type { StartWeatherHour } from './services/open-meteo/types';
import { HomePage } from './components/home/HomePage';
import { ResultsPage } from './components/results/ResultsPage';
import { Feedback } from './components/Feedback';
import { OfflineBanner } from './components/OfflineBanner';

function App() {
  const [loop, setLoop] = useState<GpxLoop>();
  const [selectedDate, setSelectedDate] = useState(() => toLocalIsoDate(new Date()));
  const [recommendations, setRecommendations] = useState<readonly DepartureRecommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [startWeatherHours, setStartWeatherHours] = useState<{ loop: GpxLoop; date: string; hours: readonly StartWeatherHour[] | 'unavailable' }>();
  const segments = useMemo(() => loop ? sampleRouteSegments(loop.points) : [], [loop]);

  async function openLoop(read: () => Promise<GpxLoop>) {
    setMessage('');
    setLoading(true);
    try {
      const parsed = await read();
      setLoop(parsed);
      setRecommendations([]);
    } catch (error) {
      setLoop(undefined);
      setRecommendations([]);
      setMessage(error instanceof GpxParseError || error instanceof Error ? error.message : 'Impossible de lire ce fichier.');
      setLoading(false);
    }
  }

  const handleFile = (file: File) => openLoop(async () => {
    const parsed = parseGpxText(await readGpxFile(file));
    saveLoop(parsed);
    return parsed;
  });
  const handleBundled = (file: string) => openLoop(async () => parseGpxText(await fetchBundledText(file)));
  const handleSaved = (saved: GpxLoop) => openLoop(async () => saved);

  function goHome() {
    setLoop(undefined);
    setRecommendations([]);
    setMessage('');
    setLoading(false);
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
      if (ranked.length === 0) setMessage('Aucune prévision horaire exploitable pour cette journée.');
    }).catch((error: unknown) => {
      if (!cancelled) setMessage(error instanceof Error ? error.message : 'Prévisions indisponibles.');
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, [loop, selectedDate, segments]);

  useEffect(() => {
    if (!loop) return;
    let cancelled = false;
    const store = (hours: readonly StartWeatherHour[] | 'unavailable') => {
      if (!cancelled) setStartWeatherHours({ loop, date: selectedDate, hours });
    };
    fetchStartWeather({ point: loop.points[0], date: selectedDate }).then(store, () => store('unavailable'));
    return () => { cancelled = true; };
  }, [loop, selectedDate]);

  // Données d'un autre jour ou d'une autre boucle : encore en chargement
  const current = startWeatherHours;
  const weatherHours = current && current.loop === loop && current.date === selectedDate ? current.hours : undefined;

  return (
    <div className="app-shell">
      <header className="topbar"><span aria-hidden="true">🚴</span> Vent-Velo</header>
      <OfflineBanner />
      <main>
        {loop ? (
          <ResultsPage
            loop={loop}
            segments={segments}
            recommendations={recommendations}
            weatherHours={weatherHours}
            date={selectedDate}
            onDateChange={(date) => {
              setLoading(true);
              setMessage('');
              setRecommendations([]);
              setSelectedDate(date);
            }}
            onBack={goHome}
            loading={loading}
            message={message}
          />
        ) : (
          <>
            <HomePage onFile={handleFile} onBundled={handleBundled} onSaved={handleSaved} />
            <Feedback message={message} loading={loading} />
          </>
        )}
      </main>
    </div>
  );
}
export default App;
