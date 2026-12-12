import { useEffect, useMemo, useState } from 'react';
import './App.css';
import type { GpxLoop, UserSettings } from './domain/types';
import { toLocalIsoDate } from './domain/dates';
import { GpxParseError, parseGpxText } from './domain/gpx/parse-gpx';
import { sampleRouteSegments } from './domain/route/geometry';
import { rankRecommendations } from './domain/wind/rank-recommendations';
import { readGpxFile } from './services/gpx/import-gpx';
import { fetchBundledText, saveLoop, type BundledGpx } from './services/gpx/library';
import { fetchWindRecord, type WindRecord } from './services/route-wind';
import { fetchStartWeather } from './services/open-meteo/fetch-start-weather';
import type { StartForecast } from './services/open-meteo/types';
import { loadSettings, normalizeSettings, saveSettings } from './services/settings';
import { HomePage } from './components/home/HomePage';
import { ResultsPage } from './components/results/ResultsPage';
import { ComparePage } from './components/compare/ComparePage';
import { Feedback } from './components/Feedback';
import { OfflineBanner } from './components/OfflineBanner';

function App() {
  const [loop, setLoop] = useState<GpxLoop>();
  const [selectedDate, setSelectedDate] = useState(() => toLocalIsoDate(new Date()));
  const [settings, setSettings] = useState<UserSettings>(loadSettings);
  const [windForecast, setWindForecast] = useState<{ loop: GpxLoop; date: string; record: WindRecord }>();
  const [comparing, setComparing] = useState(false);
  const [focusKey, setFocusKey] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [startWeatherHours, setStartWeatherHours] = useState<{ loop: GpxLoop; date: string; forecast: StartForecast | 'unavailable' }>();
  const segments = useMemo(() => loop ? sampleRouteSegments(loop.points) : [], [loop]);

  async function openLoop(read: () => Promise<GpxLoop>, focus?: string) {
    setMessage('');
    setFocusKey(focus);
    setComparing(false);
    setLoading(true);
    try {
      const parsed = await read();
      setLoop(parsed);
      setWindForecast(undefined);
    } catch (error) {
      setLoop(undefined);
      setWindForecast(undefined);
      setMessage(error instanceof GpxParseError || error instanceof Error ? error.message : 'Impossible de lire ce fichier.');
      setLoading(false);
    }
  }

  const handleFile = (file: File) => openLoop(async () => {
    const parsed = parseGpxText(await readGpxFile(file));
    saveLoop(parsed);
    return parsed;
  });
  const handleBundled = (entry: BundledGpx) =>
    openLoop(async () => ({ ...parseGpxText(await fetchBundledText(entry.file)), name: entry.name }));
  const handleCompared = (compared: GpxLoop, date: string, slotKey?: string) => {
    setSelectedDate(date);
    return openLoop(async () => compared, slotKey);
  };
  const handleSaved = (saved: GpxLoop) => openLoop(async () => saved);

  function goHome() {
    setLoop(undefined);
    setWindForecast(undefined);
    setMessage('');
    setLoading(false);
  }

  useEffect(() => {
    if (!loop) return;
    let cancelled = false;
    fetchWindRecord(segments, selectedDate).then((forecastRecord) => {
      if (cancelled) return;
      setWindForecast({ loop, date: selectedDate, record: forecastRecord });
      if (!Object.values(forecastRecord).some((samples) => samples.length > 0))
        setMessage('Aucune prévision horaire exploitable pour cette journée.');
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
    const store = (forecast: StartForecast | 'unavailable') => {
      if (!cancelled) setStartWeatherHours({ loop, date: selectedDate, forecast });
    };
    fetchStartWeather({ point: loop.points[0], date: selectedDate }).then(store, () => store('unavailable'));
    return () => { cancelled = true; };
  }, [loop, selectedDate]);

  // Données d'un autre jour ou d'une autre boucle : encore en chargement
  const current = startWeatherHours;
  const forecast = current && current.loop === loop && current.date === selectedDate ? current.forecast : undefined;
  const windNow = windForecast && windForecast.loop === loop && windForecast.date === selectedDate ? windForecast : undefined;
  const recommendations = useMemo(
    () => windNow ? rankRecommendations({ segments, forecasts: windNow.record, preference: settings.windPreference }) : [],
    [windNow, segments, settings.windPreference],
  );

  function changeSettings(next: UserSettings) {
    const normalized = normalizeSettings(next);
    setSettings(normalized);
    saveSettings(normalized);
  }

  return (
    <div className="app-shell">
      <header className="topbar"><span aria-hidden="true">🚴</span> Vent-Velo</header>
      <OfflineBanner />
      <main>
        {comparing && !loop ? (
          <ComparePage
            initialDate={selectedDate}
            settings={settings}
            onOpen={(compared, date, slotKey) => void handleCompared(compared, date, slotKey)}
            onBack={() => setComparing(false)}
          />
        ) : loop ? (
          <ResultsPage
            loop={loop}
            segments={segments}
            recommendations={recommendations}
            forecast={forecast}
            settings={settings}
            onSettingsChange={changeSettings}
            date={selectedDate}
            onDateChange={(date) => {
              setLoading(true);
              setMessage('');
              setSelectedDate(date);
            }}
            onBack={goHome}
            loading={loading}
            message={message}
            focusKey={focusKey}
          />
        ) : (
          <>
            <HomePage onFile={handleFile} onBundled={handleBundled} onSaved={handleSaved} onCompare={() => setComparing(true)} />
            <Feedback message={message} loading={loading} />
          </>
        )}
      </main>
    </div>
  );
}
export default App;
