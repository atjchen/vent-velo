import type { WindCategory } from '../types';
export function getWindCategory(tailwindScalarKmh: number): WindCategory {
  if (tailwindScalarKmh >= 2) return 'tailwind';
  if (tailwindScalarKmh <= -2) return 'headwind';
  return 'crosswind';
}
