interface GpxImportProps {
  onFile: (file: File) => void;
}
export function GpxImport({ onFile }: GpxImportProps) {
  return (
    <div className="dropzone">
      <span className="dropzone-icon" aria-hidden="true">⬆</span>
      <span className="dropzone-title">Importer un fichier GPX</span>
      <span className="dropzone-hint">Glissez-le ici ou touchez pour parcourir</span>
      <input
        type="file"
        aria-label="Importer une boucle GPX"
        accept=".gpx,application/gpx+xml"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFile(file);
          event.target.value = '';
        }}
      />
    </div>
  );
}
