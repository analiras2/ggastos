import { Pressable, StyleSheet, Text, View } from 'react-native';

import { buildCalendarWeeks, WEEKDAY_LABELS } from '@/shared/lib/calendar';
import { GgastosColors, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';

const DAY_CELL_SIZE = 44;
const DAY_FONT_SIZE = 20;
const DAY_LINE_HEIGHT = 25;

type CalendarDaysGridProps = {
  year: number;
  monthIndex: number;
  // Day of the displayed month to circle (today), when the displayed month is the current one.
  highlightedDay: number | null;
  onPressDay: () => void;
};

// Weekday initials over the days of one month; tapping any day picks the whole month.
export function CalendarDaysGrid({ year, monthIndex, highlightedDay, onPressDay }: CalendarDaysGridProps) {
  const weeks = buildCalendarWeeks(year, monthIndex);

  return (
    <View style={styles.grid}>
      <View style={styles.week}>
        {WEEKDAY_LABELS.map((label) => (
          <Text key={label} style={styles.weekday}>{label}</Text>
        ))}
      </View>
      {weeks.map((week, weekIndex) => (
        <View key={weekIndex} style={styles.week}>
          {week.map((day, dayIndex) => {
            if (day === null) return <View key={dayIndex} style={styles.cell} />;
            const isHighlighted = day === highlightedDay;
            return (
              <Pressable
                key={dayIndex}
                accessibilityRole="button"
                accessibilityLabel={`Dia ${day}`}
                onPress={onPressDay}
                style={styles.cell}
              >
                <View style={[styles.dayCircle, isHighlighted && styles.dayCircleHighlighted]}>
                  <Text style={styles.day}>{day}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { gap: GgastosSpacing.space1 },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  weekday: {
    ...GgastosType.labelCaps,
    flex: 1,
    textAlign: 'center',
    letterSpacing: 0,
    color: GgastosColors.inkFainter,
  },
  cell: { flex: 1, alignItems: 'center', justifyContent: 'center', height: DAY_CELL_SIZE + GgastosSpacing.space1 },
  dayCircle: {
    width: DAY_CELL_SIZE,
    height: DAY_CELL_SIZE,
    borderRadius: GgastosRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleHighlighted: { backgroundColor: GgastosColors.lineSoft },
  day: {
    ...GgastosType.bodyLg,
    fontSize: DAY_FONT_SIZE,
    lineHeight: DAY_LINE_HEIGHT,
    color: GgastosColors.inkStrong,
  },
});
