export async function readGpxFile(file: File): Promise<string> {
  if (!file.name.toLowerCase().endsWith('.gpx'))
    throw new Error('Sélectionnez un fichier GPX avec l’extension .gpx.');
  return file.text();
}
