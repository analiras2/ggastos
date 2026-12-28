import { useCallback, useMemo, useState } from 'react';

import { useCategories, type CategoryOption } from '@/features/categories';
import { useCreatePlanningTemplate } from '@/features/templates';
import { errorMessageOf } from '@/shared/lib/error-message';
import { currentMonthKey } from '@/shared/lib/month';
import { merchantKey } from '@/features/statements/merchant-key';
import {
  recurrenceBlockOf,
  recurrenceStartMonth,
  resolveCustomTitle,
  transactionTitle,
  type RecurrenceBlock,
  type UncategorizedTransaction,
} from '@/features/statements/uncategorized-transaction';
import { useRemoveImportedTransaction } from '@/features/statements/use-remove-imported-transaction';
import { useCategorizeTransaction } from '@/features/statements/use-uncategorized-transactions';

export type EntryFrequency = 'ONE_OFF' | 'RECURRING';

export interface CategorizeTransactionViewModel {
  title: string;
  setTitle: (title: string) => void;
  categories: CategoryOption[];
  isLoadingCategories: boolean;
  categoryId: string | null;
  setCategoryId: (categoryId: string) => void;
  frequency: EntryFrequency;
  setFrequency: (frequency: EntryFrequency) => void;
  recurrenceBlock: RecurrenceBlock | null;
  recurrenceMonth: string;
  tags: string[];
  setTags: (tags: string[]) => void;
  canSaveAsRule: boolean;
  saveAsRule: boolean;
  setSaveAsRule: (value: boolean) => void;
  isSaving: boolean;
  errorMessage: string | null;
  handleSave: () => Promise<void>;
  isConfirmingRemoval: boolean;
  askToRemove: () => void;
  cancelRemoval: () => void;
  handleRemove: () => Promise<void>;
}

// The form keeps its own copy of the item, so it stays open and can be saved again if a step fails
// after the item already left the pending list.
export function useCategorizeTransactionViewModel(
  transaction: UncategorizedTransaction,
  onDone: () => void
): CategorizeTransactionViewModel {
  const categoriesQuery = useCategories();
  const { mutateAsync: categorize, isPending: isCategorizing } = useCategorizeTransaction();
  const { mutateAsync: createTemplate, isPending: isCreatingTemplate } = useCreatePlanningTemplate();
  const { mutateAsync: remove, isPending: isRemoving } = useRemoveImportedTransaction();
  const [title, setTitle] = useState(transactionTitle(transaction));
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [frequency, setFrequency] = useState<EntryFrequency>('ONE_OFF');
  const [tags, setTags] = useState(transaction.tags);
  const [saveAsRule, setSaveAsRule] = useState(true);
  const [isConfirmingRemoval, setIsConfirmingRemoval] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const canSaveAsRule = merchantKey(transaction.description) !== null;
  const recurrenceMonth = recurrenceStartMonth(transaction, currentMonthKey());
  const categories = useMemo(
    () => (categoriesQuery.data ?? []).filter((category) => category.impactType === 'EXPENSE'),
    [categoriesQuery.data]
  );

  const handleSave = useCallback(async () => {
    if (!categoryId) {
      setErrorMessage('Selecione uma categoria antes de continuar.');
      return;
    }

    setErrorMessage(null);
    const customTitle = resolveCustomTitle(title, transaction.description);
    try {
      await categorize({
        transactionId: transaction.id,
        description: transaction.description,
        customTitle,
        categoryId,
        saveAsRule: saveAsRule && canSaveAsRule,
        tags,
      });
    } catch (error) {
      setErrorMessage(errorMessageOf(error, 'Não foi possível salvar a categoria.'));
      return;
    }

    if (frequency === 'RECURRING') {
      try {
        await createTemplate({
          title: customTitle ?? transaction.description,
          impactType: 'EXPENSE',
          categoryId,
          defaultAmountCents: transaction.amountCents,
          recurrenceFrequency: 'MONTHLY',
          recurrenceInterval: 1,
          startMonth: recurrenceMonth,
        });
      } catch {
        setErrorMessage('A categoria foi salva, mas não foi possível criar o lançamento recorrente. Tente de novo.');
        return;
      }
    }
    onDone();
  }, [canSaveAsRule, categorize, categoryId, createTemplate, frequency, onDone, recurrenceMonth, saveAsRule, tags, title, transaction]);

  // The item is not part of the statement the user wants: it leaves the app and stays out on re-import.
  const handleRemove = useCallback(async () => {
    setErrorMessage(null);
    try {
      await remove(transaction.id);
      onDone();
    } catch (error) {
      setIsConfirmingRemoval(false);
      setErrorMessage(errorMessageOf(error, 'Não foi possível excluir o item.'));
    }
  }, [onDone, remove, transaction.id]);

  return {
    title,
    setTitle,
    categories,
    isLoadingCategories: categoriesQuery.isLoading,
    categoryId,
    setCategoryId,
    frequency,
    setFrequency,
    recurrenceBlock: recurrenceBlockOf(transaction),
    recurrenceMonth,
    tags,
    setTags,
    canSaveAsRule,
    saveAsRule: saveAsRule && canSaveAsRule,
    setSaveAsRule,
    isSaving: isCategorizing || isCreatingTemplate || isRemoving,
    errorMessage,
    handleSave,
    isConfirmingRemoval,
    askToRemove: () => setIsConfirmingRemoval(true),
    cancelRemoval: () => setIsConfirmingRemoval(false),
    handleRemove,
  };
}
