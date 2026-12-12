export interface GeoPoint { latitude: number; longitude: number }
export interface GpxLoop { name: string; points: readonly GeoPoint[]; closed: boolean; distanceMeters: number }
export interface RouteSegment { start: GeoPoint; end: GeoPoint; bearingDegrees: number; distanceMeters: number; phase: 'outward' | 'return' }
export interface WindSample { point: GeoPoint; hour: string; windSpeedKmh: number; windDirectionDegrees: number }
export type WindCategory = 'headwind' | 'tailwind' | 'crosswind';
export interface RelativeWind { tailwindScalarKmh: number; category: WindCategory }
export type RouteDirection = 'forward' | 'reverse';
export interface DepartureRecommendation {
  direction: RouteDirection;
  departureHour: string;
  score: number;
  outwardScore: number;
  returnScore: number;
  segments: readonly RelativeWind[];
  confidence: 'high' | 'medium' | 'low';
}
export type SkyCondition = 'sun' | 'cloud' | 'rain';
export interface StartWeather {
  temperatureC: number; sky: SkyCondition; windSpeedKmh?: number; gustsKmh?: number;
  apparentC?: number; rainProbability?: number; rainMm?: number;
}
export interface SunTimes { sunrise?: string; sunset?: string }
export type WindPreference = 'headwind-first' | 'tailwind-first';
export interface UserSettings { gustLimitKmh: number; windPreference: WindPreference }
export type SlotVerdict = 'ideal' | 'ok' | 'discouraged';
export interface Slot {
  key: string;
  recommendation: DepartureRecommendation;
  weather?: StartWeather | 'unavailable';
  verdict: SlotVerdict;
  reasons: readonly string[];
}
