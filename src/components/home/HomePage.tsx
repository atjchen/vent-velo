import type { GpxLoop } from '../../domain/types';
import type { BundledGpx } from '../../services/gpx/library';
import { GpxImport } from '../import/GpxImport';
import { GpxLibrary } from './GpxLibrary';

interface HomePageProps {
  onFile: (file: File) => void;
  onBundled: (entry: BundledGpx) => void;
  onSaved: (loop: GpxLoop) => void;
  onCompare: () => void;
}

export function HomePage({ onFile, onBundled, onSaved, onCompare }: HomePageProps) {
  return (
    <>
      <section className="hero">
        <h1>Roulez avec le vent dans le dos</h1>
        <p>Choisissez un parcours : on trouve le meilleur créneau pour partir, selon le vent et la météo.</p>
        <button type="button" className="button light" onClick={onCompare}>Quel parcours aujourd’hui ?</button>
      </section>
      <div className="home-grid">
        <section className="card" aria-labelledby="import-title">
          <h2 id="import-title">Nouveau parcours</h2>
          <GpxImport onFile={onFile} />
        </section>
        <section className="card" aria-labelledby="library-title">
          <h2 id="library-title">Mes parcours</h2>
          <GpxLibrary onBundled={onBundled} onSaved={onSaved} />
        </section>
      </div>
    </>
  );
}
