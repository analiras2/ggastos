import { describe, expect, it } from 'vitest';

import type { MonthDashboard } from '@/features/dashboard/contract';
import { formatMonthSummary } from '@/features/dashboard/month-summary';
import { formatCurrencyCents } from '@/shared/lib/format-currency';

const summary = (overrides: Partial<MonthDashboard['summary']>): MonthDashboard['summary'] => ({
  plannedIncomeCents: 0,
  actualIncomeCents: 0,
  plannedExpenseCents: 0,
  actualExpenseCents: 0,
  plannedInvestmentCents: 0,
  actualInvestmentCents: 0,
  expectedBalanceCents: 0,
  currentBalanceCents: 0,
  committedRemainingCents: 0,
  openExpenseCents: 0,
  ...overrides,
});

describe('formatMonthSummary', () => {
  it('shows what came in, what went out (as negative) and the difference', () => {
    const result = formatMonthSummary(summary({ actualIncomeCents: 500000, actualExpenseCents: 193151 }));

    expect(result).toEqual({
      income: formatCurrencyCents(500000),
      expense: formatCurrencyCents(-193151),
      balance: formatCurrencyCents(306849),
    });
  });

  it('counts investments as money going out', () => {
    const result = formatMonthSummary(
      summary({ actualIncomeCents: 100000, actualExpenseCents: 20000, actualInvestmentCents: 30000 })
    );

    expect(result.expense).toBe(formatCurrencyCents(-50000));
    expect(result.balance).toBe(formatCurrencyCents(50000));
  });

  it('shows zeros for a month without data', () => {
    expect(formatMonthSummary(null)).toEqual({
      income: formatCurrencyCents(0),
      expense: formatCurrencyCents(0),
      balance: formatCurrencyCents(0),
    });
  });
});
