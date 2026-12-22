import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GgastosColors, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { Icon } from '@/shared/ui/core/icon';

const ROW_HEIGHT = 44;
const CHEVRON_SIZE = 18;

type ValueRowProps = {
  label: string;
  value: string;
  // Without a handler the row only shows the value.
  onPress?: () => void;
  disabled?: boolean;
};

// "Label ........ value ›": opens something to choose the value, or just shows it.
export function ValueRow({ label, value, onPress, disabled = false }: ValueRowProps) {
  const content = (
    <>
      <Text style={styles.text}>{label}</Text>
      <View style={styles.valueGroup}>
        <Text style={styles.text}>{value}</Text>
        {onPress ? <Icon name="chevron-right" size={CHEVRON_SIZE} /> : null}
      </View>
    </>
  );

  if (!onPress) {
    return <View style={styles.row}>{content}</View>;
  }

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${value}`} disabled={disabled} onPress={onPress} style={styles.row}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: GgastosSpacing.space4, minHeight: ROW_HEIGHT },
  valueGroup: { flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: GgastosSpacing.space2 },
  text: { ...GgastosType.bodyMd, color: GgastosColors.inkStrong },
});
