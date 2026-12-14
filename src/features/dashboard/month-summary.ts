import type { MonthDashboard } from '@/features/dashboard/contract';
import { formatCurrencyCents } from '@/shared/lib/format-currency';

// Entrada / Saída / Saldo mensal of the home screen, from what was actually received and paid.
// Investments leave the account too, so they count as Saída.
export type MonthSummary = { income: string; expense: string; balance: string };

export function formatMonthSummary(summary: MonthDashboard['summary'] | null): MonthSummary {
  const incomeCents = summary?.actualIncomeCents ?? 0;
  const expenseCents = (summary?.actualExpenseCents ?? 0) + (summary?.actualInvestmentCents ?? 0);

  return {
    income: formatCurrencyCents(incomeCents),
    expense: formatCurrencyCents(expenseCents > 0 ? -expenseCents : expenseCents),
    balance: formatCurrencyCents(incomeCents - expenseCents),
  };
}
