import { useCallback, useMemo, useState } from 'react';

import type { CategoryDetailsView } from '@/features/dashboard/category-details-view';
import type { EditTarget } from '@/features/dashboard/format-item-details';
import { usePlannedEntryStatusToggle } from '@/features/dashboard/use-planned-entry-status-toggle';
import { useRemovePlannedEntry } from '@/features/planned-entries';
import { useRemoveImportedTransaction } from '@/features/statements';

// The entry open on top of the category, and what can be done with it. It is looked up in the
// current details, so it closes by itself once it is removed or moves to another category.
export function useCategoryEntryActions(monthKey: string, categoryId: string | null, details: CategoryDetailsView | null) {
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);
  const { togglingEntryId, handleToggleStatus } = usePlannedEntryStatusToggle(monthKey, categoryId);
  const removeEntry = useRemovePlannedEntry();
  const removeImported = useRemoveImportedTransaction();

  const selectedEntry = useMemo(
    () => details?.sections.flatMap((section) => section.items).find((entry) => entry.id === selectedEntryId) ?? null,
    [details, selectedEntryId]
  );

  const onCloseEntry = useCallback(() => setSelectedEntryId(null), []);
  const onCloseEdit = useCallback(() => setEditTarget(null), []);
  const onEditEntry = useCallback(() => setEditTarget(selectedEntry?.editTarget ?? null), [selectedEntry]);
  const onRemoveEntry = useCallback(() => {
    if (!selectedEntry?.editTarget.removal) {
      return;
    }
    const { id, removal } = selectedEntry.editTarget;
    if (removal === 'REMOVE_IMPORTED') {
      removeImported.mutate(id);
      return;
    }
    removeEntry.mutate({ id, mode: removal });
  }, [removeEntry, removeImported, selectedEntry]);

  return {
    selectedEntry,
    editTarget,
    isEntryBusy: togglingEntryId !== null || removeEntry.isPending || removeImported.isPending,
    onSelectEntry: setSelectedEntryId,
    onChangeEntryStatus: handleToggleStatus,
    onCloseEntry,
    onEditEntry,
    onCloseEdit,
    onRemoveEntry,
  };
}
