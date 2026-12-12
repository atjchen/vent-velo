import { useEffect, useState } from 'react';
import type { GpxLoop } from '../../domain/types';
import { listBundled, listSaved, removeSaved, type BundledGpx } from '../../services/gpx/library';

interface GpxLibraryProps {
  onBundled: (entry: BundledGpx) => void;
  onSaved: (loop: GpxLoop) => void;
}

export function GpxLibrary({ onBundled, onSaved }: GpxLibraryProps) {
  const [bundled, setBundled] = useState<readonly BundledGpx[]>([]);
  const [saved, setSaved] = useState(listSaved);
  useEffect(() => {
    let cancelled = false;
    void listBundled().then((entries) => { if (!cancelled) setBundled(entries); });
    return () => { cancelled = true; };
  }, []);

  if (bundled.length + saved.length === 0)
    return <p className="empty">Aucun parcours enregistré pour l’instant. Vos imports apparaîtront ici.</p>;
  return (
    <ul className="library">
      {bundled.map((entry) => (
        <li key={entry.file}>
          <button type="button" className="route-card" onClick={() => onBundled(entry)}>
            <span className="route-icon" aria-hidden="true">🚴</span>
            <span className="route-name">{entry.name}</span>
            {entry.distanceKm !== undefined && <span className="route-meta">{entry.distanceKm} km</span>}
          </button>
        </li>
      ))}
      {saved.map((entry) => (
        <li key={entry.id} className="saved-row">
          <button type="button" className="route-card" onClick={() => onSaved(entry.loop)}>
            <span className="route-icon" aria-hidden="true">📍</span>
            <span className="route-name">{entry.loop.name}</span>
            <span className="route-meta">{(entry.loop.distanceMeters / 1000).toFixed(1)} km · importé</span>
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label={`Supprimer ${entry.loop.name}`}
            onClick={() => { removeSaved(entry.id); setSaved(listSaved()); }}
          >✕</button>
        </li>
      ))}
    </ul>
  );
}
