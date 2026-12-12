import type { GpxLoop } from '../../domain/types';
import { GpxImport } from '../import/GpxImport';
import { GpxLibrary } from './GpxLibrary';

interface HomePageProps {
  onFile: (file: File) => void;
  onBundled: (file: string) => void;
  onSaved: (loop: GpxLoop) => void;
}

export function HomePage({ onFile, onBundled, onSaved }: HomePageProps) {
  return (
    <>
      <section className="hero">
        <h1>Roulez avec le vent dans le dos</h1>
        <p>Choisissez un parcours : on trouve le meilleur créneau pour partir, selon le vent et la météo.</p>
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
