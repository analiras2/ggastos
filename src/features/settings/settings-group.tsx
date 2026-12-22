import { Children, Fragment, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GgastosColors, GgastosFonts, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { Icon } from '@/shared/ui/core/icon';

const CHEVRON_SIZE = 24;
const ROW_MIN_HEIGHT = 40;

type SettingsGroupProps = { title: string; children: ReactNode };

// A title over an outlined card; the rows inside are separated by a hairline.
export function SettingsGroup({ title, children }: SettingsGroupProps) {
  return (
    <View style={styles.group}>
      <Text style={styles.groupTitle}>{title}</Text>
      <View style={styles.card}>
        {Children.toArray(children).map((row, index) => (
          <Fragment key={index}>
            {index > 0 ? <View style={styles.divider} /> : null}
            {row}
          </Fragment>
        ))}
      </View>
    </View>
  );
}

type SettingsRowProps = {
  title: string;
  subtitle?: string;
  onPress?: () => void;
  // Control at the end of the row, in place of the chevron.
  trailing?: ReactNode;
  // Feature that does not exist yet: the row is faded and cannot be pressed.
  isUnavailable?: boolean;
};

// Title and description, with a chevron when the row can be pressed.
export function SettingsRow({ title, subtitle, onPress, trailing, isUnavailable = false }: SettingsRowProps) {
  const isPressable = !!onPress && !isUnavailable;
  return (
    <Pressable
      accessibilityRole={onPress || isUnavailable ? 'button' : undefined}
      accessibilityState={{ disabled: isUnavailable }}
      disabled={!isPressable}
      onPress={onPress}
      style={styles.row}
    >
      <View style={styles.texts}>
        <Text style={[styles.title, isUnavailable && styles.unavailable]}>{title}</Text>
        {subtitle ? <Text style={[styles.subtitle, isUnavailable && styles.unavailable]}>{subtitle}</Text> : null}
      </View>
      {trailing ?? (isPressable ? <Icon name="chevron-right" size={CHEVRON_SIZE} /> : null)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: { gap: GgastosSpacing.space4 },
  groupTitle: { ...GgastosType.bodyLg, fontFamily: GgastosFonts.bodySemibold, color: GgastosColors.inkStrong },
  card: {
    gap: GgastosSpacing.space2,
    paddingHorizontal: GgastosSpacing.space4,
    paddingVertical: GgastosSpacing.space2,
    borderWidth: 1,
    borderColor: GgastosColors.bgSurface,
    borderRadius: GgastosRadius.xs,
    backgroundColor: GgastosColors.bgBase,
  },
  divider: { height: 1, backgroundColor: GgastosColors.bgSurface },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: GgastosSpacing.space4,
    minHeight: ROW_MIN_HEIGHT,
    paddingVertical: GgastosSpacing.space2,
  },
  texts: { flex: 1 },
  title: { ...GgastosType.bodyLg, fontFamily: GgastosFonts.bodyBold, color: GgastosColors.inkStrong },
  subtitle: { ...GgastosType.bodyMd, color: GgastosColors.inkStrong },
  unavailable: { color: GgastosColors.inkFaint },
});
