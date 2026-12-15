export const WEEKDAY_LABELS = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'];

const DAYS_IN_WEEK = 7;

export type CalendarWeek = (number | null)[];

// Weeks of a month starting on Sunday; empty slots before day 1 and after the last day are null.
export function buildCalendarWeeks(year: number, monthIndex: number): CalendarWeek[] {
  const firstWeekday = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const slots: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  const weeks: CalendarWeek[] = [];
  for (let start = 0; start < slots.length; start += DAYS_IN_WEEK) {
    const week = slots.slice(start, start + DAYS_IN_WEEK);
    weeks.push([...week, ...Array.from({ length: DAYS_IN_WEEK - week.length }, () => null)]);
  }
  return weeks;
}

// Moves a (year, monthIndex) pair by whole months.
export function shiftYearMonth(year: number, monthIndex: number, delta: number): { year: number; monthIndex: number } {
  const date = new Date(Date.UTC(year, monthIndex + delta, 1));
  return { year: date.getUTCFullYear(), monthIndex: date.getUTCMonth() };
}
