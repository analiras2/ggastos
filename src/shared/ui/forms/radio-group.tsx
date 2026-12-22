import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GgastosColors, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';

const RADIO_SIZE = 16;
const DOT_SIZE = 6;
const DISABLED_OPACITY = 0.4;

type RadioOption<T extends string> = { value: T; label: string; disabled?: boolean };

type RadioGroupProps<T extends string> = {
  label: string;
  options: RadioOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

// A question with its answers side by side, one of them chosen.
export function RadioGroup<T extends string>({ label, options, value, onChange }: RadioGroupProps<T>) {
  return (
    <View style={styles.group} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.options}>
        {options.map((option) => {
          const isSelected = option.value === value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              aria-checked={isSelected}
              disabled={option.disabled}
              onPress={() => onChange(option.value)}
              style={[styles.option, option.disabled && styles.disabled]}
            >
              <View style={[styles.radio, isSelected && styles.radioSelected]}>
                {isSelected ? <View style={styles.dot} /> : null}
              </View>
              <Text style={styles.label}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: GgastosSpacing.space3 },
  label: { ...GgastosType.bodyMd, color: GgastosColors.inkStrong },
  options: { flexDirection: 'row', gap: GgastosSpacing.space4 },
  option: { flexDirection: 'row', alignItems: 'center', gap: GgastosSpacing.space1, minHeight: 44 },
  disabled: { opacity: DISABLED_OPACITY },
  radio: {
    width: RADIO_SIZE,
    height: RADIO_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: GgastosRadius.pill,
    backgroundColor: GgastosColors.controlSoft,
  },
  radioSelected: { backgroundColor: GgastosColors.inkStrong },
  dot: { width: DOT_SIZE, height: DOT_SIZE, borderRadius: GgastosRadius.pill, backgroundColor: GgastosColors.bgBase },
});
