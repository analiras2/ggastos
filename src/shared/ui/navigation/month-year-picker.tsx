import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { shiftYearMonth } from '@/shared/lib/calendar';
import { buildMonthKey, MONTH_LABELS, parseMonthKey } from '@/shared/lib/month';
import { GgastosColors, GgastosFonts, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { Icon } from '@/shared/ui/core/icon';
import { CalendarDaysGrid } from '@/shared/ui/navigation/calendar-days-grid';
import { CalendarMonthsGrid } from '@/shared/ui/navigation/calendar-months-grid';

const MAX_CARD_WIDTH = 360;
const TITLE_CHEVRON_SIZE = 14;
const NAV_ICON_SIZE = 20;
const HIT_SLOP = 8;
const MONTHS_IN_YEAR = 12;

type MonthYearPickerProps = {
  visible: boolean;
  monthKey: string;
  onSelect: (monthKey: string) => void;
  onClose: () => void;
};

type PickerView = 'days' | 'months';

// Calendar card: arrows browse months, tapping a day picks its month, and the title
// switches to a month grid where the arrows browse years.
export function MonthYearPicker({ visible, monthKey, onSelect, onClose }: MonthYearPickerProps) {
  const selected = parseMonthKey(monthKey);
  const [displayed, setDisplayed] = useState(selected);
  const [view, setView] = useState<PickerView>('days');
  const today = new Date();
  const isCurrentMonth = displayed.year === today.getFullYear() && displayed.monthIndex === today.getMonth();
  const isMonthsView = view === 'months';

  const handleShow = () => {
    setDisplayed(selected);
    setView('days');
  };
  const shift = (direction: number) => {
    const step = isMonthsView ? direction * MONTHS_IN_YEAR : direction;
    setDisplayed((current) => shiftYearMonth(current.year, current.monthIndex, step));
  };
  const pick = (monthIndex: number) => {
    onSelect(buildMonthKey(displayed.year, monthIndex));
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onShow={handleShow} onRequestClose={onClose}>
      <Pressable accessibilityLabel="Fechar seletor" style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card}>
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isMonthsView ? 'Ver dias do mês' : 'Escolher mês e ano'}
              hitSlop={HIT_SLOP}
              onPress={() => setView(isMonthsView ? 'days' : 'months')}
              style={styles.title}
            >
              <Text style={styles.titleText}>
                {isMonthsView ? displayed.year : `${MONTH_LABELS[displayed.monthIndex]} ${displayed.year}`}
              </Text>
              <Icon name={isMonthsView ? 'chevron-down' : 'chevron-right'} size={TITLE_CHEVRON_SIZE} />
            </Pressable>
            <View style={styles.nav}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={isMonthsView ? 'Ano anterior' : 'Mês anterior'}
                hitSlop={HIT_SLOP}
                onPress={() => shift(-1)}
              >
                <Icon name="chevron-left" size={NAV_ICON_SIZE} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={isMonthsView ? 'Próximo ano' : 'Próximo mês'}
                hitSlop={HIT_SLOP}
                onPress={() => shift(1)}
              >
                <Icon name="chevron-right" size={NAV_ICON_SIZE} />
              </Pressable>
            </View>
          </View>
          {isMonthsView ? (
            <CalendarMonthsGrid
              year={displayed.year}
              selectedMonthIndex={displayed.year === selected.year ? selected.monthIndex : null}
              onSelectMonth={pick}
            />
          ) : (
            <CalendarDaysGrid
              year={displayed.year}
              monthIndex={displayed.monthIndex}
              highlightedDay={isCurrentMonth ? today.getDate() : null}
              onPressDay={() => pick(displayed.monthIndex)}
            />
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: GgastosColors.backdrop,
    alignItems: 'center',
    justifyContent: 'center',
    padding: GgastosSpacing.space5,
  },
  card: {
    width: '100%',
    maxWidth: MAX_CARD_WIDTH,
    gap: GgastosSpacing.space3,
    padding: GgastosSpacing.space4,
    borderRadius: GgastosRadius.md,
    backgroundColor: GgastosColors.bgSurfaceRaised,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { flexDirection: 'row', alignItems: 'center', gap: GgastosSpacing.space1 },
  titleText: { ...GgastosType.bodyLg, fontFamily: GgastosFonts.bodySemibold, color: GgastosColors.inkStrong },
  nav: { flexDirection: 'row', alignItems: 'center', gap: GgastosSpacing.space6 },
});
