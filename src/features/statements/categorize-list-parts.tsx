import { Pressable, StyleSheet, Text, View } from 'react-native';

import { countLabel } from '@/shared/lib/counts';
import { GgastosColors, GgastosFonts, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { Button } from '@/shared/ui/core/button';
import { CategorizeIntro } from '@/features/statements/categorize-intro';

const SELECT_PILL_HEIGHT = 28;
const HIT_SLOP = 8;
const FINISH_HEIGHT = 50;

const LIST_MESSAGE =
  'Categorize seus lançamentos para acompanhar melhor seus gastos. Nas próximas importações, reconhecemos as categorias já utilizadas para você não precisar repetir o trabalho.';
const SELECTION_MESSAGE =
  'Categorize seus lançamentos e acompanhe melhor seus gastos. Nas próximas importações, reconhecemos essas categorias automaticamente.';

type CategorizeListHeaderProps = { count: number; isSelectionMode: boolean; onSelect: () => void };

export function CategorizeListHeader({ count, isSelectionMode, onSelect }: CategorizeListHeaderProps) {
  if (isSelectionMode) {
    return <CategorizeIntro message={SELECTION_MESSAGE} />;
  }

  return (
    <View style={styles.header}>
      <CategorizeIntro message={LIST_MESSAGE} />
      <View style={styles.selectCard}>
        <Text style={styles.selectText}>{countLabel(count, 'lançamento sem categoria', 'lançamentos sem categoria')}</Text>
        <Pressable accessibilityRole="button" hitSlop={HIT_SLOP} onPress={onSelect} style={styles.selectPill}>
          <Text style={styles.selectLabel}>Selecionar</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function CategorizeDateHeading({ label, isFirst }: { label: string; isFirst: boolean }) {
  return (
    <View style={[styles.dateHeading, !isFirst && styles.dateDivider]}>
      <Text style={styles.date}>{label}</Text>
    </View>
  );
}

// Shown when nothing is left to categorize, right after the import or at the end of the list.
export function CategorizeDone({ summary, onFinish }: { summary: string; onFinish: () => void }) {
  return (
    <View style={styles.done}>
      <Text accessibilityRole="header" style={styles.doneTitle}>Tudo categorizado</Text>
      <Text style={styles.doneText}>{summary}</Text>
      <Button fullWidth onPress={onFinish} style={styles.finish}>Concluir</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: GgastosSpacing.space6 },
  selectCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: GgastosSpacing.space4,
    borderRadius: GgastosRadius.xs,
    backgroundColor: GgastosColors.bgSurface,
  },
  selectText: { ...GgastosType.bodyMd, color: GgastosColors.inkStrong },
  selectPill: {
    height: SELECT_PILL_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: GgastosSpacing.space3,
    borderRadius: GgastosRadius.pill,
    backgroundColor: GgastosColors.inkStrong,
  },
  selectLabel: { ...GgastosType.bodyMd, color: GgastosColors.onPrimary },
  dateHeading: { paddingTop: GgastosSpacing.space6, paddingBottom: GgastosSpacing.space3 },
  dateDivider: { marginTop: GgastosSpacing.space4, borderTopWidth: 1, borderTopColor: GgastosColors.lineSofter, paddingTop: GgastosSpacing.space4 },
  date: { ...GgastosType.label, fontFamily: GgastosFonts.body, color: GgastosColors.inkFainter },
  done: { flex: 1, justifyContent: 'center', gap: GgastosSpacing.space3, padding: GgastosSpacing.space5 },
  doneTitle: { ...GgastosType.displayMd, color: GgastosColors.inkStrong, textAlign: 'center' },
  doneText: { ...GgastosType.bodyMd, color: GgastosColors.inkSoft, textAlign: 'center' },
  finish: { marginTop: GgastosSpacing.space4, height: FINISH_HEIGHT },
});
