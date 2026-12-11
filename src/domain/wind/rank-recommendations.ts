import type { DepartureRecommendation, RelativeWind, RouteDirection, RouteSegment, WindSample } from '../types';
import { calculateRelativeWind } from './calculate-wind';
export interface RecommendationInput { segments: readonly RouteSegment[]; forecasts: Readonly<Record<string, readonly WindSample[]>> }
export function rankRecommendations(input: RecommendationInput): readonly DepartureRecommendation[] {
  const directions: readonly RouteDirection[] = ['forward', 'reverse'];
  const hours = [...new Set(Object.values(input.forecasts).flat().map((sample) => sample.hour))].sort();
  const recommendations: DepartureRecommendation[] = [];
  for (const direction of directions) {
    for (const hour of hours) {
      const ordered = direction === 'forward' ? input.segments : [...input.segments].reverse();
      const segments: RelativeWind[] = [];
      let outwardHeadwind = 0;
      let returnTailwind = 0;
      ordered.forEach((segment, index) => {
        const segmentIndex = direction === 'forward' ? index : input.segments.length - 1 - index;
        const sample = input.forecasts[String(segmentIndex)]?.find((item) => item.hour === hour);
        if (!sample) return;
        const relative = calculateRelativeWind(segment, sample);
        segments.push(relative);
        if (index < ordered.length / 2 && relative.tailwindScalarKmh < 0) outwardHeadwind += -relative.tailwindScalarKmh;
        if (index >= ordered.length / 2 && relative.tailwindScalarKmh > 0) returnTailwind += relative.tailwindScalarKmh;
      });
      if (segments.length !== ordered.length) continue;
      const score = outwardHeadwind + returnTailwind;
      recommendations.push({
        direction, departureHour: hour, score, outwardHeadwindScore: outwardHeadwind,
        returnTailwindScore: returnTailwind, segments,
        confidence: score >= 8 ? 'high' : score >= 3 ? 'medium' : 'low',
      });
    }
  }
  return recommendations.sort((left, right) => right.score - left.score);
}
