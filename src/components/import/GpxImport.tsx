interface GpxImportProps {
  onFile: (file: File) => void;
  fileName?: string;
}
const SAVED_GPX = 'activity_25236642879.gpx';

export function GpxImport({ onFile, fileName }: GpxImportProps) {
  async function useSaved() {
    const response = await fetch(`${import.meta.env.BASE_URL}gpx/${SAVED_GPX}`);
    onFile(new File([await response.blob()], SAVED_GPX));
  }
  return (
    <div>
    <label className="import-control">
      <span>{fileName ? `Boucle: ${fileName}` : 'Importer une boucle GPX'}</span>
      <input
        type="file"
        accept=".gpx,application/gpx+xml"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFile(file);
        }}
      />
    </label>
    <button type="button" onClick={useSaved}>Utiliser {SAVED_GPX}</button>
    </div>
  );
}
