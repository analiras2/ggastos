import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { CategoryPickerRow } from '@/features/categories';
import { formatIsoDateToBrazilian } from '@/shared/lib/form-utils';
import { formatCurrencyCents } from '@/shared/lib/format-currency';
import { REMOVAL_COPY } from '@/shared/lib/item-removal';
import { GgastosColors, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { Button } from '@/shared/ui/core/button';
import { ConfirmDialog } from '@/shared/ui/core/confirm-dialog';
import { SheetModal } from '@/shared/ui/core/sheet-modal';
import { ReadOnlyField } from '@/shared/ui/forms/read-only-field';
import { TagEditor } from '@/shared/ui/forms/tag-editor';
import { ValueRow } from '@/shared/ui/rows/value-row';
import { AutoCategorizeCard, FrequencyField, TitleField } from '@/features/statements/categorize-transaction-fields';
import { BANK_COLORS, BANK_NAMES } from '@/features/statements/statement-bank';
import type { UncategorizedTransaction } from '@/features/statements/uncategorized-transaction';
import { useCategorizeTransactionViewModel } from '@/features/statements/use-categorize-transaction-view-model';

const SAVE_HEIGHT = 50;
const HIT_SLOP = 12;

type CategorizeTransactionSheetProps = {
  transaction: UncategorizedTransaction;
  // Called when the item is saved or removed, and when the person gives up.
  onClose: () => void;
};

// Mounted only while an item is open, so every opening starts from that item's values.
export function CategorizeTransactionSheet({ transaction, onClose }: CategorizeTransactionSheetProps) {
  const viewModel = useCategorizeTransactionViewModel(transaction, onClose);
  const { bank } = transaction;

  return (
    <SheetModal
      title="Categorizar lançamento"
      subtitle={bank ? BANK_NAMES[bank] : undefined}
      subtitleStyle={bank ? { color: BANK_COLORS[bank] } : undefined}
      onClose={onClose}
    >
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <TitleField viewModel={viewModel} />
        <CategoryPickerRow
          categories={viewModel.categories}
          isLoading={viewModel.isLoadingCategories}
          selectedCategoryId={viewModel.categoryId}
          impactType="EXPENSE"
          onSelect={viewModel.setCategoryId}
        />
        <View style={styles.divider} />
        <ReadOnlyField label="Tipo" value="Despesa" icon="chevron-down" />
        <FrequencyField viewModel={viewModel} />
        <ReadOnlyField label="Data" value={formatIsoDateToBrazilian(transaction.postedAt)} icon="calendar" />
        <View style={styles.divider} />
        <ValueRow label="Valor" value={formatCurrencyCents(transaction.amountCents)} />
        <ValueRow label="Situação" value="No crédito" />
        <TagEditor tags={viewModel.tags} onChange={viewModel.setTags} />
        <AutoCategorizeCard viewModel={viewModel} />
        {viewModel.errorMessage ? <Text accessibilityRole="alert" style={styles.error}>{viewModel.errorMessage}</Text> : null}
        <Button fullWidth disabled={viewModel.isSaving || viewModel.categoryId === null} onPress={viewModel.handleSave} style={styles.save}>
          {viewModel.isSaving ? 'Salvando...' : 'Salvar e continuar'}
        </Button>
        <Pressable accessibilityRole="button" disabled={viewModel.isSaving} hitSlop={HIT_SLOP} onPress={viewModel.askToRemove} style={styles.remove}>
          <Text style={styles.removeLabel}>Excluir item da fatura</Text>
        </Pressable>
      </ScrollView>
      <ConfirmDialog
        visible={viewModel.isConfirmingRemoval}
        {...REMOVAL_COPY.REMOVE_IMPORTED}
        isDestructive
        isBusy={viewModel.isSaving}
        onConfirm={viewModel.handleRemove}
        onCancel={viewModel.cancelRemoval}
      />
    </SheetModal>
  );
}

const styles = StyleSheet.create({
  content: { padding: GgastosSpacing.space5, paddingTop: GgastosSpacing.space6, paddingBottom: GgastosSpacing.space8, gap: GgastosSpacing.space4 },
  divider: { height: 1, backgroundColor: GgastosColors.lineSofter },
  error: { ...GgastosType.bodySm, color: GgastosColors.expense },
  save: { height: SAVE_HEIGHT },
  remove: { alignItems: 'center', paddingVertical: GgastosSpacing.space2 },
  removeLabel: { ...GgastosType.bodyLg, color: GgastosColors.link },
});
