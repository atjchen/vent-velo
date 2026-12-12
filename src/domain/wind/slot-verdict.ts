import type { DepartureRecommendation, Slot, StartWeather } from '../types';
import type { StartWeatherHour } from '../../services/open-meteo/types';
import { pickWeatherAtHour } from '../weather/classify-weather';

export const GUST_LIMIT_KMH = 50;

export function judgeSlot(
  confidence: DepartureRecommendation['confidence'],
  weather: StartWeather | 'unavailable' | undefined,
): Pick<Slot, 'verdict' | 'reasons'> {
  const known = weather && weather !== 'unavailable' ? weather : undefined;
  const reasons: string[] = [];
  if (known?.sky === 'rain') reasons.push('Pluie');
  if (known?.gustsKmh !== undefined && known.gustsKmh >= GUST_LIMIT_KMH) reasons.push(`Rafales ${Math.round(known.gustsKmh)} km/h`);
  if (confidence === 'low') reasons.push('Vent peu favorable');
  if (reasons.length > 0) return { verdict: 'discouraged', reasons };
  return { verdict: confidence === 'high' ? 'ideal' : 'ok', reasons };
}

export function buildSlots(
  recommendations: readonly DepartureRecommendation[],
  hours: readonly StartWeatherHour[] | 'unavailable' | undefined,
): Slot[] {
  return recommendations.map((recommendation) => {
    const weather = hours === undefined || hours === 'unavailable'
      ? hours
      : pickWeatherAtHour(hours, recommendation.departureHour) ?? 'unavailable';
    return {
      key: `${recommendation.direction}-${recommendation.departureHour}`,
      recommendation,
      weather,
      ...judgeSlot(recommendation.confidence, weather),
    };
  });
}
