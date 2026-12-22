import { useState } from 'react';

import { CategoryPickerModal } from '@/features/categories/category-picker-modal';
import type { CategoryOption } from '@/features/categories/use-categories';
import type { ImpactType } from '@/shared/contracts/finance';
import { ValueRow } from '@/shared/ui/rows/value-row';

type CategoryPickerRowProps = {
  categories: CategoryOption[];
  isLoading: boolean;
  selectedCategoryId: string | null;
  impactType: ImpactType;
  onSelect: (id: string) => void;
};

// The category as a list row ("Categoria ... Selecionar ›") that opens the picker.
export function CategoryPickerRow({ categories, isLoading, selectedCategoryId, impactType, onSelect }: CategoryPickerRowProps) {
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const selectedCategory = categories.find((category) => category.id === selectedCategoryId);

  function handleSelect(id: string) {
    onSelect(id);
    setIsPickerVisible(false);
  }

  return (
    <>
      <ValueRow
        label="Categoria"
        value={isLoading ? 'Carregando...' : (selectedCategory?.name ?? 'Selecionar')}
        disabled={isLoading}
        onPress={() => setIsPickerVisible(true)}
      />
      {isPickerVisible ? (
        <CategoryPickerModal
          categories={categories}
          selectedCategoryId={selectedCategoryId}
          impactTypes={[impactType]}
          initialImpactType={impactType}
          onSelect={handleSelect}
          onClose={() => setIsPickerVisible(false)}
        />
      ) : null}
    </>
  );
}
