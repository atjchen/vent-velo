import type { GpxLoop } from '../../domain/types';
import { parseGpxText } from '../../domain/gpx/parse-gpx';

export interface BundledGpx { name: string; file: string; distanceKm?: number }
export interface SavedLoop { id: string; loop: GpxLoop }

const STORAGE_KEY = 'vent-velo:loops';
const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`;

export async function listBundled(): Promise<readonly BundledGpx[]> {
  try {
    const response = await fetch(assetUrl('gpx/index.json'));
    return response.ok ? ((await response.json()) as BundledGpx[]) : [];
  } catch { return []; }
}

export async function fetchBundledText(file: string): Promise<string> {
  const response = await fetch(assetUrl(`gpx/${file}`));
  if (!response.ok) throw new Error('Ce parcours est introuvable.');
  return response.text();
}

export function listSaved(): readonly SavedLoop[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? (parsed as SavedLoop[]) : [];
  } catch { return []; }
}

function writeSaved(entries: readonly SavedLoop[]): void {
  // Quota plein ou stockage bloqué : l'import reste utilisable, il n'est simplement pas gardé
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); } catch { /* ignoré */ }
}

export function saveLoop(loop: GpxLoop): void {
  const id = `${loop.name}|${Math.round(loop.distanceMeters)}`;
  const points = loop.points.map((point) => ({
    latitude: Math.round(point.latitude * 1e5) / 1e5,
    longitude: Math.round(point.longitude * 1e5) / 1e5,
  }));
  writeSaved([{ id, loop: { ...loop, points } }, ...listSaved().filter((entry) => entry.id !== id)]);
}

export function removeSaved(id: string): void {
  writeSaved(listSaved().filter((entry) => entry.id !== id));
}

export interface RouteEntry { id: string; loop: GpxLoop }

// Parcours fournis + imports ; un import identique à un parcours fourni (même longueur à 100 m près) n'est listé qu'une fois
export async function loadAllRoutes(): Promise<readonly RouteEntry[]> {
  const bundled = await Promise.all((await listBundled()).map(async (entry): Promise<RouteEntry | undefined> => {
    try {
      const loop = parseGpxText(await fetchBundledText(entry.file));
      return { id: `bundled:${entry.file}`, loop: { ...loop, name: entry.name } };
    } catch { return undefined; }
  }));
  const routes = bundled.filter((entry): entry is RouteEntry => entry !== undefined);
  const lengthKey = (loop: GpxLoop) => Math.round(loop.distanceMeters / 100);
  const known = new Set(routes.map((entry) => lengthKey(entry.loop)));
  const saved = listSaved().filter((entry) => !known.has(lengthKey(entry.loop)));
  return [...routes, ...saved.map((entry) => ({ id: `saved:${entry.id}`, loop: entry.loop }))];
}
