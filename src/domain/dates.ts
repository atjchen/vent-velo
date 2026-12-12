export interface DayOption { iso: string; weekday: string; day: string }

// 'sv-SE' formate en AAAA-MM-JJ dans le fuseau local (toISOString donnerait la date UTC)
export const toLocalIsoDate = (date: Date): string => date.toLocaleDateString('sv-SE');

export function nextDays(count: number, from: Date = new Date()): DayOption[] {
  return Array.from({ length: count }, (_, offset) => {
    const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + offset);
    const weekday = offset === 0 ? 'Auj.' : offset === 1 ? 'Dem.' : date.toLocaleDateString('fr-FR', { weekday: 'short' });
    return { iso: toLocalIsoDate(date), weekday, day: date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) };
  });
}
