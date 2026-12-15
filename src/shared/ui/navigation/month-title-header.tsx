import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MONTH_LABELS, parseMonthKey, shiftMonthKey } from '@/shared/lib/month';
import { GgastosColors, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { Icon } from '@/shared/ui/core/icon';
import { MonthYearPicker } from '@/shared/ui/navigation/month-year-picker';

const ARROW_BUTTON_SIZE = 32;
const ARROW_ICON_SIZE = 16;
const YEAR_CHEVRON_SIZE = 12;
const HIT_SLOP = 8;

type MonthTitleHeaderProps = {
  monthKey: string;
  onSelectMonth: (monthKey: string) => void;
  // Tapping the month name; used to jump back to the current month.
  onPressMonth?: () => void;
};

type ArrowButtonProps = { icon: 'arrow-left' | 'arrow-right'; label: string; onPress: () => void };

function ArrowButton({ icon, label, onPress }: ArrowButtonProps) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={HIT_SLOP} onPress={onPress} style={styles.arrow}>
      <Icon name={icon} size={ARROW_ICON_SIZE} />
    </Pressable>
  );
}

// The year (opens the month and year picker) over the big month name, between previous/next arrows.
export function MonthTitleHeader({ monthKey, onSelectMonth, onPressMonth }: MonthTitleHeaderProps) {
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const { year, monthIndex } = parseMonthKey(monthKey);

  return (
    <View style={styles.row}>
      <ArrowButton icon="arrow-left" label="Mês anterior" onPress={() => onSelectMonth(shiftMonthKey(monthKey, -1))} />
      <View style={styles.center}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Escolher mês e ano"
          hitSlop={HIT_SLOP}
          onPress={() => setIsPickerVisible(true)}
          style={styles.yearButton}
        >
          <Text style={styles.year}>{year}</Text>
          <Icon name="chevron-down" size={YEAR_CHEVRON_SIZE} />
        </Pressable>
        <Pressable accessibilityRole="header" disabled={!onPressMonth} onPress={onPressMonth}>
          <Text style={styles.month} numberOfLines={1}>{MONTH_LABELS[monthIndex] ?? monthKey}</Text>
        </Pressable>
      </View>
      <ArrowButton icon="arrow-right" label="Próximo mês" onPress={() => onSelectMonth(shiftMonthKey(monthKey, 1))} />
      <MonthYearPicker
        visible={isPickerVisible}
        monthKey={monthKey}
        onSelect={onSelectMonth}
        onClose={() => setIsPickerVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: GgastosSpacing.space3 },
  center: { flex: 1, alignItems: 'center', gap: GgastosSpacing.space1 },
  arrow: {
    width: ARROW_BUTTON_SIZE,
    height: ARROW_BUTTON_SIZE,
    borderRadius: GgastosRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: GgastosColors.bgSurface,
  },
  yearButton: { flexDirection: 'row', alignItems: 'center', gap: GgastosSpacing.space1 },
  year: { ...GgastosType.label, color: GgastosColors.inkStrong },
  month: { ...GgastosType.displayLg, color: GgastosColors.inkStrong },
});
