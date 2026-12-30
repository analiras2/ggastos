import { useCallback, useMemo, useState } from 'react';

import type { AnalysedCategory } from '@/features/category-analysis';
import type { CategoryBudget } from '@/features/dashboard/dashboard-data';
import type { DetailsCategory } from '@/features/dashboard/dashboard-view-model-types';
import { UNCATEGORIZED_CATEGORY_ID } from '@/features/dashboard/uncategorized';

// Opens the analysis of the category on screen. "Sem categoria" is not a category, and transfers
// only move money around, so neither has one.
export function useCategoryAnalysisPanel(selected: CategoryBudget | null, category: DetailsCategory | null) {
  const [isOpen, setIsOpen] = useState(false);
  const id = selected?.categoryId;
  const impactType = selected?.impactType;
  const name = category?.name;
  const color = category?.color;

  const target = useMemo<AnalysedCategory | null>(() => {
    if (!id || !name || !color || !impactType || impactType === 'TRANSFER' || id === UNCATEGORIZED_CATEGORY_ID) {
      return null;
    }
    return { id, name, color, impactType };
  }, [color, id, impactType, name]);

  const openAnalysis = useCallback(() => setIsOpen(true), []);
  const onCloseAnalysis = useCallback(() => setIsOpen(false), []);

  return { analysedCategory: isOpen ? target : null, onOpenAnalysis: target ? openAnalysis : undefined, onCloseAnalysis };
}
