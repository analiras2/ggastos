import { useMemo } from 'react';

import { useCategoryEditor, useManagedCategories, type CategoryEditor, type CategoryOption } from '@/features/categories';

export type CategoryManagementViewModel = {
  activeCategories: CategoryOption[];
  hiddenCategories: CategoryOption[];
  isLoading: boolean;
  errorMessage: string | null;
  editor: CategoryEditor;
};

export function useCategoryManagementViewModel(): CategoryManagementViewModel {
  const categoriesQuery = useManagedCategories();
  const editor = useCategoryEditor();

  const categories = categoriesQuery.data;
  const activeCategories = useMemo(() => (categories ?? []).filter((category) => category.isActive), [categories]);
  const hiddenCategories = useMemo(() => (categories ?? []).filter((category) => !category.isActive), [categories]);

  return {
    activeCategories,
    hiddenCategories,
    isLoading: categoriesQuery.isLoading,
    errorMessage: categoriesQuery.isError ? 'Não foi possível carregar as categorias.' : null,
    editor,
  };
}
