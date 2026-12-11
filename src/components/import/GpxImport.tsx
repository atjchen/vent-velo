interface GpxImportProps {
  onFile: (file: File) => void;
  fileName?: string;
}
export function GpxImport({ onFile, fileName }: GpxImportProps) {
  return (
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
  );
}
