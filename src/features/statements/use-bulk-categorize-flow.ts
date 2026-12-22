import { useCallback, useMemo, useState } from 'react';

import type { BulkCategorizeResult } from '@/features/statements/bulk-categorization';
import { signedAmountCents } from '@/features/statements/selection-state';
import type { UncategorizedTransaction } from '@/features/statements/uncategorized-transaction';
import { useBulkCategorizeViewModel, type BulkCategorizeViewModel } from '@/features/statements/use-bulk-categorize-view-model';
import { useSelectionViewModel, type SelectionViewModel } from '@/features/statements/use-selection-view-model';

export interface BulkCategorizeFlow {
  selection: SelectionViewModel;
  bulkCategorize: BulkCategorizeViewModel;
  lastBulkResult: BulkCategorizeResult | null;
  dismissBulkResult: () => void;
  isBulkSheetVisible: boolean;
  bulkTransactionCount: number;
  bulkTotalCents: number;
  openBulkSheet: () => void;
  closeBulkSheet: () => void;
}

// Selecting several items of a list and giving them one category through the bulk sheet.
export function useBulkCategorizeFlow(transactions: readonly UncategorizedTransaction[]): BulkCategorizeFlow {
  const [lastBulkResult, setLastBulkResult] = useState<BulkCategorizeResult | null>(null);
  const [isBulkSheetVisible, setIsBulkSheetVisible] = useState(false);
  // Copy of the selection taken when the sheet opens, so its content does not change while it
  // slides out after the selection is cleared.
  const [bulkTransactions, setBulkTransactions] = useState<readonly UncategorizedTransaction[]>([]);
  const selection = useSelectionViewModel(transactions);
  const { clear: clearSelection, selectedIds } = selection;

  const handleCompleted = useCallback(
    (result: BulkCategorizeResult) => {
      setLastBulkResult(result);
      setIsBulkSheetVisible(false);
      clearSelection();
    },
    [clearSelection]
  );
  const bulkCategorize = useBulkCategorizeViewModel(bulkTransactions, handleCompleted);
  const bulkTotalCents = useMemo(
    () => bulkTransactions.reduce((total, transaction) => total + signedAmountCents(transaction), 0),
    [bulkTransactions]
  );

  const openBulkSheet = useCallback(() => {
    setBulkTransactions(transactions.filter((transaction) => selectedIds.has(transaction.id)));
    setIsBulkSheetVisible(true);
  }, [selectedIds, transactions]);

  const { resetForm } = bulkCategorize;
  const closeBulkSheet = useCallback(() => {
    setIsBulkSheetVisible(false);
    resetForm();
  }, [resetForm]);

  return {
    selection,
    bulkCategorize,
    lastBulkResult,
    dismissBulkResult: useCallback(() => setLastBulkResult(null), []),
    isBulkSheetVisible,
    bulkTransactionCount: bulkTransactions.length,
    bulkTotalCents,
    openBulkSheet,
    closeBulkSheet,
  };
}
