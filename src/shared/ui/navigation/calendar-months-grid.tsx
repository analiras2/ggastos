import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MONTH_LABELS } from '@/shared/lib/month';
import { GgastosColors, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';

const MONTH_ABBREVIATION_LENGTH = 3;
const MONTH_CELL_BASIS = '30%';

type CalendarMonthsGridProps = {
  year: number;
  // Month index to mark as the one on screen, when it belongs to `year`.
  selectedMonthIndex: number | null;
  onSelectMonth: (monthIndex: number) => void;
};

// The twelve months of one year, used when the calendar title is tapped.
export function CalendarMonthsGrid({ year, selectedMonthIndex, onSelectMonth }: CalendarMonthsGridProps) {
  return (
    <View style={styles.grid}>
      {MONTH_LABELS.map((label, monthIndex) => {
        const isSelected = monthIndex === selectedMonthIndex;
        return (
          <Pressable
            key={label}
            accessibilityRole="button"
            accessibilityLabel={`${label} ${year}`}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelectMonth(monthIndex)}
            style={[styles.cell, isSelected && styles.cellSelected]}
          >
            <Text style={[styles.text, isSelected && styles.textSelected]}>
              {label.slice(0, MONTH_ABBREVIATION_LENGTH)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GgastosSpacing.space2 },
  cell: {
    flexBasis: MONTH_CELL_BASIS,
    flexGrow: 1,
    paddingVertical: GgastosSpacing.space4,
    borderRadius: GgastosRadius.md,
    backgroundColor: GgastosColors.bgSurface,
    alignItems: 'center',
  },
  cellSelected: { backgroundColor: GgastosColors.brandPrimary },
  text: { ...GgastosType.bodyMd, color: GgastosColors.inkStrong },
  textSelected: { color: GgastosColors.onPrimary },
});
