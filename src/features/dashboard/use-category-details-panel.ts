import { useCallback, useMemo, useState } from 'react';

import { useCategoryEditor, useManagedCategories } from '@/features/categories';
import type { CategoryBudget } from '@/features/dashboard/dashboard-data';
import type { CategoryDetailsPanel, DetailsCategory } from '@/features/dashboard/dashboard-view-model-types';
import { formatCategoryDetails } from '@/features/dashboard/format-category-details';
import { useCategoryDetails } from '@/features/dashboard/use-category-details';
import { useCategoryAnalysisPanel } from '@/features/dashboard/use-category-analysis-panel';
import { useCategoryEntryActions } from '@/features/dashboard/use-category-entry-actions';
import { IMPACT_TYPE_LABELS } from '@/shared/contracts/finance';

// The selected category and the sheet that lists its entries for the month.
export function useCategoryDetailsPanel(monthKey: string) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryBudget | null>(null);
  const categoryId = selectedCategory?.categoryId ?? null;
  const detailsQuery = useCategoryDetails(monthKey, categoryId, selectedCategory?.impactType ?? null);
  const managedCategoriesQuery = useManagedCategories();
  const categoryEditor = useCategoryEditor();

  const details = useMemo(
    () => (detailsQuery.data ? formatCategoryDetails(detailsQuery.data, new Date()) : null),
    [detailsQuery.data]
  );
  const entryActions = useCategoryEntryActions(monthKey, categoryId, details);

  // The stored category wins over the row that was tapped, so an edit shows up right away.
  const storedCategory = managedCategoriesQuery.data?.find((category) => category.id === categoryId) ?? null;
  const category: DetailsCategory | null = selectedCategory && {
    name: storedCategory?.name ?? selectedCategory.name,
    typeLabel: IMPACT_TYPE_LABELS[selectedCategory.impactType],
    icon: storedCategory?.icon ?? selectedCategory.icon,
    color: storedCategory?.color ?? selectedCategory.color,
  };

  const analysis = useCategoryAnalysisPanel(selectedCategory, category);

  const categoryDetails: CategoryDetailsPanel = {
    ...entryActions,
    ...analysis,
    category,
    isLoading: detailsQuery.isLoading,
    isError: detailsQuery.isError,
    details,
    categoryEditor,
    onEditCategory: storedCategory?.isPersonal ? () => categoryEditor.openEditor(storedCategory) : undefined,
  };

  const handleOpenCategory = useCallback((nextCategory: CategoryBudget) => setSelectedCategory(nextCategory), []);

  const { onCloseEntry } = entryActions;
  const { onCloseAnalysis } = analysis;
  const handleCloseCategoryDetails = useCallback(() => {
    onCloseEntry();
    onCloseAnalysis();
    setSelectedCategory(null);
  }, [onCloseAnalysis, onCloseEntry]);

  return { categoryDetails, handleOpenCategory, handleCloseCategoryDetails };
}
