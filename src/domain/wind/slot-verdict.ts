import type { DepartureRecommendation, Slot, StartWeather } from '../types';
import type { StartForecast } from '../../services/open-meteo/types';
import { pickWeatherAtHour } from '../weather/classify-weather';

export const GUST_LIMIT_KMH = 50;
export const RAIN_PROBABILITY_LIMIT = 60;

export function judgeSlot(
  confidence: DepartureRecommendation['confidence'],
  weather: StartWeather | 'unavailable' | undefined,
  gustLimitKmh: number = GUST_LIMIT_KMH,
): Pick<Slot, 'verdict' | 'reasons'> {
  const known = weather && weather !== 'unavailable' ? weather : undefined;
  const reasons: string[] = [];
  if (known?.sky === 'rain') reasons.push('Pluie');
  else if (known?.rainProbability !== undefined && known.rainProbability >= RAIN_PROBABILITY_LIMIT)
    reasons.push(`Pluie probable (${Math.round(known.rainProbability)} %)`);
  if (known?.gustsKmh !== undefined && known.gustsKmh >= gustLimitKmh) reasons.push(`Rafales ${Math.round(known.gustsKmh)} km/h`);
  if (confidence === 'low') reasons.push('Vent peu favorable');
  if (reasons.length > 0) return { verdict: 'discouraged', reasons };
  return { verdict: confidence === 'high' ? 'ideal' : 'ok', reasons };
}

export function buildSlots(
  recommendations: readonly DepartureRecommendation[],
  forecast: StartForecast | 'unavailable' | undefined,
  gustLimitKmh: number = GUST_LIMIT_KMH,
): Slot[] {
  return recommendations.map((recommendation) => {
    const weather = forecast === undefined || forecast === 'unavailable'
      ? forecast
      : pickWeatherAtHour(forecast.hours, recommendation.departureHour) ?? 'unavailable';
    return {
      key: `${recommendation.direction}-${recommendation.departureHour}`,
      recommendation,
      weather,
      ...judgeSlot(recommendation.confidence, weather, gustLimitKmh),
    };
  });
}
