import { countLabel } from '@/shared/lib/counts';

const MS_PER_DAY = 86_400_000;

export type DueStatus = { label: string; isLate: boolean };

function dayNumber(year: number, monthIndex: number, day: number): number {
  return Date.UTC(year, monthIndex, day) / MS_PER_DAY;
}

// How far a pending entry is from its due date; null when it has none.
export function dueStatus(dueDate: string | null, today: Date): DueStatus | null {
  if (!dueDate) {
    return null;
  }
  const [year, month, day] = dueDate.slice(0, 10).split('-').map(Number);
  const daysLeft = dayNumber(year, month - 1, day) - dayNumber(today.getFullYear(), today.getMonth(), today.getDate());

  if (daysLeft === 0) {
    return { label: 'vence hoje', isLate: false };
  }
  if (daysLeft < 0) {
    return { label: `${countLabel(-daysLeft, 'dia', 'dias')} de atraso`, isLate: true };
  }
  return { label: `${daysLeft === 1 ? 'falta' : 'faltam'} ${countLabel(daysLeft, 'dia', 'dias')}`, isLate: false };
}
