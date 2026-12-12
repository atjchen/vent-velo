import type { DepartureRecommendation, RelativeWind, RouteDirection, RouteSegment, WindPreference, WindSample } from '../types';
import { calculateRelativeWind } from './calculate-wind';
export interface RecommendationInput {
  segments: readonly RouteSegment[];
  forecasts: Readonly<Record<string, readonly WindSample[]>>;
  preference?: WindPreference;
}
export function rankRecommendations(input: RecommendationInput): readonly DepartureRecommendation[] {
  const directions: readonly RouteDirection[] = ['forward', 'reverse'];
  // 'headwind-first' : face au début, dos au retour ; 'tailwind-first' : l'inverse
  const headFirst = (input.preference ?? 'headwind-first') === 'headwind-first';
  const hours = [...new Set(Object.values(input.forecasts).flat().map((sample) => sample.hour))].sort();
  const recommendations: DepartureRecommendation[] = [];
  for (const direction of directions) {
    for (const hour of hours) {
      const ordered = direction === 'forward' ? input.segments : [...input.segments].reverse();
      const segments: RelativeWind[] = [];
      let outwardScore = 0;
      let returnScore = 0;
      ordered.forEach((segment, index) => {
        const segmentIndex = direction === 'forward' ? index : input.segments.length - 1 - index;
        const sample = input.forecasts[String(segmentIndex)]?.find((item) => item.hour === hour);
        if (!sample) return;
        const relative = calculateRelativeWind(segment, sample);
        segments.push(relative);
        const favourable = headFirst ? relative.tailwindScalarKmh : -relative.tailwindScalarKmh;
        if (index < ordered.length / 2 && favourable < 0) outwardScore += -favourable;
        if (index >= ordered.length / 2 && favourable > 0) returnScore += favourable;
      });
      if (segments.length !== ordered.length) continue;
      const score = outwardScore + returnScore;
      recommendations.push({
        direction, departureHour: hour, score, outwardScore, returnScore, segments,
        confidence: score >= 8 ? 'high' : score >= 3 ? 'medium' : 'low',
      });
    }
  }
  return recommendations.sort((left, right) => right.score - left.score);
}
