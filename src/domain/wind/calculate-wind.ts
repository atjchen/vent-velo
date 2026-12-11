import type { RelativeWind, RouteSegment, WindSample } from '../types';
import { normalizeDegrees, toRadians } from '../route/geometry';
import { getWindCategory } from './categories';
export function calculateRelativeWind(segment: RouteSegment, sample: WindSample): RelativeWind {
  const windTowardDegrees = normalizeDegrees(sample.windDirectionDegrees + 180);
  const angleDifference = toRadians(windTowardDegrees - segment.bearingDegrees);
  const tailwindScalarKmh = sample.windSpeedKmh * Math.cos(angleDifference);
  return { tailwindScalarKmh, category: getWindCategory(tailwindScalarKmh) };
}
