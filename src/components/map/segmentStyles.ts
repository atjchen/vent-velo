import type { WindCategory } from '../../domain/types';
export const segmentStyles: Record<WindCategory, { color: string; dashArray?: string; label: string }> = {
  headwind: { color: '#d1495b', dashArray: '10 6', label: 'Vent de face' },
  tailwind: { color: '#2176ae', label: 'Vent favorable' },
  crosswind: { color: '#7a7a7a', dashArray: '4 6', label: 'Travers / faible' },
};
