import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { CategoryEditorModal } from '@/features/categories';
import { CategoryAnalysisSheet } from '@/features/category-analysis';
import { CategoryDetailsHeader } from '@/features/dashboard/category-details-header';
import { CategoryEntrySection } from '@/features/dashboard/category-entry-section';
import { CategoryEntrySheet } from '@/features/dashboard/category-entry-sheet';
import type { CategoryDetailsPanel } from '@/features/dashboard/dashboard-view-model-types';
import { EditItemSheet } from '@/features/dashboard/edit-item-sheet';
import { AddPlanSheet } from '@/features/planned-entries';
import { GgastosColors, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { EmptyStateCard } from '@/shared/ui/cards/empty-state-card';
import { MonthTitleHeader } from '@/shared/ui/navigation/month-title-header';

type CategoryDetailsSheetProps = {
  panel: CategoryDetailsPanel;
  monthKey: string;
  onSelectMonth: (monthKey: string) => void;
  onClose: () => void;
};

// The entries of one category in the month: what is pending and what is settled.
export function CategoryDetailsSheet({ panel, monthKey, onSelectMonth, onClose }: CategoryDetailsSheetProps) {
  const { category, details, selectedEntry, editTarget } = panel;

  return (
    <Modal visible={category !== null} animationType="slide" onRequestClose={onClose}>
      {category ? (
        <SafeAreaProvider>
          <SafeAreaView style={[styles.screen, { backgroundColor: category.color }]} edges={['top']}>
            <CategoryDetailsHeader category={category} onEdit={panel.onEditCategory} onOpenAnalysis={panel.onOpenAnalysis} onClose={onClose} />
            <ScrollView style={styles.body} contentContainerStyle={styles.content}>
              <MonthTitleHeader monthKey={monthKey} onSelectMonth={onSelectMonth} />
              {panel.isLoading ? <Text style={styles.status}>Carregando categoria...</Text> : null}
              {panel.isError ? <Text style={styles.status}>Não foi possível carregar os itens desta categoria.</Text> : null}
              {details?.sections.length === 0 ? (
                <EmptyStateCard
                  icon="inbox"
                  title="Nada por aqui ainda"
                  description="Não há planejamentos ou transações desta categoria neste mês."
                />
              ) : null}
              <View style={styles.sections}>
                {details?.sections.map((section) => (
                  <CategoryEntrySection key={section.title} section={section} onSelect={panel.onSelectEntry} />
                ))}
              </View>
            </ScrollView>
          </SafeAreaView>

          {selectedEntry ? (
            <CategoryEntrySheet
              key={selectedEntry.id}
              entry={selectedEntry}
              category={category}
              isBusy={panel.isEntryBusy}
              onChangeStatus={panel.onChangeEntryStatus}
              onEdit={panel.onEditEntry}
              onRemove={panel.onRemoveEntry}
              onClose={panel.onCloseEntry}
            />
          ) : null}
          {/* Entries typed in by hand open the full form; the rest (from a statement) change only category and tags.
              Mounted on demand: on the web a modal mounted earlier would stay behind the entry's. */}
          {editTarget?.plannedEntry ? <AddPlanSheet visible entry={editTarget.plannedEntry} onClose={panel.onCloseEdit} /> : null}
          {editTarget && !editTarget.plannedEntry ? <EditItemSheet target={editTarget} onClose={panel.onCloseEdit} /> : null}
          {panel.analysedCategory ? (
            <CategoryAnalysisSheet category={panel.analysedCategory} monthKey={monthKey} onClose={panel.onCloseAnalysis} />
          ) : null}
          <CategoryEditorModal editor={panel.categoryEditor} />
        </SafeAreaProvider>
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { flex: 1, backgroundColor: GgastosColors.bgBase },
  content: { gap: GgastosSpacing.space4, paddingHorizontal: GgastosSpacing.space4, paddingVertical: GgastosSpacing.space4 },
  sections: { gap: GgastosSpacing.space7 },
  status: { ...GgastosType.bodyMd, color: GgastosColors.inkFaint, textAlign: 'center', paddingVertical: GgastosSpacing.space6 },
});
