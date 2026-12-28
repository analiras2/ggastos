import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View, type ListRenderItemInfo } from 'react-native';

import { GgastosColors, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { Button } from '@/shared/ui/core/button';
import { BulkCategorizeSheet } from '@/features/statements/bulk-categorize-sheet';
import type { CategorizeListItem } from '@/features/statements/categorize-list';
import { CategorizeDateHeading, CategorizeDone, CategorizeListHeader } from '@/features/statements/categorize-list-parts';
import { CategorizeRow } from '@/features/statements/categorize-row';
import { CategorizeSelectionFooter } from '@/features/statements/categorize-selection-footer';
import { CategorizeSkeleton } from '@/features/statements/categorize-skeleton';
import { CategorizeTransactionSheet } from '@/features/statements/categorize-transaction-sheet';
import { useCategorizeStepViewModel } from '@/features/statements/use-categorize-step-view-model';

type CategorizeStepProps = {
  batchIds: readonly string[];
  importSummary: string;
  onPendingCountChange: (count: number) => void;
  onFinish: () => void;
};

const keyExtractor = (item: CategorizeListItem) => item.key;

export function CategorizeStep({ batchIds, importSummary, onPendingCountChange, onFinish }: CategorizeStepProps) {
  const viewModel = useCategorizeStepViewModel(batchIds, onPendingCountChange);
  const { selection, handleOpen, openTransaction } = viewModel;
  const { isSelectionMode, selectedIds, toggle } = selection;

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<CategorizeListItem>) =>
      item.kind === 'DATE' ? (
        <CategorizeDateHeading label={item.label} isFirst={item.isFirst} />
      ) : (
        <CategorizeRow
          transaction={item.transaction}
          isSelectionMode={isSelectionMode}
          isSelected={selectedIds.has(item.transaction.id)}
          onToggle={toggle}
          onCategorize={handleOpen}
        />
      ),
    [handleOpen, isSelectionMode, selectedIds, toggle]
  );

  if (viewModel.isLoading) {
    return <CategorizeSkeleton />;
  }

  if (viewModel.isError) {
    return (
      <View style={styles.error}>
        <Text style={styles.errorText}>A fatura foi importada, mas não foi possível carregar os lançamentos.</Text>
        <Button variant="secondary" onPress={viewModel.retry}>Tentar de novo</Button>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {viewModel.pendingCount === 0 ? (
        <CategorizeDone summary={importSummary} onFinish={onFinish} />
      ) : (
        <FlatList
          data={viewModel.listItems}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          extraData={selectedIds}
          contentContainerStyle={styles.content}
          ListHeaderComponent={
            <CategorizeListHeader count={viewModel.pendingCount} isSelectionMode={isSelectionMode} onSelect={selection.enterSelectionMode} />
          }
        />
      )}

      {isSelectionMode ? (
        <CategorizeSelectionFooter
          selectedCount={selection.selectedCount}
          selectedTotalCents={selection.selectedTotalCents}
          onCancel={selection.exitSelectionMode}
          onCategorize={viewModel.openBulkSheet}
        />
      ) : null}

      <BulkCategorizeSheet
        visible={viewModel.isBulkSheetVisible}
        selectedCount={viewModel.bulkTransactionCount}
        selectedTotalCents={viewModel.bulkTotalCents}
        viewModel={viewModel.bulkCategorize}
        onClose={viewModel.closeBulkSheet}
      />
      {openTransaction ? (
        <CategorizeTransactionSheet key={openTransaction.id} transaction={openTransaction} onClose={viewModel.handleCloseTransaction} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: GgastosSpacing.space5, paddingTop: GgastosSpacing.space6 },
  error: { flex: 1, justifyContent: 'center', gap: GgastosSpacing.space4, padding: GgastosSpacing.space5 },
  errorText: { ...GgastosType.bodyMd, color: GgastosColors.inkSoft, textAlign: 'center' },
});
