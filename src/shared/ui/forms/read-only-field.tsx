import { StyleSheet, Text, View } from 'react-native';

import { GgastosColors, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { Icon } from '@/shared/ui/core/icon';

const FIELD_HEIGHT = 40;
const ICON_SIZE = 16;

type ReadOnlyFieldProps = { label: string; value: string; icon: string };

// Looks like an input but cannot be changed: the value came from somewhere else.
export function ReadOnlyField({ label, value, icon }: ReadOnlyFieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.box}>
        <Text style={styles.value}>{value}</Text>
        <Icon name={icon} size={ICON_SIZE} color={GgastosColors.inkFaint} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: GgastosSpacing.space2 },
  label: { ...GgastosType.bodyMd, color: GgastosColors.inkFaint },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: FIELD_HEIGHT,
    paddingHorizontal: GgastosSpacing.space4,
    borderWidth: 1,
    borderColor: GgastosColors.inkFainter,
    borderRadius: GgastosRadius.xs,
    backgroundColor: GgastosColors.fieldDisabled,
  },
  value: { ...GgastosType.bodyMd, color: GgastosColors.inkFaint },
});
