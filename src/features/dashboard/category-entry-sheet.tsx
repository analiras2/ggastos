import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { CategoryEntryView } from '@/features/dashboard/category-details-view';
import type { DetailsCategory } from '@/features/dashboard/dashboard-view-model-types';
import { REMOVAL_COPY } from '@/shared/lib/item-removal';
import { categoryColorOnWhite } from '@/shared/theme/category-colors';
import { GgastosColors, GgastosFonts, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { Button } from '@/shared/ui/core/button';
import { ConfirmDialog } from '@/shared/ui/core/confirm-dialog';
import { SheetModal } from '@/shared/ui/core/sheet-modal';
import { TagChips } from '@/shared/ui/core/tag-chips';

type CategoryEntrySheetProps = {
  entry: CategoryEntryView;
  category: DetailsCategory;
  isBusy: boolean;
  onChangeStatus: (entryId: string, isUndo: boolean) => void;
  onEdit: () => void;
  onRemove: () => void;
  onClose: () => void;
};

function DetailField({ label, value, isLate = false }: { label: string; value: string; isLate?: boolean }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, isLate ? styles.late : null]}>{value}</Text>
    </View>
  );
}

// One entry of the category: its data, the action that settles it, and Excluir / Editar.
export function CategoryEntrySheet({ entry, category, isBusy, onChangeStatus, onEdit, onRemove, onClose }: CategoryEntrySheetProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const { statusAction } = entry;
  const { removal } = entry.editTarget;

  return (
    <SheetModal
      title={entry.title}
      subtitle={category.name}
      subtitleStyle={[styles.category, { color: categoryColorOnWhite(category.color) }]}
      onClose={onClose}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <DetailField {...entry.registered} />
        <View style={styles.status}>
          <DetailField label="Situação" value={entry.statusLabel} isLate={entry.due?.isLate} />
          {statusAction ? (
            <Button
              size="sm"
              variant={statusAction.isUndo ? 'secondary' : 'primary'}
              disabled={isBusy}
              onPress={() => onChangeStatus(entry.id, statusAction.isUndo)}
            >
              {statusAction.label}
            </Button>
          ) : null}
        </View>
        {entry.details.map((line) => (
          <DetailField key={line.label} {...line} />
        ))}
        <TagChips tags={entry.tags} />
        <View style={styles.actions}>
          {removal ? (
            <Button variant="ghost" style={styles.action} disabled={isBusy} onPress={() => setIsConfirming(true)}>
              {REMOVAL_COPY[removal].confirmLabel}
            </Button>
          ) : null}
          <Button variant="secondary" style={styles.action} disabled={isBusy} onPress={onEdit}>
            Editar
          </Button>
        </View>
      </ScrollView>
      {removal ? (
        <ConfirmDialog
          visible={isConfirming}
          title={REMOVAL_COPY[removal].title}
          message={REMOVAL_COPY[removal].message}
          confirmLabel={REMOVAL_COPY[removal].confirmLabel}
          isDestructive
          isBusy={isBusy}
          onConfirm={onRemove}
          onCancel={() => setIsConfirming(false)}
        />
      ) : null}
    </SheetModal>
  );
}

const styles = StyleSheet.create({
  category: { ...GgastosType.displaySm },
  content: { gap: GgastosSpacing.space4, padding: GgastosSpacing.space5 },
  field: { flexShrink: 1 },
  label: { ...GgastosType.label, fontFamily: GgastosFonts.body, color: GgastosColors.inkStrong },
  value: { ...GgastosType.bodyMd, fontFamily: GgastosFonts.bodySemibold, color: GgastosColors.inkStrong },
  late: { color: GgastosColors.expense },
  status: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: GgastosSpacing.space3 },
  actions: {
    flexDirection: 'row',
    gap: GgastosSpacing.space4,
    paddingTop: GgastosSpacing.space4,
    borderTopWidth: 1,
    borderTopColor: GgastosColors.lineSofter,
  },
  action: { flex: 1 },
});
