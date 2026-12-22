import { useCallback, useMemo, useState } from 'react';

import type { ReconciliationSuggestionView } from '@/features/reconciliation/format-reconciliation';
import {
  useReconciliationInboxViewModel,
} from '@/features/reconciliation/use-reconciliation-inbox-view-model';
import {
  useBulkCategorizeFlow,
  useUncategorizedTransactions,
  type BulkCategorizeFlow,
  type UncategorizedTransaction,
} from '@/features/statements';

interface PendingViewModel extends BulkCategorizeFlow {
  reconciliationSuggestions: ReconciliationSuggestionView[];
  uncategorizedTransactions: UncategorizedTransaction[];
  // The item open in the categorize form.
  selectedTransaction: UncategorizedTransaction | null;
  isLoading: boolean;
  isError: boolean;
  pendingReconciliationTransactionId: string | null;
  reconciliationErrorMessage: string | null;
  handleConfirmReconciliation: (suggestion: ReconciliationSuggestionView) => void;
  handleRejectReconciliation: (suggestion: ReconciliationSuggestionView) => void;
  handleOpenCategoryReview: (transactionId: string) => void;
  handleCloseCategoryReview: () => void;
}

export function usePendingViewModel(): PendingViewModel {
  const reconciliation = useReconciliationInboxViewModel();
  const uncategorizedTransactionsQuery = useUncategorizedTransactions();
  const [selectedTransaction, setSelectedTransaction] = useState<UncategorizedTransaction | null>(null);
  const uncategorizedTransactions = useMemo(
    () => uncategorizedTransactionsQuery.data ?? [],
    [uncategorizedTransactionsQuery.data]
  );
  const bulkFlow = useBulkCategorizeFlow(uncategorizedTransactions);

  const handleOpenCategoryReview = useCallback(
    (transactionId: string) => {
      setSelectedTransaction(uncategorizedTransactions.find((item) => item.id === transactionId) ?? null);
    },
    [uncategorizedTransactions]
  );

  const handleCloseCategoryReview = useCallback(() => setSelectedTransaction(null), []);

  return {
    ...bulkFlow,
    reconciliationSuggestions: reconciliation.suggestions,
    uncategorizedTransactions,
    selectedTransaction,
    isLoading: reconciliation.isLoading || uncategorizedTransactionsQuery.isLoading,
    isError: reconciliation.isError || uncategorizedTransactionsQuery.isError,
    pendingReconciliationTransactionId: reconciliation.pendingTransactionId,
    reconciliationErrorMessage: reconciliation.decisionErrorMessage,
    handleConfirmReconciliation: reconciliation.handleConfirm,
    handleRejectReconciliation: reconciliation.handleReject,
    handleOpenCategoryReview,
    handleCloseCategoryReview,
  };
}
