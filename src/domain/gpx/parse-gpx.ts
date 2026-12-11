import type { GeoPoint, GpxLoop } from '../types';
import { getLoopDistance, haversineDistanceMeters, validateGeoPoint } from '../route/geometry';
export class GpxParseError extends Error {
  constructor(message: string) { super(message); this.name = 'GpxParseError'; }
}
export function parseGpxText(xml: string): GpxLoop {
  const document = new DOMParser().parseFromString(xml, 'application/xml');
  if (document.querySelector('parsererror') || document.documentElement.nodeName.toLowerCase() !== 'gpx')
    throw new GpxParseError('Le fichier GPX est illisible ou utilise un format incompatible.');
  const points: GeoPoint[] = [];
  for (const element of Array.from(document.querySelectorAll('trkpt, rtept'))) {
    const point = { latitude: Number(element.getAttribute('lat')), longitude: Number(element.getAttribute('lon')) };
    if (validateGeoPoint(point)) points.push(point);
  }
  if (points.length < 3)
    throw new GpxParseError('La trace contient moins de 3 points géographiques utilisables.');
  const closed = haversineDistanceMeters(points[0], points[points.length - 1]) <= 250;
  if (!closed)
    throw new GpxParseError('Cette trace est ouverte. Importez une boucle dont le départ rejoint l’arrivée.');
  const name = document.querySelector('trk > name, rte > name, metadata > name')?.textContent?.trim() || 'Boucle importée';
  return { name, points, closed, distanceMeters: getLoopDistance(points) };
}
