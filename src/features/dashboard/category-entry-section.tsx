import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { CategoryEntrySection as Section, CategoryEntryView } from '@/features/dashboard/category-details-view';
import { GgastosColors, GgastosFonts, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';

type CategoryEntrySectionProps = { section: Section; onSelect: (entryId: string) => void };

// "Pendente" or "Já pago": the group's total and its entries.
export function CategoryEntrySection({ section, onSelect }: CategoryEntrySectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={styles.title}>{section.title}</Text>
        <Text style={styles.total}>{section.totalLabel}</Text>
      </View>
      {section.items.map((entry) => (
        <EntryRow key={entry.id} entry={entry} onPress={() => onSelect(entry.id)} />
      ))}
    </View>
  );
}

function EntryRow({ entry, onPress }: { entry: CategoryEntryView; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${entry.title}, ${entry.amountLabel} ${entry.amount}`}
      onPress={onPress}
      style={styles.row}
    >
      <View style={styles.main}>
        <Text style={styles.entryTitle} numberOfLines={1}>{entry.title}</Text>
        <Text style={styles.date}>{entry.dateLabel}</Text>
        {entry.due ? <Text style={[styles.due, entry.due.isLate ? styles.late : null]}>({entry.due.label})</Text> : null}
      </View>
      <View style={styles.amounts}>
        <Text style={styles.amountLabel}>{entry.amountLabel}</Text>
        <Text style={[styles.amount, entry.isSettled ? styles.settled : null]}>{entry.amount}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { gap: GgastosSpacing.space3 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: GgastosSpacing.space3 },
  title: { ...GgastosType.displaySm, color: GgastosColors.inkStrong },
  total: { ...GgastosType.label, flexShrink: 1, fontStyle: 'italic', textAlign: 'right', color: GgastosColors.inkSoft },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: GgastosSpacing.space3, paddingVertical: GgastosSpacing.space2 },
  main: { flex: 1, gap: GgastosSpacing.space1 },
  entryTitle: { ...GgastosType.bodyMd, fontFamily: GgastosFonts.bodySemibold, color: GgastosColors.inkStrong },
  date: { ...GgastosType.bodySm, color: GgastosColors.inkSoft },
  due: { ...GgastosType.label, fontFamily: GgastosFonts.body, color: GgastosColors.inkStrong },
  late: { color: GgastosColors.expense },
  amounts: { alignItems: 'flex-end', gap: GgastosSpacing.space1 },
  amountLabel: { ...GgastosType.bodySm, color: GgastosColors.inkSoft },
  amount: { ...GgastosType.bodyMd, fontFamily: GgastosFonts.bodySemibold, color: GgastosColors.inkStrong },
  settled: { color: GgastosColors.inkFaint },
});
