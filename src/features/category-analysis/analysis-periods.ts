import type { AnalysisMonth, AnalysisScope } from '@/features/category-analysis/contract';
import { parseMonthKey, shiftMonthKey } from '@/shared/lib/month';

export const TREND_MONTHS = 6;
export const TREND_YEARS = 4;

export type PeriodTotals = Omit<AnalysisMonth, 'month'>;

const EMPTY_TOTALS: PeriodTotals = { settledCents: 0, pendingCents: 0, expenseCents: 0, incomeCents: 0, investmentCents: 0 };

export const yearOf = (month: string): number => parseMonthKey(month).year;

export function sumMonths(months: AnalysisMonth[]): PeriodTotals {
  return months.reduce(
    (total, month) => ({
      settledCents: total.settledCents + month.settledCents,
      pendingCents: total.pendingCents + month.pendingCents,
      expenseCents: total.expenseCents + month.expenseCents,
      incomeCents: total.incomeCents + month.incomeCents,
      investmentCents: total.investmentCents + month.investmentCents,
    }),
    EMPTY_TOTALS
  );
}

// "Total" goes up to the selected month; "Ano" is the whole year of that month.
export function monthsInScope(months: AnalysisMonth[], scope: AnalysisScope, selectedMonth: string): AnalysisMonth[] {
  if (scope === 'month') {
    return months.filter(({ month }) => month === selectedMonth);
  }
  if (scope === 'year') {
    return months.filter(({ month }) => yearOf(month) === yearOf(selectedMonth));
  }
  return months.filter(({ month }) => month <= selectedMonth);
}

// The first month with anything settled in the app: before it there is no history, not zero spending.
export function firstMonthWithHistory(months: AnalysisMonth[]): string | null {
  return months.find((month) => month.expenseCents !== 0 || month.incomeCents !== 0 || month.investmentCents !== 0)?.month ?? null;
}

// `count` month keys ending at `lastMonth`, oldest first.
export function monthWindow(lastMonth: string, count: number): string[] {
  return Array.from({ length: count }, (_, index) => shiftMonthKey(lastMonth, index - count + 1));
}

export function settledIn(months: AnalysisMonth[], keys: string[]): number {
  return months.filter(({ month }) => keys.includes(month)).reduce((sum, month) => sum + month.settledCents, 0);
}
