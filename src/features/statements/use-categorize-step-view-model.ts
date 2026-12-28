import { useCallback, useEffect, useMemo, useState } from 'react';

import { buildCategorizeList } from '@/features/statements/categorize-list';
import type { UncategorizedTransaction } from '@/features/statements/uncategorized-transaction';
import { useBulkCategorizeFlow } from '@/features/statements/use-bulk-categorize-flow';
import { useUncategorizedTransactions } from '@/features/statements/use-uncategorized-transactions';

const NO_TRANSACTIONS: UncategorizedTransaction[] = [];

// The items of the imported statements that still need a category, one by one or in bulk.
export function useCategorizeStepViewModel(
  batchIds: readonly string[],
  onPendingCountChange: (count: number) => void
) {
  const { data, isLoading, isError, refetch } = useUncategorizedTransactions(batchIds);
  const transactions = data ?? NO_TRANSACTIONS;
  const [openTransaction, setOpenTransaction] = useState<UncategorizedTransaction | null>(null);
  const flow = useBulkCategorizeFlow(transactions);
  const listItems = useMemo(() => buildCategorizeList(transactions), [transactions]);
  const pendingCount = transactions.length;

  // The sheet around this step asks for confirmation before leaving while something is pending.
  useEffect(() => onPendingCountChange(pendingCount), [onPendingCountChange, pendingCount]);

  return {
    ...flow,
    listItems,
    pendingCount,
    isLoading,
    isError,
    retry: useCallback(() => void refetch(), [refetch]),
    openTransaction,
    handleOpen: setOpenTransaction,
    handleCloseTransaction: useCallback(() => setOpenTransaction(null), []),
  };
}
