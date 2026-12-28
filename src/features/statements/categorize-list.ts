import { formatIsoDateToBrazilian } from '@/shared/lib/form-utils';
import type { UncategorizedTransaction } from '@/features/statements/uncategorized-transaction';

export type CategorizeListItem =
  | { kind: 'DATE'; key: string; label: string; isFirst: boolean }
  | { kind: 'TRANSACTION'; key: string; transaction: UncategorizedTransaction };

// Puts a date heading before the items of each day. Expects the items already ordered by date.
export function buildCategorizeList(transactions: readonly UncategorizedTransaction[]): CategorizeListItem[] {
  const items: CategorizeListItem[] = [];
  let currentDate: string | null = null;

  for (const transaction of transactions) {
    const date = formatIsoDateToBrazilian(transaction.postedAt);
    if (date !== currentDate) {
      items.push({ kind: 'DATE', key: `date-${date}`, label: date, isFirst: currentDate === null });
      currentDate = date;
    }
    items.push({ kind: 'TRANSACTION', key: transaction.id, transaction });
  }

  return items;
}
