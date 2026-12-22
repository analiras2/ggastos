import { shiftMonthKey } from '@/shared/lib/month';
import type { TransactionDirection } from '@/features/statements/selection-state';
import type { StatementBank } from '@/features/statements/use-import-card-statement';

export type UncategorizedTransaction = {
  id: string;
  // Title given by the user; null while the item still shows the bank description.
  customTitle: string | null;
  // As the bank wrote it. Rules and re-imports match on this one.
  description: string;
  amountCents: number;
  direction: TransactionDirection;
  postedAt: string;
  competencyMonth: string;
  bank: StatementBank | null;
  installmentTotal: number | null;
  tags: string[];
};

export function transactionTitle(transaction: UncategorizedTransaction): string {
  return transaction.customTitle ?? transaction.description;
}

// The title to store: null when the person left it empty or equal to the bank description.
export function resolveCustomTitle(input: string, description: string): string | null {
  const title = input.trim();
  return title === '' || title === description.trim() ? null : title;
}

export type RecurrenceBlock = 'INSTALLMENT' | 'REFUND';

// Why the item cannot become a monthly recurring entry, or null when it can. The import already
// plans the next installments, and a refund is not a monthly expense.
export function recurrenceBlockOf(transaction: UncategorizedTransaction): RecurrenceBlock | null {
  if (transaction.installmentTotal !== null && transaction.installmentTotal > 1) {
    return 'INSTALLMENT';
  }
  return transaction.direction === 'CREDIT' ? 'REFUND' : null;
}

// The statement item already covers its own month, so the recurrence begins in the next one. An old
// statement begins in the current month: past months never get planned entries, as with installments.
export function recurrenceStartMonth(transaction: UncategorizedTransaction, currentMonth: string): string {
  const nextMonth = shiftMonthKey(transaction.competencyMonth, 1);
  return nextMonth < currentMonth ? currentMonth : nextMonth;
}
