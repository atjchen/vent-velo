import type { SkyCondition } from '../../domain/types';
export const skyStyles: Record<SkyCondition, { icon: string; label: string }> = {
  sun: { icon: '☀️', label: 'Soleil' },
  cloud: { icon: '☁️', label: 'Nuageux' },
  rain: { icon: '🌧️', label: 'Pluie' },
};
