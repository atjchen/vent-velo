import type { GeoPoint, RouteSegment } from '../types';
const EARTH_RADIUS_METERS = 6_371_000;
export function toRadians(degrees: number): number { return (degrees * Math.PI) / 180; }
export function normalizeDegrees(degrees: number): number { return ((degrees % 360) + 360) % 360; }
export function haversineDistanceMeters(start: GeoPoint, end: GeoPoint): number {
  const latDelta = toRadians(end.latitude - start.latitude);
  const lonDelta = toRadians(end.longitude - start.longitude);
  const startLat = toRadians(start.latitude);
  const endLat = toRadians(end.latitude);
  const a = Math.sin(latDelta / 2) ** 2 + Math.cos(startLat) * Math.cos(endLat) * Math.sin(lonDelta / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
export function initialBearingDegrees(start: GeoPoint, end: GeoPoint): number {
  const startLat = toRadians(start.latitude);
  const endLat = toRadians(end.latitude);
  const lonDelta = toRadians(end.longitude - start.longitude);
  const y = Math.sin(lonDelta) * Math.cos(endLat);
  const x = Math.cos(startLat) * Math.sin(endLat) - Math.sin(startLat) * Math.cos(endLat) * Math.cos(lonDelta);
  return normalizeDegrees((Math.atan2(y, x) * 180) / Math.PI);
}
export function validateGeoPoint(point: GeoPoint): boolean {
  return Number.isFinite(point.latitude) && Number.isFinite(point.longitude)
    && point.latitude >= -90 && point.latitude <= 90
    && point.longitude >= -180 && point.longitude <= 180;
}
export function getLoopDistance(points: readonly GeoPoint[]): number {
  let distance = 0;
  for (let index = 1; index < points.length; index += 1)
    distance += haversineDistanceMeters(points[index - 1], points[index]);
  return distance;
}
export function sampleRouteSegments(points: readonly GeoPoint[], minimumSegments = 12): RouteSegment[] {
  if (points.length < 3) return [];
  const segmentCount = Math.min(60, Math.max(minimumSegments, points.length - 1));
  const segments: RouteSegment[] = [];
  for (let index = 0; index < segmentCount; index += 1) {
    const startIndex = Math.floor((index * (points.length - 1)) / segmentCount);
    const endIndex = Math.max(startIndex + 1, Math.min(points.length - 1, Math.ceil(((index + 1) * (points.length - 1)) / segmentCount)));
    const start = points[startIndex];
    const end = points[endIndex];
    const distanceMeters = haversineDistanceMeters(start, end);
    if (distanceMeters > 0) {
      segments.push({
        start, end, distanceMeters,
        bearingDegrees: initialBearingDegrees(start, end),
        phase: index < segmentCount / 2 ? 'outward' : 'return',
      });
    }
  }
  return segments;
}
