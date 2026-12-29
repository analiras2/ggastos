import { useCallback, useState } from 'react';

import type { CategoryOption } from '@/features/categories/category-row';
import { useUpdateCategory } from '@/features/categories/use-managed-categories';
import { errorMessageOf } from '@/shared/lib/error-message';
import { categoryColor } from '@/shared/theme/category-colors';

const DEFAULT_CATEGORY_ICON = 'tag';

export type CategoryEditor = ReturnType<typeof useCategoryEditor>;

// Edits the name, icon, color and visibility of a personal category. The defaults cannot be edited.
export function useCategoryEditor() {
  const updateCategory = useUpdateCategory();
  const [editingCategory, setEditingCategory] = useState<CategoryOption | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editingIcon, setEditingIcon] = useState(DEFAULT_CATEGORY_ICON);
  const [editingColor, setEditingColor] = useState('');
  const [actionErrorMessage, setActionErrorMessage] = useState<string | null>(null);

  const openEditor = useCallback((category: CategoryOption) => {
    if (!category.isPersonal) return;
    setEditingCategory(category);
    setEditingName(category.name);
    setEditingIcon(category.icon ?? DEFAULT_CATEGORY_ICON);
    setEditingColor(category.color ?? categoryColor(category.id));
    setActionErrorMessage(null);
  }, []);

  const closeEditor = useCallback(() => {
    setEditingCategory(null);
    setEditingName('');
    setActionErrorMessage(null);
  }, []);

  const save = useCallback(async () => {
    if (!editingCategory || !editingName.trim()) return;
    try {
      await updateCategory.mutateAsync({ id: editingCategory.id, name: editingName, icon: editingIcon, color: editingColor });
      closeEditor();
    } catch (error) {
      setActionErrorMessage(errorMessageOf(error, 'Não foi possível salvar a categoria.'));
    }
  }, [closeEditor, editingCategory, editingColor, editingIcon, editingName, updateCategory]);

  const toggleVisibility = useCallback(async () => {
    if (!editingCategory) return;
    try {
      await updateCategory.mutateAsync({ id: editingCategory.id, isActive: !editingCategory.isActive });
      closeEditor();
    } catch (error) {
      setActionErrorMessage(errorMessageOf(error, 'Não foi possível atualizar a categoria.'));
    }
  }, [closeEditor, editingCategory, updateCategory]);

  return {
    actionErrorMessage,
    editingCategory,
    editingName,
    editingIcon,
    editingColor,
    setEditingName,
    setEditingIcon,
    setEditingColor,
    openEditor,
    closeEditor,
    save,
    toggleVisibility,
    isSaving: updateCategory.isPending,
  };
}
